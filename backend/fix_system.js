const db = require('./config/db');
const path = require('path');
const fs = require('fs');

async function fixSystem() {
    try {
        console.log('Checking database schema...');

        // Ensure type column exists in messages
        try {
            await db.query('ALTER TABLE messages ADD COLUMN type VARCHAR(20) AFTER body');
            console.log('Added "type" column to messages table.');
        } catch (err) {
            if (err.code === 'ER_DUP_COLUMN_NAMES') {
                console.log('Column "type" already exists.');
            } else {
                console.error('Error adding type column:', err);
            }
        }

        // Check session path
        const sessionPath = path.resolve(__dirname, 'whatsapp-session');
        if (!fs.existsSync(sessionPath)) {
            fs.mkdirSync(sessionPath, { recursive: true });
            console.log('Created session directory:', sessionPath);
        } else {
            console.log('Session directory exists:', sessionPath);
        }

        console.log('System check complete!');
    } catch (error) {
        console.error('Fix failed:', error);
    } finally {
        process.exit();
    }
}

fixSystem();
