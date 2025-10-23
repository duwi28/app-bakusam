const supabase = require('../config/database');
const { 
  successResponse, 
  errorResponse,
  formatCurrency,
  paginate,
  paginationMeta
} = require('../utils/helpers');

// Get dashboard statistics
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const startOfWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Get total counts
    const [
      { count: totalUsers },
      { count: totalDrivers },
      { count: totalPassengers },
      { count: totalOrders },
      { count: todayOrders },
      { count: weekOrders },
      { count: monthOrders }
    ] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('drivers').select('*', { count: 'exact', head: true }),
      supabase.from('passengers').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }),
      supabase.from('orders').select('*', { count: 'exact', head: true }).gte('created_at', startOfDay.toISOString()),
      supabase.from('orders').select('*', { count: 'exact', head: true }).gte('created_at', startOfWeek.toISOString()),
      supabase.from('orders').select('*', { count: 'exact', head: true }).gte('created_at', startOfMonth.toISOString())
    ]);

    // Get earnings
    const { data: totalEarnings } = await supabase
      .from('orders')
      .select('total_fare')
      .eq('status', 'completed');

    const { data: todayEarnings } = await supabase
      .from('orders')
      .select('total_fare')
      .eq('status', 'completed')
      .gte('created_at', startOfDay.toISOString());

    const totalEarningsAmount = totalEarnings?.reduce((sum, order) => sum + parseFloat(order.total_fare), 0) || 0;
    const todayEarningsAmount = todayEarnings?.reduce((sum, order) => sum + parseFloat(order.total_fare), 0) || 0;

    // Get recent orders
    const { data: recentOrders } = await supabase
      .from('orders')
      .select(`
        id,
        status,
        total_fare,
        created_at,
        passengers!inner(
          users!inner(
            full_name
          )
        ),
        drivers(
          users!inner(
            full_name
          )
        )
      `)
      .order('created_at', { ascending: false })
      .limit(10);

    // Get pending driver verifications
    const { count: pendingVerifications } = await supabase
      .from('drivers')
      .select('*', { count: 'exact', head: true })
      .eq('verification_status', 'pending');

    // Get open support tickets
    const { count: openTickets } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'open');

    successResponse(res, {
      stats: {
        totals: {
          users: totalUsers,
          drivers: totalDrivers,
          passengers: totalPassengers,
          orders: totalOrders,
          earnings: totalEarningsAmount,
          earnings_formatted: formatCurrency(totalEarningsAmount)
        },
        today: {
          orders: todayOrders,
          earnings: todayEarningsAmount,
          earnings_formatted: formatCurrency(todayEarningsAmount)
        },
        week: {
          orders: weekOrders
        },
        month: {
          orders: monthOrders
        },
        pending: {
          driver_verifications: pendingVerifications,
          support_tickets: openTickets
        }
      },
      recent_orders: recentOrders
    }, 'Dashboard statistics retrieved successfully');

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    errorResponse(res, 'Failed to get dashboard statistics', 500);
  }
};

// Get detailed statistics
const getStatistics = async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    let startDate = new Date();
    switch (period) {
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
    }

    // Get orders by status
    const { data: ordersByStatus } = await supabase
      .from('orders')
      .select('status')
      .gte('created_at', startDate.toISOString());

    const statusCounts = ordersByStatus?.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {}) || {};

    // Get orders by day (for charts)
    const { data: dailyOrders } = await supabase
      .from('orders')
      .select('created_at, total_fare')
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: true });

    // Get driver statistics
    const { data: driverStats } = await supabase
      .from('drivers')
      .select('is_online, is_verified, verification_status, rating, total_rides, total_earnings');

    const onlineDrivers = driverStats?.filter(d => d.is_online).length || 0;
    const verifiedDrivers = driverStats?.filter(d => d.is_verified).length || 0;
    const averageDriverRating = driverStats?.length > 0 
      ? driverStats.reduce((sum, d) => sum + (d.rating || 0), 0) / driverStats.length 
      : 0;

    // Get payment statistics
    const { data: payments } = await supabase
      .from('payments')
      .select('status, amount, payment_method')
      .gte('created_at', startDate.toISOString());

    const paymentStats = payments?.reduce((acc, payment) => {
      if (!acc[payment.status]) acc[payment.status] = { count: 0, amount: 0 };
      acc[payment.status].count++;
      acc[payment.status].amount += parseFloat(payment.amount);
      return acc;
    }, {}) || {};

    successResponse(res, {
      statistics: {
        period,
        orders: {
          by_status: statusCounts,
          daily_data: dailyOrders
        },
        drivers: {
          total: driverStats?.length || 0,
          online: onlineDrivers,
          verified: verifiedDrivers,
          average_rating: parseFloat(averageDriverRating.toFixed(2))
        },
        payments: paymentStats
      }
    }, 'Statistics retrieved successfully');

  } catch (error) {
    console.error('Get statistics error:', error);
    errorResponse(res, 'Failed to get statistics', 500);
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role, status } = req.query;
    const { offset, limit: queryLimit } = paginate(page, limit);

    let query = supabase
      .from('users')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + queryLimit - 1);

    if (role) {
      query = query.eq('role', role);
    }

    if (status) {
      query = query.eq('is_active', status === 'active');
    }

    const { data: users, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get users', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    if (role) {
      countQuery = countQuery.eq('role', role);
    }

    if (status) {
      countQuery = countQuery.eq('is_active', status === 'active');
    }

    const { count } = await countQuery;

    successResponse(res, {
      users,
      pagination: paginationMeta(count, page, limit)
    }, 'Users retrieved successfully');

  } catch (error) {
    console.error('Get all users error:', error);
    errorResponse(res, 'Failed to get users', 500);
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: user, error } = await supabase
      .from('users')
      .select(`
        *,
        drivers(*),
        passengers(*)
      `)
      .eq('id', id)
      .single();

    if (error) {
      return errorResponse(res, 'User not found', 404);
    }

    successResponse(res, { user }, 'User details retrieved successfully');

  } catch (error) {
    console.error('Get user by ID error:', error);
    errorResponse(res, 'Failed to get user details', 500);
  }
};

// Update user status
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    const { data: user, error } = await supabase
      .from('users')
      .update({ is_active })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update user status', 500);
    }

    successResponse(res, { user }, 'User status updated successfully');

  } catch (error) {
    console.error('Update user status error:', error);
    errorResponse(res, 'Failed to update user status', 500);
  }
};

// Get all drivers
const getAllDrivers = async (req, res) => {
  try {
    const { page = 1, limit = 10, verification_status, is_online } = req.query;
    const { offset, limit: queryLimit } = paginate(page, limit);

    let query = supabase
      .from('drivers')
      .select(`
        *,
        users!inner(
          id,
          full_name,
          email,
          phone,
          avatar_url,
          is_active,
          created_at
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + queryLimit - 1);

    if (verification_status) {
      query = query.eq('verification_status', verification_status);
    }

    if (is_online !== undefined) {
      query = query.eq('is_online', is_online === 'true');
    }

    const { data: drivers, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get drivers', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('drivers')
      .select('*', { count: 'exact', head: true });

    if (verification_status) {
      countQuery = countQuery.eq('verification_status', verification_status);
    }

    if (is_online !== undefined) {
      countQuery = countQuery.eq('is_online', is_online === 'true');
    }

    const { count } = await countQuery;

    successResponse(res, {
      drivers,
      pagination: paginationMeta(count, page, limit)
    }, 'Drivers retrieved successfully');

  } catch (error) {
    console.error('Get all drivers error:', error);
    errorResponse(res, 'Failed to get drivers', 500);
  }
};

// Get driver by ID
const getDriverById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: driver, error } = await supabase
      .from('drivers')
      .select(`
        *,
        users!inner(
          id,
          full_name,
          email,
          phone,
          avatar_url,
          date_of_birth,
          gender,
          is_active,
          created_at
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      return errorResponse(res, 'Driver not found', 404);
    }

    // Get driver's orders
    const { data: orders } = await supabase
      .from('orders')
      .select('id, status, total_fare, created_at')
      .eq('driver_id', id)
      .order('created_at', { ascending: false })
      .limit(10);

    // Get driver's reviews
    const { data: reviews } = await supabase
      .from('reviews')
      .select(`
        id,
        rating,
        comment,
        created_at,
        reviewer:users!reviews_reviewer_id_fkey(
          full_name,
          avatar_url
        )
      `)
      .eq('reviewee_id', driver.user_id)
      .order('created_at', { ascending: false })
      .limit(5);

    successResponse(res, {
      driver: {
        ...driver,
        recent_orders: orders,
        recent_reviews: reviews
      }
    }, 'Driver details retrieved successfully');

  } catch (error) {
    console.error('Get driver by ID error:', error);
    errorResponse(res, 'Failed to get driver details', 500);
  }
};

// Verify driver
const verifyDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const { verification_status, notes } = req.body;

    if (!['approved', 'rejected'].includes(verification_status)) {
      return errorResponse(res, 'Invalid verification status', 400);
    }

    const { data: driver, error } = await supabase
      .from('drivers')
      .update({
        verification_status,
        is_verified: verification_status === 'approved',
        verification_notes: notes
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to verify driver', 500);
    }

    // Send notification to driver
    await supabase
      .from('notifications')
      .insert({
        user_id: driver.user_id,
        title: 'Driver Verification Update',
        message: verification_status === 'approved' 
          ? 'Your driver account has been approved! You can now go online.'
          : 'Your driver account verification was rejected. Please contact support.',
        type: 'system',
        data: { verification_status, notes }
      });

    successResponse(res, { driver }, 'Driver verification updated successfully');

  } catch (error) {
    console.error('Verify driver error:', error);
    errorResponse(res, 'Failed to verify driver', 500);
  }
};

// Get all passengers
const getAllPassengers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const { offset, limit: queryLimit } = paginate(page, limit);

    const { data: passengers, error } = await supabase
      .from('passengers')
      .select(`
        *,
        users!inner(
          id,
          full_name,
          email,
          phone,
          avatar_url,
          is_active,
          created_at
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + queryLimit - 1);

    if (error) {
      return errorResponse(res, 'Failed to get passengers', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('passengers')
      .select('*', { count: 'exact', head: true });

    successResponse(res, {
      passengers,
      pagination: paginationMeta(count, page, limit)
    }, 'Passengers retrieved successfully');

  } catch (error) {
    console.error('Get all passengers error:', error);
    errorResponse(res, 'Failed to get passengers', 500);
  }
};

// Get all orders
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, date_from, date_to } = req.query;
    const { offset, limit: queryLimit } = paginate(page, limit);

    let query = supabase
      .from('orders')
      .select(`
        *,
        passengers!inner(
          id,
          users!inner(
            id,
            full_name,
            phone,
            avatar_url
          )
        ),
        drivers(
          id,
          users!inner(
            id,
            full_name,
            phone,
            avatar_url
          ),
          vehicle_type,
          vehicle_brand,
          vehicle_model,
          rating
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + queryLimit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    if (date_from) {
      query = query.gte('created_at', date_from);
    }

    if (date_to) {
      query = query.lte('created_at', date_to);
    }

    const { data: orders, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get orders', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });

    if (status) {
      countQuery = countQuery.eq('status', status);
    }

    if (date_from) {
      countQuery = countQuery.gte('created_at', date_from);
    }

    if (date_to) {
      countQuery = countQuery.lte('created_at', date_to);
    }

    const { count } = await countQuery;

    successResponse(res, {
      orders,
      pagination: paginationMeta(count, page, limit)
    }, 'Orders retrieved successfully');

  } catch (error) {
    console.error('Get all orders error:', error);
    errorResponse(res, 'Failed to get orders', 500);
  }
};

// Get order by ID
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: order, error } = await supabase
      .from('orders')
      .select(`
        *,
        passengers!inner(
          id,
          users!inner(
            id,
            full_name,
            phone,
            avatar_url
          )
        ),
        drivers(
          id,
          users!inner(
            id,
            full_name,
            phone,
            avatar_url
          ),
          vehicle_type,
          vehicle_brand,
          vehicle_model,
          rating,
          current_location
        ),
        payments(
          id,
          amount,
          payment_method,
          status,
          created_at
        ),
        reviews(
          id,
          rating,
          comment,
          created_at
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      return errorResponse(res, 'Order not found', 404);
    }

    successResponse(res, { order }, 'Order details retrieved successfully');

  } catch (error) {
    console.error('Get order by ID error:', error);
    errorResponse(res, 'Failed to get order details', 500);
  }
};

// Update order status
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const { data: order, error } = await supabase
      .from('orders')
      .update({
        status,
        admin_notes: notes
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update order status', 500);
    }

    // Send notification to passenger and driver
    const notifications = [];
    
    if (order.passenger_id) {
      notifications.push({
        user_id: order.passenger_id,
        title: 'Order Status Update',
        message: `Your order status has been updated to: ${status}`,
        type: 'order',
        data: { order_id: id, status }
      });
    }

    if (order.driver_id) {
      notifications.push({
        user_id: order.driver_id,
        title: 'Order Status Update',
        message: `Order status has been updated to: ${status}`,
        type: 'order',
        data: { order_id: id, status }
      });
    }

    if (notifications.length > 0) {
      await supabase.from('notifications').insert(notifications);
    }

    successResponse(res, { order }, 'Order status updated successfully');

  } catch (error) {
    console.error('Update order status error:', error);
    errorResponse(res, 'Failed to update order status', 500);
  }
};

// Get all payments
const getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, payment_method } = req.query;
    const { offset, limit: queryLimit } = paginate(page, limit);

    let query = supabase
      .from('payments')
      .select(`
        *,
        orders!inner(
          id,
          pickup_address,
          destination_address,
          passengers!inner(
            users!inner(
              full_name,
              phone
            )
          )
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + queryLimit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    if (payment_method) {
      query = query.eq('payment_method', payment_method);
    }

    const { data: payments, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get payments', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('payments')
      .select('*', { count: 'exact', head: true });

    if (status) {
      countQuery = countQuery.eq('status', status);
    }

    if (payment_method) {
      countQuery = countQuery.eq('payment_method', payment_method);
    }

    const { count } = await countQuery;

    successResponse(res, {
      payments,
      pagination: paginationMeta(count, page, limit)
    }, 'Payments retrieved successfully');

  } catch (error) {
    console.error('Get all payments error:', error);
    errorResponse(res, 'Failed to get payments', 500);
  }
};

// Get payment by ID
const getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: payment, error } = await supabase
      .from('payments')
      .select(`
        *,
        orders!inner(
          id,
          pickup_address,
          destination_address,
          passengers!inner(
            users!inner(
              full_name,
              phone,
              avatar_url
            )
          )
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      return errorResponse(res, 'Payment not found', 404);
    }

    successResponse(res, { payment }, 'Payment details retrieved successfully');

  } catch (error) {
    console.error('Get payment by ID error:', error);
    errorResponse(res, 'Failed to get payment details', 500);
  }
};

// Get pricing zones
const getPricingZones = async (req, res) => {
  try {
    const { data: pricingZones, error } = await supabase
      .from('pricing_zones')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return errorResponse(res, 'Failed to get pricing zones', 500);
    }

    successResponse(res, { pricing_zones: pricingZones }, 'Pricing zones retrieved successfully');

  } catch (error) {
    console.error('Get pricing zones error:', error);
    errorResponse(res, 'Failed to get pricing zones', 500);
  }
};

// Create pricing zone
const createPricingZone = async (req, res) => {
  try {
    const { name, base_fare, per_km_rate, per_minute_rate, minimum_fare } = req.body;

    const { data: pricingZone, error } = await supabase
      .from('pricing_zones')
      .insert({
        name,
        base_fare: parseFloat(base_fare),
        per_km_rate: parseFloat(per_km_rate),
        per_minute_rate: parseFloat(per_minute_rate),
        minimum_fare: parseFloat(minimum_fare)
      })
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to create pricing zone', 500);
    }

    successResponse(res, { pricing_zone: pricingZone }, 'Pricing zone created successfully', 201);

  } catch (error) {
    console.error('Create pricing zone error:', error);
    errorResponse(res, 'Failed to create pricing zone', 500);
  }
};

// Update pricing zone
const updatePricingZone = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, base_fare, per_km_rate, per_minute_rate, minimum_fare, is_active } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (base_fare) updateData.base_fare = parseFloat(base_fare);
    if (per_km_rate) updateData.per_km_rate = parseFloat(per_km_rate);
    if (per_minute_rate) updateData.per_minute_rate = parseFloat(per_minute_rate);
    if (minimum_fare) updateData.minimum_fare = parseFloat(minimum_fare);
    if (is_active !== undefined) updateData.is_active = is_active;

    const { data: pricingZone, error } = await supabase
      .from('pricing_zones')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update pricing zone', 500);
    }

    successResponse(res, { pricing_zone: pricingZone }, 'Pricing zone updated successfully');

  } catch (error) {
    console.error('Update pricing zone error:', error);
    errorResponse(res, 'Failed to update pricing zone', 500);
  }
};

// Delete pricing zone
const deletePricingZone = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabase
      .from('pricing_zones')
      .delete()
      .eq('id', id);

    if (error) {
      return errorResponse(res, 'Failed to delete pricing zone', 500);
    }

    successResponse(res, null, 'Pricing zone deleted successfully');

  } catch (error) {
    console.error('Delete pricing zone error:', error);
    errorResponse(res, 'Failed to delete pricing zone', 500);
  }
};

// Get support tickets
const getSupportTickets = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, priority } = req.query;
    const { offset, limit: queryLimit } = paginate(page, limit);

    let query = supabase
      .from('support_tickets')
      .select(`
        *,
        users!inner(
          id,
          full_name,
          email,
          phone,
          avatar_url
        ),
        orders(
          id,
          pickup_address,
          destination_address
        )
      `)
      .order('created_at', { ascending: false })
      .range(offset, offset + queryLimit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    if (priority) {
      query = query.eq('priority', priority);
    }

    const { data: tickets, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get support tickets', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true });

    if (status) {
      countQuery = countQuery.eq('status', status);
    }

    if (priority) {
      countQuery = countQuery.eq('priority', priority);
    }

    const { count } = await countQuery;

    successResponse(res, {
      tickets,
      pagination: paginationMeta(count, page, limit)
    }, 'Support tickets retrieved successfully');

  } catch (error) {
    console.error('Get support tickets error:', error);
    errorResponse(res, 'Failed to get support tickets', 500);
  }
};

// Get support ticket by ID
const getSupportTicketById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: ticket, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        users!inner(
          id,
          full_name,
          email,
          phone,
          avatar_url
        ),
        orders(
          id,
          pickup_address,
          destination_address
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      return errorResponse(res, 'Support ticket not found', 404);
    }

    // Get ticket messages
    const { data: messages } = await supabase
      .from('support_ticket_messages')
      .select(`
        *,
        sender:users!support_ticket_messages_sender_id_fkey(
          id,
          full_name,
          avatar_url
        )
      `)
      .eq('ticket_id', id)
      .order('created_at', { ascending: true });

    successResponse(res, {
      ticket: {
        ...ticket,
        messages
      }
    }, 'Support ticket details retrieved successfully');

  } catch (error) {
    console.error('Get support ticket by ID error:', error);
    errorResponse(res, 'Failed to get support ticket details', 500);
  }
};

// Update support ticket status
const updateSupportTicketStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority, assigned_to } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (assigned_to) updateData.assigned_to = assigned_to;

    const { data: ticket, error } = await supabase
      .from('support_tickets')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update support ticket', 500);
    }

    successResponse(res, { ticket }, 'Support ticket updated successfully');

  } catch (error) {
    console.error('Update support ticket status error:', error);
    errorResponse(res, 'Failed to update support ticket', 500);
  }
};

// Reply to support ticket
const replyToSupportTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    // Get ticket details
    const { data: ticket, error: ticketError } = await supabase
      .from('support_tickets')
      .select('user_id')
      .eq('id', id)
      .single();

    if (ticketError) {
      return errorResponse(res, 'Support ticket not found', 404);
    }

    // Create message
    const { data: messageData, error } = await supabase
      .from('support_ticket_messages')
      .insert({
        ticket_id: id,
        sender_id: req.user.id,
        message,
        is_admin: true
      })
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to send reply', 500);
    }

    // Update ticket status
    await supabase
      .from('support_tickets')
      .update({ status: 'in_progress' })
      .eq('id', id);

    // Send notification to user
    await supabase
      .from('notifications')
      .insert({
        user_id: ticket.user_id,
        title: 'Support Ticket Reply',
        message: 'You have received a reply to your support ticket.',
        type: 'support',
        data: { ticket_id: id }
      });

    successResponse(res, { message: messageData }, 'Reply sent successfully');

  } catch (error) {
    console.error('Reply to support ticket error:', error);
    errorResponse(res, 'Failed to send reply', 500);
  }
};

// Get settings
const getSettings = async (req, res) => {
  try {
    const { data: settings, error } = await supabase
      .from('admin_settings')
      .select('*')
      .order('key');

    if (error) {
      return errorResponse(res, 'Failed to get settings', 500);
    }

    const settingsObject = settings.reduce((acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    }, {});

    successResponse(res, { settings: settingsObject }, 'Settings retrieved successfully');

  } catch (error) {
    console.error('Get settings error:', error);
    errorResponse(res, 'Failed to get settings', 500);
  }
};

// Update settings
const updateSettings = async (req, res) => {
  try {
    const settings = req.body;

    const updates = Object.entries(settings).map(([key, value]) => ({
      key,
      value: typeof value === 'object' ? JSON.stringify(value) : value
    }));

    const { error } = await supabase
      .from('admin_settings')
      .upsert(updates, { onConflict: 'key' });

    if (error) {
      return errorResponse(res, 'Failed to update settings', 500);
    }

    successResponse(res, { settings }, 'Settings updated successfully');

  } catch (error) {
    console.error('Update settings error:', error);
    errorResponse(res, 'Failed to update settings', 500);
  }
};

// Get earnings report
const getEarningsReport = async (req, res) => {
  try {
    const { period = 'month', date_from, date_to } = req.query;

    let startDate = new Date();
    if (date_from) {
      startDate = new Date(date_from);
    } else {
      switch (period) {
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
      }
    }

    const endDate = date_to ? new Date(date_to) : new Date();

    // Get earnings data
    const { data: orders } = await supabase
      .from('orders')
      .select('total_fare, created_at, status')
      .eq('status', 'completed')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    const totalEarnings = orders?.reduce((sum, order) => sum + parseFloat(order.total_fare), 0) || 0;
    const totalOrders = orders?.length || 0;

    // Get payments data
    const { data: payments } = await supabase
      .from('payments')
      .select('amount, status, payment_method, created_at')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    const successfulPayments = payments?.filter(p => p.status === 'success') || [];
    const totalPayments = successfulPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);

    // Group by payment method
    const paymentsByMethod = successfulPayments.reduce((acc, payment) => {
      acc[payment.payment_method] = (acc[payment.payment_method] || 0) + parseFloat(payment.amount);
      return acc;
    }, {});

    successResponse(res, {
      report: {
        period,
        date_range: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        earnings: {
          total: totalEarnings,
          total_formatted: formatCurrency(totalEarnings),
          orders_count: totalOrders,
          average_per_order: totalOrders > 0 ? totalEarnings / totalOrders : 0
        },
        payments: {
          total: totalPayments,
          total_formatted: formatCurrency(totalPayments),
          by_method: paymentsByMethod
        }
      }
    }, 'Earnings report retrieved successfully');

  } catch (error) {
    console.error('Get earnings report error:', error);
    errorResponse(res, 'Failed to get earnings report', 500);
  }
};

// Get orders report
const getOrdersReport = async (req, res) => {
  try {
    const { period = 'month', date_from, date_to } = req.query;

    let startDate = new Date();
    if (date_from) {
      startDate = new Date(date_from);
    } else {
      switch (period) {
        case 'week':
          startDate.setDate(startDate.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(startDate.getMonth() - 1);
          break;
        case 'year':
          startDate.setFullYear(startDate.getFullYear() - 1);
          break;
      }
    }

    const endDate = date_to ? new Date(date_to) : new Date();

    // Get orders data
    const { data: orders } = await supabase
      .from('orders')
      .select('status, total_fare, created_at, distance_km, estimated_duration_minutes')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString());

    // Group by status
    const ordersByStatus = orders?.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {}) || {};

    const completedOrders = orders?.filter(o => o.status === 'completed') || [];
    const totalDistance = completedOrders.reduce((sum, o) => sum + (parseFloat(o.distance_km) || 0), 0);
    const totalDuration = completedOrders.reduce((sum, o) => sum + (parseInt(o.estimated_duration_minutes) || 0), 0);

    successResponse(res, {
      report: {
        period,
        date_range: {
          from: startDate.toISOString(),
          to: endDate.toISOString()
        },
        orders: {
          total: orders?.length || 0,
          by_status: ordersByStatus,
          completed: {
            count: completedOrders.length,
            total_distance: totalDistance,
            total_duration: totalDuration,
            average_distance: completedOrders.length > 0 ? totalDistance / completedOrders.length : 0,
            average_duration: completedOrders.length > 0 ? totalDuration / completedOrders.length : 0
          }
        }
      }
    }, 'Orders report retrieved successfully');

  } catch (error) {
    console.error('Get orders report error:', error);
    errorResponse(res, 'Failed to get orders report', 500);
  }
};

// Get drivers report
const getDriversReport = async (req, res) => {
  try {
    const { data: drivers } = await supabase
      .from('drivers')
      .select(`
        id,
        is_online,
        is_verified,
        verification_status,
        rating,
        total_rides,
        total_earnings,
        created_at,
        users!inner(
          full_name,
          created_at
        )
      `);

    const totalDrivers = drivers?.length || 0;
    const onlineDrivers = drivers?.filter(d => d.is_online).length || 0;
    const verifiedDrivers = drivers?.filter(d => d.is_verified).length || 0;
    const pendingVerification = drivers?.filter(d => d.verification_status === 'pending').length || 0;

    const averageRating = drivers?.length > 0 
      ? drivers.reduce((sum, d) => sum + (d.rating || 0), 0) / drivers.length 
      : 0;

    const totalEarnings = drivers?.reduce((sum, d) => sum + (parseFloat(d.total_earnings) || 0), 0) || 0;
    const totalRides = drivers?.reduce((sum, d) => sum + (d.total_rides || 0), 0) || 0;

    // Top performers
    const topPerformers = drivers
      ?.sort((a, b) => (b.total_rides || 0) - (a.total_rides || 0))
      .slice(0, 10) || [];

    successResponse(res, {
      report: {
        summary: {
          total_drivers: totalDrivers,
          online_drivers: onlineDrivers,
          verified_drivers: verifiedDrivers,
          pending_verification: pendingVerification,
          average_rating: parseFloat(averageRating.toFixed(2)),
          total_earnings: totalEarnings,
          total_earnings_formatted: formatCurrency(totalEarnings),
          total_rides: totalRides
        },
        top_performers: topPerformers.map(driver => ({
          id: driver.id,
          name: driver.users.full_name,
          rating: driver.rating,
          total_rides: driver.total_rides,
          total_earnings: driver.total_earnings,
          total_earnings_formatted: formatCurrency(driver.total_earnings)
        }))
      }
    }, 'Drivers report retrieved successfully');

  } catch (error) {
    console.error('Get drivers report error:', error);
    errorResponse(res, 'Failed to get drivers report', 500);
  }
};

module.exports = {
  getDashboardStats,
  getStatistics,
  getAllUsers,
  getUserById,
  updateUserStatus,
  getAllDrivers,
  getDriverById,
  verifyDriver,
  getAllPassengers,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  getAllPayments,
  getPaymentById,
  getPricingZones,
  createPricingZone,
  updatePricingZone,
  deletePricingZone,
  getSupportTickets,
  getSupportTicketById,
  updateSupportTicketStatus,
  replyToSupportTicket,
  getSettings,
  updateSettings,
  getEarningsReport,
  getOrdersReport,
  getDriversReport
};
