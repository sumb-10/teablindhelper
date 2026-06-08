import { z } from "zod";
import { fail, handleApiError, ok } from "@/lib/api/responses";
import { BLIND_CODE_MESSAGE, blindCodeSchema, isDeadlinePassed, normalizeFields } from "@/lib/domain/tasting";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const submissionSchema = z.object({
  blindCode: blindCodeSchema,
  answers: z.record(z.string(), z.union([z.number(), z.string(), z.null()])),
});

function validateAnswers(fields: ReturnType<typeof normalizeFields>, answers: Record<string, number | string | null>) {
  const errors: string[] = [];
  for (const field of fields) {
    const value = answers[field.field_key];
    if (field.required && (value === undefined || value === null || value === "")) {
      errors.push(`${field.label}: 필수 항목입니다.`);
      continue;
    }
    if (value === undefined || value === null || value === "") continue;
    if (field.type === "number") {
      if (typeof value !== "number" || Number.isNaN(value)) {
        errors.push(`${field.label}: 숫자 값이어야 합니다.`);
        continue;
      }
      if (field.min !== undefined && value < field.min) errors.push(`${field.label}: 최소값은 ${field.min}입니다.`);
      if (field.max !== undefined && value > field.max) errors.push(`${field.label}: 최대값은 ${field.max}입니다.`);
      if (field.step) {
        const base = field.min ?? 0;
        const remainder = Math.abs((value - base) / field.step - Math.round((value - base) / field.step));
        if (remainder > 0.000001) errors.push(`${field.label}: 허용된 간격(${field.step})으로 입력해주세요.`);
      }
    }
    if (field.type === "text") {
      if (typeof value !== "string") {
        errors.push(`${field.label}: 텍스트 값이어야 합니다.`);
        continue;
      }
      const maxLength = field.max_length ?? 199;
      if (value.length > maxLength) errors.push(`${field.label}: 200자 미만으로 입력해주세요.`);
    }
  }
  return errors;
}

export async function POST(request: Request) {
  try {
    const body = submissionSchema.parse(await request.json());
    const userClient = await createSupabaseServerClient();
    const {
      data: { user },
    } = await userClient.auth.getUser();
    if (!user) return fail("로그인이 필요합니다.", 401);

    const admin = createSupabaseAdminClient();
    const { data: sampleCode, error: codeError } = await admin
      .from("sample_codes")
      .select("id, kit_id, item_id")
      .eq("blind_code", body.blindCode)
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
      .select("id, kit_type, status, deadline")
      .eq("id", sampleCode.kit_id)
      .single();
    if (kitError || !kit || kit.status !== "active") return fail(BLIND_CODE_MESSAGE, 403);
    if (isDeadlinePassed(kit.deadline)) return fail("제출 마감일이 지났습니다.", 403);

    const { data: existing } = await admin
      .from("submissions")
      .select("id")
      .eq("sample_code_id", sampleCode.id)
      .eq("user_id", user.id)
      .maybeSingle();
    if (existing) return fail("이미 제출한 코드입니다.", 409);

    const { data: formSchema } = await admin
      .from("form_schemas")
      .select("fields_json")
      .eq("kit_id", kit.id)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();

    const fields = normalizeFields(formSchema?.fields_json, kit.kit_type);
    const validationErrors = validateAnswers(fields, body.answers);
    if (validationErrors.length > 0) return fail("입력값을 확인해주세요.", 422, validationErrors);

    const { data: profile } = await admin.from("profiles").select("nickname").eq("id", user.id).maybeSingle();
    const nicknameSnapshot = profile?.nickname ?? user.email?.split("@")[0] ?? "taster";

    const { data, error } = await admin
      .from("submissions")
      .insert({
        user_id: user.id,
        kit_id: sampleCode.kit_id,
        sample_code_id: sampleCode.id,
        nickname_snapshot: nicknameSnapshot,
        answers_json: body.answers,
      })
      .select()
      .single();
    if (error) return fail(error.message, 500);

    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
