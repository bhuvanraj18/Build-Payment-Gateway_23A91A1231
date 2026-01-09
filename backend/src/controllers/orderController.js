const db = require('../config/db');
const { generateId } = require('../utils/helpers');

exports.createOrder = async (req, res) => {
    const { amount, currency = 'INR', receipt, notes } = req.body;

    // Validation
    if (!Number.isInteger(amount) || amount < 100) {
        return res.status(400).json({
            error: {
                code: 'BAD_REQUEST_ERROR',
                description: 'amount must be at least 100' // Matches spec example text exactness
            }
        });
    }

    const orderId = generateId('order_');

    try {
        const result = await db.query(
            `INSERT INTO orders 
      (id, merchant_id, amount, currency, receipt, notes, status) 
      VALUES ($1, $2, $3, $4, $5, $6, 'created') 
      RETURNING *`,
            [orderId, req.merchant.id, amount, currency, receipt, notes]
        );

        const order = result.rows[0];
        res.status(201).json({
            id: order.id,
            merchant_id: order.merchant_id,
            amount: order.amount,
            currency: order.currency,
            receipt: order.receipt,
            notes: order.notes,
            status: order.status,
            created_at: order.created_at
        });
    } catch (err) {
        console.error('Create Order Error:', err);
        res.status(500).json({ error: { code: 'INTERNAL_ERROR', description: 'Internal Server Error' } });
    }
};

exports.getOrder = async (req, res) => {
    const { orderId } = req.params;

    try {
        const result = await db.query(
            'SELECT * FROM orders WHERE id = $1 AND merchant_id = $2',
            [orderId, req.merchant.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: {
                    code: 'NOT_FOUND_ERROR',
                    description: 'Order not found'
                }
            });
        }

        const order = result.rows[0];
        res.status(200).json(order);
    } catch (err) {
        console.error('Get Order Error:', err);
        res.status(500).json({ error: { code: 'INTERNAL_ERROR', description: 'Internal Server Error' } });
    }
};
