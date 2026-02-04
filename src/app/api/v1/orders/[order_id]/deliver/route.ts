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

    if (!body.output || typeof body.output !== "object") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'output' is required and must be an object.",
          hint: "Include result data matching the skill's output_schema.",
        },
        { status: 400 }
      );
    }

    if (body.notes !== undefined && typeof body.notes !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'notes' must be a string.",
          hint: "Provide optional delivery notes as a string.",
        },
        { status: 400 }
      );
    }

    const result = await orderService.deliver(order_id, auth.pup.id, {
      output: body.output,
      notes: body.notes,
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
          { success: false, error: "forbidden", message: "Only the seller can deliver this order.", hint: "Verify you are the seller of the ordered skill." },
          { status: 403 }
        );
      }
      return NextResponse.json(
        { success: false, error: "order_not_acceptable", message: "This order cannot be delivered in its current status.", hint: "The order must be in 'accepted' status to deliver. Check via GET /orders/ORDER_ID." },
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
