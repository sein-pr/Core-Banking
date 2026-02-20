export type Channel = "mobile" | "atm" | "branch";

export type Consent = {
  personalization: boolean;
  coaching: boolean;
};

export type BehaviorEvent = {
  type: string;
  value: number;
  occurredAt: string;
};

export type CustomerProfile = {
  tenantId: string;
  customerId: string;
  fullName: string;
  segment: "retail" | "commercial" | "microfinance";
  monthlyIncome: number;
  monthlySpend: number;
  consent: Consent;
  behaviors: BehaviorEvent[];
  version: number;
  updatedAt: string;
};

export type NbaRecommendation = {
  action: string;
  rationale: string;
  priority: "low" | "medium" | "high";
};

export type CoachingResponse = {
  response: string;
  escalated: boolean;
};
