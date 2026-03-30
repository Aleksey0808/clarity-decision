export type DecisionMode = "logic" | "emotion";

export interface ProCon {
  id: string;
  text: string;
  weight: number;
  type: DecisionMode;
}

export interface Option {
  id: string;
  name: string;
  weight: number;
  pros: ProCon[];
  cons: ProCon[];
}

export interface DecisionResult {
  winningOption: string;
  winningPercentage: number;
  losingPercentage: number;
  emotionalScore: number;
  logicalScore: number;
  confidence: number;
}

export interface Decision {
  id: string;
  title: string;
  options: Option[];
  result: DecisionResult;
  createdAt: string;
}

export interface AppSettings {
  hapticFeedback: boolean;
  animations: boolean;
  onboardingComplete: boolean;
}

export interface AppStats {
  totalDecisions: number;
  averageConfidence: number;
  emotionalDecisions: number;
  logicalDecisions: number;
  thisWeekCount: number;
  highConfidenceCount: number;
}
