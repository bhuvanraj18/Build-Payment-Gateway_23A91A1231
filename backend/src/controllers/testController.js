const db = require('../config/db');

exports.getTestMerchant = async (req, res) => {
    try {
        const result = await db.query("SELECT id, email, api_key FROM merchants WHERE email = 'test@example.com'");

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Test merchant not found' });
        }

        const merchant = result.rows[0];
        res.status(200).json({
            id: merchant.id,
            email: merchant.email,
            api_key: merchant.api_key,
            api_secret: merchant.api_secret,
            seeded: true
        });
    } catch (err) {
        res.status(500).json({ error: 'Internal Error' });
    }
};
