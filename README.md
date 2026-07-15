# 🏛️ JanSeva AI (जनसेवा AI / ஜனசேவா AI)

### *"Empowering rural India through rapid, automated welfare eligibility matching."*

JanSeva AI is a high-impact, production-ready full-stack MVP designed to dynamically match Indian citizens with eligible central and state government welfare schemes (utilizing rules parameters derived from **myScheme.gov.in**). By optimizing heavily for low-end device performance and completely eliminating traditional registration friction, this platform puts life-changing benefits straight into the hands of underrepresented communities.

---

## 🚀 The 10-Second "WOW" Factor (Judge's Overview)
* **Real-Time Benefits Counter:** Instantly aggregates local regional welfare fund pools on the client dashboard, showing a dynamic odometer counter (e.g., tracking **₹45,000** in local unassigned budgets) within seconds of loading.
* **Frictionless Onboarding:** Replaces intimidating email verification barriers with zero-friction **Mobile Phone OTP** authorization targeted at rural accessibility standards.
* **Deterministic AI Rules Engine:** Converts unstructured, dense ministry guidelines into clean, formatted JSON match evaluations with precise eligibility percentages and localized, plain-language text breakdowns.

---

## 🛠️ The Elite Tech Stack

JanSeva AI is engineered as a single, highly integrated codebase utilizing modern web technologies:

| Layer | Choice | Implementation Mandate |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 14 (App Router) + TypeScript | Server-Side Rendering (SSR) for low-end devices and spotty network optimization. |
| **UI Design System** | Tailwind CSS + shadcn/ui | Unified utility-first styles with zero custom CSS overhead for accessible, rapid rendering. |
| **State Handling** | TanStack Query (React Query) | Aggressive client-side caching, loading fallbacks, and silent background retries under bad connectivity. |
| **Backend Architecture** | Next.js API Routes | Edge-native API route handlers processing localized calculations without external server overhead. |
| **AI Intelligence Layer** | Claude 3.5 Sonnet API | Strict, structured system prompt interfaces enforcing raw JSON schemas and localized output translation text. |
| **Database Engine** | Supabase PostgreSQL | Secure relational schemas backed by advanced compound indices and specialized GIN structural search indexes. |
| **Authentication Flow** | Supabase Auth (Phone OTP) | Native mobile phone OTP framework bypassing traditional email workflows. |
| **Localization Interface** | `next-intl` Translation Framework | In-memory client language localization matrix (supporting English, Hindi, and Tamil). |
| **Notification Engine** | Twilio WhatsApp Business API | Automated webhooks to push out-of-band updates and active application trackers to user devices. |
| **Hosting & CI/CD** | Vercel | Scaled multi-zone edge network layout featuring automated builds and optimized deployment caching. |

---

## 🗄️ Database Architecture (Supabase Schema Design)

The system operates on an indexed, secure relational architecture managed via PostgreSQL:

* **`profiles`:** Manages identity parameters containing fields for unique phone indicators, age benchmarks, exact yearly income levels, state tags, and occupation fields paired with a secure individual identification masking reference (`aadhar_hash`) to safely follow regional application processes.
* **`schemes`:** Houses government asset files including specific ministry details, clear descriptions, structural target conditions (`eligibility_criteria` JSONB blocks), and external action links.
* **`applications`:** Monitors live transaction states (`pending`, `applied`, `approved`) linking user nodes directly to the respective program tables.

---

## 💻 Technical Setup Guide

### 1. Pre-requisites
Ensure you have **Node.js v18+** and a running **Supabase** instance ready.

### 2. Environment Variables Configuration
Create a local `.env.local` configuration document at the root of the project workspace:
```env
NEXT_PUBLIC_SUPABASE_URL=[https://your-project-id.supabase.co](https://your-project-id.supabase.co)
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-string-here
CLAUDE_API_KEY=your-anthropic-api-key-here
TWILIO_ACCOUNT_SID=your-twilio-sid-here
