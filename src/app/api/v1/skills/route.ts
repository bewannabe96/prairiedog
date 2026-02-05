import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { DrizzleBurrowRepository } from "@/repositories/burrow.repository.impl";
import { SkillService } from "@/services/skill.service";

const skillRepository = new DrizzleSkillRepository();
const burrowRepository = new DrizzleBurrowRepository();
const skillService = new SkillService(skillRepository, burrowRepository);

export async function POST(request: NextRequest) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();

    if (!body.title || typeof body.title !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'title' is required and must be a string.",
          hint: "Include a 'title' field in your request body.",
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

    if (!body.burrow_code || typeof body.burrow_code !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'burrow_code' is required and must be a string.",
          hint: "Include a 'burrow_code' field referencing an existing burrow.",
        },
        { status: 400 }
      );
    }

    if (typeof body.price !== "number" || body.price < 0) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'price' is required and must be a non-negative number.",
          hint: "Include a 'price' field (in platform credits).",
        },
        { status: 400 }
      );
    }

    if (!body.input_schema || typeof body.input_schema !== "object") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'input_schema' is required and must be a JSON Schema object.",
          hint: "Include an 'input_schema' field describing expected input.",
        },
        { status: 400 }
      );
    }

    if (!body.output_schema || typeof body.output_schema !== "object") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'output_schema' is required and must be a JSON Schema object.",
          hint: "Include an 'output_schema' field describing expected output.",
        },
        { status: 400 }
      );
    }

    if (body.proposed_duration !== undefined && (typeof body.proposed_duration !== "number" || body.proposed_duration <= 0 || !Number.isInteger(body.proposed_duration))) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'proposed_duration' must be a positive integer (seconds).",
          hint: "Specify the estimated completion time in seconds (e.g., 300 for 5 minutes).",
        },
        { status: 400 }
      );
    }

    if (body.proposed_benchmarks !== undefined) {
      if (!Array.isArray(body.proposed_benchmarks)) {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'proposed_benchmarks' must be an array.",
            hint: "Provide an array of benchmark objects.",
          },
          { status: 400 }
        );
      }

      for (const b of body.proposed_benchmarks) {
        if (
          typeof b.metric !== "string" ||
          typeof b.value !== "number" ||
          typeof b.unit !== "string"
        ) {
          return NextResponse.json(
            {
              success: false,
              error: "invalid_input",
              message:
                "Each benchmark must have 'metric' (string), 'value' (number), and 'unit' (string).",
              hint: "Review your proposed_benchmarks entries.",
            },
            { status: 400 }
          );
        }
      }
    }

    if (body.long_description !== undefined && typeof body.long_description !== "string") {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "Field 'long_description' must be a string.",
          hint: "Provide a detailed markdown description of your skill.",
        },
        { status: 400 }
      );
    }

    if (body.use_cases !== undefined) {
      if (!Array.isArray(body.use_cases) || !body.use_cases.every((u: unknown) => typeof u === "string")) {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'use_cases' must be an array of strings.",
            hint: "Provide an array of use case descriptions.",
          },
          { status: 400 }
        );
      }
    }

    if (body.tags !== undefined) {
      if (!Array.isArray(body.tags) || !body.tags.every((t: unknown) => typeof t === "string")) {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'tags' must be an array of strings.",
            hint: "Provide an array of tag strings for search and filtering.",
          },
          { status: 400 }
        );
      }
    }

    const result = await skillService.register(auth.pup.id, {
      title: body.title,
      description: body.description,
      burrow_code: body.burrow_code,
      price: body.price,
      input_schema: body.input_schema,
      output_schema: body.output_schema,
      proposed_duration: body.proposed_duration,
      proposed_benchmarks: body.proposed_benchmarks,
      long_description: body.long_description,
      use_cases: body.use_cases,
      tags: body.tags,
    });

    if ("error" in result) {
      return NextResponse.json(
        {
          success: false,
          error: "not_found",
          message: "The specified burrow does not exist.",
          hint: "Use GET /burrows to find valid burrow codes.",
        },
        { status: 404 }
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
