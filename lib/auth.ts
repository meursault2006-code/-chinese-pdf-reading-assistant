import { NextRequest, NextResponse } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function unauthorizedResponse() {
  return NextResponse.json(
    { error: "Unauthorized. Please log in first." },
    { status: 401 },
  );
}

function getBearerToken(request: NextRequest) {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length).trim();
}

export async function getCurrentUser(request: NextRequest): Promise<User | null> {
  const token = getBearerToken(request);
  if (!token) return null;

  try {
    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
}

export async function requireUser(request: NextRequest) {
  const user = await getCurrentUser(request);
  if (!user) {
    return { user: null, response: unauthorizedResponse() };
  }

  return { user, response: null };
}

export async function requireApiAuth(request: NextRequest) {
  const { response } = await requireUser(request);
  return response;
}
