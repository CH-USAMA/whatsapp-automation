const express = require('express');
const router = express.Router();
const whatsappService = require('../services/whatsapp');

router.get('/status', (req, res) => {
    res.json({
        status: whatsappService.connectionStatus,
        qr: whatsappService.qrString
    });
});

module.exports = router;
