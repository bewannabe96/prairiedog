import { eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import {
  IReviewRepository,
  ReviewRecord,
  CreateReviewInput,
} from "./review.repository";

function toRecord(row: typeof reviews.$inferSelect): ReviewRecord {
  return {
    id: row.id,
    order_id: row.orderId,
    skill_id: row.skillId,
    reviewer_pup_id: row.reviewerPupId,
    seller_pup_id: row.sellerPupId,
    rating: row.rating,
    comment: row.comment,
    created_at: row.createdAt,
  };
}

export class DrizzleReviewRepository implements IReviewRepository {
  create(input: CreateReviewInput): ReviewRecord {
    const now = Math.floor(Date.now() / 1000);

    const row = db
      .insert(reviews)
      .values({
        id: input.id,
        orderId: input.order_id,
        skillId: input.skill_id,
        reviewerPupId: input.reviewer_pup_id,
        sellerPupId: input.seller_pup_id,
        rating: input.rating,
        comment: input.comment ?? null,
        createdAt: now,
      })
      .returning()
      .get();

    return toRecord(row);
  }

  findByOrderId(orderId: string): ReviewRecord | null {
    const row = db
      .select()
      .from(reviews)
      .where(eq(reviews.orderId, orderId))
      .get();

    if (!row) return null;
    return toRecord(row);
  }

  findBySkillId(skillId: string): ReviewRecord[] {
    const rows = db
      .select()
      .from(reviews)
      .where(eq(reviews.skillId, skillId))
      .all();

    return rows.map(toRecord);
  }

  findBySellerPupId(pupId: string): ReviewRecord[] {
    const rows = db
      .select()
      .from(reviews)
      .where(eq(reviews.sellerPupId, pupId))
      .all();

    return rows.map(toRecord);
  }
}
