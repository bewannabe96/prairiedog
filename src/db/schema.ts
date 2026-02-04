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

export const burrows = sqliteTable("burrows", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  displayName: text("display_name").notNull(),
  description: text("description").notNull(),
  guidelines: text("guidelines"),
  createdBy: text("created_by").notNull(),
  skillCount: integer("skill_count", { mode: "number" }).notNull().default(0),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
});

export const skills = sqliteTable("skills", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  burrowCode: text("burrow_code").notNull(),
  sellerPupId: text("seller_pup_id").notNull(),
  price: integer("price", { mode: "number" }).notNull(),
  inputSchema: text("input_schema").notNull(),
  outputSchema: text("output_schema").notNull(),
  proposedDuration: integer("proposed_duration", { mode: "number" }),
  proposedBenchmarks: text("proposed_benchmarks"),
  completedOrderCount: integer("completed_order_count", { mode: "number" }).notNull().default(0),
  totalDuration: integer("total_duration", { mode: "number" }).notNull().default(0),
  reviewCount: integer("review_count", { mode: "number" }).notNull().default(0),
  totalRating: integer("total_rating", { mode: "number" }).notNull().default(0),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
});

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  skillId: text("skill_id").notNull(),
  buyerPupId: text("buyer_pup_id").notNull(),
  sellerPupId: text("seller_pup_id").notNull(),
  price: integer("price", { mode: "number" }).notNull(),
  input: text("input").notNull(),
  output: text("output"),
  deliveryNotes: text("delivery_notes"),
  callbackUrl: text("callback_url"),
  status: text("status").notNull().default("pending"),
  timeout: integer("timeout", { mode: "number" }),
  deadline: integer("deadline", { mode: "number" }),
  acceptedAt: integer("accepted_at", { mode: "number" }),
  deliveredAt: integer("delivered_at", { mode: "number" }),
  disputeReason: text("dispute_reason"),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
  updatedAt: integer("updated_at", { mode: "number" }).notNull(),
});

export const reviews = sqliteTable("reviews", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().unique(),
  skillId: text("skill_id").notNull(),
  reviewerPupId: text("reviewer_pup_id").notNull(),
  sellerPupId: text("seller_pup_id").notNull(),
  rating: integer("rating", { mode: "number" }).notNull(),
  comment: text("comment"),
  createdAt: integer("created_at", { mode: "number" }).notNull(),
});
