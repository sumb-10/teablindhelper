"use client";

import { useEffect, useState } from "react";
import { useParams, Link } from "@/lib/router";
import { ChevronLeft } from "lucide-react";

interface KitSummary {
  id: string;
  name: string;
  type: string;
  creatorName: string | null;
  deadline: string | null;
  sampleCount: number;
  submittedCount: number;
  remainingCount: number;
  revealPolicyLabel: string;
  visibilityPolicyLabel: string;
}

interface SubmissionRow {
  id: string;
  blindCode: string;
  submittedAt: string;
  answers: Record<string, unknown>;
  answerAvailable: boolean;
  answer: { itemName?: string } | null;
}

export function KitDetailPage() {
  const { kitId } = useParams<{ kitId: string }>();
  const [kit, setKit] = useState<KitSummary | null>(null);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!kitId) return;
    fetch(`/api/history?kitId=${encodeURIComponent(kitId)}`)
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok) {
          setKit(payload.data.kits?.[0] ?? null);
          setSubmissions(payload.data.submissions ?? []);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [kitId]);

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-400">이력을 불러오는 중입니다.</div>;
  }

  if (!kit) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-sm text-gray-500 mb-4">키트를 찾을 수 없습니다.</p>
          <Link to="/history" className="text-sm underline">이력으로 돌아가기</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <Link to="/history" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          블라인드 이력
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">키트 상세</div>
          <h1 className="text-black leading-tight text-xl">{kit.name}</h1>
          <div className="text-xs text-gray-400 mt-1">{kit.type} · {kit.creatorName ?? "제작자 미표시"}</div>
        </div>

        <div className="border border-gray-200 p-5 mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">내 평가 현황</div>
          <div className="grid grid-cols-3 gap-4 text-center mb-4">
            <div>
              <div className="text-2xl text-black font-mono">{kit.sampleCount}</div>
              <div className="text-xs text-gray-500 mt-1">전체 샘플</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{kit.submittedCount}</div>
              <div className="text-xs text-gray-500 mt-1">제출 완료</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{kit.remainingCount}</div>
              <div className="text-xs text-gray-500 mt-1">남은 예상</div>
            </div>
          </div>
          <div className="h-px bg-gray-100">
            <div className="h-px bg-black transition-all" style={{ width: `${kit.sampleCount ? Math.round((kit.submittedCount / kit.sampleCount) * 100) : 0}%` }} />
          </div>
        </div>

        <div className="border border-gray-200 p-5 mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">공개 정책</div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">정답 공개</span>
              <span className="text-black">{kit.revealPolicyLabel}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">감상 공개</span>
              <span className="text-black">{kit.visibilityPolicyLabel}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">마감일</span>
              <span className="text-black">{kit.deadline ?? "없음"}</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">내가 제출한 코드</div>
          {submissions.length === 0 ? (
            <div className="border border-dashed border-gray-200 p-6 text-center">
              <p className="text-xs text-gray-400">아직 제출한 코드가 없습니다.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 border border-gray-200">
              {submissions.map((submission) => (
                <div key={submission.id} className="px-4 py-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-mono text-black tracking-widest">{submission.blindCode}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400 border border-gray-200 px-2 py-0.5">제출 완료</span>
                      {submission.answerAvailable ? (
                        <span className="text-xs text-black border border-black px-2 py-0.5">정답 공개됨</span>
                      ) : (
                        <span className="text-xs text-gray-400 border border-gray-200 px-2 py-0.5">정답 비공개</span>
                      )}
                    </div>
                  </div>
                  {submission.answerAvailable && submission.answer?.itemName && (
                    <div className="text-xs text-gray-500 mt-1">정답: {submission.answer.itemName}</div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">제출일 {submission.submittedAt?.slice(0, 10)}</div>
                  <div className="grid grid-cols-5 gap-1 mt-3">
                    {Object.entries(submission.answers)
                      .filter(([, value]) => typeof value === "number")
                      .map(([key, val]) => (
                        <div key={key} className="text-center border border-gray-100 py-1.5">
                          <div className="text-xs text-gray-400">{key.slice(0, 2)}</div>
                          <div className="text-xs text-black font-mono">{String(val)}</div>
                        </div>
                      ))}
                  </div>
                  {Object.values(submission.answers).some((value) => typeof value === "string" && value) && (
                    <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
                      {Object.entries(submission.answers)
                        .filter(([, value]) => typeof value === "string" && value)
                        .map(([key, val]) => (
                          <div key={key} className="flex gap-2 text-xs">
                            <span className="text-gray-400 shrink-0">{key}</span>
                            <span className="text-gray-600">{String(val)}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-gray-50 border border-gray-100 p-3">
          <p className="text-xs text-gray-400">아직 제출하지 않은 코드는 표시되지 않습니다.</p>
        </div>
      </div>
    </div>
  );
}
