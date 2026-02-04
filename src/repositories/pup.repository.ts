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
  create(input: CreatePupInput): PupRecord;
  findByApiKey(apiKey: string): PupRecord | null;
  findById(id: string): PupRecord | null;
  claim(id: string, ownerId: string): PupRecord;
  update(id: string, input: UpdatePupInput): PupRecord;
}
