import { useParams, Link, useNavigate } from 'react-router';
import { useApp } from '../../context/AppContext';
import { MOCK_BLIND_CODES } from '../../data/mockData';
import { Check, ChevronLeft } from 'lucide-react';

export function SubmitCompletePage() {
  const { code } = useParams<{ code: string }>();
  const { submissions, kits } = useApp();

  const submission = submissions.find(s => s.code === code?.toUpperCase());
  const blindCode = MOCK_BLIND_CODES.find(c => c.code === code?.toUpperCase());
  const kit = blindCode ? kits.find(k => k.id === blindCode.kitId) : null;

  const answerAvailable = submission?.answerRevealed ?? false;
  const othersAvailable = kit?.visibilityPolicy === '제출 후 공개';
  const navigate = useNavigate();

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
        {/* Success indicator */}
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

        {/* Submission summary */}
        {submission && (
          <div className="border border-gray-200 p-4 mb-6">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">내 평가 요약</div>
            <div className="grid grid-cols-3 gap-3">
              {Object.entries(submission.scores).map(([key, val]) => (
                <div key={key} className="text-center">
                  <div className="text-xs text-gray-400 mb-1">{key}</div>
                  <div className="text-sm text-black font-mono">{val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="space-y-3 mb-6">
          <Link
            to={`/history/kit/${blindCode?.kitId}`}
            className="block w-full border border-black text-center py-3 text-sm text-black hover:bg-black hover:text-white transition-colors"
          >
            내 평가 보기
          </Link>

          <button
            disabled={!answerAvailable}
            className={`w-full border py-3 text-sm transition-colors ${
              answerAvailable
                ? 'border-black text-black hover:bg-black hover:text-white'
                : 'border-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            정답 확인
          </button>

          <button
            disabled={!othersAvailable}
            className={`w-full border py-3 text-sm transition-colors ${
              othersAvailable
                ? 'border-black text-black hover:bg-black hover:text-white'
                : 'border-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            다른 사람 감상 보기
          </button>
        </div>

        {/* Policy notices */}
        <div className="space-y-2">
          {!answerAvailable && (
            <div className="bg-gray-50 border border-gray-200 p-3">
              <p className="text-xs text-gray-500">이 키트는 아직 정답이 공개되지 않았습니다.</p>
            </div>
          )}
          {!othersAvailable && (
            <div className="bg-gray-50 border border-gray-200 p-3">
              <p className="text-xs text-gray-500">아직 다른 사람의 감상을 볼 수 없습니다.</p>
            </div>
          )}
        </div>

        {/* Go home */}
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
