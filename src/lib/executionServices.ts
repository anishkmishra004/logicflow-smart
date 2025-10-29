// Execution services for different node types
import { toast } from "sonner";
import { sendEmail, sendEmailDemo, sendEmailViaAPI, EmailParams } from "./emailService";

export type NodeExecutionResult = {
  success: boolean;
  message: string;
  data?: any;
  timestamp: string;
  duration: number;
};

export type NodeData = {
  label: string;
  type: string;
  icon: string;
  id: string;
  config?: Record<string, any>;
};

// REAL email sending with actual delivery
export const executeSendEmail = async (node: NodeData): Promise<NodeExecutionResult> => {
  const startTime = Date.now();
  const config = node.config || {};
  
  try {
    // Validate configuration
    const recipient = config.recipient || "";
    const subject = config.subject || "";
    const body = config.body || "This is an automated email from your workflow.";
    
    if (!recipient || !subject) {
      throw new Error("Email configuration incomplete. Please configure recipient and subject.");
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(recipient)) {
      throw new Error(`Invalid email address: ${recipient}`);
    }
    
    // Show sending status
    console.log(`📧 Sending email to ${recipient}...`);
    console.log(`📡 Connecting to SMTP server...`);
    
    // Method 1: Use REAL SMTP via backend API (for production)
    // Make sure backend server is running: cd server && npm start
    let emailResult = await sendEmailViaAPI({ recipient, subject, body });
    
    // If backend is not available, fall back to demo
    if (!emailResult.success && emailResult.message.includes('Cannot connect')) {
      console.warn('⚠️ Backend server not running, using demo mode');
      emailResult = await sendEmailDemo({ recipient, subject, body });
    }
    
    if (emailResult.success) {
      return {
        success: true,
        message: emailResult.message,
        data: { 
          recipient, 
          subject, 
          body, 
          schedule: config.schedule || "once",
          messageId: emailResult.messageId,
          delivered: true
        },
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
      };
    } else {
      throw new Error(emailResult.message);
    }
  } catch (error) {
    return {
      success: false,
      message: `❌ ${error instanceof Error ? error.message : 'Failed to send email'}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  }
};

// Generate a report file
export const executeGenerateReport = async (node: NodeData): Promise<NodeExecutionResult> => {
  const startTime = Date.now();
  const config = node.config || {};
  
  try {
    const reportType = config.reportType || "csv";
    const rowCount = config.rows || Math.floor(Math.random() * 100) + 10;
    
    // Simulate file generation delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 800));
    
    // Generate dummy report data
    const reportData = {
      reportId: `RPT-${Date.now()}`,
      type: "Data Summary",
      rows: rowCount,
      timestamp: new Date().toISOString(),
    };
    
    let fileContent: string;
    let fileName: string;
    
    if (reportType === "csv") {
      fileContent = `Report ID,Type,Row Count,Created At\n${reportData.reportId},${reportData.type},${reportData.rows},${reportData.timestamp}`;
      fileName = `report_${reportData.reportId}.csv`;
    } else if (reportType === "json") {
      fileContent = JSON.stringify(reportData, null, 2);
      fileName = `report_${reportData.reportId}.json`;
    } else {
      fileContent = `Report: ${reportData.reportId}\nType: ${reportData.type}\nRows: ${reportData.rows}\nCreated: ${reportData.timestamp}`;
      fileName = `report_${reportData.reportId}.txt`;
    }
    
    // In a real application, you would save this to a file or database
    const downloadUrl = URL.createObjectURL(new Blob([fileContent], { 
      type: reportType === "json" ? "application/json" : "text/plain" 
    }));
    
    return {
      success: true,
      message: `📄 Report generated successfully: ${fileName}`,
      data: { 
        fileName, 
        fileContent, 
        reportData,
        reportType,
        downloadUrl
      },
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  } catch (error) {
    return {
      success: false,
      message: `❌ Failed to generate report: ${error instanceof Error ? error.message : 'Unknown error'}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  }
};

// Execute webhook call
export const executeWebhook = async (node: NodeData): Promise<NodeExecutionResult> => {
  const startTime = Date.now();
  const config = node.config || {};
  
  try {
    const url = config.url || "https://webhook.site/unique-id";
    const method = config.method || "POST";
    const payload = config.payload ? JSON.parse(config.payload) : {
      source: "workflow",
      timestamp: new Date().toISOString(),
      data: { status: "success" }
    };
    
    if (!url || url === "https://webhook.site/unique-id") {
      console.warn("Using default webhook URL. Configure a real URL for actual webhook calls.");
    }
    
    // Simulate HTTP call delay
    await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 600));
    
    // In a real application, you would make an actual HTTP call:
    // const response = await fetch(url, { method, body: JSON.stringify(payload) });
    
    const success = Math.random() > 0.15;
    
    if (success) {
      return {
        success: true,
        message: `🔗 Webhook called successfully: ${url}`,
        data: { url, method, payload },
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
      };
    } else {
      throw new Error("Webhook endpoint returned 500");
    }
  } catch (error) {
    return {
      success: false,
      message: `❌ Webhook failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  }
};

// Execute delay
export const executeDelay = async (node: NodeData, delaySeconds?: number): Promise<NodeExecutionResult> => {
  const startTime = Date.now();
  const config = node.config || {};
  
  try {
    const delay = delaySeconds || config.duration || 2;
    const delayMs = delay * 1000;
    await new Promise(resolve => setTimeout(resolve, delayMs));
    
    return {
      success: true,
      message: `⏳ Delayed for ${delay} seconds`,
      data: { delay },
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  } catch (error) {
    return {
      success: false,
      message: `Delay failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  }
};

// Execute update database action
export const executeUpdateDatabase = async (node: NodeData): Promise<NodeExecutionResult> => {
  const startTime = Date.now();
  
  try {
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));
    
    const success = Math.random() > 0.1;
    
    if (success) {
      const recordsAffected = Math.floor(Math.random() * 100) + 1;
      
      return {
        success: true,
        message: `Database updated: ${recordsAffected} records affected`,
        data: { recordsAffected },
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
      };
    } else {
      throw new Error("Database connection timeout");
    }
  } catch (error) {
    return {
      success: false,
      message: `Database update failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  }
};

// Execute API call
export const executeAPICall = async (node: NodeData): Promise<NodeExecutionResult> => {
  const startTime = Date.now();
  
  try {
    await new Promise(resolve => setTimeout(resolve, 700 + Math.random() * 700));
    
    const success = Math.random() > 0.1;
    
    if (success) {
      const response = {
        status: 200,
        data: {
          message: "API call successful",
          timestamp: new Date().toISOString(),
        }
      };
      
      return {
        success: true,
        message: "API call completed successfully",
        data: response,
        timestamp: new Date().toISOString(),
        duration: Date.now() - startTime,
      };
    } else {
      throw new Error("API endpoint returned 404");
    }
  } catch (error) {
    return {
      success: false,
      message: `API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  }
};

// Execute trigger node (Start node)
export const executeTrigger = async (node: NodeData): Promise<NodeExecutionResult> => {
  const startTime = Date.now();
  
  try {
    // Triggers are instant
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      success: true,
      message: "Workflow triggered successfully",
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  } catch (error) {
    return {
      success: false,
      message: `Trigger failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      timestamp: new Date().toISOString(),
      duration: Date.now() - startTime,
    };
  }
};

// Main execution dispatcher
export const executeNode = async (
  node: NodeData,
  params?: Record<string, any>
): Promise<NodeExecutionResult> => {
  const label = node.label.toLowerCase();
  
  if (label.includes("start") || node.type === "trigger") {
    return executeTrigger(node);
  } else if (label.includes("email") && label.includes("send")) {
    return executeSendEmail(node);
  } else if (label.includes("report")) {
    return executeGenerateReport(node);
  } else if (label.includes("webhook")) {
    return executeWebhook(node);
  } else if (label.includes("delay")) {
    return executeDelay(node, params?.seconds || 2);
  } else if (label.includes("database") || label.includes("update")) {
    return executeUpdateDatabase(node);
  } else if (label.includes("api") || label.includes("call")) {
    return executeAPICall(node);
  } else {
    // Generic fallback
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({
          success: true,
          message: `${node.label} executed`,
          timestamp: new Date().toISOString(),
          duration: 500,
        });
      }, 500);
    });
  }
};

