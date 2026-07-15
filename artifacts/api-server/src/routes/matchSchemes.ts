import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import {
  db,
  profilesTable,
  schemesTable,
  applicationsTable,
} from "@workspace/db";
import { MatchSchemesBody, MatchSchemesResponse } from "@workspace/api-zod";
import { matchProfileToSchemes } from "../lib/matching";
import { ensureSchemesSeeded } from "../lib/seedSchemes";

const router: IRouter = Router();

// Default identity documents most central schemes require, used only when a
// scheme's eligibilityCriteria doesn't specify its own `requiredDocuments`
// array (e.g. older seed rows created before this field existed).
const DEFAULT_REQUIRED_DOCUMENTS = ["Aadhaar Card", "Income Certificate"];

/** Pull the citizen-facing document checklist out of a scheme's JSONB eligibilityCriteria. */
function getRequiredDocuments(eligibilityCriteria: unknown): string[] {
  const criteria = eligibilityCriteria as
    Record<string, unknown> | null | undefined;
  const docs = criteria?.requiredDocuments;
  if (
    Array.isArray(docs) &&
    docs.every((d) => typeof d === "string") &&
    docs.length > 0
  ) {
    return docs;
  }
  return DEFAULT_REQUIRED_DOCUMENTS;
}

router.post("/match-schemes", async (req, res): Promise<void> => {
  const parsed = MatchSchemesBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { profileId, language } = parsed.data;

  const [profile] = await db
    .select()
    .from(profilesTable)
    .where(eq(profilesTable.id, profileId));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  await ensureSchemesSeeded();
  const schemes = await db.select().from(schemesTable);

  const rawMatches = await matchProfileToSchemes(profile, schemes, language);
  const schemeById = new Map(schemes.map((s) => [s.id, s]));

  const matches = rawMatches
    .map((m) => {
      const scheme = schemeById.get(m.schemeId);
      if (!scheme) return null;
      return {
        schemeId: scheme.id,
        schemeName: scheme.name,
        ministry: scheme.ministry,
        matchAccuracy: m.matchAccuracy,
        explanation: m.explanation,
        estimatedBenefit: m.estimatedBenefit,
        requiredDocuments: getRequiredDocuments(scheme.eligibilityCriteria),
      };
    })
    .filter((m): m is NonNullable<typeof m> => m !== null);

  // Persist an application record per match so the tracking page has data,
  // upserting on (userId, schemeId) so re-running the match doesn't duplicate.
  for (const match of matches) {
    await db
      .insert(applicationsTable)
      .values({
        userId: profile.id,
        schemeId: match.schemeId,
        status: "applied",
        matchAccuracy: match.matchAccuracy,
        estimatedBenefit: match.estimatedBenefit,
      })
      .onConflictDoUpdate({
        target: [applicationsTable.userId, applicationsTable.schemeId],
        set: {
          matchAccuracy: match.matchAccuracy,
          estimatedBenefit: match.estimatedBenefit,
        },
      });
  }

  const unclaimedAmount = matches.reduce(
    (sum, m) => sum + m.estimatedBenefit,
    0,
  );

  // Mock WhatsApp Business API dispatch -- no real Twilio account is
  // connected, so we log and return the payload string that would have been
  // sent, matching the "mock dispatch" behavior called for in the spec.
  const whatsappDispatch = JSON.stringify({
    to: profile.phone,
    template: "scheme_match_alert",
    params: {
      name: profile.fullName,
      matchCount: matches.length,
      unclaimedAmount,
    },
    dispatchedAt: new Date().toISOString(),
    status: "mock_dispatched",
  });
  req.log.info({ whatsappDispatch }, "Mock WhatsApp dispatch");

  res.json(
    MatchSchemesResponse.parse({ matches, unclaimedAmount, whatsappDispatch }),
  );
});

export default router;
