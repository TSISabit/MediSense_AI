export interface TestFinding {
  test: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  status: string;
  description: string;
  interpretation: string;
  interpretation_bn?: string;
}

export interface MLInsight {
  category: string;
  category_bn?: string;
  confidence: number;
  detailed_explanation?: string;
  detailed_explanation_bn?: string;
  possible_conditions?: string[];
  possible_conditions_bn?: string[];
  recommendations?: string[];
  recommendations_bn?: string[];
}

export interface AnalysisResponse {
  patient: {
    age: number;
    gender: "Male" | "Female";
  };
  report_type?: string;
  findings: TestFinding[];
  ml_insight: MLInsight;
}