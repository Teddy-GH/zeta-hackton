import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useVerifyTin, useVerifyNationalId, useCreateIdentity } from "@/api";
import { z } from "zod";
import { Identity } from "@/types/identity";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Save,
  X,
  Eye,
  Edit,
  Plus,
  UserPlus,
  Shield,
  CreditCard,
  Calendar,
  Hash,
  Building,
  GraduationCap
} from "lucide-react";
import { log } from "console";

// Extended Identity interface for form purposes
interface IdentityFormData extends Identity {
  tinNumber?: string;
  businessSector?: string;
  businessType?: string;
  businessDescription?: string;
  notes?: string;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  isFraud?: boolean;
}

const identitySchema = z.object({
    user_id: z.number().optional(), // made optional for cr
    name: z.string().min(1, "Full name is required"),
    national_id: z.string().min(1, "National ID is required"),
    date_of_birth: z.string().min(1, "Date of birth is required"),
    gender: z.enum(["M", "F"]).optional(),
    place_of_birth: z.string().optional(),
    father_name: z.string().optional(),
    mother_name: z.string().optional(),
    nid_issue_date: z.string().optional(),
    nid_expiry_date: z.string().optional(),
    nid_status: z.enum(["active", "inactive"]).optional(),
    is_verified: z.boolean().optional(),
    risk_score: z.number().min(0).max(100).optional(),
    country_code: z.string().optional(),
    tinNumber: z.string().optional(),
    businessSector: z.string().optional(),
    businessType: z.string().optional(),
    businessDescription: z.string().optional(),
    notes: z.string().optional(),
    status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
    isFraud: z.boolean().optional(),
});

interface ApplicantFormModalProps {
open: boolean;
isFraud?: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (applicant: IdentityFormData) => void;
  applicant?: IdentityFormData | null;
  mode?: "create" | "edit" | "view";
}

export const ApplicantFormModal = ({ open, onOpenChange, onSubmit, applicant, mode = "create" }: ApplicantFormModalProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<IdentityFormData>({
    user_id: 0,
    name: "",
    national_id: "",
    date_of_birth: "",
    gender: "M",
    place_of_birth: "",
    father_name: "",
    mother_name: "",
    nid_status: "active",
    is_verified: false,
    risk_score: 0,
    country_code: "ET",
    tinNumber: "",
        businessSector: "",
        businessType: "",
        businessDescription: "",
    notes: "",
    status: "PENDING",
    isFraud: false,
  });
const [hasActiveLoan, setHasActiveLoan] = useState<boolean>(false);
const [gender, setGender] = useState<string>("");
const [alreadyAppliedToday, setAlreadyAppliedToday] = useState<boolean>(false);
const [tinNumber, setTinNumber] = useState<string>("");
const [nidNumber, setNidNumber] = useState<string>("");
    const [tinVerified, setTinVerified] = useState<boolean | null>(null);
    const [nidVerified, setNidVerified] = useState<boolean | null>(null);
    // Address parts
    const [region, setRegion] = useState<string>("");
    const [city, setCity] = useState<string>("");
    const [subCity, setSubCity] = useState<string>("");

    // verification mutations
    const verifyTinMutation = useVerifyTin();
    const verifyNidMutation = useVerifyNationalId();
    const createApplication = useCreateIdentity();

  useEffect(() => {
    if (applicant) {
            setFormData({
        user_id: applicant.user_id || 0,
        name: applicant.name || "",
        national_id: applicant.national_id || "",
        date_of_birth: applicant.date_of_birth || "",
        gender: applicant.gender || "M",
        place_of_birth: applicant.place_of_birth || "",
        father_name: applicant.father_name || "",
        mother_name: applicant.mother_name || "",
        nid_issue_date: applicant.nid_issue_date || "",
        nid_expiry_date: applicant.nid_expiry_date || "",
        nid_status: applicant.nid_status || "active",
        is_verified: applicant.is_verified || false,
        risk_score: applicant.risk_score || 0,
        country_code: applicant.country_code || "ET",
        tinNumber: applicant.tinNumber || "",
                businessSector: applicant.businessSector || "",
                businessType: applicant.businessType || "",
                businessDescription: applicant.businessDescription || "",
        notes: applicant.notes || "",
        status: applicant.status || "PENDING",
        isFraud: applicant.isFraud || false,
            });
      setTinNumber(applicant.tinNumber || "");
      setNidNumber(applicant.national_id || "");
      setGender(applicant.gender || "M");
    } else {
      setFormData({
        user_id: 0,
        name: "",
        national_id: "",
        date_of_birth: "",
        gender: "M",
        place_of_birth: "",
        father_name: "",
        mother_name: "",
        nid_status: "active",
        is_verified: false,
        risk_score: 0,
        country_code: "ET",
        tinNumber: "",
        businessSector: "",
        businessType: "",
        businessDescription: "",
        notes: "",
        status: "PENDING",
        isFraud: false,
      });
      setTinNumber("");
      setNidNumber("");
      setGender("M");
    }
  }, [applicant, open]);

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       const dataToValidate = { 
//         ...formData, 
//         tinNumber: tinNumber,
//         national_id: nidNumber || formData.national_id,
//         gender: gender as "M" | "F"
//       };
//       const validated = identitySchema.parse(dataToValidate);

//       const applicantData: IdentityFormData = {
//                 ...validated,
//         id: applicant?.id || 0,
//         // created_at: applicant?.created_at || new Date().toISOString(),
//         // updated_at: new Date().toISOString(),
//       };

//       console.log("Submitting applicant data:", applicantData);

//       createApplication.mutateAsync(applicantData);

//       toast({
//         title: mode === "create" ? "Applicant created" : "Applicant updated",
//         description: mode === "create" ? "Applicant added to the system." : "Applicant updated.",
//       });

//         //     if (mode === "create") {
//         //         setFormData({
//         //   user_id: 0,
//         //   name: "",
//         //   national_id: "",
//         //   date_of_birth: "",
//         //   gender: "M",
//         //   place_of_birth: "",
//         //   father_name: "",
//         //   mother_name: "",
//         //   nid_status: "active",
//         //   is_verified: false,
//         //   risk_score: 0,
//         //   country_code: "ET",
//         //   tinNumber: "",
//         //             businessSector: "",
//         //             businessType: "",
//         //             businessDescription: "",
//         //   notes: "",
//         //   status: "PENDING",
//         //   isFraud: false,
//         //         });
//         //         setTinNumber("");
//         //         setNidNumber("");
//         // setGender("M");
//         //         setTinVerified(null);
//         //         setNidVerified(null);
//         //     }

//       onOpenChange(false);
//     } catch (err) {
//       if (err instanceof z.ZodError) {
//         toast({ title: "Validation Error", description: err.errors[0].message, variant: "destructive" });
//       }
//     }
//   };

    // TIN verification handler
    
    const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  try {
    const dataToValidate = { 
      ...formData, 
      tinNumber: tinNumber,
      national_id: nidNumber || formData.national_id,
      gender: gender as "M" | "F"
    };
    const validated = identitySchema.parse(dataToValidate);

    const applicantData: IdentityFormData = {
      ...validated,
      id: applicant?.id || 0,
    };

    console.log("Submitting applicant data:", applicantData);

    const result = await createApplication.mutateAsync(applicantData);
    
    toast({
      title: mode === "create" ? "Applicant created" : "Applicant updated",
      description: mode === "create" ? "Applicant added to the system." : "Applicant updated.",
    });

    onOpenChange(false);
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      toast({ 
        title: "Validation Error", 
        description: err.errors[0].message, 
        variant: "destructive" 
      });
    } else {
      // Extract error message from various possible error structures
      let errorMessage = "An unexpected error occurred";
      
      if (err?.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      } else if (err?.data?.detail) {
        errorMessage = err.data.detail;
      } else if (err?.message) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      }
      
      toast({ 
        title: "Submission Error", 
        description: errorMessage,
        variant: "destructive" 
      });
    }
    
    console.error("Submission error:", err);
  }
};
    const handleVerifyTin = async () => {
        if (!tinNumber) {
            toast({ title: "TIN required", description: "Please enter a TIN number first.", variant: "destructive" });
            return;
        }
        try {
            const res = await verifyTinMutation.mutateAsync(tinNumber);
            const ok = res?.success ?? true;
            setTinVerified(!!ok);
      toast({ 
        title: "TIN Verified", 
        description: ok ? "TIN verification succeeded." : "TIN verification returned unexpected result." 
      });
        } catch (err: any) {
            setTinVerified(false);
      toast({ 
        title: "TIN Verification Failed", 
        description: err?.message || "Failed to verify TIN.", 
        variant: "destructive" 
      });
        }
    };

    // NID verification handler
        const handleVerifyNid = async () => {
            if (!nidNumber) {
                toast({ title: "NID required", description: "Please enter an NID number first.", variant: "destructive" });
                return;
            }
            try {
      const payload = { national_id: nidNumber, name: formData.name || "" };
                const res = await verifyNidMutation.mutateAsync(payload as any);
                let ok: boolean = true;
                if (res) {
                    if (typeof res.is_valid === "boolean") {
                        ok = res.is_valid;
                    } else if (typeof res.status === "string") {
                        ok = res.status === "VALID";
                    } else {
                        ok = true;
                    }
                }
                setNidVerified(!!ok);
      toast({ 
        title: "NID Verified", 
        description: ok ? "National ID verification succeeded." : "National ID is not valid." 
      });
            } catch (err: any) {
                setNidVerified(false);
      toast({ 
        title: "NID Verification Failed", 
        description: err?.message || "Failed to verify NID.", 
        variant: "destructive" 
      });
            }
        };

return (
    <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[1100px] w-full max-h-[calc(100vh-4rem)] overflow-hidden bg-white/70 backdrop-blur-lg rounded-2xl border border-slate-200 shadow-2xl">
            <DialogHeader className="pb-4 px-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                        {mode === "view" ? <Eye className="h-6 w-6 text-white" /> : 
                         mode === "edit" ? <Edit className="h-6 w-6 text-white" /> : 
                         <UserPlus className="h-6 w-6 text-white" />}
                    </div>
                    <div>
                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            {mode === "view" ? "View Applicant" : mode === "edit" ? "Edit Applicant" : "Create Applicant"}
                        </DialogTitle>
                        <DialogDescription className="text-slate-600 text-lg">
                            {mode === "view" ? "Applicant details and information" : 
                             mode === "edit" ? "Update applicant information" : 
                             "Add a new applicant to the system"}
                        </DialogDescription>
                    </div>
                </div>
            </DialogHeader>

            {/* Enhanced scrollable form area */}
            <div className="overflow-y-auto max-h-[calc(90vh-200px)] pr-2 space-y-6">
                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Personal Information Section */}
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-slate-200 shadow-lg">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <User className="h-5 w-5 text-blue-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900">Personal Information</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* <div className="space-y-2">
                                <Label htmlFor="user_id" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Hash className="h-4 w-4" />
                                    User ID
                                </Label>
                                <Input 
                                    id="user_id" 
                                    type="number"
                                    value={formData.user_id || ''} 
                                    onChange={(e) => setFormData({ ...formData, user_id: Number(e.target.value) })} 
                                    required 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                            </div> */}

                            <div className="space-y-2">
                                <Label htmlFor="name" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    First Name
                                </Label>
                                <Input 
                                    id="name" 
                                    value={formData.name} 
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                                    required 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                            </div>

                              <div className="space-y-2">
                                <Label htmlFor="father_name" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Father's Name
                                </Label>
                                    <Input
                                    id="father_name" 
                                    value={formData.father_name} 
                                    onChange={(e) => setFormData({ ...formData, father_name: e.target.value })} 
                                        disabled={mode === "view"}
                                        className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="mother_name" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Mother's Name
                                </Label>
                                    <Input
                                    id="mother_name" 
                                    value={formData.mother_name} 
                                    onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })} 
                                        disabled={mode === "view"}
                                        className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="national_id" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <CreditCard className="h-4 w-4" />
                                    National ID
                                </Label>
                                <div className="flex gap-2">
                                <Input 
                                        id="national_id" 
                                        value={nidNumber} 
                                        onChange={(e) => setNidNumber(e.target.value)} 
                                    required 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        placeholder="Enter National ID"
                                    />
                                    {mode !== "view" && (
                                        <Button
                                            type="button"
                                            onClick={handleVerifyNid}
                                            disabled={verifyNidMutation.isPending}
                                            className={`px-4 ${
                                                nidVerified === true ? 'bg-green-600 hover:bg-green-700' :
                                                nidVerified === false ? 'bg-red-600 hover:bg-red-700' :
                                                'bg-blue-600 hover:bg-blue-700'
                                            } text-white`}
                                        >
                                            {verifyNidMutation.isPending ? (
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            ) : nidVerified === true ? (
                                                <CheckCircle className="h-4 w-4" />
                                            ) : nidVerified === false ? (
                                                <XCircle className="h-4 w-4" />
                                            ) : (
                                                <Shield className="h-4 w-4" />
                                            )}
                                        </Button>
                                    )}
                                </div>
                                {nidVerified !== null && (
                                    <div className={`text-xs flex items-center gap-1 ${
                                        nidVerified ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                        {nidVerified ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                        {nidVerified ? 'NID Verified' : 'NID Verification Failed'}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="tinNumber" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Building className="h-4 w-4" />
                                    TIN Number
                                </Label>
                                <div className="flex gap-2">
                                <Input 
                                        id="tinNumber" 
                                        value={tinNumber} 
                                        onChange={(e) => setTinNumber(e.target.value)} 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        placeholder="Enter TIN Number"
                                    />
                                    {mode !== "view" && (
                                        <Button
                                            type="button"
                                            onClick={handleVerifyTin}
                                            disabled={verifyTinMutation.isPending}
                                            className={`px-4 ${
                                                tinVerified === true ? 'bg-green-600 hover:bg-green-700' :
                                                tinVerified === false ? 'bg-red-600 hover:bg-red-700' :
                                                'bg-blue-600 hover:bg-blue-700'
                                            } text-white`}
                                        >
                                            {verifyTinMutation.isPending ? (
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            ) : tinVerified === true ? (
                                                <CheckCircle className="h-4 w-4" />
                                            ) : tinVerified === false ? (
                                                <XCircle className="h-4 w-4" />
                                            ) : (
                                                <Shield className="h-4 w-4" />
                                            )}
                                        </Button>
                                    )}
                                </div>
                                {tinVerified !== null && (
                                    <div className={`text-xs flex items-center gap-1 ${
                                        tinVerified ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                        {tinVerified ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                                        {tinVerified ? 'TIN Verified' : 'TIN Verification Failed'}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="date_of_birth" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Date of Birth
                                </Label>
                                <Input 
                                    id="date_of_birth" 
                                    type="date"
                                    value={formData.date_of_birth} 
                                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })} 
                                    required 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="gender" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    Gender
                                </Label>
                                <Select value={gender} onValueChange={(value) => setGender(value)} disabled={mode === "view"}>
                                    <SelectTrigger id="gender" className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200">
                                        <SelectValue placeholder="Select gender" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="M">Male</SelectItem>
                                        <SelectItem value="F">Female</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="place_of_birth" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    Place of Birth
                                </Label>
                                    <Input
                                    id="place_of_birth" 
                                    value={formData.place_of_birth} 
                                    onChange={(e) => setFormData({ ...formData, place_of_birth: e.target.value })} 
                                        disabled={mode === "view"}
                                        className="focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                    />
                            </div>

                          

                           
                        </div>
                    </div>

                    {/* Verification Status Section */}
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-slate-200 shadow-lg">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-purple-100 rounded-lg">
                                <Shield className="h-5 w-5 text-purple-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900">Verification Status</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <CreditCard className="h-4 w-4" />
                                    NID Status
                                </Label>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                    <div className={`w-3 h-3 rounded-full ${
                                        nidVerified === true ? 'bg-green-500' :
                                        nidVerified === false ? 'bg-red-500' :
                                        'bg-gray-400'
                                    }`}></div>
                                    <span className="text-sm font-medium">
                                        {nidVerified === true ? 'Verified' :
                                         nidVerified === false ? 'Failed' :
                                         'Not Verified'}
                                    </span>
                                    {nidVerified === true && <Badge className="bg-green-100 text-green-800">Valid</Badge>}
                                    {nidVerified === false && <Badge className="bg-red-100 text-red-800">Invalid</Badge>}
                                </div>
                                </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Building className="h-4 w-4" />
                                    TIN Status
                                </Label>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                    <div className={`w-3 h-3 rounded-full ${
                                        tinVerified === true ? 'bg-green-500' :
                                        tinVerified === false ? 'bg-red-500' :
                                        'bg-gray-400'
                                    }`}></div>
                                    <span className="text-sm font-medium">
                                        {tinVerified === true ? 'Verified' :
                                         tinVerified === false ? 'Failed' :
                                         'Not Verified'}
                                    </span>
                                    {tinVerified === true && <Badge className="bg-green-100 text-green-800">Valid</Badge>}
                                    {tinVerified === false && <Badge className="bg-red-100 text-red-800">Invalid</Badge>}
                        </div>
                    </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4" />
                                    Risk Score
                                </Label>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                    <div className={`w-3 h-3 rounded-full ${
                                        (formData.risk_score || 0) > 70 ? 'bg-red-500' :
                                        (formData.risk_score || 0) > 40 ? 'bg-yellow-500' :
                                        'bg-green-500'
                                    }`}></div>
                                    <span className="text-sm font-medium">{formData.risk_score || 0}%</span>
                                    <Badge className={`${
                                        (formData.risk_score || 0) > 70 ? 'bg-red-100 text-red-800' :
                                        (formData.risk_score || 0) > 40 ? 'bg-yellow-100 text-yellow-800' :
                                        'bg-green-100 text-green-800'
                                    }`}>
                                        {(formData.risk_score || 0) > 70 ? 'High Risk' :
                                         (formData.risk_score || 0) > 40 ? 'Medium Risk' :
                                         'Low Risk'}
                                    </Badge>
                                </div>
                            </div>
                            </div>
                        </div>

                    {/* Additional Identity Information */}
                    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 border border-slate-200 shadow-lg">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                                <FileText className="h-5 w-5 text-indigo-600" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-900">Additional Information</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label htmlFor="nid_issue_date" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    NID Issue Date
                                </Label>
                                <Input 
                                    id="nid_issue_date" 
                                    type="date"
                                    value={formData.nid_issue_date || ''} 
                                    onChange={(e) => setFormData({ ...formData, nid_issue_date: e.target.value })} 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nid_expiry_date" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    NID Expiry Date
                                </Label>
                                <Input 
                                    id="nid_expiry_date" 
                                    type="date"
                                    value={formData.nid_expiry_date || ''} 
                                    onChange={(e) => setFormData({ ...formData, nid_expiry_date: e.target.value })} 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="nid_status" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Shield className="h-4 w-4" />
                                    NID Status
                                </Label>
                                <Select value={formData.nid_status} onValueChange={(value) => setFormData({ ...formData, nid_status: value as "active" | "inactive" })} disabled={mode === "view"}>
                                    <SelectTrigger id="nid_status" className="focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200">
                                        <SelectValue placeholder="Select NID status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Active</SelectItem>
                                        <SelectItem value="inactive">Inactive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="country_code" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <MapPin className="h-4 w-4" />
                                    Country Code
                                </Label>
                                <Input 
                                    id="country_code" 
                                    value={formData.country_code || 'ET'} 
                                    onChange={(e) => setFormData({ ...formData, country_code: e.target.value })} 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="risk_score" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4" />
                                    Risk Score (0-100)
                                </Label>
                                <Input 
                                    id="risk_score" 
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={formData.risk_score || 0} 
                                    onChange={(e) => setFormData({ ...formData, risk_score: Number(e.target.value) })} 
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="is_verified" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <CheckCircle className="h-4 w-4" />
                                    Verification Status
                                </Label>
                                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                                    <input
                                        id="is_verified"
                                        type="checkbox"
                                        checked={formData.is_verified || false}
                                        onChange={(e) => setFormData({ ...formData, is_verified: e.target.checked })}
                                        disabled={mode === "view"}
                                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <span className="text-sm font-medium">{formData.is_verified ? "Verified" : "Not Verified"}</span>
                                    {formData.is_verified && <Badge className="bg-green-100 text-green-800">Verified</Badge>}
                                </div>
                            </div>

                            <div className="space-y-2 md:col-span-2">
                                <Label htmlFor="notes" className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <FileText className="h-4 w-4" />
                                    Notes
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={formData.notes || ''}
                                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                    rows={3}
                                    disabled={mode === "view"}
                                    className="focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                                    placeholder="Additional notes or comments..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Enhanced Action Buttons */}
                    <div className="flex justify-between items-center pt-6 border-t border-slate-200 p-6 bg-white/30 backdrop-blur-sm rounded-b-2xl">
                        {/* Verification Summary */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${
                                    nidVerified === true ? 'bg-green-500' :
                                    nidVerified === false ? 'bg-red-500' :
                                    'bg-gray-400'
                                }`}></div>
                                <span className="text-sm text-slate-600">NID</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${
                                    tinVerified === true ? 'bg-green-500' :
                                    tinVerified === false ? 'bg-red-500' :
                                    'bg-gray-400'
                                }`}></div>
                                <span className="text-sm text-slate-600">TIN</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${
                                    (formData.risk_score || 0) > 70 ? 'bg-red-500' :
                                    (formData.risk_score || 0) > 40 ? 'bg-yellow-500' :
                                    'bg-green-500'
                                }`}></div>
                                <span className="text-sm text-slate-600">Risk: {formData.risk_score || 0}%</span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4">
                        <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => onOpenChange(false)}
                            className="gap-2 hover:bg-slate-100 transition-colors"
                        >
                            <X className="h-4 w-4" />
                            {mode === "view" ? "Close" : "Cancel"}
                        </Button>
                        {mode !== "view" && (
                            <Button 
                                type="submit"
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 gap-2"
                            >
                                {mode === "edit" ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                                {mode === "edit" ? "Save Changes" : "Create Applicant"}
                            </Button>
                        )}
                        </div>
                    </div>
                </form>
            </div>
        </DialogContent>
    </Dialog>
);
};
