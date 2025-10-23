const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const { validateDriverRegistration, validateLocationUpdate, validatePagination } = require('../middleware/validation');
const { authenticateToken, requireDriver } = require('../middleware/auth');

// Driver registration and profile
router.post('/register', authenticateToken, validateDriverRegistration, driverController.registerDriver);
router.get('/profile', authenticateToken, requireDriver, driverController.getDriverProfile);
router.put('/profile', authenticateToken, requireDriver, driverController.updateDriverProfile);
router.post('/upload-documents', authenticateToken, requireDriver, driverController.uploadDocuments);

// Driver status and location
router.post('/go-online', authenticateToken, requireDriver, driverController.goOnline);
router.post('/go-offline', authenticateToken, requireDriver, driverController.goOffline);
router.post('/update-location', authenticateToken, requireDriver, validateLocationUpdate, driverController.updateLocation);
router.get('/status', authenticateToken, requireDriver, driverController.getDriverStatus);

// Orders and earnings
router.get('/orders', authenticateToken, requireDriver, validatePagination, driverController.getDriverOrders);
router.get('/orders/:id', authenticateToken, requireDriver, driverController.getOrderDetails);
router.post('/orders/:id/accept', authenticateToken, requireDriver, driverController.acceptOrder);
router.post('/orders/:id/start-ride', authenticateToken, requireDriver, driverController.startRide);
router.post('/orders/:id/complete-ride', authenticateToken, requireDriver, driverController.completeRide);
router.post('/orders/:id/cancel', authenticateToken, requireDriver, driverController.cancelOrder);

// Earnings and statistics
router.get('/earnings', authenticateToken, requireDriver, driverController.getEarnings);
router.get('/statistics', authenticateToken, requireDriver, driverController.getStatistics);

// Reviews
router.get('/reviews', authenticateToken, requireDriver, validatePagination, driverController.getReviews);

module.exports = router;
