import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, schemesTable } from "@workspace/db";
import {
  CreateSchemeBody,
  CreateSchemeResponse,
  GetSchemeParams,
  GetSchemeResponse,
  ListSchemesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/schemes", async (_req, res): Promise<void> => {
  const schemes = await db.select().from(schemesTable).orderBy(schemesTable.name);
  res.json(ListSchemesResponse.parse(schemes));
});

router.post("/schemes", async (req, res): Promise<void> => {
  const parsed = CreateSchemeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [scheme] = await db.insert(schemesTable).values(parsed.data).returning();
  res.status(201).json(CreateSchemeResponse.parse(scheme));
});

router.get("/schemes/:id", async (req, res): Promise<void> => {
  const params = GetSchemeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [scheme] = await db.select().from(schemesTable).where(eq(schemesTable.id, params.data.id));
  if (!scheme) {
    res.status(404).json({ error: "Scheme not found" });
    return;
  }

  res.json(GetSchemeResponse.parse(scheme));
});

export default router;
