"use client";

import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "@/lib/router";
import { ChevronLeft } from "lucide-react";

interface EvalInfo {
  blindCode: string;
  submission: unknown;
  kit: {
    name: string;
    deadline: string | null;
    revealPolicyLabel: string;
    visibilityPolicyLabel: string;
    identityPolicyLabel: string;
  };
}

export function PreEvalPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [info, setInfo] = useState<EvalInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!code) return;
    fetch(`/api/blind-codes?code=${encodeURIComponent(code.toUpperCase())}`)
      .then((res) => res.json())
      .then((payload) => {
        if (!payload?.ok) {
          setError(payload?.error ?? "평가할 수 없는 코드입니다.");
          return;
        }
        setInfo(payload.data);
      })
      .catch(() => setError("평가 정보를 불러오지 못했습니다."));
  }, [code]);

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <Link to="/" className="text-sm underline">홈으로 돌아가기</Link>
        </div>
      </div>
    );
  }

  if (!info) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm text-gray-400">평가 정보를 확인 중입니다.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          홈으로
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">평가 전 안내</div>
          <h1 className="text-black">평가 안내</h1>
        </div>

        <div className="border border-gray-200 p-4 mb-6">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">블라인드 코드</div>
          <div className="text-2xl font-mono text-black tracking-widest">{info.blindCode}</div>
          <div className="text-xs text-gray-500 mt-2">이 코드는 등록된 키트에 포함되어 있습니다.</div>
        </div>

        <div className="border border-gray-200 p-4 mb-6">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">키트 정보</div>
          <div className="text-sm text-black">{info.kit.name}</div>
          <div className="text-xs text-gray-500 mt-1">마감일 {info.kit.deadline ?? "없음"}</div>
        </div>

        <div className="border border-gray-200 p-4 mb-6">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-4">공개 정책</div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">정답</span>
              <span className="text-xs text-black border border-gray-200 px-2 py-1">{info.kit.revealPolicyLabel}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">다른 사람 감상</span>
              <span className="text-xs text-black border border-gray-200 px-2 py-1">{info.kit.visibilityPolicyLabel}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">내 표시명</span>
              <span className="text-xs text-black border border-gray-200 px-2 py-1">{info.kit.identityPolicyLabel}</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 border border-gray-200 p-4 mb-8">
          <p className="text-xs text-gray-600 leading-relaxed">
            제출 전에는 정답과 다른 사람의 감상을 볼 수 없습니다. 평가 내용은 제출 후 수정할 수 없습니다.
          </p>
        </div>

        <button
          onClick={() => navigate(`/evaluate/${info.blindCode}/form`)}
          disabled={Boolean(info.submission)}
          className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors disabled:opacity-40"
        >
          {info.submission ? "이미 제출한 코드입니다" : "평가 시작"}
        </button>
      </div>
    </div>
  );
}
