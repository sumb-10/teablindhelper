"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useNavigate, Link } from "@/lib/router";
import { ChevronLeft } from "lucide-react";

interface FormField {
  field_key: string;
  label: string;
  type: "number" | "text";
  min?: number;
  max?: number;
  step?: number;
  max_length?: number;
  required: boolean;
  order: number;
}

interface EvalInfo {
  blindCode: string;
  submission: unknown;
  kit: { name: string };
  formFields: FormField[];
}

function getScaleValues(min: number, max: number, step: number): number[] {
  const values: number[] = [];
  for (let value = min; value <= max + 0.000001; value = Math.round((value + step) * 100) / 100) {
    values.push(value);
  }
  return values;
}

export function EvalFormPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [info, setInfo] = useState<EvalInfo | null>(null);
  const [error, setError] = useState("");
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const { register, setValue, watch, handleSubmit, formState: { errors, isSubmitting } } = useForm<Record<string, number | string | null>>({
    mode: "onSubmit",
  });

  useEffect(() => {
    if (!code) return;
    fetch(`/api/blind-codes?code=${encodeURIComponent(code.toUpperCase())}`)
      .then((res) => res.json())
      .then((payload) => {
        if (!payload?.ok) {
          setError(payload?.error ?? "평가할 수 없는 코드입니다.");
          return;
        }
        if (payload.data.submission) {
          setError("이미 제출한 코드입니다.");
          return;
        }
        setInfo(payload.data);
      })
      .catch(() => setError("평가 정보를 불러오지 못했습니다."));
  }, [code]);

  const numberFields = useMemo(() => info?.formFields.filter((field) => field.type === "number") ?? [], [info]);
  const textFields = useMemo(() => info?.formFields.filter((field) => field.type === "text") ?? [], [info]);

  const submit = handleSubmit(async (answers) => {
    if (!info) return;
    setServerErrors([]);
    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ blindCode: info.blindCode, answers }),
    });
    const payload = await response.json().catch(() => null);
    if (!payload?.ok) {
      setServerErrors(Array.isArray(payload?.details) ? payload.details : [payload?.error ?? "제출 중 오류가 발생했습니다."]);
      return;
    }
    navigate(`/evaluate/${info.blindCode}/complete`);
  });

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <Link to="/" className="text-sm underline">홈으로 돌아가기</Link>
        </div>
      </div>
    );
  }

  if (!info) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm text-gray-400">평가 폼을 불러오는 중입니다.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <Link
          to={`/evaluate/${info.blindCode}`}
          className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors"
        >
          <ChevronLeft size={16} />
          평가 안내
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-1">Blind Code</div>
          <div className="text-3xl font-mono text-black tracking-widest">{info.blindCode}</div>
          <div className="text-xs text-gray-500 mt-2">{info.kit.name}</div>
        </div>

        <form onSubmit={submit}>
          {numberFields.length > 0 && (
            <div className="border border-gray-200 p-5 mb-6">
              <div className="text-xs text-gray-400 uppercase tracking-wider mb-5">점수 평가</div>
              {numberFields.map((field) => {
                const selected = watch(field.field_key) as number | null | undefined;
                return (
                  <div key={field.field_key} className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs text-gray-500 uppercase tracking-wider">{field.label}</label>
                      {selected !== undefined && selected !== null && (
                        <span className="text-xs font-mono text-black">{selected}</span>
                      )}
                    </div>
                    <input
                      type="hidden"
                      {...register(field.field_key, {
                        required: field.required ? "필수 항목입니다." : false,
                        valueAsNumber: true,
                      })}
                    />
                    <div className="flex flex-wrap gap-1">
                      {getScaleValues(field.min ?? 0, field.max ?? 5, field.step ?? 1).map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setValue(field.field_key, value, { shouldValidate: true })}
                          className={`px-2.5 py-1.5 text-xs border transition-colors ${
                            selected === value
                              ? "bg-black text-white border-black"
                              : "bg-white text-black border-gray-300 hover:border-black"
                          }`}
                        >
                          {value}
                        </button>
                      ))}
                    </div>
                    {errors[field.field_key] && <p className="text-red-600 text-xs mt-2">필수 항목입니다.</p>}
                  </div>
                );
              })}
            </div>
          )}

          {textFields.length > 0 && (
            <div className="border border-gray-200 p-5 mb-6">
              <div className="text-xs text-gray-400 uppercase tracking-wider mb-5">메모</div>
              {textFields.map((field) => {
                const current = String(watch(field.field_key) ?? "");
                const maxLength = field.max_length ?? 199;
                return (
                  <div key={field.field_key} className="mb-5">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs text-gray-500 uppercase tracking-wider">{field.label}</label>
                      <span className="text-xs text-gray-400 font-mono">{current.length} / 200</span>
                    </div>
                    <textarea
                      {...register(field.field_key, {
                        required: field.required ? "필수 항목입니다." : false,
                        maxLength: { value: maxLength, message: "200자 미만으로 입력해주세요." },
                      })}
                      rows={3}
                      maxLength={199}
                      className="w-full border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:border-black bg-white resize-none"
                      placeholder={`${field.label}을 입력하세요`}
                    />
                    {errors[field.field_key] && (
                      <p className="text-red-600 text-xs mt-2">{String(errors[field.field_key]?.message ?? "입력값을 확인해주세요.")}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {serverErrors.length > 0 && (
            <div className="border border-red-200 bg-red-50 p-4 mb-6">
              {serverErrors.map((item) => (
                <p key={item} className="text-red-600 text-xs">{item}</p>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "제출 중..." : "제출하기"}
          </button>

          <p className="text-xs text-gray-400 text-center mt-4">제출 후에는 수정할 수 없습니다.</p>
        </form>
      </div>
    </div>
  );
}
