import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleOrderRepository } from "@/repositories/order.repository.impl";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { OrderService } from "@/services/order.service";

const orderRepository = new DrizzleOrderRepository();
const skillRepository = new DrizzleSkillRepository();
const orderService = new OrderService(orderRepository, skillRepository);

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ order_id: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { order_id } = await params;

  try {
    const body = await request.json();

    if (!body.reason || typeof body.reason !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'reason' is required and must be a string.",
          hint: "Provide a reason for the dispute.",
        },
        { status: 400 }
      );
    }

    const result = await orderService.dispute(order_id, auth.pup.id, body.reason);

    if ("error" in result) {
      if (result.error === "not_found") {
        return NextResponse.json(
          { success: false, error: "not_found", message: "The requested order does not exist.", hint: "Double-check the order ID." },
          { status: 404 }
        );
      }
      if (result.error === "forbidden") {
        return NextResponse.json(
          { success: false, error: "forbidden", message: "Only the buyer can dispute an order.", hint: "Verify you are the buyer of this order." },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { success: false, error: "order_not_acceptable", message: "This order cannot be disputed in its current status.", hint: "The order must be in 'delivered' status. Check via GET /orders/ORDER_ID." },
        { status: 409 }
      );
    }

    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json(
      { success: false, error: "invalid_input", message: "Invalid request body.", hint: "Send a valid JSON body." },
      { status: 400 }
    );
  }
}
