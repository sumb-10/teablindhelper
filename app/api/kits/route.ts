import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import { verifyPassword } from "@/lib/security/password";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const registerKitSchema = z.object({
  entryCode: z.string().trim().min(1).transform((value) => value.toUpperCase()),
  entryPassword: z.string().min(1),
});

export async function GET() {
  try {
    const userClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user) return fail("로그인이 필요합니다.", 401);

    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("kit_memberships")
      .select("kit_id, kits(id, kit_name, kit_type, creator_name, deadline, reveal_policy, visibility_policy, identity_policy, sample_count)")
      .eq("user_id", user.id)
      .order("registered_at", { ascending: false });
    if (error) return fail(error.message, 500);
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = registerKitSchema.parse(await request.json());
    const userClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user) return fail("로그인이 필요합니다.", 401);

    const admin = createSupabaseAdminClient();
    const { data: kit, error: kitError } = await admin
      .from("kits")
      .select("id, entry_password_hash")
      .eq("entry_code", body.entryCode)
      .eq("status", "active")
      .single();
    if (kitError || !kit) {
      return fail("키트를 등록할 수 없습니다. 입장코드와 비밀번호를 확인해주세요.", 403);
    }

    const passwordOk = await verifyPassword(body.entryPassword, kit.entry_password_hash);
    if (!passwordOk) {
      return fail("키트를 등록할 수 없습니다. 입장코드와 비밀번호를 확인해주세요.", 403);
    }

    const { error } = await admin.from("kit_memberships").upsert(
      {
        user_id: user.id,
        kit_id: kit.id,
      },
      { onConflict: "user_id,kit_id" },
    );
    if (error) return fail(error.message, 500);

    return ok({ kitId: kit.id });
  } catch (error) {
    return handleApiError(error);
  }
}
