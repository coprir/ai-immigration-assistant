import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { analyzeDocumentDemo } from "@/lib/ai/engine";

// Production flow: signed upload to S3/Supabase → OCR → Claude extraction →
// persist Document row. Demo flow: metadata-only validation rules.
const Body = z.object({
  fileName: z.string().min(1).max(300),
  kind: z.enum(["passport", "bank_statement", "employment_contract", "university_letter", "insurance", "other"]),
});

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  return NextResponse.json(analyzeDocumentDemo(parsed.data.fileName, parsed.data.kind));
}
