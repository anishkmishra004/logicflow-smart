// Backend server for email sending with SMTP
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// SMTP Configuration
const createTransporter = () => {
  // Try different SMTP configurations
  if (process.env.SMTP_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD, // Use App Password for Gmail
      },
    });
  } else if (process.env.SMTP_SERVICE === 'outlook') {
    return nodemailer.createTransport({
      service: 'hotmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  } else {
    // Custom SMTP configuration
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }
};

// Email endpoint
app.post('/api/send-email', async (req, res) => {
  try {
    const { recipient, subject, body } = req.body;

    // Validate request
    if (!recipient || !subject) {
      return res.status(400).json({
        success: false,
        message: 'Recipient and subject are required',
      });
    }

    console.log(`📧 Sending email to ${recipient}...`);

    // Create transporter
    const transporter = createTransporter();

    // Send email
    const info = await transporter.sendMail({
      from: `"${process.env.FROM_NAME || 'LogicFlow Workflow'}" <${process.env.SMTP_USER}>`,
      to: recipient,
      subject: subject,
      text: body,
      html: `<p>${body.replace(/\n/g, '<br>')}</p>`,
    });

    console.log(`✅ Email sent successfully! Message ID: ${info.messageId}`);

    return res.json({
      success: true,
      message: `Email delivered successfully to ${recipient}`,
      messageId: info.messageId,
      response: info.response,
    });
  } catch (error) {
    console.error('❌ Email sending error:', error);
    return res.status(500).json({
      success: false,
      message: `Failed to send email: ${error.message}`,
      error: error.toString(),
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SMTP Email Service',
    timestamp: new Date().toISOString(),
  });
});

// Check SMTP configuration
app.get('/api/smtp-status', async (req, res) => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    
    res.json({
      configured: true,
      service: process.env.SMTP_SERVICE || 'custom',
      user: process.env.SMTP_USER,
      message: 'SMTP is properly configured',
    });
  } catch (error) {
    res.status(500).json({
      configured: false,
      error: error.message,
      message: 'SMTP configuration is invalid or missing',
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Email server running on port ${PORT}`);
  console.log(`📧 SMTP configured for: ${process.env.SMTP_SERVICE || 'Custom SMTP'}`);
  console.log(`👤 Sender: ${process.env.SMTP_USER}`);
  console.log(`\n📍 API Endpoints:`);
  console.log(`   POST http://localhost:${PORT}/api/send-email`);
  console.log(`   GET  http://localhost:${PORT}/api/health`);
  console.log(`   GET  http://localhost:${PORT}/api/smtp-status`);
  console.log(`\n💡 Configure SMTP in .env file\n`);
});

