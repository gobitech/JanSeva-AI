import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, profilesTable } from "@workspace/db";
import {
  CreateProfileBody,
  CreateProfileResponse,
  GetProfileParams,
  GetProfileResponse,
  GetProfileByPhoneParams,
  GetProfileByPhoneResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/profiles", async (req, res): Promise<void> => {
  const parsed = CreateProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Phone number doubles as a lightweight "login" -- a citizen who re-enters
  // the same phone (e.g. returning after clearing localStorage, or using a
  // different device) should resume their existing profile with freshly
  // submitted details, not hit a unique-constraint 500.
  const [profile] = await db
    .insert(profilesTable)
    .values(parsed.data)
    .onConflictDoUpdate({
      target: profilesTable.phone,
      set: {
        fullName: parsed.data.fullName,
        age: parsed.data.age,
        income: parsed.data.income,
        caste: parsed.data.caste,
        state: parsed.data.state,
        gender: parsed.data.gender,
        disabled: parsed.data.disabled,
        occupation: parsed.data.occupation,
      },
    })
    .returning();
  res.status(201).json(CreateProfileResponse.parse(profile));
});

// Lookup by phone lets the onboarding flow check for an existing citizen
// before asking them to fill the profile form again -- a returning user
// (same phone, new device, or after a logout) should be dropped straight
// back into their dashboard with their historical data intact.
router.get("/profiles/by-phone/:phone", async (req, res): Promise<void> => {
  const params = GetProfileByPhoneParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.phone, params.data.phone));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json(GetProfileByPhoneResponse.parse(profile));
});

router.get("/profiles/:id", async (req, res): Promise<void> => {
  const params = GetProfileParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [profile] = await db.select().from(profilesTable).where(eq(profilesTable.id, params.data.id));
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json(GetProfileResponse.parse(profile));
});

export default router;
