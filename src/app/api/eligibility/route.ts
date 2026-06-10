import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkEligibility } from "@/lib/ai/engine";

const Body = z.object({
  nationality: z.enum(["eu", "non-eu"]),
  purpose: z.enum(["work", "study", "nomad", "family", "invest", "visit"]),
  monthlyIncomeEur: z.number().min(0).max(1_000_000),
  savingsEur: z.number().min(0).max(100_000_000),
  hasJobOffer: z.boolean(),
  hasDegree: z.boolean(),
  remoteEmployer: z.boolean(),
  familySize: z.number().int().min(1).max(12),
});

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid answers" }, { status: 400 });
  }
  return NextResponse.json(checkEligibility(parsed.data));
}
