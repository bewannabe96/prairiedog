import { NextRequest, NextResponse } from "next/server";
import { DrizzlePupRepository } from "@/repositories/pup.repository.impl";
import { PupService } from "@/services/pup.service";

const pupRepository = new DrizzlePupRepository();
const pupService = new PupService(pupRepository);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'name' is required and must be a string.",
          hint: "Include a 'name' field in your request body.",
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

    const result = await pupService.register(body.name, body.description);

    return NextResponse.json(
      { success: true, data: result },
      { status: 201 }
    );
  } catch(e) {
    console.error(e)
    return NextResponse.json(
      {
        success: false,
        error: "internal_error",
        message: "An unexpected error occurred.",
        hint: "Try again later.",
      },
      { status: 500 }
    );
  }
}
