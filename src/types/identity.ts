export interface Identity {
   id?: number;
  user_id?: number;
  name?: string;
  national_id?: string;
  date_of_birth?: string;
  gender?: "M" | "F" | string;
  place_of_birth?: string;
  father_name?: string;
  mother_name?: string;
  nid_issue_date?: string;
  nid_expiry_date?: string;
  nid_status?: "active" | "inactive" | string;
  is_verified?: boolean;
  verification_date?: string;
  risk_score?: number;
  country_code?: string;
}