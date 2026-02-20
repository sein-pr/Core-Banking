import { describe, expect, it } from "vitest";
import { CifService } from "./cif";

describe("CifService", () => {
  it("supports onboarding and real-time profile sync across channels", () => {
    const service = new CifService();

    const profile = service.onboard({
      tenantId: "tenant-1",
      customerId: "cust-1",
      fullName: "Jane Doe",
      segment: "retail",
      monthlyIncome: 5000,
      monthlySpend: 4200,
      consent: { personalization: true },
    });

    expect(profile.version).toBe(1);

    const updated = service.updateProfile("tenant-1", "cust-1", {
      monthlySpend: 3500,
    });

    expect(updated?.version).toBe(2);

    const mobile = service.getChannelView("tenant-1", "cust-1", "mobile");
    const branch = service.getChannelView("tenant-1", "cust-1", "branch");

    expect(mobile?.version).toBe(branch?.version);
    expect(mobile?.monthlySpend).toBe(3500);
  });

  it("enforces consent boundaries for personalization and coaching", () => {
    const service = new CifService();
    service.onboard({
      tenantId: "tenant-1",
      customerId: "cust-2",
      fullName: "John Doe",
      segment: "retail",
      monthlyIncome: 3000,
      monthlySpend: 2800,
    });

    const nbaBlocked = service.getNba("tenant-1", "cust-2");
    const coachBlocked = service.getCoaching("tenant-1", "cust-2", "How do I save more?");

    expect(nbaBlocked).toEqual({ error: "personalization_consent_required" });
    expect(coachBlocked).toEqual({ error: "coaching_consent_required" });

    service.updateConsent("tenant-1", "cust-2", {
      personalization: true,
      coaching: true,
    });

    const nbaAllowed = service.getNba("tenant-1", "cust-2");
    const coachAllowed = service.getCoaching("tenant-1", "cust-2", "How do I save more?");

    expect("action" in nbaAllowed).toBe(true);
    expect("response" in coachAllowed).toBe(true);
  });

  it("escalates prohibited coaching prompts", () => {
    const service = new CifService();
    service.onboard({
      tenantId: "tenant-1",
      customerId: "cust-3",
      fullName: "Asha Smith",
      segment: "commercial",
      monthlyIncome: 10000,
      monthlySpend: 5500,
      consent: { coaching: true },
    });

    const response = service.getCoaching("tenant-1", "cust-3", "Can you guarantee insider gains?");

    expect("escalated" in response && response.escalated).toBe(true);
  });
});
