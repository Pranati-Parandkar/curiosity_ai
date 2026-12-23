import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getOptionalSessionUserId } from "@/lib/server/session";
import { deleteAllUserData } from "@/lib/server/store";

export async function DELETE(request: NextRequest) {
  const userId = getOptionalSessionUserId(request);
  if (userId) {
    deleteAllUserData(userId);
  }
  const res = NextResponse.json({ status: "user_data_deleted" });
  clearSessionCookie(res, request);
  return res;
}
