import { z } from "zod";

export const BLIND_CODE_MESSAGE =
  "평가할 수 없는 코드입니다. 코드를 확인하거나, 먼저 키트를 등록해주세요.";

export const blindCodeSchema = z
  .string()
  .trim()
  .transform((value) => value.toUpperCase())
  .pipe(z.string().regex(/^[0-9A-F]{6}$/, "블라인드 코드는 6자리 대문자 16진수 형식입니다."));

export type RevealPolicy = "after_submit" | "after_deadline" | "manual" | "private";
export type VisibilityPolicy = "after_submit" | "after_deadline" | "creator_only" | "private";
export type IdentityPolicy = "anonymous" | "nickname" | "creator_only_nickname";
export type FieldType = "number" | "text";

export interface FormField {
  field_key: string;
  label: string;
  type: FieldType;
  min?: number;
  max?: number;
  step?: number;
  max_length?: number;
  required: boolean;
  order: number;
}

export const teaDefaultFields: FormField[] = [
  { field_key: "aroma_intensity", label: "향 강도", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 10 },
  { field_key: "sweetness", label: "단맛", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 20 },
  { field_key: "bitterness", label: "쓴맛", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 30 },
  { field_key: "astringency", label: "떫은맛", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 40 },
  { field_key: "body", label: "바디감", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 50 },
  { field_key: "finish", label: "여운", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 60 },
  { field_key: "preference", label: "선호도", type: "number", min: 0, max: 10, step: 1, required: true, order: 70 },
  { field_key: "aroma_note", label: "향 메모", type: "text", max_length: 199, required: false, order: 80 },
  { field_key: "taste_note", label: "맛 메모", type: "text", max_length: 199, required: false, order: 90 },
  { field_key: "identity_guess", label: "정체 추측", type: "text", max_length: 199, required: false, order: 100 },
  { field_key: "free_note", label: "자유 메모", type: "text", max_length: 199, required: false, order: 110 },
];

export const coffeeDefaultFields: FormField[] = [
  { field_key: "aroma", label: "아로마", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 10 },
  { field_key: "acidity", label: "산미", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 20 },
  { field_key: "sweetness", label: "단맛", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 30 },
  { field_key: "body", label: "바디", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 40 },
  { field_key: "bitterness", label: "쓴맛", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 50 },
  { field_key: "aftertaste", label: "후미", type: "number", min: 0, max: 5, step: 0.5, required: true, order: 60 },
  { field_key: "preference", label: "선호도", type: "number", min: 0, max: 10, step: 1, required: true, order: 70 },
  { field_key: "flavor_note", label: "향미 메모", type: "text", max_length: 199, required: false, order: 80 },
  { field_key: "roasting_guess", label: "로스팅 추측", type: "text", max_length: 199, required: false, order: 90 },
  { field_key: "origin_guess", label: "원산지 추측", type: "text", max_length: 199, required: false, order: 100 },
  { field_key: "free_note", label: "자유 메모", type: "text", max_length: 199, required: false, order: 110 },
];

export function normalizeFields(value: unknown, kitType: string | null | undefined): FormField[] {
  const fallback = kitType === "coffee" ? coffeeDefaultFields : teaDefaultFields;
  if (!value || typeof value !== "object") return fallback;
  const candidate = Array.isArray(value) ? value : (value as { fields?: unknown }).fields;
  if (!Array.isArray(candidate)) return fallback;

  const parsed = z
    .array(
      z.object({
        field_key: z.string().min(1),
        label: z.string().min(1),
        type: z.enum(["number", "text"]),
        min: z.coerce.number().optional(),
        max: z.coerce.number().optional(),
        step: z.coerce.number().positive().optional(),
        max_length: z.coerce.number().int().positive().optional(),
        required: z.coerce.boolean().default(false),
        order: z.coerce.number().int().default(0),
      }),
    )
    .safeParse(candidate);

  return parsed.success ? parsed.data.sort((a, b) => a.order - b.order) : fallback;
}

export function revealPolicyLabel(policy: RevealPolicy) {
  return {
    after_submit: "제출 후 공개",
    after_deadline: "마감 후 공개",
    manual: "제작자 수동 공개",
    private: "비공개",
  }[policy];
}

export function visibilityPolicyLabel(policy: VisibilityPolicy) {
  return {
    after_submit: "제출 후 공개",
    after_deadline: "마감 후 공개",
    creator_only: "제작자에게만 공개",
    private: "비공개",
  }[policy];
}

export function identityPolicyLabel(policy: IdentityPolicy) {
  return {
    anonymous: "완전 익명",
    nickname: "닉네임",
    creator_only_nickname: "제작자에게만 닉네임",
  }[policy];
}

export function isDeadlinePassed(deadline: string | null | undefined) {
  if (!deadline) return false;
  const deadlineEnd = new Date(`${deadline}T23:59:59.999`);
  return Number.isFinite(deadlineEnd.getTime()) && deadlineEnd < new Date();
}

export function canRevealAnswer({
  policy,
  deadline,
  submitted,
  manualRevealed,
}: {
  policy: RevealPolicy;
  deadline?: string | null;
  submitted: boolean;
  manualRevealed?: boolean | null;
}) {
  if (!submitted) return false;
  if (policy === "after_submit") return true;
  if (policy === "after_deadline") return isDeadlinePassed(deadline);
  if (policy === "manual") return manualRevealed === true;
  return false;
}

export function canShowOthers({
  policy,
  deadline,
  submitted,
}: {
  policy: VisibilityPolicy;
  deadline?: string | null;
  submitted: boolean;
}) {
  if (!submitted) return false;
  if (policy === "after_submit") return true;
  if (policy === "after_deadline") return isDeadlinePassed(deadline);
  return false;
}

export function anonymousName(index: number) {
  return `익명 ${index + 1}`;
}
