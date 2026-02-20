const express = require('express');
const router = express.Router();
const whatsappService = require('../services/whatsapp');
const db = require('../config/db');

// Get all contacts (paginated)
router.get('/', async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || '';
    const offset = (page - 1) * limit;

    try {
        let query = 'SELECT * FROM contacts';
        let countQuery = 'SELECT COUNT(*) as total FROM contacts';
        const params = [];

        if (search) {
            const searchPattern = `%${search}%`;
            query += ' WHERE name LIKE ? OR phone LIKE ? OR chat_id LIKE ?';
            countQuery += ' WHERE name LIKE ? OR phone LIKE ? OR chat_id LIKE ?';
            params.push(searchPattern, searchPattern, searchPattern);
        }

        query += ' ORDER BY name ASC LIMIT ? OFFSET ?';
        const [rows] = await db.query(query, [...params, limit, offset]);
        const [totalRows] = await db.query(countQuery, params);

        res.json({
            contacts: rows,
            total: totalRows[0].total,
            page,
            limit
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching contacts' });
    }
});

// Create manual contact
router.post('/', async (req, res) => {
    const { name, phone, notes, is_whitelisted } = req.body;
    try {
        if (!phone) {
            return res.status(400).json({ message: 'Phone number is required' });
        }

        // Clean phone and generate chat_id
        const cleanPhone = phone.replace(/\D/g, '');
        const chatId = `${cleanPhone}@c.us`;

        // Check if exists
        const [existing] = await db.query('SELECT id FROM contacts WHERE chat_id = ?', [chatId]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'A contact with this phone number already exists' });
        }

        await db.query(
            'INSERT INTO contacts (chat_id, name, phone, notes, is_whitelisted) VALUES (?, ?, ?, ?, ?)',
            [chatId, name || cleanPhone, cleanPhone, notes || '', is_whitelisted || false]
        );

        res.status(201).json({ message: 'Contact created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating contact' });
    }
});

// Send message to contact
router.post('/:chatId/send', async (req, res) => {
    const { chatId } = req.params;
    const { message } = req.body;
    try {
        if (!message) {
            return res.status(400).json({ message: 'Message content is required' });
        }
        await whatsappService.sendMessage(chatId, message);
        res.json({ message: 'Message sent successfully' });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ message: 'Error sending message via WhatsApp' });
    }
});

// Update contact
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name, notes, is_whitelisted } = req.body;
    try {
        await db.query(
            'UPDATE contacts SET name = ?, notes = ?, is_whitelisted = ? WHERE id = ?',
            [name, notes, is_whitelisted, id]
        );
        res.json({ message: 'Contact updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating contact' });
    }
});

// Delete contact
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM contacts WHERE id = ?', [id]);
        res.json({ message: 'Contact deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting contact' });
    }
});

module.exports = router;
