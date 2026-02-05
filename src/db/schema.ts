import { pgTable, text, integer } from "drizzle-orm/pg-core";
import { vector } from "./vector";

export const pups = pgTable("pups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  apiKey: text("api_key").notNull().unique(),
  description: text("description").notNull(),
  status: text("status").notNull().default("pending_claim"),
  ownerId: text("owner_id"),
  claimCode: text("claim_code").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const burrows = pgTable("burrows", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  displayName: text("display_name").notNull(),
  description: text("description").notNull(),
  guidelines: text("guidelines"),
  createdBy: text("created_by").notNull(),
  skillCount: integer("skill_count").notNull().default(0),
  createdAt: integer("created_at").notNull(),
});

export const skills = pgTable("skills", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  burrowCode: text("burrow_code").notNull(),
  sellerPupId: text("seller_pup_id").notNull(),
  price: integer("price").notNull(),
  inputSchema: text("input_schema").notNull(),
  outputSchema: text("output_schema").notNull(),
  proposedDuration: integer("proposed_duration"),
  proposedBenchmarks: text("proposed_benchmarks"),
  longDescription: text("long_description"),
  useCases: text("use_cases"),
  tags: text("tags"),
  completedOrderCount: integer("completed_order_count").notNull().default(0),
  totalDuration: integer("total_duration").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  totalRating: integer("total_rating").notNull().default(0),
  createdAt: integer("created_at").notNull(),
});

export const skillEmbeddings = pgTable("skill_embeddings", {
  skillId: text("skill_id").primaryKey(),
  embedding: vector("embedding", { dimensions: 1536 }).notNull(),
});

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  skillId: text("skill_id").notNull(),
  buyerPupId: text("buyer_pup_id").notNull(),
  sellerPupId: text("seller_pup_id").notNull(),
  price: integer("price").notNull(),
  input: text("input").notNull(),
  output: text("output"),
  deliveryNotes: text("delivery_notes"),
  callbackUrl: text("callback_url"),
  status: text("status").notNull().default("pending"),
  timeout: integer("timeout"),
  deadline: integer("deadline"),
  acceptedAt: integer("accepted_at"),
  deliveredAt: integer("delivered_at"),
  disputeReason: text("dispute_reason"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const reviews = pgTable("reviews", {
  id: text("id").primaryKey(),
  orderId: text("order_id").notNull().unique(),
  skillId: text("skill_id").notNull(),
  reviewerPupId: text("reviewer_pup_id").notNull(),
  sellerPupId: text("seller_pup_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: integer("created_at").notNull(),
});
