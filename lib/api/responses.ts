import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ ok: false, error: message, details }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("요청 형식이 올바르지 않습니다.", 422, error.flatten());
  }
  if (error instanceof Error && error.message.includes("Supabase")) {
    return fail(error.message, 500);
  }
  return fail(error instanceof Error ? error.message : "처리 중 오류가 발생했습니다.", 500);
}

