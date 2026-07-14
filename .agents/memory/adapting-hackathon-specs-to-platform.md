---
name: Adapting out-of-platform hackathon specs to this repo's stack
description: How to substitute a Next.js/Supabase/Twilio-style hackathon prompt with this pnpm-monorepo's actual stack (react-vite + Express api-server + Drizzle + Replit AI integrations).
---

Hackathon-style prompts often specify a stack that doesn't match this
environment (e.g. Next.js 14, Supabase, Twilio WhatsApp/SMS OTP, next-intl,
Vercel deploy). Rather than fighting the platform to install that exact
stack, substitute equivalents and tell the user the substitution plan
up front before building:

- Frontend framework (e.g. Next.js) → the `react-vite` artifact convention.
- Managed backend/db (e.g. Supabase) → shared Express `api-server` artifact +
  Drizzle/Postgres via `lib/db`.
- Third-party AI (e.g. OpenAI/Claude via arbitrary SDK) → prefer the Replit
  managed AI-integration proxy first; only fall back to a user-provided raw
  API key (via `requestSecrets` + calling the vendor SDK directly against
  their key) if the managed integration setup fails (e.g. account-upgrade
  gate). Note when this happens: a directly-provided key can still hit
  billing/credit issues on the user's own vendor account — that's on their
  account, not a platform bug, and should be surfaced to the user (e.g. via
  a demo-day checklist) rather than silently masked, even though a
  rules-based fallback matcher can and should keep the app from crashing.
- Real SMS/WhatsApp OTP or notification providers (e.g. Twilio) → a
  demo-only mocked flow (any code accepted; dispatch payload logged/returned
  instead of actually sent) when the original spec itself calls the feature
  a "mock" or when there's no real provider connected — explain this
  simplification to the user rather than silently building a fake-looking
  feature.
- i18n framework (e.g. next-intl) → a small local dictionary/context
  component providing translated UI strings, since there's no i18n backend
  on this stack; AI-generated content strings don't need to go through it.

**Why:** keeps hackathon-style asks buildable on this platform without the
user needing to notice or approve every individual substitution, while still
giving them visibility into what changed and why, especially around real
external service behavior (billing, real message delivery) that could
surprise them during a live demo.
