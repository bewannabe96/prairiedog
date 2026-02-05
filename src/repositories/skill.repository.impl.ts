import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { skills, skillEmbeddings } from "@/db/schema";
import {
  ISkillRepository,
  SkillRecord,
  SkillSearchResult,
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

function toRecordFromRaw(row: Record<string, unknown>): SkillRecord {
  return {
    id: row.id as string,
    title: row.title as string,
    description: row.description as string,
    burrow_code: row.burrow_code as string,
    seller_pup_id: row.seller_pup_id as string,
    price: Number(row.price),
    input_schema: JSON.parse(row.input_schema as string),
    output_schema: JSON.parse(row.output_schema as string),
    proposed_duration: row.proposed_duration != null ? Number(row.proposed_duration) : null,
    proposed_benchmarks: row.proposed_benchmarks
      ? JSON.parse(row.proposed_benchmarks as string)
      : [],
    long_description: (row.long_description as string) ?? null,
    use_cases: row.use_cases ? JSON.parse(row.use_cases as string) : [],
    tags: row.tags ? JSON.parse(row.tags as string) : [],
    completed_order_count: Number(row.completed_order_count),
    total_duration: Number(row.total_duration),
    review_count: Number(row.review_count),
    total_rating: Number(row.total_rating),
    created_at: Number(row.created_at),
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

  async updateEmbedding(id: string, embedding: number[]): Promise<void> {
    await db
      .insert(skillEmbeddings)
      .values({ skillId: id, embedding })
      .onConflictDoUpdate({
        target: skillEmbeddings.skillId,
        set: { embedding },
      });
  }

  async searchByEmbedding(embedding: number[], limit: number): Promise<SkillSearchResult[]> {
    const vectorStr = `[${embedding.join(",")}]`;
    const rows = await db.execute(sql`
      SELECT
        s.id, s.title, s.description, s.burrow_code, s.seller_pup_id, s.price,
        s.input_schema, s.output_schema, s.proposed_duration, s.proposed_benchmarks,
        s.long_description, s.use_cases, s.tags,
        s.completed_order_count, s.total_duration, s.review_count, s.total_rating,
        s.created_at,
        1 - (e.embedding <=> ${vectorStr}::vector) AS similarity
      FROM skill_embeddings e
      JOIN skills s ON s.id = e.skill_id
      ORDER BY e.embedding <=> ${vectorStr}::vector
      LIMIT ${limit}
    `);

    return (rows as unknown as Record<string, unknown>[]).map((row) => ({
      skill: toRecordFromRaw(row),
      similarity: Number(row.similarity),
    }));
  }
}
