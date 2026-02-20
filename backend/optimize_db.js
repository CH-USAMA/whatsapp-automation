const mysql = require('mysql2/promise');
require('dotenv').config();

async function optimizeSchema() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'whatsapp_payments',
        multipleStatements: true
    });

    console.log('Applying performance indexes...');

    const queries = [
        // 1. Messenger Performance
        "CREATE INDEX idx_messages_chat_timestamp ON messages(chat_id, timestamp);",

        // 2. Data Explorer Performance
        "CREATE INDEX idx_tpl_pay_chat_created ON template_payments(chat_id, created_at);",

        // 3. Contact Search Performance
        "CREATE INDEX idx_contacts_name_phone ON contacts(name, phone);",

        // 4. Message Lookup optimization
        "CREATE INDEX idx_messages_type ON messages(type);"
    ];

    for (const query of queries) {
        try {
            console.log(`Running: ${query}`);
            await connection.query(query);
            console.log('Success.');
        } catch (error) {
            if (error.code === 'ER_DUP_KEYNAME') {
                console.log('Index already exists, skipping.');
            } else {
                console.error(`Error: ${error.message}`);
            }
        }
    }

    await connection.end();
    console.log('Database optimization complete.');
}

optimizeSchema().catch(console.error);
