const db = require('../config/db');
const { generateId, validateVPA, validateLuhn, getCardNetwork, validateExpiry } = require('../utils/helpers');

// Helper for delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

exports.createPayment = async (req, res) => {
    const { order_id, method, vpa, card } = req.body;
    const merchantId = req.merchant.id;

    try {
        // 1. Verify Order exists and belongs to merchant
        const orderResult = await db.query(
            'SELECT * FROM orders WHERE id = $1 AND merchant_id = $2',
            [order_id, merchantId]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({
                error: { code: 'NOT_FOUND_ERROR', description: 'Order not found' }
            });
        }
        const order = orderResult.rows[0];

        // 2. Validate Payment Method
        let cardNetwork = null;
        let cardLast4 = null;

        if (method === 'upi') {
            if (!vpa || !validateVPA(vpa)) {
                return res.status(400).json({
                    error: { code: 'INVALID_VPA', description: 'Invalid VPA format' }
                });
            }
        } else if (method === 'card') {
            if (!card || !card.number || !card.expiry_month || !card.expiry_year || !card.cvv || !card.holder_name) {
                return res.status(400).json({
                    error: { code: 'BAD_REQUEST_ERROR', description: 'Missing card details' }
                });
            }

            if (!validateLuhn(card.number)) {
                return res.status(400).json({
                    error: { code: 'INVALID_CARD', description: 'Invalid card number' }
                });
            }
            if (!validateExpiry(card.expiry_month, card.expiry_year)) {
                return res.status(400).json({
                    error: { code: 'EXPIRED_CARD', description: 'Card has expired' }
                });
            }

            cardNetwork = getCardNetwork(card.number);
            cardLast4 = card.number.slice(-4);
        } else {
            return res.status(400).json({
                error: { code: 'BAD_REQUEST_ERROR', description: 'Invalid payment method' }
            });
        }

        // 3. Create Payment Record (Processing)
        const paymentId = generateId('pay_');
        const insertResult = await db.query(
            `INSERT INTO payments 
      (id, order_id, merchant_id, amount, currency, method, status, vpa, card_network, card_last4)
      VALUES ($1, $2, $3, $4, $5, $6, 'processing', $7, $8, $9)
      RETURNING *`,
            [paymentId, order_id, merchantId, order.amount, order.currency, method, vpa, cardNetwork, cardLast4]
        );
        let payment = insertResult.rows[0];

        // 4. Process Payment (Simulated)
        const isTestMode = process.env.TEST_MODE === 'true';
        let processDelay = 0;
        let isSuccess = false;

        if (isTestMode) {
            processDelay = parseInt(process.env.TEST_PROCESSING_DELAY || '1000');
            isSuccess = process.env.TEST_PAYMENT_SUCCESS !== 'false'; // Default true
        } else {
            // Random 5-10s
            processDelay = Math.floor(Math.random() * (10000 - 5000 + 1)) + 5000;
            // Success rates: UPI 90%, Card 95%
            const rand = Math.random();
            if (method === 'upi') isSuccess = rand < 0.90;
            else isSuccess = rand < 0.95;
        }

        await delay(processDelay);

        // Update Status
        const status = isSuccess ? 'success' : 'failed';
        const errorCode = isSuccess ? null : 'PAYMENT_FAILED';
        const errorDesc = isSuccess ? null : 'Payment processing failed';

        const updateResult = await db.query(
            `UPDATE payments 
       SET status = $1, error_code = $2, error_description = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
            [status, errorCode, errorDesc, paymentId]
        );
        payment = updateResult.rows[0];

        // Formatting response based on method
        const response = {
            id: payment.id,
            order_id: payment.order_id,
            amount: payment.amount,
            currency: payment.currency,
            method: payment.method,
            status: payment.status,
            created_at: payment.created_at
        };

        if (method === 'upi') response.vpa = payment.vpa;
        if (method === 'card') {
            response.card_network = payment.card_network;
            response.card_last4 = payment.card_last4;
        }

        res.status(201).json(response);

    } catch (err) {
        console.error('Create Payment Error:', err);
        res.status(500).json({ error: { code: 'INTERNAL_ERROR', description: 'Internal Server Error' } });
    }
};

exports.getPayment = async (req, res) => {
    const { paymentId } = req.params;

    try {
        const result = await db.query(
            'SELECT * FROM payments WHERE id = $1 AND merchant_id = $2',
            [paymentId, req.merchant.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: { code: 'NOT_FOUND_ERROR', description: 'Payment not found' }
            });
        }

        const payment = result.rows[0];
        const response = {
            id: payment.id,
            order_id: payment.order_id,
            amount: payment.amount,
            currency: payment.currency,
            method: payment.method,
            vpa: payment.vpa,
            status: payment.status,
            created_at: payment.created_at,
            updated_at: payment.updated_at
        };
        if (payment.method === 'card') {
            response.card_network = payment.card_network;
            response.card_last4 = payment.card_last4;
            delete response.vpa;
        }

        res.status(200).json(response);

    } catch (err) {
        console.error('Get Payment Error:', err);
        res.status(500).json({ error: { code: 'INTERNAL_ERROR', description: 'Internal Server Error' } });
    }
};

exports.getPublicOrder = async (req, res) => {
    const { orderId } = req.params;
    try {
        const result = await db.query('SELECT id, amount, currency, status, merchant_id FROM orders WHERE id = $1', [orderId]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: { code: 'NOT_FOUND_ERROR', description: 'Order not found' } });
        }
        res.status(200).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: { code: 'INTERNAL_ERROR' } });
    }
};

exports.createPublicPayment = async (req, res) => {
    // Similar to createPayment but derives merchant from order_id
    const { order_id, method, vpa, card } = req.body;

    try {
        // 1. Verify Order exists
        const orderResult = await db.query(
            'SELECT * FROM orders WHERE id = $1',
            [order_id]
        );

        if (orderResult.rows.length === 0) {
            return res.status(404).json({
                error: { code: 'NOT_FOUND_ERROR', description: 'Order not found' }
            });
        }
        const order = orderResult.rows[0];
        const merchantId = order.merchant_id; // Derived from order

        // 2. Validate Payment Method (Reuse logic perfectly)
        let cardNetwork = null;
        let cardLast4 = null;

        if (method === 'upi') {
            if (!vpa || !validateVPA(vpa)) {
                return res.status(400).json({
                    error: { code: 'INVALID_VPA', description: 'Invalid VPA format' }
                });
            }
        } else if (method === 'card') {
            if (!card || !card.number || !card.expiry_month || !card.expiry_year || !card.cvv || !card.holder_name) {
                return res.status(400).json({
                    error: { code: 'BAD_REQUEST_ERROR', description: 'Missing card details' }
                });
            }

            if (!validateLuhn(card.number)) {
                return res.status(400).json({
                    error: { code: 'INVALID_CARD', description: 'Invalid card number' }
                });
            }
            if (!validateExpiry(card.expiry_month, card.expiry_year)) {
                return res.status(400).json({
                    error: { code: 'EXPIRED_CARD', description: 'Card has expired' }
                });
            }

            cardNetwork = getCardNetwork(card.number);
            cardLast4 = card.number.slice(-4);
        } else {
            return res.status(400).json({
                error: { code: 'BAD_REQUEST_ERROR', description: 'Invalid payment method' }
            });
        }

        // 3. Create Payment Record (Processing)
        const paymentId = generateId('pay_');
        const insertResult = await db.query(
            `INSERT INTO payments 
      (id, order_id, merchant_id, amount, currency, method, status, vpa, card_network, card_last4)
      VALUES ($1, $2, $3, $4, $5, $6, 'processing', $7, $8, $9)
      RETURNING *`,
            [paymentId, order_id, merchantId, order.amount, order.currency, method, vpa, cardNetwork, cardLast4]
        );
        let payment = insertResult.rows[0];

        // 4. Process Payment (Simulated)
        const isTestMode = process.env.TEST_MODE === 'true';
        let processDelay = 0;
        let isSuccess = false;

        if (isTestMode) {
            processDelay = parseInt(process.env.TEST_PROCESSING_DELAY || '1000');
            isSuccess = process.env.TEST_PAYMENT_SUCCESS !== 'false';
        } else {
            processDelay = Math.floor(Math.random() * (10000 - 5000 + 1)) + 5000;
            const rand = Math.random();
            if (method === 'upi') isSuccess = rand < 0.90;
            else isSuccess = rand < 0.95;
        }

        await delay(processDelay);

        // Update Status
        const status = isSuccess ? 'success' : 'failed';
        const errorCode = isSuccess ? null : 'PAYMENT_FAILED';
        const errorDesc = isSuccess ? null : 'Payment processing failed';

        const updateResult = await db.query(
            `UPDATE payments 
       SET status = $1, error_code = $2, error_description = $3, updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
            [status, errorCode, errorDesc, paymentId]
        );
        payment = updateResult.rows[0];

        const response = {
            id: payment.id,
            order_id: payment.order_id,
            amount: payment.amount,
            currency: payment.currency,
            method: payment.method,
            status: payment.status,
            created_at: payment.created_at
        };

        if (method === 'upi') response.vpa = payment.vpa;
        if (method === 'card') {
            response.card_network = payment.card_network;
            response.card_last4 = payment.card_last4;
        }

        res.status(201).json(response);

    } catch (err) {
        res.status(500).json({ error: { code: 'INTERNAL_ERROR', description: 'Internal Server Error' } });
    }
};

exports.getPublicPayment = async (req, res) => {
    // Public endpoint to check payment status
    // Security: Ideally should verify something, but for this task just by ID
    const { paymentId } = req.params;

    try {
        const result = await db.query(
            'SELECT id, status, error_code, error_description FROM payments WHERE id = $1',
            [paymentId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: { code: 'NOT_FOUND_ERROR', description: 'Payment not found' }
            });
        }
        res.status(200).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: { code: 'INTERNAL_ERROR' } });
    }
};



exports.getMerchantPayments = async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM payments WHERE merchant_id = $1 ORDER BY created_at DESC',
            [req.merchant.id]
        );
        res.status(200).json(result.rows);
    } catch (err) {
        console.error('Get Merchant Payments Error:', err);
        res.status(500).json({ error: { code: 'INTERNAL_ERROR', description: 'Internal Server Error' } });
    }
};
