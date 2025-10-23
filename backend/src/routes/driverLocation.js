const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const {
  getDriverLocations,
  updateDriverLocation,
  updateDriverStatus,
  getDriverStats,
  getNearbyDrivers
} = require('../controllers/driverLocationController');

// Public routes (for admin dashboard)
router.get('/locations', getDriverLocations);
router.get('/stats', getDriverStats);
router.get('/nearby', getNearbyDrivers);

// Protected routes (for drivers)
router.post('/location/update', authenticateToken, updateDriverLocation);
router.post('/status/update', authenticateToken, updateDriverStatus);

module.exports = router;
