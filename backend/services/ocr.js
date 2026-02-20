const Tesseract = require('tesseract.js');
const fs = require('fs');
const pdf = require('pdf-parse');

class OCRService {
    async extractText(filePath, mimetype) {
        try {
            if (mimetype.includes('image')) {
                return await this.extractFromImage(filePath);
            } else if (mimetype.includes('pdf')) {
                return await this.extractFromPDF(filePath);
            }
            return null;
        } catch (error) {
            console.error('OCR Error:', error);
            return null;
        }
    }

    async extractFromImage(filePath) {
        const { data: { text } } = await Tesseract.recognize(filePath, 'eng');
        return text;
    }

    async extractFromPDF(filePath) {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    }
}

module.exports = new OCRService();
