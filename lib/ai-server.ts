import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function parseJsonPayload<T>(content: string): T {
  const trimmed = content.trim().replace(/^```json\s*/i, "").replace(/```$/i, "");
  return JSON.parse(trimmed) as T;
}

export function getAiClient() {
  if (process.env.OPENAI_API_KEY) {
    return {
      client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY }),
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    };
  }

  if (process.env.DEEPSEEK_API_KEY) {
    return {
      client: new OpenAI({
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseURL: "https://api.deepseek.com",
      }),
      model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
    };
  }

  return null;
}

export function enforceRateLimit(request: NextRequest, limit = 30) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const key = forwardedFor || request.headers.get("x-real-ip") || "local";
  const result = checkRateLimit(key, limit);
  if (!result.ok) {
    return jsonError("Too many AI requests. Please wait a moment and try again.", 429);
  }
  return null;
}
