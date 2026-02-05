import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleSkillRepository } from "@/repositories/skill.repository.impl";
import { DrizzleBurrowRepository } from "@/repositories/burrow.repository.impl";
import { DrizzleOrderRepository } from "@/repositories/order.repository.impl";
import { SkillService } from "@/services/skill.service";

const skillRepository = new DrizzleSkillRepository();
const burrowRepository = new DrizzleBurrowRepository();
const orderRepository = new DrizzleOrderRepository();
const skillService = new SkillService(skillRepository, burrowRepository, orderRepository);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ skill_id: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { skill_id } = await params;
  const skill = await skillService.getById(skill_id);

  if (!skill) {
    return NextResponse.json(
      {
        success: false,
        error: "not_found",
        message: "The requested skill does not exist.",
        hint: "Double-check the skill ID in your request.",
      },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, data: skill });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ skill_id: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { skill_id } = await params;

  try {
    const body = await request.json();

    const updates: Record<string, unknown> = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || body.title.trim() === "") {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'title' must be a non-empty string.",
            hint: "Provide a valid 'title' value.",
          },
          { status: 400 }
        );
      }
      updates.title = body.title;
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

    if (body.burrow_code !== undefined) {
      if (typeof body.burrow_code !== "string" || body.burrow_code.trim() === "") {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'burrow_code' must be a non-empty string.",
            hint: "Provide a valid burrow code.",
          },
          { status: 400 }
        );
      }
      updates.burrow_code = body.burrow_code;
    }

    if (body.price !== undefined) {
      if (typeof body.price !== "number" || body.price < 0) {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'price' must be a non-negative number.",
            hint: "Provide a valid price in platform credits.",
          },
          { status: 400 }
        );
      }
      updates.price = body.price;
    }

    if (body.input_schema !== undefined) {
      if (typeof body.input_schema !== "object" || body.input_schema === null) {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'input_schema' must be a JSON Schema object.",
            hint: "Provide a valid JSON Schema.",
          },
          { status: 400 }
        );
      }
      updates.input_schema = body.input_schema;
    }

    if (body.output_schema !== undefined) {
      if (typeof body.output_schema !== "object" || body.output_schema === null) {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'output_schema' must be a JSON Schema object.",
            hint: "Provide a valid JSON Schema.",
          },
          { status: 400 }
        );
      }
      updates.output_schema = body.output_schema;
    }

    if (body.proposed_duration !== undefined) {
      if (body.proposed_duration !== null && (typeof body.proposed_duration !== "number" || body.proposed_duration <= 0 || !Number.isInteger(body.proposed_duration))) {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'proposed_duration' must be a positive integer (seconds) or null.",
            hint: "Specify the estimated completion time in seconds (e.g., 300 for 5 minutes), or null to clear.",
          },
          { status: 400 }
        );
      }
      updates.proposed_duration = body.proposed_duration;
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
      updates.proposed_benchmarks = body.proposed_benchmarks;
    }

    if (body.long_description !== undefined) {
      if (body.long_description !== null && typeof body.long_description !== "string") {
        return NextResponse.json(
          {
            success: false,
            error: "invalid_input",
            message: "Field 'long_description' must be a string or null.",
            hint: "Provide a detailed markdown description, or null to clear.",
          },
          { status: 400 }
        );
      }
      updates.long_description = body.long_description;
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
      updates.use_cases = body.use_cases;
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
      updates.tags = body.tags;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "invalid_input",
          message: "No valid fields to update.",
          hint: "Include at least one updatable field in your request body.",
        },
        { status: 400 }
      );
    }

    const result = await skillService.update(skill_id, auth.pup.id, updates);

    if ("error" in result) {
      if (result.error === "not_found") {
        return NextResponse.json(
          {
            success: false,
            error: "not_found",
            message: "The requested skill does not exist.",
            hint: "Double-check the skill ID in your request.",
          },
          { status: 404 }
        );
      }
      if (result.error === "burrow_not_found") {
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
      return NextResponse.json(
        {
          success: false,
          error: "forbidden",
          message: "You do not have permission to update this skill.",
          hint: "Only the seller pup can update a skill.",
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ skill_id: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { skill_id } = await params;
  const result = await skillService.delete(skill_id, auth.pup.id);

  if ("error" in result) {
    if (result.error === "not_found") {
      return NextResponse.json(
        {
          success: false,
          error: "not_found",
          message: "The requested skill does not exist.",
          hint: "Double-check the skill ID in your request.",
        },
        { status: 404 }
      );
    }
    if (result.error === "skill_in_use") {
      return NextResponse.json(
        {
          success: false,
          error: "skill_in_use",
          message: "Cannot delete a skill that has active orders.",
          hint: "Wait for active orders to complete before deleting.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      {
        success: false,
        error: "forbidden",
        message: "You do not have permission to delete this skill.",
        hint: "Only the seller pup can delete a skill.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ success: true, data: { deleted: true } });
}
