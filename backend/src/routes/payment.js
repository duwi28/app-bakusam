const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { validatePayment } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

// Payment routes
router.post('/create', authenticateToken, validatePayment, paymentController.createPayment);
router.get('/:id', authenticateToken, paymentController.getPaymentById);
router.post('/:id/verify', authenticateToken, paymentController.verifyPayment);
router.post('/:id/refund', authenticateToken, paymentController.refundPayment);
router.get('/history', authenticateToken, paymentController.getPaymentHistory);

// Webhook routes (for payment gateways)
router.post('/webhooks/ipaymu', paymentController.ipaymuWebhook);

module.exports = router;
