import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  MoreHorizontal, 
  AlertTriangle,
  Shield,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  Activity,
  BarChart3,
  Zap,
  Target,
  AlertCircle
} from "lucide-react";

interface FraudRecord {
  id: string;
  name: string;
  fraudType: string;
  rule: number;
  aiScore: number;
  riskLevel: "High" | "Medium" | "Low";
  detectedDate: string;
  status: "Under Review" | "Confirmed" | "Resolved";
}

const initialData: FraudRecord[] = [
  {
    id: "FD-001",
    name: "John Doe",
    fraudType: "Loan Duplication",
    rule: 0.5,
    aiScore: 0.5,
    riskLevel: "High",
    detectedDate: "10/23/2005",
    status: "Under Review",
  },
  {
    id: "FD-002",
    name: "Jane Smith",
    fraudType: "Identity Mismatch",
    rule: 0.4,
    aiScore: 0.6,
    riskLevel: "Medium",
    detectedDate: "10/09/2005",
    status: "Confirmed",
  },
  {
    id: "FD-003",
    name: "Samuel Bekele",
    fraudType: "Document Forgery",
    rule: 0.3,
    aiScore: 0.7,
    riskLevel: "Low",
    detectedDate: "10/18/2005",
    status: "Resolved",
  },
];

export const FraudListPage: React.FC = () => {
  const [fraudList, setFraudList] = useState<FraudRecord[]>(initialData);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [riskFilter, setRiskFilter] = useState("ALL");
  const navigate = useNavigate();

  const handleAction = (record: FraudRecord, action: string) => {
    console.log(`Action '${action}' triggered for`, record);
  };

  const getRiskLevelIcon = (level: string) => {
    switch (level) {
      case "High": return AlertTriangle;
      case "Medium": return Shield;
      case "Low": return CheckCircle;
      default: return AlertCircle;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Under Review": return Clock;
      case "Confirmed": return AlertTriangle;
      case "Resolved": return CheckCircle;
      default: return Clock;
    }
  };

  const formatScore = (score: number) => {
    return (score * 100).toFixed(0) + '%';
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.7) return "text-red-600";
    if (score >= 0.5) return "text-orange-600";
    return "text-green-600";
  };

  const filteredFraudList = fraudList.filter(record => {
    const matchesSearch = 
      record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.fraudType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "ALL" || record.status === statusFilter;
    const matchesRisk = riskFilter === "ALL" || record.riskLevel === riskFilter;
    
    return matchesSearch && matchesStatus && matchesRisk;
  });

  const totalFrauds = fraudList.length;
  const underReview = fraudList.filter(f => f.status === "Under Review").length;
  const confirmed = fraudList.filter(f => f.status === "Confirmed").length;
  const resolved = fraudList.filter(f => f.status === "Resolved").length;
  const highRisk = fraudList.filter(f => f.riskLevel === "High").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-orange-50">
      <div className="space-y-8 p-6">
        {/* Page Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-orange-600/10 rounded-2xl blur-3xl"></div>
          <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                  Fraud Detection Center
                </h1>
                <p className="text-slate-600 mt-2 text-lg">
                  Real-time fraud detection and case management system
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-red-600">Live Detection</span>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-3 flex-1">
                  <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Total Cases</p>
                  <p className="text-4xl font-bold text-slate-900">{totalFrauds}</p>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-blue-600">All time</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-blue-100">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-3 flex-1">
                  <p className="text-sm font-semibold text-yellow-600 uppercase tracking-wide">Under Review</p>
                  <p className="text-4xl font-bold text-slate-900">{underReview}</p>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm text-yellow-600">Pending</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-yellow-100">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-3 flex-1">
                  <p className="text-sm font-semibold text-orange-600 uppercase tracking-wide">Confirmed</p>
                  <p className="text-4xl font-bold text-slate-900">{confirmed}</p>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-orange-600" />
                    <span className="text-sm text-orange-600">Verified</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-orange-100">
                  <AlertTriangle className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-3 flex-1">
                  <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">Resolved</p>
                  <p className="text-4xl font-bold text-slate-900">{resolved}</p>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">Closed</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-green-100">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-3 flex-1">
                  <p className="text-sm font-semibold text-red-600 uppercase tracking-wide">High Risk</p>
                  <p className="text-4xl font-bold text-slate-900">{highRisk}</p>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-sm text-red-600">Critical</span>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-red-100">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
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
                <label className="text-sm font-medium">Search Cases</label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by name, type, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Risk Level</label>
                <select
                  value={riskFilter}
                  onChange={(e) => setRiskFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all duration-200"
                >
                  <option value="ALL">All Risk Levels</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("ALL");
                    setRiskFilter("ALL");
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Fraud Cases List */}
        <div className="grid gap-6">
          {filteredFraudList.map((record, index) => {
            const RiskIcon = getRiskLevelIcon(record.riskLevel);
            const StatusIcon = getStatusIcon(record.status);
            return (
              <Card 
                key={record.id} 
                className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          record.riskLevel === "High" ? 'bg-red-100' :
                          record.riskLevel === "Medium" ? 'bg-yellow-100' : 'bg-green-100'
                        }`}>
                          <RiskIcon className={`h-5 w-5 ${
                            record.riskLevel === "High" ? 'text-red-600' :
                            record.riskLevel === "Medium" ? 'text-yellow-600' : 'text-green-600'
                          }`} />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            {record.name}
                            <Badge className="bg-slate-100 text-slate-800 border-slate-200">
                              {record.id}
                            </Badge>
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge
                              variant={
                                record.riskLevel === "High" ? "destructive" :
                                record.riskLevel === "Medium" ? "secondary" : "outline"
                              }
                              className="flex items-center gap-1"
                            >
                              <RiskIcon className="h-3 w-3" />
                              {record.riskLevel}
                            </Badge>
                            <Badge
                              className={`${
                                record.status === "Confirmed" ? "bg-orange-100 text-orange-800 border-orange-200" :
                                record.status === "Resolved" ? "bg-green-100 text-green-800 border-green-200" :
                                "bg-yellow-100 text-yellow-800 border-yellow-200"
                              }`}
                            >
                              {record.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          {record.fraudType}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {record.detectedDate}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="hover:bg-slate-50 hover:border-slate-200 transition-colors"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => navigate(`/frauds/${record.id}`)}
                            className="flex items-center gap-2"
                          >
                            <Eye className="h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleAction(record, "Resolve")}
                            className="flex items-center gap-2"
                          >
                            <CheckCircle className="h-4 w-4" />
                            Mark as Resolved
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-red-600 focus:text-red-600 flex items-center gap-2"
                            onClick={() => handleAction(record, "Delete")}
                          >
                            <XCircle className="h-4 w-4" />
                            Delete Record
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Rule Score</p>
                      <div className="flex items-center gap-2">
                        <Progress value={record.rule * 100} className="flex-1" />
                        <span className={`text-sm font-bold ${getScoreColor(record.rule)}`}>
                          {formatScore(record.rule)}
                        </span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">AI Score</p>
                      <div className="flex items-center gap-2">
                        <Progress value={record.aiScore * 100} className="flex-1" />
                        <span className={`text-sm font-bold ${getScoreColor(record.aiScore)}`}>
                          {formatScore(record.aiScore)}
                        </span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Fraud Type</p>
                      <p className="text-sm font-bold text-slate-900">{record.fraudType}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Status</p>
                      <div className="flex items-center gap-2">
                        <StatusIcon className={`h-4 w-4 ${
                          record.status === "Confirmed" ? 'text-orange-600' :
                          record.status === "Resolved" ? 'text-green-600' : 'text-yellow-600'
                        }`} />
                        <span className="text-sm font-bold text-slate-900">{record.status}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredFraudList.length === 0 && (
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Shield className="h-16 w-16 text-slate-300 mb-4" />
              <h3 className="text-lg font-semibold text-slate-600 mb-2">No fraud cases found</h3>
              <p className="text-slate-500 text-center">
                {searchTerm || statusFilter !== "ALL" || riskFilter !== "ALL"
                  ? "Try adjusting your search criteria" 
                  : "Great! No fraud cases detected at the moment"
                }
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};