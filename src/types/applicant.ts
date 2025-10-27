export interface Applicant {
  id: string;
  applicantId: string; // national id or unique identifier
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  // Binary model outputs: 0 or 1
  aiScore?: 0 | 1;
  ruleScore?: 0 | 1;
  // Combined/aggregated score as percentage (0-100)
  totalCreditScore?: number; // 0-100 combined score
  isFraud?: boolean;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  businessSector?: string;
  businessType?: string;
  businessDescription?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ApplicantFormData {
  applicantId: string;
  firstName: string;
  lastName: string;
  email?: string;
  phoneNumber?: string;
  address?: string;
  notes?: string;
  businessSector?: string;
  businessType?: string;
  businessDescription?: string;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
}
