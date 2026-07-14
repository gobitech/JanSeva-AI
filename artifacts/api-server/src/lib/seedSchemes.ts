import { db, schemesTable } from "@workspace/db";
import { logger } from "./logger";

// Seed dataset modeled on real myscheme.gov.in-style welfare schemes.
// Kept small (8 schemes) so first-load matching stays fast and legible.
const SEED_SCHEMES: Array<{
  name: string;
  ministry: string;
  description: string;
  eligibilityCriteria: Record<string, unknown>;
  applicationUrl: string;
}> = [
  {
    name: "PM-KISAN Samman Nidhi",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Income support of Rs. 6,000 per year to small and marginal farmer families, paid in three installments directly to bank accounts.",
    eligibilityCriteria: { occupation: ["farmer"], maxIncome: 200000 },
    applicationUrl: "https://pmkisan.gov.in",
  },
  {
    name: "Ayushman Bharat - PM Jan Arogya Yojana",
    ministry: "Ministry of Health & Family Welfare",
    description:
      "Health cover of Rs. 5 lakh per family per year for secondary and tertiary care hospitalization for low-income families.",
    eligibilityCriteria: { maxIncome: 250000 },
    applicationUrl: "https://pmjay.gov.in",
  },
  {
    name: "Pradhan Mantri Awas Yojana (Gramin)",
    ministry: "Ministry of Rural Development",
    description:
      "Financial assistance to build a pucca house for rural families without a proper house, up to Rs. 1.3 lakh in plain areas.",
    eligibilityCriteria: { maxIncome: 300000, states: ["rural"] },
    applicationUrl: "https://pmayg.nic.in",
  },
  {
    name: "Sukanya Samriddhi Yojana",
    ministry: "Ministry of Finance",
    description:
      "A savings scheme for girl children offering a high, government-guaranteed interest rate to secure funds for education and marriage.",
    eligibilityCriteria: { gender: ["female"], maxAge: 10 },
    applicationUrl: "https://www.india.gov.in/spotlight/sukanya-samriddhi-yojana",
  },
  {
    name: "National Scholarship for OBC Students",
    ministry: "Ministry of Social Justice & Empowerment",
    description:
      "Post-matric scholarship covering tuition and maintenance allowance for students from Other Backward Classes pursuing higher education.",
    eligibilityCriteria: { caste: ["obc"], maxAge: 30, maxIncome: 250000 },
    applicationUrl: "https://scholarships.gov.in",
  },
  {
    name: "Pradhan Mantri Ujjwala Yojana",
    ministry: "Ministry of Petroleum & Natural Gas",
    description:
      "Free LPG gas connection with financial support to below-poverty-line women, replacing unsafe traditional cooking fuels.",
    eligibilityCriteria: { gender: ["female"], maxIncome: 150000 },
    applicationUrl: "https://pmuy.gov.in",
  },
  {
    name: "Deendayal Disabled Rehabilitation Scheme",
    ministry: "Ministry of Social Justice & Empowerment",
    description:
      "Financial support for rehabilitation services, assistive devices, and vocational training for persons with disabilities.",
    eligibilityCriteria: { disabled: true },
    applicationUrl: "https://ddrs.gov.in",
  },
  {
    name: "Atal Pension Yojana",
    ministry: "Ministry of Finance",
    description:
      "A guaranteed monthly pension scheme for unorganised sector workers, offering pensions between Rs. 1,000 and Rs. 5,000 after age 60.",
    eligibilityCriteria: { minAge: 18, maxAge: 40, occupation: ["unorganised", "self-employed", "labourer"] },
    applicationUrl: "https://npscra.nsdl.co.in/scheme-details.php",
  },
];

export async function ensureSchemesSeeded(): Promise<void> {
  const existing = await db.select({ id: schemesTable.id }).from(schemesTable).limit(1);
  if (existing.length > 0) {
    return;
  }

  await db.insert(schemesTable).values(SEED_SCHEMES);
  logger.info({ count: SEED_SCHEMES.length }, "Seeded welfare schemes");
}
