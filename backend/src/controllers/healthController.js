const db = require('../config/db');

exports.checkHealth = async (req, res) => {
    let dbStatus = 'disconnected';
    try {
        await db.query('SELECT 1');
        dbStatus = 'connected';
    } catch (err) {
        console.error('Health Check DB Error:', err);
    }

    res.status(200).json({
        status: 'healthy',
        database: dbStatus,
        timestamp: new Date().toISOString()
    });
};
