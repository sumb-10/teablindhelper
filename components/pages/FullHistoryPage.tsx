"use client";

import { useEffect, useState } from "react";
import { Link } from "@/lib/router";
import { ChevronLeft, Search } from "lucide-react";

interface KitSummary {
  id: string;
  name: string;
}

interface SubmissionRow {
  id: string;
  kitId: string;
  blindCode: string;
  submittedAt: string;
  answers: Record<string, unknown>;
  answerAvailable: boolean;
  answer: { itemName?: string } | null;
}

export function FullHistoryPage() {
  const [query, setQuery] = useState("");
  const [kits, setKits] = useState<KitSummary[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const url = query ? `/api/history?q=${encodeURIComponent(query)}` : "/api/history";
      fetch(url)
        .then((res) => res.json())
        .then((payload) => {
          if (payload?.ok) {
            setKits(payload.data.kits ?? []);
            setSubmissions(payload.data.submissions ?? []);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <Link to="/history" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          블라인드 이력
        </Link>

        <div className="mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">전체 이력</div>
          <h1 className="text-black">전체 펼쳐보기</h1>
        </div>

        <div className="relative mb-6">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="코드, 키트명, 내 메모, 공개된 이름 검색"
            className="w-full border border-gray-300 pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-black bg-white"
          />
        </div>

        <div className="bg-gray-50 border border-gray-100 p-3 mb-6">
          <p className="text-xs text-gray-400 leading-relaxed">
            코드·키트명·내 메모는 검색 가능합니다. 차/커피 이름은 정답이 공개된 경우에만 검색됩니다.
          </p>
        </div>

        <div className="flex gap-6 mb-6 text-center">
          <div>
            <div className="text-2xl text-black font-mono">{submissions.length}</div>
            <div className="text-xs text-gray-500">검색 결과</div>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-gray-400">이력을 불러오는 중입니다.</p>
        ) : submissions.length === 0 ? (
          <div className="border border-dashed border-gray-200 p-8 text-center">
            <p className="text-xs text-gray-400">검색 결과가 없습니다.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 border border-gray-200">
            {submissions.map((submission) => {
              const kit = kits.find((item) => item.id === submission.kitId);
              return (
                <div key={submission.id} className="px-4 py-4">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <span className="text-sm font-mono text-black tracking-widest">{submission.blindCode}</span>
                      <div className="text-xs text-gray-500 mt-0.5 truncate">{kit?.name}</div>
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-1">
                      <span className="text-xs text-gray-400 border border-gray-200 px-2 py-0.5">평가 완료</span>
                      {submission.answerAvailable && <span className="text-xs text-black border border-black px-2 py-0.5">정답 공개</span>}
                    </div>
                  </div>
                  {submission.answerAvailable && submission.answer?.itemName && (
                    <div className="text-xs text-gray-600 mb-1">정답: {submission.answer.itemName}</div>
                  )}
                  <div className="text-xs text-gray-400">제출일 {submission.submittedAt?.slice(0, 10)}</div>
                  {Object.entries(submission.answers).some(([, value]) => typeof value === "string" && value) && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      {Object.entries(submission.answers)
                        .filter(([, value]) => typeof value === "string" && value)
                        .slice(0, 3)
                        .map(([key, val]) => (
                          <div key={key} className="text-xs text-gray-500 mb-1">
                            <span className="text-gray-400">{key}: </span>{String(val)}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
