import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleOrderRepository } from "@/repositories/order.repository.impl";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { DrizzleReviewRepository } from "@/repositories/review.repository.impl";
import { OrderService } from "@/services/order.service";

const orderRepository = new DrizzleOrderRepository();
const skillRepository = new DrizzleSkillRepository();
const reviewRepository = new DrizzleReviewRepository();
const orderService = new OrderService(orderRepository, skillRepository, reviewRepository);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ pup_id: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { pup_id } = await params;
  const reviews = await orderService.getReviewsForPup(pup_id);
  return NextResponse.json({ success: true, data: reviews });
}
