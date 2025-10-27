import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Loader2, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Activity,
  Brain,
  Server
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFraudPrediction, useMLHealthCheck } from "@/api";

interface FraudPrediction {
  is_fraud: boolean;
  is_anomaly: boolean;
  anomaly_score: number;
  risk_level: "Low" | "Medium" | "High" | "Critical";
  explanation: string;
  confidence: "Low" | "Medium" | "High";
}

const AIFraudDetection = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    time: "",
    amount: "",
  });
  const [vFeatures, setVFeatures] = useState<string[]>(Array(28).fill("0.0"));
  const [prediction, setPrediction] = useState<FraudPrediction | null>(null);

  // API hooks
  const healthCheck = useMLHealthCheck();
  const predictMutation = useFraudPrediction();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleVFeatureChange = (index: number, value: string) => {
    const newVFeatures = [...vFeatures];
    newVFeatures[index] = value;
    setVFeatures(newVFeatures);
  };

  const handlePredict = async () => {
    // Validate required fields
    if (!formData.time || !formData.amount) {
      toast({
        title: "Validation Error",
        description: "Time and Amount are required fields",
        variant: "destructive",
      });
      return;
    }

    // Prepare request data
    const requestData = {
      Time: parseFloat(formData.time),
      Amount: parseFloat(formData.amount),
      V: vFeatures.map(v => parseFloat(v) || 0.0)
    };

    try {
      const result = await predictMutation.mutateAsync(requestData as any);
      setPrediction(result);
      
      toast({
        title: "Prediction Complete",
        description: `Transaction classified as ${result.is_fraud ? 'FRAUD' : 'LEGITIMATE'}`,
        variant: result.is_fraud ? "destructive" : "default",
      });
    } catch (error) {
      toast({
        title: "Prediction Failed",
        description: "Failed to get prediction from ML service",
        variant: "destructive",
      });
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "Low": return "bg-green-100 text-green-800";
      case "Medium": return "bg-yellow-100 text-yellow-800";
      case "High": return "bg-orange-100 text-orange-800";
      case "Critical": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case "High": return "bg-green-100 text-green-800";
      case "Medium": return "bg-yellow-100 text-yellow-800";
      case "Low": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const fillSampleData = () => {
    setFormData({
      time: "12345",
      amount: "1000.0"
    });
    // Fill V features with sample values
    const sampleVFeatures = Array(28).fill("0").map((_, i) => 
      (Math.random() * 2 - 1).toFixed(4)
    );
    setVFeatures(sampleVFeatures);
  };

  const clearForm = () => {
    setFormData({ time: "", amount: "" });
    setVFeatures(Array(28).fill("0.0"));
    setPrediction(null);
  };

  return (
    <div className="space-y-6">
      {/* Health Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5" />
            ML Service Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {healthCheck.isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : healthCheck.data?.status === "healthy" ? (
                <CheckCircle className="h-6 w-6 text-green-500" />
              ) : (
                <AlertTriangle className="h-6 w-6 text-red-500" />
              )}
              <div>
                <p className="font-medium">
                  {healthCheck.isLoading ? "Checking..." : 
                   healthCheck.data?.status === "healthy" ? "Operational" : "Unavailable"}
                </p>
                <p className="text-sm text-slate-500">
                  {healthCheck.data?.message || "Checking ML service connectivity..."}
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => healthCheck.refetch()}
              disabled={healthCheck.isLoading}
            >
              {healthCheck.isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Refresh"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Prediction Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Fraud Detection
          </CardTitle>
          <CardDescription>
            Analyze transaction patterns using machine learning to detect potential fraud
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Transaction Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="time">Transaction Time</Label>
              <Input
                id="time"
                type="number"
                step="0.1"
                placeholder="e.g., 12345.67"
                value={formData.time}
                onChange={(e) => handleInputChange('time', e.target.value)}
              />
              <p className="text-sm text-slate-500">Time in seconds since first transaction</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="amount">Transaction Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="e.g., 1000.00"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
              />
              <p className="text-sm text-slate-500">Transaction amount in currency units</p>
            </div>
          </div>

          {/* V Features */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>V Features (PCA Components)</Label>
              <Button variant="outline" size="sm" onClick={fillSampleData}>
                Fill Sample Data
              </Button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2 max-h-60 overflow-y-auto p-2 border rounded-lg">
              {vFeatures.map((value, index) => (
                <div key={index} className="space-y-1">
                  <Label htmlFor={`v${index}`} className="text-xs">V{index + 1}</Label>
                  <Input
                    id={`v${index}`}
                    type="number"
                    step="0.0001"
                    value={value}
                    onChange={(e) => handleVFeatureChange(index, e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-500">
              28 PCA-transformed features representing transaction patterns
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              onClick={handlePredict}
              disabled={predictMutation.isPending || !formData.time || !formData.amount}
              className="flex-1"
            >
              {predictMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Activity className="mr-2 h-4 w-4" />
                  Predict Fraud
                </>
              )}
            </Button>
            <Button variant="outline" onClick={clearForm}>
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Prediction Results */}
      {prediction && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Prediction Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Fraud Status */}
              <div className="space-y-3">
                <h4 className="font-semibold">Fraud Detection</h4>
                <div className="flex items-center gap-3">
                  {prediction.is_fraud ? (
                    <AlertTriangle className="h-8 w-8 text-red-500" />
                  ) : (
                    <CheckCircle className="h-8 w-8 text-green-500" />
                  )}
                  <div>
                    <Badge className={prediction.is_fraud ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}>
                      {prediction.is_fraud ? "FRAUD DETECTED" : "LEGITIMATE"}
                    </Badge>
                    <p className="text-sm text-slate-600 mt-1">
                      {prediction.explanation}
                    </p>
                  </div>
                </div>
              </div>

              {/* Risk Assessment */}
              <div className="space-y-3">
                <h4 className="font-semibold">Risk Assessment</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Risk Level:</span>
                    <Badge className={getRiskColor(prediction.risk_level)}>
                      {prediction.risk_level}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Confidence:</span>
                    <Badge className={getConfidenceColor(prediction.confidence)}>
                      {prediction.confidence}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Anomaly Score:</span>
                    <span className="font-medium">{prediction.anomaly_score.toFixed(4)}</span>
                  </div>
                </div>
              </div>

              {/* Anomaly Detection */}
              <div className="space-y-3">
                <h4 className="font-semibold">Anomaly Detection</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Anomaly Detected:</span>
                    <Badge className={prediction.is_anomaly ? "bg-orange-100 text-orange-800" : "bg-gray-100 text-gray-800"}>
                      {prediction.is_anomaly ? "Yes" : "No"}
                    </Badge>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        prediction.anomaly_score < 0.3 ? 'bg-green-500' :
                        prediction.anomaly_score < 0.7 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(prediction.anomaly_score * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 text-center">
                    Score: {prediction.anomaly_score.toFixed(4)}
                  </p>
                </div>
              </div>
            </div>

            {/* Detailed Explanation */}
            <div className="mt-6 p-4 bg-slate-50 rounded-lg">
              <h4 className="font-semibold mb-2">AI Analysis</h4>
              <p className="text-sm text-slate-700">{prediction.explanation}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIFraudDetection;