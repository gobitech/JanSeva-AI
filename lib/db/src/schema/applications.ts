import { pgTable, text, timestamp, uuid, numeric, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { profilesTable } from "./profiles";
import { schemesTable } from "./schemes";

export const applicationsTable = pgTable(
  "applications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => profilesTable.id, { onDelete: "cascade" }),
    schemeId: uuid("scheme_id")
      .notNull()
      .references(() => schemesTable.id, { onDelete: "cascade" }),
    status: text("status", { enum: ["applied", "pending", "approved"] })
      .notNull()
      .default("applied"),
    matchAccuracy: numeric("match_accuracy", { mode: "number" }).notNull(),
    estimatedBenefit: numeric("estimated_benefit", { mode: "number" }).notNull(),
    statusUpdatedAt: timestamp("status_updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("applications_user_scheme_idx").on(table.userId, table.schemeId)],
);

export const insertApplicationSchema = createInsertSchema(applicationsTable).omit({
  id: true,
  statusUpdatedAt: true,
});
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type Application = typeof applicationsTable.$inferSelect;
