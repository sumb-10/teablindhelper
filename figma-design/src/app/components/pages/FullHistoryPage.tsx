import { useState } from 'react';
import { Link } from 'react-router';
import { useApp } from '../../context/AppContext';
import { MOCK_BLIND_CODES } from '../../data/mockData';
import { ChevronLeft, Search } from 'lucide-react';

export function FullHistoryPage() {
  const { submissions, kits } = useApp();
  const [query, setQuery] = useState('');

  const enriched = submissions.map(sub => {
    const kit = kits.find(k => k.id === sub.kitId);
    const bc = MOCK_BLIND_CODES.find(c => c.code === sub.code);
    return { sub, kit, bc };
  });

  const filtered = enriched.filter(({ sub, kit, bc }) => {
    if (!query) return true;
    const q = query.toLowerCase();
    if (sub.code.toLowerCase().includes(q)) return true;
    if (kit?.name.toLowerCase().includes(q)) return true;
    if (sub.answerRevealed && bc?.itemName.toLowerCase().includes(q)) return true;
    if (Object.values(sub.memos).some(m => m.toLowerCase().includes(q))) return true;
    return false;
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        {/* Back */}
        <Link to="/history" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          블라인드 이력
        </Link>

        <div className="mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Full History</div>
          <h1 className="text-black">전체 펼쳐보기</h1>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="코드 또는 공개된 차 이름 검색"
            className="w-full border border-gray-300 pl-9 pr-4 py-3 text-sm focus:outline-none focus:border-black bg-white"
          />
        </div>

        {/* Search rule notice */}
        <div className="bg-gray-50 border border-gray-100 p-3 mb-6">
          <p className="text-xs text-gray-400 leading-relaxed">
            코드·키트명은 항상 검색 가능합니다. 차/커피 이름은 정답이 공개된 경우에만 검색됩니다.
            내 메모 내용도 검색할 수 있습니다.
          </p>
        </div>

        {/* Stats */}
        <div className="flex gap-6 mb-6 text-center">
          <div>
            <div className="text-2xl text-black font-mono">{submissions.length}</div>
            <div className="text-xs text-gray-500">전체 제출</div>
          </div>
          <div>
            <div className="text-2xl text-black font-mono">{filtered.length}</div>
            <div className="text-xs text-gray-500">검색 결과</div>
          </div>
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="border border-dashed border-gray-200 p-8 text-center">
            <p className="text-xs text-gray-400">검색 결과가 없습니다.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 border border-gray-200">
            {filtered.map(({ sub, kit, bc }) => (
              <div key={sub.code} className="px-4 py-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <span className="text-sm font-mono text-black tracking-widest">{sub.code}</span>
                    <div className="text-xs text-gray-500 mt-0.5 truncate">{kit?.name}</div>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <span className="text-xs text-gray-400 border border-gray-200 px-2 py-0.5">평가 완료</span>
                    {sub.answerRevealed && (
                      <span className="text-xs text-black border border-black px-2 py-0.5">정답 공개</span>
                    )}
                  </div>
                </div>
                {sub.answerRevealed && bc && (
                  <div className="text-xs text-gray-600 mb-1">정답: {bc.itemName}</div>
                )}
                <div className="text-xs text-gray-400">제출일 {sub.submittedAt}</div>
                {/* Highlighted memos */}
                {query && Object.entries(sub.memos).some(([, v]) => v.toLowerCase().includes(query.toLowerCase())) && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    {Object.entries(sub.memos)
                      .filter(([, v]) => v && v.toLowerCase().includes(query.toLowerCase()))
                      .map(([key, val]) => (
                        <div key={key} className="text-xs text-gray-500 mb-1">
                          <span className="text-gray-400">{key}: </span>{val}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
