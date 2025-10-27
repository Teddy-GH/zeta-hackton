import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { User, UserFormData, userRoles, userStatuses } from "@/types/user";
import { useRegisterUser, useUpdateUser, useAssignUserRole } from "@/api";

const userSchema = z.object({
  username: z.string().min(1, "Username is required").max(50, "Username must be less than 50 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  first_name: z.string().min(1, "First name is required").max(50, "First name must be less than 50 characters"),
  last_name: z.string().min(1, "Last name is required").max(50, "Last name must be less than 50 characters"),
  gender: z.enum(["Male", "Female", "Other"]),
  phone_number: z.string().min(1, "Phone number is required"),
  role: z.enum(["SUPER_ADMIN", "FRAUD_ANALYST"]).optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED"]).optional(),
});

interface UserFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (user: User) => void;
  user?: User | null;
  mode: 'create' | 'edit';
}

export const UserFormModal = ({ open, onOpenChange, onSubmit, user, mode }: UserFormModalProps) => {
  const { toast } = useToast();
  const registerUserMutation = useRegisterUser();
  const updateUserMutation = useUpdateUser();
  const assignRoleMutation = useAssignUserRole();
  
  const [formData, setFormData] = useState<UserFormData>({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    gender: "Male",
    phone_number: "",
    role: "FRAUD_ANALYST",
    status: "ACTIVE",
  });

  useEffect(() => {
    if (user && mode === 'edit') {
      setFormData({
        username: user.username || "",
        email: user.email || "",
        password: "", // Don't populate password in edit mode
        first_name: user.first_name || "",
        last_name: user.last_name || "",
        gender: user.gender || "Male",
        phone_number: user.phone_number || "",
        role: user.role as any || "FRAUD_ANALYST",
        status: user.status || "ACTIVE",
      });
    } else {
      setFormData({
        username: "",
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        gender: "Male",
        phone_number: "",
        role: "FRAUD_ANALYST",
        status: "ACTIVE",
      });
    }
  }, [user, mode, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const validated = userSchema.parse(formData);
      
      if (mode === 'create') {
        // Register new user
        const newUser = await registerUserMutation.mutateAsync({
          username: validated.username,
          email: validated.email,
          password: validated.password,
          first_name: validated.first_name,
          last_name: validated.last_name,
          gender: validated.gender,
          phone_number: validated.phone_number,
        });

        // Assign role if specified
        if (validated.role && newUser.id) {
          await assignRoleMutation.mutateAsync({
            user_id: newUser.id,
            role: validated.role
          });
        }

        onSubmit(newUser);
        toast({
          title: "User created",
          description: "The user has been created successfully.",
        });
      } else if (mode === 'edit' && user?.id) {
        // Update existing user
        const updateData = {
          username: validated.username,
          email: validated.email,
          first_name: validated.first_name,
          last_name: validated.last_name,
          gender: validated.gender,
          phone_number: validated.phone_number,
        };

        // Only include password if it's provided
        if (validated.password) {
          updateData.password = validated.password;
        }

        const updatedUser = await updateUserMutation.mutateAsync({
          user_id: user.id,
          data: updateData
        });

        // Update role if changed
        if (validated.role && validated.role !== user.role) {
          await assignRoleMutation.mutateAsync({
            user_id: user.id,
            role: validated.role
          });
        }

        onSubmit({ ...user, ...updatedUser });
        toast({
          title: "User updated",
          description: "The user has been updated successfully.",
        });
      }

      // Reset form for create mode
      if (mode === 'create') {
        setFormData({
          username: "",
          email: "",
          password: "",
          first_name: "",
          last_name: "",
          gender: "Male",
          phone_number: "",
          role: "FRAUD_ANALYST",
          status: "ACTIVE",
        });
      }

      onOpenChange(false);
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: "An error occurred while processing the request.",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px]">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create New User' : 'Edit User'}</DialogTitle>
          <DialogDescription>
            {mode === 'create' 
              ? 'Add a new user to the system' 
              : 'Update the user details'
            }
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                placeholder="johndoe"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john.doe@company.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">
              Password {mode === 'edit' && '(Leave blank to keep current password)'}
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Enter password"
              required={mode === 'create'}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                value={formData.first_name}
                onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                placeholder="John"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                value={formData.last_name}
                onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                placeholder="Doe"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gender">Gender</Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => setFormData({ ...formData, gender: value as any })}
              >
                <SelectTrigger id="gender">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone_number">Phone Number</Label>
              <Input
                id="phone_number"
                value={formData.phone_number}
                onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                placeholder="+251 9XX XXX XXX"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value) => setFormData({ ...formData, role: value as any })}
              >
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {userRoles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      <div className="flex flex-col">
                        <span>{role.label}</span>
                        <span className="text-xs text-muted-foreground">{role.description}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value as any })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {userStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              disabled={registerUserMutation.isPending || updateUserMutation.isPending}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={registerUserMutation.isPending || updateUserMutation.isPending}
            >
              {mode === 'create' 
                ? (registerUserMutation.isPending ? 'Creating...' : 'Create User') 
                : (updateUserMutation.isPending ? 'Updating...' : 'Update User')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
