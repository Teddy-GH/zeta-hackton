import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Plus, 
  Edit, 
  Eye, 
  Trash2, 
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Settings,
  Filter,
  Search,
  Activity,
  TrendingUp,
  BarChart3,
  Lock,
  Unlock,
  Play,
  Pause,
  Database
} from "lucide-react";
import { useState, useEffect } from "react";
import { RuleFormModal } from "@/components/RuleFormModal";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetRules, useCreateRule, useUpdateRule, useDeleteRule, useToggleRule } from "@/api";

// Default empty until API loads

const RulesConfiguration = () => {
  const { data: apiRules, isLoading: rulesLoading, error: rulesError } = useGetRules();
  const [rules, setRules] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<any | null>(null);
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view">("create");
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<{ id: string; name?: string } | null>(null);
  const { toast } = useToast();
  const createRuleMutation = useCreateRule();
  const updateRuleMutation = useUpdateRule();
  const deleteRuleMutation = useDeleteRule();
  const toggleRuleMutation = useToggleRule();

  // map API rule to local UI rule shape
  useEffect(() => {
    if (!apiRules) return;

    const mapConditionToCategory = (condition: string) => {
      switch (condition) {
        case "active_loan":
          return "Loan History";
        case "duplicate_phone":
          return "Identity Verification";
        case "rapid_reapply":
          return "Behavioral Pattern";
        case "fraud_db_match":
          return "Database Verification";
        default:
          return "Other";
      }
    };

    const mapped = apiRules.map((r: any) => ({
      id: `rule_${r.id}`,
      name: r.name,
      description: r.description,
      category: mapConditionToCategory(r.condition_type),
      enabled: !!r.is_active,
      priority: "high", // default priority, can be edited in UI
      rawId: r.id,
      condition_type: r.condition_type,
    }));

    setRules(mapped);
  }, [apiRules]);

  const handleAddRule = (newRule: any) => {
    // map UI rule to API payload
    const condition_type = newRule.condition_type || newRule.category?.toLowerCase().replace(/\s+/g, "_") || "custom";
    const payload = {
      name: newRule.name,
      description: newRule.description,
      condition_type,
      is_active: newRule.enabled ?? true,
    };

    createRuleMutation.mutate(payload, {
      onSuccess: (created: any) => {
        // map created rule to UI shape
        const mapped = {
          id: `rule_${created.id}`,
          name: created.name,
          description: created.description,
          category: created.condition_type,
          enabled: !!created.is_active,
          priority: newRule.priority || "high",
          rawId: created.id,
          condition_type: created.condition_type,
        };
        setRules((prev) => [...prev, mapped]);
        toast({ title: "Rule created", description: "Rule saved to server." });
      },
      onError: () => {
        toast({ title: "Create failed", description: "Unable to create rule", variant: "destructive" });
      },
    });
  };

  const handleEditSubmit = (updatedRule: any) => {
    // find raw id
    const rawId = updatedRule.rawId ?? (typeof updatedRule.id === 'string' ? parseInt((updatedRule.id as string).replace(/^rule_/, ''), 10) : undefined);
    const condition_type = updatedRule.condition_type || updatedRule.category?.toLowerCase().replace(/\s+/g, "_") || "custom";
    const payload = {
      name: updatedRule.name,
      description: updatedRule.description,
      condition_type,
      is_active: updatedRule.enabled ?? true,
    };

    if (!rawId) {
      // fallback to local update
      setRules(rules.map((r) => (r.id === updatedRule.id ? updatedRule : r)));
      return;
    }

    updateRuleMutation.mutate({ id: rawId, data: payload }, {
      onSuccess: (res: any) => {
        setRules(rules.map((r) => (r.rawId === rawId || r.id === updatedRule.id ? { ...r, ...updatedRule, condition_type } : r)));
        toast({ title: "Rule updated", description: "Rule updated on server." });
      },
      onError: () => {
        toast({ title: "Update failed", description: "Unable to update rule", variant: "destructive" });
      },
    });
  };

  const handleDeleteRule = (ruleId: string) => {
    // find raw id
    const rawId = rules.find((r) => r.id === ruleId || r.rawId === ruleId)?.rawId;
    if (rawId) {
      deleteRuleMutation.mutate(rawId, {
        onSuccess: () => {
          setRules((prev) => prev.filter((r) => r.rawId !== rawId && r.id !== ruleId));
          toast({ title: "Rule deleted", description: "The rule has been removed from server." });
        },
        onError: () => {
          toast({ title: "Delete failed", description: "Unable to delete rule", variant: "destructive" });
        },
      });
    } else {
      setRules(rules.filter((r) => r.id !== ruleId));
      toast({ title: "Rule deleted", description: "The rule has been removed." });
    }
  };

  const handleEdit = (rule: any) => {
    setEditingRule(rule);
    setModalMode("edit");
    setIsModalOpen(true);
  };

  const handleView = (rule: any) => {
    setEditingRule(rule);
    setModalMode("view");
    setIsModalOpen(true);
  };

  const toggleRule = (ruleId: string) => {
    const r = rules.find((rule) => rule.id === ruleId || rule.rawId === ruleId);
    const rawId = r?.rawId ?? (typeof ruleId === 'string' && ruleId.startsWith('rule_') ? parseInt(ruleId.replace(/^rule_/, ''), 10) : undefined);
    if (rawId) {
      // find current rule to know new state for toast
      const current = rules.find((rr) => rr.rawId === rawId || rr.id === ruleId);
      const newState = !(current?.enabled ?? false);

      toggleRuleMutation.mutate(rawId, {
        onSuccess: (res: any) => {
          // server toggled, reflect state
          setRules((prev) => prev.map((rule) => (rule.rawId === rawId || rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule)));
          // richer toast explaining the toggle behavior
          toast({
            title: `Rule ${newState ? 'enabled' : 'disabled'}`,
            description: `🔄 Toggle Rule Active/Inactive Status — ${newState ? 'Enabled' : 'Disabled'}. Changes take effect immediately for subsequent transactions. No rule data is lost.`,
          });
        },
        onError: () => {
          toast({ title: "Toggle failed", description: "Unable to toggle rule status", variant: "destructive" });
        },
      });
    } else {
      setRules(rules.map((rule) => (rule.id === ruleId ? { ...rule, enabled: !rule.enabled } : rule)));
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "destructive";
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "critical": return AlertTriangle;
      case "high": return Shield;
      case "medium": return Clock;
      default: return Settings;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Loan History": return BarChart3;
      case "Identity Verification": return Shield;
      case "Behavioral Pattern": return Activity;
      case "Database Verification": return Database;
      default: return Settings;
    }
  };

  const totalRules = rules.length;
  const activeRules = rules.filter((r) => r.enabled).length;
  const inactiveRules = rules.filter((r) => !r.enabled).length;
  const criticalRules = rules.filter((r) => r.priority === "critical").length;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-red-50">
        <div className="space-y-8 p-6">
          {/* Page Header */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 to-red-600/10 rounded-2xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                    Rules Configuration
                  </h1>
                  <p className="text-slate-600 mt-2 text-lg">
                    Configure and manage intelligent fraud detection rules
                  </p>
                </div>
                <Button
                  onClick={() => {
                    setModalMode("create");
                    setEditingRule(null);
                    setIsModalOpen(true);
                  }}
                  className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add Rule
                </Button>
              </div>
            </div>
          </div>

          {/* Enhanced Stats Grid */}
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {rulesLoading ? (
              // show 4 skeleton stat cards
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200 shadow-sm">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton className="h-12 w-24 mt-2" />
                        <div className="flex items-center gap-2 mt-2">
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-gray-100">
                        <Skeleton className="h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <>
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Total Rules</p>
                        <p className="text-4xl font-bold text-slate-900">{totalRules}</p>
                        <div className="flex items-center gap-2">
                          <Settings className="h-4 w-4 text-blue-600" />
                          <span className="text-sm text-blue-600">Configured</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-blue-100">
                        <Settings className="h-6 w-6 text-blue-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">Active Rules</p>
                        <p className="text-4xl font-bold text-slate-900">{activeRules}</p>
                        <div className="flex items-center gap-2">
                          <Play className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600">Running</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-green-100">
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <p className="text-sm font-semibold text-yellow-600 uppercase tracking-wide">Inactive Rules</p>
                        <p className="text-4xl font-bold text-slate-900">{inactiveRules}</p>
                        <div className="flex items-center gap-2">
                          <Pause className="h-4 w-4 text-yellow-600" />
                          <span className="text-sm text-yellow-600">Paused</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-yellow-100">
                        <Pause className="h-6 w-6 text-yellow-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <p className="text-sm font-semibold text-red-600 uppercase tracking-wide">Critical Rules</p>
                        <p className="text-4xl font-bold text-slate-900">{criticalRules}</p>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-red-600">High priority</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-red-100">
                        <AlertTriangle className="h-6 w-6 text-red-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>

          {/* Enhanced Rules List */}
          <div className="grid gap-6">
            {rulesLoading ? (
              // list skeletons
              Array.from({ length: 5 }).map((_, i) => (
                <Card key={`skeleton-${i}`} className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <Skeleton className="p-2 rounded-full h-8 w-8" />
                          <div>
                            <Skeleton className="h-5 w-40" />
                            <Skeleton className="h-3 w-60 mt-2" />
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <div className="flex gap-2">
                          <Skeleton className="h-8 w-8" />
                          <Skeleton className="h-8 w-8" />
                          <Skeleton className="h-8 w-8" />
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                      <Skeleton className="h-12 w-full" />
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              rules.map((rule, index) => {
              const PriorityIcon = getPriorityIcon(rule.priority);
              const CategoryIcon = getCategoryIcon(rule.category);
              return (
                <Card
                  key={rule.id}
                  className={`shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02] ${
                    !rule.enabled ? "opacity-70" : ""
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${
                            rule.enabled ? 'bg-green-100' : 'bg-gray-100'
                          }`}>
                            <CategoryIcon className={`h-5 w-5 ${
                              rule.enabled ? 'text-green-600' : 'text-gray-600'
                            }`} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                              {rule.name}
                              <Badge variant={getPriorityColor(rule.priority)} className="flex items-center gap-1">
                                <PriorityIcon className="h-3 w-3" />
                                {rule.priority}
                              </Badge>
                            </h3>
                            <p className="text-slate-600 mt-1">{rule.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="flex items-center gap-1">
                            <CategoryIcon className="h-3 w-3" />
                            {rule.category}
                          </Badge>
                          <span className={`text-sm font-medium ${
                            rule.enabled ? "text-green-600" : "text-gray-500"
                          }`}>
                            {rule.enabled ? (
                              <span className="flex items-center gap-1">
                                <CheckCircle className="h-3 w-3" />
                                Active
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <Pause className="h-3 w-3" />
                                Inactive
                              </span>
                            )}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleView(rule)}
                            className="hover:bg-blue-50 hover:border-blue-200 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleEdit(rule)}
                            className="hover:bg-green-50 hover:border-green-200 transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => { setRuleToDelete({ id: rule.id, name: rule.name }); setIsDeleteConfirmOpen(true); }}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500">
                            {rule.enabled ? "Enabled" : "Disabled"}
                          </span>
                          <Switch 
                            checked={rule.enabled} 
                            onCheckedChange={() => toggleRule(rule.id)}
                            className="data-[state=checked]:bg-green-600"
                          />
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Priority Level</p>
                        <div className="flex items-center gap-2">
                          <PriorityIcon className={`h-4 w-4 ${
                            rule.priority === 'critical' ? 'text-red-600' :
                            rule.priority === 'high' ? 'text-orange-600' :
                            rule.priority === 'medium' ? 'text-yellow-600' : 'text-gray-600'
                          }`} />
                          <span className="text-sm font-bold text-slate-900 capitalize">{rule.priority}</span>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Category</p>
                        <div className="flex items-center gap-2">
                          <CategoryIcon className="h-4 w-4 text-slate-600" />
                          <span className="text-sm font-bold text-slate-900">{rule.category}</span>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Status</p>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            rule.enabled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                          }`}></div>
                          <span className="text-sm font-bold text-slate-900">
                            {rule.enabled ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
          </div>

          {/* Enhanced Summary Card */}
          <Card className="shadow-lg border-0 bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-900">
                <BarChart3 className="h-5 w-5" />
                Rules Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <div className="bg-white/80 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 mb-1">Total Rules</p>
                  <p className="text-3xl font-bold text-slate-900">{totalRules}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Settings className="h-4 w-4 text-blue-600" />
                    <span className="text-xs text-blue-600">Configured</span>
                  </div>
                </div>
                <div className="bg-white/80 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 mb-1">Active Rules</p>
                  <p className="text-3xl font-bold text-green-600">{activeRules}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-xs text-green-600">Running</span>
                  </div>
                </div>
                <div className="bg-white/80 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 mb-1">Inactive Rules</p>
                  <p className="text-3xl font-bold text-yellow-600">{inactiveRules}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Pause className="h-4 w-4 text-yellow-600" />
                    <span className="text-xs text-yellow-600">Paused</span>
                  </div>
                </div>
                <div className="bg-white/80 p-4 rounded-lg">
                  <p className="text-sm text-slate-600 mb-1">Critical Rules</p>
                  <p className="text-3xl font-bold text-red-600">{criticalRules}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <span className="text-xs text-red-600">High Priority</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Rule Creation Modal */}
      <RuleFormModal
        open={isModalOpen}
        onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) {
            setEditingRule(null);
            setModalMode("create");
          }
        }}
        onSubmit={modalMode === "edit" ? handleEditSubmit : handleAddRule}
        rule={editingRule || undefined}
        mode={modalMode}
      />

      {/* Delete confirmation dialog */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Confirm delete rule</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the rule "{ruleToDelete?.name ?? ruleToDelete?.id}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)}>Cancel</Button>
            <Button
              className="bg-red-600 text-white"
              onClick={() => {
                if (ruleToDelete) {
                  handleDeleteRule(ruleToDelete.id);
                }
                setIsDeleteConfirmOpen(false);
                setRuleToDelete(null);
              }}
            >
              Delete Rule
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default RulesConfiguration;
