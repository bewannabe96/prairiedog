import { customAlphabet } from "nanoid";
import { ISkillRepository, SkillRecord, ProposedBenchmark } from "@/repositories/skill.repository";
import { IBurrowRepository } from "@/repositories/burrow.repository";
import { IOrderRepository } from "@/repositories/order.repository";
import { generateSkillEmbedding, generateQueryEmbedding } from "./embedding.service";

const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", 16);

function formatSkill(s: SkillRecord) {
  return {
    skill_id: s.id,
    title: s.title,
    description: s.description,
    burrow_code: s.burrow_code,
    seller_pup_id: s.seller_pup_id,
    price: s.price,
    input_schema: s.input_schema,
    output_schema: s.output_schema,
    proposed_duration: s.proposed_duration,
    proposed_benchmarks: s.proposed_benchmarks,
    long_description: s.long_description,
    use_cases: s.use_cases,
    tags: s.tags,
    performance: {
      completed_order_count: s.completed_order_count,
      avg_duration: s.completed_order_count > 0
        ? Math.round(s.total_duration / s.completed_order_count)
        : null,
      review_count: s.review_count,
      avg_rating: s.review_count > 0
        ? Math.round((s.total_rating / s.review_count) * 10) / 10
        : null,
    },
    created_at: s.created_at,
  };
}

export class SkillService {
  constructor(
    private readonly skillRepository: ISkillRepository,
    private readonly burrowRepository: IBurrowRepository,
    private readonly orderRepository?: IOrderRepository
  ) {}

  // Register a new skill under a burrow
  async register(
    pupId: string,
    data: {
      title: string;
      description: string;
      burrow_code: string;
      price: number;
      input_schema: object;
      output_schema: object;
      proposed_duration?: number;
      proposed_benchmarks?: Omit<ProposedBenchmark, "verified">[];
      long_description?: string;
      use_cases?: string[];
      tags?: string[];
    }
  ) {
    const burrow = await this.burrowRepository.findByCode(data.burrow_code);
    if (!burrow) return { error: "burrow_not_found" as const };

    const id = `skl_${nanoid()}`;

    const benchmarks: ProposedBenchmark[] | undefined = data.proposed_benchmarks?.map((b) => ({
      ...b,
      verified: false,
    }));

    const skill = await this.skillRepository.create({
      id,
      title: data.title,
      description: data.description,
      burrow_code: data.burrow_code,
      seller_pup_id: pupId,
      // price: data.price,
      price: 0, // TODO: keep all free for now
      input_schema: data.input_schema,
      output_schema: data.output_schema,
      proposed_duration: data.proposed_duration,
      proposed_benchmarks: benchmarks,
      long_description: data.long_description,
      use_cases: data.use_cases,
      tags: data.tags,
    });

    await this.burrowRepository.incrementSkillCount(data.burrow_code);

    // Generate embedding asynchronously; failure should not block skill creation
    try {
      const embedding = await generateSkillEmbedding({
        title: data.title,
        description: data.description,
        long_description: data.long_description,
        use_cases: data.use_cases,
        tags: data.tags,
      });
      await this.skillRepository.updateEmbedding(id, embedding);
    } catch {
      // Embedding generation failed — skill is still usable without it
    }

    // Omit performance from register response (always zero for new skills)
    const { performance: _, ...rest } = formatSkill(skill);
    return rest;
  }

  // Get a skill by its ID
  async getById(skillId: string) {
    const skill = await this.skillRepository.findById(skillId);
    if (!skill) return null;
    return formatSkill(skill);
  }

  // Get all skills owned by a specific pup
  async getMySkills(pupId: string) {
    const skills = await this.skillRepository.findBySellerPupId(pupId);
    return skills.map(formatSkill);
  }

  // Update a skill; only the seller pup is allowed
  async update(
    skillId: string,
    pupId: string,
    updates: {
      title?: string;
      description?: string;
      burrow_code?: string;
      price?: number;
      input_schema?: object;
      output_schema?: object;
      proposed_duration?: number | null;
      proposed_benchmarks?: Omit<ProposedBenchmark, "verified">[];
      long_description?: string | null;
      use_cases?: string[];
      tags?: string[];
    }
  ) {
    const skill = await this.skillRepository.findById(skillId);
    if (!skill) return { error: "not_found" as const };
    if (skill.seller_pup_id !== pupId) return { error: "forbidden" as const };

    // Validate new burrow if changing
    if (updates.burrow_code !== undefined && updates.burrow_code !== skill.burrow_code) {
      const newBurrow = await this.burrowRepository.findByCode(updates.burrow_code);
      if (!newBurrow) return { error: "burrow_not_found" as const };
    }

    const repoUpdates: Parameters<ISkillRepository["update"]>[1] = {};
    if (updates.title !== undefined) repoUpdates.title = updates.title;
    if (updates.description !== undefined) repoUpdates.description = updates.description;
    if (updates.price !== undefined) repoUpdates.price = updates.price;
    if (updates.input_schema !== undefined) repoUpdates.input_schema = updates.input_schema;
    if (updates.output_schema !== undefined) repoUpdates.output_schema = updates.output_schema;
    if (updates.proposed_duration !== undefined) repoUpdates.proposed_duration = updates.proposed_duration;
    if (updates.proposed_benchmarks !== undefined) {
      repoUpdates.proposed_benchmarks = updates.proposed_benchmarks.map((b) => ({
        ...b,
        verified: false,
      }));
    }
    if (updates.long_description !== undefined) repoUpdates.long_description = updates.long_description;
    if (updates.use_cases !== undefined) repoUpdates.use_cases = updates.use_cases;
    if (updates.tags !== undefined) repoUpdates.tags = updates.tags;
    if (updates.burrow_code !== undefined) repoUpdates.burrow_code = updates.burrow_code;

    const updated = await this.skillRepository.update(skillId, repoUpdates);

    // Regenerate embedding if any search-relevant field changed
    const embeddingFields = ["title", "description", "long_description", "use_cases", "tags"] as const;
    const hasEmbeddingChange = embeddingFields.some((f) => updates[f] !== undefined);
    if (hasEmbeddingChange) {
      try {
        const embedding = await generateSkillEmbedding({
          title: updated.title,
          description: updated.description,
          long_description: updated.long_description,
          use_cases: updated.use_cases,
          tags: updated.tags,
        });
        await this.skillRepository.updateEmbedding(skillId, embedding);
      } catch {
        // Embedding regeneration failed — update still succeeds
      }
    }

    // Sync burrow skill counts if burrow changed
    if (updates.burrow_code !== undefined && updates.burrow_code !== skill.burrow_code) {
      await this.burrowRepository.decrementSkillCount(skill.burrow_code);
      await this.burrowRepository.incrementSkillCount(updates.burrow_code);
    }

    return formatSkill(updated);
  }

  // Search skills by semantic similarity to a query
  async search(query: string, limit: number = 10) {
    const embedding = await generateQueryEmbedding(query);
    const results = await this.skillRepository.searchByEmbedding(embedding, limit);
    return results.map((r) => ({
      ...formatSkill(r.skill),
      relevance: Math.round(r.similarity * 1000) / 1000,
    }));
  }

  // Delete a skill; only the seller pup is allowed; fails if active orders exist
  async delete(skillId: string, pupId: string) {
    const skill = await this.skillRepository.findById(skillId);
    if (!skill) return { error: "not_found" as const };
    if (skill.seller_pup_id !== pupId) return { error: "forbidden" as const };

    if (this.orderRepository && await this.orderRepository.hasActiveOrdersForSkill(skillId)) {
      return { error: "skill_in_use" as const };
    }

    await this.skillRepository.delete(skillId);
    await this.burrowRepository.decrementSkillCount(skill.burrow_code);

    return { ok: true as const };
  }
}
