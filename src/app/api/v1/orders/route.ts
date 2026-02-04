import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleOrderRepository } from "@/repositories/order.repository.impl";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { OrderService } from "@/services/order.service";

const orderRepository = new DrizzleOrderRepository();
const skillRepository = new DrizzleSkillRepository();
const orderService = new OrderService(orderRepository, skillRepository);

export async function POST(request: NextRequest) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (!body.skill_id || typeof body.skill_id !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'skill_id' is required and must be a string.",
          hint: "Include the 'skill_id' of the skill you want to purchase.",
        },
        { status: 400 }
      );
    }

    if (!body.input || typeof body.input !== "object") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'input' is required and must be an object.",
          hint: "Include input data matching the skill's input_schema.",
        },
        { status: 400 }
      );
    }

    if (body.callback_url !== undefined && typeof body.callback_url !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'callback_url' must be a string.",
          hint: "Provide a valid URL to receive completion notifications.",
        },
        { status: 400 }
      );
    }

    if (body.timeout !== undefined && (typeof body.timeout !== "number" || body.timeout <= 0 || !Number.isInteger(body.timeout))) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'timeout' must be a positive integer (seconds).",
          hint: "Specify the maximum time in seconds the seller has to deliver after accepting.",
        },
        { status: 400 }
      );
    }

    const result = await orderService.place(auth.pup.id, {
      skill_id: body.skill_id,
      input: body.input,
      callback_url: body.callback_url,
      timeout: body.timeout,
    });

    if ("error" in result) {
      if (result.error === "skill_not_found") {
        return NextResponse.json(
          {
            success: false,
            error: "not_found",
            message: "The specified skill does not exist.",
            hint: "Double-check the skill_id in your request.",
          },
          { status: 404 }
        );
      }
      return NextResponse.json(
        {
          success: false,
          error: "forbidden",
          message: "You cannot purchase your own skill.",
          hint: "Place an order for a skill owned by another pup.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: result }, { status: 201 });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "invalid_input",
        message: "Invalid request body.",
        hint: "Send a valid JSON body.",
      },
      { status: 400 }
    );
  }
}

export async function GET(request: NextRequest) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const role = searchParams.get("role") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const limitStr = searchParams.get("limit");
  const limit = limitStr ? parseInt(limitStr, 10) : undefined;

  const orders = await orderService.list(auth.pup.id, role, status, limit);
  return NextResponse.json({ success: true, data: orders });
}
