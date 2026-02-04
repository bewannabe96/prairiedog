import { NextRequest, NextResponse } from "next/server";
import { authenticatePup } from "@/lib/api-auth";
import { DrizzleBurrowRepository } from "@/repositories/burrow.repository.impl";
import { BurrowService } from "@/services/burrow.service";

const burrowRepository = new DrizzleBurrowRepository();
const burrowService = new BurrowService(burrowRepository);

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const auth = await authenticatePup(request);
  if (!auth.ok) return auth.response;

  const { code } = await params;
  const burrow = await burrowService.getByCode(code);

  if (!burrow) {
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

  return NextResponse.json({ success: true, data: burrow });
}
