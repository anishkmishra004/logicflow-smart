// Execution storage using localStorage
import { WorkflowExecution } from "./workflowExecutor";

const STORAGE_KEY = "workflow_executions";

export const saveExecution = (execution: WorkflowExecution): void => {
  try {
    const executions = getExecutions();
    executions.unshift(execution); // Add to beginning
    
    // Keep only last 50 executions
    const limitedExecutions = executions.slice(0, 50);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedExecutions));
  } catch (error) {
    console.error("Failed to save execution:", error);
  }
};

export const getExecutions = (): WorkflowExecution[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Failed to get executions:", error);
    return [];
  }
};

export const getExecutionsByWorkflow = (workflowId: string): WorkflowExecution[] => {
  const executions = getExecutions();
  return executions.filter(exec => exec.workflowId === workflowId);
};

export const getLatestExecution = (workflowId: string): WorkflowExecution | null => {
  const executions = getExecutionsByWorkflow(workflowId);
  return executions.length > 0 ? executions[0] : null;
};

export const clearExecutions = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export const deleteExecution = (executionId: string): void => {
  const executions = getExecutions();
  const filtered = executions.filter(exec => exec.id !== executionId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

