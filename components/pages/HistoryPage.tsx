"use client";

import { useEffect, useState } from "react";
import { Link, useNavigate } from "@/lib/router";
import { ChevronRight, ChevronLeft } from "lucide-react";

interface KitSummary {
  id: string;
  name: string;
  type: string;
  creatorName: string | null;
  deadline: string | null;
  sampleCount: number;
  submittedCount: number;
  revealPolicyLabel: string;
  visibilityPolicyLabel: string;
}

export function HistoryPage() {
  const navigate = useNavigate();
  const [kits, setKits] = useState<KitSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/history")
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok) setKits(payload.data.kits ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          뒤로가기
        </button>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">블라인드 이력</div>
          <h1 className="text-black">블라인드 이력</h1>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400">이력을 불러오는 중입니다.</p>
        ) : kits.length === 0 ? (
          <div className="border border-dashed border-gray-200 p-8 text-center">
            <p className="text-sm text-gray-500 mb-4">등록된 키트가 없습니다.</p>
            <Link to="/register-kit" className="text-sm underline text-black">키트 등록하기</Link>
          </div>
        ) : (
          <div className="space-y-4 mb-6">
            {kits.map((kit) => {
              const progress = kit.sampleCount ? Math.round((kit.submittedCount / kit.sampleCount) * 100) : 0;
              return (
                <div key={kit.id} className="border border-gray-200 p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="text-sm text-black mb-1 leading-tight">{kit.name}</div>
                      <div className="text-xs text-gray-400">{kit.type} · {kit.creatorName ?? "제작자 미표시"}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl text-black font-mono">{kit.submittedCount}</div>
                      <div className="text-xs text-gray-400">/ {kit.sampleCount}</div>
                    </div>
                  </div>

                  <div className="h-px bg-gray-100 mb-4">
                    <div className="h-px bg-black transition-all" style={{ width: `${progress}%` }} />
                  </div>

                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">제출 완료</span>
                      <span className="text-black">{kit.submittedCount} / {kit.sampleCount}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">정답 공개</span>
                      <span className="text-black">{kit.revealPolicyLabel}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">다른 감상</span>
                      <span className="text-black">{kit.visibilityPolicyLabel}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">마감일</span>
                      <span className="text-black">{kit.deadline ?? "없음"}</span>
                    </div>
                  </div>

                  <Link to={`/history/${kit.id}`} className="flex items-center justify-center gap-1 w-full border border-gray-300 py-2.5 text-xs text-gray-700 hover:border-black hover:text-black transition-colors">
                    상세 보기
                    <ChevronRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {kits.length > 0 && (
          <Link to="/history/all" className="block w-full border border-gray-300 text-center py-3 text-sm text-gray-700 hover:border-black hover:text-black transition-colors">
            전체 펼쳐보기
          </Link>
        )}
      </div>
    </div>
  );
}
