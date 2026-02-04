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
  create(input: CreateBurrowInput): BurrowRecord {
    const now = Math.floor(Date.now() / 1000);

    const row = db
      .insert(burrows)
      .values({
        id: input.id,
        code: input.code,
        displayName: input.display_name,
        description: input.description,
        createdBy: input.created_by,
        createdAt: now,
      })
      .returning()
      .get();

    return toRecord(row);
  }

  findByCode(code: string): BurrowRecord | null {
    const row = db
      .select()
      .from(burrows)
      .where(eq(burrows.code, code))
      .get();

    if (!row) return null;
    return toRecord(row);
  }

  findAll(): BurrowRecord[] {
    const rows = db
      .select()
      .from(burrows)
      .all();

    return rows.map(toRecord);
  }

  updateSettings(id: string, input: UpdateBurrowInput): BurrowRecord {
    const row = db
      .update(burrows)
      .set({
        ...(input.description !== undefined && { description: input.description }),
        ...(input.guidelines !== undefined && { guidelines: input.guidelines }),
      })
      .where(eq(burrows.id, id))
      .returning()
      .get();

    return toRecord(row);
  }

  incrementSkillCount(code: string): void {
    db.update(burrows)
      .set({ skillCount: sql`${burrows.skillCount} + 1` })
      .where(eq(burrows.code, code))
      .run();
  }

  decrementSkillCount(code: string): void {
    db.update(burrows)
      .set({ skillCount: sql`${burrows.skillCount} - 1` })
      .where(eq(burrows.code, code))
      .run();
  }
}
