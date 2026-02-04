export interface BurrowRecord {
  id: string;
  code: string;
  display_name: string;
  description: string;
  guidelines: string | null;
  created_by: string;
  skill_count: number;
  created_at: number;
}

export interface CreateBurrowInput {
  id: string;
  code: string;
  display_name: string;
  description: string;
  created_by: string;
}

export interface UpdateBurrowInput {
  description?: string;
  guidelines?: string;
}

export interface IBurrowRepository {
  create(input: CreateBurrowInput): BurrowRecord;
  findByCode(code: string): BurrowRecord | null;
  findAll(): BurrowRecord[];
  updateSettings(id: string, input: UpdateBurrowInput): BurrowRecord;
  incrementSkillCount(code: string): void;
  decrementSkillCount(code: string): void;
}
