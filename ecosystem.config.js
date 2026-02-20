module.exports = {
    apps: [
        {
            name: 'whatsapp-payment-backend',
            script: 'app.js',
            cwd: './backend',
            instances: 1,
            exec_mode: 'fork',
            autorestart: true,
            env: {
                NODE_ENV: 'production',
            },
            max_memory_restart: '1G'
        },
        {
            name: 'whatsapp-payment-frontend',
            script: './node_modules/vite/bin/vite.js',
            cwd: './web',
            instances: 1,
            exec_mode: 'fork',
            autorestart: true,
            env: {
                NODE_ENV: 'production',
            },
            max_memory_restart: '512M'
        },
    ],
};