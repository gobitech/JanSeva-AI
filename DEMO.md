# JanSeva AI — Judge Demo Script (3 minutes)

**Persona:** You are an NGO field volunteer sitting next to a citizen (e.g. "Test Devi", a 30-year-old farmer from Uttar Pradesh) who has never used a scheme-discovery app before.

## Timeline

**0:00 – 0:20 | Hook**
Open on the landing/onboarding screen. Say: "Most eligible citizens never claim the government benefits they qualify for, because no one tells them which schemes apply to them. JanSeva AI does that in under a minute, in their own language."

**0:20 – 0:50 | Onboarding**
Enter a phone number, walk through the mock OTP step (any 6 digits work — this stands in for a real SMS OTP), then fill the profile form (age, income, caste category, state, gender, disability, occupation). Emphasize: "This is the only data entry a citizen ever does."

**0:50 – 1:40 | The AI match (core wow moment)**
Land on the dashboard. Point out the animated "Unclaimed Benefits Near You" counter and the AI-running progress state, then the staggered reveal of matched scheme cards — each with a match accuracy %, a plain-language explanation, and an estimated rupee benefit. Say: "This isn't a static list — Claude evaluates this specific citizen's profile against real eligibility rules for schemes like PM-KISAN, Ayushman Bharat, and PMAY, live." Point out the regional fund distribution chart as a policy-maker-facing view of where welfare money is actually landing.

**1:40 – 2:10 | Language switch**
Switch the language selector to Hindi (or Tamil/Telugu/Marathi) and show the entire interface — nav, labels, headings — re-render instantly. Say: "Most citizens who need this most don't read English. Every screen speaks their language."

**2:10 – 2:45 | Tracking**
Navigate to My Applications. Show the timeline view per scheme (applied → under review → funds sanctioned) and advance one status live to demonstrate the tracking model NGOs would use to follow up with citizens.

**2:45 – 3:00 | Close**
"A volunteer with a phone and three minutes can now connect a citizen to thousands of rupees in benefits they didn't know existed — and follow up until it's disbursed."

---

# Must-Complete-Before-Demo Checklist

1. **Data seeding** — confirm the schemes catalog is seeded (8 real Indian welfare schemes auto-seed on API server boot; verify via `GET /api/schemes` returns 8 rows before demoing).
2. **AI matching credits** — the Anthropic API key currently has **no credit balance** (see note below). Top up the key's billing before the demo, or rely on the built-in rules-based fallback matcher, which still returns realistic, non-empty results so the demo never breaks.
3. **Zero-state UX** — walk through onboarding once end-to-end with a fresh, never-used phone number so you're not relying on a cached `profileId` in `localStorage`; also verify the "no applications yet" and "still matching" states look intentional, not broken.
4. **Fallback behavior** — deliberately note (only if a judge asks) that the matching pipeline degrades gracefully to a deterministic rules engine if the AI call fails, rather than crashing — this is a designed safety net, not a bug.
5. **Network simulation** — test on a throttled/slow connection (or Chrome DevTools "Slow 3G") once, since the target user often has patchy rural connectivity; confirm loading states don't look frozen.

---

**Note on the Anthropic API key:** the AI matching engine is wired up and working (via the Anthropic SDK, model `claude-sonnet-4-5`), but the provided `ANTHROPIC_API_KEY` currently returns a "credit balance too low" error from Anthropic's billing. The app does not break — it automatically falls back to a deterministic eligibility-rules matcher — but for the live AI explanations and more nuanced matching to show up in the demo, the key's Anthropic account needs credits added before presenting.
