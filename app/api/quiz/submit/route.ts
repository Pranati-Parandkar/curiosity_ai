import { NextRequest, NextResponse } from "next/server";
import { submitQuizAttemptForUser } from "@/lib/server/quiz-generator";
import {
  getOptionalSessionUserId,
  issueSessionCookie,
  newAnonymousUserId,
} from "@/lib/server/session";
import { upsertUser } from "@/lib/server/store";
import { QuizAttemptSubmissionSchema } from "@/schemas/content";

export async function POST(request: NextRequest) {
  const existingUserId = getOptionalSessionUserId(request);
  const userId = existingUserId || newAnonymousUserId();
  upsertUser(userId);

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ detail: "Invalid quiz submission payload." }, { status: 400 });
  }

  const parsed = QuizAttemptSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { detail: "Quiz submission payload failed validation." },
      { status: 422 }
    );
  }

  const result = submitQuizAttemptForUser({
    userId,
    submission: parsed.data,
  });

  const res = NextResponse.json(result);
  if (!existingUserId) {
    issueSessionCookie(res, userId, request);
  }
  return res;
}
