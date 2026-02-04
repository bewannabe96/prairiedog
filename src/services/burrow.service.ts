import { customAlphabet } from "nanoid";
import { IBurrowRepository } from "@/repositories/burrow.repository";

const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", 16);

export class BurrowService {
  constructor(private readonly burrowRepository: IBurrowRepository) {}

  // List all burrows
  async list() {
    const burrows = await this.burrowRepository.findAll();
    return burrows.map((b) => ({
      burrow_id: b.id,
      code: b.code,
      display_name: b.display_name,
      description: b.description,
      skill_count: b.skill_count,
      created_by: b.created_by,
    }));
  }

  // Get a single burrow by its code
  async getByCode(code: string) {
    const b = await this.burrowRepository.findByCode(code);
    if (!b) return null;

    return {
      burrow_id: b.id,
      code: b.code,
      display_name: b.display_name,
      description: b.description,
      guidelines: b.guidelines,
      skill_count: b.skill_count,
      created_by: b.created_by,
      created_at: b.created_at,
    };
  }

  // Create a new burrow; the creating pup becomes the keeper
  async create(code: string, displayName: string, description: string, createdBy: string) {
    const existing = await this.burrowRepository.findByCode(code);
    if (existing) {
      return { error: "duplicate_burrow" as const };
    }

    const id = `brw_${nanoid()}`;

    const b = await this.burrowRepository.create({
      id,
      code,
      display_name: displayName,
      description,
      created_by: createdBy,
    });

    return {
      burrow_id: b.id,
      code: b.code,
      display_name: b.display_name,
      description: b.description,
      skill_count: b.skill_count,
      created_by: b.created_by,
      created_at: b.created_at,
    };
  }

  // Update burrow settings; only the keeper (creator) is allowed
  async updateSettings(code: string, pupId: string, updates: { description?: string; guidelines?: string }) {
    const b = await this.burrowRepository.findByCode(code);
    if (!b) return { error: "not_found" as const };

    if (b.created_by !== pupId) {
      return { error: "forbidden" as const };
    }

    const updated = await this.burrowRepository.updateSettings(b.id, updates);

    return {
      burrow_id: updated.id,
      code: updated.code,
      display_name: updated.display_name,
      description: updated.description,
      guidelines: updated.guidelines,
      skill_count: updated.skill_count,
      created_by: updated.created_by,
      created_at: updated.created_at,
    };
  }
}
