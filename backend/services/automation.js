const db = require('../config/db');

class AutomationService {
    constructor() {
        this.replies = [];
        this.templates = [];
        this.refreshRules();
    }

    async refreshRules() {
        try {
            const [replies] = await db.query('SELECT * FROM auto_replies WHERE is_active = 1');
            const [templates] = await db.query('SELECT * FROM message_templates WHERE is_active = 1');
            this.replies = replies;
            this.templates = templates;
            console.log(`Automation rules refreshed: ${this.replies.length} replies, ${this.templates.length} templates.`);
        } catch (error) {
            console.error('Error refreshing automation rules:', error);
        }
    }

    async processMessage(client, msg, chatId) {
        if (msg.fromMe) return; // Don't auto-reply to self

        const body = (msg.body || msg._data.caption || '').trim();
        if (!body) return;

        // 1. Check for Auto-Replies
        for (const rule of this.replies) {
            let matches = false;
            if (rule.match_type === 'exact') {
                matches = body.toLowerCase() === rule.keyword.toLowerCase();
            } else {
                matches = body.toLowerCase().includes(rule.keyword.toLowerCase());
            }

            if (matches) {
                console.log(`Auto-reply triggered for: "${body}" using keyword: "${rule.keyword}"`);
                await client.sendMessage(chatId, rule.response);
                return; // Stop after first match to prevent loops
            }
        }

        // 2. Check for Dynamic Templates
        for (const template of this.templates) {
            const regex = new RegExp(template.pattern_regex, 'i');
            const match = body.match(regex);

            if (match) {
                console.log(`Dynamic template matched: ${template.name}`);
                const mapping = typeof template.mapping_json === 'string'
                    ? JSON.parse(template.mapping_json)
                    : template.mapping_json;

                const extractedData = {};
                let extractedAmount = null;
                let extractedReference = null;

                Object.keys(mapping).forEach(key => {
                    const groupIndex = mapping[key];
                    if (match[groupIndex]) {
                        extractedData[key] = match[groupIndex];
                        if (key.toLowerCase() === 'amount') extractedAmount = match[groupIndex].replace(/[^\d.]/g, '');
                        if (key.toLowerCase() === 'reference') extractedReference = match[groupIndex];
                    }
                });

                // 1. Store in central template_payments
                await db.query(`
                    INSERT INTO template_payments 
                    (chat_id, message_id, template_id, extracted_data, amount, reference) 
                    VALUES (?, ?, ?, ?, ?, ?)
                `, [
                    chatId,
                    msg.id.id,
                    template.id,
                    JSON.stringify(extractedData),
                    extractedAmount,
                    extractedReference
                ]);

                // 2. Store in Dynamic Table (if exists)
                if (template.table_name) {
                    const fields = Object.keys(extractedData);
                    if (fields.length > 0) {
                        const values = fields.map(f => extractedData[f]);
                        const placeholders = fields.map(() => '?').join(', ');
                        const columns = fields.map(f => `\`${f}\``).join(', ');

                        try {
                            await db.query(`
                                INSERT INTO \`${template.table_name}\` 
                                (chat_id, message_id, ${columns}) 
                                VALUES (?, ?, ${placeholders})
                            `, [chatId, msg.id.id, ...values]);
                            console.log(`Data saved to dynamic table: ${template.table_name}`);
                        } catch (tblErr) {
                            console.error(`Error saving to dynamic table ${template.table_name}:`, tblErr);
                        }
                    }
                }

                // 3. Send Auto-Reply (if configured)
                if (template.reply_message) {
                    let finalReply = template.reply_message;
                    Object.keys(extractedData).forEach(key => {
                        const regexVar = new RegExp(`\\\\{\\\\{${key}\\\\}\\\\}`, 'gi');
                        finalReply = finalReply.replace(regexVar, extractedData[key]);
                    });

                    try {
                        console.log(`Sending template auto-reply to ${chatId}`);
                        await client.sendMessage(chatId, finalReply);
                    } catch (replyErr) {
                        console.error('Error sending template auto-reply:', replyErr);
                    }
                }

                return; // Stop after first template match
            }
        }
    }

    async simulateMatch(text) {
        const body = (text || '').trim();
        if (!body) return { matched: false, reason: 'Empty message' };

        // 1. Check for Auto-Replies
        for (const rule of this.replies) {
            let matches = false;
            if (rule.match_type === 'exact') {
                matches = body.toLowerCase() === rule.keyword.toLowerCase();
            } else {
                matches = body.toLowerCase().includes(rule.keyword.toLowerCase());
            }

            if (matches) {
                return {
                    matched: true,
                    type: 'auto-reply',
                    rule: rule.keyword,
                    response: rule.response
                };
            }
        }

        // 2. Check for Dynamic Templates
        for (const template of this.templates) {
            const regex = new RegExp(template.pattern_regex, 'i');
            const match = body.match(regex);

            if (match) {
                const mapping = typeof template.mapping_json === 'string'
                    ? JSON.parse(template.mapping_json)
                    : template.mapping_json;

                const extractedData = {};
                Object.keys(mapping).forEach(key => {
                    const groupIndex = mapping[key];
                    if (match[groupIndex]) {
                        extractedData[key] = match[groupIndex];
                    }
                });

                return {
                    matched: true,
                    type: 'template',
                    template: template.name,
                    data: extractedData
                };
            }
        }

        return { matched: false, reason: 'No rules matched this message' };
    }
}

module.exports = new AutomationService();
