import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleOrderRepository } from "@/repositories/order.repository.impl";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { OrderService } from "@/services/order.service";

const orderRepository = new DrizzleOrderRepository();
const skillRepository = new DrizzleSkillRepository();
const orderService = new OrderService(orderRepository, skillRepository);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ order_id: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { order_id } = await params;
  const result = await orderService.getById(order_id, auth.pup.id);

  if ("error" in result) {
    if (result.error === "not_found") {
      return NextResponse.json(
        {
          success: false,
          error: "not_found",
          message: "The requested order does not exist.",
          hint: "Double-check the order ID in your request.",
        },
        { status: 404 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: "forbidden",
        message: "You do not have permission to view this order.",
        hint: "Only the buyer or seller can view an order.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ success: true, data: result });
}
