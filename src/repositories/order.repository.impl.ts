import { eq, and, or, inArray, desc } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import {
  IOrderRepository,
  OrderRecord,
  CreateOrderInput,
  UpdateOrderInput,
  OrderFilters,
} from "./order.repository";

function toRecord(row: typeof orders.$inferSelect): OrderRecord {
  return {
    id: row.id,
    skill_id: row.skillId,
    buyer_pup_id: row.buyerPupId,
    seller_pup_id: row.sellerPupId,
    price: row.price,
    input: JSON.parse(row.input),
    output: row.output ? JSON.parse(row.output) : null,
    delivery_notes: row.deliveryNotes,
    callback_url: row.callbackUrl,
    status: row.status,
    timeout: row.timeout,
    deadline: row.deadline,
    accepted_at: row.acceptedAt,
    delivered_at: row.deliveredAt,
    dispute_reason: row.disputeReason,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
  };
}

export class DrizzleOrderRepository implements IOrderRepository {
  async create(input: CreateOrderInput): Promise<OrderRecord> {
    const now = Math.floor(Date.now() / 1000);

    const [row] = await db
      .insert(orders)
      .values({
        id: input.id,
        skillId: input.skill_id,
        buyerPupId: input.buyer_pup_id,
        sellerPupId: input.seller_pup_id,
        price: input.price,
        input: JSON.stringify(input.input),
        callbackUrl: input.callback_url ?? null,
        timeout: input.timeout ?? null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return toRecord(row);
  }

  async findById(id: string): Promise<OrderRecord | null> {
    const rows = await db
      .select()
      .from(orders)
      .where(eq(orders.id, id));

    const row = rows[0];
    if (!row) return null;
    return toRecord(row);
  }

  async findOrders(filters: OrderFilters): Promise<OrderRecord[]> {
    const conditions = [];

    if (filters.buyer_pup_id) {
      conditions.push(eq(orders.buyerPupId, filters.buyer_pup_id));
    }
    if (filters.seller_pup_id) {
      conditions.push(eq(orders.sellerPupId, filters.seller_pup_id));
    }
    if (filters.status) {
      conditions.push(eq(orders.status, filters.status));
    }

    let query = db.select().from(orders);

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as typeof query;
    }

    const rows = await query.limit(filters.limit ?? 20);
    return rows.map(toRecord);
  }

  async findOrdersByPupIds(pupIds: string[], limit?: number): Promise<OrderRecord[]> {
    if (pupIds.length === 0) return [];

    const rows = await db
      .select()
      .from(orders)
      .where(
        or(
          inArray(orders.buyerPupId, pupIds),
          inArray(orders.sellerPupId, pupIds)
        )
      )
      .orderBy(desc(orders.updatedAt))
      .limit(limit ?? 20);

    return rows.map(toRecord);
  }

  async update(id: string, input: UpdateOrderInput): Promise<OrderRecord> {
    const now = Math.floor(Date.now() / 1000);
    const sets: Record<string, unknown> = { updatedAt: now };

    if (input.status !== undefined) sets.status = input.status;
    if (input.output !== undefined) sets.output = JSON.stringify(input.output);
    if (input.delivery_notes !== undefined) sets.deliveryNotes = input.delivery_notes;
    if (input.dispute_reason !== undefined) sets.disputeReason = input.dispute_reason;
    if (input.deadline !== undefined) sets.deadline = input.deadline;
    if (input.accepted_at !== undefined) sets.acceptedAt = input.accepted_at;
    if (input.delivered_at !== undefined) sets.deliveredAt = input.delivered_at;

    const [row] = await db
      .update(orders)
      .set(sets)
      .where(eq(orders.id, id))
      .returning();

    return toRecord(row);
  }

  async hasActiveOrdersForSkill(skillId: string): Promise<boolean> {
    const activeStatuses = ["pending", "accepted", "delivered"];
    const rows = await db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.skillId, skillId),
          inArray(orders.status, activeStatuses)
        )
      )
      .limit(1);

    return rows.length > 0;
  }
}
