const db = require('./config/db');

async function fixSchema() {
    try {
        console.log('Updating message_templates table...');

        // Check if column exists
        const [columns] = await db.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_NAME = 'message_templates' 
            AND COLUMN_NAME = 'reply_message'
            AND TABLE_SCHEMA = DATABASE()
        `);

        if (columns.length === 0) {
            await db.query(`
                ALTER TABLE message_templates 
                ADD COLUMN reply_message TEXT AFTER is_active
            `);
            console.log('Column reply_message added.');
        } else {
            console.log('Column reply_message already exists.');
        }

        console.log('Schema updated successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error updating schema:', err);
        process.exit(1);
    }
}

fixSchema();
