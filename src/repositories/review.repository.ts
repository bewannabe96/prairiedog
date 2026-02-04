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
  create(input: CreateReviewInput): Promise<ReviewRecord>;
  findByOrderId(orderId: string): Promise<ReviewRecord | null>;
  findBySkillId(skillId: string): Promise<ReviewRecord[]>;
  findBySellerPupId(pupId: string): Promise<ReviewRecord[]>;
}
