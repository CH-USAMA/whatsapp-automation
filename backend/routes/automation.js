const express = require('express');
const router = express.Router();
const db = require('../config/db');
const automationService = require('../services/automation');

/** AUTO-REPLIES **/

// Get all auto-replies
router.get('/replies', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM auto_replies ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching auto-replies' });
    }
});

// Create auto-reply
router.post('/replies', async (req, res) => {
    const { keyword, response, match_type } = req.body;
    try {
        await db.query(
            'INSERT INTO auto_replies (keyword, response, match_type) VALUES (?, ?, ?)',
            [keyword, response, match_type || 'contains']
        );
        await automationService.refreshRules();
        res.status(201).json({ message: 'Auto-reply created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating auto-reply' });
    }
});

// Update auto-reply
router.put('/replies/:id', async (req, res) => {
    const { keyword, response, match_type, is_active } = req.body;
    try {
        await db.query(
            'UPDATE auto_replies SET keyword = ?, response = ?, match_type = ?, is_active = ? WHERE id = ?',
            [keyword, response, match_type, is_active, req.params.id]
        );
        await automationService.refreshRules();
        res.json({ message: 'Auto-reply updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating auto-reply' });
    }
});

// Delete auto-reply
router.delete('/replies/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM auto_replies WHERE id = ?', [req.params.id]);
        await automationService.refreshRules();
        res.json({ message: 'Auto-reply deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting auto-reply' });
    }
});

/** MESSAGE TEMPLATES **/

// Get all templates
router.get('/templates', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM message_templates ORDER BY created_at DESC');
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching templates' });
    }
});

// Create template (Enhanced for Visual/Dynamic modes)
router.post('/templates', async (req, res) => {
    const { name, pattern_regex, mapping_json, easy_format, reply_message } = req.body;

    try {
        let finalRegex = pattern_regex;
        let finalMapping = mapping_json;
        const tableName = `tpl_${name.toLowerCase().replace(/\s+/g, '_')}`;

        // If Easy Format is provided, generate Regex and Mapping automatically
        if (easy_format) {
            const placeholders = [...easy_format.matchAll(/\{\{([\w\d]+)\}\}/g)];
            const fields = placeholders.map(p => p[1]);

            // Build Regex (escaping everything except placeholders)
            let regexStr = easy_format.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            fields.forEach((field, index) => {
                regexStr = regexStr.replace(`\\{\\{${field}\\}\\}`, '(.+)');
            });
            finalRegex = regexStr;

            // Build Mapping
            const mappingObj = {};
            fields.forEach((field, index) => {
                mappingObj[field] = index + 1;
            });
            finalMapping = mappingObj;

            // DYNAMIC TABLE CREATION
            let columnSql = fields.map(f => `\`${f}\` TEXT`).join(', ');
            const createTableSql = `
                CREATE TABLE IF NOT EXISTS \`${tableName}\` (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    chat_id VARCHAR(50),
                    message_id VARCHAR(100),
                    ${columnSql},
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            `;
            await db.query(createTableSql);
        }

        await db.query(
            'INSERT INTO message_templates (name, pattern_regex, mapping_json, easy_format, table_name, reply_message) VALUES (?, ?, ?, ?, ?, ?)',
            [name, finalRegex, JSON.stringify(finalMapping), easy_format || null, tableName, reply_message || null]
        );

        await automationService.refreshRules();
        res.status(201).json({ message: 'Dynamic template and table created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating dynamic template: ' + error.message });
    }
});

// Update template
router.put('/templates/:id', async (req, res) => {
    const { name, pattern_regex, mapping_json, easy_format, reply_message } = req.body;

    try {
        let finalRegex = pattern_regex;
        let finalMapping = mapping_json;

        if (easy_format) {
            const placeholders = [...easy_format.matchAll(/\{\{([\w\d]+)\}\}/g)];
            const fields = placeholders.map(p => p[1]);

            let regexStr = easy_format.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            fields.forEach((field) => {
                regexStr = regexStr.replace(`\\{\\{${field}\\}\\}`, '(.+)');
            });
            finalRegex = regexStr;

            const mappingObj = {};
            fields.forEach((field, index) => {
                mappingObj[field] = index + 1;
            });
            finalMapping = mappingObj;
        }

        await db.query(
            'UPDATE message_templates SET name = ?, pattern_regex = ?, mapping_json = ?, easy_format = ?, reply_message = ? WHERE id = ?',
            [name, finalRegex, JSON.stringify(finalMapping), easy_format || null, reply_message || null, req.params.id]
        );

        await automationService.refreshRules();
        res.json({ message: 'Template updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating template: ' + error.message });
    }
});

// Fetch data from dynamic table
router.get('/templates/:id/data', async (req, res) => {
    try {
        const [templates] = await db.query('SELECT * FROM message_templates WHERE id = ?', [req.params.id]);
        if (templates.length === 0 || !templates[0].table_name) {
            return res.status(404).json({ message: 'Template or dynamic table not found' });
        }

        const tableName = templates[0].table_name;
        const [data] = await db.query(`
            SELECT t.*, c.name as contact_name, c.phone 
            FROM \`${tableName}\` t
            LEFT JOIN contacts c ON t.chat_id = c.chat_id
            ORDER BY t.created_at DESC
        `);

        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching dynamic data' });
    }
});

// Delete template
router.delete('/templates/:id', async (req, res) => {
    try {
        await db.query('DELETE FROM message_templates WHERE id = ?', [req.params.id]);
        await automationService.refreshRules();
        res.json({ message: 'Template deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error deleting template' });
    }
});

/** TEMPLATE PAYMENTS (EXTRACTED DATA) **/

router.get('/data', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT tp.*, c.name as contact_name, c.phone as contact_phone, mt.name as template_name
            FROM template_payments tp
            JOIN contacts c ON tp.chat_id = c.chat_id
            LEFT JOIN message_templates mt ON tp.template_id = mt.id
            ORDER BY tp.created_at DESC
            LIMIT 100
        `);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching template data' });
    }
});

/** SIMULATION / TESTING **/

router.post('/test', async (req, res) => {
    const { message } = req.body;
    try {
        const result = await automationService.simulateMatch(message);
        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error running simulation' });
    }
});

module.exports = router;
