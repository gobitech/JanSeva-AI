import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, applicationsTable, schemesTable, profilesTable } from "@workspace/db";
import {
  ListApplicationsQueryParams,
  ListApplicationsResponse,
  UpdateApplicationStatusParams,
  UpdateApplicationStatusBody,
  UpdateApplicationStatusResponse,
  SubmitApplicationToPortalParams,
  SubmitApplicationToPortalBody,
  SubmitApplicationToPortalResponse,
} from "@workspace/api-zod";
import { submitToMySchemePortal } from "../lib/mySchemePortal";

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
      trackingReference: applicationsTable.trackingReference,
      portalSubmittedAt: applicationsTable.portalSubmittedAt,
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

router.post("/applications/:id/submit-portal", async (req, res): Promise<void> => {
  const params = SubmitApplicationToPortalParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = SubmitApplicationToPortalBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  if (!body.data.consent) {
    res.status(400).json({ error: "Citizen consent is required before submitting to the external portal" });
    return;
  }

  const [application] = await db
    .select()
    .from(applicationsTable)
    .where(eq(applicationsTable.id, params.data.id));
  if (!application) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, application.userId));
  const [scheme] = await db.select().from(schemesTable).where(eq(schemesTable.id, application.schemeId));
  if (!profile || !scheme) {
    res.status(404).json({ error: "Application not found" });
    return;
  }

  const result = await submitToMySchemePortal(profile, scheme);
  req.log.info({ mySchemePortalPayload: result.payload }, "Mock myscheme.gov.in portal submission");

  const [updated] = await db
    .update(applicationsTable)
    .set({
      trackingReference: result.trackingReference,
      portalSubmittedAt: new Date(result.submittedAt),
      status: application.status === "applied" ? "pending" : application.status,
      statusUpdatedAt: new Date(),
    })
    .where(eq(applicationsTable.id, params.data.id))
    .returning();

  res.json(SubmitApplicationToPortalResponse.parse(updated));
});

export default router;
