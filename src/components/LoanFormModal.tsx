import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useGetAllIdentityList, useCreateLoanApplication } from "@/api";
import { Loader2 } from "lucide-react";
import { z } from "zod";
import { LoanApplication, loanPurposes, employmentStatuses } from "@/types/loan";

type FormState = {
  user_id: number;
  national_id: string;
  application_amount: number;
  loan_purpose: string;
  employment_status: string;
  monthly_income: number;
  ip_address?: string;
};

const IdentitySelect = ({ 
  value, 
  onChange, 
  onNationalIdChange,
  required, 
  disabled 
}: { 
  value: number; 
  onChange: (v: number) => void;
  onNationalIdChange: (nationalId: string) => void;
  required?: boolean; 
  disabled?: boolean;
}) => {
  const { data: identities, isLoading } = useGetAllIdentityList();

  const selectValue = value && value > 0 ? String(value) : undefined;

  const handleValueChange = (val: string) => {
    const userId = Number(val);
    onChange(userId);
    
    // Find the selected identity and extract national_id
    const selectedIdentity = identities?.find((identity: any) => identity.id === userId);
    if (selectedIdentity?.national_id) {
      onNationalIdChange(selectedIdentity.national_id);
    }
  };

  return (
    <Select value={selectValue} onValueChange={handleValueChange} required={required}>
      <SelectTrigger id="user_id" disabled={isLoading || disabled}>
        <SelectValue placeholder={isLoading ? "Loading users..." : "Select user"} />
      </SelectTrigger>
      <SelectContent>
        {isLoading ? (
          <SelectItem value="loading" disabled>Loading...</SelectItem>
        ) : (
          (identities || []).filter((i: any) => i?.id).map((identity: any) => (
            <SelectItem key={identity.id} value={String(identity.id)}>
              {identity.name || `ID ${identity.id}`}{identity.national_id ? ` - ${identity.national_id}` : ""}
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  );
};

const loanApplicationSchema = z.object({
  user_id: z.number().min(1, "User ID is required"),
  national_id: z.string().min(1, "National ID is required"),
  application_amount: z.number().min(1000, "Minimum loan amount is 1,000").max(10000000, "Maximum loan amount is 10,000,000"),
  loan_purpose: z.string().min(1, "Loan purpose is required"),
  employment_status: z.string().min(1, "Employment status is required"),
  monthly_income: z.number().min(1000, "Minimum monthly income is 1,000"),
  ip_address: z.string().optional(),
});

interface LoanFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Parent handles both create and update. Receives the full application object. */
  onSubmit: (application: LoanApplication) => void;
  application?: LoanApplication | null;
  mode: 'create' | 'edit';
  isSubmitting?: boolean;
}

export const LoanFormModal = ({ open, onOpenChange, onSubmit, application, mode, isSubmitting }: LoanFormModalProps) => {
  const { toast } = useToast();
  const createMutation = useCreateLoanApplication();
  const [formData, setFormData] = useState<FormState>({
    user_id: 0,
    national_id: "",
    application_amount: 0,
    loan_purpose: "",
    employment_status: "",
    monthly_income: 0,
    ip_address: "",
  });

  useEffect(() => {
    if (application && mode === 'edit') {
      setFormData({
        user_id: application.user_id,
        national_id: application.national_id || "",
        application_amount: application.application_amount,
        loan_purpose: application.loan_purpose,
        employment_status: application.employment_status,
        monthly_income: application.monthly_income,
        ip_address: application.ip_address || "",
      });
    } else {
      setFormData({
        user_id: 0,
        national_id: "",
        application_amount: 0,
        loan_purpose: "",
        employment_status: "",
        monthly_income: 0,
        ip_address: "",
      });
    }
  }, [application, mode, open]);

  const handleNationalIdChange = (nationalId: string) => {
    setFormData(prev => ({ ...prev, national_id: nationalId }));
  };

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();

  //   try {
  //     const validated = loanApplicationSchema.parse(formData) as FormState;

  //     if (mode === 'create') {
  //       // Use mutateAsync for proper promise handling
  //       await createMutation.mutateAsync(validated, {
  //         onSuccess: (created: any) => {
  //           const applicationData: LoanApplication = {
  //             id: created.id || created.rawId || 0,
  //             user_id: validated.user_id,
  //             national_id: validated.national_id,
  //             application_amount: validated.application_amount,
  //             loan_purpose: validated.loan_purpose,
  //             employment_status: validated.employment_status,
  //             monthly_income: validated.monthly_income,
  //             ip_address: validated.ip_address,
  //             status: created.status || 'pending',
  //             application_date: created.application_date || new Date().toISOString(),
  //             created_at: created.created_at || new Date().toISOString(),
  //             updated_at: created.updated_at || new Date().toISOString(),
  //           };

            

  //           toast({ 
  //             title: 'Application created', 
  //             description: 'The loan application has been created successfully.' 
  //           });
            
  //           // Reset form
  //           setFormData({ 
  //             user_id: 0, 
  //             national_id: "", 
  //             application_amount: 0, 
  //             loan_purpose: '', 
  //             employment_status: '', 
  //             monthly_income: 0, 
  //             ip_address: '' 
  //           });
  //           onOpenChange(false);
  //         },
  //         onError: (err: any) => {
  //           const message = err?.response?.data?.message || err?.message || 'Failed to create application';
  //           toast({ 
  //             title: 'Create failed', 
  //             description: message, 
  //             variant: 'destructive' 
  //           });
  //         }
  //       });
  //     } else {
  //       // edit mode - delegate to parent
  //       const applicationData: LoanApplication = {
  //         id: application?.id || 0,
  //         user_id: validated.user_id,
  //         national_id: validated.national_id,
  //         application_amount: validated.application_amount,
  //         loan_purpose: validated.loan_purpose,
  //         employment_status: validated.employment_status,
  //         monthly_income: validated.monthly_income,
  //         ip_address: validated.ip_address,
  //         status: application?.status || 'pending',
  //         application_date: application?.application_date || new Date().toISOString(),
  //         created_at: application?.created_at || new Date().toISOString(),
  //         updated_at: new Date().toISOString(),
  //       };

  //       // Call parent onSubmit for edit mode
  //       onSubmit(applicationData);
  //       toast({ 
  //         title: 'Application updated', 
  //         description: 'The application has been updated successfully.' 
  //       });
  //       onOpenChange(false);
  //     }
  //   } catch (error) {
  //     if (error instanceof z.ZodError) {
  //       toast({ 
  //         title: 'Validation Error', 
  //         description: error.errors[0].message, 
  //         variant: 'destructive' 
  //       });
  //     } else {
  //       console.error("Unexpected error:", error);
  //       toast({
  //         title: "Error",
  //         description: "An unexpected error occurred",
  //         variant: "destructive",
  //       });
  //     }
  //   }
  // };



  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    // Validate form data using Zod
    const validated = loanApplicationSchema.parse(formData) as FormState;

    // Prepare common application data
    const baseApplication: LoanApplication = {
      id: application?.id || 0,
      user_id: validated.user_id,
      national_id: validated.national_id,
      application_amount: validated.application_amount,
      loan_purpose: validated.loan_purpose,
      employment_status: validated.employment_status,
      monthly_income: validated.monthly_income,
      ip_address: validated.ip_address,
      status: application?.status || "pending",
      application_date: application?.application_date || new Date().toISOString(),
      created_at: application?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    if (mode === "create") {
      await createMutation.mutateAsync(validated, {
        onSuccess: (created: any) => {
          const applicationData: LoanApplication = {
            ...baseApplication,
            id: created.id || created.rawId || 0,
            status: created.status || "pending",
            application_date: created.application_date || new Date().toISOString(),
            created_at: created.created_at || new Date().toISOString(),
            updated_at: created.updated_at || new Date().toISOString(),
          };

          toast({
            title: "Application Created",
            description: "The loan application has been created successfully.",
          });

          // Reset form after success
          setFormData({
            user_id: 0,
            national_id: "",
            application_amount: 0,
            loan_purpose: "",
            employment_status: "",
            monthly_income: 0,
            ip_address: "",
          });

          onOpenChange(false);
        },
        onError: (err: any) => {
          const message =
            err?.response?.data?.message ||
            err?.message ||
            "Failed to create application";
          toast({
            title: "Create Failed",
            description: message,
            variant: "destructive",
          });
        },
      });
    } else {
      // Edit Mode
      onSubmit(baseApplication);

      toast({
        title: "Application Updated",
        description: "The application has been updated successfully.",
      });

      onOpenChange(false);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      toast({
        title: "Validation Error",
        description: error.errors[0].message,
        variant: "destructive",
      });
    } else {
      console.error("Unexpected error:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  }
};

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create New Loan' : 'Edit Loan'}</DialogTitle>
          <DialogDescription>
            {mode === 'create'
              ? 'Add a new loan application to the system'
              : 'Update the loan application details'
            }
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="user_id">User</Label>
              <IdentitySelect
                value={formData.user_id}
                onChange={(val) => setFormData({ ...formData, user_id: val })}
                onNationalIdChange={handleNationalIdChange}
                required
                disabled={!!isSubmitting || createMutation.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="national_id">National ID</Label>
              <Input
                id="national_id"
                type="text"
                value={formData.national_id}
                onChange={(e) => setFormData({ ...formData, national_id: e.target.value })}
                placeholder="Auto-filled from user selection"
                required
                disabled={!!isSubmitting || createMutation.isPending}
                className="bg-gray-50"
              />
              <p className="text-xs text-gray-500">
                This field is automatically filled when you select a user
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="application_amount">Application Amount (ETB)</Label>
              <Input
                id="application_amount"
                type="number"
                value={formData.application_amount || ''}
                onChange={(e) => setFormData({ ...formData, application_amount: Number(e.target.value) })}
                placeholder="100000"
                min="1000"
                max="10000000"
                required
                disabled={!!isSubmitting || createMutation.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="loan_purpose">Loan Purpose</Label>
              <Select
                value={formData.loan_purpose}
                onValueChange={(value) => setFormData({ ...formData, loan_purpose: value })}
              >
                <SelectTrigger id="loan_purpose" disabled={!!isSubmitting || createMutation.isPending}>
                  <SelectValue placeholder="Select loan purpose" />
                </SelectTrigger>
                <SelectContent>
                  {loanPurposes.map((purpose) => (
                    <SelectItem key={purpose.value} value={purpose.value}>
                      {purpose.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employment_status">Employment Status</Label>
              <Select
                value={formData.employment_status}
                onValueChange={(value) => setFormData({ ...formData, employment_status: value })}
              >
                <SelectTrigger id="employment_status" disabled={!!isSubmitting || createMutation.isPending}>
                  <SelectValue placeholder="Select employment status" />
                </SelectTrigger>
                <SelectContent>
                  {employmentStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="monthly_income">Monthly Income (ETB)</Label>
              <Input
                id="monthly_income"
                type="number"
                value={formData.monthly_income || ''}
                onChange={(e) => setFormData({ ...formData, monthly_income: Number(e.target.value) })}
                placeholder="15000"
                min="1000"
                required
                disabled={!!isSubmitting || createMutation.isPending}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ip_address">IP Address (Optional)</Label>
              <Input
                id="ip_address"
                value={formData.ip_address}
                onChange={(e) => setFormData({ ...formData, ip_address: e.target.value })}
                placeholder="192.168.1.100"
                disabled={!!isSubmitting || createMutation.isPending}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={!!isSubmitting || createMutation.isPending}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!!isSubmitting || createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {mode === 'create' ? 'Creating...' : 'Updating...'}
                </>
              ) : (
                mode === 'create' ? 'Create Application' : 'Update Application'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default LoanFormModal;