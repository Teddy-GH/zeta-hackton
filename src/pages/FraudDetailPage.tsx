import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  Download,
  Mail,
  Phone,
  MapPin,
  Calendar,
  FileText,
  User,
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  TrendingUp,
  TrendingDown,
  Eye,
  Edit,
  Trash2,
  Share,
  Copy,
  ExternalLink,
  BarChart3,
  Target,
  Zap,
  Database,
  Lock,
  Unlock,
  Star,
  Flag,
  MessageSquare,
  History,
  Settings,
  MoreHorizontal
} from "lucide-react";

interface FraudDetail {
  id: string;
  applicantName: string;
  email: string;
  phone: string;
  address: string;
  fraudType: string;
  riskLevel: "High" | "Medium" | "Low";
  detectedDate: string;
  status: "Under Review" | "Confirmed" | "Resolved";
  description: string;
  documents: string[];
  relatedCases: string[];
  assignedAnalyst: string;
  lastUpdated: string;
}

// Mock data - replace with actual API call
const mockFraudData: FraudDetail = {
  id: "FD-001",
  applicantName: "John Doe",
  email: "john.doe@example.com",
  phone: "+251 911 234 567",
  address: "Addis Ababa, Ethiopia",
  fraudType: "Loan Duplication",
  riskLevel: "High",
  detectedDate: "10/23/2005",
  status: "Under Review",
  description: "Applicant submitted multiple loan applications using slightly varied personal information across different branches within a short timeframe. System detected matching identification documents and similar employment information.",
  documents: [
    "application_form.pdf",
    "id_document_front.jpg",
    "id_document_back.jpg",
    "bank_statement.pdf"
  ],
  relatedCases: ["FD-007", "FD-012"],
  assignedAnalyst: "Jane Smith",
  lastUpdated: "10/24/2005 14:30"
};

export const FraudDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fraudData = mockFraudData; // In real app, fetch by ID

  const getRiskLevelIcon = (level: string) => {
    switch (level) {
      case "High":
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case "Medium":
        return <Shield className="h-4 w-4 text-yellow-500" />;
      case "Low":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return null;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Under Review":
        return <Shield className="h-4 w-4 text-yellow-500" />;
      case "Confirmed":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case "Resolved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return null;
    }
  };

  const handleDownloadDocument = (docName: string) => {
    console.log(`Downloading ${docName}`);
    // Implement download logic
  };

  const handleStatusUpdate = (newStatus: string) => {
    console.log(`Updating status to ${newStatus}`);
    // Implement status update logic
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-red-50 to-orange-50">
      <div className="space-y-8 p-6">
        {/* Enhanced Header */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/10 to-orange-600/10 rounded-2xl blur-3xl"></div>
          <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => navigate("/frauds")}
                  className="h-12 w-12 hover:bg-slate-100 transition-colors"
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                      Case {fraudData.id}
                    </h1>
                    <Badge className="bg-red-100 text-red-800 border-red-200">
                      {fraudData.status}
                    </Badge>
                  </div>
                  <p className="text-slate-600 text-lg">
                    Fraud application details and management
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" className="gap-2 hover:bg-slate-100 transition-colors">
                  <Share className="h-4 w-4" />
                  Share
                </Button>
                <Button variant="outline" className="gap-2 hover:bg-slate-100 transition-colors">
                  <Download className="h-4 w-4" />
                  Export Report
                </Button>
                <Button className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 gap-2">
                  <Edit className="h-4 w-4" />
                  Update Case
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Main Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Enhanced Applicant Information */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <User className="h-6 w-6 text-blue-600" />
                  </div>
                  Applicant Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Full Name
                    </label>
                    <p className="text-lg font-bold text-slate-900">{fraudData.applicantName}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Email Address
                    </label>
                    <div className="flex items-center gap-3">
                      <Mail className="h-5 w-5 text-slate-400" />
                      <p className="text-lg font-medium text-slate-900">{fraudData.email}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Phone Number
                    </label>
                    <div className="flex items-center gap-3">
                      <Phone className="h-5 w-5 text-slate-400" />
                      <p className="text-lg font-medium text-slate-900">{fraudData.phone}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Address
                    </label>
                    <div className="flex items-center gap-3">
                      <MapPin className="h-5 w-5 text-slate-400" />
                      <p className="text-lg font-medium text-slate-900">{fraudData.address}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Case Details */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <FileText className="h-6 w-6 text-green-600" />
                  </div>
                  Case Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Fraud Type
                    </label>
                    <Badge className="bg-red-100 text-red-800 border-red-200 text-sm px-3 py-1">
                      {fraudData.fraudType}
                    </Badge>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Risk Level
                    </label>
                    <div className="flex items-center gap-3">
                      {getRiskLevelIcon(fraudData.riskLevel)}
                      <Badge
                        variant={
                          fraudData.riskLevel === "High"
                            ? "destructive"
                            : fraudData.riskLevel === "Medium"
                            ? "secondary"
                            : "outline"
                        }
                        className="text-sm px-3 py-1"
                      >
                        {fraudData.riskLevel}
                      </Badge>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Detected Date
                    </label>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-5 w-5 text-slate-400" />
                      <p className="text-lg font-medium text-slate-900">{fraudData.detectedDate}</p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-xl">
                    <label className="text-sm font-semibold text-slate-600 mb-2 block">
                      Status
                    </label>
                    <div className="flex items-center gap-3">
                      {getStatusIcon(fraudData.status)}
                      <Badge
                        className={`text-sm px-3 py-1 ${
                          fraudData.status === "Confirmed"
                            ? "bg-orange-100 text-orange-800 border-orange-200"
                            : fraudData.status === "Resolved"
                            ? "bg-green-100 text-green-800 border-green-200"
                            : "bg-yellow-100 text-yellow-800 border-yellow-200"
                        }`}
                      >
                        {fraudData.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                <Separator className="my-6" />

                <div className="bg-slate-50 p-6 rounded-xl">
                  <label className="text-sm font-semibold text-slate-600 mb-3 block">
                    Case Description
                  </label>
                  <p className="text-slate-900 leading-relaxed">
                    {fraudData.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Documents */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  Documents
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {fraudData.documents.map((doc, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-white rounded-lg">
                          <FileText className="h-5 w-5 text-slate-600" />
                        </div>
                        <div>
                          <span className="text-sm font-semibold text-slate-900">{doc}</span>
                          <p className="text-xs text-slate-500">PDF Document</p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownloadDocument(doc)}
                        className="hover:bg-blue-50 hover:border-blue-200 transition-colors"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Right Column - Sidebar */}
          <div className="space-y-8">
            {/* Enhanced Case Actions */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Settings className="h-6 w-6 text-orange-600" />
                  </div>
                  Case Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  variant="outline"
                  className="w-full justify-start hover:bg-orange-50 hover:border-orange-200 transition-colors"
                  onClick={() => handleStatusUpdate("Confirmed")}
                >
                  <AlertTriangle className="h-4 w-4 mr-3" />
                  Mark as Confirmed
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start hover:bg-green-50 hover:border-green-200 transition-colors"
                  onClick={() => handleStatusUpdate("Resolved")}
                >
                  <CheckCircle className="h-4 w-4 mr-3" />
                  Mark as Resolved
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                  onClick={() => console.log("Delete case")}
                >
                  <Trash2 className="h-4 w-4 mr-3" />
                  Delete Case
                </Button>
              </CardContent>
            </Card>

            {/* Enhanced Case Information */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Database className="h-6 w-6 text-blue-600" />
                  </div>
                  Case Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-slate-50 p-4 rounded-xl">
                  <label className="text-sm font-semibold text-slate-600 mb-2 block">
                    Assigned Analyst
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-sm font-bold">
                        {fraudData.assignedAnalyst.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <p className="text-lg font-medium text-slate-900">{fraudData.assignedAnalyst}</p>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 rounded-xl">
                  <label className="text-sm font-semibold text-slate-600 mb-2 block">
                    Last Updated
                  </label>
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-slate-400" />
                    <p className="text-lg font-medium text-slate-900">{fraudData.lastUpdated}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Related Cases */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-3 text-xl font-bold text-slate-900">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Target className="h-6 w-6 text-green-600" />
                  </div>
                  Related Cases
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {fraudData.relatedCases.map((caseId, index) => (
                    <Button
                      key={index}
                      variant="ghost"
                      className="w-full justify-start text-sm hover:bg-slate-100 transition-colors p-3 rounded-lg"
                      onClick={() => navigate(`/frauds/${caseId}`)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="font-medium">{caseId}</span>
                        <ExternalLink className="h-3 w-3 ml-auto text-slate-400" />
                      </div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FraudDetailPage;