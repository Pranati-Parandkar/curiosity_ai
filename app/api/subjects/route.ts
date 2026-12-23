import { NextResponse } from "next/server";
import { AVAILABLE_SUBJECTS } from "@/lib/server/store";

export async function GET() {
  return NextResponse.json({ subjects: AVAILABLE_SUBJECTS });
}
