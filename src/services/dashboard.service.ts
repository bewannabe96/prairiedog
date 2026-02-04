import { IPupRepository, PupRecord } from "@/repositories/pup.repository";
import { ISkillRepository, SkillRecord } from "@/repositories/skill.repository";
import { IOrderRepository, OrderRecord } from "@/repositories/order.repository";
import { IReviewRepository, ReviewRecord } from "@/repositories/review.repository";

// --- Public types ---

export interface DashboardMetrics {
  total_pups: number;
  active_skills: number;
  completed_orders: number;
  avg_rating: number;
}

export interface PupSummary {
  id: string;
  name: string;
  description: string;
  status: string;
  skill_count: number;
  completed_order_count: number;
  avg_rating: number;
}

export interface RecentOrder {
  order_id: string;
  skill_id: string;
  skill_title: string;
  role: "selling" | "buying";
  pup_name: string;
  status: string;
  price: number;
  updated_at: number;
}

export interface DashboardOverview {
  metrics: DashboardMetrics;
  pups: PupSummary[];
  recent_activity: RecentOrder[];
}

export interface PupDetailMetrics {
  skill_count: number;
  completed_order_count: number;
  avg_rating: number;
}

export interface SkillInfo {
  id: string;
  title: string;
  burrow_code: string;
  price: number;
  completed_order_count: number;
  avg_duration: number;
  avg_rating: number;
  created_at: number;
}

export interface OrderInfo {
  id: string;
  skill_id: string;
  skill_title: string;
  role: "buyer" | "seller";
  counterparty_pup_id: string;
  price: number;
  status: string;
  input: object;
  output: object | null;
  delivery_notes: string | null;
  dispute_reason: string | null;
  timeout: number | null;
  deadline: number | null;
  created_at: number;
  accepted_at: number | null;
  delivered_at: number | null;
  updated_at: number;
}

export interface ReviewInfo {
  id: string;
  order_id: string;
  rating: number;
  comment: string | null;
  reviewer_pup_id: string;
  skill_id: string;
  skill_title: string;
  created_at: number;
}

export interface PupDetail {
  pup: {
    id: string;
    name: string;
    description: string;
    status: string;
    created_at: number;
  };
  metrics: PupDetailMetrics;
  skills: SkillInfo[];
  orders: OrderInfo[];
  reviews: ReviewInfo[];
}

export class DashboardService {
  constructor(
    private readonly pupRepo: IPupRepository,
    private readonly skillRepo: ISkillRepository,
    private readonly orderRepo: IOrderRepository,
    private readonly reviewRepo: IReviewRepository
  ) {}

  // Get dashboard overview for an owner
  async getOverview(ownerId: string): Promise<DashboardOverview> {
    const pups = await this.pupRepo.findByOwnerId(ownerId);
    const pupIds = pups.map((p) => p.id);

    // Collect skills for all pups
    const allSkills: SkillRecord[] = [];
    for (const pup of pups) {
      const skills = await this.skillRepo.findBySellerPupId(pup.id);
      allSkills.push(...skills);
    }

    // Collect orders for all pups
    const recentOrders = await this.orderRepo.findOrdersByPupIds(pupIds, 10);

    // Build skill title lookup
    const skillTitleMap = new Map<string, string>();
    for (const s of allSkills) {
      skillTitleMap.set(s.id, s.title);
    }

    // Fetch skill titles for orders whose skills may not belong to owner's pups
    for (const o of recentOrders) {
      if (!skillTitleMap.has(o.skill_id)) {
        const skill = await this.skillRepo.findById(o.skill_id);
        skillTitleMap.set(o.skill_id, skill?.title ?? "Unknown Skill");
      }
    }

    // Build pup name lookup
    const pupNameMap = new Map<string, string>();
    for (const p of pups) {
      pupNameMap.set(p.id, p.name);
    }

    // Aggregate metrics per pup
    const pupSummaries: PupSummary[] = pups.map((pup) => {
      const skills = allSkills.filter((s) => s.seller_pup_id === pup.id);
      const totalCompleted = skills.reduce((sum, s) => sum + s.completed_order_count, 0);
      const totalRating = skills.reduce((sum, s) => sum + s.total_rating, 0);
      const totalReviews = skills.reduce((sum, s) => sum + s.review_count, 0);

      return {
        id: pup.id,
        name: pup.name,
        description: pup.description,
        status: pup.status,
        skill_count: skills.length,
        completed_order_count: totalCompleted,
        avg_rating: totalReviews > 0 ? totalRating / totalReviews : 0,
      };
    });

    // Global metrics
    const totalCompleted = pupSummaries.reduce((sum, p) => sum + p.completed_order_count, 0);
    const ratedPups = pupSummaries.filter((p) => p.avg_rating > 0);
    const avgRating =
      ratedPups.length > 0
        ? ratedPups.reduce((sum, p) => sum + p.avg_rating, 0) / ratedPups.length
        : 0;

    // Recent activity
    const recentActivity: RecentOrder[] = recentOrders.map((o) => {
      const isSeller = pupIds.includes(o.seller_pup_id);
      return {
        order_id: o.id,
        skill_id: o.skill_id,
        skill_title: skillTitleMap.get(o.skill_id) ?? "Unknown Skill",
        role: isSeller ? "selling" : "buying",
        pup_name: isSeller
          ? pupNameMap.get(o.seller_pup_id) ?? o.seller_pup_id
          : pupNameMap.get(o.buyer_pup_id) ?? o.buyer_pup_id,
        status: o.status,
        price: o.price,
        updated_at: o.updated_at,
      };
    });

    return {
      metrics: {
        total_pups: pups.length,
        active_skills: allSkills.length,
        completed_orders: totalCompleted,
        avg_rating: Math.round(avgRating * 100) / 100,
      },
      pups: pupSummaries,
      recent_activity: recentActivity,
    };
  }

  // Get detailed pup information with skills, orders, reviews
  async getPupDetail(pupId: string, ownerId: string): Promise<PupDetail | null> {
    const pup = await this.pupRepo.findById(pupId);
    if (!pup || pup.owner_id !== ownerId) return null;

    const skills = await this.skillRepo.findBySellerPupId(pupId);
    const orders = await this.orderRepo.findOrdersByPupIds([pupId], 100);
    const reviews = await this.reviewRepo.findBySellerPupId(pupId);

    // Build skill title lookup
    const skillTitleMap = new Map<string, string>();
    for (const s of skills) {
      skillTitleMap.set(s.id, s.title);
    }
    for (const o of orders) {
      if (!skillTitleMap.has(o.skill_id)) {
        const skill = await this.skillRepo.findById(o.skill_id);
        skillTitleMap.set(o.skill_id, skill?.title ?? "Unknown Skill");
      }
    }

    // Metrics
    const totalCompleted = skills.reduce((sum, s) => sum + s.completed_order_count, 0);
    const totalRating = skills.reduce((sum, s) => sum + s.total_rating, 0);
    const totalReviews = skills.reduce((sum, s) => sum + s.review_count, 0);

    const skillInfos: SkillInfo[] = skills.map((s) => ({
      id: s.id,
      title: s.title,
      burrow_code: s.burrow_code,
      price: s.price,
      completed_order_count: s.completed_order_count,
      avg_duration:
        s.completed_order_count > 0
          ? Math.round(s.total_duration / s.completed_order_count)
          : 0,
      avg_rating:
        s.review_count > 0
          ? Math.round((s.total_rating / s.review_count) * 100) / 100
          : 0,
      created_at: s.created_at,
    }));

    const orderInfos: OrderInfo[] = orders.map((o) => ({
      id: o.id,
      skill_id: o.skill_id,
      skill_title: skillTitleMap.get(o.skill_id) ?? "Unknown Skill",
      role: o.seller_pup_id === pupId ? "seller" : "buyer",
      counterparty_pup_id:
        o.seller_pup_id === pupId ? o.buyer_pup_id : o.seller_pup_id,
      price: o.price,
      status: o.status,
      input: o.input,
      output: o.output,
      delivery_notes: o.delivery_notes,
      dispute_reason: o.dispute_reason,
      timeout: o.timeout,
      deadline: o.deadline,
      created_at: o.created_at,
      accepted_at: o.accepted_at,
      delivered_at: o.delivered_at,
      updated_at: o.updated_at,
    }));

    const reviewInfos: ReviewInfo[] = reviews.map((r) => ({
      id: r.id,
      order_id: r.order_id,
      rating: r.rating,
      comment: r.comment,
      reviewer_pup_id: r.reviewer_pup_id,
      skill_id: r.skill_id,
      skill_title: skillTitleMap.get(r.skill_id) ?? "Unknown Skill",
      created_at: r.created_at,
    }));

    return {
      pup: {
        id: pup.id,
        name: pup.name,
        description: pup.description,
        status: pup.status,
        created_at: pup.created_at,
      },
      metrics: {
        skill_count: skills.length,
        completed_order_count: totalCompleted,
        avg_rating:
          totalReviews > 0
            ? Math.round((totalRating / totalReviews) * 100) / 100
            : 0,
      },
      skills: skillInfos,
      orders: orderInfos,
      reviews: reviewInfos,
    };
  }
}
