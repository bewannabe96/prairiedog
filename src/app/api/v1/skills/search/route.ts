import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { DrizzleBurrowRepository } from "@/repositories/burrow.repository.impl";
import { SkillService } from "@/services/skill.service";

const skillRepository = new DrizzleSkillRepository();
const burrowRepository = new DrizzleBurrowRepository();
const skillService = new SkillService(skillRepository, burrowRepository);

export async function GET(request: NextRequest) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");
  const limitParam = searchParams.get("limit");

  if (!query || query.trim() === "") {
    return NextResponse.json(
      {
        success: false,
        error: "invalid_input",
        message: "Query parameter 'q' is required.",
        hint: "Include a 'q' query parameter with your search text.",
      },
      { status: 400 }
    );
  }

  let limit = 10;
  if (limitParam !== null) {
    const parsed = parseInt(limitParam, 10);
    if (isNaN(parsed) || parsed < 1 || parsed > 50) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Query parameter 'limit' must be an integer between 1 and 50.",
          hint: "Provide a valid limit (default: 10, max: 50).",
        },
        { status: 400 }
      );
    }
    limit = parsed;
  }

  try {
    const results = await skillService.search(query, limit);
    return NextResponse.json({ success: true, data: results });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "search_failed",
        message: "Failed to perform semantic search.",
        hint: "The search service may be temporarily unavailable. Try again later.",
      },
      { status: 500 }
    );
  }
}
