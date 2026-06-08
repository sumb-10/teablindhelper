import { fail, handleApiError } from "@/lib/api/responses";
import { stringifyRows } from "@/lib/admin/csv";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim())
  .filter(Boolean);

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const kitId = url.searchParams.get("kitId");
    const kind = url.searchParams.get("kind") ?? "blind-codes";
    if (!kitId) return fail("kitId가 필요합니다.", 422);

    const userClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user?.email || (adminEmails.length > 0 && !adminEmails.includes(user.email))) {
      return fail("관리자 권한이 필요합니다.", 403);
    }

    const supabase = createSupabaseAdminClient();
    const { data, error } = kind === "submissions"
      ? await supabase
          .from("submissions")
          .select("id, nickname_snapshot, answers_json, submitted_at, sample_codes(blind_code, sample_no, items(item_no, item_name_admin))")
          .eq("kit_id", kitId)
      : await supabase
          .from("sample_codes")
          .select("blind_code, sample_no, items(item_no, item_name_admin, quantity_per_sample)")
          .eq("kit_id", kitId);
    if (error) return fail(error.message, 500);

    const rows = (data ?? []).map((row: any) => {
      const item = Array.isArray(row.items) ? row.items[0] : row.items;
      const sample = Array.isArray(row.sample_codes) ? row.sample_codes[0] : row.sample_codes;
      const submissionItem = Array.isArray(sample?.items) ? sample.items[0] : sample?.items;
      return kind === "submissions"
        ? {
            id: row.id,
            blind_code: sample?.blind_code,
            item_no: submissionItem?.item_no,
            item_name_admin: submissionItem?.item_name_admin,
            nickname_snapshot: row.nickname_snapshot,
            submitted_at: row.submitted_at,
            answers_json: JSON.stringify(row.answers_json),
          }
        : {
            item_no: item?.item_no,
            item_name_admin: item?.item_name_admin,
            sample_no: row.sample_no,
            blind_code: row.blind_code,
            quantity_per_sample: item?.quantity_per_sample,
          };
    });

    const csv = stringifyRows(rows);
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="${kind}-${kitId}.csv"`,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
