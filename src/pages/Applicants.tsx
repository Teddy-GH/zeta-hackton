import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Plus, 
  Edit, 
  Eye, 
  Flag, 
  Trash2, 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Search,
  Filter,
  Mail,
  Phone,
  MapPin,
  Calendar,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { Identity } from "@/types/identity";
import { ApplicantFormModal } from "@/components/ApplicantFormModal";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth";
import { 
  useGetAllIdentityList, 
  useCreateIdentity, 
  useCheckTransaction, 
  useGetTransactionsByUserId 
} from "@/api";

// Extended Identity interface for UI purposes
interface ApplicantWithFraudData extends Identity {
  isFraud?: boolean;
  fraudScore?: number;
  transactionData?: any;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  notes?: string;
}

const initialApplicants: ApplicantWithFraudData[] = [
  {
    id: 1,
    user_id: 1,
    name: "Amanuel Gebremedhin",
    national_id: "10001",
    date_of_birth: "1990-01-01",
    gender: "M",
    place_of_birth: "Addis Ababa",
    father_name: "Gebremedhin",
    mother_name: "Alemitu",
    nid_status: "active",
    is_verified: true,
    risk_score: 75,
    isFraud: false,
    fraudScore: 25,
    status: 'PENDING',
    notes: "",
  },
  {
    id: 2,
    user_id: 2,
    name: "Maya Bekele",
    national_id: "10002",
    date_of_birth: "1992-05-15",
    gender: "F",
    place_of_birth: "Addis Ababa",
    father_name: "Bekele",
    mother_name: "Tigist",
    nid_status: "active",
    is_verified: true,
    risk_score: 45,
    isFraud: false,
    fraudScore: 55,
    status: 'PENDING',
    notes: "",
  },
];

const Applicants = () => {
  const [applicants, setApplicants] = useState<ApplicantWithFraudData[]>(initialApplicants);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [selectedApplicant, setSelectedApplicant] = useState<ApplicantWithFraudData | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const { toast } = useToast();
  const { role: currentUserRole } = useAuth();

  // API hooks
  const { data: identityList, isLoading: isLoadingIdentities, refetch: refetchIdentities } = useGetAllIdentityList();
  const createIdentityMutation = useCreateIdentity();
  const checkTransactionMutation = useCheckTransaction();
  const { data: transactionData } = useGetTransactionsByUserId(selectedApplicant?.user_id);

  const handleAdd = async (app: ApplicantWithFraudData) => {
    try {
      await createIdentityMutation.mutateAsync({
        user_id: app.user_id,
        name: app.name,
        national_id: app.national_id,
        date_of_birth: app.date_of_birth,
        gender: app.gender,
        place_of_birth: app.place_of_birth,
        father_name: app.father_name,
        mother_name: app.mother_name,
        nid_status: app.nid_status,
        is_verified: app.is_verified,
        risk_score: app.risk_score,
        country_code: app.country_code,
      });
      refetchIdentities();
      toast({ title: "Applicant created", description: "Applicant added successfully." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to create applicant.", variant: "destructive" });
    }
  };

  const handleEdit = (updated: ApplicantWithFraudData) => {
    setApplicants(applicants.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleDelete = (id: number) => {
    setApplicants(applicants.filter((a) => a.id !== id));
    toast({ title: "Applicant deleted", description: "Applicant removed." });
  };

  const handleMarkFraud = (id: number) => {
    setApplicants(applicants.map((a) => (a.id === id ? { ...a, isFraud: true } : a)));
    toast({ title: "Marked as fraud", description: "Applicant marked as fraudulent." });
  };

  const handleApprove = (id: number) => {
    setApplicants(applicants.map((a) => (a.id === id ? { ...a, status: 'APPROVED' } : a)));
    toast({ title: "Applicant approved", description: "Applicant has been approved." });
  };

  const handleReject = (id: number) => {
    setApplicants(applicants.map((a) => (a.id === id ? { ...a, status: 'REJECTED' } : a)));
    toast({ title: "Applicant rejected", description: "Applicant has been rejected." });
  };

  const handleCheckFraud = async (applicant: ApplicantWithFraudData) => {
    try {
      const fraudData = await checkTransactionMutation.mutateAsync({
        user_id: applicant.user_id,
        national_id: applicant.national_id,
        amount: 10000, // Example amount
        transaction_type: "loan_application"
      });
      
      // Update applicant with fraud detection results
      setApplicants(applicants.map((a) => 
        a.id === applicant.id 
          ? { 
              ...a, 
              fraudScore: fraudData.risk_score || 0,
              isFraud: fraudData.is_fraud || false,
              transactionData: fraudData
            } 
          : a
      ));
      
      toast({ 
        title: "Fraud check completed", 
        description: `Risk score: ${fraudData.risk_score || 0}%` 
      });
    } catch (error) {
      toast({ title: "Error", description: "Failed to check fraud.", variant: "destructive" });
    }
  };

  const openCreate = () => {
    setModalMode("create");
    setSelectedApplicant(null);
    setModalOpen(true);
  };

  const openEdit = (app: ApplicantWithFraudData) => {
    setModalMode("edit");
    setSelectedApplicant(app);
    setModalOpen(true);
  };

  const openView = (app: ApplicantWithFraudData) => {
    setModalMode("view");
    setSelectedApplicant(app);
    setModalOpen(true);
  };

  // Use API data if available, otherwise use local state
  const displayApplicants = identityList || applicants;

  const filteredApplicants = displayApplicants.filter(applicant => {
    const matchesSearch = 
      applicant.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.national_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.father_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      applicant.mother_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || applicant.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const totalApplicants = displayApplicants.length;
  const approvedApplicants = displayApplicants.filter(a => a.status === 'APPROVED').length;
  const pendingApplicants = displayApplicants.filter(a => a.status === 'PENDING').length;
  const fraudApplicants = displayApplicants.filter(a => a.isFraud).length;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="space-y-8 p-6">
          {/* Page Header */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 rounded-2xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Applicant Management
                  </h1>
                  <p className="text-slate-600 mt-2 text-lg">
                    Manage and track loan applicants with real-time fraud detection
                  </p>
                </div>
                <Button 
                  onClick={openCreate} 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add Applicant
                </Button>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Total Applicants</p>
                    <p className="text-4xl font-bold text-slate-900">{totalApplicants}</p>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-600">All time</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-100">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">Approved</p>
                    <p className="text-4xl font-bold text-slate-900">{approvedApplicants}</p>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600">Success rate</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-green-100">
                    <UserCheck className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-yellow-600 uppercase tracking-wide">Pending</p>
                    <p className="text-4xl font-bold text-slate-900">{pendingApplicants}</p>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-yellow-600" />
                      <span className="text-sm text-yellow-600">Awaiting review</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-yellow-100">
                    <Clock className="h-6 w-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-red-600 uppercase tracking-wide">Fraud Cases</p>
                    <p className="text-4xl font-bold text-slate-900">{fraudApplicants}</p>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <span className="text-sm text-red-600">Detected</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-red-100">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <Filter className="h-5 w-5" />
                Search & Filter
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search Applicants</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by name, email, or phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status Filter</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchTerm("");
                      setStatusFilter("ALL");
                    }}
                    className="w-full"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Applicants List */}
          <div className="grid gap-6">
            {filteredApplicants.map((applicant, index) => (
              <Card 
                key={applicant.id} 
                className={`shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02] ${
                  applicant.isFraud ? 'ring-2 ring-red-200 bg-red-50/50' : ''
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          applicant.isFraud ? 'bg-red-100' : 
                          applicant.status === 'APPROVED' ? 'bg-green-100' :
                          applicant.status === 'REJECTED' ? 'bg-red-100' : 'bg-yellow-100'
                        }`}>
                          {applicant.isFraud ? (
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                          ) : applicant.status === 'APPROVED' ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : applicant.status === 'REJECTED' ? (
                            <UserX className="h-5 w-5 text-red-600" />
                          ) : (
                            <Clock className="h-5 w-5 text-yellow-600" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">
                            {applicant.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            {applicant.status && (
                              <Badge
                                className={`${
                                  applicant.status === 'APPROVED' ? 'bg-green-100 text-green-800 border-green-200' :
                                  applicant.status === 'REJECTED' ? 'bg-red-100 text-red-800 border-red-200' :
                                  'bg-yellow-100 text-yellow-800 border-yellow-200'
                                }`}
                              >
                                {applicant.status}
                              </Badge>
                            )}
                            {applicant.isFraud && (
                              <Badge className="bg-red-100 text-red-800 border-red-200">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                FRAUD CASE
                              </Badge>
                            )}
                            {applicant.is_verified && (
                              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        {applicant.national_id && (
                          <div className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4" />
                            NID: {applicant.national_id}
                          </div>
                        )}
                        {applicant.gender && (
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            {applicant.gender === 'M' ? 'Male' : 'Female'}
                          </div>
                        )}
                        {applicant.place_of_birth && (
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {applicant.place_of_birth}
                          </div>
                        )}
                        {applicant.date_of_birth && (
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {new Date(applicant.date_of_birth).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      {/* Fraud Detection Scores */}
                      <div className="mt-3 grid grid-cols-3 gap-3">
                        <div className="p-3 bg-slate-50 rounded-lg">
                          <p className="text-xs text-slate-500">Risk Score</p>
                          <div className="flex items-center gap-3 mt-2">
                            <Progress value={applicant.risk_score ?? 0} className="flex-1" />
                            <span className="text-sm font-bold text-slate-900 w-10 text-right">{applicant.risk_score ?? 0}%</span>
                          </div>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-lg">
                          <p className="text-xs text-slate-500">Fraud Score</p>
                          <div className="flex items-center gap-3 mt-2">
                            <Progress 
                              value={applicant.fraudScore ?? 0} 
                              className={`flex-1 ${(applicant.fraudScore ?? 0) > 70 ? 'bg-red-500' : (applicant.fraudScore ?? 0) > 40 ? 'bg-yellow-500' : 'bg-green-500'}`} 
                            />
                            <span className={`text-sm font-bold w-10 text-right ${
                              (applicant.fraudScore ?? 0) > 70 ? 'text-red-600' : 
                              (applicant.fraudScore ?? 0) > 40 ? 'text-yellow-600' : 'text-green-600'
                            }`}>
                              {applicant.fraudScore ?? 0}%
                            </span>
                          </div>
                        </div>

                        <div className="p-3 bg-slate-50 rounded-lg">
                          <p className="text-xs text-slate-500">NID Status</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge 
                              className={`${
                                applicant.nid_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {applicant.nid_status || 'Unknown'}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {/* Transaction Data Display */}
                      {applicant.transactionData && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                          <p className="text-sm font-medium text-blue-800 mb-2">Fraud Detection Results</p>
                          <div className="grid grid-cols-2 gap-2 text-xs text-blue-700">
                            <div>Risk Level: {applicant.transactionData.risk_level || 'Unknown'}</div>
                            <div>Confidence: {applicant.transactionData.confidence || 'N/A'}%</div>
                            <div>Pattern: {applicant.transactionData.pattern || 'Normal'}</div>
                            <div>Anomaly: {applicant.transactionData.anomaly ? 'Yes' : 'No'}</div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openView(applicant)}
                          className="hover:bg-blue-50 hover:border-blue-200 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openEdit(applicant)}
                          className="hover:bg-green-50 hover:border-green-200 transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {/* <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleCheckFraud(applicant)}
                          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 border-purple-200"
                          disabled={checkTransactionMutation.isPending}
                        >
                          <AlertTriangle className="h-4 w-4" />
                        </Button>
                        {currentUserRole === 'FRAUD_ANALYST' && applicant.status === 'PENDING' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleApprove(applicant.id!)} 
                              className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleReject(applicant.id!)} 
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            >
                              <UserX className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleMarkFraud(applicant.id!)} 
                          className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 border-orange-200"
                        >
                          <Flag className="h-4 w-4" />
                        </Button> */}
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDelete(applicant.id!)} 
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">ID: {applicant.id}</p>
                        <p className="text-xs text-slate-400">
                          {applicant.verification_date ? new Date(applicant.verification_date).toLocaleDateString() : 'Not verified'}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>

          {filteredApplicants.length === 0 && (
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="h-16 w-16 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">No applicants found</h3>
                <p className="text-slate-500 text-center">
                  {searchTerm || statusFilter !== "ALL" 
                    ? "Try adjusting your search criteria" 
                    : "Get started by adding your first applicant"
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ApplicantFormModal 
        open={modalOpen} 
        onOpenChange={(o) => setModalOpen(o)} 
        onSubmit={modalMode === 'edit' ? handleEdit : handleAdd} 
        applicant={selectedApplicant ?? undefined} 
        mode={modalMode} 
      />
    </Layout>
  );
};

export default Applicants;
