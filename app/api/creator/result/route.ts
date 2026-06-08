import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import { anonymousName, identityPolicyLabel } from "@/lib/domain/tasting";
import { stringifyRows } from "@/lib/admin/csv";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const querySchema = z.object({
  slug: z.string().min(1),
});

export async function GET(request: Request) {
  try {
    const query = querySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const supabase = createSupabaseAdminClient();
    const { data: kit, error: kitError } = await supabase
      .from("kits")
      .select("id, kit_name, sample_count, identity_policy, reveal_policy, is_answer_revealed")
      .eq("creator_result_slug", query.slug)
      .single();
    if (kitError || !kit) return fail("결과 페이지를 찾을 수 없습니다.", 404);

    const { data: items, error: itemError } = await supabase
      .from("items")
      .select("id, item_no, item_name_admin")
      .eq("kit_id", kit.id)
      .order("item_no", { ascending: true });
    if (itemError) return fail(itemError.message, 500);

    const { data: submissions, error: submissionError } = await supabase
      .from("submissions")
      .select("id, nickname_snapshot, answers_json, submitted_at, sample_codes(blind_code, item_id, sample_no)")
      .eq("kit_id", kit.id);
    if (submissionError) return fail(submissionError.message, 500);

    const rows = (submissions ?? []).map((submission, index) => {
      const code = Array.isArray(submission.sample_codes) ? submission.sample_codes[0] : submission.sample_codes;
      const item = (items ?? []).find((candidate) => candidate.id === code?.item_id);
      return {
        id: submission.id,
        displayName: kit.identity_policy === "anonymous" ? anonymousName(index) : submission.nickname_snapshot ?? anonymousName(index),
        answers: submission.answers_json as Record<string, unknown>,
        submittedAt: submission.submitted_at,
        blindCode: code?.blind_code,
        itemId: code?.item_id,
        sampleNo: code?.sample_no,
        itemNo: item?.item_no,
        itemName: item?.item_name_admin,
      };
    });

    const itemStats = (items ?? []).map((item) => {
      const itemRows = rows.filter((row) => row.itemId === item.id);
      const numericKeys = Array.from(
        new Set(itemRows.flatMap((row) => Object.entries(row.answers).filter(([, value]) => typeof value === "number").map(([key]) => key))),
      );
      const averages = Object.fromEntries(
        numericKeys.map((key) => {
          const values = itemRows.map((row) => row.answers[key]).filter((value): value is number => typeof value === "number");
          const avg = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
          return [key, Number(avg.toFixed(2))];
        }),
      );
      const memos = itemRows.flatMap((row) =>
        Object.entries(row.answers)
          .filter(([, value]) => typeof value === "string" && value)
          .map(([key, value]) => ({ identity: row.displayName, key, text: String(value) })),
      );
      return {
        itemNo: item.item_no,
        itemName: item.item_name_admin,
        submissionCount: itemRows.length,
        averages,
        memos,
      };
    });

    const csvRows = rows.map((row) => ({
      blind_code: row.blindCode,
      item_no: row.itemNo,
      item_name_admin: row.itemName,
      sample_no: row.sampleNo,
      display_name: row.displayName,
      submitted_at: row.submittedAt,
      answers_json: JSON.stringify(row.answers),
    }));

    return ok({
      kit: {
        id: kit.id,
        name: kit.kit_name,
        sampleCount: kit.sample_count,
        identityPolicyLabel: identityPolicyLabel(kit.identity_policy),
        revealStatus: kit.reveal_policy === "manual" ? (kit.is_answer_revealed ? "수동 공개됨" : "수동 비공개") : "정책 자동 적용",
      },
      totalSubmissions: rows.length,
      submissionRate: kit.sample_count ? Number(((rows.length / kit.sample_count) * 100).toFixed(1)) : 0,
      items: itemStats,
      csv: stringifyRows(csvRows),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
