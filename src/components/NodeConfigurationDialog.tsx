import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";

export type NodeConfig = {
  label: string;
  type: string;
  config: Record<string, any>;
};

type NodeConfigurationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  node: { id: string; data: { label: string; type: string; config?: Record<string, any> } } | null;
  onSave: (nodeId: string, config: Record<string, any>) => void;
};

export const NodeConfigurationDialog = ({
  open,
  onOpenChange,
  node,
  onSave,
}: NodeConfigurationDialogProps) => {
  const [config, setConfig] = useState<Record<string, any>>({});

  useEffect(() => {
    if (node) {
      setConfig(node.data.config || {});
    }
  }, [node]);

  const handleSave = () => {
    if (node) {
      onSave(node.id, config);
      onOpenChange(false);
    }
  };

  const renderConfiguration = () => {
    if (!node) return null;

    const nodeLabel = node.data.label.toLowerCase();
    const nodeType = node.data.type;

    // Email configuration
    if (nodeLabel.includes("email") && nodeLabel.includes("send")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipient">Recipient Email *</Label>
            <Input
              id="recipient"
              type="email"
              placeholder="user@example.com"
              value={config.recipient || ""}
              onChange={(e) => setConfig({ ...config, recipient: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="subject">Subject *</Label>
            <Input
              id="subject"
              placeholder="Email subject"
              value={config.subject || ""}
              onChange={(e) => setConfig({ ...config, subject: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="body">Email Body</Label>
            <Textarea
              id="body"
              placeholder="Email content..."
              rows={4}
              value={config.body || ""}
              onChange={(e) => setConfig({ ...config, body: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="schedule">Repeat Interval</Label>
            <Select
              value={config.schedule || "once"}
              onValueChange={(value) => setConfig({ ...config, schedule: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select interval" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="once">Run Once</SelectItem>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="hourly">Hourly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );
    }

    // Webhook configuration
    if (nodeLabel.includes("webhook")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="url">Webhook URL *</Label>
            <Input
              id="url"
              placeholder="https://your-webhook-url.com"
              value={config.url || ""}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="method">HTTP Method</Label>
            <Select
              value={config.method || "POST"}
              onValueChange={(value) => setConfig({ ...config, method: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GET">GET</SelectItem>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="PATCH">PATCH</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="payload">Payload (JSON)</Label>
            <Textarea
              id="payload"
              placeholder='{"key": "value"}'
              rows={4}
              value={config.payload || "{}"}
              onChange={(e) => setConfig({ ...config, payload: e.target.value })}
            />
          </div>
        </div>
      );
    }

    // Schedule configuration
    if (nodeLabel.includes("schedule")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="scheduleType">Schedule Type *</Label>
            <Select
              value={config.scheduleType || "interval"}
              onValueChange={(value) => setConfig({ ...config, scheduleType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="interval">Interval</SelectItem>
                <SelectItem value="cron">Cron Expression</SelectItem>
                <SelectItem value="datetime">Specific DateTime</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {config.scheduleType === "interval" && (
            <div className="space-y-2">
              <Label htmlFor="interval">Interval (seconds)</Label>
              <Input
                id="interval"
                type="number"
                placeholder="60"
                value={config.interval || ""}
                onChange={(e) => setConfig({ ...config, interval: parseInt(e.target.value) })}
              />
            </div>
          )}
          {config.scheduleType === "cron" && (
            <div className="space-y-2">
              <Label htmlFor="cron">Cron Expression</Label>
              <Input
                id="cron"
                placeholder="0 0 * * * (runs at midnight)"
                value={config.cron || ""}
                onChange={(e) => setConfig({ ...config, cron: e.target.value })}
              />
            </div>
          )}
          {config.scheduleType === "datetime" && (
            <div className="space-y-2">
              <Label htmlFor="datetime">Date & Time</Label>
              <Input
                id="datetime"
                type="datetime-local"
                value={config.datetime || ""}
                onChange={(e) => setConfig({ ...config, datetime: e.target.value })}
              />
            </div>
          )}
        </div>
      );
    }

    // Delay configuration
    if (nodeLabel.includes("delay")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="delayDuration">Delay Duration (seconds) *</Label>
            <Input
              id="delayDuration"
              type="number"
              placeholder="2"
              value={config.duration || ""}
              onChange={(e) => setConfig({ ...config, duration: parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>
      );
    }

    // Form Submit configuration
    if (nodeLabel.includes("form") || nodeLabel.includes("submit")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="formEndpoint">Form Endpoint URL</Label>
            <Input
              id="formEndpoint"
              placeholder="https://api.example.com/submit"
              value={config.endpoint || ""}
              onChange={(e) => setConfig({ ...config, endpoint: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="formFields">Expected Fields (comma-separated)</Label>
            <Input
              id="formFields"
              placeholder="name, email, message"
              value={config.fields || ""}
              onChange={(e) => setConfig({ ...config, fields: e.target.value })}
            />
          </div>
        </div>
      );
    }

    // Report generation configuration
    if (nodeLabel.includes("report")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reportType">Report Type</Label>
            <Select
              value={config.reportType || "csv"}
              onValueChange={(value) => setConfig({ ...config, reportType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="json">JSON</SelectItem>
                <SelectItem value="text">Text</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reportRows">Number of Rows</Label>
            <Input
              id="reportRows"
              type="number"
              placeholder="100"
              value={config.rows || ""}
              onChange={(e) => setConfig({ ...config, rows: parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>
      );
    }

    // Database update configuration
    if (nodeLabel.includes("database") || nodeLabel.includes("update")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tableName">Table Name</Label>
            <Input
              id="tableName"
              placeholder="users"
              value={config.tableName || ""}
              onChange={(e) => setConfig({ ...config, tableName: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="operation">Operation</Label>
            <Select
              value={config.operation || "insert"}
              onValueChange={(value) => setConfig({ ...config, operation: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="insert">Insert</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );
    }

    // API Call configuration
    if (nodeLabel.includes("api") || nodeLabel.includes("call")) {
      return (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="apiUrl">API URL *</Label>
            <Input
              id="apiUrl"
              placeholder="https://api.example.com/endpoint"
              value={config.url || ""}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="apiMethod">Method</Label>
            <Select
              value={config.method || "GET"}
              onValueChange={(value) => setConfig({ ...config, method: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GET">GET</SelectItem>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="PATCH">PATCH</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      );
    }

    // Default configuration for nodes without specific forms
    return (
      <Card className="p-4 bg-muted/50">
        <p className="text-sm text-muted-foreground">
          This node type ({node.data.label}) doesn't require additional configuration.
        </p>
      </Card>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Configure {node?.data.label}</DialogTitle>
          <DialogDescription>
            Configure the settings for this {node?.data.type} node.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {renderConfiguration()}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Configuration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

