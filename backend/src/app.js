const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./config/db');
const routes = require('./routes/api');
const healthController = require('./controllers/healthController');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
// 1. Health check at root /health as per spec
app.get('/health', healthController.checkHealth);

// 2. API Routes
app.use('/', routes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: { code: 'INTERNAL_ERROR', description: 'Internal Server Error' } });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
