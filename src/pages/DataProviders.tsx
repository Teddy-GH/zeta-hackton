import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Database, 
  RefreshCw, 
  CheckCircle, 
  AlertCircle,
  Server,
  Globe,
  Shield,
  Activity,
  TrendingUp,
  Clock,
  Wifi,
  WifiOff,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  BarChart3
} from "lucide-react";
import { ProviderFormModal } from "@/components/ProviderFormModal";

const providers = [
  {
    id: "provider_1",
    name: "Credit Bureau API",
    description: "National credit history and loan records",
    status: "connected",
    lastSync: "2 minutes ago",
    records: "1.2M",
  },
  {
    id: "provider_2",
    name: "National ID Database",
    description: "Government identity verification service",
    status: "connected",
    lastSync: "5 minutes ago",
    records: "3.5M",
  },
  {
    id: "provider_3",
    name: "TIN Registry",
    description: "Tax identification number validation",
    status: "connected",
    lastSync: "1 hour ago",
    records: "2.8M",
  },
  {
    id: "provider_4",
    name: "Fraud Watchlist DB",
    description: "Known fraudulent users database",
    status: "connected",
    lastSync: "10 minutes ago",
    records: "45K",
  },
  {
    id: "provider_5",
    name: "Mobile Operator API",
    description: "Phone number verification service",
    status: "disconnected",
    lastSync: "Never",
    records: "0",
  },
];

const DataProviders = () => {
  const [providersList, setProvidersList] = useState(providers);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddProvider = (newProvider: any) => {
    setProvidersList([...providersList, newProvider]);
  };

  const handleSync = (providerId: string) => {
    // Simulate sync operation
    console.log(`Syncing provider ${providerId}`);
  };

  const totalProviders = providersList.length;
  const connectedProviders = providersList.filter((p) => p.status === "connected").length;
  const disconnectedProviders = providersList.filter((p) => p.status === "disconnected").length;
  const totalRecords = "7.5M+";

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50">
        <div className="space-y-8 p-6">
          {/* Page Header */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-600/10 to-indigo-600/10 rounded-2xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    Data Providers
                  </h1>
                  <p className="text-slate-600 mt-2 text-lg">
                    Manage external data sources and fraud detection models
                  </p>
                </div>
                <Button 
                  onClick={() => setIsModalOpen(true)}
                  className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <Database className="h-5 w-5 mr-2" />
                  Add Provider
                </Button>
              </div>
            </div>
          </div>

          {/* Enhanced Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Total Providers</p>
                    <p className="text-4xl font-bold text-slate-900">{totalProviders}</p>
                    <div className="flex items-center gap-2">
                      <Server className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-600">Data sources</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-100">
                    <Database className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">Connected</p>
                    <p className="text-4xl font-bold text-slate-900">{connectedProviders}</p>
                    <div className="flex items-center gap-2">
                      <Wifi className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600">Active connections</span>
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
                    <p className="text-sm font-semibold text-red-600 uppercase tracking-wide">Disconnected</p>
                    <p className="text-4xl font-bold text-slate-900">{disconnectedProviders}</p>
                    <div className="flex items-center gap-2">
                      <WifiOff className="h-4 w-4 text-red-600" />
                      <span className="text-sm text-red-600">Offline</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-red-100">
                    <AlertCircle className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-purple-600 uppercase tracking-wide">Total Records</p>
                    <p className="text-4xl font-bold text-slate-900">{totalRecords}</p>
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-purple-600" />
                      <span className="text-sm text-purple-600">Data points</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-100">
                    <BarChart3 className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Providers List */}
          <div className="grid gap-6">
            {providersList.map((provider, index) => (
              <Card 
                key={provider.id} 
                className={`shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02] ${
                  provider.status === "connected" ? 'ring-2 ring-green-200' : 'ring-2 ring-red-200'
                }`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${
                          provider.status === "connected" ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {provider.status === "connected" ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                            <Database className="h-5 w-5" />
                            {provider.name}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge
                              className={`${
                                provider.status === "connected" 
                                  ? 'bg-green-100 text-green-800 border-green-200' 
                                  : 'bg-red-100 text-red-800 border-red-200'
                              }`}
                            >
                              {provider.status === "connected" ? (
                                <CheckCircle className="mr-1 h-3 w-3" />
                              ) : (
                                <AlertCircle className="mr-1 h-3 w-3" />
                              )}
                              {provider.status}
                            </Badge>
                            <Badge variant="outline" className="flex items-center gap-1">
                              <Globe className="h-3 w-3" />
                              API
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <p className="text-slate-600">{provider.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleSync(provider.id)}
                        className={`${
                          provider.status === "connected" 
                            ? 'hover:bg-green-50 hover:border-green-200' 
                            : 'hover:bg-red-50 hover:border-red-200'
                        } transition-colors`}
                      >
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Sync
                      </Button>
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Last sync: {provider.lastSync}</p>
                        <p className="text-xs text-slate-400">{provider.records} records</p>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Status</p>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          provider.status === "connected" ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                        }`}></div>
                        <span className="text-sm font-medium text-slate-900 capitalize">
                          {provider.status}
                        </span>
                      </div>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Last Sync</p>
                      <p className="text-sm font-bold text-slate-900">{provider.lastSync}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg">
                      <p className="text-sm text-slate-600 mb-1">Records</p>
                      <p className="text-sm font-bold text-slate-900">{provider.records}</p>
                    </div>
                  </div>
                  {provider.status === "connected" && (
                    <div className="mt-4 p-3 bg-green-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-green-600" />
                        <span className="text-sm text-green-800 font-medium">Provider is active and syncing data</span>
                      </div>
                    </div>
                  )}
                  {provider.status === "disconnected" && (
                    <div className="mt-4 p-3 bg-red-50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        <span className="text-sm text-red-800 font-medium">Provider is offline - check connection</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Provider Creation Modal */}
      <ProviderFormModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSubmit={handleAddProvider}
      />
    </Layout>
  );
};

export default DataProviders;
