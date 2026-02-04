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
  create(input: CreateBurrowInput): Promise<BurrowRecord>;
  findByCode(code: string): Promise<BurrowRecord | null>;
  findAll(): Promise<BurrowRecord[]>;
  updateSettings(id: string, input: UpdateBurrowInput): Promise<BurrowRecord>;
  incrementSkillCount(code: string): Promise<void>;
  decrementSkillCount(code: string): Promise<void>;
}
