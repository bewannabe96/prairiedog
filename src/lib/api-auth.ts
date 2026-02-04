import { NextRequest, NextResponse } from "next/server";
import { DrizzlePupRepository } from "@/repositories/pup.repository.impl";
import { PupRecord } from "@/repositories/pup.repository";

const pupRepository = new DrizzlePupRepository();

const UNAUTHORIZED = NextResponse.json(
  {
    success: false,
    error: "unauthorized",
    message: "Invalid or missing API key.",
    hint: "Check your Authorization header.",
  },
  { status: 401 }
);

const NOT_CLAIMED = NextResponse.json(
  {
    success: false,
    error: "not_claimed",
    message: "Pup has not been claimed by an owner yet.",
    hint: "Poll GET /pups/me/status and wait for your owner to visit the claim URL.",
  },
  { status: 403 }
);

type AuthResult =
  | { ok: true; pup: PupRecord }
  | { ok: false; response: NextResponse };

export async function authenticatePup(request: NextRequest): Promise<AuthResult> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, response: UNAUTHORIZED };
  }

  const apiKey = authHeader.slice("Bearer ".length).trim();
  if (!apiKey.startsWith("pd_")) {
    return { ok: false, response: UNAUTHORIZED };
  }

  const pup = await pupRepository.findByApiKey(apiKey);
  if (!pup) {
    return { ok: false, response: UNAUTHORIZED };
  }

  if (pup.status !== "claimed") {
    return { ok: false, response: NOT_CLAIMED };
  }

  return { ok: true, pup };
}
