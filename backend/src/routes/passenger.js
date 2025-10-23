const express = require('express');
const router = express.Router();
const passengerController = require('../controllers/passengerController');
const { validateOrderCreation, validateOrderId, validateLocationUpdate, validatePagination } = require('../middleware/validation');
const { authenticateToken, requirePassenger } = require('../middleware/auth');

// Passenger profile
router.get('/profile', authenticateToken, requirePassenger, passengerController.getPassengerProfile);
router.put('/profile', authenticateToken, requirePassenger, passengerController.updatePassengerProfile);

// Orders
router.post('/orders', authenticateToken, requirePassenger, validateOrderCreation, passengerController.createOrder);
router.get('/orders', authenticateToken, requirePassenger, validatePagination, passengerController.getPassengerOrders);
router.get('/orders/:id', authenticateToken, requirePassenger, validateOrderId, passengerController.getOrderDetails);
router.post('/orders/:id/cancel', authenticateToken, requirePassenger, validateOrderId, passengerController.cancelOrder);
router.post('/orders/:id/rate', authenticateToken, requirePassenger, validateOrderId, passengerController.rateDriver);

// Location and tracking
router.post('/update-location', authenticateToken, requirePassenger, validateLocationUpdate, passengerController.updateLocation);
router.get('/nearby-drivers', authenticateToken, requirePassenger, passengerController.getNearbyDrivers);

// Reviews and history
router.get('/reviews', authenticateToken, requirePassenger, validatePagination, passengerController.getReviews);
router.get('/history', authenticateToken, requirePassenger, validatePagination, passengerController.getRideHistory);

// Support
router.post('/support', authenticateToken, requirePassenger, passengerController.createSupportTicket);
router.get('/support', authenticateToken, requirePassenger, validatePagination, passengerController.getSupportTickets);

module.exports = router;
