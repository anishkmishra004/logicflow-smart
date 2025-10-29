# 📧 SMTP Email Setup Guide

## Complete Setup for Real Email Delivery

This guide will help you set up **real email sending** using SMTP protocol with Nodemailer.

## Prerequisites

- Node.js installed
- Email account (Gmail, Outlook, or custom SMTP)

## Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

This installs:
- `express` - Web server
- `nodemailer` - SMTP email client
- `cors` - Cross-origin requests
- `dotenv` - Environment variables

## Step 2: Configure SMTP

Create a `.env` file in the `server` directory:

### Option 1: Gmail SMTP (Recommended)

```env
SMTP_SERVICE=gmail
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
FROM_NAME=LogicFlow Workflow

PORT=3000
VITE_API_URL=http://localhost:3000
```

**Important for Gmail:**
1. Enable 2-factor authentication
2. Go to https://myaccount.google.com/apppasswords
3. Generate an "App Password"
4. Use that app password (not your regular password)

### Option 2: Outlook/Hotmail

```env
SMTP_SERVICE=outlook
SMTP_USER=your-email@outlook.com
SMTP_PASSWORD=your-password
FROM_NAME=LogicFlow Workflow

PORT=3000
VITE_API_URL=http://localhost:3000
```

### Option 3: Custom SMTP (SendGrid, Mailgun, etc.)

```env
SMTP_SERVICE=custom
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASSWORD=your-api-key
FROM_NAME=LogicFlow Workflow

PORT=3000
VITE_API_URL=http://localhost:3000
```

## Step 3: Start Backend Server

```bash
# From server directory
npm start

# Or with auto-reload
npm run dev
```

You should see:
```
🚀 Email server running on port 3000
📧 SMTP configured for: gmail
👤 Sender: your-email@gmail.com

📍 API Endpoints:
   POST http://localhost:3000/api/send-email
   GET  http://localhost:3000/api/health
   GET  http://localhost:3000/api/smtp-status
```

## Step 4: Test SMTP Connection

```bash
# Test SMTP connection
npm test

# Test with sending an email
npm test your-test@email.com
```

## Step 5: Run Frontend

In the main project directory:

```bash
npm run dev
```

Frontend will connect to backend at `http://localhost:3000`

## Step 6: Test Email in Workflow

1. Add "Send Email" node
2. Configure with a real recipient
3. Click "Run"
4. Check execution logs for:
   - ✅ "Connecting to SMTP server..."
   - ✅ "Email delivered successfully"
   - ✅ Message ID in logs
5. Check recipient inbox for the email!

## How It Works

```
Frontend (React) → Backend API → SMTP Server → Recipient Inbox
     ↓                ↓              ↓              ↓
  User clicks    Express server   Gmail/Outlook   Real email
     Run         with Nodemailer  SMTP server      arrives!

```

## API Endpoints

### POST `/api/send-email`
Send an email via SMTP

**Request:**
```json
{
  "recipient": "user@example.com",
  "subject": "Hello from LogicFlow",
  "body": "This is a test email"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Email delivered successfully to user@example.com",
  "messageId": "<12345@mail.gmail.com>"
}
```

### GET `/api/health`
Check if server is running

### GET `/api/smtp-status`
Check SMTP configuration and connection

## Troubleshooting

### "Cannot connect to SMTP server"
- Make sure backend is running (`cd server && npm start`)
- Check if port 3000 is available
- Verify `.env` file exists in `server` directory

### "Authentication failed"
- For Gmail: Use App Password, not regular password
- Check username/password in `.env`
- For Gmail: Enable "Less secure app access" or use App Password

### "Connection timeout"
- Check firewall settings
- Verify SMTP host and port
- Try different SMTP port (587 vs 465)

### Email not received
- Check spam folder
- Verify recipient email is correct
- Check sender's email reputation

## Security Notes

⚠️ **Never commit `.env` file with real credentials!**

The `.env` file contains sensitive information:
- Email passwords
- SMTP credentials
- API keys

Always add `.env` to `.gitignore`

## Running Both Frontend and Backend

### Terminal 1 - Backend:
```bash
cd server
npm start
```

### Terminal 2 - Frontend:
```bash
npm run dev
```

Then access: http://localhost:8080 (or 8081)

## Production Deployment

For production, set environment variables on your hosting platform:

```env
SMTP_SERVICE=gmail
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
PORT=3000
```

And update `VITE_API_URL` to your production API URL.

## Success! ✅

Once configured, your workflow will send **real emails** that arrive in the recipient's inbox within 5-10 seconds!

