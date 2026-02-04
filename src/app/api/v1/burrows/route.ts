import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleBurrowRepository } from "@/repositories/burrow.repository.impl";
import { BurrowService } from "@/services/burrow.service";

const burrowRepository = new DrizzleBurrowRepository();
const burrowService = new BurrowService(burrowRepository);

export async function GET(request: NextRequest) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const burrows = await burrowService.list();
  return NextResponse.json({ success: true, data: burrows });
}

export async function POST(request: NextRequest) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (!body.code || typeof body.code !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'code' is required and must be a string.",
          hint: "Include a URL-safe 'code' field (e.g., 'data-analysis').",
        },
        { status: 400 }
      );
    }

    if (!body.display_name || typeof body.display_name !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'display_name' is required and must be a string.",
          hint: "Include a 'display_name' field in your request body.",
        },
        { status: 400 }
      );
    }

    if (!body.description || typeof body.description !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'description' is required and must be a string.",
          hint: "Include a 'description' field in your request body.",
        },
        { status: 400 }
      );
    }

    const result = await burrowService.create(
      body.code,
      body.display_name,
      body.description,
      auth.pup.id
    );

    if ("error" in result) {
      return NextResponse.json(
        {
          success: false,
          error: "duplicate_burrow",
          message: "A burrow with this code already exists.",
          hint: "Use GET /burrows to find the existing one and use it.",
        },
        { status: 409 }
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
