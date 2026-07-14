import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, applicationsTable, profilesTable } from "@workspace/db";
import { GetDashboardSummaryParams, GetDashboardSummaryResponse, GetRegionalStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/dashboard-summary/:profileId", async (req, res): Promise<void> => {
  const params = GetDashboardSummaryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, params.data.profileId));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  const applications = await db
    .select()
    .from(applicationsTable)
    .where(eq(applicationsTable.userId, params.data.profileId));

  const appliedCount = applications.filter((a) => a.status === "applied").length;
  const pendingCount = applications.filter((a) => a.status === "pending").length;
  const approvedCount = applications.filter((a) => a.status === "approved").length;
  const totalPotentialBenefit = applications.reduce((sum, a) => sum + a.estimatedBenefit, 0);
  const unclaimedAmount = applications
    .filter((a) => a.status !== "approved")
    .reduce((sum, a) => sum + a.estimatedBenefit, 0);

  res.json(
    GetDashboardSummaryResponse.parse({
      unclaimedAmount,
      totalMatches: applications.length,
      appliedCount,
      pendingCount,
      approvedCount,
      totalPotentialBenefit,
    }),
  );
});

// Mocked regional welfare fund distribution -- illustrative dataset for the
// dashboard's analytical visual, modeled loosely on state population/rural
// scheme reach rather than any live government reporting feed.
const REGIONAL_STATS = [
  { state: "Uttar Pradesh", fundDistributed: 48500000000, beneficiaries: 3120000 },
  { state: "Maharashtra", fundDistributed: 39200000000, beneficiaries: 2450000 },
  { state: "Bihar", fundDistributed: 33100000000, beneficiaries: 2680000 },
  { state: "West Bengal", fundDistributed: 29700000000, beneficiaries: 2210000 },
  { state: "Madhya Pradesh", fundDistributed: 26400000000, beneficiaries: 1890000 },
  { state: "Tamil Nadu", fundDistributed: 24300000000, beneficiaries: 1540000 },
  { state: "Rajasthan", fundDistributed: 22800000000, beneficiaries: 1670000 },
  { state: "Karnataka", fundDistributed: 19600000000, beneficiaries: 1320000 },
];

router.get("/regional-stats", async (_req, res): Promise<void> => {
  res.json(GetRegionalStatsResponse.parse(REGIONAL_STATS));
});

export default router;
