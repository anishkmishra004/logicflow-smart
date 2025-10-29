# 📧 Real Email Setup Guide

This guide explains how to enable **real email delivery** in your workflow system.

## Current Status

- ✅ Email simulation is working
- ⏳ Real email delivery requires EmailJS configuration
- 📊 Execution logs show delivery status

## Option 1: EmailJS (Recommended for Frontend)

EmailJS allows sending emails directly from the browser without a backend.

### Step 1: Sign Up
1. Go to [https://www.emailjs.com/](https://www.emailjs.com/)
2. Create a free account
3. Connect your email service (Gmail, Outlook, etc.)

### Step 2: Get Your Credentials
1. Create a **Service** (e.g., Gmail)
2. Create an **Email Template** with these variables:
   - `{{to_email}}` - recipient
   - `{{subject}}` - email subject
   - `{{message}}` - email body
3. Get your:
   - **Service ID** (e.g., `service_abc123`)
   - **Template ID** (e.g., `template_xyz789`)
   - **Public Key** (e.g., `abcdefghijklmnop`)

### Step 3: Configure in Code
Open `src/lib/emailService.ts` and replace:
```typescript
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';
```

### Step 4: Enable Real Emails
In `src/lib/executionServices.ts`, uncomment line 46:
```typescript
const emailResult = await sendEmail({ recipient, subject, body });
```

## Option 2: Backend API (For Production)

For production use, create a backend API endpoint.

### Backend Example (Node.js + Express)

```javascript
// server.js
const express = require('express');
const nodemailer = require('nodemailer');

const app = express();
app.use(express.json());

// Email transporter (Gmail example)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'your-email@gmail.com',
    pass: 'your-app-password'
  }
});

app.post('/api/send-email', async (req, res) => {
  const { recipient, subject, body } = req.body;
  
  try {
    const info = await transporter.sendMail({
      from: 'your-email@gmail.com',
      to: recipient,
      subject: subject,
      text: body
    });
    
    res.json({ 
      success: true, 
      messageId: info.messageId 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

Then update `src/lib/emailService.ts` to use `sendEmailViaAPI()`.

## EmailJS Free Tier Limits

- 200 emails/month
- 40 emails per hour
- Perfect for testing and small projects

## Production Recommendations

For production, consider:
1. **Resend** - Modern email API
2. **SendGrid** - Enterprise email service
3. **AWS SES** - Scalable email service
4. **Mailgun** - Transactional emails

## Testing

1. Configure your email service
2. Add a "Send Email" node in your workflow
3. Configure with a real recipient email
4. Run the workflow
5. Check your inbox! 📬

## Current Demo Mode

The system currently runs in **DEMO MODE** with:
- ✅ Email format validation
- ✅ Configuration stored
- ⚠️ Simulated delivery (not actual emails)
- ✅ Real-time status updates in logs

## Need Help?

Check the console logs to see:
- Sending progress
- Error messages
- Success confirmations

