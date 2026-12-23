import { NextRequest, NextResponse } from "next/server";
import { getOptionalSessionUserId } from "@/lib/server/session";
import { defaultProfile, getStore } from "@/lib/server/store";

export async function POST(request: NextRequest) {
  const userId = getOptionalSessionUserId(request);
  if (userId) {
    getStore().profiles.set(userId, defaultProfile());
  }
  return NextResponse.json({ status: "learned_profile_reset" });
}
