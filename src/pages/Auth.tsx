import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Loader2, 
  Eye, 
  EyeOff, 
  Mail, 
  Lock, 
  User, 
  Sparkles,
  Zap,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Fingerprint,
  Key,
  Database,
  Activity,
  Phone,
  User as UserIcon
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useLoginUser, useRegisterUser, useGetUsers } from "@/api";
import { useAuth } from "@/providers/AuthProvider";

// Updated schema - only username and password for login
const signInSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

const signUpSchema = z.object({
  username: z.string().min(1, "Username is required"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  gender: z.enum(["MALE", "FEMALE"]),
  phone_number: z.string().min(1, "Phone number is required"),
});

const Auth = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user, setUser, setRole: setAuthRole } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    username: "",
    password: "",
    first_name: "",
    last_name: "",
    gender: "MALE" as "MALE" | "FEMALE",
    phone_number: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("signin");

  // API hooks
  const loginMutation = useLoginUser();
  const registerMutation = useRegisterUser();
  const { data: users, isLoading: usersLoading } = useGetUsers();

 // In your Auth component, update the existing useEffect
// useEffect(() => {
//   // Check if user is already logged in
//   if (user && user.token ) {
//     console.log("User already authenticated, redirecting to /");
//     navigate("/", { replace: true });
//   }
// }, [user, navigate]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const validated = signUpSchema.parse(formData);
      
      const payload: {
        username: string;
        email: string;
        password: string;
        first_name: string;
        last_name: string;
        gender: string;
        phone_number: string;
      } = {
        username: validated.username,
        email: validated.email,
        password: validated.password,
        first_name: validated.first_name,
        last_name: validated.last_name,
        gender: validated.gender as string,
        phone_number: validated.phone_number,
      };

      await registerMutation.mutateAsync(payload, {
        onSuccess: (data) => {
          toast({
            title: "Success!",
            description: "Account created successfully. You can now sign in.",
          });
          setActiveTab("signin");
          // Clear form
          setFormData({
            email: "",
            username: "",
            password: "",
            first_name: "",
            last_name: "",
            gender: "MALE",
            phone_number: "",
          });
        },
        onError: (error: any) => {
          const errorMessage = error.response?.data?.message || error.message || "Sign up failed";
          if (errorMessage.includes("already registered") || errorMessage.includes("already exists")) {
            toast({
              title: "Account exists",
              description: "This email or username is already registered. Please sign in instead.",
              variant: "destructive",
            });
          } else {
            toast({
              title: "Sign up failed",
              description: errorMessage,
              variant: "destructive",
            });
          }
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      }
    }
  };

 // Update the handleSignIn function in your Auth component
// In your Auth component
const handleSignIn = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const validated = signInSchema.parse({
      username: formData.username,
      password: formData.password
    });

    await loginMutation.mutateAsync(validated as any, {
      onSuccess: (data) => {
        if (data.access_token) {
          // Extract role with proper fallback logic
          const extractedRole = extractRoleFromAuthData(data);
          
          // Create user object
          const userData = {
            userId: data.id?.toString() || data.user_id?.toString(),
            token: data.access_token,
            role: extractedRole,
          };
          
          console.log("Login successful, setting user:", userData);
          
          // Set user and role in auth context
          setUser(userData);
          setAuthRole(extractedRole);

          toast({
            title: "Welcome back!",
            description: "You have successfully signed in.",
          });
          
          // Navigate after a brief delay to ensure state is updated
          setTimeout(() => {
            console.log("Navigating to /");
            navigate("/", { replace: true });
          }, 100);
        } else {
          console.error("No access token in response:", data);
          toast({
            title: "Sign in failed",
            description: "Invalid response from server",
            variant: "destructive",
          });
        }
      },
      onError: (error: any) => {
        console.error("Login error:", error);
        const errorMessage = error.response?.data?.message || error.message || "Sign in failed";
        toast({
          title: "Sign in failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      toast({
        title: "Validation Error",
        description: error.errors[0].message,
        variant: "destructive",
      });
    }
  }
};

// Helper function to extract role from auth data
const extractRoleFromAuthData = (data: any): string => {
  // Priority 1: Direct role property
  if (data.role) {
    return data.role;
  }
  
  // Priority 2: Roles array (first element)
  if (data.roles && Array.isArray(data.roles) && data.roles.length > 0) {
    return data.roles[0];
  }
  
  // Priority 3: Extract from JWT token if available
  if (data.access_token) {
    try {
      const decodedToken = decodeJWT(data.access_token);
      return extractRoleFromToken(decodedToken);
    } catch (error) {
      console.warn("Failed to decode token for role extraction:", error);
    }
  }
  
  // Priority 4: User info object
  if (data.user?.role) {
    return data.user.role;
  }
  
  if (data.user?.roles && Array.isArray(data.user.roles) && data.user.roles.length > 0) {
    return data.user.roles[0];
  }
  
  // Fallback: Default role
  console.warn("No role found in auth data, using default");
  return "FRAUD_ANALYST";
};

// JWT decoding helper (client-side only, doesn't verify signature)
const decodeJWT = (token: string): any => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    throw new Error("Invalid JWT token");
  }
};

// Extract role from decoded JWT token
const extractRoleFromToken = (decodedToken: any): string => {
  // Common JWT role claim names
  const roleClaims = ['role', 'roles', 'authority', 'authorities', 'scope'];
  
  for (const claim of roleClaims) {
    if (decodedToken[claim]) {
      if (Array.isArray(decodedToken[claim])) {
        return decodedToken[claim][0]; // Return first role if array
      }
      return decodedToken[claim]; // Return direct role value
    }
  }
  
  throw new Error("No role found in JWT token");
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="hidden lg:flex flex-col items-center justify-center space-y-8 text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl blur-2xl opacity-75 animate-pulse"></div>
            <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 p-8 rounded-3xl shadow-2xl">
              <Shield className="h-16 w-16 text-white mx-auto" />
            </div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Kifiya Fraud Detection
            </h1>
            <p className="text-xl text-slate-600 max-w-md">
              Advanced AI-powered fraud detection system for secure financial transactions
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 w-full max-w-md">
            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <span className="font-semibold text-slate-900">Real-time</span>
              </div>
              <p className="text-sm text-slate-600">Instant fraud detection</p>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Activity className="h-5 w-5 text-blue-600" />
                </div>
                <span className="font-semibold text-slate-900">AI-Powered</span>
              </div>
              <p className="text-sm text-slate-600">Machine learning algorithms</p>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Shield className="h-5 w-5 text-purple-600" />
                </div>
                <span className="font-semibold text-slate-900">Secure</span>
              </div>
              <p className="text-sm text-slate-600">Enterprise-grade security</p>
            </div>
            
            <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-white/20 shadow-lg">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Zap className="h-5 w-5 text-orange-600" />
                </div>
                <span className="font-semibold text-slate-900">Users</span>
              </div>
              <p className="text-sm text-slate-600">
                {usersLoading ? "Loading..." : `${users?.length || 0} registered`}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Form */}
        <div className="w-full mx-auto">
          <Card className="shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center pb-8">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur-lg opacity-75"></div>
                  <div className="relative bg-gradient-to-r from-blue-600 to-indigo-600 p-4 rounded-2xl">
                    <Shield className="h-8 w-8 text-white" />
                  </div>
                </div>
              </div>
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-slate-600 text-lg">
                Sign in to your fraud detection dashboard
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-slate-100 p-1 rounded-xl">
                  <TabsTrigger 
                    value="signin" 
                    className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all duration-200"
                  >
                    Sign In
                  </TabsTrigger>
                  <TabsTrigger 
                    value="signup"
                    className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all duration-200"
                  >
                    Sign Up
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="signin" className="space-y-6 mt-6">
                  <form onSubmit={handleSignIn} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="signin-username" className="text-sm font-semibold text-slate-700">Username</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <Input
                          id="signin-username"
                          type="text"
                          placeholder="Enter your username"
                          value={formData.username}
                          onChange={(e) => handleInputChange('username', e.target.value)}
                          className="pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="signin-password" className="text-sm font-semibold text-slate-700">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <Input
                          id="signin-password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter your password"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className="pl-10 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105" 
                      disabled={loginMutation.isPending}
                    >
                      {loginMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Signing in...
                        </>
                      ) : (
                        <>
                          Sign In
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
                
                <TabsContent value="signup" className="space-y-6 mt-6">
                  <form onSubmit={handleSignUp} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="first_name" className="text-sm font-semibold text-slate-700">First Name</Label>
                        <div className="relative">
                          <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                          <Input
                            id="first_name"
                            type="text"
                            placeholder="John"
                            value={formData.first_name}
                            onChange={(e) => handleInputChange('first_name', e.target.value)}
                            className="pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            required
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="last_name" className="text-sm font-semibold text-slate-700">Last Name</Label>
                        <div className="relative">
                          <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                          <Input
                            id="last_name"
                            type="text"
                            placeholder="Doe"
                            value={formData.last_name}
                            onChange={(e) => handleInputChange('last_name', e.target.value)}
                            className="pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="username" className="text-sm font-semibold text-slate-700">Username</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <Input
                          id="username"
                          type="text"
                          placeholder="johndoe"
                          value={formData.username}
                          onChange={(e) => handleInputChange('username', e.target.value)}
                          className="pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="signup-email" className="text-sm font-semibold text-slate-700">Email Address</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="name@company.com"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone_number" className="text-sm font-semibold text-slate-700">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <Input
                          id="phone_number"
                          type="tel"
                          placeholder="+1234567890"
                          value={formData.phone_number}
                          onChange={(e) => handleInputChange('phone_number', e.target.value)}
                          className="pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="signup-password" className="text-sm font-semibold text-slate-700">Password</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                        <Input
                          id="signup-password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Minimum 6 characters"
                          value={formData.password}
                          onChange={(e) => handleInputChange('password', e.target.value)}
                          className="pl-10 pr-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="gender" className="text-sm font-semibold text-slate-700">Gender</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-slate-400 z-10" />
                        <Select value={formData.gender} onValueChange={(v: "MALE" | "FEMALE") => handleInputChange('gender', v)}>
                          <SelectTrigger id="gender" className="pl-10 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="MALE">Male</SelectItem>
                            <SelectItem value="FEMALE">Female</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <Button 
                      type="submit" 
                      className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105" 
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating account...
                        </>
                      ) : (
                        <>
                          Create Account
                          <Sparkles className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Auth;