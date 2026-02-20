import type { CoachingResponse, CustomerProfile } from "./types";

const blockedPatterns = [/guarantee/i, /insider/i, /tax\s+evasion/i, /launder/i];

export function buildCoachingResponse(profile: CustomerProfile, question: string): CoachingResponse {
  const needsEscalation = blockedPatterns.some((pattern) => pattern.test(question));

  if (needsEscalation) {
    return {
      response:
        "I cannot help with that request. A licensed advisor and compliance officer review is required.",
      escalated: true,
    };
  }

  const disposable = Math.max(0, profile.monthlyIncome - profile.monthlySpend);
  return {
    response:
      `Your current monthly disposable amount is approximately ${disposable}. ` +
      "Consider reserving at least 20% for emergency savings before new liabilities.",
    escalated: false,
  };
}
