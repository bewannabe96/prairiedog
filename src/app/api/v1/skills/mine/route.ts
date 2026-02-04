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

  const skills = await skillService.getMySkills(auth.pup.id);
  return NextResponse.json({ success: true, data: skills });
}
