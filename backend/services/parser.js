class ParserService {
    constructor() {
        // Advanced templates for diverse document types (Quotations, Invoices, Bank Receipts)
        this.templates = [
            {
                name: 'Professional Total',
                regex: /(?:total|total\s?\(incl\)|total\s?amount|total\s?due|invoice\s?total)[:\s]*R?\s*([\d\s,]+\.\d{2})/i,
                extract: (match) => this.cleanAmount(match[1])
            },
            {
                name: 'Standard SubTotal',
                regex: /(?:sub\s?total|nett\s?price)[:\s]*R?\s*([\d\s,]+\.?\d*)/i,
                extract: (match) => this.cleanAmount(match[1])
            },
            {
                name: 'Document Reference',
                regex: /(?:doc|document|inv|invoice|quotation|quote)\s?(?:no|number)?[:\s\#]*([A-Z0-9\-]+)/i,
                extract: (match) => match[1]
            },
            {
                name: 'Standard ZAR Amount',
                regex: /(?:R|ZAR)\s?([\d\s,]+\.\d{2})/i,
                extract: (match) => this.cleanAmount(match[1])
            },
            {
                name: 'Reference Code',
                regex: /(?:ref|reference|ref\s?no)[:\s\#]*([A-Z0-9\-]{4,})/i,
                extract: (match) => match[1]
            },
            {
                name: 'Generic Sent Detection',
                regex: /(?:sent|paid|received|payment of|processed)\s*(?:R|ZAR|Rs\.?|PKR)\s*([\d\s,]+\.?\d*)/i,
                extract: (match) => this.cleanAmount(match[1])
            }
        ];
    }

    cleanAmount(val) {
        if (!val) return null;
        // Remove spaces (thousands separator), commas, and Rand symbol
        // e.g. "34 518.41" -> "34518.41"
        // e.g. "1,200.00" -> "1200.00"
        return val.replace(/[\s,]/g, '').trim();
    }

    parse(text) {
        if (!text) return {};

        // Pre-process: Simplify multiple spaces to single space for regex consistency
        const cleanText = text.replace(/\s+/g, ' ');

        let amount = null;
        let reference = null;
        let beneficiary = null;

        // Try templates first
        for (const template of this.templates) {
            const match = cleanText.match(template.regex);
            if (match) {
                const value = template.extract(match);
                if (template.name.toLowerCase().includes('total') || template.name.toLowerCase().includes('amount') || template.name.toLowerCase().includes('sent')) {
                    if (!amount) amount = value; // Take first strong match
                } else if (template.name.toLowerCase().includes('reference') || template.name.toLowerCase().includes('document')) {
                    if (!reference) reference = value;
                }
            }
        }

        // Generic broad fallback if still not found
        if (!amount) {
            const genericZAR = cleanText.match(/(?:R|ZAR)\s*([\d\s,]+\.\d{2})/i);
            if (genericZAR) amount = this.cleanAmount(genericZAR[1]);
        }

        if (!reference) {
            const genericRef = cleanText.match(/(?:QU|INV|TRX|REF)[\#\-\s]?([0-9A-Z]{4,})/i);
            if (genericRef) reference = genericRef[0];
        }

        return { amount, reference, beneficiary };
    }

    addTemplate(template) {
        this.templates.push(template);
    }
}

module.exports = new ParserService();
