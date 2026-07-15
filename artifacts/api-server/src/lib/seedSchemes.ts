import { db, schemesTable } from "@workspace/db";
import { logger } from "./logger";

// Seed dataset modeled on real myscheme.gov.in-style welfare schemes.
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
    eligibilityCriteria: {
      occupation: ["farmer"],
      maxIncome: 200000,
      requiredDocuments: [
        "Aadhaar Card",
        "Land Ownership Records",
        "Bank Account Passbook",
      ],
    },
    applicationUrl: "https://pmkisan.gov.in",
  },
  {
    name: "Ayushman Bharat - PM Jan Arogya Yojana",
    ministry: "Ministry of Health & Family Welfare",
    description:
      "Health cover of Rs. 5 lakh per family per year for secondary and tertiary care hospitalization for low-income families.",
    eligibilityCriteria: {
      maxIncome: 250000,
      requiredDocuments: ["Aadhaar Card", "Income Certificate", "Ration Card"],
    },
    applicationUrl: "https://pmjay.gov.in",
  },
  {
    name: "Pradhan Mantri Awas Yojana (Gramin)",
    ministry: "Ministry of Rural Development",
    description:
      "Financial assistance to build a pucca house for rural families without a proper house, up to Rs. 1.3 lakh in plain areas.",
    eligibilityCriteria: {
      maxIncome: 300000,
      states: ["rural"],
      requiredDocuments: [
        "Aadhaar Card",
        "Income Certificate",
        "Land Ownership Records",
      ],
    },
    applicationUrl: "https://pmayg.nic.in",
  },
  {
    name: "Sukanya Samriddhi Yojana",
    ministry: "Ministry of Finance",
    description:
      "A savings scheme for girl children offering a high, government-guaranteed interest rate to secure funds for education and marriage.",
    eligibilityCriteria: {
      gender: ["female"],
      maxAge: 10,
      requiredDocuments: [
        "Aadhaar Card",
        "Birth Certificate",
        "Parent/Guardian ID Proof",
      ],
    },
    applicationUrl:
      "https://www.india.gov.in/spotlight/sukanya-samriddhi-yojana",
  },
  {
    name: "National Scholarship for OBC Students",
    ministry: "Ministry of Social Justice & Empowerment",
    description:
      "Post-matric scholarship covering tuition and maintenance allowance for students from Other Backward Classes pursuing higher education.",
    eligibilityCriteria: {
      caste: ["obc"],
      maxAge: 30,
      maxIncome: 250000,
      requiredDocuments: [
        "Aadhaar Card",
        "Caste Certificate",
        "Income Certificate",
        "Previous Marksheet",
      ],
    },
    applicationUrl: "https://scholarships.gov.in",
  },
  {
    name: "Pradhan Mantri Ujjwala Yojana",
    ministry: "Ministry of Petroleum & Natural Gas",
    description:
      "Free LPG gas connection with financial support to below-poverty-line women, replacing unsafe traditional cooking fuels.",
    eligibilityCriteria: {
      gender: ["female"],
      maxIncome: 150000,
      requiredDocuments: [
        "Aadhaar Card",
        "BPL Ration Card",
        "Bank Account Passbook",
      ],
    },
    applicationUrl: "https://pmuy.gov.in",
  },
  {
    name: "Deendayal Disabled Rehabilitation Scheme",
    ministry: "Ministry of Social Justice & Empowerment",
    description:
      "Financial support for rehabilitation services, assistive devices, and vocational training for persons with disabilities.",
    eligibilityCriteria: {
      disabled: true,
      requiredDocuments: [
        "Aadhaar Card",
        "Disability Certificate",
        "Income Certificate",
      ],
    },
    applicationUrl: "https://ddrs.gov.in",
  },
  {
    name: "Atal Pension Yojana",
    ministry: "Ministry of Finance",
    description:
      "A guaranteed monthly pension scheme for unorganised sector workers, offering pensions between Rs. 1,000 and Rs. 5,000 after age 60.",
    eligibilityCriteria: {
      minAge: 18,
      maxAge: 40,
      occupation: ["unorganised", "self-employed", "labourer"],
      requiredDocuments: [
        "Aadhaar Card",
        "Bank Account Passbook",
        "Mobile Number",
      ],
    },
    applicationUrl: "https://npscra.nsdl.co.in/scheme-details.php",
  },

  // --- Central government schemes for farmers, low-income, and poor households ---
  {
    name: "Pradhan Mantri Fasal Bima Yojana",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Low-premium crop insurance covering yield losses from natural calamities, pests, and diseases, with farmers paying as little as 1.5-2% of the sum insured.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      requiredDocuments: [
        "Aadhaar Card",
        "Land Ownership Records",
        "Bank Account Passbook",
        "Sowing Certificate",
      ],
    },
    applicationUrl: "https://pmfby.gov.in",
  },
  {
    name: "Kisan Credit Card Scheme",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Provides farmers with timely, low-interest credit for crop cultivation, post-harvest expenses, and allied farming activities through a single revolving credit line.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      requiredDocuments: ["Aadhaar Card", "PAN Card", "Land Ownership Records"],
    },
    applicationUrl: "https://www.myscheme.gov.in/schemes/kcc",
  },
  {
    name: "Pradhan Mantri Kisan Maandhan Yojana",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "A voluntary pension scheme for small and marginal farmers, guaranteeing Rs. 3,000 per month after age 60 in exchange for a small monthly contribution.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      minAge: 18,
      maxAge: 40,
      maxIncome: 200000,
      requiredDocuments: [
        "Aadhaar Card",
        "Land Ownership Records",
        "Bank Account Passbook",
      ],
    },
    applicationUrl: "https://maandhan.in/pmkmy",
  },
  {
    name: "Rashtriya Krishi Vikas Yojana",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "State-implemented funding for farm infrastructure, modernization, and value-addition projects that raise farmer incomes and agricultural productivity.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      requiredDocuments: ["Aadhaar Card", "Land Ownership Records"],
    },
    applicationUrl: "https://rkvy.nic.in",
  },
  {
    name: "Soil Health Card Scheme",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Provides farmers a free soil health report every two years with crop-wise nutrient and fertilizer recommendations to improve yield and reduce input costs.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      requiredDocuments: ["Aadhaar Card", "Land Ownership Records"],
    },
    applicationUrl: "https://soilhealth.dac.gov.in",
  },
  {
    name: "Pradhan Mantri Krishi Sinchayee Yojana",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Subsidizes drip and sprinkler irrigation equipment and expands water access for farms, helping farmers achieve 'more crop per drop'.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      maxIncome: 300000,
      requiredDocuments: [
        "Aadhaar Card",
        "Land Ownership Records",
        "Income Certificate",
      ],
    },
    applicationUrl: "https://pmksy.gov.in",
  },
  {
    name: "Antyodaya Anna Yojana",
    ministry: "Ministry of Consumer Affairs, Food & Public Distribution",
    description:
      "Provides the poorest of poor households 35 kg of highly subsidized foodgrain per month through the public distribution system.",
    eligibilityCriteria: {
      maxIncome: 100000,
      requiredDocuments: [
        "Aadhaar Card",
        "BPL Ration Card",
        "Income Certificate",
      ],
    },
    applicationUrl: "https://nfsa.gov.in",
  },
  {
    name: "Pradhan Mantri Garib Kalyan Anna Yojana",
    ministry: "Ministry of Consumer Affairs, Food & Public Distribution",
    description:
      "Provides free additional foodgrain (rice or wheat) every month to poor and vulnerable ration card holders on top of regular PDS quotas.",
    eligibilityCriteria: {
      maxIncome: 150000,
      requiredDocuments: ["Aadhaar Card", "Ration Card"],
    },
    applicationUrl: "https://dfpd.gov.in/pmgkay.htm",
  },
  {
    name: "Pradhan Mantri Jan Dhan Yojana",
    ministry: "Ministry of Finance",
    description:
      "Offers zero-balance bank accounts with a RuPay debit card, accident insurance, and overdraft facility to bring low-income households into the formal banking system.",
    eligibilityCriteria: {
      maxIncome: 250000,
      requiredDocuments: ["Aadhaar Card", "Address Proof"],
    },
    applicationUrl: "https://pmjdy.gov.in",
  },
  {
    name: "Pradhan Mantri Suraksha Bima Yojana",
    ministry: "Ministry of Finance",
    description:
      "Accidental death and disability insurance cover of Rs. 2 lakh for just Rs. 20 a year, aimed at low-income and unorganised sector workers.",
    eligibilityCriteria: {
      minAge: 18,
      maxAge: 70,
      maxIncome: 300000,
      requiredDocuments: ["Aadhaar Card", "Bank Account Passbook"],
    },
    applicationUrl: "https://jansuraksha.gov.in/Forms-PMSBY.aspx",
  },
  {
    name: "Pradhan Mantri Jeevan Jyoti Bima Yojana",
    ministry: "Ministry of Finance",
    description:
      "Affordable life insurance cover of Rs. 2 lakh for a low annual premium, designed to protect low-income families against the loss of an earning member.",
    eligibilityCriteria: {
      minAge: 18,
      maxAge: 50,
      maxIncome: 300000,
      requiredDocuments: ["Aadhaar Card", "Bank Account Passbook"],
    },
    applicationUrl: "https://jansuraksha.gov.in/Forms-PMJJBY.aspx",
  },
  {
    name: "National Social Assistance Programme - Old Age Pension",
    ministry: "Ministry of Rural Development",
    description:
      "Monthly pension support for elderly citizens living below the poverty line who have no regular means of financial support.",
    eligibilityCriteria: {
      minAge: 60,
      maxIncome: 150000,
      requiredDocuments: ["Aadhaar Card", "Age Proof", "BPL Ration Card"],
    },
    applicationUrl: "https://nsap.nic.in",
  },
  {
    name: "National Social Assistance Programme - Widow Pension",
    ministry: "Ministry of Rural Development",
    description:
      "Monthly pension assistance for widows from below-poverty-line households to provide basic financial security.",
    eligibilityCriteria: {
      gender: ["female"],
      minAge: 40,
      maxIncome: 150000,
      requiredDocuments: [
        "Aadhaar Card",
        "Husband's Death Certificate",
        "Income Certificate",
      ],
    },
    applicationUrl: "https://nsap.nic.in",
  },
  {
    name: "Deendayal Antyodaya Yojana - National Rural Livelihood Mission",
    ministry: "Ministry of Rural Development",
    description:
      "Organizes rural poor women into self-help groups and provides them low-interest credit, skill training, and market linkages to build sustainable livelihoods.",
    eligibilityCriteria: {
      gender: ["female"],
      maxIncome: 200000,
      states: ["rural"],
      requiredDocuments: [
        "Aadhaar Card",
        "Income Certificate",
        "Bank Account Passbook",
      ],
    },
    applicationUrl: "https://aajeevika.gov.in",
  },
  {
    name: "Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA)",
    ministry: "Ministry of Rural Development",
    description:
      "Legally guarantees 100 days of paid unskilled manual work per year to every rural household, providing a income safety net for poor and landless families.",
    eligibilityCriteria: {
      maxIncome: 200000,
      states: ["rural"],
      requiredDocuments: ["Aadhaar Card", "Job Card", "Address Proof"],
    },
    applicationUrl: "https://nrega.nic.in",
  },
  {
    name: "Interest Subvention Scheme for Farmers",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Reduces the effective interest rate on short-term crop loans up to Rs. 3 lakh to as low as 4% per year for farmers who repay on time.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      requiredDocuments: [
        "Aadhaar Card",
        "Land Ownership Records",
        "Kisan Credit Card",
      ],
    },
    applicationUrl: "https://www.myscheme.gov.in/schemes/mish",
  },
  {
    name: "Formation and Promotion of Farmer Producer Organizations",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Financial and handholding support to help small and marginal farmers form collectives (FPOs) that improve bargaining power, input access, and market prices.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      maxIncome: 250000,
      requiredDocuments: [
        "Aadhaar Card",
        "Land Ownership Records",
        "Income Certificate",
      ],
    },
    applicationUrl: "https://sfacindia.com/FPO-Scheme.aspx",
  },
  {
    name: "Paramparagat Krishi Vikas Yojana",
    ministry: "Ministry of Agriculture & Farmers Welfare",
    description:
      "Financial support and training for farmer clusters to shift to organic farming practices, with assistance for certification and market linkage.",
    eligibilityCriteria: {
      occupation: ["farmer"],
      requiredDocuments: ["Aadhaar Card", "Land Ownership Records"],
    },
    applicationUrl: "https://pgsindia-ncof.gov.in",
  },
  {
    name: "Pradhan Mantri Matsya Sampada Yojana",
    ministry: "Ministry of Fisheries, Animal Husbandry & Dairying",
    description:
      "Funding support for fish farmers and fishing communities to modernize infrastructure, boost production, and increase incomes from fisheries.",
    eligibilityCriteria: {
      occupation: ["fisherman", "farmer"],
      maxIncome: 250000,
      requiredDocuments: [
        "Aadhaar Card",
        "Income Certificate",
        "Fisheries License/Registration",
      ],
    },
    applicationUrl: "https://pmmsy.dof.gov.in",
  },
  {
    name: "Stand-Up India Scheme",
    ministry: "Ministry of Finance",
    description:
      "Bank loans between Rs. 10 lakh and Rs. 1 crore for setting up a new enterprise, reserved for women and SC/ST entrepreneurs from low-income backgrounds.",
    eligibilityCriteria: {
      caste: ["sc", "st"],
      maxIncome: 300000,
      requiredDocuments: [
        "Aadhaar Card",
        "Caste Certificate",
        "PAN Card",
        "Business Plan",
      ],
    },
    applicationUrl: "https://www.standupmitra.in",
  },
];

export async function ensureSchemesSeeded(): Promise<void> {
  const existing = await db
    .select({ name: schemesTable.name })
    .from(schemesTable);
  const existingNames = new Set(existing.map((s) => s.name));

  const missing = SEED_SCHEMES.filter((s) => !existingNames.has(s.name));
  if (missing.length === 0) {
    return;
  }

  await db.insert(schemesTable).values(missing);
  logger.info({ count: missing.length }, "Seeded welfare schemes");
}
