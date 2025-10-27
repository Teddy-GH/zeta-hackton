import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Users,
  Shield,
  UserCheck,
  Filter,
  Mail,
  Phone,
  Calendar,
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  UserPlus,
  UserMinus,
  Settings,
  BarChart3
} from "lucide-react";
import { UserFormModal } from "@/components/UserFormModal";
import { User, userRoles, userStatuses } from "@/types/user";
import { useToast } from "@/hooks/use-toast";
import { useGetUsers, useDeleteUser } from "@/api";

// Sample user data
const initialUsers: User[] = [
  {
    id: "user_1",
    email: "admin@company.com",
    firstName: "John",
    lastName: "Admin",
    role: "SUPER_ADMIN",
    status: "ACTIVE",
    phoneNumber: "+251 9XX XXX XXX",
    department: "Risk Management",
    assignedLoans: [],
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    createdBy: "system",
    lastLoginAt: "2024-01-20T10:30:00Z",
  },
  {
    id: "user_2",
    email: "analyst1@company.com",
    firstName: "Jane",
    lastName: "Smith",
    role: "FRAUD_ANALYST",
    status: "ACTIVE",
    phoneNumber: "+251 9XX XXX XXX",
    department: "Fraud Prevention",
    assignedLoans: ["loan_1", "loan_2"],
    createdAt: "2024-01-02T00:00:00Z",
    updatedAt: "2024-01-02T00:00:00Z",
    createdBy: "user_1",
    lastLoginAt: "2024-01-20T09:15:00Z",
  },
  {
    id: "user_3",
    email: "analyst2@company.com",
    firstName: "Mike",
    lastName: "Johnson",
    role: "FRAUD_ANALYST",
    status: "ACTIVE",
    phoneNumber: "+251 9XX XXX XXX",
    department: "Credit Analysis",
    assignedLoans: ["loan_3"],
    createdAt: "2024-01-03T00:00:00Z",
    updatedAt: "2024-01-03T00:00:00Z",
    createdBy: "user_1",
    lastLoginAt: "2024-01-19T16:45:00Z",
  },
  {
    id: "user_4",
    email: "analyst3@company.com",
    firstName: "Sarah",
    lastName: "Wilson",
    role: "FRAUD_ANALYST",
    status: "INACTIVE",
    phoneNumber: "+251 9XX XXX XXX",
    department: "Operations",
    assignedLoans: [],
    createdAt: "2024-01-04T00:00:00Z",
    updatedAt: "2024-01-04T00:00:00Z",
    createdBy: "user_1",
  },
];

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const { toast } = useToast();

  // API hooks
    const { data: apiUsers, isLoading, refetch } = useGetUsers();
    const deleteUserMutation = useDeleteUser();

  // Use API data if available, otherwise use local state
  const displayUsers = apiUsers || users;

  const handleAddUser = (newUser: User) => {
    setUsers([...users, newUser]);
    refetch(); // Refresh API data
  };

  const handleEditUser = (updatedUser: User) => {
    setUsers(users.map(user => user.id === updatedUser.id ? updatedUser : user));
    setEditingUser(null);
    refetch(); // Refresh API data
  };

  const handleDeleteUser = async (userId: number) => {
    try {
      await deleteUserMutation.mutateAsync(userId);
      setUsers(users.filter(user => user.id !== userId));
      refetch(); // Refresh API data
      toast({
        title: "User deleted",
        description: "The user has been deleted successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete user.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const getStatusColor = (status: string) => {
    const statusConfig = userStatuses.find(s => s.value === status);
    switch (statusConfig?.color) {
      case 'green': return 'bg-green-100 text-green-800';
      case 'red': return 'bg-red-100 text-red-800';
      case 'gray': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleIcon = (role: string) => {
    return role === 'SUPER_ADMIN' ? Shield : UserCheck;
  };

  const filteredUsers = displayUsers.filter(user => {
    const matchesSearch = 
      user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
    const matchesStatus = statusFilter === "ALL" || user.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const superAdmins = displayUsers.filter(user => user.role === 'SUPER_ADMIN').length;
  const fraudAnalysts = displayUsers.filter(user => user.role === 'FRAUD_ANALYST').length;
  const activeUsers = displayUsers.filter(user => user.status === 'ACTIVE').length;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-50">
        <div className="space-y-8 p-6">
          {/* Page Header */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/10 to-purple-600/10 rounded-2xl blur-3xl"></div>
            <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white/20 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    User Management
                  </h1>
                  <p className="text-slate-600 mt-2 text-lg">
                    Manage system users, roles, and permissions
                  </p>
                </div>
                <Button 
                  onClick={() => setIsModalOpen(true)} 
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add User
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
                    <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">Total Users</p>
                    <p className="text-4xl font-bold text-slate-900">{displayUsers.length}</p>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-blue-600" />
                      <span className="text-sm text-blue-600">Registered</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-blue-100">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-purple-600 uppercase tracking-wide">Super Admins</p>
                    <p className="text-4xl font-bold text-slate-900">{superAdmins}</p>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-purple-600" />
                      <span className="text-sm text-purple-600">Administrators</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-100">
                    <Shield className="h-6 w-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-green-600 uppercase tracking-wide">Fraud Analysts</p>
                    <p className="text-4xl font-bold text-slate-900">{fraudAnalysts}</p>
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-600">Analysts</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-green-100">
                    <UserCheck className="h-6 w-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-3 flex-1">
                    <p className="text-sm font-semibold text-emerald-600 uppercase tracking-wide">Active Users</p>
                    <p className="text-4xl font-bold text-slate-900">{activeUsers}</p>
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-emerald-600" />
                      <span className="text-sm text-emerald-600">Online</span>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-100">
                    <Activity className="h-6 w-6 text-emerald-600" />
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
                  <label className="text-sm font-medium">Search Users</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search by name, email, or department..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Role</label>
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="focus:ring-2 focus:ring-indigo-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Roles</SelectItem>
                      {userRoles.map((role) => (
                        <SelectItem key={role.value} value={role.value}>
                          {role.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Status</label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="focus:ring-2 focus:ring-indigo-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Statuses</SelectItem>
                      {userStatuses.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          {status.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchTerm("");
                      setRoleFilter("ALL");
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

          {/* Enhanced Users List */}
          <div className="grid gap-6">
            {filteredUsers.map((user, index) => {
              const RoleIcon = getRoleIcon(user.role);
              return (
                <Card 
                  key={user.id} 
                  className="shadow-lg border-0 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-full ${
                            user.status === 'ACTIVE' ? 'bg-green-100' : 'bg-gray-100'
                          }`}>
                            <RoleIcon className={`h-5 w-5 ${
                              user.status === 'ACTIVE' ? 'text-green-600' : 'text-gray-600'
                            }`} />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                              {user.first_name} {user.last_name}
                            </h3>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={getStatusColor(user.status)}>
                                {userStatuses.find(s => s.value === user.status)?.label}
                              </Badge>
                              <Badge variant="outline" className="flex items-center gap-1">
                                <RoleIcon className="h-3 w-3" />
                                {userRoles.find(r => r.value === user.role)?.label}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            {user.email}
                          </div>
                          {user.phone_number && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              {user.phone_number}
                            </div>
                          )}
                          {user.username && (
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              @{user.username}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-3">
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleEdit(user)}
                            className="hover:bg-blue-50 hover:border-blue-200 transition-colors"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => handleDeleteUser(user.id)}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            disabled={deleteUserMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-500">
                            {user.assignedLoans?.length || 0} assigned loans
                          </p>
                          <p className="text-xs text-slate-400">
                            {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'Unknown'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Assigned Loans</p>
                        <div className="flex items-center gap-2">
                          <Progress value={(user.assignedLoans?.length || 0) * 10} className="flex-1" />
                          <span className="text-sm font-bold text-slate-900">{user.assignedLoans?.length || 0}</span>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Last Login</p>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-slate-600" />
                          <span className="text-sm font-bold text-slate-900">
                            {user.lastLoginAt 
                              ? new Date(user.lastLoginAt).toLocaleDateString()
                              : 'Never'
                            }
                          </span>
                        </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg">
                        <p className="text-sm text-slate-600 mb-1">Status</p>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            user.status === 'ACTIVE' ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                          }`}></div>
                          <span className="text-sm font-bold text-slate-900 capitalize">
                            {user.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredUsers.length === 0 && (
            <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Users className="h-16 w-16 text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-600 mb-2">No users found</h3>
                <p className="text-slate-500 text-center">
                  {searchTerm || roleFilter !== "ALL" || statusFilter !== "ALL"
                    ? "Try adjusting your search criteria" 
                    : "Get started by adding your first user"
                  }
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* User Form Modal */}
      <UserFormModal
        open={isModalOpen}
        onOpenChange={handleModalClose}
        onSubmit={editingUser ? handleEditUser : handleAddUser}
        user={editingUser}
        mode={editingUser ? 'edit' : 'create'}
      />
    </Layout>
  );
};

export default UserManagement;
