import { useParams, useNavigate, Link } from 'react-router';
import { useApp } from '../../context/AppContext';
import { CREATOR_RESULT_DATA, MOCK_KITS } from '../../data/mockData';
import { ChevronLeft, Download } from 'lucide-react';

export function CreatorResultPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { authenticatedCreatorSlugs } = useApp();

  const isAuth = authenticatedCreatorSlugs.includes(slug ?? '');

  if (!isAuth) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <p className="text-sm text-gray-500 mb-4">인증이 필요합니다.</p>
          <button
            onClick={() => navigate(`/creator/result/${slug}/auth`)}
            className="text-sm underline text-black"
          >
            비밀번호 입력하기
          </button>
        </div>
      </div>
    );
  }

  const data = CREATOR_RESULT_DATA[slug as keyof typeof CREATOR_RESULT_DATA];
  const kit = MOCK_KITS.find(k => k.creatorResultSlug === slug);

  if (!data || !kit) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-sm text-gray-500 mb-4">결과 페이지를 찾을 수 없습니다.</p>
          <Link to="/" className="text-sm underline">홈으로</Link>
        </div>
      </div>
    );
  }

  const submissionRate = ((data.totalSubmissions / data.totalSamples) * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        {/* Back */}
        <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          홈으로
        </Link>

        {/* Header */}
        <div className="mb-2">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Creator Dashboard</div>
          <h1 className="text-black leading-tight text-xl">{data.kitName}</h1>
          <div className="text-xs text-gray-400 mt-1">
            표시 방식: {kit.identityPolicy}
          </div>
        </div>

        {/* Aggregate stats */}
        <div className="border border-gray-200 p-5 mb-6 mt-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">집계 현황</div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl text-black font-mono">{data.totalSubmissions}</div>
              <div className="text-xs text-gray-500 mt-1">전체 제출</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{data.totalSamples}</div>
              <div className="text-xs text-gray-500 mt-1">전체 샘플</div>
            </div>
            <div>
              <div className="text-2xl text-black font-mono">{submissionRate}%</div>
              <div className="text-xs text-gray-500 mt-1">제출률</div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => alert('CSV 다운로드 기능은 실제 운영 시 제공됩니다.')}
            className="flex items-center gap-1.5 border border-gray-300 px-4 py-2.5 text-xs hover:border-black transition-colors"
          >
            <Download size={14} />
            CSV 다운로드
          </button>
          <button
            onClick={() => alert('코드별 제출 상태를 표시합니다.')}
            className="border border-gray-300 px-4 py-2.5 text-xs hover:border-black transition-colors"
          >
            코드별 제출 상태
          </button>
          <button
            onClick={() => alert('정답 공개 상태를 확인합니다.')}
            className="border border-gray-300 px-4 py-2.5 text-xs hover:border-black transition-colors"
          >
            정답 공개 상태
          </button>
        </div>

        {/* Item result cards */}
        <div className="space-y-4">
          {data.items.map(item => (
            <div key={item.itemNo} className="border border-gray-200 p-5">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Item {item.itemNo}</div>
                  <div className="text-xs text-gray-500">제출 {item.submissions}건</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400">선호도 평균</div>
                  <div className="text-xl text-black font-mono">{item.scores.선호도}</div>
                </div>
              </div>

              {/* Score grid */}
              <div className="border border-gray-100 p-3 mb-4">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">점수 평균</div>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(item.scores)
                    .filter(([k]) => k !== '선호도')
                    .map(([key, val]) => (
                      <div key={key} className="text-center">
                        <div className="text-xs text-gray-400 mb-1">{key}</div>
                        <div className="text-sm text-black font-mono">{val}</div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Memos */}
              <div>
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">감상 메모</div>
                <div className="space-y-2">
                  {item.memos.map((memo, i) => (
                    <div key={i} className="border-l-2 border-gray-200 pl-3">
                      <div className="text-xs text-gray-400 mb-0.5">{memo.identity}</div>
                      <div className="text-xs text-gray-700">{memo.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
