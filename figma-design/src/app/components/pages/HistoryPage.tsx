import { Link, useNavigate } from 'react-router';
import { useApp } from '../../context/AppContext';
import { ChevronRight, ChevronLeft } from 'lucide-react';

export function HistoryPage() {
  const { kits, registeredKitIds, submissions } = useApp();
  const navigate = useNavigate();
  const registeredKits = kits.filter(k => registeredKitIds.includes(k.id));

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

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Evaluation History</div>
          <h1 className="text-black">블라인드 이력</h1>
        </div>

        {registeredKits.length === 0 ? (
          <div className="border border-dashed border-gray-200 p-8 text-center">
            <p className="text-sm text-gray-500 mb-4">등록된 키트가 없습니다.</p>
            <Link to="/kit/register" className="text-sm underline text-black">키트 등록하기</Link>
          </div>
        ) : (
          <div className="space-y-4 mb-6">
            {registeredKits.map(kit => {
              const submittedCount = submissions.filter(s => s.kitId === kit.id).length;
              const progress = Math.round((submittedCount / kit.totalSamples) * 100);
              return (
                <div key={kit.id} className="border border-gray-200 p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="text-sm text-black mb-1 leading-tight">{kit.name}</div>
                      <div className="text-xs text-gray-400">{kit.kitType} · {kit.creatorName}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xl text-black font-mono">{submittedCount}</div>
                      <div className="text-xs text-gray-400">/ {kit.totalSamples}</div>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="h-px bg-gray-100 mb-4">
                    <div
                      className="h-px bg-black transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  <div className="space-y-1.5 mb-4">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">제출 완료</span>
                      <span className="text-black">{submittedCount} / {kit.totalSamples}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">정답 공개</span>
                      <span className="text-black">{kit.revealPolicy}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">다른 감상</span>
                      <span className="text-black">{kit.visibilityPolicy}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">마감일</span>
                      <span className="text-black">{kit.deadline}</span>
                    </div>
                  </div>

                  <Link
                    to={`/history/kit/${kit.id}`}
                    className="flex items-center justify-center gap-1 w-full border border-gray-300 py-2.5 text-xs text-gray-700 hover:border-black hover:text-black transition-colors"
                  >
                    상세 보기
                    <ChevronRight size={14} />
                  </Link>
                </div>
              );
            })}
          </div>
        )}

        {registeredKits.length > 0 && (
          <Link
            to="/history/all"
            className="block w-full border border-gray-300 text-center py-3 text-sm text-gray-700 hover:border-black hover:text-black transition-colors"
          >
            전체 펼쳐보기
          </Link>
        )}
      </div>
    </div>
  );
}
