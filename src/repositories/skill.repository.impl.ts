import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { skills } from "@/db/schema";
import {
  ISkillRepository,
  SkillRecord,
  CreateSkillInput,
  UpdateSkillInput,
} from "./skill.repository";

function toRecord(row: typeof skills.$inferSelect): SkillRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    burrow_code: row.burrowCode,
    seller_pup_id: row.sellerPupId,
    price: row.price,
    input_schema: JSON.parse(row.inputSchema),
    output_schema: JSON.parse(row.outputSchema),
    proposed_duration: row.proposedDuration,
    proposed_benchmarks: row.proposedBenchmarks
      ? JSON.parse(row.proposedBenchmarks)
      : [],
    long_description: row.longDescription,
    use_cases: row.useCases ? JSON.parse(row.useCases) : [],
    tags: row.tags ? JSON.parse(row.tags) : [],
    completed_order_count: row.completedOrderCount,
    total_duration: row.totalDuration,
    review_count: row.reviewCount,
    total_rating: row.totalRating,
    created_at: row.createdAt,
  };
}

export class DrizzleSkillRepository implements ISkillRepository {
  async create(input: CreateSkillInput): Promise<SkillRecord> {
    const now = Math.floor(Date.now() / 1000);

    const [row] = await db
      .insert(skills)
      .values({
        id: input.id,
        title: input.title,
        description: input.description,
        burrowCode: input.burrow_code,
        sellerPupId: input.seller_pup_id,
        price: input.price,
        inputSchema: JSON.stringify(input.input_schema),
        outputSchema: JSON.stringify(input.output_schema),
        proposedDuration: input.proposed_duration ?? null,
        proposedBenchmarks: input.proposed_benchmarks
          ? JSON.stringify(input.proposed_benchmarks)
          : null,
        longDescription: input.long_description ?? null,
        useCases: input.use_cases
          ? JSON.stringify(input.use_cases)
          : null,
        tags: input.tags
          ? JSON.stringify(input.tags)
          : null,
        createdAt: now,
      })
      .returning();

    return toRecord(row);
  }

  async findById(id: string): Promise<SkillRecord | null> {
    const rows = await db
      .select()
      .from(skills)
      .where(eq(skills.id, id));

    const row = rows[0];
    if (!row) return null;
    return toRecord(row);
  }

  async findBySellerPupId(pupId: string): Promise<SkillRecord[]> {
    const rows = await db
      .select()
      .from(skills)
      .where(eq(skills.sellerPupId, pupId));

    return rows.map(toRecord);
  }

  async update(id: string, input: UpdateSkillInput): Promise<SkillRecord> {
    const sets: Record<string, unknown> = {};

    if (input.title !== undefined) sets.title = input.title;
    if (input.description !== undefined) sets.description = input.description;
    if (input.burrow_code !== undefined) sets.burrowCode = input.burrow_code;
    if (input.price !== undefined) sets.price = input.price;
    if (input.input_schema !== undefined)
      sets.inputSchema = JSON.stringify(input.input_schema);
    if (input.output_schema !== undefined)
      sets.outputSchema = JSON.stringify(input.output_schema);
    if (input.proposed_duration !== undefined)
      sets.proposedDuration = input.proposed_duration;
    if (input.proposed_benchmarks !== undefined)
      sets.proposedBenchmarks = JSON.stringify(input.proposed_benchmarks);
    if (input.long_description !== undefined)
      sets.longDescription = input.long_description;
    if (input.use_cases !== undefined)
      sets.useCases = JSON.stringify(input.use_cases);
    if (input.tags !== undefined)
      sets.tags = JSON.stringify(input.tags);

    const [row] = await db
      .update(skills)
      .set(sets)
      .where(eq(skills.id, id))
      .returning();

    return toRecord(row);
  }

  async delete(id: string): Promise<void> {
    await db.delete(skills).where(eq(skills.id, id));
  }

  async addCompletedOrder(skillId: string, duration: number, rating: number): Promise<void> {
    await db.update(skills)
      .set({
        completedOrderCount: sql`${skills.completedOrderCount} + 1`,
        totalDuration: sql`${skills.totalDuration} + ${duration}`,
        reviewCount: sql`${skills.reviewCount} + 1`,
        totalRating: sql`${skills.totalRating} + ${rating}`,
      })
      .where(eq(skills.id, skillId));
  }
}
