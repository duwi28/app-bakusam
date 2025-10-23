const supabase = require('../config/database');
const { successResponse, errorResponse } = require('../utils/helpers');

// Get all drivers with their current locations
const getDriverLocations = async (req, res) => {
  try {
    const { vehicle_type, status, is_online } = req.query;

    let query = supabase
      .from('drivers')
      .select(`
        id,
        user_id,
        license_number,
        vehicle_type,
        vehicle_number,
        is_online,
        current_latitude,
        current_longitude,
        last_seen,
        status,
        rating,
        total_trips,
        total_earnings,
        users!inner(
          full_name,
          phone,
          email
        )
      `);

    // Apply filters
    if (vehicle_type) {
      query = query.eq('vehicle_type', vehicle_type);
    }

    if (status) {
      query = query.eq('status', status);
    }

    if (is_online !== undefined) {
      query = query.eq('is_online', is_online === 'true');
    }

    const { data: drivers, error } = await query;

    if (error) {
      return errorResponse(res, req.t('driver.notFound'), 404);
    }

    // Transform data for frontend
    const transformedDrivers = drivers.map(driver => ({
      id: driver.id,
      name: driver.users.full_name,
      phone: driver.users.phone,
      email: driver.users.email,
      vehicleType: driver.vehicle_type,
      vehicleNumber: driver.vehicle_number,
      licenseNumber: driver.license_number,
      isOnline: driver.is_online,
      currentLocation: {
        lat: driver.current_latitude || 0,
        lng: driver.current_longitude || 0
      },
      lastSeen: driver.last_seen,
      rating: driver.rating || 0,
      totalTrips: driver.total_trips || 0,
      earnings: driver.total_earnings || 0,
      status: driver.status || 'offline'
    }));

    return successResponse(res, {
      drivers: transformedDrivers,
      total: transformedDrivers.length,
      online: transformedDrivers.filter(d => d.isOnline).length,
      offline: transformedDrivers.filter(d => !d.isOnline).length,
      motor: transformedDrivers.filter(d => d.vehicleType === 'motor').length,
      mobil: transformedDrivers.filter(d => d.vehicleType === 'mobil').length
    });

  } catch (error) {
    console.error('Get driver locations error:', error);
    return errorResponse(res, req.t('general.error'), 500);
  }
};

// Update driver location (called by mobile app)
const updateDriverLocation = async (req, res) => {
  try {
    const { driver_id, latitude, longitude, status } = req.body;
    const userId = req.user.id;

    // Verify driver ownership
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id, user_id')
      .eq('id', driver_id)
      .eq('user_id', userId)
      .single();

    if (driverError || !driver) {
      return errorResponse(res, req.t('driver.notFound'), 404);
    }

    // Update driver location
    const { data, error } = await supabase
      .from('drivers')
      .update({
        current_latitude: latitude,
        current_longitude: longitude,
        last_seen: new Date().toISOString(),
        status: status || 'available',
        is_online: true
      })
      .eq('id', driver_id)
      .select()
      .single();

    if (error) {
      return errorResponse(res, req.t('driver.profileUpdated'), 500);
    }

    // Emit real-time update to admin dashboard
    const io = req.app.get('io');
    if (io) {
      io.emit('driverLocationUpdate', {
        driverId: driver_id,
        location: { lat: latitude, lng: longitude },
        status: status || 'available'
      });
    }

    return successResponse(res, {
      message: req.t('driver.profileUpdated'),
      driver: data
    });

  } catch (error) {
    console.error('Update driver location error:', error);
    return errorResponse(res, req.t('general.error'), 500);
  }
};

// Update driver status (online/offline)
const updateDriverStatus = async (req, res) => {
  try {
    const { driver_id, status, is_online } = req.body;
    const userId = req.user.id;

    // Verify driver ownership
    const { data: driver, error: driverError } = await supabase
      .from('drivers')
      .select('id, user_id')
      .eq('id', driver_id)
      .eq('user_id', userId)
      .single();

    if (driverError || !driver) {
      return errorResponse(res, req.t('driver.notFound'), 404);
    }

    // Update driver status
    const updateData = {
      last_seen: new Date().toISOString()
    };

    if (status) updateData.status = status;
    if (is_online !== undefined) updateData.is_online = is_online;

    const { data, error } = await supabase
      .from('drivers')
      .update(updateData)
      .eq('id', driver_id)
      .select()
      .single();

    if (error) {
      return errorResponse(res, req.t('driver.statusChanged'), 500);
    }

    // Emit real-time update to admin dashboard
    const io = req.app.get('io');
    if (io) {
      io.emit('driverStatusChange', {
        driverId: driver_id,
        status: status || data.status,
        isOnline: is_online !== undefined ? is_online : data.is_online
      });
    }

    return successResponse(res, {
      message: req.t('driver.statusChanged'),
      driver: data
    });

  } catch (error) {
    console.error('Update driver status error:', error);
    return errorResponse(res, req.t('general.error'), 500);
  }
};

// Get driver statistics
const getDriverStats = async (req, res) => {
  try {
    const { data: stats, error } = await supabase
      .from('drivers')
      .select('vehicle_type, is_online, status');

    if (error) {
      return errorResponse(res, req.t('general.error'), 500);
    }

    const statistics = {
      total: stats.length,
      online: stats.filter(d => d.is_online).length,
      offline: stats.filter(d => !d.is_online).length,
      motor: stats.filter(d => d.vehicle_type === 'motor').length,
      mobil: stats.filter(d => d.vehicle_type === 'mobil').length,
      available: stats.filter(d => d.status === 'available').length,
      busy: stats.filter(d => d.status === 'busy').length
    };

    return successResponse(res, statistics);

  } catch (error) {
    console.error('Get driver stats error:', error);
    return errorResponse(res, req.t('general.error'), 500);
  }
};

// Get nearby drivers for passenger
const getNearbyDrivers = async (req, res) => {
  try {
    const { latitude, longitude, radius = 5, vehicle_type } = req.query;

    if (!latitude || !longitude) {
      return errorResponse(res, req.t('validation.required'), 400);
    }

    let query = supabase
      .from('drivers')
      .select(`
        id,
        vehicle_type,
        vehicle_number,
        is_online,
        current_latitude,
        current_longitude,
        rating,
        total_trips,
        users!inner(
          full_name,
          phone
        )
      `)
      .eq('is_online', true)
      .eq('status', 'available');

    if (vehicle_type) {
      query = query.eq('vehicle_type', vehicle_type);
    }

    const { data: drivers, error } = await query;

    if (error) {
      return errorResponse(res, req.t('driver.notFound'), 404);
    }

    // Filter by radius (simple distance calculation)
    const nearbyDrivers = drivers.filter(driver => {
      if (!driver.current_latitude || !driver.current_longitude) return false;
      
      const distance = calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        driver.current_latitude,
        driver.current_longitude
      );
      
      return distance <= parseFloat(radius);
    });

    // Sort by distance
    nearbyDrivers.sort((a, b) => {
      const distanceA = calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        a.current_latitude,
        a.current_longitude
      );
      const distanceB = calculateDistance(
        parseFloat(latitude),
        parseFloat(longitude),
        b.current_latitude,
        b.current_longitude
      );
      return distanceA - distanceB;
    });

    return successResponse(res, {
      drivers: nearbyDrivers,
      total: nearbyDrivers.length,
      center: { lat: parseFloat(latitude), lng: parseFloat(longitude) },
      radius: parseFloat(radius)
    });

  } catch (error) {
    console.error('Get nearby drivers error:', error);
    return errorResponse(res, req.t('general.error'), 500);
  }
};

// Helper function to calculate distance between two points
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in kilometers
};

module.exports = {
  getDriverLocations,
  updateDriverLocation,
  updateDriverStatus,
  getDriverStats,
  getNearbyDrivers
};
