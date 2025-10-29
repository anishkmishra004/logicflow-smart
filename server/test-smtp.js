// Test SMTP connection
require('dotenv').config();
const nodemailer = require('nodemailer');

async function testConnection() {
  try {
    console.log('🔧 Testing SMTP connection...\n');
    console.log(`Service: ${process.env.SMTP_SERVICE || 'custom'}`);
    console.log(`User: ${process.env.SMTP_USER || 'not configured'}`);
    console.log(`Host: ${process.env.SMTP_HOST || 'default'}\n`);

    let transporter;

    if (process.env.SMTP_SERVICE === 'gmail') {
      transporter = nodemailer.createTransporter({
        service: 'gmail',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    } else if (process.env.SMTP_SERVICE === 'outlook') {
      transporter = nodemailer.createTransporter({
        service: 'hotmail',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    } else {
      transporter = nodemailer.createTransporter({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    }

    await transporter.verify();
    console.log('✅ SMTP connection successful!\n');
    console.log('📧 You can now send emails.\n');

    // Test email sending
    if (process.argv[2]) {
      console.log(`Sending test email to ${process.argv[2]}...`);
      const info = await transporter.sendMail({
        from: `"${process.env.FROM_NAME || 'LogicFlow'}" <${process.env.SMTP_USER}>`,
        to: process.argv[2],
        subject: 'Test Email from LogicFlow',
        text: 'This is a test email from your LogicFlow workflow system!',
        html: '<h2>Test Email</h2><p>This is a test email from your LogicFlow workflow system!</p>',
      });

      console.log(`✅ Test email sent! Message ID: ${info.messageId}`);
    }
  } catch (error) {
    console.error('❌ SMTP connection failed:', error.message);
    console.log('\n💡 Troubleshooting:');
    console.log('1. Check your .env file configuration');
    console.log('2. For Gmail, use App Password (not your regular password)');
    console.log('3. Enable "Less secure app access" or use OAuth2');
    console.log('4. Check firewall/network restrictions');
  }
}

testConnection();

