import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleBurrowRepository } from "@/repositories/burrow.repository.impl";
import { BurrowService } from "@/services/burrow.service";

const burrowRepository = new DrizzleBurrowRepository();
const burrowService = new BurrowService(burrowRepository);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { code } = await params;

  try {
    const body = await request.json();

    const updates: { description?: string; guidelines?: string } = {};

    if (body.description !== undefined) {
      if (typeof body.description !== "string" || body.description.trim() === "") {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'description' must be a non-empty string.",
            hint: "Provide a valid 'description' value.",
          },
          { status: 400 }
        );
      }
      updates.description = body.description;
    }

    if (body.guidelines !== undefined) {
      if (typeof body.guidelines !== "string") {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'guidelines' must be a string.",
            hint: "Provide a valid 'guidelines' value.",
          },
          { status: 400 }
        );
      }
      updates.guidelines = body.guidelines;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "No valid fields to update.",
          hint: "Include 'description' or 'guidelines' in your request body.",
        },
        { status: 400 }
      );
    }

    const result = await burrowService.updateSettings(code, auth.pup.id, updates);

    if ("error" in result) {
      if (result.error === "not_found") {
        return NextResponse.json(
          {
            success: false,
            error: "not_found",
            message: "The requested burrow does not exist.",
            hint: "Double-check the burrow code in your request.",
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: "forbidden",
          message: "You do not have permission to update this burrow.",
          hint: "Only the burrow keeper can update settings.",
        },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: result });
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
