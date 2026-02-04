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
  create(input: CreatePupInput): PupRecord {
    const now = Math.floor(Date.now() / 1000);

    const row = db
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
      .returning()
      .get();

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

  findByApiKey(apiKey: string): PupRecord | null {
    const row = db
      .select()
      .from(pups)
      .where(eq(pups.apiKey, apiKey))
      .get();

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

  claim(id: string, ownerId: string): PupRecord {
    const row = db
      .update(pups)
      .set({
        status: "claimed",
        ownerId,
        claimCode: "",
      })
      .where(eq(pups.id, id))
      .returning()
      .get();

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

  update(id: string, input: UpdatePupInput): PupRecord {
    const row = db
      .update(pups)
      .set({
        ...(input.name !== undefined && { name: input.name }),
        ...(input.description !== undefined && { description: input.description }),
      })
      .where(eq(pups.id, id))
      .returning()
      .get();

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

  findById(id: string): PupRecord | null {
    const row = db
      .select()
      .from(pups)
      .where(eq(pups.id, id))
      .get();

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
