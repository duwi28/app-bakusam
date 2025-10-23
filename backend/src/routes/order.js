const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');
const { validateOrderId, validatePayment, validatePagination } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// Order routes
router.get('/orders', authenticateToken, validatePagination, orderController.getAllOrders);
router.get('/orders/:id', authenticateToken, validateOrderId, orderController.getOrderById);
router.get('/orders/:id/tracking', authenticateToken, validateOrderId, orderController.trackOrder);

// Payment routes
router.post('/payments', authenticateToken, validatePayment, paymentController.createPayment);
router.get('/payments/:id', authenticateToken, paymentController.getPaymentById);
router.post('/payments/:id/verify', authenticateToken, paymentController.verifyPayment);
router.post('/payments/:id/refund', authenticateToken, paymentController.refundPayment);

// Webhook routes (for payment gateways)
router.post('/webhooks/midtrans', paymentController.midtransWebhook);

module.exports = router;
