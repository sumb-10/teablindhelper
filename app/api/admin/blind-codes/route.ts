import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import { generateBlindCode } from "@/lib/admin/csv";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const generateSchema = z.object({
  kitId: z.string().uuid(),
});

const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim())
  .filter(Boolean);

export async function POST(request: Request) {
  try {
    const userClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user?.email || (adminEmails.length > 0 && !adminEmails.includes(user.email))) {
      return fail("관리자 권한이 필요합니다.", 403);
    }

    const body = generateSchema.parse(await request.json());
    const supabase = createSupabaseAdminClient();
    const { data: items, error: itemsError } = await supabase.from("items").select("*").eq("kit_id", body.kitId);
    if (itemsError) return fail(itemsError.message, 500);

    const used = new Set<string>();
    const rows = (items ?? []).flatMap((item) =>
      Array.from({ length: item.sample_count }, (_, index) => {
        let blindCode = generateBlindCode();
        while (used.has(blindCode)) blindCode = generateBlindCode();
        used.add(blindCode);
        return {
          kit_id: body.kitId,
          item_id: item.id,
          sample_no: index + 1,
          blind_code: blindCode,
        };
      }),
    );

    const { data, error } = await supabase.from("sample_codes").insert(rows).select();
    if (error) return fail(error.message, 500);

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
