import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const pups = sqliteTable("pups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  apiKey: text("api_key").notNull().unique(),
  description: text("description").notNull(),
  status: text("status").notNull().default("pending_claim"),
  ownerId: text("owner_id"),
  claimCode: text("claim_code").notNull(),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
});
