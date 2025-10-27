import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Settings,
  TestTube,
  Database,
  Shield,
  LogOut,
  CreditCard,
  Users,
  Menu,
  X,
  ListChecks,
  ChevronRight,
  Activity,
  Bell,
  Search,
  Sun,
  Moon,
  User,
  Zap,
  Sparkles,
  Home,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { cn } from "@/lib/utils";
import path from "path";
import { AuthContext, AppRole } from "@/context/auth";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard, badge: null },
  { name: "User Management", path: "/users", icon: Users, badge: null },
  { name: "Data Providers", path: "/providers", icon: Database, badge: null },
  { name: "Rules Configuration", path: "/rules", icon: Settings, badge: null },
  { name: "Identity", path:"/applicants", icon: Users, badge: null},
  { name: "Loan Applicants", path: "/loans", icon: CreditCard, badge: null },
  { name: "Fraud List", path: "/frauds", icon: ListChecks, badge: null},
  { name: "Real-Time Testing", path: "/test", icon: TestTube, badge: null },
];

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [role, setRole] = useState<AppRole>("super_admin");
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      const metaRole = (session?.user?.user_metadata as any)?.role as AppRole | undefined;
      if (metaRole === "fraud_analyst" || metaRole === "super_admin") setRole(metaRole);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      const metaRole = (session?.user?.user_metadata as any)?.role as AppRole | undefined;
      if (metaRole === "fraud_analyst" || metaRole === "super_admin") setRole(metaRole);
      else setRole("super_admin");
    });

    return () => subscription.unsubscribe();
  }, []);

const handleLogout = () => {
  try {
    // Clear local auth data (token, user info, etc.)
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.clear();

    setUser(null); // reset local user state if used

    toast({
      title: "Signed out",
      description: "You have been signed out successfully.",
    });

    // Navigate to login page
    navigate("/auth", { replace: true });
  } catch (error) {
    toast({
      title: "Error signing out",
      description: "Something went wrong while signing out.",
      variant: "destructive",
    });
  }
};

  // determine visible navigation items based on role
  // FRAUD_ANALYST should only see Dashboard, Rules Configuration and Loan Applications
  const analystAllowed = new Set(["/", "/rules", "/loans"]);
  const visibleNavigation = navigation.filter((item) => {
    if (role === "fraud_analyst") return analystAllowed.has(item.path);
    // SUPER_ADMIN (and others) see everything
    return true;
  });

  return (
    <AuthContext.Provider value={{ role, setRole }}>
      <div className={cn("flex min-h-screen transition-colors duration-300", isDarkMode ? "bg-slate-900" : "bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50")}>
        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden transition-opacity duration-300"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Enhanced Sidebar */}
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-50 w-72 transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full",
            isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white/90 backdrop-blur-sm border-slate-200"
          )}
        >
          <div className="flex h-full flex-col">
            {/* Enhanced Sidebar Header */}
            <div className="flex h-20 items-center justify-between px-6 border-b border-slate-200/50">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl blur-sm opacity-75"></div>
                  <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-xl">
                    <Shield className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div>
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    Kifiya
                  </span>
                  <p className="text-xs text-slate-500">Fraud Detection</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden hover:bg-slate-100 transition-colors"
                onClick={() => setSidebarOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Enhanced Navigation */}
            <nav className="flex-1 px-4 py-6 space-y-2">
              {visibleNavigation.map((item, index) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setSidebarOpen(false)}
                >
                  {({ isActive }) => (
                    <div
                      className={cn(
                        "group flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 hover:scale-105",
                        isActive
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      )}
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "p-1.5 rounded-lg transition-colors",
                          isActive ? "bg-white/20" : "bg-slate-100 group-hover:bg-slate-200"
                        )}>
                          <item.icon className={cn(
                            "h-4 w-4 transition-colors",
                            isActive ? "text-white" : "text-slate-600"
                          )} />
                        </div>
                        <span>{item.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge && (
                          <Badge 
                            variant={isActive ? "secondary" : "outline"}
                            className={cn(
                              "text-xs",
                              isActive ? "bg-white/20 text-white border-white/30" : "bg-slate-100 text-slate-600"
                            )}
                          >
                            {item.badge}
                          </Badge>
                        )}
                        {isActive && <ChevronRight className="h-4 w-4 text-white" />}
                      </div>
                    </div>
                  )}
                </NavLink>
              ))}
            </nav>

            {/* Enhanced User Info & Actions */}
            <div className="border-t border-slate-200/50 p-4 space-y-4">
              {user && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                  <div className="relative">
                    <img
                      src={`https://ui-avatars.com/api/?name=${user?.email?.split("@")[0] || "User"}&background=0D8ABC&color=fff&size=40`}
                      alt="avatar"
                      className="h-10 w-10 rounded-full border-2 border-white shadow-md"
                    />
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {user.email?.split("@")[0] || "User"}
                    </p>
                    <p className="text-xs text-slate-500">Online</p>
                  </div>
                </div>
              )}
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="flex-1 gap-2 hover:bg-slate-100 transition-colors"
                >
                  {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  {isDarkMode ? "Light" : "Dark"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="flex-1 gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Main Content Area */}
        <div className="flex flex-col flex-1">
          {/* Enhanced Top Header */}
          <header className={cn(
            "sticky top-0 z-40 flex h-16 items-center justify-between border-b backdrop-blur-sm px-6 transition-colors duration-300",
            isDarkMode ? "bg-slate-800/95 border-slate-700" : "bg-white/95 border-slate-200"
          )}>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden hover:bg-slate-100 transition-colors"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Fraud Detection System
                </h1>
                <p className="text-sm text-slate-500">Real-time monitoring & analysis</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Search Bar */}
              <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 border border-slate-200">
                <Search className="h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </div>

              {/* Notifications */}
              <Button variant="ghost" size="sm" className="relative hover:bg-slate-100 transition-colors">
                <Bell className="h-5 w-5" />
                <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-red-500 text-white">
                  3
                </Badge>
              </Button>

              {/* User Profile */}
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-slate-900">
                    Welcome back, {user?.email?.split("@")[0] || "User"}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">{role.replace('_', ' ')}</p>
                </div>
                <div className="relative">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <div className="relative">
                        <img
                          src={`https://ui-avatars.com/api/?name=${user?.email?.split("@")[0] || "User"}&background=0D8ABC&color=fff&size=40`}
                          alt="avatar"
                          className="h-10 w-10 rounded-full border-2 border-white shadow-md cursor-pointer hover:scale-105 transition-transform"
                        />
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                      </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuLabel>Signed in as</DropdownMenuLabel>
                      <div className="px-2 text-sm text-slate-700 truncate px-3">{user?.email}</div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={() => navigate("/profile")}>Profile</DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => navigate("/settings")}>Settings</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onSelect={handleLogout} className="text-red-600">Sign out</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </div>
          </header>

          {/* Enhanced Main Content */}
          <main className="flex-1 p-6 bg-transparent">{children}</main>
        </div>
      </div>
    </AuthContext.Provider>
  );
};
