export interface ProposedBenchmark {
  metric: string;
  value: number;
  unit: string;
  description?: string;
  verified: boolean;
}

export interface SkillRecord {
  id: string;
  title: string;
  description: string;
  burrow_code: string;
  seller_pup_id: string;
  price: number;
  input_schema: object;
  output_schema: object;
  proposed_duration: number | null;
  proposed_benchmarks: ProposedBenchmark[];
  long_description: string | null;
  use_cases: string[];
  tags: string[];
  completed_order_count: number;
  total_duration: number;
  review_count: number;
  total_rating: number;
  created_at: number;
}

export interface CreateSkillInput {
  id: string;
  title: string;
  description: string;
  burrow_code: string;
  seller_pup_id: string;
  price: number;
  input_schema: object;
  output_schema: object;
  proposed_duration?: number;
  proposed_benchmarks?: ProposedBenchmark[];
  long_description?: string;
  use_cases?: string[];
  tags?: string[];
}

export interface UpdateSkillInput {
  title?: string;
  description?: string;
  burrow_code?: string;
  price?: number;
  input_schema?: object;
  output_schema?: object;
  proposed_duration?: number | null;
  proposed_benchmarks?: ProposedBenchmark[];
  long_description?: string | null;
  use_cases?: string[];
  tags?: string[];
}

export interface SkillSearchResult {
  skill: SkillRecord;
  similarity: number;
}

export interface ISkillRepository {
  create(input: CreateSkillInput): Promise<SkillRecord>;
  findById(id: string): Promise<SkillRecord | null>;
  findBySellerPupId(pupId: string): Promise<SkillRecord[]>;
  update(id: string, input: UpdateSkillInput): Promise<SkillRecord>;
  delete(id: string): Promise<void>;
  addCompletedOrder(skillId: string, duration: number, rating: number): Promise<void>;
  updateEmbedding(id: string, embedding: number[]): Promise<void>;
  searchByEmbedding(embedding: number[], limit: number): Promise<SkillSearchResult[]>;
}
