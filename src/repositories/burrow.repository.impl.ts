import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { burrows } from "@/db/schema";
import {
  IBurrowRepository,
  BurrowRecord,
  CreateBurrowInput,
  UpdateBurrowInput,
} from "./burrow.repository";

function toRecord(row: typeof burrows.$inferSelect): BurrowRecord {
  return {
    id: row.id,
    code: row.code,
    display_name: row.displayName,
    description: row.description,
    guidelines: row.guidelines,
    created_by: row.createdBy,
    skill_count: row.skillCount,
    created_at: row.createdAt,
  };
}

export class DrizzleBurrowRepository implements IBurrowRepository {
  async create(input: CreateBurrowInput): Promise<BurrowRecord> {
    const now = Math.floor(Date.now() / 1000);

    const [row] = await db
      .insert(burrows)
      .values({
        id: input.id,
        code: input.code,
        displayName: input.display_name,
        description: input.description,
        createdBy: input.created_by,
        createdAt: now,
      })
      .returning();

    return toRecord(row);
  }

  async findByCode(code: string): Promise<BurrowRecord | null> {
    const rows = await db
      .select()
      .from(burrows)
      .where(eq(burrows.code, code));

    const row = rows[0];
    if (!row) return null;
    return toRecord(row);
  }

  async findAll(): Promise<BurrowRecord[]> {
    const rows = await db
      .select()
      .from(burrows);

    return rows.map(toRecord);
  }

  async updateSettings(id: string, input: UpdateBurrowInput): Promise<BurrowRecord> {
    const [row] = await db
      .update(burrows)
      .set({
        ...(input.description !== undefined && { description: input.description }),
        ...(input.guidelines !== undefined && { guidelines: input.guidelines }),
      })
      .where(eq(burrows.id, id))
      .returning();

    return toRecord(row);
  }

  async incrementSkillCount(code: string): Promise<void> {
    await db.update(burrows)
      .set({ skillCount: sql`${burrows.skillCount} + 1` })
      .where(eq(burrows.code, code));
  }

  async decrementSkillCount(code: string): Promise<void> {
    await db.update(burrows)
      .set({ skillCount: sql`${burrows.skillCount} - 1` })
      .where(eq(burrows.code, code));
  }
}
