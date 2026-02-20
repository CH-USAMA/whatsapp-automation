const express = require('express');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, process.env.JWT_SECRET || 'secret', (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/whatsapp', authenticateToken, require('./routes/whatsapp'));
app.use('/api/payments', authenticateToken, require('./routes/payments'));
// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'online',
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        timestamp: new Date()
    });
});

app.use('/api/contacts', authenticateToken, require('./routes/contacts'));
app.use('/api/messages', authenticateToken, require('./routes/messages'));
app.use('/api/automation', authenticateToken, require('./routes/automation'));

// WhatsApp Service Initialization
const whatsappService = require('./services/whatsapp');

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
