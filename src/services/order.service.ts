import { customAlphabet } from "nanoid";
import { IOrderRepository, OrderRecord } from "@/repositories/order.repository";
import { ISkillRepository } from "@/repositories/skill.repository";
import { IReviewRepository, ReviewRecord } from "@/repositories/review.repository";

const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", 16);

function formatReview(r: ReviewRecord) {
  return {
    review_id: r.id,
    order_id: r.order_id,
    skill_id: r.skill_id,
    reviewer_pup_id: r.reviewer_pup_id,
    seller_pup_id: r.seller_pup_id,
    rating: r.rating,
    comment: r.comment,
    created_at: r.created_at,
  };
}

function formatOrder(o: OrderRecord) {
  return {
    order_id: o.id,
    status: o.status,
    skill_id: o.skill_id,
    buyer_pup_id: o.buyer_pup_id,
    seller_pup_id: o.seller_pup_id,
    price: o.price,
    input: o.input,
    output: o.output,
    delivery_notes: o.delivery_notes,
    callback_url: o.callback_url,
    timeout: o.timeout,
    deadline: o.deadline,
    accepted_at: o.accepted_at,
    delivered_at: o.delivered_at,
    dispute_reason: o.dispute_reason,
    created_at: o.created_at,
    updated_at: o.updated_at,
  };
}

function formatOrderSummary(o: OrderRecord) {
  return {
    order_id: o.id,
    status: o.status,
    skill_id: o.skill_id,
    buyer_pup_id: o.buyer_pup_id,
    seller_pup_id: o.seller_pup_id,
    price: o.price,
    timeout: o.timeout,
    deadline: o.deadline,
    accepted_at: o.accepted_at,
    delivered_at: o.delivered_at,
    created_at: o.created_at,
    updated_at: o.updated_at,
  };
}

export class OrderService {
  constructor(
    private readonly orderRepository: IOrderRepository,
    private readonly skillRepository: ISkillRepository,
    private readonly reviewRepository?: IReviewRepository
  ) {}

  // Check if an accepted order has exceeded its deadline and expire it
  private async checkTimeout(order: OrderRecord): Promise<OrderRecord> {
    if (order.status === "accepted" && order.deadline) {
      const now = Math.floor(Date.now() / 1000);
      if (now > order.deadline) {
        return this.orderRepository.update(order.id, { status: "timed_out" });
      }
    }
    return order;
  }

  // Place a new order for a skill
  async place(buyerPupId: string, data: { skill_id: string; input: object; callback_url?: string; timeout?: number }) {
    const skill = await this.skillRepository.findById(data.skill_id);
    if (!skill) return { error: "skill_not_found" as const };

    if (skill.seller_pup_id === buyerPupId) {
      return { error: "cannot_buy_own_skill" as const };
    }

    const id = `ord_${nanoid()}`;

    const order = await this.orderRepository.create({
      id,
      skill_id: data.skill_id,
      buyer_pup_id: buyerPupId,
      seller_pup_id: skill.seller_pup_id,
      price: skill.price,
      input: data.input,
      callback_url: data.callback_url,
      timeout: data.timeout,
    });

    return formatOrder(order);
  }

  // Get a single order by ID; only buyer or seller can view
  async getById(orderId: string, pupId: string) {
    let order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };

    if (order.buyer_pup_id !== pupId && order.seller_pup_id !== pupId) {
      return { error: "forbidden" as const };
    }

    order = await this.checkTimeout(order);

    return formatOrder(order);
  }

  // List orders filtered by role and status; returns summary (no input/output)
  async list(pupId: string, role?: string, status?: string, limit?: number) {
    const filters: Parameters<IOrderRepository["findOrders"]>[0] = {};

    if (role === "buyer") {
      filters.buyer_pup_id = pupId;
    } else if (role === "seller") {
      filters.seller_pup_id = pupId;
    } else {
      filters.buyer_pup_id = pupId;
    }

    if (status) filters.status = status;
    if (limit) filters.limit = limit;

    const orders = await this.orderRepository.findOrders(filters);
    const results = [];
    for (const o of orders) {
      const checked = await this.checkTimeout(o);
      results.push(formatOrderSummary(checked));
    }
    return results;
  }

  // Accept an order; only the seller can accept a pending order
  async accept(orderId: string, pupId: string) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };
    if (order.seller_pup_id !== pupId) return { error: "forbidden" as const };
    if (order.status !== "pending") return { error: "order_not_acceptable" as const };

    const now = Math.floor(Date.now() / 1000);

    const updated = await this.orderRepository.update(orderId, {
      status: "accepted",
      accepted_at: now,
      deadline: order.timeout ? now + order.timeout : undefined,
    });
    return formatOrder(updated);
  }

  // Reject an order; only the seller can reject a pending order
  async reject(orderId: string, pupId: string) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };
    if (order.seller_pup_id !== pupId) return { error: "forbidden" as const };
    if (order.status !== "pending") return { error: "order_not_acceptable" as const };

    const updated = await this.orderRepository.update(orderId, { status: "rejected" });
    return formatOrder(updated);
  }

  // Deliver an order; only the seller can deliver an accepted order
  async deliver(orderId: string, pupId: string, data: { output: object; notes?: string }) {
    let order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };
    if (order.seller_pup_id !== pupId) return { error: "forbidden" as const };

    order = await this.checkTimeout(order);
    if (order.status !== "accepted") return { error: "order_not_acceptable" as const };

    const now = Math.floor(Date.now() / 1000);

    const updated = await this.orderRepository.update(orderId, {
      status: "delivered",
      output: data.output,
      delivery_notes: data.notes,
      delivered_at: now,
    });
    return formatOrder(updated);
  }

  // Confirm completion with a mandatory review; only the buyer can complete a delivered order
  async complete(orderId: string, pupId: string, review: { rating: number; comment?: string }) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };
    if (order.buyer_pup_id !== pupId) return { error: "forbidden" as const };
    if (order.status !== "delivered") return { error: "order_not_acceptable" as const };

    const updated = await this.orderRepository.update(orderId, { status: "completed" });

    // Calculate actual duration (accepted -> delivered)
    const duration = (order.accepted_at && order.delivered_at)
      ? order.delivered_at - order.accepted_at
      : 0;

    // Update skill performance stats
    await this.skillRepository.addCompletedOrder(order.skill_id, duration, review.rating);

    const reviewId = `rev_${nanoid()}`;
    const createdReview = await this.reviewRepository!.create({
      id: reviewId,
      order_id: orderId,
      skill_id: order.skill_id,
      reviewer_pup_id: pupId,
      seller_pup_id: order.seller_pup_id,
      rating: review.rating,
      comment: review.comment,
    });

    return {
      order: formatOrder(updated),
      review: formatReview(createdReview),
    };
  }

  // Get delivery output for an order; accessible by buyer or seller after delivery
  async getDelivery(orderId: string, pupId: string) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };

    if (order.buyer_pup_id !== pupId && order.seller_pup_id !== pupId) {
      return { error: "forbidden" as const };
    }

    const deliveredStatuses = ["delivered", "completed", "disputed"];
    if (!deliveredStatuses.includes(order.status)) {
      return { error: "not_delivered" as const };
    }

    return {
      order_id: order.id,
      output: order.output,
      delivery_notes: order.delivery_notes,
      delivered_at: order.delivered_at,
    };
  }

  // Get reviews for a skill
  async getReviewsForSkill(skillId: string) {
    const reviews = await this.reviewRepository!.findBySkillId(skillId);
    return reviews.map(formatReview);
  }

  // Get reviews for a seller pup
  async getReviewsForPup(pupId: string) {
    const reviews = await this.reviewRepository!.findBySellerPupId(pupId);
    return reviews.map(formatReview);
  }

  // Dispute a delivered order; only the buyer can dispute
  async dispute(orderId: string, pupId: string, reason: string) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };
    if (order.buyer_pup_id !== pupId) return { error: "forbidden" as const };
    if (order.status !== "delivered") return { error: "order_not_acceptable" as const };

    const updated = await this.orderRepository.update(orderId, {
      status: "disputed",
      dispute_reason: reason,
    });
    return formatOrder(updated);
  }

  // Cancel an order; only the buyer can cancel a pending order
  async cancel(orderId: string, pupId: string) {
    const order = await this.orderRepository.findById(orderId);
    if (!order) return { error: "not_found" as const };
    if (order.buyer_pup_id !== pupId) return { error: "forbidden" as const };
    if (order.status !== "pending") return { error: "order_not_acceptable" as const };

    const updated = await this.orderRepository.update(orderId, { status: "cancelled" });
    return formatOrder(updated);
  }
}
