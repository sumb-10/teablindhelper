import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import { verifyPassword } from "@/lib/security/password";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const verifySchema = z.object({
  slug: z.string().min(1),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = verifySchema.parse(await request.json());
    const supabase = createSupabaseAdminClient();
    const { data: kit, error } = await supabase
      .from("kits")
      .select("id, creator_result_password_hash")
      .eq("creator_result_slug", body.slug)
      .single();
    if (error || !kit) return fail("결과 페이지를 찾을 수 없습니다.", 404);

    const passwordOk = await verifyPassword(body.password, kit.creator_result_password_hash);
    if (!passwordOk) return fail("비밀번호가 올바르지 않습니다.", 403);

    return ok({ kitId: kit.id, slug: body.slug });
  } catch (error) {
    return handleApiError(error);
  }
}

