# 🚀 Quick Start Guide

Get your workflow automation system running with **real email delivery** in 5 minutes!

## Prerequisites

✅ Node.js installed (v16+)  
✅ An email account (Gmail recommended)

---

## Step 1: Install Backend Dependencies

```bash
cd server
npm install
```

Install dependencies for the SMTP email server.

---

## Step 2: Configure Gmail SMTP

**For Gmail users:**

1. Enable 2-Factor Authentication on your Google account
2. Go to: https://myaccount.google.com/apppasswords
3. Generate an App Password for "Mail"
4. Copy the 16-character password

Create `.env` file in the `server` directory:

```env
SMTP_SERVICE=gmail
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=abcd-efgh-ijkl-mnop
FROM_NAME=LogicFlow Workflow

PORT=3000
VITE_API_URL=http://localhost:3000
```

Replace with your actual email and app password.

---

## Step 3: Start Backend Server

```bash
# Still in server directory
npm start
```

You should see:
```
🚀 Email server running on port 3000
📧 SMTP configured for: gmail
👤 Sender: your-email@gmail.com
```

✅ Backend is ready!

---

## Step 4: Start Frontend

Open a **new terminal** and run:

```bash
# Back to project root
cd ..
npm run dev
```

Frontend should be running on http://localhost:8080 (or 8081)

✅ Frontend is ready!

---

## Step 5: Test Email Delivery

1. Open http://localhost:8080 in your browser
2. Click "New Workflow"
3. Add "Send Email" node
4. Click the node → Configure:
   - Recipient: `your-actual-email@gmail.com`
   - Subject: `Test from LogicFlow`
   - Body: `This is a real email!`
5. Click "Save Configuration"
6. Click "Run" button
7. **Check your inbox!** 📬

---

## Troubleshooting

### Backend won't start?
- Make sure port 3000 is not in use
- Check that `.env` file exists in `server` directory
- Verify Node.js is installed: `node --version`

### "Cannot connect to SMTP"?
- Ensure backend is running (`npm start` in server directory)
- Check `.env` file has correct credentials
- For Gmail: Make sure you're using App Password, not regular password

### Email not received?
- Check spam/junk folder
- Wait 30-60 seconds for delivery
- Verify email address is correct
- Check console logs for error messages

---

## Quick Commands

**Start Backend:**
```bash
cd server && npm start
```

**Start Frontend:**
```bash
npm run dev
```

**Test SMTP Connection:**
```bash
cd server && npm test
```

**Check Server Status:**
Visit http://localhost:3000/api/health

---

## What's Working?

✅ Real SMTP email sending  
✅ Automatic delivery to inbox  
✅ Real-time execution logs  
✅ Delivery confirmations  
✅ Message IDs  
✅ Error handling & retry logic  

---

## Next Steps

- Add more nodes (Webhook, Report, Delay, etc.)
- Configure node parameters
- Build complex workflows
- Schedule recurring tasks

**Enjoy your automated workflow system!** 🎉

