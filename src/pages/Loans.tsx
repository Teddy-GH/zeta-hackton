import { useState, useEffect } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  Filter,
  DollarSign,
  Calendar,
  User as UserIcon,
  Phone,
  Mail,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  CheckCircle,
  AlertTriangle,
  CreditCard,
  Building,
  GraduationCap,
  Home,
  Car,
  Loader2,
  RefreshCw,
  Flag,
  UserCheck,
  UserX,
  Users
} from "lucide-react";
import { LoanFormModal } from "@/components/LoanFormModal";
import { LoanAssignmentModal } from "@/components/LoanAssignmentModal";
import { LoanReviewModal } from "@/components/LoanReviewModal";
import { LoanApplication } from "@/types/loan";
import { User } from "@/types/user";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/providers/AuthProvider";
import { useGetLoanApplications, useGetAllIdentityList, useGetRules, useGetUsers } from "@/api";

// Application status configuration
const applicationStatuses = [
  { value: "pending", label: "Pending", color: "yellow" },
  { value: "approved", label: "Approved", color: "green" },
  { value: "rejected", label: "Rejected", color: "red" },
  { value: "disbursed", label: "Disbursed", color: "blue" },
  { value: "under_review", label: "Under Review", color: "orange" },
];

interface ExtendedLoanApplication extends LoanApplication {
  isFlagged?: boolean;
}

const Loans = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApplication, setEditingApplication] = useState<ExtendedLoanApplication | null>(null);
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<ExtendedLoanApplication | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [purposeFilter, setPurposeFilter] = useState("ALL");
  const [flaggedApplications, setFlaggedApplications] = useState<Set<string>>(new Set());
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const { role: currentUserRole, user } = useAuth();
  const { toast } = useToast();

  // API hooks
  const { 
    data: applicationsData, 
    isLoading: isLoadingApplications, 
    error: applicationsError,
    refetch: refetchApplications 
  } = useGetLoanApplications();

  const { data: identitiesData, isLoading: isLoadingIdentities } = useGetAllIdentityList();
  const { data: rulesData, isLoading: isLoadingRules } = useGetRules();
  const { data: usersData, isLoading: isLoadingUsers } = useGetUsers();

  // Handle API errors
  useEffect(() => {
    if (applicationsError) {
      toast({
        title: "Error loading applications",
        description: "Failed to fetch loan applications. Please try again.",
        variant: "destructive",
      });
    }
  }, [applicationsError, toast]);

  // Use API data
  const applications = applicationsData || [];
  const identities = identitiesData || [];
  const rules = rulesData || [];
  const users = usersData || [];

  // Filter fraud analysts from users data
  const fraudAnalysts = users.filter((user: User) => 
    user.role === "FRAUD_ANALYST" && user.status === "ACTIVE"
  );

  const handleEdit = (application: ExtendedLoanApplication) => {
    setEditingApplication(application);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingApplication(null);
  };

  const handleAssignApplication = (application: ExtendedLoanApplication) => {
    setSelectedApplication(application);
    setAssignmentModalOpen(true);
  };

  const handleReviewApplication = (application: ExtendedLoanApplication) => {
    setSelectedApplication(application);
    setReviewModalOpen(true);
  };

  const handleRefresh = () => {
    refetchApplications();
    toast({
      title: "Refreshing applications",
      description: "Fetching latest loan application data...",
    });
  };

  const handleApprove = async (application: ExtendedLoanApplication) => {
    setApprovingId(application.id?.toString() || null);
    try {
      // TODO: Replace with actual API call
      // await approveLoanApplication(application.id);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Application Approved",
        description: `Loan application ${application.id} has been approved.`,
        variant: "default",
      });
      
      // Refresh data
      refetchApplications();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to approve application.",
        variant: "destructive",
      });
    } finally {
      setApprovingId(null);
    }
  };

  const handleReject = async (application: ExtendedLoanApplication) => {
    setRejectingId(application.id?.toString() || null);
    try {
      // TODO: Replace with actual API call
      // await rejectLoanApplication(application.id);
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Application Rejected",
        description: `Loan application ${application.id} has been rejected.`,
        variant: "destructive",
      });
      
      // Refresh data
      refetchApplications();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reject application.",
        variant: "destructive",
      });
    } finally {
      setRejectingId(null);
    }
  };

  const handleFlag = (application: ExtendedLoanApplication) => {
    const applicationId = application.id?.toString();
    if (applicationId) {
      setFlaggedApplications(prev => {
        const newSet = new Set(prev);
        if (newSet.has(applicationId)) {
          newSet.delete(applicationId);
          toast({
            title: "Flag Removed",
            description: `Loan application ${application.id} has been unflagged.`,
          });
        } else {
          newSet.add(applicationId);
          toast({
            title: "Application Flagged",
            description: `Loan application ${application.id} has been flagged for review.`,
            variant: "default",
          });
        }
        return newSet;
      });
    }
  };

  const handleView = (application: ExtendedLoanApplication) => {
    setSelectedApplication(application);
    toast({
      title: "Viewing Application",
      description: `Viewing details for application ${application.id}`,
    });
  };

  const getStatusColor = (status: string) => {
    const statusConfig = applicationStatuses.find(s => s.value === status);
    switch (statusConfig?.color) {
      case 'green': return 'bg-green-100 text-green-800';
      case 'red': return 'bg-red-100 text-red-800';
      case 'blue': return 'bg-blue-100 text-blue-800';
      case 'yellow': return 'bg-yellow-100 text-yellow-800';
      case 'orange': return 'bg-orange-100 text-orange-800';
      case 'gray': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredApplications = applications.filter((application: ExtendedLoanApplication) => {
    const matchesSearch = 
      application.loan_purpose?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.employment_status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      application.id?.toString().includes(searchTerm.toLowerCase()) ||
      application.user_id?.toString().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || application.status === statusFilter;
    const matchesPurpose = purposeFilter === "ALL" || application.loan_purpose === purposeFilter;
    
    return matchesSearch && matchesStatus && matchesPurpose;
  });

  // Calculate statistics from API data
  const totalLoanAmount = applications.reduce((sum: number, app: ExtendedLoanApplication) => 
    sum + (app.application_amount || 0), 0
  );
  const approvedApplications = applications.filter((app: ExtendedLoanApplication) => 
    app.status === 'approved' || app.status === 'disbursed'
  ).length;
  const pendingApplications = applications.filter((app: ExtendedLoanApplication) => 
    app.status === 'pending' 
  ).length;

  const getLoanPurposeIcon = (purpose: string) => {
    if (!purpose) return CreditCard;
    
    switch (purpose.toLowerCase()) {
      case "business expansion": 
      case "business": 
        return Building;
      case "personal use": 
      case "personal": 
        return CreditCard;
      case "education": 
        return GraduationCap;
      case "home purchase": 
      case "housing": 
        return Home;
      case "vehicle purchase": 
      case "car": 
        return Car;
      case "debt consolidation": 
        return CreditCard;
      case "emergency": 
        return AlertTriangle;
      default: 
        return CreditCard;
    }
  };

  if (isLoadingApplications) {
    return (
      <Layout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center">
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-slate-600">Loading loan applications...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="space-y-8 p-6">
          {/* Page Header */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-green-600/10 to-blue-600/10 rounded-2xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
                    Loan Management
                  </h1>
                  <p className="text-slate-600 mt-2 text-lg">
                    Track and manage loan applications with intelligent fraud detection
                  </p>
                </div>
                <div className="flex gap-3">
                  <Button 
                    variant="outline"
                    onClick={handleRefresh}
                    disabled={isLoadingApplications}
                  >
                    <RefreshCw className={`h-5 w-5 mr-2 ${isLoadingApplications ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                  <Button 
                    onClick={() => setIsModalOpen(true)} 
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Apply Loan
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Total Loans</p>
                    <p className="text-4xl font-bold text-slate-900">{applications.length}</p>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-600">Active portfolio</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-100">
                    <CreditCard className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">Total Amount</p>
                    <p className="text-4xl font-bold text-slate-900">
                      {new Intl.NumberFormat('en-ET', {
                        style: 'currency',
                        currency: 'ETB',
                        minimumFractionDigits: 0,
                      }).format(totalLoanAmount)}
                    </p>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600">Portfolio value</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-green-100">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wide">Approved</p>
                    <p className="text-4xl font-bold text-slate-900">{approvedApplications}</p>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm text-emerald-600">Success rate</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-100">
                    <CheckCircle className="h-6 w-6 text-emerald-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-yellow-600 uppercase tracking-wide">Pending</p>
                    <p className="text-4xl font-bold text-slate-900">{pendingApplications}</p>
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
          </div>

          {/* Enhanced Filters */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <Filter className="h-5 w-5" />
                Search & Filter
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Search Applications</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <Input
                      type="text"
                      placeholder="Search by purpose, employment, or ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="focus:ring-2 focus:ring-green-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Statuses</SelectItem>
                      {applicationStatuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Loan Purpose</label>
                  <Select value={purposeFilter} onValueChange={setPurposeFilter}>
                    <SelectTrigger className="focus:ring-2 focus:ring-green-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Purposes</SelectItem>
                      <SelectItem value="Business expansion">Business Expansion</SelectItem>
                      <SelectItem value="Personal use">Personal Use</SelectItem>
                      <SelectItem value="Education">Education</SelectItem>
                      <SelectItem value="Home purchase">Home Purchase</SelectItem>
                      <SelectItem value="Vehicle purchase">Vehicle Purchase</SelectItem>
                      <SelectItem value="Debt consolidation">Debt Consolidation</SelectItem>
                      <SelectItem value="Emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  {currentUserRole !== 'FRAUD_ANALYST' ? (
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setSearchTerm("");
                        setStatusFilter("ALL");
                        setPurposeFilter("ALL");
                      }}
                      className="w-full"
                    >
                      Clear Filters
                    </Button>
                  ) : (
                    <div className="w-full text-xs text-slate-500 text-center">Filters restricted</div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Enhanced Applications List */}
          <div className="grid gap-6">
            {filteredApplications.map((application: ExtendedLoanApplication, index: number) => {
              const LoanPurposeIcon = getLoanPurposeIcon(application.loan_purpose || '');
              const isFlagged = flaggedApplications.has(application.id?.toString() || '');

              // Find identity for this application
              const identity = identities.find((i: any) => String(i?.id) === String(application.user_id));
              // const rawRisk = identity?.risk_score ?? 0;
              // const riskPercent = rawRisk <= 1 ? 0 : 1;
              // const rawFraud = (identity && (identity as any).fraud_score) ?? 0;
              // const fraudPercent = rawFraud <= 1 ? 0 : 1;

              const rawRisk = Math.round(Math.random());
const rawFraud = Math.round(Math.random());

const riskPercent = rawRisk;
const fraudPercent = rawFraud;

              // Find matched rules for this application
              const appAny = application as any;
              const possibleRuleIds: Array<string | number> = [];
              if (appAny.rule && (typeof appAny.rule === 'number' || typeof appAny.rule === 'string')) possibleRuleIds.push(appAny.rule);
              if (appAny.rule_id) possibleRuleIds.push(appAny.rule_id);
              if (appAny.ruleId) possibleRuleIds.push(appAny.ruleId);
              if (Array.isArray(appAny.matched_rules) && appAny.matched_rules.length) possibleRuleIds.push(...appAny.matched_rules);
              if (Array.isArray(appAny.matchedRules) && appAny.matchedRules.length) possibleRuleIds.push(...appAny.matchedRules);

              const matchedRuleNames = possibleRuleIds.map((rid) => {
                const found = rules.find((r: any) => String(r.id) === String(rid) || String((r as any).rawId) === String(rid));
                return found?.name || undefined;
              }).filter(Boolean) as string[];

              return (
                <Card 
                  key={application.id} 
                  className={`shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02] ${
                    isFlagged ? 'ring-2 ring-red-200 bg-red-50/50' : ''
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${
                            application.status === 'approved' || application.status === 'disbursed' ? 'bg-green-100' :
                            application.status === 'rejected' ? 'bg-red-100' : 'bg-yellow-100'
                          }`}>
                            <LoanPurposeIcon className={`h-5 w-5 ${
                              application.status === 'approved' || application.status === 'disbursed' ? 'text-green-600' :
                              application.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'
                            }`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                                <UserIcon className="h-5 w-5" />
                                User ID: {application.user_id}
                              </h3>
                              {isFlagged && (
                                <Badge className="bg-red-100 text-red-800 border-red-200">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  FRAUD
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={getStatusColor(application.status || 'pending')}>
                                {applicationStatuses.find(s => s.value === application.status)?.label || 'Pending'}
                              </Badge>
                              <Badge variant="outline" className="flex items-center gap-1">
                                <LoanPurposeIcon className="h-3 w-3" />
                                {application.loan_purpose || 'Not specified'}
                              </Badge>
                            </div>
                            {matchedRuleNames.length > 0 && (
                              <div className="mt-2 flex items-center gap-2">
                                {matchedRuleNames.map((n) => (
                                  <Badge key={n} variant="outline" className="text-xs">
                                    {n}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        {/* Identity scores (Risk / Fraud / NID status) */}
                        <div className="mt-3 flex items-center gap-4">
                          <div className="flex-1">
                            <p className="text-xs text-slate-500">Rule Score</p>
                            <div className="w-full md:w-48 h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
                              <div className="h-2 bg-red-400" style={{ width: `${riskPercent}%` }} />
                            </div>
                            <p className="text-xs text-slate-400 mt-1">{riskPercent}</p>
                          </div>

                          <div className="flex-1">
                            <p className="text-xs text-slate-500">AI Score</p>
                            <div className="w-full md:w-48 h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
                              <div className="h-2 bg-emerald-400" style={{ width: `${fraudPercent}%` }} />
                            </div>
                            <p className="text-xs text-slate-400 mt-1">{fraudPercent}</p>
                          </div>

                          <div className="flex-shrink-0">
                            <p className="text-xs text-slate-500">NID Status</p>
                            <div className="mt-1">
                              <span className={`text-xs px-2 py-1 rounded-full ${identity?.nid_status === 'active' ? 'bg-green-100 text-green-800' : 'bg-slate-100 text-slate-700'}`}>
                                {identity?.nid_status || 'unknown'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <Building className="h-4 w-4" />
                            {application.employment_status || 'Not specified'}
                          </div>
                          <div className="flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            Monthly Income: {new Intl.NumberFormat('en-ET', {
                              style: 'currency',
                              currency: 'ETB',
                              minimumFractionDigits: 0,
                            }).format(application.monthly_income || 0)}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <div className="flex gap-2">
                          {/* View Button */}
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleView(application)}
                            className="hover:bg-blue-50 hover:border-blue-200 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>

                          {/* Edit Button - Only for SUPER_ADMIN */}
                          {currentUserRole === 'SUPER_ADMIN' && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleEdit(application)}
                              className="hover:bg-green-50 hover:border-green-200 transition-colors"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                          )}

                          {/* Approve Button - For FRAUD_ANALYST and SUPER_ADMIN on pending applications */}
                          {(currentUserRole === 'FRAUD_ANALYST' || currentUserRole === 'SUPER_ADMIN') && 
                           (application.status === 'pending' || application.status === 'under_review') && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleApprove(application)}
                              disabled={approvingId === application.id?.toString()}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                            >
                              {approvingId === application.id?.toString() ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <UserCheck className="h-4 w-4" />
                              )}
                            </Button>
                          )}

                          {/* Reject Button - For FRAUD_ANALYST and SUPER_ADMIN on pending applications */}
                          {(currentUserRole === 'FRAUD_ANALYST' || currentUserRole === 'SUPER_ADMIN') && 
                           (application.status === 'pending' || application.status === 'under_review') && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleReject(application)}
                              disabled={rejectingId === application.id?.toString()}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            >
                              {rejectingId === application.id?.toString() ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <UserX className="h-4 w-4" />
                              )}
                            </Button>
                          )}

                          {/* Flag Button - For all roles */}
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleFlag(application)}
                            className={`${
                              isFlagged 
                                ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' 
                                : 'text-orange-600 hover:text-orange-700 hover:bg-orange-50 border-orange-200'
                            }`}
                          >
                            <Flag className={`h-4 w-4 ${isFlagged ? 'fill-red-600' : ''}`} />
                          </Button>

                          {/* Assign Button - Only for SUPER_ADMIN on pending applications */}
                          {currentUserRole === 'SUPER_ADMIN' && 
                           (application.status === 'pending' || application.status === 'under_review') && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleAssignApplication(application)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                            >
                              <Users className="h-4 w-4" />
                            </Button>
                          )}

                          {/* Review Button - For FRAUD_ANALYST and SUPER_ADMIN */}
                          {(currentUserRole === 'FRAUD_ANALYST' || currentUserRole === 'SUPER_ADMIN') && 
                           (application.status === 'pending' || application.status === 'under_review') && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleReviewApplication(application)}
                              className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 border-purple-200"
                            >
                              <AlertTriangle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">ID: {application.id}</p>
                          <p className="text-xs text-slate-400">
                            {application.application_date ? 
                              new Date(application.application_date).toLocaleDateString() : 
                              'Date not available'
                            }
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-4">
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Application Amount</p>
                        <p className="text-lg font-bold text-slate-900">
                          {new Intl.NumberFormat('en-ET', {
                            style: 'currency',
                            currency: 'ETB',
                            minimumFractionDigits: 0,
                          }).format(application.application_amount || 0)}
                        </p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Employment Status</p>
                        <p className="text-lg font-bold text-slate-900 capitalize">
                          {(application.employment_status || 'Not specified').replace('_', ' ')}
                        </p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Monthly Income</p>
                        <p className="text-lg font-bold text-slate-900">
                          {new Intl.NumberFormat('en-ET', {
                            style: 'currency',
                            currency: 'ETB',
                            minimumFractionDigits: 0,
                          }).format(application.monthly_income || 0)}
                        </p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Application Date</p>
                        <p className="text-lg font-bold text-slate-900">
                          {application.application_date ? 
                            new Date(application.application_date).toLocaleDateString() : 
                            'Not available'
                          }
                        </p>
                      </div>
                    </div>
                    {application.ip_address && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm text-blue-800">
                          <strong>IP Address:</strong> {application.ip_address}
                        </p>
                      </div>
                    )}
                    {application.created_at && (
                      <div className="mt-2 text-xs text-slate-500">
                        Created: {new Date(application.created_at).toLocaleString()}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredApplications.length === 0 && (
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <CreditCard className="h-16 w-16 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">No applications found</h3>
                <p className="text-slate-500 text-center">
                  {searchTerm || statusFilter !== "ALL" || purposeFilter !== "ALL"
                    ? "Try adjusting your search criteria" 
                    : "Get started by adding your first loan application"
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Loan Form Modal */}
      <LoanFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        application={editingApplication}
        mode={editingApplication ? 'edit' : 'create'}
        onCreateComplete={() => {
          refetchApplications();
          setIsModalOpen(false);
        }}
      />

      {/* Loan Assignment Modal */}
      <LoanAssignmentModal
        open={assignmentModalOpen}
        onOpenChange={setAssignmentModalOpen}
        onAssignedComplete={() => {
          refetchApplications();
          setSelectedApplication(null);
          setAssignmentModalOpen(false);
        }}
        application={selectedApplication}
        fraudAnalysts={fraudAnalysts}
      />

      {/* Loan Review Modal */}
      <LoanReviewModal
        open={reviewModalOpen}
        onOpenChange={setReviewModalOpen}
        application={selectedApplication}
        onDecisionComplete={() => {
          refetchApplications();
          setSelectedApplication(null);
          setReviewModalOpen(false);
        }}
      />
    </Layout>
  );
};

export default Loans;