import { fail, handleApiError, ok } from "@/lib/api/responses";
import { generateBlindCode, parseFormFieldsCsv, parseItemsCsv, parseKitInfoCsv, stringifyRows } from "@/lib/admin/csv";
import { hashPassword } from "@/lib/security/password";
import { createSupabaseAdminClient, createSupabaseServerClient } from "@/lib/supabase/server";

const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim())
  .filter(Boolean);

async function assertAdmin() {
  const userClient = await createSupabaseServerClient();
  const {
    data: { user },
  } = await userClient.auth.getUser();
  if (!user?.email || (adminEmails.length > 0 && !adminEmails.includes(user.email))) return null;
  return user;
}

async function readFile(formData: FormData, key: string) {
  const file = formData.get(key);
  if (!(file instanceof File)) throw new Error(`${key} 파일이 필요합니다.`);
  return file.text();
}

export async function GET() {
  try {
    const user = await assertAdmin();
    if (!user) return fail("관리자 권한이 필요합니다.", 403);
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase
      .from("kits")
      .select("id, kit_name, status, sample_count, created_at")
      .order("created_at", { ascending: false });
    if (error) return fail(error.message, 500);
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await assertAdmin();
    if (!user) return fail("관리자 권한이 필요합니다.", 403);

    const formData = await request.formData();
    const [kitInfoText, itemsText, formFieldsText] = await Promise.all([
      readFile(formData, "kit_info"),
      readFile(formData, "items"),
      readFile(formData, "form_fields"),
    ]);

    const kitInfo = parseKitInfoCsv(kitInfoText);
    const items = parseItemsCsv(itemsText);
    const fields = parseFormFieldsCsv(formFieldsText);
    const totalSamples = items.reduce((sum, item) => sum + item.sample_count, 0);

    const supabase = createSupabaseAdminClient();
    const { data: kit, error: kitError } = await supabase
      .from("kits")
      .insert({
        kit_name: kitInfo.kit_name,
        creator_name: kitInfo.creator_name,
        kit_type: kitInfo.kit_type,
        description: kitInfo.description || null,
        deadline: kitInfo.deadline || null,
        reveal_policy: kitInfo.reveal_policy,
        visibility_policy: kitInfo.visibility_policy,
        identity_policy: kitInfo.identity_policy,
        entry_code: kitInfo.entry_code,
        entry_password_hash: await hashPassword(kitInfo.entry_password),
        creator_result_slug: kitInfo.creator_result_slug ?? `${kitInfo.entry_code.toLowerCase()}-result`,
        creator_result_password_hash: await hashPassword(kitInfo.creator_result_password),
        sample_count: totalSamples,
        status: "active",
      })
      .select()
      .single();
    if (kitError) return fail(kitError.message, 500);

    const { data: insertedItems, error: itemError } = await supabase
      .from("items")
      .insert(
        items.map((item) => ({
          kit_id: kit.id,
          item_no: item.item_no,
          item_name_admin: item.item_name_admin,
          category: item.category || null,
          origin: item.origin || null,
          cultivar: item.cultivar || null,
          processing: item.processing || null,
          roast_level: item.roast_level || null,
          quantity_per_sample: item.quantity_per_sample || null,
          sample_count: item.sample_count,
          answer_note: item.answer_note || null,
        })),
      )
      .select();
    if (itemError) return fail(itemError.message, 500);

    const existingCodes = new Set<string>();
    const sampleRows: Array<Record<string, unknown>> = [];
    for (const item of insertedItems ?? []) {
      const source = items.find((row) => row.item_no === item.item_no);
      for (let sampleNo = 1; sampleNo <= (source?.sample_count ?? 1); sampleNo += 1) {
        let blindCode = generateBlindCode();
        while (existingCodes.has(blindCode)) blindCode = generateBlindCode();
        existingCodes.add(blindCode);
        sampleRows.push({
          kit_id: kit.id,
          item_id: item.id,
          sample_no: sampleNo,
          blind_code: blindCode,
        });
      }
    }

    const { data: sampleCodes, error: codeError } = await supabase.from("sample_codes").insert(sampleRows).select("blind_code, sample_no, item_id");
    if (codeError) return fail(codeError.message, 500);

    const { error: schemaError } = await supabase.from("form_schemas").insert({
      kit_id: kit.id,
      version: 1,
      fields_json: fields,
    });
    if (schemaError) return fail(schemaError.message, 500);

    const mappingRows = (sampleCodes ?? []).map((code) => {
      const item = (insertedItems ?? []).find((row) => row.id === code.item_id);
      return {
        item_no: item?.item_no,
        item_name_admin: item?.item_name_admin,
        sample_no: code.sample_no,
        blind_code: code.blind_code,
        quantity_per_sample: item?.quantity_per_sample,
      };
    });

    return ok({
      kitId: kit.id,
      totalSamples,
      mappingCsv: stringifyRows(mappingRows),
      mappingRows,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
