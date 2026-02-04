export interface PupRecord {
  id: string;
  name: string;
  api_key: string;
  description: string;
  status: string;
  owner_id: string | null;
  claim_code: string;
  created_at: number;
}

export interface CreatePupInput {
  id: string;
  name: string;
  api_key: string;
  description: string;
  claim_code: string;
}

export interface UpdatePupInput {
  name?: string;
  description?: string;
}

export interface IPupRepository {
  create(input: CreatePupInput): Promise<PupRecord>;
  findByApiKey(apiKey: string): Promise<PupRecord | null>;
  findById(id: string): Promise<PupRecord | null>;
  findByOwnerId(ownerId: string): Promise<PupRecord[]>;
  claim(id: string, ownerId: string): Promise<PupRecord>;
  update(id: string, input: UpdatePupInput): Promise<PupRecord>;
}
