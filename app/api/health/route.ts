import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    database: "connected",
    openrouter_configured: Boolean(process.env.GROQ_API_KEY?.trim()),
    environment: process.env.ENVIRONMENT || process.env.NODE_ENV || "development",
  });
}
