const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { validatePagination, validatePricingZone } = require('../middleware/validation');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Dashboard and statistics
router.get('/dashboard', authenticateToken, requireAdmin, adminController.getDashboardStats);
router.get('/statistics', authenticateToken, requireAdmin, adminController.getStatistics);

// User management
router.get('/users', authenticateToken, requireAdmin, validatePagination, adminController.getAllUsers);
router.get('/users/:id', authenticateToken, requireAdmin, adminController.getUserById);
router.put('/users/:id/status', authenticateToken, requireAdmin, adminController.updateUserStatus);
router.get('/drivers', authenticateToken, requireAdmin, validatePagination, adminController.getAllDrivers);
router.get('/drivers/:id', authenticateToken, requireAdmin, adminController.getDriverById);
router.put('/drivers/:id/verify', authenticateToken, requireAdmin, adminController.verifyDriver);
router.get('/passengers', authenticateToken, requireAdmin, validatePagination, adminController.getAllPassengers);

// Order management
router.get('/orders', authenticateToken, requireAdmin, validatePagination, adminController.getAllOrders);
router.get('/orders/:id', authenticateToken, requireAdmin, adminController.getOrderById);
router.put('/orders/:id/status', authenticateToken, requireAdmin, adminController.updateOrderStatus);

// Payment management
router.get('/payments', authenticateToken, requireAdmin, validatePagination, adminController.getAllPayments);
router.get('/payments/:id', authenticateToken, requireAdmin, adminController.getPaymentById);

// Pricing and zones
router.get('/pricing-zones', authenticateToken, requireAdmin, adminController.getPricingZones);
router.post('/pricing-zones', authenticateToken, requireAdmin, validatePricingZone, adminController.createPricingZone);
router.put('/pricing-zones/:id', authenticateToken, requireAdmin, validatePricingZone, adminController.updatePricingZone);
router.delete('/pricing-zones/:id', authenticateToken, requireAdmin, adminController.deletePricingZone);

// Support tickets
router.get('/support-tickets', authenticateToken, requireAdmin, validatePagination, adminController.getSupportTickets);
router.get('/support-tickets/:id', authenticateToken, requireAdmin, adminController.getSupportTicketById);
router.put('/support-tickets/:id/status', authenticateToken, requireAdmin, adminController.updateSupportTicketStatus);
router.post('/support-tickets/:id/reply', authenticateToken, requireAdmin, adminController.replyToSupportTicket);

// Settings
router.get('/settings', authenticateToken, requireAdmin, adminController.getSettings);
router.put('/settings', authenticateToken, requireAdmin, adminController.updateSettings);

// Reports
router.get('/reports/earnings', authenticateToken, requireAdmin, adminController.getEarningsReport);
router.get('/reports/orders', authenticateToken, requireAdmin, adminController.getOrdersReport);
router.get('/reports/drivers', authenticateToken, requireAdmin, adminController.getDriversReport);

module.exports = router;
