import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, AlertTriangle, CheckCircle, TrendingUp, Users, Shield, DollarSign, Clock, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";

const stats = [
  {
    title: "Total Applications",
    value: "1,284",
    change: "+12.5%",
    changeType: "positive",
    icon: Activity,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  {
    title: "Fraud Detected",
    value: "43",
    change: "+3.2%",
    changeType: "negative",
    icon: AlertTriangle,
    color: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
  },
  {
    title: "Approved",
    value: "1,241",
    change: "+14.1%",
    changeType: "positive",
    icon: CheckCircle,
    color: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
  },
  {
    title: "Detection Rate",
    value: "3.35%",
    change: "-0.8%",
    changeType: "negative",
    icon: TrendingUp,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
  },
];

// Chart data
const fraudTrendData = [
  { month: "Jan", fraud: 12, applications: 1200 },
  { month: "Feb", fraud: 19, applications: 1350 },
  { month: "Mar", fraud: 15, applications: 1100 },
  { month: "Apr", fraud: 25, applications: 1400 },
  { month: "May", fraud: 22, applications: 1300 },
  { month: "Jun", fraud: 30, applications: 1500 },
  { month: "Jul", fraud: 28, applications: 1450 },
  { month: "Aug", fraud: 35, applications: 1600 },
  { month: "Sep", fraud: 32, applications: 1550 },
  { month: "Oct", fraud: 38, applications: 1700 },
  { month: "Nov", fraud: 42, applications: 1650 },
  { month: "Dec", fraud: 43, applications: 1800 },
];

const fraudTypesData = [
  { name: "Identity Theft", value: 35, color: "#ef4444" },
  { name: "Document Fraud", value: 28, color: "#f97316" },
  { name: "Income Fraud", value: 20, color: "#eab308" },
  { name: "Employment Fraud", value: 17, color: "#22c55e" },
];

const monthlyApplicationsData = [
  { month: "Jan", applications: 1200, approved: 1150, rejected: 50 },
  { month: "Feb", applications: 1350, approved: 1280, rejected: 70 },
  { month: "Mar", applications: 1100, approved: 1040, rejected: 60 },
  { month: "Apr", applications: 1400, approved: 1320, rejected: 80 },
  { month: "May", applications: 1300, approved: 1220, rejected: 80 },
  { month: "Jun", applications: 1500, approved: 1400, rejected: 100 },
];

const realTimeData = [
  { time: "00:00", fraud: 2, applications: 45 },
  { time: "04:00", fraud: 1, applications: 32 },
  { time: "08:00", fraud: 5, applications: 78 },
  { time: "12:00", fraud: 8, applications: 95 },
  { time: "16:00", fraud: 6, applications: 88 },
  { time: "20:00", fraud: 4, applications: 67 },
];

const recentDetections = [
  {
    id: "FD-001",
    name: "John Doe",
    description: "Active loan detected",
    priority: "HIGH",
    time: "2 mins ago",
  },
  {
    id: "FD-002",
    name: "Jane Smith",
    description: "Multiple applications (24h)",
    priority: "MEDIUM",
    time: "15 mins ago",
  },
  {
    id: "FD-003",
    name: "Mike Johnson",
    description: "Phone number mismatch",
    priority: "HIGH",
    time: "1 hour ago",
  },
  {
    id: "FD-004",
    name: "Sarah Williams",
    description: "TIN name mismatch",
    priority: "CRITICAL",
    time: "2 hours ago",
  },
];

const getPriorityVariant = (priority: string) => {
  switch (priority) {
    case "CRITICAL":
      return "destructive";
    case "HIGH":
      return "default";
    case "MEDIUM":
      return "secondary";
    default:
      return "outline";
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case "CRITICAL":
      return "bg-destructive text-destructive-foreground";
    case "HIGH":
      return "bg-warning text-warning-foreground";
    case "MEDIUM":
      return "bg-primary text-primary-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const Dashboard = () => {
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
                    Fraud Detection Dashboard
                  </h1>
                  <p className="text-slate-600 mt-2 text-lg">
                    Real-time monitoring and analytics for fraud prevention
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-green-600">Live</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.title} className={`${stat.bgColor} ${stat.borderColor} border-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                      <p className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
                        {stat.title}
                      </p>
                      <p className="text-4xl font-bold text-slate-900">{stat.value}</p>
                      <div className="flex items-center gap-2">
                        {stat.changeType === "positive" ? (
                          <ArrowUpRight className="h-4 w-4 text-green-600" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 text-red-600" />
                        )}
                        <span className={`text-sm font-medium ${
                          stat.changeType === "positive" ? "text-green-600" : "text-red-600"
                        }`}>
                          {stat.change}
                        </span>
                        <span className="text-xs text-slate-500">vs last month</span>
                      </div>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bgColor} ${stat.color}`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Charts Section */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Fraud Trend Chart */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-slate-900">Fraud Detection Trend</CardTitle>
                <p className="text-sm text-slate-600">Monthly fraud cases vs applications</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={fraudTrendData}>
                    <defs>
                      <linearGradient id="fraudGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="fraud"
                      stroke="#ef4444"
                      strokeWidth={3}
                      fill="url(#fraudGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Fraud Types Pie Chart */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-slate-900">Fraud Types Distribution</CardTitle>
                <p className="text-sm text-slate-600">Breakdown of detected fraud types</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={fraudTypesData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {fraudTypesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Applications Overview */}
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-bold text-slate-900">Applications Overview</CardTitle>
              <p className="text-sm text-slate-600">Monthly application statistics</p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyApplicationsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="applications" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="approved" fill="#22c55e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="rejected" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Real-time Activity */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Real-time Chart */}
            <Card className="lg:col-span-2 shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-slate-900">Real-time Activity</CardTitle>
                <p className="text-sm text-slate-600">Today's fraud detection activity</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={realTimeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="time" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip 
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="fraud" 
                      stroke="#ef4444" 
                      strokeWidth={3}
                      dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="applications" 
                      stroke="#3b82f6" 
                      strokeWidth={3}
                      dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Recent Detections */}
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-bold text-slate-900">Recent Alerts</CardTitle>
                <p className="text-sm text-slate-600">Latest fraud detections</p>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentDetections.map((detection) => (
                  <div
                    key={detection.id}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Badge className={`${getPriorityColor(detection.priority)} text-xs font-semibold`}>
                        {detection.priority}
                      </Badge>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{detection.name}</p>
                        <p className="text-xs text-slate-600">{detection.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-slate-500">{detection.id}</p>
                      <p className="text-xs text-slate-400">{detection.time}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
