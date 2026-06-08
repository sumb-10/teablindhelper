"use client";

import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "@/lib/router";
import { ChevronLeft, Download } from "lucide-react";

interface CreatorResult {
  kit: {
    name: string;
    sampleCount: number;
    identityPolicyLabel: string;
    revealStatus: string;
  };
  totalSubmissions: number;
  submissionRate: number;
  csv: string;
  items: Array<{
    itemNo: number;
    itemName: string;
    submissionCount: number;
    averages: Record<string, number>;
    memos: Array<{ identity: string; key: string; text: string }>;
  }>;
}

export function CreatorResultPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<CreatorResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    if (sessionStorage.getItem(`creator:${slug}`) !== "ok") {
      navigate(`/creator/result/${slug}/auth`);
      return;
    }
    fetch(`/api/creator/result?slug=${encodeURIComponent(slug)}`)
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok) setData(payload.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug, navigate]);

  const downloadCsv = () => {
    if (!data?.csv) return;
    const blob = new Blob([data.csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slug}-submissions.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-400">결과를 불러오는 중입니다.</div>;

  if (!data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-sm text-gray-500 mb-4">결과 페이지를 찾을 수 없습니다.</p>
          <Link to="/" className="text-sm underline">홈으로</Link>
        </div>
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

        <div className="mb-2">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">제작자 결과</div>
          <h1 className="text-black leading-tight text-xl">{data.kit.name}</h1>
          <div className="text-xs text-gray-400 mt-1">표시 방식: {data.kit.identityPolicyLabel}</div>
          <div className="text-xs text-gray-400 mt-1">정답 공개 상태: {data.kit.revealStatus}</div>
        </div>

        <div className="border border-gray-200 p-5 mb-6 mt-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">집계 현황</div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl text-black font-mono">{data.totalSubmissions}</div>
              <div className="text-xs text-gray-500 mt-1">전체 제출</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{data.kit.sampleCount}</div>
              <div className="text-xs text-gray-500 mt-1">전체 샘플</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{data.submissionRate}%</div>
              <div className="text-xs text-gray-500 mt-1">제출률</div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={downloadCsv} className="flex items-center gap-1.5 border border-gray-300 px-4 py-2.5 text-xs hover:border-black transition-colors">
            <Download size={14} />
            CSV 다운로드
          </button>
        </div>

        <div className="space-y-4">
          {data.items.map((item) => (
            <div key={item.itemNo} className="border border-gray-200 p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Item {item.itemNo}</div>
                  <div className="text-sm text-black">{item.itemName}</div>
                  <div className="text-xs text-gray-500 mt-1">제출 {item.submissionCount}건</div>
                </div>
              </div>

              <div className="border border-gray-100 p-3 mb-4">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">숫자 항목 평균</div>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(item.averages).map(([key, val]) => (
                    <div key={key} className="text-center">
                      <div className="text-xs text-gray-400 mb-1">{key}</div>
                      <div className="text-sm text-black font-mono">{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">감상 메모</div>
                <div className="space-y-2">
                  {item.memos.length === 0 ? (
                    <p className="text-xs text-gray-400">제출된 메모가 없습니다.</p>
                  ) : (
                    item.memos.map((memo, index) => (
                      <div key={`${memo.identity}-${memo.key}-${index}`} className="border-l-2 border-gray-200 pl-3">
                        <div className="text-xs text-gray-400 mb-0.5">{memo.identity} · {memo.key}</div>
                        <div className="text-xs text-gray-700">{memo.text}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
