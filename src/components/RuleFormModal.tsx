import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useCreateRule } from "@/api";
import { Loader2 } from "lucide-react";
import { z } from "zod";

const providers = [
  {
    id: "provider_1",
    name: "Credit Bureau API",
    description: "National credit history and loan records",
    status: "connected",
  },
  {
    id: "provider_2", 
    name: "National ID Database",
    description: "Government identity verification service",
    status: "connected",
  },
  {
    id: "provider_3",
    name: "TIN Registry", 
    description: "Tax identification number validation",
    status: "connected",
  },
  {
    id: "provider_4",
    name: "Fraud Watchlist DB",
    description: "Known fraudulent users database", 
    status: "connected",
  },
  {
    id: "provider_5",
    name: "Mobile Operator API",
    description: "Phone number verification service",
    status: "disconnected",
  },
];

const categories = [
  "Identity Verification",
  "Duplicate Detection", 
  "Risk Assessment",
  "Transaction Monitoring",
  "Document Verification",
  "Behavioral Analysis",
  "Geolocation Check",
  "Device Fingerprinting",
  "Credit History",
  "Fraud Watchlist"
];

const ruleSchema = z.object({
  name: z.string().min(1, "Rule name is required").max(100, "Rule name must be less than 100 characters"),
  description: z.string().min(1, "Description is required").max(500, "Description must be less than 500 characters"),
  // use lowercase priorities to match existing rule data in the app
  priority: z.enum(["critical", "high", "medium", "low"]),
  category: z.string().optional(),
  provider: z.string().optional().nullable(),
});

interface RuleFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (rule: any) => void;
  // optional rule to edit or view
  rule?: any;
  // mode: create | edit | view
  mode?: "create" | "edit" | "view";
}

export const RuleFormModal = ({ open, onOpenChange, onSubmit, rule, mode = "create" }: RuleFormModalProps) => {
  const { toast } = useToast();
  const createRuleMutation = useCreateRule();
  const isCreating = (createRuleMutation as any).isLoading;
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    priority: "medium",
    category: "",
    provider: "",
  });

  // populate form when editing/viewing
  useEffect(() => {
    if (rule) {
      setFormData({
        name: rule.name || "",
        description: rule.description || "",
        priority: rule.priority || "medium",
        category: rule.category || "",
        provider: rule.provider || "",
      });
    } else {
      // reset when opening create mode
      setFormData({ name: "", description: "", priority: "medium", category: "", provider: "" });
    }
  }, [rule, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const validated = ruleSchema.parse(formData);

      if (mode === "edit" && rule) {
        onSubmit({
          id: rule.id,
          ...validated,
          enabled: rule.enabled ?? true,
        });
        toast({ title: "Rule updated", description: "The rule has been updated." });
        // close modal
        onOpenChange(false);
      } else {
  // CREATE: call API mutation directly
        // derive condition_type from category if not provided
        const condition_type = (validated.category && validated.category.toString().toLowerCase().replace(/\s+/g, "_")) || "custom";

        // build payload matching backend Rule shape
        const payload: any = {
          name: validated.name,
          description: validated.description,
          condition_type,
          is_active: true,
        };

        // call mutation
        createRuleMutation.mutate(payload, {
          onSuccess: (created: any) => {
            // map created rule to UI shape expected by parent
            const mapped = {
              id: `rule_${created.id}`,
              name: created.name,
              description: created.description,
              category: created.condition_type || validated.category,
              enabled: !!created.is_active,
              priority: validated.priority || "high",
              rawId: created.id,
              condition_type: created.condition_type,
            };
            onSubmit(mapped);
            toast({ title: "Rule created", description: "Your fraud detection rule has been created successfully." });
            onOpenChange(false);
          },
          onError: () => {
            toast({ title: "Create failed", description: "Unable to create rule", variant: "destructive" });
          },
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({ title: "Validation Error", description: error.errors[0].message, variant: "destructive" });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "view" ? "View Rule" : mode === "edit" ? "Edit Rule" : "Create New Rule"}
          </DialogTitle>
          <DialogDescription>
            {mode === "view"
              ? "View rule details"
              : mode === "edit"
              ? "Edit the fraud detection rule"
              : "Add a new fraud detection rule to the system"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Rule Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Duplicate Phone Number Check"
              required
              disabled={mode === "view" || isCreating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what this rule detects..."
              rows={3}
              required
              disabled={mode === "view" || isCreating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">Priority Level</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => setFormData({ ...formData, priority: value })}
              disabled={mode === "view" || isCreating}
            >
              <SelectTrigger id="priority" disabled={mode === "view" || isCreating}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
              disabled={mode === "view" || isCreating}
            >
              <SelectTrigger id="category" disabled={mode === "view" || isCreating}>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="provider">Data Provider</Label>
            <Select
              value={formData.provider}
              onValueChange={(value) => setFormData({ ...formData, provider: value })}
              disabled={mode === "view" || isCreating}
            >
              <SelectTrigger id="provider" disabled={mode === "view" || isCreating}>
                <SelectValue placeholder="Select a data provider" />
              </SelectTrigger>
              <SelectContent>
                {providers.map((provider) => (
                  <SelectItem key={provider.id} value={provider.id}>
                    <div className="flex flex-col">
                      <span>{provider.name}</span>
                      <span className="text-xs text-muted-foreground">{provider.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isCreating}>
              {mode === "view" ? "Close" : "Cancel"}
            </Button>
            {mode !== "view" && (
              <Button type="submit" disabled={(createRuleMutation as any).isLoading}>
                {(createRuleMutation as any).isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    {mode === "edit" ? "Saving..." : "Creating..."}
                  </>
                ) : (
                  mode === "edit" ? "Save" : "Create Rule"
                )}
              </Button>
            )}
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
