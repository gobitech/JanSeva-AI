import type { Profile } from "@workspace/db";
import type { Scheme } from "@workspace/db";

/**
 * Mock integration with the myscheme.gov.in-style external government
 * portal. There is no real connected account/API for the actual portal, so
 * this simulates the request/response shape a real integration would use:
 * map the citizen's profile onto the portal's expected application fields,
 * "submit" it, and hand back a tracking reference the citizen can quote.
 *
 * This never makes a real network call and never actually transmits data
 * anywhere -- it only exists so the app can demonstrate the consent +
 * submission + tracking-reference flow end to end.
 */
export interface MySchemePortalPayload {
  applicantName: string;
  applicantPhone: string;
  applicantAge: number;
  applicantState: string;
  casteCategory: string;
  monthlyIncome: number;
  schemeCode: string;
  schemeName: string;
  ministry: string;
}

export interface MySchemePortalResult {
  trackingReference: string;
  payload: MySchemePortalPayload;
  submittedAt: string;
}

export async function submitToMySchemePortal(profile: Profile, scheme: Scheme): Promise<MySchemePortalResult> {
  const payload: MySchemePortalPayload = {
    applicantName: profile.fullName,
    applicantPhone: profile.phone,
    applicantAge: profile.age,
    applicantState: profile.state,
    casteCategory: profile.caste,
    monthlyIncome: profile.income,
    schemeCode: scheme.id,
    schemeName: scheme.name,
    ministry: scheme.ministry,
  };

  // Simulate the latency of a real portal round-trip.
  await new Promise((resolve) => setTimeout(resolve, 400));

  const trackingReference = `MYSCHEME-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

  return {
    trackingReference,
    payload,
    submittedAt: new Date().toISOString(),
  };
}
