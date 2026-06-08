"use client";

import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "@/lib/router";
import { Check, ChevronLeft } from "lucide-react";

interface EvalInfo {
  blindCode: string;
  submission: { answers_json: Record<string, unknown> } | null;
  permissions: { answerAvailable: boolean; othersAvailable: boolean };
  answer: {
    item_name_admin?: string;
    origin?: string;
    cultivar?: string;
    processing?: string;
    roast_level?: string;
    answer_note?: string;
  } | null;
  kit: { id: string; name: string };
}

export function SubmitCompletePage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [info, setInfo] = useState<EvalInfo | null>(null);

  useEffect(() => {
    if (!code) return;
    fetch(`/api/blind-codes?code=${encodeURIComponent(code.toUpperCase())}`)
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok) setInfo(payload.data);
      })
      .catch(() => undefined);
  }, [code]);

  const answers = info?.submission?.answers_json ?? {};

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors"
        >
          <ChevronLeft size={16} />
          뒤로가기
        </button>
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 border border-black flex items-center justify-center mb-4">
            <Check size={24} strokeWidth={1.5} />
          </div>
          <h1 className="text-black text-center">제출이 완료되었습니다.</h1>
          {code && (
            <div className="mt-2 text-xs text-gray-500 font-mono tracking-widest">
              Blind Code: {code.toUpperCase()}
            </div>
          )}
        </div>

        {Object.keys(answers).length > 0 && (
          <div className="border border-gray-200 p-4 mb-6">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">내 평가 요약</div>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(answers)
                .filter(([, value]) => typeof value === "number")
                .map(([key, val]) => (
                  <div key={key} className="text-center">
                    <div className="text-xs text-gray-400 mb-1">{key}</div>
                    <div className="text-sm text-black font-mono">{String(val)}</div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {info?.permissions.answerAvailable && info.answer && (
          <div className="border border-black p-4 mb-6">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">정답</div>
            <div className="text-sm text-black mb-2">{info.answer.item_name_admin}</div>
            <div className="space-y-1 text-xs text-gray-500">
              {info.answer.origin && <div>원산지: {info.answer.origin}</div>}
              {info.answer.cultivar && <div>품종: {info.answer.cultivar}</div>}
              {info.answer.processing && <div>가공: {info.answer.processing}</div>}
              {info.answer.roast_level && <div>로스팅: {info.answer.roast_level}</div>}
              {info.answer.answer_note && <div>메모: {info.answer.answer_note}</div>}
            </div>
          </div>
        )}

        <div className="space-y-3 mb-6">
          <Link
            to={`/history/${info?.kit.id ?? ""}`}
            className="block w-full border border-black text-center py-3 text-sm text-black hover:bg-black hover:text-white transition-colors"
          >
            내 평가 보기
          </Link>

          <button
            disabled={!info?.permissions.answerAvailable}
            className={`w-full border py-3 text-sm transition-colors ${
              info?.permissions.answerAvailable
                ? "border-black text-black hover:bg-black hover:text-white"
                : "border-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            정답 확인
          </button>

          <button
            disabled={!info?.permissions.othersAvailable}
            className={`w-full border py-3 text-sm transition-colors ${
              info?.permissions.othersAvailable
                ? "border-black text-black hover:bg-black hover:text-white"
                : "border-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            다른 사람 감상 보기
          </button>
        </div>

        <div className="space-y-2">
          {!info?.permissions.answerAvailable && (
            <div className="bg-gray-50 border border-gray-200 p-3">
              <p className="text-xs text-gray-500">이 키트는 아직 정답이 공개되지 않았습니다.</p>
            </div>
          )}
          {!info?.permissions.othersAvailable && (
            <div className="bg-gray-50 border border-gray-200 p-3">
              <p className="text-xs text-gray-500">아직 다른 사람의 감상을 볼 수 없습니다.</p>
            </div>
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <Link
            to="/"
            className="block w-full bg-black text-white text-center py-3 text-sm hover:bg-gray-900 transition-colors"
          >
            다른 코드 평가하기
          </Link>
        </div>
      </div>
    </div>
  );
}
