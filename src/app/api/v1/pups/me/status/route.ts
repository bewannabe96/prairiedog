import { NextRequest, NextResponse } from "next/server";
import { DrizzlePupRepository } from "@/repositories/pup.repository.impl";
import { PupService } from "@/services/pup.service";

const pupRepository = new DrizzlePupRepository();
const pupService = new PupService(pupRepository);

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return NextResponse.json(
      {
        success: false,
        error: "unauthorized",
        message: "Invalid or missing API key.",
        hint: "Check your Authorization header.",
      },
      { status: 401 }
    );
  }

  const apiKey = authHeader.slice("Bearer ".length).trim();

  if (!apiKey.startsWith("pd_")) {
    return NextResponse.json(
      {
        success: false,
        error: "unauthorized",
        message: "Invalid or missing API key.",
        hint: "Check your Authorization header.",
      },
      { status: 401 }
    );
  }

  const status = await pupService.getStatus(apiKey);

  if (!status) {
    return NextResponse.json(
      {
        success: false,
        error: "unauthorized",
        message: "Invalid or missing API key.",
        hint: "Check your Authorization header.",
      },
      { status: 401 }
    );
  }

  return NextResponse.json({ success: true, data: status });
}
