const db = require('./config/db');

async function migrateWhitelisting() {
    try {
        console.log('Adding is_whitelisted column to contacts table...');

        await db.query('ALTER TABLE contacts ADD COLUMN is_whitelisted BOOLEAN DEFAULT FALSE AFTER phone');

        console.log('Success! Whitelisting column added.');
    } catch (error) {
        if (error.code === 'ER_DUP_COLUMN_NAMES') {
            console.log('Column "is_whitelisted" already exists.');
        } else {
            console.error('Migration failed:', error);
        }
    } finally {
        process.exit();
    }
}

migrateWhitelisting();
