const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth');

const healthController = require('../controllers/healthController');
const orderController = require('../controllers/orderController');
const paymentController = require('../controllers/paymentController');
const testController = require('../controllers/testController');

// Test & Health
router.get('/health', healthController.checkHealth); // Note: Current spec says /health not /api/v1/health, will handle in app.js
router.get('/api/v1/test/merchant', testController.getTestMerchant);

// Authenticated Routes
router.post('/api/v1/orders', authenticate, orderController.createOrder);
router.get('/api/v1/orders/:orderId', authenticate, orderController.getOrder);

router.post('/api/v1/payments', authenticate, paymentController.createPayment);
router.get('/api/v1/payments/:paymentId', authenticate, paymentController.getPayment);

// Public Routes (Checkout Page)
router.get('/api/v1/orders/:orderId/public', paymentController.getPublicOrder);
router.post('/api/v1/payments/public', paymentController.createPublicPayment);
router.get('/api/v1/payments/:paymentId/public', paymentController.getPublicPayment);

// Merchant Payments
router.get('/api/v1/merchant/payments', authenticate, paymentController.getMerchantPayments);

module.exports = router;
