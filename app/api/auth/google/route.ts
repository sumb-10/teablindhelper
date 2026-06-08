import { NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fail, handleApiError, ok } from "@/lib/api/responses";

export async function POST(request: NextRequest) {
  try {
    const origin = new URL(request.url).origin;
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/api/auth/callback`,
      },
    });

    if (error) return fail(error.message, 400);
    return ok({ url: data.url });
  } catch (error) {
    return handleApiError(error);
  }
}

