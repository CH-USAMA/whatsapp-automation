const db = require('./config/db');

async function seedAutomation() {
    try {
        console.log('Ensuring automation tables exist...');

        // 0. Create Tables
        await db.query(`
            CREATE TABLE IF NOT EXISTS auto_replies (
                id INT AUTO_INCREMENT PRIMARY KEY,
                keyword VARCHAR(255) NOT NULL,
                response TEXT NOT NULL,
                match_type ENUM('exact', 'contains') DEFAULT 'contains',
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS message_templates (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                pattern_regex TEXT NOT NULL,
                mapping_json JSON NOT NULL,
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await db.query(`
            CREATE TABLE IF NOT EXISTS template_payments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                chat_id VARCHAR(50) NOT NULL,
                message_id VARCHAR(100),
                template_id INT,
                extracted_data JSON,
                amount DECIMAL(10, 2),
                reference VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (chat_id) REFERENCES contacts(chat_id) ON DELETE CASCADE
            )
        `);

        console.log('Seeding automation rules...');

        // 1. Seed Auto-Replies
        const replies = [
            ['hi', 'Hello! I am your automated payment assistant. How can I help you?', 'contains'],
            ['price', 'Our services start from R100. Please check our portal for detailed pricing.', 'contains'],
            ['support', 'For technical support, please email support@snlubes.co.za', 'contains'],
            ['address', 'We are located at 1854 Howe Crescent, Marburg, Port Shepstone.', 'exact']
        ];

        for (const [keyword, response, match_type] of replies) {
            const [exists] = await db.query('SELECT * FROM auto_replies WHERE keyword = ?', [keyword]);
            if (exists.length === 0) {
                await db.query(
                    'INSERT INTO auto_replies (keyword, response, match_type) VALUES (?, ?, ?)',
                    [keyword, response, match_type]
                );
                console.log(`Added auto-reply for: "${keyword}"`);
            }
        }

        // 2. Seed Message Templates
        const templates = [
            [
                'Manual Payment Notification',
                'PAYMENT (\\d+) FOR ([\\w\\d\\-]+)',
                JSON.stringify({ "amount": 1, "reference": 2 })
            ],
            [
                'Voucher Sale',
                'SALE (\\d+) ITEM ([\\w\\s]+)',
                JSON.stringify({ "amount": 1, "product": 2 })
            ]
        ];

        for (const [name, pattern, mapping] of templates) {
            const [exists] = await db.query('SELECT * FROM message_templates WHERE name = ?', [name]);
            if (exists.length === 0) {
                await db.query(
                    'INSERT INTO message_templates (name, pattern_regex, mapping_json) VALUES (?, ?, ?)',
                    [name, pattern, mapping]
                );
                console.log(`Added template: "${name}"`);
            }
        }

        console.log('Automation seeding complete!');
    } catch (error) {
        console.error('Error seeding automation:', error);
    } finally {
        process.exit();
    }
}

seedAutomation();
