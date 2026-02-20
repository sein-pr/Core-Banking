import type { NbaRecommendation } from "./types";

export function getNextBestAction(input: {
  monthlyIncome: number;
  monthlySpend: number;
  behaviorScore: number;
}): NbaRecommendation {
  const savingsRate =
    input.monthlyIncome <= 0 ? 0 : (input.monthlyIncome - input.monthlySpend) / input.monthlyIncome;

  if (savingsRate < 0.1) {
    return {
      action: "Offer Smart Budget Coach",
      rationale: "Low savings rate indicates need for guided cashflow planning.",
      priority: "high",
    };
  }

  if (input.behaviorScore > 80) {
    return {
      action: "Offer Short-Term Credit Line",
      rationale: "Strong account activity supports responsible revolving credit usage.",
      priority: "medium",
    };
  }

  return {
    action: "Offer Auto Sweep Savings",
    rationale: "Stable profile is suited for automated savings optimization.",
    priority: "low",
  };
}
