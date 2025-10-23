const supabase = require('../config/database');
const multer = require('multer');
const path = require('path');
const { 
  successResponse, 
  errorResponse,
  calculateDistance,
  formatCurrency
} = require('../utils/helpers');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/drivers/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  }
});

// Register as driver
const registerDriver = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      license_number,
      vehicle_type,
      vehicle_brand,
      vehicle_model,
      vehicle_year,
      vehicle_color,
      vehicle_plate,
      bank_account,
      bank_name
    } = req.body;

    // Check if user is already a driver
    const { data: existingDriver } = await supabase
      .from('drivers')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existingDriver) {
      return errorResponse(res, 'User is already registered as a driver', 400);
    }

    // Check if license number is already taken
    const { data: existingLicense } = await supabase
      .from('drivers')
      .select('id')
      .eq('license_number', license_number)
      .single();

    if (existingLicense) {
      return errorResponse(res, 'License number already registered', 400);
    }

    // Create driver profile
    const { data: driver, error } = await supabase
      .from('drivers')
      .insert({
        user_id: userId,
        license_number,
        vehicle_type,
        vehicle_brand,
        vehicle_model,
        vehicle_year,
        vehicle_color,
        vehicle_plate,
        bank_account,
        bank_name,
        verification_status: 'pending'
      })
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to register as driver', 500);
    }

    // Update user role to driver
    await supabase
      .from('users')
      .update({ role: 'driver' })
      .eq('id', userId);

    successResponse(res, {
      driver: {
        id: driver.id,
        license_number: driver.license_number,
        vehicle_type: driver.vehicle_type,
        vehicle_brand: driver.vehicle_brand,
        vehicle_model: driver.vehicle_model,
        verification_status: driver.verification_status
      }
    }, 'Driver registration successful. Please upload required documents for verification.', 201);

  } catch (error) {
    console.error('Register driver error:', error);
    errorResponse(res, 'Driver registration failed', 500);
  }
};

// Get driver profile
const getDriverProfile = async (req, res) => {
  try {
    const driverId = req.driver.id;

    const { data: driver, error } = await supabase
      .from('drivers')
      .select(`
        *,
        users!inner(
          id,
          email,
          phone,
          full_name,
          avatar_url,
          is_verified
        )
      `)
      .eq('id', driverId)
      .single();

    if (error) {
      return errorResponse(res, 'Driver profile not found', 404);
    }

    successResponse(res, {
      driver: {
        id: driver.id,
        user_id: driver.user_id,
        license_number: driver.license_number,
        vehicle_type: driver.vehicle_type,
        vehicle_brand: driver.vehicle_brand,
        vehicle_model: driver.vehicle_model,
        vehicle_year: driver.vehicle_year,
        vehicle_color: driver.vehicle_color,
        vehicle_plate: driver.vehicle_plate,
        vehicle_photo_url: driver.vehicle_photo_url,
        license_photo_url: driver.license_photo_url,
        is_online: driver.is_online,
        is_available: driver.is_available,
        rating: driver.rating,
        total_rides: driver.total_rides,
        total_earnings: driver.total_earnings,
        bank_account: driver.bank_account,
        bank_name: driver.bank_name,
        is_verified: driver.is_verified,
        verification_status: driver.verification_status,
        user: driver.users
      }
    }, 'Driver profile retrieved successfully');

  } catch (error) {
    console.error('Get driver profile error:', error);
    errorResponse(res, 'Failed to get driver profile', 500);
  }
};

// Update driver profile
const updateDriverProfile = async (req, res) => {
  try {
    const driverId = req.driver.id;
    const {
      vehicle_brand,
      vehicle_model,
      vehicle_year,
      vehicle_color,
      vehicle_plate,
      bank_account,
      bank_name
    } = req.body;

    const updateData = {};
    if (vehicle_brand) updateData.vehicle_brand = vehicle_brand;
    if (vehicle_model) updateData.vehicle_model = vehicle_model;
    if (vehicle_year) updateData.vehicle_year = vehicle_year;
    if (vehicle_color) updateData.vehicle_color = vehicle_color;
    if (vehicle_plate) updateData.vehicle_plate = vehicle_plate;
    if (bank_account) updateData.bank_account = bank_account;
    if (bank_name) updateData.bank_name = bank_name;

    const { data: driver, error } = await supabase
      .from('drivers')
      .update(updateData)
      .eq('id', driverId)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update driver profile', 500);
    }

    successResponse(res, {
      driver: {
        id: driver.id,
        vehicle_brand: driver.vehicle_brand,
        vehicle_model: driver.vehicle_model,
        vehicle_year: driver.vehicle_year,
        vehicle_color: driver.vehicle_color,
        vehicle_plate: driver.vehicle_plate,
        bank_account: driver.bank_account,
        bank_name: driver.bank_name
      }
    }, 'Driver profile updated successfully');

  } catch (error) {
    console.error('Update driver profile error:', error);
    errorResponse(res, 'Failed to update driver profile', 500);
  }
};

// Upload documents
const uploadDocuments = async (req, res) => {
  try {
    const driverId = req.driver.id;
    const uploadFields = upload.fields([
      { name: 'vehicle_photo', maxCount: 1 },
      { name: 'license_photo', maxCount: 1 }
    ]);

    uploadFields(req, res, async (err) => {
      if (err) {
        return errorResponse(res, 'File upload error: ' + err.message, 400);
      }

      const updateData = {};
      
      if (req.files.vehicle_photo) {
        updateData.vehicle_photo_url = `/uploads/drivers/${req.files.vehicle_photo[0].filename}`;
      }
      
      if (req.files.license_photo) {
        updateData.license_photo_url = `/uploads/drivers/${req.files.license_photo[0].filename}`;
      }

      if (Object.keys(updateData).length === 0) {
        return errorResponse(res, 'No files uploaded', 400);
      }

      const { data: driver, error } = await supabase
        .from('drivers')
        .update(updateData)
        .eq('id', driverId)
        .select()
        .single();

      if (error) {
        return errorResponse(res, 'Failed to upload documents', 500);
      }

      successResponse(res, {
        driver: {
          id: driver.id,
          vehicle_photo_url: driver.vehicle_photo_url,
          license_photo_url: driver.license_photo_url
        }
      }, 'Documents uploaded successfully');
    });

  } catch (error) {
    console.error('Upload documents error:', error);
    errorResponse(res, 'Failed to upload documents', 500);
  }
};

// Go online
const goOnline = async (req, res) => {
  try {
    const driverId = req.driver.id;

    if (!req.driver.is_verified) {
      return errorResponse(res, 'Driver account must be verified to go online', 400);
    }

    const { data: driver, error } = await supabase
      .from('drivers')
      .update({ 
        is_online: true,
        is_available: true
      })
      .eq('id', driverId)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to go online', 500);
    }

    // Emit socket event
    const io = req.app.get('io');
    io.emit('driver_status_update', {
      driverId,
      isOnline: true,
      isAvailable: true
    });

    successResponse(res, {
      driver: {
        id: driver.id,
        is_online: driver.is_online,
        is_available: driver.is_available
      }
    }, 'Driver is now online');

  } catch (error) {
    console.error('Go online error:', error);
    errorResponse(res, 'Failed to go online', 500);
  }
};

// Go offline
const goOffline = async (req, res) => {
  try {
    const driverId = req.driver.id;

    const { data: driver, error } = await supabase
      .from('drivers')
      .update({ 
        is_online: false,
        is_available: false
      })
      .eq('id', driverId)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to go offline', 500);
    }

    // Emit socket event
    const io = req.app.get('io');
    io.emit('driver_status_update', {
      driverId,
      isOnline: false,
      isAvailable: false
    });

    successResponse(res, {
      driver: {
        id: driver.id,
        is_online: driver.is_online,
        is_available: driver.is_available
      }
    }, 'Driver is now offline');

  } catch (error) {
    console.error('Go offline error:', error);
    errorResponse(res, 'Failed to go offline', 500);
  }
};

// Update location
const updateLocation = async (req, res) => {
  try {
    const driverId = req.driver.id;
    const { location } = req.body;

    const { data: driver, error } = await supabase
      .from('drivers')
      .update({ 
        current_location: `POINT(${location.lng} ${location.lat})`
      })
      .eq('id', driverId)
      .select()
      .single();

    if (error) {
      return errorResponse(res, 'Failed to update location', 500);
    }

    // Emit socket event for real-time tracking
    const io = req.app.get('io');
    io.emit('driver_location_update', {
      driverId,
      location: {
        lat: location.lat,
        lng: location.lng
      }
    });

    successResponse(res, {
      driver: {
        id: driver.id,
        current_location: {
          lat: location.lat,
          lng: location.lng
        }
      }
    }, 'Location updated successfully');

  } catch (error) {
    console.error('Update location error:', error);
    errorResponse(res, 'Failed to update location', 500);
  }
};

// Get driver status
const getDriverStatus = async (req, res) => {
  try {
    const driverId = req.driver.id;

    const { data: driver, error } = await supabase
      .from('drivers')
      .select('is_online, is_available, current_location, rating, total_rides, total_earnings')
      .eq('id', driverId)
      .single();

    if (error) {
      return errorResponse(res, 'Failed to get driver status', 500);
    }

    successResponse(res, {
      driver: {
        id: driverId,
        is_online: driver.is_online,
        is_available: driver.is_available,
        current_location: driver.current_location,
        rating: driver.rating,
        total_rides: driver.total_rides,
        total_earnings: driver.total_earnings
      }
    }, 'Driver status retrieved successfully');

  } catch (error) {
    console.error('Get driver status error:', error);
    errorResponse(res, 'Failed to get driver status', 500);
  }
};

// Get driver orders
const getDriverOrders = async (req, res) => {
  try {
    const driverId = req.driver.id;
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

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
        )
      `)
      .eq('driver_id', driverId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq('status', status);
    }

    const { data: orders, error } = await query;

    if (error) {
      return errorResponse(res, 'Failed to get driver orders', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('driver_id', driverId);

    successResponse(res, {
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalItems: count,
        itemsPerPage: parseInt(limit)
      }
    }, 'Driver orders retrieved successfully');

  } catch (error) {
    console.error('Get driver orders error:', error);
    errorResponse(res, 'Failed to get driver orders', 500);
  }
};

// Get order details
const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const driverId = req.driver.id;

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
        )
      `)
      .eq('id', id)
      .eq('driver_id', driverId)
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

// Accept order
const acceptOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const driverId = req.driver.id;

    // Check if driver is available
    if (!req.driver.is_available) {
      return errorResponse(res, 'Driver is not available', 400);
    }

    // Update order status
    const { data: order, error } = await supabase
      .from('orders')
      .update({ 
        status: 'accepted',
        driver_id: driverId
      })
      .eq('id', id)
      .eq('status', 'pending')
      .select()
      .single();

    if (error || !order) {
      return errorResponse(res, 'Order not found or already accepted', 404);
    }

    // Update driver availability
    await supabase
      .from('drivers')
      .update({ is_available: false })
      .eq('id', driverId);

    // Emit socket event
    const io = req.app.get('io');
    io.to(order.passenger_id).emit('order_status_update', {
      orderId: id,
      status: 'accepted',
      driverId
    });

    successResponse(res, { order }, 'Order accepted successfully');

  } catch (error) {
    console.error('Accept order error:', error);
    errorResponse(res, 'Failed to accept order', 500);
  }
};

// Start ride
const startRide = async (req, res) => {
  try {
    const { id } = req.params;
    const driverId = req.driver.id;

    const { data: order, error } = await supabase
      .from('orders')
      .update({ status: 'picked_up' })
      .eq('id', id)
      .eq('driver_id', driverId)
      .eq('status', 'accepted')
      .select()
      .single();

    if (error || !order) {
      return errorResponse(res, 'Order not found or invalid status', 404);
    }

    // Emit socket event
    const io = req.app.get('io');
    io.to(order.passenger_id).emit('order_status_update', {
      orderId: id,
      status: 'picked_up',
      driverId
    });

    successResponse(res, { order }, 'Ride started successfully');

  } catch (error) {
    console.error('Start ride error:', error);
    errorResponse(res, 'Failed to start ride', 500);
  }
};

// Complete ride
const completeRide = async (req, res) => {
  try {
    const { id } = req.params;
    const driverId = req.driver.id;

    const { data: order, error } = await supabase
      .from('orders')
      .update({ 
        status: 'completed',
        completed_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('driver_id', driverId)
      .eq('status', 'picked_up')
      .select()
      .single();

    if (error || !order) {
      return errorResponse(res, 'Order not found or invalid status', 404);
    }

    // Update driver statistics
    await supabase
      .from('drivers')
      .update({
        total_rides: supabase.raw('total_rides + 1'),
        total_earnings: supabase.raw(`total_earnings + ${order.total_fare}`),
        is_available: true
      })
      .eq('id', driverId);

    // Emit socket event
    const io = req.app.get('io');
    io.to(order.passenger_id).emit('order_status_update', {
      orderId: id,
      status: 'completed',
      driverId
    });

    successResponse(res, { order }, 'Ride completed successfully');

  } catch (error) {
    console.error('Complete ride error:', error);
    errorResponse(res, 'Failed to complete ride', 500);
  }
};

// Cancel order
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const driverId = req.driver.id;
    const { reason } = req.body;

    const { data: order, error } = await supabase
      .from('orders')
      .update({ 
        status: 'cancelled',
        notes: reason ? `Driver cancellation: ${reason}` : 'Driver cancelled'
      })
      .eq('id', id)
      .eq('driver_id', driverId)
      .in('status', ['accepted', 'picked_up'])
      .select()
      .single();

    if (error || !order) {
      return errorResponse(res, 'Order not found or cannot be cancelled', 404);
    }

    // Make driver available again
    await supabase
      .from('drivers')
      .update({ is_available: true })
      .eq('id', driverId);

    // Emit socket event
    const io = req.app.get('io');
    io.to(order.passenger_id).emit('order_status_update', {
      orderId: id,
      status: 'cancelled',
      driverId
    });

    successResponse(res, { order }, 'Order cancelled successfully');

  } catch (error) {
    console.error('Cancel order error:', error);
    errorResponse(res, 'Failed to cancel order', 500);
  }
};

// Get earnings
const getEarnings = async (req, res) => {
  try {
    const driverId = req.driver.id;
    const { period = 'week' } = req.query; // week, month, year

    let dateFilter = new Date();
    switch (period) {
      case 'week':
        dateFilter.setDate(dateFilter.getDate() - 7);
        break;
      case 'month':
        dateFilter.setMonth(dateFilter.getMonth() - 1);
        break;
      case 'year':
        dateFilter.setFullYear(dateFilter.getFullYear() - 1);
        break;
    }

    const { data: orders, error } = await supabase
      .from('orders')
      .select('total_fare, created_at')
      .eq('driver_id', driverId)
      .eq('status', 'completed')
      .gte('created_at', dateFilter.toISOString());

    if (error) {
      return errorResponse(res, 'Failed to get earnings', 500);
    }

    const totalEarnings = orders.reduce((sum, order) => sum + parseFloat(order.total_fare), 0);
    const totalRides = orders.length;

    successResponse(res, {
      earnings: {
        total: totalEarnings,
        total_formatted: formatCurrency(totalEarnings),
        total_rides: totalRides,
        period,
        orders
      }
    }, 'Earnings retrieved successfully');

  } catch (error) {
    console.error('Get earnings error:', error);
    errorResponse(res, 'Failed to get earnings', 500);
  }
};

// Get statistics
const getStatistics = async (req, res) => {
  try {
    const driverId = req.driver.id;

    // Get driver stats
    const { data: driver } = await supabase
      .from('drivers')
      .select('rating, total_rides, total_earnings')
      .eq('id', driverId)
      .single();

    // Get recent orders count
    const { count: recentOrders } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true })
      .eq('driver_id', driverId)
      .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

    // Get average rating from reviews
    const { data: reviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('reviewee_id', req.user.id);

    const averageRating = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
      : 0;

    successResponse(res, {
      statistics: {
        rating: parseFloat(averageRating.toFixed(2)),
        total_rides: driver.total_rides,
        total_earnings: driver.total_earnings,
        total_earnings_formatted: formatCurrency(driver.total_earnings),
        recent_orders: recentOrders,
        is_online: req.driver.is_online,
        is_available: req.driver.is_available
      }
    }, 'Statistics retrieved successfully');

  } catch (error) {
    console.error('Get statistics error:', error);
    errorResponse(res, 'Failed to get statistics', 500);
  }
};

// Get reviews
const getReviews = async (req, res) => {
  try {
    const driverId = req.driver.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { data: reviews, error } = await supabase
      .from('reviews')
      .select(`
        *,
        reviewer:users!reviews_reviewer_id_fkey(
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
      .eq('reviewee_id', req.user.id)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return errorResponse(res, 'Failed to get reviews', 500);
    }

    // Get total count
    const { count } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('reviewee_id', req.user.id);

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

module.exports = {
  registerDriver,
  getDriverProfile,
  updateDriverProfile,
  uploadDocuments,
  goOnline,
  goOffline,
  updateLocation,
  getDriverStatus,
  getDriverOrders,
  getOrderDetails,
  acceptOrder,
  startRide,
  completeRide,
  cancelOrder,
  getEarnings,
  getStatistics,
  getReviews
};
