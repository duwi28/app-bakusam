const supabase = require('../config/database');
const { 
  successResponse, 
  errorResponse,
  formatCurrency
} = require('../utils/helpers');

// Get all orders (for admin or user's own orders)
const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, user_type } = req.query;
    const offset = (page - 1) * limit;
    const userId = req.user.id;
    const userRole = req.user.role;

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
      .range(offset, offset + limit - 1);

    // Filter based on user role
    if (userRole === 'passenger') {
      query = query.eq('passenger_id', userId);
    } else if (userRole === 'driver') {
      query = query.eq('driver_id', userId);
    }
    // Admin can see all orders

    if (status) {
      query = query.eq('status', status);
    }

    const { data: orders, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get orders', 500);
    }

    // Get total count
    let countQuery = supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });

    if (userRole === 'passenger') {
      countQuery = countQuery.eq('passenger_id', userId);
    } else if (userRole === 'driver') {
      countQuery = countQuery.eq('driver_id', userId);
    }

    if (status) {
      countQuery = countQuery.eq('status', status);
    }

    const { count } = await countQuery;

    successResponse(res, {
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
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
    const userId = req.user.id;
    const userRole = req.user.role;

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

    // Add role-based filtering
    if (userRole === 'passenger') {
      query = query.eq('passenger_id', userId);
    } else if (userRole === 'driver') {
      query = query.eq('driver_id', userId);
    }

    const { data: order, error } = await query;

    if (error) {
      return errorResponse(res, 'Order not found', 404);
    }

    successResponse(res, { order }, 'Order details retrieved successfully');

  } catch (error) {
    console.error('Get order by ID error:', error);
    errorResponse(res, 'Failed to get order details', 500);
  }
};

// Track order in real-time
const trackOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    // Get order details
    let query = supabase
      .from('orders')
      .select(`
        id,
        status,
        pickup_location,
        pickup_address,
        destination_location,
        destination_address,
        created_at,
        completed_at,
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
        )
      `)
      .eq('id', id)
      .single();

    // Add role-based filtering
    if (userRole === 'passenger') {
      query = query.eq('passenger_id', userId);
    } else if (userRole === 'driver') {
      query = query.eq('driver_id', userId);
    }

    const { data: order, error } = await query;

    if (error) {
      return errorResponse(res, 'Order not found', 404);
    }

    // Get recent location updates
    const { data: locationUpdates } = await supabase
      .from('order_locations')
      .select('driver_location, passenger_location, timestamp')
      .eq('order_id', id)
      .order('timestamp', { ascending: false })
      .limit(10);

    // Calculate estimated time remaining
    let estimatedTimeRemaining = null;
    if (order.status === 'accepted' || order.status === 'picked_up') {
      // Simple calculation - in real app, use Google Maps API
      estimatedTimeRemaining = Math.floor(Math.random() * 15) + 5; // 5-20 minutes
    }

    successResponse(res, {
      order: {
        id: order.id,
        status: order.status,
        pickup_location: order.pickup_location,
        pickup_address: order.pickup_address,
        destination_location: order.destination_location,
        destination_address: order.destination_address,
        created_at: order.created_at,
        completed_at: order.completed_at,
        estimated_time_remaining: estimatedTimeRemaining,
        passenger: order.passengers?.users,
        driver: order.drivers?.users ? {
          ...order.drivers.users,
          vehicle_type: order.drivers.vehicle_type,
          vehicle_brand: order.drivers.vehicle_brand,
          vehicle_model: order.drivers.vehicle_model,
          rating: order.drivers.rating,
          current_location: order.drivers.current_location
        } : null
      },
      location_updates: locationUpdates
    }, 'Order tracking data retrieved successfully');

  } catch (error) {
    console.error('Track order error:', error);
    errorResponse(res, 'Failed to track order', 500);
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  trackOrder
};
