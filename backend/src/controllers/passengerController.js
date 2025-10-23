const supabase = require('../config/database');
const { 
  successResponse, 
  errorResponse,
  calculateDistance,
  calculateFare,
  formatCurrency,
  generateOrderNumber
} = require('../utils/helpers');

// Get passenger profile
const getPassengerProfile = async (req, res) => {
  try {
    const passengerId = req.passenger.id;

    const { data: passenger, error } = await supabase
      .from('passengers')
      .select(`
        *,
        users!inner(
          id,
          email,
          phone,
          full_name,
          avatar_url,
          date_of_birth,
          gender,
          is_verified
        )
      `)
      .eq('id', passengerId)
      .single();

    if (error) {
      return errorResponse(res, 'Passenger profile not found', 404);
    }

    successResponse(res, {
      passenger: {
        id: passenger.id,
        user_id: passenger.user_id,
        emergency_contact_name: passenger.emergency_contact_name,
        emergency_contact_phone: passenger.emergency_contact_phone,
        preferred_payment_method: passenger.preferred_payment_method,
        user: passenger.users
      }
    }, 'Passenger profile retrieved successfully');

  } catch (error) {
    console.error('Get passenger profile error:', error);
    errorResponse(res, 'Failed to get passenger profile', 500);
  }
};

// Update passenger profile
const updatePassengerProfile = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const {
      emergency_contact_name,
      emergency_contact_phone,
      preferred_payment_method
    } = req.body;

    const updateData = {};
    if (emergency_contact_name) updateData.emergency_contact_name = emergency_contact_name;
    if (emergency_contact_phone) updateData.emergency_contact_phone = emergency_contact_phone;
    if (preferred_payment_method) updateData.preferred_payment_method = preferred_payment_method;

    const { data: passenger, error } = await supabase
      .from('passengers')
      .update(updateData)
      .eq('id', passengerId)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update passenger profile', 500);
    }

    successResponse(res, {
      passenger: {
        id: passenger.id,
        emergency_contact_name: passenger.emergency_contact_name,
        emergency_contact_phone: passenger.emergency_contact_phone,
        preferred_payment_method: passenger.preferred_payment_method
      }
    }, 'Passenger profile updated successfully');

  } catch (error) {
    console.error('Update passenger profile error:', error);
    errorResponse(res, 'Failed to update passenger profile', 500);
  }
};

// Create order
const createOrder = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const {
      pickup_location,
      pickup_address,
      destination_location,
      destination_address,
      payment_method,
      notes
    } = req.body;

    // Calculate distance (in a real app, you'd use Google Maps API)
    const distance = calculateDistance(
      pickup_location.lat,
      pickup_location.lng,
      destination_location.lat,
      destination_location.lng
    );

    // Get pricing zone (default for now)
    const { data: pricingZone } = await supabase
      .from('pricing_zones')
      .select('*')
      .eq('is_active', true)
      .single();

    if (!pricingZone) {
      return errorResponse(res, 'Pricing configuration not found', 500);
    }

    // Calculate fare
    const estimatedDuration = Math.round(distance * 3); // Rough estimate: 3 minutes per km
    const totalFare = calculateFare(distance, estimatedDuration, pricingZone);

    // Create order
    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        passenger_id: passengerId,
        pickup_location: `POINT(${pickup_location.lng} ${pickup_location.lat})`,
        pickup_address,
        destination_location: `POINT(${destination_location.lng} ${destination_location.lat})`,
        destination_address,
        distance_km: distance,
        estimated_duration_minutes: estimatedDuration,
        base_fare: pricingZone.base_fare,
        distance_fare: distance * pricingZone.per_km_rate,
        time_fare: (estimatedDuration / 60) * pricingZone.per_minute_rate,
        total_fare: totalFare,
        payment_method,
        notes
      })
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to create order', 500);
    }

    // Find nearby available drivers
    const { data: nearbyDrivers } = await supabase
      .from('drivers')
      .select(`
        id,
        users!inner(
          id,
          full_name,
          avatar_url
        ),
        vehicle_type,
        vehicle_brand,
        vehicle_model,
        rating,
        current_location
      `)
      .eq('is_online', true)
      .eq('is_available', true)
      .eq('is_verified', true);

    // Emit socket event to notify drivers
    const io = req.app.get('io');
    io.emit('new_order', {
      orderId: order.id,
      pickupLocation: pickup_location,
      destinationLocation: destination_location,
      pickupAddress: pickup_address,
      destinationAddress: destination_address,
      totalFare: totalFare,
      nearbyDrivers: nearbyDrivers?.length || 0
    });

    successResponse(res, {
      order: {
        id: order.id,
        pickup_location,
        pickup_address,
        destination_location,
        destination_address,
        distance_km: order.distance_km,
        estimated_duration_minutes: order.estimated_duration_minutes,
        total_fare: order.total_fare,
        total_fare_formatted: formatCurrency(order.total_fare),
        payment_method: order.payment_method,
        status: order.status,
        created_at: order.created_at
      },
      nearby_drivers: nearbyDrivers?.length || 0
    }, 'Order created successfully. Looking for nearby drivers...', 201);

  } catch (error) {
    console.error('Create order error:', error);
    errorResponse(res, 'Failed to create order', 500);
  }
};

// Get passenger orders
const getPassengerOrders = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    let query = supabase
      .from('orders')
      .select(`
        *,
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
      .eq('passenger_id', passengerId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    const { data: orders, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get passenger orders', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('passenger_id', passengerId);

    successResponse(res, {
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }, 'Passenger orders retrieved successfully');

  } catch (error) {
    console.error('Get passenger orders error:', error);
    errorResponse(res, 'Failed to get passenger orders', 500);
  }
};

// Get order details
const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const passengerId = req.passenger.id;

    const { data: order, error } = await supabase
      .from('orders')
      .select(`
        *,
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
      .eq('passenger_id', passengerId)
      .single();

    if (error) {
      return errorResponse(res, 'Order not found', 404);
    }

    successResponse(res, { order }, 'Order details retrieved successfully');

  } catch (error) {
    console.error('Get order details error:', error);
    errorResponse(res, 'Failed to get order details', 500);
  }
};

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const passengerId = req.passenger.id;
    const { reason } = req.body;

    const { data: order, error } = await supabase
      .from('orders')
      .update({ 
        status: 'cancelled',
        notes: reason ? `Passenger cancellation: ${reason}` : 'Passenger cancelled'
      })
      .eq('id', id)
      .eq('passenger_id', passengerId)
      .in('status', ['pending', 'accepted'])
      .select()
      .single();

    if (error || !order) {
      return errorResponse(res, 'Order not found or cannot be cancelled', 404);
    }

    // If driver was assigned, make them available again
    if (order.driver_id) {
      await supabase
        .from('drivers')
        .update({ is_available: true })
        .eq('id', order.driver_id);
    }

    // Emit socket event
    const io = req.app.get('io');
    if (order.driver_id) {
      io.to(order.driver_id).emit('order_status_update', {
        orderId: id,
        status: 'cancelled',
        passengerId
      });
    }

    successResponse(res, { order }, 'Order cancelled successfully');

  } catch (error) {
    console.error('Cancel order error:', error);
    errorResponse(res, 'Failed to cancel order', 500);
  }
};

// Rate driver
const rateDriver = async (req, res) => {
  try {
    const { id } = req.params;
    const passengerId = req.passenger.id;
    const { rating, comment } = req.body;

    // Check if order exists and is completed
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('id, driver_id, status')
      .eq('id', id)
      .eq('passenger_id', passengerId)
      .eq('status', 'completed')
      .single();

    if (orderError || !order) {
      return errorResponse(res, 'Order not found or not completed', 404);
    }

    // Check if already rated
    const { data: existingReview } = await supabase
      .from('reviews')
      .select('id')
      .eq('order_id', id)
      .eq('reviewer_id', req.user.id)
      .single();

    if (existingReview) {
      return errorResponse(res, 'Order already rated', 400);
    }

    // Create review
    const { data: review, error } = await supabase
      .from('reviews')
      .insert({
        order_id: id,
        reviewer_id: req.user.id,
        reviewee_id: order.driver_id,
        rating,
        comment
      })
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to create review', 500);
    }

    // Update driver rating
    const { data: driverReviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('reviewee_id', order.driver_id);

    const averageRating = driverReviews.reduce((sum, review) => sum + review.rating, 0) / driverReviews.length;

    await supabase
      .from('drivers')
      .update({ rating: parseFloat(averageRating.toFixed(2)) })
      .eq('id', order.driver_id);

    successResponse(res, { review }, 'Driver rated successfully');

  } catch (error) {
    console.error('Rate driver error:', error);
    errorResponse(res, 'Failed to rate driver', 500);
  }
};

// Update location
const updateLocation = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const { location } = req.body;

    // Store passenger location for tracking
    // In a real app, you might store this in Redis for real-time tracking
    console.log(`Passenger ${passengerId} location:`, location);

    successResponse(res, {
      location: {
        lat: location.lat,
        lng: location.lng
      }
    }, 'Location updated successfully');

  } catch (error) {
    console.error('Update location error:', error);
    errorResponse(res, 'Failed to update location', 500);
  }
};

// Get nearby drivers
const getNearbyDrivers = async (req, res) => {
  try {
    const { lat, lng, radius = 5 } = req.query; // radius in km

    if (!lat || !lng) {
      return errorResponse(res, 'Location coordinates required', 400);
    }

    // Get nearby drivers (simplified query - in real app use PostGIS)
    const { data: drivers, error } = await supabase
      .from('drivers')
      .select(`
        id,
        users!inner(
          id,
          full_name,
          avatar_url
        ),
        vehicle_type,
        vehicle_brand,
        vehicle_model,
        rating,
        current_location,
        is_online,
        is_available
      `)
      .eq('is_online', true)
      .eq('is_available', true)
      .eq('is_verified', true);

    if (error) {
      return errorResponse(res, 'Failed to get nearby drivers', 500);
    }

    // Filter drivers by distance (simplified)
    const nearbyDrivers = drivers.filter(driver => {
      if (!driver.current_location) return false;
      // In real app, you'd calculate distance using PostGIS
      return true; // Simplified for demo
    }).slice(0, 10); // Limit to 10 drivers

    successResponse(res, {
      drivers: nearbyDrivers,
      count: nearbyDrivers.length
    }, 'Nearby drivers retrieved successfully');

  } catch (error) {
    console.error('Get nearby drivers error:', error);
    errorResponse(res, 'Failed to get nearby drivers', 500);
  }
};

// Get reviews
const getReviews = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { data: reviews, error } = await supabase
      .from('reviews')
      .select(`
        *,
        reviewee:users!reviews_reviewee_id_fkey(
          id,
          full_name,
          avatar_url
        ),
        orders!inner(
          id,
          pickup_address,
          destination_address,
          created_at
        )
      `)
      .eq('reviewer_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return errorResponse(res, 'Failed to get reviews', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('reviewer_id', req.user.id);

    successResponse(res, {
      reviews,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }, 'Reviews retrieved successfully');

  } catch (error) {
    console.error('Get reviews error:', error);
    errorResponse(res, 'Failed to get reviews', 500);
  }
};

// Get ride history
const getRideHistory = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { data: orders, error } = await supabase
      .from('orders')
      .select(`
        id,
        pickup_address,
        destination_address,
        total_fare,
        status,
        created_at,
        completed_at,
        drivers(
          id,
          users!inner(
            id,
            full_name,
            avatar_url
          ),
          vehicle_type,
          vehicle_brand,
          vehicle_model,
          rating
        )
      `)
      .eq('passenger_id', passengerId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return errorResponse(res, 'Failed to get ride history', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('passenger_id', passengerId);

    successResponse(res, {
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }, 'Ride history retrieved successfully');

  } catch (error) {
    console.error('Get ride history error:', error);
    errorResponse(res, 'Failed to get ride history', 500);
  }
};

// Create support ticket
const createSupportTicket = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const { subject, description, order_id } = req.body;

    const { data: ticket, error } = await supabase
      .from('support_tickets')
      .insert({
        user_id: req.user.id,
        order_id: order_id || null,
        subject,
        description,
        status: 'open',
        priority: 'medium'
      })
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to create support ticket', 500);
    }

    successResponse(res, { ticket }, 'Support ticket created successfully', 201);

  } catch (error) {
    console.error('Create support ticket error:', error);
    errorResponse(res, 'Failed to create support ticket', 500);
  }
};

// Get support tickets
const getSupportTickets = async (req, res) => {
  try {
    const passengerId = req.passenger.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { data: tickets, error } = await supabase
      .from('support_tickets')
      .select(`
        *,
        orders(
          id,
          pickup_address,
          destination_address
        )
      `)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return errorResponse(res, 'Failed to get support tickets', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('support_tickets')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', req.user.id);

    successResponse(res, {
      tickets,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }, 'Support tickets retrieved successfully');

  } catch (error) {
    console.error('Get support tickets error:', error);
    errorResponse(res, 'Failed to get support tickets', 500);
  }
};

module.exports = {
  getPassengerProfile,
  updatePassengerProfile,
  createOrder,
  getPassengerOrders,
  getOrderDetails,
  cancelOrder,
  rateDriver,
  updateLocation,
  getNearbyDrivers,
  getReviews,
  getRideHistory,
  createSupportTicket,
  getSupportTickets
};
