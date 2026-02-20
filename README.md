# 🤖 Jabulani Automation

> **WhatsApp Business Automation & Payment Tracking Dashboard**

Jabulani Automation is a self-hosted, full-stack application that connects to a WhatsApp account and provides a powerful web dashboard to:
- Automatically **track incoming payment messages**
- Set up **auto-reply rules** and **dynamic message templates**
- **Extract structured data** (amounts, references, customer names) from messages using smart regex patterns
- Manage **contacts** with notes and whitelisting
- View **full message history** with media support (images, audio, documents)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Running the Project](#-running-the-project)
- [How It Works](#-how-it-works)
- [Configuration](#-configuration)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📱 **WhatsApp Integration** | Connects via QR code scan using `whatsapp-web.js`. No API keys needed. |
| 💰 **Payment Tracking** | Auto-parses payment confirmation messages and logs them to a database. |
| 🤖 **Auto-Replies** | Create keyword-triggered auto-response rules (exact match or contains). |
| 🎯 **Dynamic Templates** | Define message patterns with variables (e.g. `PAID {{amount}} FOR {{ref}}`). The system automatically extracts the data and stores it. |
| 👥 **Contact Management** | Every sender is catalogued. Add notes, whitelist contacts, view history. |
| 🖼️ **Media Support** | Saves images and documents sent via WhatsApp and links them to messages. |
| 🔍 **Global Search** | Search across all messages and contacts from the dashboard. |
| 📊 **System Health** | Live backend health bar showing uptime, RAM, and heap usage. |
| 🔒 **JWT Authentication** | Secure login portal — all API routes are protected. |

---

## 🛠️ Tech Stack

**Backend**
- [Node.js](https://nodejs.org/) + [Express.js](https://expressjs.com/)
- [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js) — WhatsApp automation
- [MySQL](https://www.mysql.com/) via `mysql2`
- [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) — for reading text from payment receipt images
- [JWT](https://jwt.io/) — authentication
- [PM2](https://pm2.keymetrics.io/) — process management

**Frontend**
- [React.js](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Axios](https://axios-http.com/)
- [Lucide React](https://lucide.dev/) — icons

---

## 📁 Project Structure

```
jabulani-automation/
├── backend/
│   ├── app.js              # Express server entry point
│   ├── .env.example        # ← Copy this to .env and fill in your values
│   ├── config/
│   │   └── db.js           # MySQL connection pool
│   ├── routes/             # API routes (auth, contacts, payments, automation...)
│   ├── services/
│   │   ├── whatsapp.js     # WhatsApp client logic & message handler
│   │   └── automation.js   # Auto-reply & dynamic template engine
│   ├── uploads/            # Saved media files (ignored by git)
│   └── seed.js             # Database seed script
├── web/
│   ├── src/
│   │   ├── pages/          # Dashboard, Contacts, Payments, Automation, Messages
│   │   └── styles/         # Global CSS
│   └── package.json
├── database/
│   └── schema.sql          # Full database schema
├── ecosystem.config.js     # PM2 process manager config
└── README.md
```

---

## ✅ Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** v18+ → [Download](https://nodejs.org/en/download)
- **MySQL** v8+ → [Download](https://dev.mysql.com/downloads/installer/)
- **PM2** (global) → `npm install -g pm2`
- A **WhatsApp account** for the bot (recommend a dedicated number)

---

## 🚀 Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/CH-USAMA/whatsapp-automation.git
cd whatsapp-automation
```

### 2. Set up the database
Open MySQL and run the schema file:
```bash
mysql -u root -p < database/schema.sql
```

### 3. Configure the backend
```bash
cd backend
cp .env.example .env
```
Edit `.env` and fill in your MySQL credentials and a strong JWT secret:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=whatsapp_payments
JWT_SECRET=your_very_strong_secret_key
PORT=3001
```

### 4. Install dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../web
npm install
```

### 5. (Optional) Seed a default admin user
```bash
cd backend
node seed.js
```
This creates a default user: **admin / admin123** — change the password after your first login.

---

## ▶️ Running the Project

### Option A — Using PM2 (Recommended for production)
```bash
# From the project root
pm2 start ecosystem.config.js
pm2 save
```

Check status:
```bash
pm2 status
```

View logs:
```bash
pm2 logs whatsapp-payment-backend
pm2 logs whatsapp-payment-frontend
```

### Option B — Running manually (for development)
```bash
# Terminal 1 — Backend
cd backend && node app.js

# Terminal 2 — Frontend
cd web && npm run dev
```

### Access the App
Once running, open your browser:
- **Dashboard**: http://localhost:5173 (or your configured port)
- **API**: http://localhost:3001

**First-time setup:**
1. Log in with your admin credentials.
2. Go to the **Dashboard** — a QR code will appear.
3. Open WhatsApp on your phone → Linked Devices → Link a Device.
4. Scan the QR code. Your WhatsApp is now connected!

---

## ⚙️ How It Works

```
WhatsApp Message Received
        │
        ▼
┌─────────────────────┐
│ whatsapp.js handler │  ← Receives all incoming messages
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  automation.js      │  ← Checks against rules (loaded into memory)
│                     │
│  1. Auto-Replies    │  ← Keyword match → send reply
│  2. Dynamic Templates│  ← Regex match → extract data → store → send reply
└─────────┬───────────┘
          │
          ▼
┌─────────────────────┐
│  MySQL Database     │  ← Stores messages, contacts, extracted data
└─────────────────────┘
          │
          ▼
┌─────────────────────┐
│  React Dashboard    │  ← View everything in real-time
└─────────────────────┘
```

**Dynamic Templates Example:**

| Visual Format | `PAID {{amount}} FOR {{reference}} FROM {{customer}}` |
|---|---|
| Regex (auto-generated) | `PAID (.+?) FOR (.+?) FROM (.+?)` |
| Incoming message | `PAID 500 FOR INV-2024 FROM John` |
| Extracted data | `{ amount: "500", reference: "INV-2024", customer: "John" }` |
| Auto-reply sent | `Thanks John! Payment of 500 for INV-2024 confirmed.` |

---

## 🔧 Configuration

### Fronted Proxy
The frontend is configured to proxy `/api` calls to the backend. This is set in `web/vite.config.js`. If your backend runs on a different port, update it there.

### PM2 Memory Limits
Configured in `ecosystem.config.js`:
- Backend: auto-restarts if RAM exceeds **1 GB**
- Frontend: auto-restarts if RAM exceeds **512 MB**

### OCR (Optional)
To enable text extraction from payment receipt images, place the Tesseract `eng.traineddata` file in the `backend/` directory. Download from the [Tesseract GitHub](https://github.com/tesseract-ocr/tessdata).

---

## 🛡️ Security Notes

- **Never commit your `.env` file.** It is listed in `.gitignore`.
- **Never commit your `whatsapp-session/` folder.** It contains your WhatsApp login credentials.
- Change the default admin password immediately after first login.
- Use a dedicated WhatsApp number for the bot, not your personal number.

---

## 📄 License

MIT — feel free to use and modify.
