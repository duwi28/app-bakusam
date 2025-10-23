const axios = require('axios');
const crypto = require('crypto');

class IPaymuService {
  constructor() {
    this.apiKey = process.env.IPAYMU_API_KEY;
    this.vanityUrl = process.env.IPAYMU_VANITY_URL;
    this.isProduction = process.env.IPAYMU_IS_PRODUCTION === 'true';
    this.baseUrl = this.isProduction 
      ? 'https://my.ipaymu.com/api/v2' 
      : 'https://sandbox.ipaymu.com/api/v2';
  }

  // Generate signature for iPaymu API
  generateSignature(method, url, body, timestamp) {
    const stringToSign = method + ':' + url + ':' + this.apiKey + ':' + body + ':' + timestamp;
    return crypto.createHash('sha256').update(stringToSign).digest('hex');
  }

  // Create payment request
  async createPayment(paymentData) {
    try {
      const {
        orderId,
        amount,
        paymentMethod,
        customerDetails,
        itemDetails,
        returnUrl,
        notifyUrl,
        cancelUrl
      } = paymentData;

      const timestamp = Date.now();
      const method = 'POST';
      const url = '/payment/direct';
      
      const body = {
        product: itemDetails.map(item => item.name).join(', '),
        qty: itemDetails.map(item => item.quantity).join(','),
        price: itemDetails.map(item => item.price).join(','),
        returnUrl: returnUrl || `${process.env.CORS_ORIGIN?.split(',')[0]}/payment/success`,
        notifyUrl: notifyUrl || `${process.env.CORS_ORIGIN?.split(',')[0]}/api/payments/webhooks/ipaymu`,
        cancelUrl: cancelUrl || `${process.env.CORS_ORIGIN?.split(',')[0]}/payment/cancel`,
        referenceId: orderId,
        buyerName: customerDetails.name,
        buyerEmail: customerDetails.email,
        buyerPhone: customerDetails.phone,
        amount: amount,
        paymentMethod: paymentMethod || 'va', // va, qris, cstore, creditcard
        expired: 24 // hours
      };

      const bodyString = JSON.stringify(body);
      const signature = this.generateSignature(method, url, bodyString, timestamp);

      const response = await axios.post(`${this.baseUrl}${url}`, body, {
        headers: {
          'Content-Type': 'application/json',
          'va': this.vanityUrl,
          'signature': signature,
          'timestamp': timestamp.toString()
        }
      });

      return {
        success: true,
        data: {
          transactionId: response.data.Data.SessionId,
          paymentUrl: response.data.Data.Url,
          paymentMethod: paymentMethod,
          amount: amount,
          expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        }
      };

    } catch (error) {
      console.error('iPaymu create payment error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.Message || 'Payment creation failed'
      };
    }
  }

  // Check payment status
  async checkPaymentStatus(transactionId) {
    try {
      const timestamp = Date.now();
      const method = 'POST';
      const url = '/payment/status';
      
      const body = {
        transactionId: transactionId
      };

      const bodyString = JSON.stringify(body);
      const signature = this.generateSignature(method, url, bodyString, timestamp);

      const response = await axios.post(`${this.baseUrl}${url}`, body, {
        headers: {
          'Content-Type': 'application/json',
          'va': this.vanityUrl,
          'signature': signature,
          'timestamp': timestamp.toString()
        }
      });

      return {
        success: true,
        data: {
          transactionId: response.data.Data.TransactionId,
          status: response.data.Data.Status, // pending, paid, expired, failed
          amount: response.data.Data.Amount,
          paymentMethod: response.data.Data.PaymentMethod,
          paidAt: response.data.Data.PaidAt
        }
      };

    } catch (error) {
      console.error('iPaymu check status error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.Message || 'Status check failed'
      };
    }
  }

  // Cancel payment
  async cancelPayment(transactionId) {
    try {
      const timestamp = Date.now();
      const method = 'POST';
      const url = '/payment/cancel';
      
      const body = {
        transactionId: transactionId
      };

      const bodyString = JSON.stringify(body);
      const signature = this.generateSignature(method, url, bodyString, timestamp);

      const response = await axios.post(`${this.baseUrl}${url}`, body, {
        headers: {
          'Content-Type': 'application/json',
          'va': this.vanityUrl,
          'signature': signature,
          'timestamp': timestamp.toString()
        }
      });

      return {
        success: true,
        data: response.data
      };

    } catch (error) {
      console.error('iPaymu cancel payment error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.Message || 'Payment cancellation failed'
      };
    }
  }

  // Get payment methods
  async getPaymentMethods() {
    try {
      const timestamp = Date.now();
      const method = 'GET';
      const url = '/payment/method';
      
      const signature = this.generateSignature(method, url, '', timestamp);

      const response = await axios.get(`${this.baseUrl}${url}`, {
        headers: {
          'va': this.vanityUrl,
          'signature': signature,
          'timestamp': timestamp.toString()
        }
      });

      return {
        success: true,
        data: response.data.Data
      };

    } catch (error) {
      console.error('iPaymu get methods error:', error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.Message || 'Failed to get payment methods'
      };
    }
  }

  // Verify webhook signature
  verifyWebhookSignature(payload, signature, timestamp) {
    const stringToSign = payload + ':' + this.apiKey + ':' + timestamp;
    const expectedSignature = crypto.createHash('sha256').update(stringToSign).digest('hex');
    return signature === expectedSignature;
  }

  // Process webhook notification
  processWebhookNotification(webhookData) {
    try {
      const {
        transactionId,
        status,
        amount,
        paymentMethod,
        paidAt,
        referenceId
      } = webhookData;

      let paymentStatus = 'pending';
      
      switch (status.toLowerCase()) {
        case 'paid':
          paymentStatus = 'success';
          break;
        case 'expired':
        case 'failed':
          paymentStatus = 'failed';
          break;
        default:
          paymentStatus = 'pending';
      }

      return {
        success: true,
        data: {
          transactionId,
          status: paymentStatus,
          amount: parseFloat(amount),
          paymentMethod,
          paidAt: paidAt ? new Date(paidAt).toISOString() : null,
          referenceId
        }
      };

    } catch (error) {
      console.error('iPaymu webhook processing error:', error);
      return {
        success: false,
        error: 'Webhook processing failed'
      };
    }
  }
}

module.exports = new IPaymuService();



