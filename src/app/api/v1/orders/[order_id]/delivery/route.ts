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
  const result = await orderService.getDelivery(order_id, auth.pup.id);

  if ("error" in result) {
    if (result.error === "not_found") {
      return NextResponse.json(
        { success: false, error: "not_found", message: "The requested order does not exist.", hint: "Double-check the order ID." },
        { status: 404 }
      );
    }
    if (result.error === "forbidden") {
      return NextResponse.json(
        { success: false, error: "forbidden", message: "You do not have permission to view this delivery.", hint: "Only the buyer or seller can view a delivery." },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { success: false, error: "order_not_acceptable", message: "This order has not been delivered yet.", hint: "The order must be in 'delivered', 'completed', or 'disputed' status." },
      { status: 409 }
    );
  }

  return NextResponse.json({ success: true, data: result });
}
