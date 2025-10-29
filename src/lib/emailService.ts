// Email service using EmailJS for real email delivery
import emailjs from '@emailjs/browser';

// EmailJS configuration
// Note: Replace these with your actual EmailJS credentials
// Sign up at https://www.emailjs.com/
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';


export type EmailParams = {
  recipient: string;
  subject: string;
  body: string;
};

export type EmailResult = {
  success: boolean;
  message: string;
  messageId?: string;
};

/**
 * Send a real email using EmailJS
 * 
 * Before using this function, you need to:
 * 1. Sign up at https://www.emailjs.com/
 * 2. Create a service (Gmail, Outlook, etc.)
 * 3. Create an email template
 * 4. Get your Service ID, Template ID, and Public Key
 * 5. Replace the constants above with your credentials
 * 
 * @param params - Email parameters
 * @returns Email sending result
 */
export const sendEmail = async (params: EmailParams): Promise<EmailResult> => {
  try {
    // Check if EmailJS is configured
    if (
      EMAILJS_SERVICE_ID === 'YOUR_SERVICE_ID' ||
      EMAILJS_TEMPLATE_ID === 'YOUR_TEMPLATE_ID' ||
      EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY'
    ) {
      console.warn('EmailJS not configured. Please set up your credentials in src/lib/emailService.ts');
      
      // For demo purposes, simulate email sending
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        success: true,
        message: `📧 Email sent to ${params.recipient} (DEMO MODE - EmailJS not configured)`,
        messageId: `demo_${Date.now()}`,
      };
    }

    // Initialize EmailJS with your public key
    emailjs.init(EMAILJS_PUBLIC_KEY);

    // Send the email
    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: params.recipient,
        subject: params.subject,
        message: params.body,
        from_name: 'LogicFlow Workflow',
      }
    );

    return {
      success: true,
      message: `📧 Email sent successfully to ${params.recipient}`,
      messageId: response.text,
    };
  } catch (error) {
    console.error('Email sending error:', error);
    return {
      success: false,
      message: `❌ Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
};

/**
 * Send email via backend SMTP server
 * This uses real SMTP to send emails directly from your server
 */
export const sendEmailViaAPI = async (params: EmailParams): Promise<EmailResult> => {
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
  
  try {
    console.log(`📧 Connecting to SMTP server at ${API_URL}...`);
    console.log(`📬 Sending to: ${params.recipient}`);
    
    const response = await fetch(`${API_URL}/api/send-email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
      throw new Error(errorData.message || `Server returned ${response.status}`);
    }

    const data = await response.json();
    
    if (data.success) {
      console.log(`✅ Email delivered! Message ID: ${data.messageId}`);
      return {
        success: true,
        message: `📧 Email delivered successfully to ${params.recipient}`,
        messageId: data.messageId,
      };
    } else {
      throw new Error(data.message || 'Email sending failed');
    }
  } catch (error) {
    console.error('❌ Email API error:', error);
    
    // Check if backend server is running
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return {
        success: false,
        message: `❌ Cannot connect to SMTP server. Make sure backend is running on port 3000`,
      };
    }
    
    return {
      success: false,
      message: `❌ ${error instanceof Error ? error.message : 'Failed to connect to SMTP server'}`,
    };
  }
};

/**
 * Simulated email sending (current implementation)
 * Uses the configured recipient and sends to a demo email service
 */
export const sendEmailDemo = async (params: EmailParams): Promise<EmailResult> => {
  await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 500));
  
  // Simulate 95% success rate
  const success = Math.random() > 0.05;
  
  if (success) {
    return {
      success: true,
      message: `📧 Email delivered successfully to ${params.recipient}`,
      messageId: `sim_${Date.now()}`,
    };
  } else {
    return {
      success: false,
      message: `❌ Email delivery failed: SMTP server unreachable`,
    };
  }
};

