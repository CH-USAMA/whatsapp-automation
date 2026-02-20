const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all payments
router.get('/', async (req, res) => {
    const search = req.query.search || '';
    try {
        let query = `
            SELECT p.*, c.name as contact_name, c.phone as contact_phone, m.body as message_body, 
                   media.file_name, media.mimetype
            FROM payments p
            JOIN contacts c ON p.chat_id = c.chat_id
            LEFT JOIN messages m ON p.message_id = m.message_id
            LEFT JOIN media ON p.message_id = media.message_id
        `;
        const params = [];

        if (search) {
            const searchPattern = `%${search}%`;
            query += ` WHERE p.reference_number LIKE ? OR c.name LIKE ? OR c.phone LIKE ? OR p.amount LIKE ? `;
            params.push(searchPattern, searchPattern, searchPattern, searchPattern);
        }

        query += ' ORDER BY p.created_at DESC';
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching payments' });
    }
});

// Update payment
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { amount, reference_number, status, reason } = req.body;
    const userId = req.user.id; // From auth middleware

    try {
        // Fetch old values for audit log
        const [oldRows] = await db.query('SELECT * FROM payments WHERE id = ?', [id]);
        if (oldRows.length === 0) return res.status(404).json({ message: 'Payment not found' });

        const oldValues = oldRows[0];

        await db.query(
            'UPDATE payments SET amount = ?, reference_number = ?, status = ? WHERE id = ?',
            [amount, reference_number, status, id]
        );

        // Audit Log
        await db.query(
            'INSERT INTO audit_logs (user_id, action, target_table, target_id, old_values, new_values, reason) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [userId, 'EDIT_PAYMENT', 'payments', id, JSON.stringify(oldValues), JSON.stringify({ amount, reference_number, status }), reason]
        );

        res.json({ message: 'Payment updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating payment' });
    }
});

// Delete payment
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const { reason } = req.body;
    const userId = req.user.id;

    try {
        const [oldRows] = await db.query('SELECT * FROM payments WHERE id = ?', [id]);
        if (oldRows.length === 0) return res.status(404).json({ message: 'Payment not found' });

        await db.query('DELETE FROM payments WHERE id = ?', [id]);

        // Audit Log
        await db.query(
            'INSERT INTO audit_logs (user_id, action, target_table, target_id, old_values, reason) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, 'DELETE_PAYMENT', 'payments', id, JSON.stringify(oldRows[0]), reason]
        );

        res.json({ message: 'Payment deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting payment' });
    }
});

module.exports = router;
