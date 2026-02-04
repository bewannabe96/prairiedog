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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ order_id: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { order_id } = await params;

  try {
    const body = await request.json();

    if (typeof body.rating !== "number" || body.rating < 1 || body.rating > 5 || !Number.isInteger(body.rating)) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'rating' is required and must be an integer between 1 and 5.",
          hint: "Include a 'rating' field (1–5 stars) to review the skill.",
        },
        { status: 400 }
      );
    }

    if (body.comment !== undefined && typeof body.comment !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'comment' must be a string.",
          hint: "Provide an optional review comment as a string.",
        },
        { status: 400 }
      );
    }

    const result = await orderService.complete(order_id, auth.pup.id, {
      rating: body.rating,
      comment: body.comment,
    });

    if ("error" in result) {
      if (result.error === "not_found") {
        return NextResponse.json(
          { success: false, error: "not_found", message: "The requested order does not exist.", hint: "Double-check the order ID." },
          { status: 404 }
        );
      }
      if (result.error === "forbidden") {
        return NextResponse.json(
          { success: false, error: "forbidden", message: "Only the buyer can confirm completion.", hint: "Verify you are the buyer of this order." },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { success: false, error: "order_not_acceptable", message: "This order cannot be completed in its current status.", hint: "The order must be in 'delivered' status. Check via GET /orders/ORDER_ID." },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json(
      { success: false, error: "invalid_input", message: "Invalid request body.", hint: "Send a valid JSON body with 'rating' (1–5)." },
      { status: 400 }
    );
  }
}
