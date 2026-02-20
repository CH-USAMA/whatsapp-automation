const bcrypt = require('bcryptjs');
const db = require('./config/db');

async function seedUser() {
    try {
        const username = 'admin';
        const password = 'admin123';
        const role = 'admin';

        const hashedPassword = await bcrypt.hash(password, 10);

        // Check if user already exists
        const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);

        if (rows.length > 0) {
            console.log('User "admin" already exists.');
        } else {
            await db.query(
                'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
                [username, hashedPassword, role]
            );
            console.log('Dummy user created successfully!');
            console.log('Username: admin');
            console.log('Password: admin123');
        }
    } catch (error) {
        console.error('Error seeding user:', error);
    } finally {
        process.exit();
    }
}

seedUser();
