const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const path = require('path');
const fs = require('fs');
const db = require('../config/db');
const ocrService = require('./ocr');
const parserService = require('./parser');
const automationService = require('./automation');

class WhatsAppService {
    constructor() {
        this.qrString = null;
        this.connectionStatus = 'disconnected';

        // Use absolute path for session data to ensure persistence in PM2
        const sessionPath = path.resolve(__dirname, '../whatsapp-session');
        console.log('Using absolute session path:', sessionPath);

        this.client = new Client({
            authStrategy: new LocalAuth({
                dataPath: sessionPath
            }),
            puppeteer: {
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        this.initialize();
    }

    initialize() {
        this.client.on('qr', (qr) => {
            console.log('QR RECEIVED', qr);
            this.qrString = qr;
            this.connectionStatus = 'qr_sent';
            qrcode.generate(qr, { small: true });
        });

        this.client.on('ready', () => {
            console.log('WhatsApp Client is ready!');
            this.qrString = null;
            this.connectionStatus = 'connected';
        });

        this.client.on('authenticated', () => {
            console.log('AUTHENTICATED');
            this.connectionStatus = 'authenticated';
        });

        this.client.on('auth_failure', () => {
            console.log('AUTHENTICATION FAILURE');
            this.connectionStatus = 'disconnected';
        });

        this.client.on('disconnected', () => {
            console.log('DISCONNECTED');
            this.connectionStatus = 'disconnected';
        });

        this.client.on('message_create', async (msg) => {
            try {
                // Log all messages (incoming and outgoing) for whitelisted contacts
                await this.processIncomingMessage(msg);
            } catch (error) {
                console.error('Error processing message creation:', error);
            }
        });

        this.client.initialize();
    }

    async processIncomingMessage(msg) {
        const chatId = msg.fromMe ? msg.to : msg.from;
        const messageId = msg.id.id;
        const body = msg.body || msg._data.caption || '';
        const timestamp = new Date(msg.timestamp * 1000);

        // Ensure contact exists and get whitelisting status
        const [contacts] = await db.query(
            'SELECT is_whitelisted FROM contacts WHERE chat_id = ?',
            [chatId]
        );

        let isWhitelisted = false;
        if (contacts.length === 0) {
            // Auto-create new contact (default not whitelisted)
            await db.query(
                'INSERT INTO contacts (chat_id, name, phone) VALUES (?, ?, ?)',
                [chatId, msg._data.notifyName || chatId, chatId.split('@')[0]]
            );
            console.log(`New contact discovered: ${chatId}. Pending whitelisting.`);
        } else {
            isWhitelisted = contacts[0].is_whitelisted;
        }

        // If not whitelisted, stop here. Do not store or parse the message.
        if (!isWhitelisted) {
            return;
        }

        // Save message (only for whitelisted contacts)
        await db.query(
            'INSERT INTO messages (chat_id, message_id, body, type, from_me, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
            [chatId, messageId, body, msg.type, msg.fromMe, timestamp]
        );

        // Handle Media
        if (msg.hasMedia) {
            const media = await msg.downloadMedia();
            if (media) {
                const uploadDir = path.join(__dirname, '../uploads');
                if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

                const fileName = `${Date.now()}_${messageId}.${media.mimetype.split('/')[1]}`;
                const filePath = path.join(uploadDir, fileName);

                fs.writeFileSync(filePath, media.data, { encoding: 'base64' });

                // Log media
                await db.query(
                    'INSERT INTO media (message_id, file_path, file_name, mimetype) VALUES (?, ?, ?, ?)',
                    [messageId, filePath, fileName, media.mimetype]
                );

                // Perform OCR if image or PDF
                if (media.mimetype.includes('image') || media.mimetype.includes('pdf')) {
                    const ocrText = await ocrService.extractText(filePath, media.mimetype);
                    await db.query('UPDATE media SET ocr_text = ? WHERE message_id = ?', [ocrText, messageId]);

                    // Try to parse payment data
                    const paymentData = parserService.parse(ocrText || body);
                    if (paymentData.amount) {
                        await db.query(
                            'INSERT INTO payments (chat_id, message_id, amount, reference_number, beneficiary_info, payment_date) VALUES (?, ?, ?, ?, ?, ?)',
                            [chatId, messageId, paymentData.amount, paymentData.reference, paymentData.beneficiary, timestamp]
                        );
                    }
                }
            }
        } else {
            // Try to parse text message for payment data
            const paymentData = parserService.parse(body);
            if (paymentData.amount) {
                await db.query(
                    'INSERT INTO payments (chat_id, message_id, amount, reference_number, beneficiary_info, payment_date) VALUES (?, ?, ?, ?, ?, ?)',
                    [chatId, messageId, paymentData.amount, paymentData.reference, paymentData.beneficiary, timestamp]
                );
            }
        }

        // 3. Process Auto-Replies and Dynamic Templates
        try {
            await automationService.processMessage(this.client, msg, chatId);
        } catch (autoErr) {
            console.error('Automation Processing Error:', autoErr);
        }
    }

    async sendMessage(chatId, content) {
        return await this.client.sendMessage(chatId, content);
    }
}

module.exports = new WhatsAppService();
