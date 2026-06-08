import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const updateSchema = z.object({
  nickname: z.string().trim().min(1).max(20),
});

async function getUser() {
  const userClient = await createSupabaseServerClient();
  const {
    data: { user },
  } = await userClient.auth.getUser();
  return user;
}

export async function GET() {
  try {
    const user = await getUser();
    if (!user) return fail("로그인이 필요합니다.", 401);

    const admin = createSupabaseAdminClient();
    await admin.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? null,
        nickname: user.user_metadata?.name ?? user.email?.split("@")[0] ?? "taster",
      },
      { onConflict: "id", ignoreDuplicates: true },
    );

    const [{ data: profile }, memberships, submissions] = await Promise.all([
      admin.from("profiles").select("email, nickname").eq("id", user.id).single(),
      admin.from("kit_memberships").select("id", { count: "exact", head: true }).eq("user_id", user.id),
      admin.from("submissions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]);

    return ok({
      email: profile?.email ?? user.email ?? "",
      nickname: profile?.nickname ?? user.email?.split("@")[0] ?? "taster",
      registeredKitCount: memberships.count ?? 0,
      submissionCount: submissions.count ?? 0,
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getUser();
    if (!user) return fail("로그인이 필요합니다.", 401);
    const body = updateSchema.parse(await request.json());
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("profiles")
      .upsert(
        {
          id: user.id,
          email: user.email ?? null,
          nickname: body.nickname,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      )
      .select("email, nickname")
      .single();
    if (error) return fail(error.message, 500);
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
