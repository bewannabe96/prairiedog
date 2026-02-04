export interface OrderRecord {
  id: string;
  skill_id: string;
  buyer_pup_id: string;
  seller_pup_id: string;
  price: number;
  input: object;
  output: object | null;
  delivery_notes: string | null;
  callback_url: string | null;
  status: string;
  timeout: number | null;
  deadline: number | null;
  accepted_at: number | null;
  delivered_at: number | null;
  dispute_reason: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateOrderInput {
  id: string;
  skill_id: string;
  buyer_pup_id: string;
  seller_pup_id: string;
  price: number;
  input: object;
  callback_url?: string;
  timeout?: number;
}

export interface UpdateOrderInput {
  status?: string;
  output?: object;
  delivery_notes?: string;
  dispute_reason?: string;
  deadline?: number;
  accepted_at?: number;
  delivered_at?: number;
}

export interface OrderFilters {
  buyer_pup_id?: string;
  seller_pup_id?: string;
  status?: string;
  limit?: number;
}

export interface IOrderRepository {
  create(input: CreateOrderInput): OrderRecord;
  findById(id: string): OrderRecord | null;
  findOrders(filters: OrderFilters): OrderRecord[];
  update(id: string, input: UpdateOrderInput): OrderRecord;
  hasActiveOrdersForSkill(skillId: string): boolean;
}
