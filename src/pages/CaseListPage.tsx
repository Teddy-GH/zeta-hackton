import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Filter,
  Eye,
  Loader2,
  User,
  Calendar,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Users,
  CheckCircle,
  X,
  Plus,
  FileText,
  MessageSquare,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/providers/AuthProvider";
import { useGetCases, useAssignCase, useCreateCase, useAddCaseFollowup, useGetUsers, useGetAlerts } from "@/api";

interface Case {
  id: number;
  alert_id: number;
  case_number: string;
  title: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "UNDER_REVIEW" | "RESOLVED" | "CLOSED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  assigned_to: number;
  created_by: number;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  resolution_notes: string;
}

interface FollowupData {
  notes: string;
  status?: string;
}

const CaseListPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, role } = useAuth();
  const [cases, setCases] = useState<Case[]>([]);
  const [filteredCases, setFilteredCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [assignedToFilter, setAssignedToFilter] = useState<string>("");
  const [sortField, setSortField] = useState<keyof Case>("created_at");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  
  // Assignment state
  const [assigningCase, setAssigningCase] = useState<number | null>(null);
  const [selectedAnalyst, setSelectedAnalyst] = useState<string>("");
  
  // Create case state
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newCase, setNewCase] = useState({
    alert_id: "",
    title: "",
    description: "",
    priority: "MEDIUM" as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  });
  
  // Followup state
  const [followupDialogOpen, setFollowupDialogOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [followupData, setFollowupData] = useState<FollowupData>({
    notes: "",
    status: ""
  });

  // API hooks
  const { data: casesData, isLoading, error, refetch } = useGetCases({
    status: statusFilter || null,
    assigned_to: assignedToFilter ? parseInt(assignedToFilter) : null
  });

  const { data: usersData } = useGetUsers();
  const { data: alertsData } = useGetAlerts();
  const assignCaseMutation = useAssignCase();
  const createCaseMutation = useCreateCase();
  const addFollowupMutation = useAddCaseFollowup();

  // Filter users to only show fraud analysts for assignment
  const fraudAnalysts = usersData?.filter((user: any) => 
    user.role === "FRAUD_ANALYST"
  ) || [];

  // Get unassigned alerts for case creation
  const unassignedAlerts = alertsData?.filter((alert: any) => 
    !alert.assigned_to
  ) || [];

  useEffect(() => {
    if (casesData) {
      setCases(casesData);
      setFilteredCases(casesData);
    }
  }, [casesData]);

  useEffect(() => {
    let results = cases;
    
    // Apply search filter
    if (searchTerm) {
      results = results.filter(caseItem =>
        caseItem.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        caseItem.case_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        caseItem.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredCases(results);
  }, [searchTerm, cases]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Error loading cases",
        description: "Failed to fetch cases. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleSort = (field: keyof Case) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleAssignCase = async (caseId: number) => {
    if (!selectedAnalyst) {
      toast({
        title: "Selection required",
        description: "Please select an analyst to assign the case.",
        variant: "destructive",
      });
      return;
    }

    try {
      await assignCaseMutation.mutateAsync({
        caseId,
        analystId: parseInt(selectedAnalyst)
      }, {
        onSuccess: () => {
          toast({
            title: "Case assigned",
            description: "Case has been successfully assigned to the analyst.",
            variant: "default",
          });
          refetch();
          setAssigningCase(null);
          setSelectedAnalyst("");
        },
        onError: (error: any) => {
          const errorMessage = error.response?.data?.message || error.message || "Failed to assign case";
          toast({
            title: "Assignment failed",
            description: errorMessage,
            variant: "destructive",
          });
        }
      });
    } catch (error) {
      toast({
        title: "Assignment failed",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  const handleCreateCase = async () => {
    if (!newCase.title || !newCase.description) {
      toast({
        title: "Validation Error",
        description: "Title and description are required.",
        variant: "destructive",
      });
      return;
    }

    try {
      await createCaseMutation.mutateAsync({
        alert_id: newCase.alert_id ? parseInt(newCase.alert_id) : undefined,
        title: newCase.title,
        description: newCase.description,
        priority: newCase.priority
      }, {
        onSuccess: () => {
          toast({
            title: "Case created",
            description: "New case has been created successfully.",
            variant: "default",
          });
          setCreateDialogOpen(false);
          setNewCase({
            alert_id: "",
            title: "",
            description: "",
            priority: "MEDIUM"
          });
          refetch();
        },
        onError: (error: any) => {
          const errorMessage = error.response?.data?.message || error.message || "Failed to create case";
          toast({
            title: "Creation failed",
            description: errorMessage,
            variant: "destructive",
          });
        }
      });
    } catch (error) {
      toast({
        title: "Creation failed",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  const handleAddFollowup = async () => {
    if (!followupData.notes || !selectedCase) {
      toast({
        title: "Validation Error",
        description: "Followup notes are required.",
        variant: "destructive",
      });
      return;
    }

    try {
      await addFollowupMutation.mutateAsync({
        caseId: selectedCase.id,
        notes: followupData.notes,
        status: followupData.status || selectedCase.status
      }, {
        onSuccess: () => {
          toast({
            title: "Followup added",
            description: "Case followup has been added successfully.",
            variant: "default",
          });
          setFollowupDialogOpen(false);
          setSelectedCase(null);
          setFollowupData({ notes: "", status: "" });
          refetch();
        },
        onError: (error: any) => {
          const errorMessage = error.response?.data?.message || error.message || "Failed to add followup";
          toast({
            title: "Followup failed",
            description: errorMessage,
            variant: "destructive",
          });
        }
      });
    } catch (error) {
      toast({
        title: "Followup failed",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    }
  };

  const startAssignment = (caseId: number) => {
    setAssigningCase(caseId);
    setSelectedAnalyst("");
  };

  const cancelAssignment = () => {
    setAssigningCase(null);
    setSelectedAnalyst("");
  };

  const openFollowupDialog = (caseItem: Case) => {
    setSelectedCase(caseItem);
    setFollowupData({
      notes: "",
      status: caseItem.status
    });
    setFollowupDialogOpen(true);
  };

  const getAssignedUserName = (assignedTo: number) => {
    const assignedUser = usersData?.find((user: any) => user.id === assignedTo);
    return assignedUser ? `${assignedUser.first_name} ${assignedUser.last_name}` : `User ${assignedTo}`;
  };

  const getCreatedByName = (createdBy: number) => {
    const createdUser = usersData?.find((user: any) => user.id === createdBy);
    return createdUser ? `${createdUser.first_name} ${createdUser.last_name}` : `User ${createdBy}`;
  };

  const sortedCases = [...filteredCases].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === "string" && typeof bValue === "string") {
      return sortDirection === "asc" 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (aValue instanceof Date && bValue instanceof Date) {
      return sortDirection === "asc" ? aValue.getTime() - bValue.getTime() : bValue.getTime() - aValue.getTime();
    }
    
    return 0;
  });

  const getPriorityColor = (priority: Case["priority"]) => {
    switch (priority) {
      case "LOW": return "bg-green-100 text-green-800";
      case "MEDIUM": return "bg-yellow-100 text-yellow-800";
      case "HIGH": return "bg-orange-100 text-orange-800";
      case "CRITICAL": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: Case["status"]) => {
    switch (status) {
      case "OPEN": return "bg-blue-100 text-blue-800";
      case "IN_PROGRESS": return "bg-purple-100 text-purple-800";
      case "UNDER_REVIEW": return "bg-indigo-100 text-indigo-800";
      case "RESOLVED": return "bg-green-100 text-green-800";
      case "CLOSED": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  const handleViewCase = (caseId: number) => {
    navigate(`/cases/${caseId}`);
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshing cases",
      description: "Fetching latest case data...",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-slate-600">Loading cases...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Fraud Cases</h1>
            <p className="text-slate-600 mt-2">
              Manage and track fraud investigation cases
            </p>
          </div>
          <div className="flex gap-2 mt-4 sm:mt-0">
            <Button onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Case
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Cases</p>
                  <p className="text-2xl font-bold text-slate-900">{cases.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Open Cases</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {cases.filter(c => c.status === "OPEN").length}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Critical Priority</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {cases.filter(c => c.priority === "CRITICAL").length}
                  </p>
                </div>
                <div className="p-3 bg-red-100 rounded-lg">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Assigned to Me</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {cases.filter(c => c.assigned_to === parseInt(user?.userId || "0")).length}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <User className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="search">Search Cases</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="search"
                    placeholder="Search by title, case number, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Statuses</SelectItem>
                    <SelectItem value="OPEN">Open</SelectItem>
                    <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                    <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                    <SelectItem value="RESOLVED">Resolved</SelectItem>
                    <SelectItem value="CLOSED">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {role === "SUPER_ADMIN" && (
                <div className="space-y-2">
                  <Label htmlFor="assigned_to">Assigned To</Label>
                  <Select value={assignedToFilter} onValueChange={setAssignedToFilter}>
                    <SelectTrigger id="assigned_to">
                      <SelectValue placeholder="All Users" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Users</SelectItem>
                      {usersData?.map((user: any) => (
                        <SelectItem key={user.id} value={user.id.toString()}>
                          {user.first_name} {user.last_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Cases Table */}
        <Card>
          <CardHeader>
            <CardTitle>Cases List</CardTitle>
            <CardDescription>
              {sortedCases.length} case{sortedCases.length !== 1 ? 's' : ''} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort("case_number")}
                    >
                      <div className="flex items-center gap-1">
                        Case #
                        {sortField === "case_number" && (
                          sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort("priority")}
                    >
                      <div className="flex items-center gap-1">
                        Priority
                        {sortField === "priority" && (
                          sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort("status")}
                    >
                      <div className="flex items-center gap-1">
                        Status
                        {sortField === "status" && (
                          sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Assigned To</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort("created_at")}
                    >
                      <div className="flex items-center gap-1">
                        Created
                        {sortField === "created_at" && (
                          sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedCases.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                        <FileText className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                        <p>No cases found matching your criteria</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedCases.map((caseItem) => (
                      <TableRow key={caseItem.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium">
                          <div className="flex flex-col">
                            <span className="font-semibold">{caseItem.case_number}</span>
                            <span className="text-xs text-slate-500">ID: {caseItem.id}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="max-w-xs">
                            <p className="font-medium truncate" title={caseItem.title}>
                              {caseItem.title}
                            </p>
                            <p className="text-sm text-slate-500 truncate" title={caseItem.description}>
                              {caseItem.description}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getPriorityColor(caseItem.priority)}>
                            {caseItem.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(caseItem.status)}>
                            {caseItem.status.replace(/_/g, ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {caseItem.assigned_to ? (
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-slate-500" />
                              <span className="text-sm">{getAssignedUserName(caseItem.assigned_to)}</span>
                            </div>
                          ) : (
                            <Badge variant="outline" className="text-slate-500">
                              Unassigned
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Calendar className="h-4 w-4" />
                            {formatDate(caseItem.created_at)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewCase(caseItem.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openFollowupDialog(caseItem)}
                              title="Add followup"
                            >
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                            
                            {role === "SUPER_ADMIN" && (
                              <>
                                {assigningCase === caseItem.id ? (
                                  <div className="flex items-center gap-2">
                                    <Select 
                                      value={selectedAnalyst} 
                                      onValueChange={setSelectedAnalyst}
                                    >
                                      <SelectTrigger className="w-32 h-8">
                                        <SelectValue placeholder="Select analyst" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {fraudAnalysts.map((analyst: any) => (
                                          <SelectItem key={analyst.id} value={analyst.id.toString()}>
                                            {analyst.first_name} {analyst.last_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <Button
                                      size="sm"
                                      onClick={() => handleAssignCase(caseItem.id)}
                                      disabled={assignCaseMutation.isPending || !selectedAnalyst}
                                    >
                                      {assignCaseMutation.isPending ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <CheckCircle className="h-4 w-4" />
                                      )}
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={cancelAssignment}
                                    >
                                      <X className="h-4 w-4" />
                                    </Button>
                                  </div>
                                ) : (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => startAssignment(caseItem.id)}
                                    title="Assign to analyst"
                                  >
                                    <Users className="h-4 w-4" />
                                  </Button>
                                )}
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Create Case Dialog */}
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Case</DialogTitle>
              <DialogDescription>
                Create a new fraud investigation case. You can link it to an existing alert or create a standalone case.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="alert_id">Link to Alert (Optional)</Label>
                <Select value={newCase.alert_id} onValueChange={(value) => setNewCase({...newCase, alert_id: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an alert to link" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No alert linked</SelectItem>
                    {unassignedAlerts.map((alert: any) => (
                      <SelectItem key={alert.id} value={alert.id.toString()}>
                        Alert #{alert.id} - {alert.alert_type} (Risk: {alert.risk_score})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="title">Case Title *</Label>
                <Input
                  id="title"
                  placeholder="Enter case title"
                  value={newCase.title}
                  onChange={(e) => setNewCase({...newCase, title: e.target.value})}
                />
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={newCase.priority} onValueChange={(value: any) => setNewCase({...newCase, priority: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="LOW">Low</SelectItem>
                    <SelectItem value="MEDIUM">Medium</SelectItem>
                    <SelectItem value="HIGH">High</SelectItem>
                    <SelectItem value="CRITICAL">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  placeholder="Enter case description and initial findings..."
                  value={newCase.description}
                  onChange={(e) => setNewCase({...newCase, description: e.target.value})}
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleCreateCase}
                disabled={createCaseMutation.isPending || !newCase.title || !newCase.description}
              >
                {createCaseMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Case
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Followup Dialog */}
        <Dialog open={followupDialogOpen} onOpenChange={setFollowupDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Case Followup</DialogTitle>
              <DialogDescription>
                Add notes and update the status for case: {selectedCase?.case_number}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              {role === "SUPER_ADMIN" && (
                <div className="grid gap-2">
                  <Label htmlFor="status">Update Status</Label>
                  <Select 
                    value={followupData.status} 
                    onValueChange={(value) => setFollowupData({...followupData, status: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Keep current status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                      <SelectItem value="UNDER_REVIEW">Under Review</SelectItem>
                      <SelectItem value="RESOLVED">Resolved</SelectItem>
                      <SelectItem value="CLOSED">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              <div className="grid gap-2">
                <Label htmlFor="notes">Followup Notes *</Label>
                <Textarea
                  id="notes"
                  placeholder="Enter your investigation notes, findings, or updates..."
                  value={followupData.notes}
                  onChange={(e) => setFollowupData({...followupData, notes: e.target.value})}
                  rows={6}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setFollowupDialogOpen(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleAddFollowup}
                disabled={addFollowupMutation.isPending || !followupData.notes}
              >
                {addFollowupMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Adding...
                  </>
                ) : (
                  <>
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Add Followup
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default CaseListPage;