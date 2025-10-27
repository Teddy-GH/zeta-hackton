export interface Transaction {
    user_id?: number;
    is_fraud?:false;
    amount?: number;
    reason?: string;
    ip_address?:string;
    risk_score?: number;


}