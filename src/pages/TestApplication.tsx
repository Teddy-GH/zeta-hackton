import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  Zap,
  Activity,
  Target,
  BarChart3,
  Clock,
  TrendingUp,
  TrendingDown,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Brain,
  Eye,
  EyeOff
} from "lucide-react";
import { toast } from "sonner";
import { useGetRules } from "@/api";
import { Skeleton } from "@/components/ui/skeleton";

interface TestResult {
  status: "fraud" | "approved";
  triggeredRules: string[];
  riskScore: number;
}

const TestApplication: React.FC = () => {
  // sample applicants
  const [applicants] = useState([
    { id: "app_1", applicantId: "A-1001", firstName: "Samuel", lastName: "Bekele", phoneNumber: "+251912000001" },
    { id: "app_2", applicantId: "A-1002", firstName: "Marta", lastName: "Yohannes", phoneNumber: "+251912000002" },
    { id: "app_3", applicantId: "A-1003", firstName: "Abebe", lastName: "Tesfaye", phoneNumber: "+251912000003" },
  ] as any[]);

  // fetch rules from API
  const { data: rulesData, isLoading: rulesLoading, isError: rulesError } = useGetRules();
  const rules = rulesData
    ?.filter((r) => (r as any).is_active !== false)
    .map((r) => (r as any).name || (r as any).condition_type || `rule_${(r as any).id}`) || [];

  const [selectedApplicant, setSelectedApplicant] = useState<string | null>(null);
  const [selectedRules, setSelectedRules] = useState<string[]>([]);

  const toggleRule = (rule: string) => {
    setSelectedRules((prev) =>
      prev.includes(rule) ? prev.filter((r) => r !== rule) : [...prev, rule]
    );
  };

  const handleApplicantSelect = (applicantId: string) => {
    setSelectedApplicant(applicantId === selectedApplicant ? null : applicantId);
  };

  const handleRunTest = () => {
    if (!selectedApplicant) {
      toast.error("Please select an applicant");
      return;
    }
    if (selectedRules.length === 0) {
      toast.error("Please select at least one rule");
      return;
    }

    const applicant = applicants.find(a => a.id === selectedApplicant);
    toast.success(`Running test for ${applicant.firstName} ${applicant.lastName} with ${selectedRules.length} rule(s)`);
    
    // Here you would typically call your test API
    console.log("Selected Applicant:", applicant);
    console.log("Selected Rules:", selectedRules);
  };

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-cyan-50 to-blue-50">
        <div className="space-y-6 p-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Applicants</CardTitle>
                <CardDescription>Select a test applicant</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {applicants.map((a) => (
                    <div 
                      key={a.id} 
                      className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                        selectedApplicant === a.id 
                          ? "bg-blue-50 border-blue-200 shadow-sm" 
                          : "bg-white border-slate-200 hover:bg-slate-50"
                      }`}
                      onClick={() => handleApplicantSelect(a.id)}
                    >
                      <div>
                        <div className="text-sm font-semibold">{a.firstName} {a.lastName}</div>
                        <div className="text-xs text-slate-500">{a.applicantId} • {a.phoneNumber}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedApplicant === a.id && (
                          <CheckCircle className="h-4 w-4 text-blue-600" />
                        )}
                        <div className="text-xs text-slate-400">View</div>
                      </div>
                    </div>
                  ))}
                </div>
                {selectedApplicant && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-sm font-medium text-blue-800">
                      Selected: {applicants.find(a => a.id === selectedApplicant)?.firstName} {applicants.find(a => a.id === selectedApplicant)?.lastName}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Rules</CardTitle>
                <CardDescription>Select one or more rules to apply</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {rulesLoading ? (
                    // simple skeleton placeholders
                    <div className="space-y-2">
                      <Skeleton className="h-8 w-full rounded-md" />
                      <Skeleton className="h-8 w-full rounded-md" />
                      <Skeleton className="h-8 w-full rounded-md" />
                    </div>
                  ) : rulesError ? (
                    <div className="text-sm text-red-600">Failed to load rules</div>
                  ) : (
                    rules.map((rule) => (
                      <label
                        key={rule}
                        className={`flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-all ${
                          selectedRules.includes(rule)
                            ? "bg-blue-50 border-blue-200"
                            : "bg-white border-slate-200"
                        }`}
                      >
                        <Checkbox
                          checked={selectedRules.includes(rule)}
                          onCheckedChange={() => toggleRule(rule)}
                        />
                        <div className="text-sm font-medium">{rule}</div>
                      </label>
                    ))
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-slate-600">Selected: {selectedRules.length}</div>
                  <Button variant="ghost" onClick={() => setSelectedRules([])}>Clear</Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Action Button */}
          <div className="flex justify-center">
            <Button 
              onClick={handleRunTest}
              disabled={!selectedApplicant || selectedRules.length === 0}
              className="px-8 py-6 text-lg font-semibold"
              size="lg"
            >
              <Play className="h-5 w-5 mr-2" />
              Run Test
            </Button>
          </div>

          {/* Selection Summary */}
          {(selectedApplicant || selectedRules.length > 0) && (
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Test Configuration</CardTitle>
                <CardDescription>Current selection for testing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Selected Applicant</h4>
                    {selectedApplicant ? (
                      <div className="text-sm text-slate-700">
                        {applicants.find(a => a.id === selectedApplicant)?.firstName} {applicants.find(a => a.id === selectedApplicant)?.lastName}
                      </div>
                    ) : (
                      <div className="text-sm text-slate-400">No applicant selected</div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Selected Rules ({selectedRules.length})</h4>
                    {selectedRules.length > 0 ? (
                      <div className="text-sm text-slate-700">
                        {selectedRules.join(", ")}
                      </div>
                    ) : (
                      <div className="text-sm text-slate-400">No rules selected</div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default TestApplication;