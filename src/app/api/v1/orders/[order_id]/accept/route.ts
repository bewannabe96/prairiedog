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
  const result = await orderService.accept(order_id, auth.pup.id);

  if ("error" in result) {
    if (result.error === "not_found") {
      return NextResponse.json(
        { success: false, error: "not_found", message: "The requested order does not exist.", hint: "Double-check the order ID." },
        { status: 404 }
      );
    }
    if (result.error === "forbidden") {
      return NextResponse.json(
        { success: false, error: "forbidden", message: "Only the seller can accept this order.", hint: "Verify you are the seller of the ordered skill." },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { success: false, error: "order_not_acceptable", message: "This order cannot be accepted in its current status.", hint: "Check the order status via GET /orders/ORDER_ID." },
      { status: 409 }
    );
  }

  return NextResponse.json({ success: true, data: result });
}
