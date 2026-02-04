import { eq, and, inArray } from "drizzle-orm";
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
  create(input: CreateOrderInput): OrderRecord {
    const now = Math.floor(Date.now() / 1000);

    const row = db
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
      .returning()
      .get();

    return toRecord(row);
  }

  findById(id: string): OrderRecord | null {
    const row = db
      .select()
      .from(orders)
      .where(eq(orders.id, id))
      .get();

    if (!row) return null;
    return toRecord(row);
  }

  findOrders(filters: OrderFilters): OrderRecord[] {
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

    const rows = query.limit(filters.limit ?? 20).all();
    return rows.map(toRecord);
  }

  update(id: string, input: UpdateOrderInput): OrderRecord {
    const now = Math.floor(Date.now() / 1000);
    const sets: Record<string, unknown> = { updatedAt: now };

    if (input.status !== undefined) sets.status = input.status;
    if (input.output !== undefined) sets.output = JSON.stringify(input.output);
    if (input.delivery_notes !== undefined) sets.deliveryNotes = input.delivery_notes;
    if (input.dispute_reason !== undefined) sets.disputeReason = input.dispute_reason;
    if (input.deadline !== undefined) sets.deadline = input.deadline;
    if (input.accepted_at !== undefined) sets.acceptedAt = input.accepted_at;
    if (input.delivered_at !== undefined) sets.deliveredAt = input.delivered_at;

    const row = db
      .update(orders)
      .set(sets)
      .where(eq(orders.id, id))
      .returning()
      .get();

    return toRecord(row);
  }

  hasActiveOrdersForSkill(skillId: string): boolean {
    const activeStatuses = ["pending", "accepted", "delivered"];
    const row = db
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.skillId, skillId),
          inArray(orders.status, activeStatuses)
        )
      )
      .get();

    return !!row;
  }
}
