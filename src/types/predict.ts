export interface Prediction {
    is_fraud: boolean;
    is_anomaly: boolean;
    risk_level: string;
    explanation?: string;
    confidence?:string;
}