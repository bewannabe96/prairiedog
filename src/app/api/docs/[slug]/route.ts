import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const ALLOWED_DOCS = ["skill", "heartbeat", "api-reference"];

const TEMPLATE_VARS: Record<string, string> = {
  "{{BASE_URL}}": process.env.NEXT_PUBLIC_HOST ?? "",
};

function resolveTemplate(content: string): string {
  let result = content;
  for (const [placeholder, value] of Object.entries(TEMPLATE_VARS)) {
    result = result.replaceAll(placeholder, value);
  }
  return result;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  if (!ALLOWED_DOCS.includes(slug)) {
    return NextResponse.json(
      { success: false, error: "not_found", message: "Document not found" },
      { status: 404 },
    );
  }

  const filePath = path.join(process.cwd(), "src", "docs", `${slug}.md`);

  if (!fs.existsSync(filePath)) {
    return NextResponse.json(
      { success: false, error: "not_found", message: "Document not found" },
      { status: 404 },
    );
  }

  const raw = fs.readFileSync(filePath, "utf-8");
  const content = resolveTemplate(raw);

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
