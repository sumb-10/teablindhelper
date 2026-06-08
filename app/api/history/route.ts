import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import { canRevealAnswer, revealPolicyLabel, visibilityPolicyLabel } from "@/lib/domain/tasting";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const querySchema = z.object({
  kitId: z.string().uuid().optional(),
  q: z.string().trim().optional(),
});

export async function GET(request: Request) {
  try {
    const query = querySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const userClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user) return fail("로그인이 필요합니다.", 401);

    const admin = createSupabaseAdminClient();

    const { data: memberships, error: membershipError } = await admin
      .from("kit_memberships")
      .select("kit_id")
      .eq("user_id", user.id);
    if (membershipError) return fail(membershipError.message, 500);
    const kitIds = (memberships ?? []).map((row) => row.kit_id);
    if (kitIds.length === 0) return ok({ kits: [], submissions: [] });

    const { data: kits, error: kitError } = await admin
      .from("kits")
      .select("id, kit_name, kit_type, creator_name, deadline, reveal_policy, visibility_policy, identity_policy, sample_count, is_answer_revealed")
      .in("id", kitIds);
    if (kitError) return fail(kitError.message, 500);

    const { data: submissions, error: submissionError } = await admin
      .from("submissions")
      .select("id, kit_id, sample_code_id, answers_json, submitted_at, sample_codes(blind_code, item_id, sample_no, items(item_no, item_name_admin, origin, cultivar, processing, roast_level, answer_note))")
      .eq("user_id", user.id)
      .in("kit_id", query.kitId ? [query.kitId] : kitIds)
      .order("submitted_at", { ascending: false });
    if (submissionError) return fail(submissionError.message, 500);

    const visibleSubmissions = (submissions ?? []).map((submission) => {
      const kit = (kits ?? []).find((item) => item.id === submission.kit_id);
      const reveal = kit
        ? canRevealAnswer({
            policy: kit.reveal_policy,
            deadline: kit.deadline,
            submitted: true,
            manualRevealed: kit.is_answer_revealed,
          })
        : false;
      const sample = Array.isArray(submission.sample_codes) ? submission.sample_codes[0] : submission.sample_codes;
      const item = Array.isArray(sample?.items) ? sample?.items[0] : sample?.items;
      return {
        id: submission.id,
        kitId: submission.kit_id,
        blindCode: sample?.blind_code,
        sampleNo: sample?.sample_no,
        submittedAt: submission.submitted_at,
        answers: submission.answers_json,
        answerAvailable: reveal,
        answer: reveal
          ? {
              itemName: item?.item_name_admin,
              origin: item?.origin,
              cultivar: item?.cultivar,
              processing: item?.processing,
              roastLevel: item?.roast_level,
              answerNote: item?.answer_note,
            }
          : null,
      };
    });

    const search = query.q?.toLowerCase();
    const filteredSubmissions = search
      ? visibleSubmissions.filter((submission) => {
          const haystack = [
            submission.blindCode,
            (kits ?? []).find((kit) => kit.id === submission.kitId)?.kit_name,
            JSON.stringify(submission.answers),
            submission.answerAvailable ? submission.answer?.itemName : "",
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          return haystack.includes(search);
        })
      : visibleSubmissions;

    const kitSummaries = (kits ?? []).map((kit) => {
      const submittedCount = visibleSubmissions.filter((submission) => submission.kitId === kit.id).length;
      return {
        id: kit.id,
        name: kit.kit_name,
        type: kit.kit_type,
        creatorName: kit.creator_name,
        deadline: kit.deadline,
        sampleCount: kit.sample_count,
        submittedCount,
        remainingCount: Math.max(kit.sample_count - submittedCount, 0),
        revealPolicyLabel: revealPolicyLabel(kit.reveal_policy),
        visibilityPolicyLabel: visibilityPolicyLabel(kit.visibility_policy),
      };
    });

    return ok({
      kits: query.kitId ? kitSummaries.filter((kit) => kit.id === query.kitId) : kitSummaries,
      submissions: filteredSubmissions,
      notice: "아직 제출하지 않은 코드는 표시되지 않습니다.",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
