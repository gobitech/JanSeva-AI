import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, applicationsTable, schemesTable } from "@workspace/db";
import {
  ListApplicationsQueryParams,
  ListApplicationsResponse,
  UpdateApplicationStatusParams,
  UpdateApplicationStatusBody,
  UpdateApplicationStatusResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/applications", async (req, res): Promise<void> => {
  const query = ListApplicationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows = await db
    .select({
      id: applicationsTable.id,
      userId: applicationsTable.userId,
      schemeId: applicationsTable.schemeId,
      status: applicationsTable.status,
      statusUpdatedAt: applicationsTable.statusUpdatedAt,
      matchAccuracy: applicationsTable.matchAccuracy,
      estimatedBenefit: applicationsTable.estimatedBenefit,
      schemeName: schemesTable.name,
      ministry: schemesTable.ministry,
    })
    .from(applicationsTable)
    .innerJoin(schemesTable, eq(applicationsTable.schemeId, schemesTable.id))
    .where(eq(applicationsTable.userId, query.data.profileId))
    .orderBy(desc(applicationsTable.matchAccuracy));

  res.json(ListApplicationsResponse.parse(rows));
});

router.patch("/applications/:id/status", async (req, res): Promise<void> => {
  const params = UpdateApplicationStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateApplicationStatusBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [application] = await db
    .update(applicationsTable)
    .set({ status: body.data.status, statusUpdatedAt: new Date() })
    .where(and(eq(applicationsTable.id, params.data.id)))
    .returning();

  if (!application) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  res.json(UpdateApplicationStatusResponse.parse(application));
});

export default router;
