import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetLoanApplicationById, useApproveLoanApplication, useRejectLoanApplication } from "@/api";
import { useToast } from "@/hooks/use-toast";
import { LoanApplication } from "@/types/loan";
import { CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

interface LoanReviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  application: LoanApplication | null;
  /** Callback parent can use to refresh lists after a decision */
  onDecisionComplete?: () => void;
}

export const LoanReviewModal = ({ open, onOpenChange, application, onDecisionComplete }: LoanReviewModalProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [decision, setDecision] = useState<'APPROVED' | 'REJECTED' | ''>('');
  const [notes, setNotes] = useState("");
  const [riskScore, setRiskScore] = useState(50);

  useEffect(() => {
    if (open) {
      setDecision('');
      setNotes("");
      setRiskScore(50);
    }
  }, [open]);

  const { data: appDetail, isLoading: isLoadingAppDetail, isError: isErrorAppDetail } = useGetLoanApplicationById(application?.id?.toString() ?? "");

  const approveMutation = useApproveLoanApplication();
  const rejectMutation = useRejectLoanApplication();

  const submitting = approveMutation.isLoading || rejectMutation.isLoading;

  if (!application) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!decision) {
      toast({
        title: "Validation Error",
        description: "Please select a decision (Approve or Reject).",
        variant: "destructive",
      });
      return;
    }

    try {
      if (decision === 'APPROVED') {
        await approveMutation.mutateAsync(application.id.toString());
      } else {
        await rejectMutation.mutateAsync(application.id.toString());
      }

      // Invalidate or refetch the list of applications so parent shows updated state
      queryClient.invalidateQueries(['loanApplications']);

    toast({
      title: "Review submitted",
        description: `Application has been ${decision.toLowerCase()} successfully.`,
    });

      // let parent react (optional)
      onDecisionComplete?.();

    onOpenChange(false);
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to submit review.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[680px]">
        <DialogHeader>
          <DialogTitle>Review Loan Application</DialogTitle>
          <DialogDescription>
            Review the loan application and make a decision
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-4 bg-muted rounded-md">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                <span className="font-medium">User ID:</span> {application.user_id}
                </div>
                <div>
                <span className="font-medium">Application ID:</span> {application.id}
                </div>
                <div>
                <span className="font-medium">Employment Status:</span> {application.employment_status}
                </div>
                <div>
                <span className="font-medium">Monthly Income:</span>{' '}
                {new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', minimumFractionDigits: 0 }).format(application.monthly_income)}
                </div>
                </div>

            <div className="mt-4">
              <Label>Application Details</Label>
              <div className="p-4 bg-muted rounded-md">
                {isLoadingAppDetail ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                </div>
                ) : isErrorAppDetail ? (
                  <div className="text-sm text-red-600">Failed to load application details</div>
                ) : (
                  <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                      <span className="font-medium">Application Amount:</span>{' '}
                      {new Intl.NumberFormat('en-ET', { style: 'currency', currency: 'ETB', minimumFractionDigits: 0 }).format(appDetail?.application_amount ?? application.application_amount)}
                </div>
                <div>
                      <span className="font-medium">Loan Purpose:</span> {appDetail?.loan_purpose ?? application.loan_purpose}
                </div>
                <div>
                      <span className="font-medium">Application Date:</span> {new Date(appDetail?.application_date ?? application.application_date).toLocaleDateString()}
                </div>
                <div>
                  <span className="font-medium">Current Status:</span> 
                      <Badge className="ml-2" variant="outline">{appDetail?.status ?? application.status}</Badge>
                </div>
              </div>
                )}

                {(appDetail?.ip_address ?? application.ip_address) && (
                <div className="mt-3">
                    <span className="font-medium">IP Address:</span>
                    <p className="text-sm mt-1">{appDetail?.ip_address ?? application.ip_address}</p>
                </div>
              )}
            </div>
          </div>

            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="h-4 w-4" />
              <span>
                {riskScore < 30 ? 'Low Risk - Likely to approve' : riskScore < 70 ? 'Medium Risk - Requires careful review' : 'High Risk - Consider rejection'}
              </span>
            </div>
          </div>

          {/* Verification Results */}
          {appDetail && (
            <div className="space-y-2">
              <Label>Verification Results</Label>
              <div className="p-3 bg-slate-50 rounded-md space-y-3">
                {appDetail.nid_verification ? (
                  <div>
                    <p className="text-sm font-medium">NID Verification</p>
                    <p className="text-sm text-slate-700">Status: {appDetail.nid_verification.is_valid ? 'Valid' : 'Invalid'}</p>
                    {appDetail.nid_verification.name && <p className="text-sm text-slate-500">Name: {appDetail.nid_verification.name}</p>}
                  </div>
                ) : null}

                {appDetail.tin_verification ? (
                  <div>
                    <p className="text-sm font-medium">TIN Verification</p>
                    <p className="text-sm text-slate-700">Status: {appDetail.tin_verification?.is_valid ? 'Valid' : 'Invalid'}</p>
                    {appDetail.tin_verification?.details && <p className="text-sm text-slate-500">{appDetail.tin_verification.details}</p>}
                  </div>
                ) : null}

                {appDetail.fraud_check ? (
                  <div>
                    <p className="text-sm font-medium">Fraud Check</p>
                    <p className="text-sm text-slate-700">Result: {appDetail.fraud_check.result ?? appDetail.fraud_check.status}</p>
                    {appDetail.fraud_check.score !== undefined && <p className="text-sm text-slate-500">Score: {appDetail.fraud_check.score}</p>}
                    {appDetail.fraud_check.details && <p className="text-sm text-slate-500">{appDetail.fraud_check.details}</p>}
                  </div>
                ) : null}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="decision">Decision</Label>
            <Select value={decision} onValueChange={(value) => setDecision(value as 'APPROVED' | 'REJECTED')}>
              <SelectTrigger id="decision">
                <SelectValue placeholder="Select your decision" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="APPROVED">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span>Approve Loan</span>
                  </div>
                </SelectItem>
                <SelectItem value="REJECTED">
                  <div className="flex items-center gap-2">
                    <XCircle className="h-4 w-4 text-red-600" />
                    <span>Reject Loan</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Review Notes</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Provide detailed notes about your decision and any concerns..." rows={4} />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className={decision === 'APPROVED' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}>
              {submitting ? 'Submitting...' : decision === 'APPROVED' ? 'Approve Application' : decision === 'REJECTED' ? 'Reject Application' : 'Submit Review'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
