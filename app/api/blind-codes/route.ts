import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import {
  BLIND_CODE_MESSAGE,
  blindCodeSchema,
  canRevealAnswer,
  canShowOthers,
  identityPolicyLabel,
  isDeadlinePassed,
  normalizeFields,
  revealPolicyLabel,
  visibilityPolicyLabel,
} from "@/lib/domain/tasting";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const querySchema = z.object({
  code: blindCodeSchema,
});

export async function GET(request: Request) {
  try {
    const params = querySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    const userClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user) return fail("로그인이 필요합니다.", 401);

    const admin = createSupabaseAdminClient();
    const { data: sampleCode, error: codeError } = await admin
      .from("sample_codes")
      .select("id, kit_id, item_id, sample_no, blind_code")
      .eq("blind_code", params.code)
      .single();
    if (codeError || !sampleCode) return fail(BLIND_CODE_MESSAGE, 403);

    const { data: membership } = await admin
      .from("kit_memberships")
      .select("kit_id")
      .eq("kit_id", sampleCode.kit_id)
      .eq("user_id", user.id)
      .single();
    if (!membership) return fail(BLIND_CODE_MESSAGE, 403);

    const { data: kit, error: kitError } = await admin
      .from("kits")
      .select("id, kit_name, kit_type, creator_name, deadline, reveal_policy, visibility_policy, identity_policy, status, is_answer_revealed, sample_count")
      .eq("id", sampleCode.kit_id)
      .single();
    if (kitError || !kit || kit.status !== "active") return fail(BLIND_CODE_MESSAGE, 403);
    if (isDeadlinePassed(kit.deadline)) return fail("제출 마감일이 지났습니다.", 403);

    const { data: existingSubmission } = await admin
      .from("submissions")
      .select("id, answers_json, submitted_at")
      .eq("sample_code_id", sampleCode.id)
      .eq("user_id", user.id)
      .maybeSingle();

    const { data: formSchema } = await admin
      .from("form_schemas")
      .select("fields_json")
      .eq("kit_id", kit.id)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    const submitted = Boolean(existingSubmission);
    const answerAvailable = canRevealAnswer({
      policy: kit.reveal_policy,
      deadline: kit.deadline,
      submitted,
      manualRevealed: kit.is_answer_revealed,
    });

    let answer: unknown = null;
    if (answerAvailable) {
      const { data: item } = await admin
        .from("items")
        .select("item_name_admin, origin, cultivar, processing, roast_level, answer_note")
        .eq("id", sampleCode.item_id)
        .single();
      answer = item ?? null;
    }

    return ok({
      blindCode: sampleCode.blind_code,
      sampleCodeId: sampleCode.id,
      kit: {
        id: kit.id,
        name: kit.kit_name,
        type: kit.kit_type,
        creatorName: kit.creator_name,
        deadline: kit.deadline,
        sampleCount: kit.sample_count,
        revealPolicy: kit.reveal_policy,
        revealPolicyLabel: revealPolicyLabel(kit.reveal_policy),
        visibilityPolicy: kit.visibility_policy,
        visibilityPolicyLabel: visibilityPolicyLabel(kit.visibility_policy),
        identityPolicy: kit.identity_policy,
        identityPolicyLabel: identityPolicyLabel(kit.identity_policy),
      },
      formFields: normalizeFields(formSchema?.fields_json, kit.kit_type),
      submission: existingSubmission ?? null,
      permissions: {
        answerAvailable,
        othersAvailable: canShowOthers({
          policy: kit.visibility_policy,
          deadline: kit.deadline,
          submitted,
        }),
      },
      answer,
    });
  } catch (error) {
    if (error instanceof z.ZodError) return fail(BLIND_CODE_MESSAGE, 403);
    return handleApiError(error);
  }
}
