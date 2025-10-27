// user.ts
export interface User {
  id?: number;
  username?: string;
  email?: string;
  password?: string;
  first_name?: string;
  last_name?: string;
  gender?: "Male" | "Female" | "Other";
  phone_number: string;
  access_token?: string;
  token_type?: string;
  role?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  created_at?: string;
  updated_at?: string;
}

export const testUser: User = {
  username: "testUser",
  email: "test@gmail.com",
  password: "123456",
  first_name: "Test",
  last_name: "User",
  gender: "Male",
  phone_number: "097856231",
};


export interface UserFormData {
  username: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  gender: "Male" | "Female" | "Other";
  phone_number: string;
  role?: 'SUPER_ADMIN' | 'FRAUD_ANALYST';
  status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
}

export interface LoanAssignment {
  loanId: string;
  assignedTo: string; // User ID
  assignedBy: string; // Super Admin ID
  assignedAt: string;
  status: 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
  notes?: string;
}

export const userRoles = [
  { value: 'SUPER_ADMIN', label: 'Super Admin', description: 'Full access and can assign loans to fraud analysts' },
  { value: 'FRAUD_ANALYST', label: 'Fraud Analyst', description: 'Review assigned loans and approve/reject' },
];

export const userStatuses = [
  { value: 'ACTIVE', label: 'Active', color: 'green' },
  { value: 'INACTIVE', label: 'Inactive', color: 'gray' },
  { value: 'SUSPENDED', label: 'Suspended', color: 'red' },
];

export const departments = [
  'Risk Management',
  'Fraud Prevention',
  'Credit Analysis',
  'Operations',
  'IT Security',
];
