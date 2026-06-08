import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import { z } from "zod";
import { FormField } from "@/lib/domain/tasting";

export const kitInfoSchema = z.object({
  kit_name: z.string().min(1),
  creator_name: z.string().min(1),
  kit_type: z.enum(["tea", "coffee", "mixed"]),
  description: z.string().default(""),
  deadline: z.string().optional().or(z.literal("")),
  reveal_policy: z.enum(["after_submit", "after_deadline", "manual", "private"]),
  visibility_policy: z.enum(["after_submit", "after_deadline", "creator_only", "private"]),
  identity_policy: z.enum(["anonymous", "nickname", "creator_only_nickname"]),
  entry_code: z.string().min(1).transform((value) => value.trim().toUpperCase()),
  entry_password: z.string().min(1),
  creator_result_password: z.string().min(1),
  creator_result_slug: z.string().min(1).optional(),
});

export const itemCsvSchema = z.object({
  item_no: z.coerce.number().int().positive(),
  item_name_admin: z.string().min(1),
  category: z.string().optional().default(""),
  origin: z.string().optional().default(""),
  cultivar: z.string().optional().default(""),
  processing: z.string().optional().default(""),
  roast_level: z.string().optional().default(""),
  quantity_per_sample: z.string().optional().default(""),
  sample_count: z.coerce.number().int().positive(),
  answer_note: z.string().optional().default(""),
});

export const formFieldCsvSchema = z.object({
  field_key: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(["number", "text"]),
  min: z.string().optional().transform((value) => (value ? Number(value) : undefined)),
  max: z.string().optional().transform((value) => (value ? Number(value) : undefined)),
  step: z.string().optional().transform((value) => (value ? Number(value) : undefined)),
  max_length: z.string().optional().transform((value) => (value ? Number(value) : undefined)),
  required: z.string().transform((value) => ["true", "1", "yes", "y", "필수"].includes(value.toLowerCase())),
  order: z.coerce.number().int(),
});

function parseRows(csvText: string) {
  return parse(csvText, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  }) as Record<string, string>[];
}

export function parseKitInfoCsv(csvText: string) {
  const rows = parseRows(csvText);
  if (rows.length !== 1) throw new Error("kit_info.csv는 1행이어야 합니다.");
  return kitInfoSchema.parse(rows[0]);
}

export function parseItemsCsv(csvText: string) {
  const rows = parseRows(csvText);
  if (rows.length === 0) throw new Error("items.csv에 샘플 행이 없습니다.");
  return rows.map((row) => itemCsvSchema.parse(row));
}

export function parseFormFieldsCsv(csvText: string): FormField[] {
  const rows = parseRows(csvText);
  if (rows.length === 0) throw new Error("form_fields.csv에 평가 항목이 없습니다.");
  return rows.map((row) => formFieldCsvSchema.parse(row)).sort((a, b) => a.order - b.order);
}

export function stringifyRows(rows: Record<string, unknown>[]) {
  return stringify(rows, { header: true });
}

export function generateBlindCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(3));
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}
