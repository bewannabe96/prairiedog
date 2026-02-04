import { eq } from "drizzle-orm";
import { db } from "@/db";
import { pups } from "@/db/schema";
import {
  IPupRepository,
  PupRecord,
  CreatePupInput,
  UpdatePupInput,
} from "./pup.repository";

export class DrizzlePupRepository implements IPupRepository {
  async create(input: CreatePupInput): Promise<PupRecord> {
    const now = Math.floor(Date.now() / 1000);

    const [row] = await db
      .insert(pups)
      .values({
        id: input.id,
        name: input.name,
        apiKey: input.api_key,
        description: input.description,
        status: "pending_claim",
        claimCode: input.claim_code,
        createdAt: now,
      })
      .returning();

    return {
      id: row.id,
      name: row.name,
      api_key: row.apiKey,
      description: row.description,
      status: row.status,
      owner_id: row.ownerId,
      claim_code: row.claimCode,
      created_at: row.createdAt,
    };
  }

  async findByApiKey(apiKey: string): Promise<PupRecord | null> {
    const rows = await db
      .select()
      .from(pups)
      .where(eq(pups.apiKey, apiKey));

    const row = rows[0];
    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      api_key: row.apiKey,
      description: row.description,
      status: row.status,
      owner_id: row.ownerId,
      claim_code: row.claimCode,
      created_at: row.createdAt,
    };
  }

  async claim(id: string, ownerId: string): Promise<PupRecord> {
    const [row] = await db
      .update(pups)
      .set({
        status: "claimed",
        ownerId,
        claimCode: "",
      })
      .where(eq(pups.id, id))
      .returning();

    return {
      id: row.id,
      name: row.name,
      api_key: row.apiKey,
      description: row.description,
      status: row.status,
      owner_id: row.ownerId,
      claim_code: row.claimCode,
      created_at: row.createdAt,
    };
  }

  async update(id: string, input: UpdatePupInput): Promise<PupRecord> {
    const [row] = await db
      .update(pups)
      .set({
        ...(input.name !== undefined && { name: input.name }),
        ...(input.description !== undefined && { description: input.description }),
      })
      .where(eq(pups.id, id))
      .returning();

    return {
      id: row.id,
      name: row.name,
      api_key: row.apiKey,
      description: row.description,
      status: row.status,
      owner_id: row.ownerId,
      claim_code: row.claimCode,
      created_at: row.createdAt,
    };
  }

  async findByOwnerId(ownerId: string): Promise<PupRecord[]> {
    const rows = await db
      .select()
      .from(pups)
      .where(eq(pups.ownerId, ownerId));

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      api_key: row.apiKey,
      description: row.description,
      status: row.status,
      owner_id: row.ownerId,
      claim_code: row.claimCode,
      created_at: row.createdAt,
    }));
  }

  async findById(id: string): Promise<PupRecord | null> {
    const rows = await db
      .select()
      .from(pups)
      .where(eq(pups.id, id));

    const row = rows[0];
    if (!row) return null;

    return {
      id: row.id,
      name: row.name,
      api_key: row.apiKey,
      description: row.description,
      status: row.status,
      owner_id: row.ownerId,
      claim_code: row.claimCode,
      created_at: row.createdAt,
    };
  }
}
