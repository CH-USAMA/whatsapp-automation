const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all messages with potential payment data
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT m.*, c.name as contact_name, p.amount, p.reference_number, p.status as payment_status, 
                   media.ocr_text, media.file_name, media.mimetype
            FROM messages m
            JOIN contacts c ON m.chat_id = c.chat_id
            LEFT JOIN payments p ON m.message_id = p.message_id
            LEFT JOIN media ON m.message_id = media.message_id
            ORDER BY m.timestamp DESC
            LIMIT 100
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching messages' });
    }
});

// Get messages for a specific contact
router.get('/:chatId', async (req, res) => {
    try {
        const { chatId } = req.params;
        const [rows] = await db.query(`
            SELECT m.*, p.amount, p.reference_number, p.status as payment_status, 
                   media.ocr_text, media.file_name, media.mimetype
            FROM messages m
            LEFT JOIN payments p ON m.message_id = p.message_id
            LEFT JOIN media ON m.message_id = media.message_id
            WHERE m.chat_id = ?
            ORDER BY m.timestamp ASC
        `, [chatId]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching message history' });
    }
});

module.exports = router;
