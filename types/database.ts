export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Profile {
  id: string;
  email: string | null;
  nickname: string | null;
  created_at: string;
  updated_at: string;
}

export interface Kit {
  id: string;
  kit_name: string;
  creator_name: string | null;
  kit_type: "tea" | "coffee" | "mixed";
  description: string | null;
  deadline: string | null;
  reveal_policy: "after_submit" | "after_deadline" | "manual" | "private";
  visibility_policy: "after_submit" | "after_deadline" | "creator_only" | "private";
  identity_policy: "anonymous" | "nickname" | "creator_only_nickname";
  status: "draft" | "active" | "closed";
  entry_code: string;
  entry_password_hash: string;
  creator_result_slug: string;
  creator_result_password_hash: string;
  is_answer_revealed: boolean;
  sample_count: number;
  code_mapping_storage_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  kit_id: string;
  item_no: number;
  item_name_admin: string;
  category: string | null;
  origin: string | null;
  cultivar: string | null;
  processing: string | null;
  roast_level: string | null;
  quantity_per_sample: string | null;
  sample_count: number;
  answer_note: string | null;
  created_at: string;
}

export interface SampleCode {
  id: string;
  kit_id: string;
  item_id: string;
  sample_no: number;
  blind_code: string;
  created_at: string;
}

export interface FormSchema {
  id: string;
  kit_id: string;
  version: number;
  fields_json: Json;
  created_at: string;
}

export interface KitMembership {
  id: string;
  user_id: string;
  kit_id: string;
  registered_at: string;
}

export interface Submission {
  id: string;
  kit_id: string;
  sample_code_id: string;
  user_id: string;
  nickname_snapshot: string | null;
  answers_json: Json;
  submitted_at: string;
}
