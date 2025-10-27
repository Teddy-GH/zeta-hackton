export interface LoanApplication {
  id: number;
  user_id: number;
  national_id: string;
  application_amount: number;
  loan_purpose: string;
  employment_status: string;
  monthly_income: number;
  application_date: string;
  status: 'pending' | 'approved' | 'rejected' | 'disbursed' | 'completed' | 'defaulted';
  ip_address?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Loan {
  id: number;
  user_id: number;
  application_id: number;
  loan_amount: number;
  interest_rate: number;
  term_months: number;
  status: 'active' | 'closed' | 'defaulted';
  disbursement_date?: string;
  due_date?: string;
  created_at: string;
  updated_at?: string;
}

export interface LoanAssignment {
  loanId: string;
  assignedTo: string;
  assignedBy: string;
  assignedAt: string;
  status: 'PENDING_REVIEW' | 'IN_PROGRESS' | 'COMPLETED';
  notes?: string;
}

export const loanPurposes = [
  { value: 'Business expansion', label: 'Business Expansion' },
  { value: 'Personal use', label: 'Personal Use' },
  { value: 'Education', label: 'Education' },
  { value: 'Home purchase', label: 'Home Purchase' },
  { value: 'Vehicle purchase', label: 'Vehicle Purchase' },
  { value: 'Debt consolidation', label: 'Debt Consolidation' },
  { value: 'Emergency', label: 'Emergency' },
];

export const employmentStatuses = [
  { value: 'employed', label: 'Employed' },
  { value: 'self_employed', label: 'Self Employed' },
  { value: 'unemployed', label: 'Unemployed' },
  { value: 'student', label: 'Student' },
  { value: 'retired', label: 'Retired' },
];

export const applicationStatuses = [
  { value: 'pending', label: 'Pending', color: 'yellow' },
  { value: 'approved', label: 'Approved', color: 'green' },
  { value: 'rejected', label: 'Rejected', color: 'red' },
  { value: 'disbursed', label: 'Disbursed', color: 'blue' },
  { value: 'completed', label: 'Completed', color: 'gray' },
  { value: 'defaulted', label: 'Defaulted', color: 'red' },
];

export const loanStatuses = [
  { value: 'active', label: 'Active', color: 'green' },
  { value: 'closed', label: 'Closed', color: 'gray' },
  { value: 'defaulted', label: 'Defaulted', color: 'red' },
];
