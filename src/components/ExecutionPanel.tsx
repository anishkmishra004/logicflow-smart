import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, Play, AlertCircle } from "lucide-react";
import { WorkflowExecution, NodeExecution } from "@/lib/workflowExecutor";
import { getExecutionsByWorkflow, getLatestExecution } from "@/lib/executionStorage";

type ExecutionPanelProps = {
  workflowId: string;
  currentExecution?: WorkflowExecution | null;
};

export const ExecutionPanel = ({ workflowId, currentExecution }: ExecutionPanelProps) => {
  const [pastExecutions, setPastExecutions] = useState<WorkflowExecution[]>([]);
  const [displayExecution, setDisplayExecution] = useState<WorkflowExecution | null>(null);

  useEffect(() => {
    const executions = getExecutionsByWorkflow(workflowId);
    setPastExecutions(executions);
  }, [workflowId]);

  useEffect(() => {
    if (currentExecution) {
      setDisplayExecution(currentExecution);
    }
  }, [currentExecution]);

  const formatDuration = (ms?: number): string => {
    if (!ms) return "N/A";
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const formatTimestamp = (timestamp: string): string => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
      case "completed":
        return <CheckCircle className="w-4 h-4 text-success" />;
      case "failed":
        return <XCircle className="w-4 h-4 text-destructive" />;
      case "running":
        return <Play className="w-4 h-4 text-primary animate-pulse" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      success: "bg-success/10 text-success border-success/20",
      completed: "bg-success/10 text-success border-success/20",
      failed: "bg-destructive/10 text-destructive border-destructive/20",
      running: "bg-primary/10 text-primary border-primary/20",
      pending: "bg-muted text-muted-foreground border-border",
      stopped: "bg-warning/10 text-warning border-warning/20",
    };

    return (
      <Badge variant="outline" className={variants[status] || variants.pending}>
        {status}
      </Badge>
    );
  };

  // Show current execution details
  if (displayExecution) {
    return (
      <Card className="p-4 h-[600px] flex flex-col bg-gradient-card border-border/50">
        <h3 className="font-semibold text-lg mb-4 text-foreground">
          Execution Log
        </h3>

        <div className="mb-4 pb-4 border-b border-border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Status</span>
            {getStatusBadge(displayExecution.status)}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              Started: {formatTimestamp(displayExecution.startTime)}
            </span>
            <span className="text-xs text-muted-foreground">
              {displayExecution.totalDuration ? formatDuration(displayExecution.totalDuration) : "N/A"}
            </span>
          </div>
        </div>

        <div className="space-y-2 flex-1 overflow-y-auto">
          {displayExecution.nodeExecutions.map((nodeExec, index) => (
            <Card
              key={index}
              className={`p-3 border-border/50 ${
                nodeExec.status === "running" ? "border-primary/50 animate-pulse" : ""
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-1">{getStatusIcon(nodeExec.status)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-sm font-medium text-foreground truncate">
                      {nodeExec.nodeLabel}
                    </span>
                    {getStatusBadge(nodeExec.status)}
                  </div>
                  {nodeExec.result && (
                    <div className="text-xs mt-1">
                      <div className="text-muted-foreground mb-1">
                        {nodeExec.result.message}
                      </div>
                      {nodeExec.result.data && (
                        <div className="space-y-1 pl-2 border-l-2 border-muted">
                          {nodeExec.result.data.delivered && (
                            <div className="text-success text-[10px]">✓ Delivered</div>
                          )}
                          {nodeExec.result.data.recipient && nodeExec.nodeLabel.toLowerCase().includes('email') && (
                            <div className="text-muted-foreground text-[10px]">
                              To: {nodeExec.result.data.recipient}
                            </div>
                          )}
                          {nodeExec.result.data.messageId && (
                            <div className="text-muted-foreground text-[10px] font-mono">
                              ID: {nodeExec.result.data.messageId.slice(0, 8)}...
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Card>
    );
  }

  // Show past executions
  return (
    <Card className="p-4 h-[600px] flex flex-col bg-gradient-card border-border/50">
      <h3 className="font-semibold text-lg mb-4 text-foreground">
        Recent Executions
      </h3>

      <div className="space-y-3 flex-1 overflow-y-auto">
        {pastExecutions.length === 0 ? (
          <Card className="p-8 text-center border-border/50">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No executions yet</p>
            <p className="text-xs text-muted-foreground mt-1">Run a workflow to see results here</p>
          </Card>
        ) : (
          pastExecutions.map((execution) => {
            const successCount = execution.nodeExecutions.filter(ne => ne.status === "success").length;
            const totalCount = execution.nodeExecutions.length;

            return (
              <Card
                key={execution.id}
                className="p-3 border-border/50 hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => setDisplayExecution(execution)}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">{getStatusIcon(execution.status)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      {getStatusBadge(execution.status)}
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(execution.startTime)}
                      </span>
                    </div>
                    {execution.totalDuration && (
                      <div className="text-xs text-muted-foreground mb-1">
                        Duration: {formatDuration(execution.totalDuration)}
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground">
                      {successCount}/{totalCount} nodes completed
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>

      {pastExecutions.length > 0 && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-success">
                {pastExecutions.filter(e => e.status === "completed").length}
              </div>
              <div className="text-xs text-muted-foreground">Successful</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-primary">
                {pastExecutions.filter(e => e.status === "running").length}
              </div>
              <div className="text-xs text-muted-foreground">In Progress</div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};
