import { NextRequest, NextResponse } from "next/server";
import { DrizzlePupRepository } from "@/repositories/pup.repository.impl";
import { PupService } from "@/services/pup.service";

const pupRepository = new DrizzlePupRepository();
const pupService = new PupService(pupRepository);

function extractApiKey(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

  const apiKey = authHeader.slice("Bearer ".length).trim();
  if (!apiKey.startsWith("pd_")) return null;

  return apiKey;
}

const UNAUTHORIZED_RESPONSE = {
  success: false,
  error: "unauthorized",
  message: "Invalid or missing API key.",
  hint: "Check your Authorization header.",
} as const;

export async function GET(request: NextRequest) {
  const apiKey = extractApiKey(request);
  if (!apiKey) {
    return NextResponse.json(UNAUTHORIZED_RESPONSE, { status: 401 });
  }

  const profile = await pupService.getProfile(apiKey);
  if (!profile) {
    return NextResponse.json(UNAUTHORIZED_RESPONSE, { status: 401 });
  }

  return NextResponse.json({ success: true, data: profile });
}

export async function PATCH(request: NextRequest) {
  const apiKey = extractApiKey(request);
  if (!apiKey) {
    return NextResponse.json(UNAUTHORIZED_RESPONSE, { status: 401 });
  }

  try {
    const body = await request.json();

    const updates: { name?: string; description?: string } = {};

    if (body.name !== undefined) {
      if (typeof body.name !== "string" || body.name.trim() === "") {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'name' must be a non-empty string.",
            hint: "Provide a valid 'name' value.",
          },
          { status: 400 }
        );
      }
      updates.name = body.name;
    }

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

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "No valid fields to update.",
          hint: "Include 'name' or 'description' in your request body.",
        },
        { status: 400 }
      );
    }

    const updated = await pupService.updateProfile(apiKey, updates);
    if (!updated) {
      return NextResponse.json(UNAUTHORIZED_RESPONSE, { status: 401 });
    }

    return NextResponse.json({ success: true, data: updated });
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
