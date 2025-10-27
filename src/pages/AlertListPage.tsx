import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  AlertTriangle, 
  Eye, 
  Loader2,
  Shield,
  User,
  Calendar,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Users,
  CheckCircle,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/providers/AuthProvider";
import { useGetAlerts, useAssignAlert, useGetUsers } from "@/api";

interface Alert {
  id: number;
  fraud_log_id: number;
  user_id: number;
  alert_type: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  assigned_to: number;
  created_at: string;
  updated_at: string;
  description: string;
  fraud_reason: string;
  risk_score: number;
}

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
}

const AlertListPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, role } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filteredAlerts, setFilteredAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [assignedToFilter, setAssignedToFilter] = useState<string>("");
  const [sortField, setSortField] = useState<keyof Alert>("created_at");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [assigningAlert, setAssigningAlert] = useState<number | null>(null);
  const [selectedAnalyst, setSelectedAnalyst] = useState<string>("");

  // API hooks
  const { data: alertsData, isLoading, error, refetch } = useGetAlerts({
    status: statusFilter || null,
    assigned_to: assignedToFilter ? parseInt(assignedToFilter) : null
  });

  const { data: usersData } = useGetUsers();
  const assignAlertMutation = useAssignAlert();

  // Filter users to only show fraud analysts for assignment
  const fraudAnalysts = usersData?.filter((user: User) => 
    user.role === "FRAUD_ANALYST"
  ) || [];

  useEffect(() => {
    if (alertsData) {
      setAlerts(alertsData);
      setFilteredAlerts(alertsData);
    }
  }, [alertsData]);

  useEffect(() => {
    let results = alerts;
    
    // Apply search filter
    if (searchTerm) {
      results = results.filter(alert =>
        alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.alert_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.fraud_reason.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredAlerts(results);
  }, [searchTerm, alerts]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Error loading alerts",
        description: "Failed to fetch alerts. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const handleSort = (field: keyof Alert) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleAssignAlert = async (alertId: number) => {
    if (!selectedAnalyst) {
      toast({
        title: "Selection required",
        description: "Please select an analyst to assign the alert.",
        variant: "destructive",
      });
      return;
    }

    setAssigningAlert(alertId);
    
    try {
      await assignAlertMutation.mutateAsync({
        alertId,
        analystId: parseInt(selectedAnalyst)
      }, {
        onSuccess: () => {
          toast({
            title: "Alert assigned",
            description: "Alert has been successfully assigned to the analyst.",
            variant: "default",
          });
          // Refresh alerts data
          refetch();
          // Reset assignment state
          setAssigningAlert(null);
          setSelectedAnalyst("");
        },
        onError: (error: any) => {
          const errorMessage = error.response?.data?.message || error.message || "Failed to assign alert";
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
    } finally {
      setAssigningAlert(null);
    }
  };

  const startAssignment = (alertId: number) => {
    setAssigningAlert(alertId);
    setSelectedAnalyst("");
  };

  const cancelAssignment = () => {
    setAssigningAlert(null);
    setSelectedAnalyst("");
  };

  const getAssignedUserName = (assignedTo: number) => {
    const assignedUser = usersData?.find((user: User) => user.id === assignedTo);
    return assignedUser ? `${assignedUser.first_name} ${assignedUser.last_name}` : `User ${assignedTo}`;
  };

  const sortedAlerts = [...filteredAlerts].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (typeof aValue === "string" && typeof bValue === "string") {
      return sortDirection === "asc" 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    if (typeof aValue === "number" && typeof bValue === "number") {
      return sortDirection === "asc" ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });

  const getSeverityColor = (severity: Alert["severity"]) => {
    switch (severity) {
      case "LOW": return "bg-green-100 text-green-800";
      case "MEDIUM": return "bg-yellow-100 text-yellow-800";
      case "HIGH": return "bg-orange-100 text-orange-800";
      case "CRITICAL": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: Alert["status"]) => {
    switch (status) {
      case "OPEN": return "bg-blue-100 text-blue-800";
      case "IN_PROGRESS": return "bg-purple-100 text-purple-800";
      case "RESOLVED": return "bg-green-100 text-green-800";
      case "CLOSED": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const handleViewAlert = (alertId: number) => {
    navigate(`/alerts/${alertId}`);
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshing alerts",
      description: "Fetching latest alert data...",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-slate-600">Loading alerts...</p>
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
            <h1 className="text-3xl font-bold text-slate-900">Fraud Alerts</h1>
            <p className="text-slate-600 mt-2">
              Monitor and manage fraud detection alerts in real-time
            </p>
          </div>
          <Button onClick={handleRefresh} className="mt-4 sm:mt-0">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Alerts</p>
                  <p className="text-2xl font-bold text-slate-900">{alerts.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Open Alerts</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {alerts.filter(a => a.status === "OPEN").length}
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <AlertTriangle className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Critical Severity</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {alerts.filter(a => a.severity === "CRITICAL").length}
                  </p>
                </div>
                <div className="p-3 bg-red-100 rounded-lg">
                  <Shield className="h-6 w-6 text-red-600" />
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
                    {alerts.filter(a => a.assigned_to === parseInt(user?.userId || "0")).length}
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
                <Label htmlFor="search">Search Alerts</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input
                    id="search"
                    placeholder="Search by description, type, or reason..."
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
                      {usersData?.map((user: User) => (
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

        {/* Alerts Table */}
        <Card>
          <CardHeader>
            <CardTitle>Alerts List</CardTitle>
            <CardDescription>
              {sortedAlerts.length} alert{sortedAlerts.length !== 1 ? 's' : ''} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort("id")}
                    >
                      <div className="flex items-center gap-1">
                        ID
                        {sortField === "id" && (
                          sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort("severity")}
                    >
                      <div className="flex items-center gap-1">
                        Severity
                        {sortField === "severity" && (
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
                    <TableHead>Description</TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-slate-50"
                      onClick={() => handleSort("risk_score")}
                    >
                      <div className="flex items-center gap-1">
                        Risk Score
                        {sortField === "risk_score" && (
                          sortDirection === "asc" ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />
                        )}
                      </div>
                    </TableHead>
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
                  {sortedAlerts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                        <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-slate-400" />
                        <p>No alerts found matching your criteria</p>
                      </TableCell>
                    </TableRow>
                  ) : (
                    sortedAlerts.map((alert) => (
                      <TableRow key={alert.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium">#{alert.id}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {alert.alert_type.replace(/_/g, ' ').toLowerCase()}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(alert.status)}>
                            {alert.status.replace(/_/g, ' ')}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {alert.assigned_to ? (
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-slate-500" />
                              <span className="text-sm">{getAssignedUserName(alert.assigned_to)}</span>
                            </div>
                          ) : (
                            <Badge variant="outline" className="text-slate-500">
                              Unassigned
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell className="max-w-xs truncate" title={alert.description}>
                          {alert.description}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div 
                              className={`w-16 h-2 rounded-full ${
                                alert.risk_score >= 80 ? 'bg-red-500' :
                                alert.risk_score >= 60 ? 'bg-orange-500' :
                                alert.risk_score >= 40 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                            />
                            <span className="font-medium">{alert.risk_score}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Calendar className="h-4 w-4" />
                            {formatDate(alert.created_at)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewAlert(alert.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            
                            {role === "SUPER_ADMIN" && (
                              <>
                                {assigningAlert === alert.id ? (
                                  <div className="flex items-center gap-2">
                                    <Select 
                                      value={selectedAnalyst} 
                                      onValueChange={setSelectedAnalyst}
                                    >
                                      <SelectTrigger className="w-32 h-8">
                                        <SelectValue placeholder="Select analyst" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {fraudAnalysts.map((analyst: User) => (
                                          <SelectItem key={analyst.id} value={analyst.id.toString()}>
                                            {analyst.first_name} {analyst.last_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <Button
                                      size="sm"
                                      onClick={() => handleAssignAlert(alert.id)}
                                      disabled={assignAlertMutation.isPending || !selectedAnalyst}
                                    >
                                      {assignAlertMutation.isPending ? (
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
                                    onClick={() => startAssignment(alert.id)}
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
      </div>
    </div>
  );
};

export default AlertListPage;