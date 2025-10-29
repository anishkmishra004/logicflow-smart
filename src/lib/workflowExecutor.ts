// Workflow execution engine
import { Node, Edge } from "reactflow";
import { executeNode, NodeExecutionResult } from "./executionServices";

export type NodeExecution = {
  nodeId: string;
  nodeLabel: string;
  nodeType: string;
  result: NodeExecutionResult;
  status: "pending" | "running" | "success" | "failed";
  order: number;
};

export type WorkflowExecution = {
  id: string;
  workflowId: string;
  startTime: string;
  endTime?: string;
  status: "running" | "completed" | "failed" | "stopped";
  nodeExecutions: NodeExecution[];
  totalDuration?: number;
};

export class WorkflowExecutor {
  private nodes: Node[];
  private edges: Edge[];
  private onProgress: (execution: WorkflowExecution) => void;
  private shouldStop: boolean = false;

  constructor(
    nodes: Node[],
    edges: Edge[],
    onProgress: (execution: WorkflowExecution) => void
  ) {
    this.nodes = nodes;
    this.edges = edges;
    this.onProgress = onProgress;
  }

  stop() {
    this.shouldStop = true;
  }

  // Get execution order based on graph topology
  private getExecutionOrder(): Node[] {
    // Find nodes with no incoming edges (start nodes)
    const nodeIds = new Set(this.nodes.map(n => n.id));
    const incomingEdges = new Map<string, string[]>();
    
    // Initialize incoming edges map
    nodeIds.forEach(id => incomingEdges.set(id, []));
    
    // Build incoming edges map
    this.edges.forEach(edge => {
      const target = edge.target;
      const sources = incomingEdges.get(target) || [];
      sources.push(edge.source);
      incomingEdges.set(target, sources);
    });

    // Find nodes with no dependencies
    const readyNodes = this.nodes.filter(node => {
      const deps = incomingEdges.get(node.id) || [];
      return deps.length === 0;
    });

    // If no start nodes found, execute all nodes in order
    if (readyNodes.length === 0) {
      return this.nodes;
    }

    // Simple topological sort - execute nodes in order
    const executionOrder: Node[] = [];
    const visited = new Set<string>();
    const inProgress = new Set<string>();

    const visit = (nodeId: string) => {
      if (visited.has(nodeId) || inProgress.has(nodeId)) {
        return;
      }

      const node = this.nodes.find(n => n.id === nodeId);
      if (!node) return;

      inProgress.add(nodeId);

      // Add node to execution order
      executionOrder.push(node);

      // Mark as visited
      visited.add(nodeId);
      inProgress.delete(nodeId);
    };

    // Execute all ready nodes
    readyNodes.forEach(node => visit(node.id));

    // For parallel execution, execute all remaining nodes
    this.nodes.forEach(node => {
      if (!visited.has(node.id)) {
        visit(node.id);
      }
    });

    return executionOrder;
  }

  async execute(workflowId: string): Promise<WorkflowExecution> {
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const execution: WorkflowExecution = {
      id: executionId,
      workflowId,
      startTime: new Date().toISOString(),
      status: "running",
      nodeExecutions: this.nodes.map((node, index) => ({
        nodeId: node.id,
        nodeLabel: node.data.label,
        nodeType: node.data.type,
        result: {} as NodeExecutionResult,
        status: "pending",
        order: index,
      })),
    };

    // Get execution order
    const executionOrder = this.getExecutionOrder();

    // Execute nodes in order
    for (let i = 0; i < executionOrder.length; i++) {
      if (this.shouldStop) {
        execution.status = "stopped";
        execution.endTime = new Date().toISOString();
        this.onProgress(execution);
        return execution;
      }

      const node = executionOrder[i];
      const nodeExecution = execution.nodeExecutions.find(ne => ne.nodeId === node.id);
      
      if (!nodeExecution) continue;

      // Update status to running
      nodeExecution.status = "running";
      this.onProgress(execution);

      try {
        // Execute the node
        const result = await executeNode(node.data);
        
        // Update node execution result
        nodeExecution.result = result;
        nodeExecution.status = result.success ? "success" : "failed";
        nodeExecution.order = i;

        // Update execution status
        if (result.success) {
          execution.status = i === executionOrder.length - 1 ? "completed" : "running";
        } else {
          execution.status = "failed";
          execution.endTime = new Date().toISOString();
          execution.totalDuration = new Date().getTime() - new Date(execution.startTime).getTime();
          this.onProgress(execution);
          break;
        }

        this.onProgress(execution);
      } catch (error) {
        nodeExecution.status = "failed";
        nodeExecution.result = {
          success: false,
          message: error instanceof Error ? error.message : 'Unknown error',
          timestamp: new Date().toISOString(),
          duration: 0,
        };
        execution.status = "failed";
        execution.endTime = new Date().toISOString();
        execution.totalDuration = new Date().getTime() - new Date(execution.startTime).getTime();
        this.onProgress(execution);
        break;
      }
    }

    if (execution.status !== "failed") {
      execution.status = "completed";
    }
    
    execution.endTime = new Date().toISOString();
    execution.totalDuration = new Date().getTime() - new Date(execution.startTime).getTime();
    
    this.onProgress(execution);
    return execution;
  }
}

