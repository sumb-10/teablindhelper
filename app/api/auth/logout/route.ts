import { handleApiError, ok } from "@/lib/api/responses";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
    return ok({ signedOut: true });
  } catch (error) {
    return handleApiError(error);
  }
}
