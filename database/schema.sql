-- WhatsApp Payment Tracking System - Database Schema

CREATE DATABASE IF NOT EXISTS whatsapp_payments;
USE whatsapp_payments;

-- Users table for web portal access
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contacts table to store WhatsApp contact information
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100),
    phone VARCHAR(20),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages table to store all incoming/outgoing WhatsApp messages
CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_id VARCHAR(50) NOT NULL,
    message_id VARCHAR(100) UNIQUE NOT NULL,
    body TEXT,
    type VARCHAR(20), -- chat, image, document, ptt (audio)
    from_me BOOLEAN DEFAULT FALSE,
    timestamp DATETIME NOT NULL,
    FOREIGN KEY (chat_id) REFERENCES contacts(chat_id) ON DELETE CASCADE
);

-- Media table to track files saved in /uploads
CREATE TABLE IF NOT EXISTS media (
    id INT AUTO_INCREMENT PRIMARY KEY,
    message_id VARCHAR(100) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    mimetype VARCHAR(100),
    ocr_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (message_id) REFERENCES messages(message_id) ON DELETE CASCADE
);

-- Payments table to log structured payment data
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_id VARCHAR(50) NOT NULL,
    message_id VARCHAR(100),
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) DEFAULT 'PKR',
    reference_number VARCHAR(100),
    beneficiary_info TEXT,
    payment_date DATETIME,
    status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    ocr_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chat_id) REFERENCES contacts(chat_id) ON DELETE CASCADE,
    FOREIGN KEY (message_id) REFERENCES messages(message_id) ON DELETE SET NULL
);

-- Audit logs to track edits/deletes in the portal
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    action VARCHAR(50), -- EDIT_PAYMENT, DELETE_PAYMENT, LOGIN, etc.
    target_table VARCHAR(50),
    target_id INT,
    old_values JSON,
    new_values JSON,
    reason TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexing for performance
CREATE INDEX idx_chat_id ON messages(chat_id);
CREATE INDEX idx_message_timestamp ON messages(timestamp);
CREATE INDEX idx_payment_amount ON payments(amount);
CREATE INDEX idx_payment_status ON payments(status);

-- New: Auto-Reply Rules
CREATE TABLE IF NOT EXISTS auto_replies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    keyword VARCHAR(255) NOT NULL,
    response TEXT NOT NULL,
    match_type ENUM('exact', 'contains') DEFAULT 'contains',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- New: Dynamic Message Templates
CREATE TABLE IF NOT EXISTS message_templates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    pattern_regex TEXT NOT NULL, -- e.g. PAYMENT (\d+) FOR ([\w\d]+)
    mapping_json JSON NOT NULL, -- e.g. {"amount": 1, "reference": 2}
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- New: Template Payments (Storage for data extracted via dynamic templates)
CREATE TABLE IF NOT EXISTS template_payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    chat_id VARCHAR(50) NOT NULL,
    message_id VARCHAR(100),
    template_id INT,
    extracted_data JSON, -- Stores full extracted object
    amount DECIMAL(10, 2),
    reference VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (chat_id) REFERENCES contacts(chat_id) ON DELETE CASCADE,
    FOREIGN KEY (message_id) REFERENCES messages(message_id) ON DELETE SET NULL,
    FOREIGN KEY (template_id) REFERENCES message_templates(id) ON DELETE SET NULL
);
