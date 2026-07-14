import { pgTable, text, jsonb, uuid } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const schemesTable = pgTable("schemes", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  ministry: text("ministry").notNull(),
  description: text("description").notNull(),
  eligibilityCriteria: jsonb("eligibility_criteria").$type<Record<string, unknown>>().notNull(),
  applicationUrl: text("application_url").notNull(),
});

export const insertSchemeSchema = createInsertSchema(schemesTable).omit({ id: true });
export type InsertScheme = z.infer<typeof insertSchemeSchema>;
export type Scheme = typeof schemesTable.$inferSelect;
