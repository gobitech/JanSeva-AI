import { anthropic, CLAUDE_MODEL } from "./anthropic";
import { logger } from "./logger";
import type { Profile, Scheme } from "@workspace/db";

export interface RawSchemeMatch {
  schemeId: string;
  matchAccuracy: number;
  explanation: string;
  estimatedBenefit: number;
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  ta: "Tamil",
  te: "Telugu",
  mr: "Marathi",
};

/**
 * Ask Claude to evaluate a citizen profile against the scheme catalog and
 * return a strictly-typed JSON verdict: which schemes match, a numeric match
 * accuracy, a short plain-language explanation (translated to the citizen's
 * chosen language), and an estimated rupee benefit. Falls back to a
 * deterministic rules-based match if the AI call fails for any reason, so the
 * matching flow never breaks the demo.
 */
export async function matchProfileToSchemes(
  profile: Profile,
  schemes: Scheme[],
  language: string,
): Promise<RawSchemeMatch[]> {
  const languageName = LANGUAGE_NAMES[language] ?? "English";

  const systemPrompt = `You are the eligibility-matching engine for JanSeva AI, a service that matches Indian citizens to government welfare schemes. You will be given one citizen profile and a catalog of schemes with their eligibility criteria. Decide which schemes the citizen is genuinely eligible for or a strong likely match for, and respond with STRICT JSON ONLY -- no markdown, no prose outside the JSON.

Respond with a JSON object of shape:
{
  "matches": [
    {
      "schemeId": "<the exact id string from the catalog>",
      "matchAccuracy": <integer 0-100, how confident the eligibility match is>,
      "explanation": "<exactly 2 sentences in ${languageName}, plain language, explaining why this citizen qualifies and what to do next>",
      "estimatedBenefit": <integer rupee amount representing the yearly monetary value of this scheme to this citizen>
    }
  ]
}

Only include schemes the citizen is plausibly eligible for given the criteria (income ceilings, age, gender, caste category, disability, occupation, state). Include at least one match if there is any reasonable fit; it is acceptable to return zero matches if none apply. Order matches by matchAccuracy descending.`;

  const userPrompt = JSON.stringify({
    citizen: {
      age: profile.age,
      monthlyIncome: profile.income,
      annualIncome: profile.income * 12,
      caste: profile.caste,
      state: profile.state,
      gender: profile.gender,
      disabled: profile.disabled,
      occupation: profile.occupation,
    },
    schemeCatalog: schemes.map((s) => ({
      id: s.id,
      name: s.name,
      ministry: s.ministry,
      eligibilityCriteria: s.eligibilityCriteria,
    })),
  });

  try {
    const response = await anthropic.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: 8192,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const block = response.content[0];
    const text = block && block.type === "text" ? block.text : "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("No JSON object found in Claude response");
    }

    const parsed = JSON.parse(jsonMatch[0]) as { matches?: RawSchemeMatch[] };
    const matches = Array.isArray(parsed.matches) ? parsed.matches : [];

    const validSchemeIds = new Set(schemes.map((s) => s.id));
    const cleaned = matches
      .filter((m) => m && typeof m.schemeId === "string" && validSchemeIds.has(m.schemeId))
      .map((m) => ({
        schemeId: m.schemeId,
        matchAccuracy: clamp(Number(m.matchAccuracy) || 0, 0, 100),
        explanation: typeof m.explanation === "string" && m.explanation.length > 0 ? m.explanation : "You may be eligible for this scheme based on your profile.",
        estimatedBenefit: Math.max(0, Math.round(Number(m.estimatedBenefit) || 0)),
      }));

    if (cleaned.length > 0) {
      return cleaned;
    }
    return fallbackMatch(profile, schemes);
  } catch (err) {
    logger.error({ err }, "Claude matching failed, falling back to rules-based matching");
    return fallbackMatch(profile, schemes);
  }
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/**
 * Deterministic fallback used only if the AI call throws (e.g. network
 * issues, rate limits). Applies the same eligibilityCriteria fields with
 * simple rule checks so the demo always has a result to show.
 */
function fallbackMatch(profile: Profile, schemes: Scheme[]): RawSchemeMatch[] {
  const annualIncome = profile.income * 12;
  const results: RawSchemeMatch[] = [];

  for (const scheme of schemes) {
    const criteria = scheme.eligibilityCriteria as Record<string, unknown>;
    let score = 60;
    let eligible = true;

    if (typeof criteria.maxIncome === "number" && annualIncome > criteria.maxIncome) {
      eligible = false;
    }
    if (typeof criteria.minAge === "number" && profile.age < criteria.minAge) {
      eligible = false;
    }
    if (typeof criteria.maxAge === "number" && profile.age > criteria.maxAge) {
      eligible = false;
    }
    if (Array.isArray(criteria.gender) && !criteria.gender.includes(profile.gender.toLowerCase())) {
      eligible = false;
    }
    if (Array.isArray(criteria.caste) && !criteria.caste.includes(profile.caste.toLowerCase())) {
      eligible = false;
    }
    if (criteria.disabled === true && !profile.disabled) {
      eligible = false;
    }
    if (
      Array.isArray(criteria.occupation) &&
      !criteria.occupation.some((o) => profile.occupation.toLowerCase().includes(String(o)))
    ) {
      score -= 20;
    }

    if (eligible) {
      results.push({
        schemeId: scheme.id,
        matchAccuracy: clamp(score, 40, 95),
        explanation:
          "Based on your income, age, and household details, you appear to meet the core eligibility rules for this scheme. Visit the official portal to complete your application.",
        estimatedBenefit: 5000,
      });
    }
  }

  return results;
}
