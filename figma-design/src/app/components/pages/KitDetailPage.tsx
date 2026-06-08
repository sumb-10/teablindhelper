import { useParams, Link } from 'react-router';
import { useApp } from '../../context/AppContext';
import { MOCK_BLIND_CODES } from '../../data/mockData';
import { ChevronLeft } from 'lucide-react';

export function KitDetailPage() {
  const { kitId } = useParams<{ kitId: string }>();
  const { kits, submissions } = useApp();

  const kit = kits.find(k => k.id === kitId);
  const kitSubmissions = submissions.filter(s => s.kitId === kitId);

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
        {/* Back */}
        <Link to="/history" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          블라인드 이력
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Kit Detail</div>
          <h1 className="text-black leading-tight text-xl">{kit.name}</h1>
          <div className="text-xs text-gray-400 mt-1">{kit.kitType} · {kit.creatorName}</div>
        </div>

        {/* Stats */}
        <div className="border border-gray-200 p-5 mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">내 평가 현황</div>
          <div className="grid grid-cols-3 gap-4 text-center mb-4">
            <div>
              <div className="text-2xl text-black font-mono">{kit.totalSamples}</div>
              <div className="text-xs text-gray-500 mt-1">전체 샘플</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{kitSubmissions.length}</div>
              <div className="text-xs text-gray-500 mt-1">제출 완료</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{kit.totalSamples - kitSubmissions.length}</div>
              <div className="text-xs text-gray-500 mt-1">남은 예상</div>
            </div>
          </div>
          {/* Progress */}
          <div className="h-px bg-gray-100">
            <div
              className="h-px bg-black transition-all"
              style={{ width: `${Math.round((kitSubmissions.length / kit.totalSamples) * 100)}%` }}
            />
          </div>
        </div>

        {/* Kit policies */}
        <div className="border border-gray-200 p-5 mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">공개 정책</div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">정답 공개</span>
              <span className="text-black">{kit.revealPolicy}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">감상 공개</span>
              <span className="text-black">{kit.visibilityPolicy}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">표시명</span>
              <span className="text-black">{kit.identityPolicy}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-gray-500">마감일</span>
              <span className="text-black">{kit.deadline}</span>
            </div>
          </div>
        </div>

        {/* Submitted codes */}
        <div className="mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">내가 제출한 코드</div>
          {kitSubmissions.length === 0 ? (
            <div className="border border-dashed border-gray-200 p-6 text-center">
              <p className="text-xs text-gray-400">아직 제출한 코드가 없습니다.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 border border-gray-200">
              {kitSubmissions.map(sub => {
                const bc = MOCK_BLIND_CODES.find(c => c.code === sub.code);
                return (
                  <div key={sub.code} className="px-4 py-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-mono text-black tracking-widest">{sub.code}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 border border-gray-200 px-2 py-0.5">제출 완료</span>
                        {sub.answerRevealed ? (
                          <span className="text-xs text-black border border-black px-2 py-0.5">정답 공개됨</span>
                        ) : (
                          <span className="text-xs text-gray-400 border border-gray-200 px-2 py-0.5">정답 비공개</span>
                        )}
                      </div>
                    </div>
                    {sub.answerRevealed && bc && (
                      <div className="text-xs text-gray-500 mt-1">
                        정답: {bc.itemName}
                      </div>
                    )}
                    <div className="text-xs text-gray-400 mt-1">제출일 {sub.submittedAt}</div>
                    {/* Score summary — 5 per row */}
                    <div className="grid grid-cols-5 gap-1 mt-3">
                      {Object.entries(sub.scores).map(([key, val]) => (
                        <div key={key} className="text-center border border-gray-100 py-1.5">
                          <div className="text-xs text-gray-400">{key.slice(0, 2)}</div>
                          <div className="text-xs text-black font-mono">{val}</div>
                        </div>
                      ))}
                    </div>
                    {/* Text memos */}
                    {Object.values(sub.memos).some(v => v) && (
                      <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
                        {Object.entries(sub.memos)
                          .filter(([, v]) => v)
                          .map(([key, val]) => (
                            <div key={key} className="flex gap-2 text-xs">
                              <span className="text-gray-400 shrink-0">{key}</span>
                              <span className="text-gray-600">{val}</span>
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

        {/* Notice */}
        <div className="bg-gray-50 border border-gray-100 p-3">
          <p className="text-xs text-gray-400">아직 제출하지 않은 코드는 표시되지 않습니다.</p>
        </div>
      </div>
    </div>
  );
}
