import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { LoanApplication, LoanAssignment } from "@/types/loan";
import { User as UserType } from "@/types/user";

interface LoanAssignmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** optional callback to notify parent after successful assignment */
  onAssignedComplete?: (assignedTo: string, notes?: string) => void;
  application: LoanApplication | null;
  fraudAnalysts: UserType[];
}

export const LoanAssignmentModal = ({ open, onOpenChange, onAssignedComplete, application, fraudAnalysts }: LoanAssignmentModalProps) => {
  const { toast } = useToast();
  const [selectedAnalyst, setSelectedAnalyst] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedAnalyst("");
      setNotes("");
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedAnalyst) {
      toast({
        title: "Validation Error",
        description: "Please select a fraud analyst to assign this loan to.",
        variant: "destructive",
      });
      return;
    }

    if (!application) {
      toast({
        title: "Error",
        description: "No application selected for assignment.",
        variant: "destructive",
      });
      return;
    }

    if (!application) return;
    setIsSubmitting(true);
    try {
      // Delegate assignment handling to parent. Parent may call the API or update local state.
      onAssignedComplete?.(selectedAnalyst, notes || undefined);

      toast({
        title: "Application assigned",
        description: "The application has been assigned to the fraud analyst successfully.",
      });

      setIsSubmitting(false);
      onOpenChange(false);
    } catch (err) {
      setIsSubmitting(false);
      toast({
        title: "Error",
        description: "Failed to assign application.",
        variant: "destructive",
      });
    }
  };

  if (!application) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Assign Application to Fraud Analyst</DialogTitle>
          <DialogDescription>
            Assign loan application to a fraud analyst for review
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Application Information */}
          <div className="space-y-2">
            <Label>Application Information</Label>
            <div className="p-3 bg-muted rounded-md">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="font-medium">User ID:</span> {application.user_id}
                </div>
                <div>
                  <span className="font-medium">Amount:</span> {new Intl.NumberFormat('en-ET', {
                    style: 'currency',
                    currency: 'ETB',
                    minimumFractionDigits: 0,
                  }).format(application.application_amount)}
                </div>
                <div>
                  <span className="font-medium">Purpose:</span> {application.loan_purpose}
                </div>
                <div>
                  <span className="font-medium">Status:</span> {application.status}
                </div>
              </div>
            </div>
          </div>

          {/* Fraud Analyst Selection */}
          <div className="space-y-2">
            <Label htmlFor="analyst">Select Fraud Analyst</Label>
            <Select value={selectedAnalyst} onValueChange={setSelectedAnalyst}>
              <SelectTrigger id="analyst">
                <SelectValue placeholder="Choose a fraud analyst" />
              </SelectTrigger>
              <SelectContent>
                {fraudAnalysts
                  .filter(analyst => analyst.role === 'FRAUD_ANALYST' && analyst.status === 'ACTIVE')
                  .map((analyst) => (
                    <SelectItem key={analyst.id} value={analyst.id}>
                      <div className="flex flex-col">
                        <span>{analyst.firstName} {analyst.lastName}</span>
                        <span className="text-xs text-muted-foreground">
                          {analyst.email} • {analyst.department}
                        </span>
                      </div>
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>

          {/* Assignment Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Assignment Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any specific instructions or notes for the fraud analyst..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={assignMutation.isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={assignMutation.isLoading}>
              {assignMutation.isLoading ? 'Assigning...' : 'Assign Application'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
