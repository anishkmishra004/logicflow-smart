import { useCallback, useState, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  Connection,
  Edge,
  Node,
  useNodesState,
  useEdgesState,
  Panel,
} from "reactflow";
import "reactflow/dist/style.css";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Play, Square } from "lucide-react";
import { NodePalette } from "./NodePalette";
import { CustomNode } from "./CustomNode";
import { NodeConfigurationDialog } from "./NodeConfigurationDialog";
import { toast } from "sonner";
import { WorkflowExecutor, WorkflowExecution } from "@/lib/workflowExecutor";
import { saveExecution } from "@/lib/executionStorage";

const nodeTypes = {
  custom: CustomNode,
};

const initialNodes: Node[] = [
  {
    id: "1",
    type: "custom",
    position: { x: 250, y: 100 },
    data: { label: "Start", type: "trigger", icon: "play" },
  },
];

const initialEdges: Edge[] = [];

type WorkflowCanvasProps = {
  workflowId: string;
  onExecutionUpdate?: (execution: WorkflowExecution | null) => void;
};

export const WorkflowCanvas = ({ workflowId, onExecutionUpdate }: WorkflowCanvasProps) => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [showPalette, setShowPalette] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const executorRef = useRef<WorkflowExecutor | null>(null);

  const onConnect = useCallback(
    (params: Connection | Edge) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const handleAddNode = (type: string, label: string, icon: string) => {
    const newNode: Node = {
      id: `node_${Date.now()}_${nodes.length}`,
      type: "custom",
      position: { x: 250, y: 100 + nodes.length * 100 },
      data: { label, type, icon, config: {} },
    };
    setNodes((nds) => [...nds, newNode]);
    setShowPalette(false);
  };

  const handleNodeClick = (event: React.MouseEvent, node: Node) => {
    // Prevent opening config for start/trigger nodes
    if (node.data.type === "trigger" && node.data.label === "Start") {
      return;
    }
    setSelectedNode(node);
    setConfigDialogOpen(true);
  };

  const handleSaveNodeConfig = (nodeId: string, config: Record<string, any>) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, config } } : node
      )
    );
    toast.success("Node configuration saved", {
      description: "Configuration will be used during workflow execution.",
    });
  };

  const handleRunWorkflow = async () => {
    if (isRunning) {
      handleStopWorkflow();
      return;
    }

    if (nodes.length === 0) {
      toast.error("Cannot run empty workflow", {
        description: "Add at least one node to the workflow.",
      });
      return;
    }

    setIsRunning(true);
    toast.info("Workflow execution started", {
      description: "Executing nodes sequentially...",
    });

    const executor = new WorkflowExecutor(
      nodes,
      edges,
      (execution: WorkflowExecution) => {
        if (onExecutionUpdate) {
          onExecutionUpdate(execution);
        }
      }
    );

    executorRef.current = executor;

    try {
      const execution = await executor.execute(workflowId);
      
      // Save execution to localStorage
      saveExecution(execution);

      if (execution.status === "completed") {
        toast.success("Workflow completed successfully!", {
          description: `Executed ${execution.nodeExecutions.length} nodes in ${(execution.totalDuration! / 1000).toFixed(2)}s`,
        });
      } else if (execution.status === "failed") {
        toast.error("Workflow execution failed", {
          description: "One or more nodes failed to execute.",
        });
      } else {
        toast.warning("Workflow execution stopped", {
          description: "The workflow was stopped before completion.",
        });
      }
    } catch (error) {
      console.error("Execution error:", error);
      toast.error("Execution error", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsRunning(false);
      executorRef.current = null;
      if (onExecutionUpdate) {
        onExecutionUpdate(null);
      }
    }
  };

  const handleStopWorkflow = () => {
    if (executorRef.current) {
      executorRef.current.stop();
      toast.info("Stopping workflow...");
    }
  };

  return (
    <Card className="h-[600px] relative overflow-hidden bg-card border-border/50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        className="bg-secondary/20"
      >
        <Background color="hsl(var(--muted-foreground))" gap={16} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            switch (node.data.type) {
              case "trigger":
                return "hsl(var(--success))";
              case "action":
                return "hsl(var(--primary))";
              case "condition":
                return "hsl(var(--warning))";
              default:
                return "hsl(var(--muted))";
            }
          }}
        />
        <Panel position="top-right" className="flex gap-2">
          <Button 
            onClick={() => setShowPalette(!showPalette)} 
            className="gap-2"
            disabled={isRunning}
          >
            <Plus className="w-4 h-4" />
            Add Node
          </Button>
          <Button 
            onClick={handleRunWorkflow} 
            className={`gap-2 ${isRunning ? 'bg-destructive hover:bg-destructive/90' : 'bg-success hover:bg-success/90'}`}
          >
            {isRunning ? (
              <>
                <Square className="w-4 h-4" />
                Stop
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run
              </>
            )}
          </Button>
        </Panel>
      </ReactFlow>

      {showPalette && (
        <NodePalette
          onAddNode={handleAddNode}
          onClose={() => setShowPalette(false)}
        />
      )}

      <NodeConfigurationDialog
        open={configDialogOpen}
        onOpenChange={setConfigDialogOpen}
        node={selectedNode}
        onSave={handleSaveNodeConfig}
      />
    </Card>
  );
};
