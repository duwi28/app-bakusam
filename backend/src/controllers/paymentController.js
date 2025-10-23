const supabase = require('../config/database');
const ipaymuService = require('../services/ipaymuService');
const { 
  successResponse, 
  errorResponse,
  formatCurrency,
  generateRandomString
} = require('../utils/helpers');

// Create payment
const createPayment = async (req, res) => {
  try {
    const { order_id, amount, payment_method } = req.body;
    const userId = req.user.id;

    // Verify order exists and belongs to user
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, passenger_id, total_fare, status')
      .eq('id', order_id)
      .eq('passenger_id', userId)
      .single();

    if (orderError || !order) {
      return errorResponse(res, 'Order not found', 404);
    }

    if (order.status !== 'completed') {
      return errorResponse(res, 'Order must be completed before payment', 400);
    }

    if (parseFloat(amount) !== parseFloat(order.total_fare)) {
      return errorResponse(res, 'Payment amount does not match order total', 400);
    }

    // Check if payment already exists
    const { data: existingPayment } = await supabase
      .from('payments')
      .select('id, status')
      .eq('order_id', order_id)
      .single();

    if (existingPayment && existingPayment.status !== 'failed') {
      return errorResponse(res, 'Payment already exists for this order', 400);
    }

    // Generate transaction ID
    const transactionId = generateRandomString(20);

    let paymentData = {
      order_id,
      amount: parseFloat(amount),
      payment_method,
      gateway_transaction_id: transactionId,
      status: 'pending'
    };

    // Handle different payment methods
    if (payment_method === 'cash') {
      paymentData.status = 'success';
      paymentData.gateway_response = { method: 'cash', transaction_id: transactionId };
    } else {
      // For digital payments, integrate with iPaymu
      paymentData.gateway = 'ipaymu';
      
      // Get order details for iPaymu
      const { data: orderDetails } = await supabase
        .from('orders')
        .select(`
          id,
          pickup_address,
          destination_address,
          passengers!inner(
            users!inner(
              full_name,
              email,
              phone
            )
          )
        `)
        .eq('id', order_id)
        .single();

      const ipaymuData = {
        orderId: order_id,
        amount: parseFloat(amount),
        paymentMethod: payment_method === 'gopay' ? 'va' : 
                      payment_method === 'ovo' ? 'va' :
                      payment_method === 'dana' ? 'va' :
                      payment_method === 'credit_card' ? 'creditcard' : 'va',
        customerDetails: {
          name: orderDetails.passengers.users.full_name,
          email: orderDetails.passengers.users.email,
          phone: orderDetails.passengers.users.phone
        },
        itemDetails: [{
          name: `Ojek Online - ${orderDetails.pickup_address} to ${orderDetails.destination_address}`,
          quantity: 1,
          price: parseFloat(amount)
        }]
      };

      const ipaymuResult = await ipaymuService.createPayment(ipaymuData);
      
      if (ipaymuResult.success) {
        paymentData.gateway_transaction_id = ipaymuResult.data.transactionId;
        paymentData.gateway_response = {
          paymentUrl: ipaymuResult.data.paymentUrl,
          paymentMethod: ipaymuResult.data.paymentMethod,
          expiredAt: ipaymuResult.data.expiredAt
        };
      } else {
        return errorResponse(res, ipaymuResult.error, 500);
      }
    }

    // Create payment record
    const { data: payment, error } = await supabase
      .from('payments')
      .insert(paymentData)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to create payment', 500);
    }

    // Update order payment status
    await supabase
      .from('orders')
      .update({ payment_status: payment.status })
      .eq('id', order_id);

    successResponse(res, {
      payment: {
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        amount_formatted: formatCurrency(payment.amount),
        payment_method: payment.payment_method,
        status: payment.status,
        gateway_transaction_id: payment.gateway_transaction_id,
        created_at: payment.created_at
      }
    }, 'Payment created successfully', 201);

  } catch (error) {
    console.error('Create payment error:', error);
    errorResponse(res, 'Failed to create payment', 500);
  }
};

// Get payment by ID
const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: payment, error } = await supabase
      .from('payments')
      .select(`
        *,
        orders!inner(
          id,
          passenger_id,
          pickup_address,
          destination_address,
          total_fare
        )
      `)
      .eq('id', id)
      .eq('orders.passenger_id', userId)
      .single();

    if (error) {
      return errorResponse(res, 'Payment not found', 404);
    }

    successResponse(res, {
      payment: {
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        amount_formatted: formatCurrency(payment.amount),
        payment_method: payment.payment_method,
        payment_gateway: payment.payment_gateway,
        gateway_transaction_id: payment.gateway_transaction_id,
        status: payment.status,
        gateway_response: payment.gateway_response,
        created_at: payment.created_at,
        updated_at: payment.updated_at,
        order: payment.orders
      }
    }, 'Payment details retrieved successfully');

  } catch (error) {
    console.error('Get payment by ID error:', error);
    errorResponse(res, 'Failed to get payment details', 500);
  }
};

// Verify payment
const verifyPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: payment, error } = await supabase
      .from('payments')
      .select(`
        *,
        orders!inner(
          id,
          passenger_id
        )
      `)
      .eq('id', id)
      .eq('orders.passenger_id', userId)
      .single();

    if (error) {
      return errorResponse(res, 'Payment not found', 404);
    }

    if (payment.status !== 'pending') {
      return errorResponse(res, 'Payment is not pending', 400);
    }

    // Verify with payment gateway
    let verificationResult = { status: 'success' };
    
    if (payment.payment_gateway === 'ipaymu') {
      const ipaymuResult = await ipaymuService.checkPaymentStatus(payment.gateway_transaction_id);
      if (ipaymuResult.success) {
        verificationResult = {
          status: ipaymuResult.data.status,
          transactionId: ipaymuResult.data.transactionId,
          amount: ipaymuResult.data.amount,
          paymentMethod: ipaymuResult.data.paymentMethod,
          paidAt: ipaymuResult.data.paidAt
        };
      } else {
        verificationResult = { status: 'failed', error: ipaymuResult.error };
      }
    }

    // Update payment status
    const { data: updatedPayment, error: updateError } = await supabase
      .from('payments')
      .update({
        status: verificationResult.status === 'success' ? 'success' : 'failed',
        gateway_response: verificationResult
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      return errorResponse(res, 'Failed to verify payment', 500);
    }

    // Update order payment status
    await supabase
      .from('orders')
      .update({ payment_status: updatedPayment.status })
      .eq('id', payment.order_id);

    successResponse(res, {
      payment: {
        id: updatedPayment.id,
        status: updatedPayment.status,
        gateway_response: updatedPayment.gateway_response
      }
    }, 'Payment verification completed');

  } catch (error) {
    console.error('Verify payment error:', error);
    errorResponse(res, 'Failed to verify payment', 500);
  }
};

// Refund payment
const refundPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    const { data: payment, error } = await supabase
      .from('payments')
      .select(`
        *,
        orders!inner(
          id,
          passenger_id,
          status
        )
      `)
      .eq('id', id)
      .eq('orders.passenger_id', userId)
      .single();

    if (error) {
      return errorResponse(res, 'Payment not found', 404);
    }

    if (payment.status !== 'success') {
      return errorResponse(res, 'Only successful payments can be refunded', 400);
    }

    // Process refund with payment gateway
    let refundResult = { status: 'success', refund_id: generateRandomString(20) };
    
    if (payment.payment_gateway === 'ipaymu') {
      const ipaymuResult = await ipaymuService.cancelPayment(payment.gateway_transaction_id);
      if (ipaymuResult.success) {
        refundResult = {
          status: 'success',
          refund_id: generateRandomString(20),
          amount: payment.amount,
          processed_at: new Date().toISOString()
        };
      } else {
        refundResult = { status: 'failed', error: ipaymuResult.error };
      }
    }

    // Update payment status
    const { data: updatedPayment, error: updateError } = await supabase
      .from('payments')
      .update({
        status: 'refunded',
        gateway_response: {
          ...payment.gateway_response,
          refund: refundResult,
          refund_reason: reason
        }
      })
      .eq('id', id)
      .select()
      .single();

    if (updateError) {
      return errorResponse(res, 'Failed to process refund', 500);
    }

    // Update order payment status
    await supabase
      .from('orders')
      .update({ payment_status: 'refunded' })
      .eq('id', payment.order_id);

    successResponse(res, {
      payment: {
        id: updatedPayment.id,
        status: updatedPayment.status,
        refund_id: refundResult.refund_id,
        refund_amount: payment.amount,
        refund_amount_formatted: formatCurrency(payment.amount)
      }
    }, 'Refund processed successfully');

  } catch (error) {
    console.error('Refund payment error:', error);
    errorResponse(res, 'Failed to process refund', 500);
  }
};

// Get payment history
const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('payments')
      .select(`
        *,
        orders!inner(
          id,
          passenger_id,
          pickup_address,
          destination_address,
          total_fare,
          created_at
        )
      `)
      .eq('orders.passenger_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    const { data: payments, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get payment history', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('payments')
      .select('*', { count: 'exact', head: true })
      .eq('orders.passenger_id', userId);

    if (status) {
      countQuery = countQuery.eq('status', status);
    }

    const { count } = await countQuery;

    successResponse(res, {
      payments: payments.map(payment => ({
        id: payment.id,
        order_id: payment.order_id,
        amount: payment.amount,
        amount_formatted: formatCurrency(payment.amount),
        payment_method: payment.payment_method,
        status: payment.status,
        created_at: payment.created_at,
        order: payment.orders
      })),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }, 'Payment history retrieved successfully');

  } catch (error) {
    console.error('Get payment history error:', error);
    errorResponse(res, 'Failed to get payment history', 500);
  }
};

// iPaymu webhook handler
const ipaymuWebhook = async (req, res) => {
  try {
    const { signature, timestamp } = req.headers;
    const payload = JSON.stringify(req.body);

    // Verify webhook signature
    const isValidSignature = ipaymuService.verifyWebhookSignature(payload, signature, timestamp);
    if (!isValidSignature) {
      return res.status(400).json({ error: 'Invalid signature' });
    }

    const webhookData = req.body;
    const { referenceId, status, transactionId, amount, paymentMethod, paidAt } = webhookData;

    // Find payment by reference ID (order ID)
    const { data: payment, error: paymentError } = await supabase
      .from('payments')
      .select('*')
      .eq('order_id', referenceId)
      .single();

    if (paymentError || !payment) {
      return res.status(404).json({ error: 'Payment not found' });
    }

    // Process webhook notification
    const webhookResult = ipaymuService.processWebhookNotification(webhookData);
    if (!webhookResult.success) {
      return res.status(500).json({ error: webhookResult.error });
    }

    // Update payment status
    await supabase
      .from('payments')
      .update({
        status: webhookResult.data.status,
        gateway_response: {
          ...payment.gateway_response,
          webhook_data: webhookData,
          verified_at: new Date().toISOString()
        }
      })
      .eq('id', payment.id);

    // Update order payment status
    await supabase
      .from('orders')
      .update({ payment_status: webhookResult.data.status })
      .eq('id', referenceId);

    res.status(200).json({ status: 'success' });

  } catch (error) {
    console.error('iPaymu webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

// Helper functions for payment gateway integration
const createIPaymuPayment = async (paymentData) => {
  // This function is now handled by ipaymuService
  return await ipaymuService.createPayment(paymentData);
};

const verifyIPaymuPayment = async (transactionId) => {
  // This function is now handled by ipaymuService
  return await ipaymuService.checkPaymentStatus(transactionId);
};

const processIPaymuRefund = async (transactionId, amount) => {
  // This function is now handled by ipaymuService
  return await ipaymuService.cancelPayment(transactionId);
};

module.exports = {
  createPayment,
  getPaymentById,
  verifyPayment,
  refundPayment,
  getPaymentHistory,
  ipaymuWebhook
};
