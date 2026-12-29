export type AppTab = "overview" | "water" | "prawn" | "blueprint";

export type WaterStatus = "Good" | "Caution" | "Poor";
export type RiskLevel = "Low" | "Moderate" | "High";

export interface WaterColorMetrics {
  avgR: number;
  avgG: number;
  avgB: number;
  hex: string;
  hueDeg: number;
  saturationPct: number;
  brightnessPct: number;
  greenRedRatio: number;
}

export interface WaterAnalysisResult {
  status: WaterStatus;
  waterClass: string;
  dominantTone: string;
  confidence: number;
  estimatedDoRisk: RiskLevel;
  estimatedAmmoniaRisk: RiskLevel;
  turbidityLevel: "Optimal" | "Low" | "High";
  observations: string[];
  feedAdjustmentPct: number;
  immediateAction: string;
  exchangeRecommendation: string;
  tanglishTip: string;
  pondId: string;
  analyzedAt: string;
  colorMetrics?: WaterColorMetrics | null;
  imageLabel?: string;
}

export type PrawnClass =
  | "Healthy Prawn"
  | "White Spot Disease (WSSV)"
  | "Black Gill Disease"
  | "Other Stress / Inconclusive";

export type SeverityLevel = "None" | "Mild" | "Moderate" | "Severe";

export interface PrawnSizeEstimate {
  lengthCm: number | null;
  approxWeightG: number | null;
  harvestReady: "Ready (~25g+)" | "Growing (12–24g)" | "Juvenile (<12g)" | "Scale Needed";
  basis: string;
}

export interface PrawnAnalysisResult {
  classification: PrawnClass;
  severity: SeverityLevel;
  confidence: number;
  probabilities: {
    healthy: number;
    wssv: number;
    blackGill: number;
  };
  symptomsDetected: string[];
  quarantineUrgent: boolean;
  recommendedAction: string;
  tanglishTip: string;
  sizeEstimate: PrawnSizeEstimate;
  pondId: string;
  analyzedAt: string;
  imageLabel?: string;
}

export interface SmartAdvisoryOutput {
  alertLevel: "Normal" | "Warning" | "Critical";
  headline: string;
  tanglishSummary: string;
  feedPlan: {
    label: string;
    adjustmentPct: number;
    detail: string;
  };
  waterPlan: {
    exchangePct: string;
    aeration: string;
    detail: string;
  };
  biosecuritySteps: string[];
  rationale: string[];
}

export interface InspectionLogEntry {
  id: string;
  type: "water" | "prawn";
  pondId: string;
  label: string;
  status: string;
  severity: "good" | "caution" | "critical";
  confidence: number;
  summary: string;
  timestamp: string;
}
