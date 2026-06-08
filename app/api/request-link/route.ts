import { fail, ok } from "@/lib/api/responses";

export async function GET() {
  const url = process.env.NOTION_REQUEST_URL;
  if (!url) return fail("제작의뢰 노션 링크가 아직 설정되지 않았습니다.", 404);
  return ok({ url });
}
