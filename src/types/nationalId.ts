export interface NationalId {
  national_id?: string;
  name: string; 
  date_of_birth?: string; 
  gender?: string; 
  country_code?: string; 
  is_valid?: boolean;
  nid_details?: NationalDetail; 
}


export interface NationalDetail {
    name: string; 
  date_of_birth?: string; 
  gender?: string; 
  status?: string;
}