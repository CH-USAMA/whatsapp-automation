const db = require('./config/db');

async function migrateCurrency() {
    try {
        console.log('Migrating currency to South African Rand (R)...');

        // Update column default
        await db.query("ALTER TABLE payments ALTER COLUMN currency SET DEFAULT 'R'");

        // Update existing records
        const [result] = await db.query("UPDATE payments SET currency = 'R' WHERE currency = 'PKR'");

        console.log(`Success! Updated column default and modified ${result.affectedRows} existing records.`);
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        process.exit();
    }
}

migrateCurrency();
