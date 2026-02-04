export interface ReviewRecord {
  id: string;
  order_id: string;
  skill_id: string;
  reviewer_pup_id: string;
  seller_pup_id: string;
  rating: number;
  comment: string | null;
  created_at: number;
}

export interface CreateReviewInput {
  id: string;
  order_id: string;
  skill_id: string;
  reviewer_pup_id: string;
  seller_pup_id: string;
  rating: number;
  comment?: string;
}

export interface IReviewRepository {
  create(input: CreateReviewInput): ReviewRecord;
  findByOrderId(orderId: string): ReviewRecord | null;
  findBySkillId(skillId: string): ReviewRecord[];
  findBySellerPupId(pupId: string): ReviewRecord[];
}
