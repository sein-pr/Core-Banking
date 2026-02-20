import { buildCoachingResponse } from "./coach";
import { getNextBestAction } from "./nba";
import type {
  BehaviorEvent,
  Channel,
  CoachingResponse,
  Consent,
  CustomerProfile,
  NbaRecommendation,
} from "./types";

type OnboardInput = {
  tenantId: string;
  customerId: string;
  fullName: string;
  segment: "retail" | "commercial" | "microfinance";
  monthlyIncome?: number;
  monthlySpend?: number;
  consent?: Partial<Consent>;
};

const defaultConsent: Consent = {
  personalization: false,
  coaching: false,
};

export class CifService {
  private readonly profiles = new Map<string, CustomerProfile>();

  onboard(input: OnboardInput): CustomerProfile {
    const key = this.key(input.tenantId, input.customerId);
    const now = new Date().toISOString();
    const profile: CustomerProfile = {
      tenantId: input.tenantId,
      customerId: input.customerId,
      fullName: input.fullName,
      segment: input.segment,
      monthlyIncome: input.monthlyIncome ?? 0,
      monthlySpend: input.monthlySpend ?? 0,
      consent: {
        ...defaultConsent,
        ...input.consent,
      },
      behaviors: [],
      version: 1,
      updatedAt: now,
    };

    this.profiles.set(key, profile);
    return profile;
  }

  getProfile(tenantId: string, customerId: string): CustomerProfile | null {
    return this.profiles.get(this.key(tenantId, customerId)) ?? null;
  }

  updateProfile(
    tenantId: string,
    customerId: string,
    patch: Partial<Pick<CustomerProfile, "fullName" | "monthlyIncome" | "monthlySpend">>
  ): CustomerProfile | null {
    const current = this.getProfile(tenantId, customerId);
    if (!current) return null;

    const updated: CustomerProfile = {
      ...current,
      ...patch,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };
    this.profiles.set(this.key(tenantId, customerId), updated);
    return updated;
  }

  updateConsent(
    tenantId: string,
    customerId: string,
    consentPatch: Partial<Consent>
  ): CustomerProfile | null {
    const current = this.getProfile(tenantId, customerId);
    if (!current) return null;

    const updated: CustomerProfile = {
      ...current,
      consent: { ...current.consent, ...consentPatch },
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };

    this.profiles.set(this.key(tenantId, customerId), updated);
    return updated;
  }

  ingestBehavior(
    tenantId: string,
    customerId: string,
    behavior: Omit<BehaviorEvent, "occurredAt">
  ): CustomerProfile | null {
    const current = this.getProfile(tenantId, customerId);
    if (!current) return null;

    const nextBehavior: BehaviorEvent = {
      ...behavior,
      occurredAt: new Date().toISOString(),
    };

    const updated: CustomerProfile = {
      ...current,
      behaviors: [...current.behaviors, nextBehavior],
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };

    this.profiles.set(this.key(tenantId, customerId), updated);
    return updated;
  }

  getChannelView(tenantId: string, customerId: string, channel: Channel): (CustomerProfile & { channel: Channel }) | null {
    const profile = this.getProfile(tenantId, customerId);
    if (!profile) return null;
    return {
      ...profile,
      channel,
    };
  }

  getNba(tenantId: string, customerId: string): NbaRecommendation | { error: string } {
    const profile = this.getProfile(tenantId, customerId);
    if (!profile) return { error: "customer_not_found" };
    if (!profile.consent.personalization) {
      return { error: "personalization_consent_required" };
    }

    const behaviorScore = profile.behaviors.length * 20;
    return getNextBestAction({
      monthlyIncome: profile.monthlyIncome,
      monthlySpend: profile.monthlySpend,
      behaviorScore,
    });
  }

  getCoaching(tenantId: string, customerId: string, question: string): CoachingResponse | { error: string } {
    const profile = this.getProfile(tenantId, customerId);
    if (!profile) return { error: "customer_not_found" };
    if (!profile.consent.coaching) {
      return { error: "coaching_consent_required" };
    }

    return buildCoachingResponse(profile, question);
  }

  private key(tenantId: string, customerId: string) {
    return `${tenantId}:${customerId}`;
  }
}
