import { useNavigate, useParams, Link } from 'react-router';
import { useApp } from '../../context/AppContext';
import { MOCK_BLIND_CODES } from '../../data/mockData';
import { ChevronLeft } from 'lucide-react';

export function PreEvalPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { kits, user } = useApp();

  const blindCode = MOCK_BLIND_CODES.find(c => c.code === code?.toUpperCase());
  const kit = blindCode ? kits.find(k => k.id === blindCode.kitId) : null;

  if (!user || !blindCode || !kit) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 text-center">
          <p className="text-sm text-gray-500 mb-4">유효하지 않은 코드입니다.</p>
          <Link to="/" className="text-sm underline">홈으로 돌아가기</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        {/* Back */}
        <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          홈으로
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Pre-Evaluation</div>
          <h1 className="text-black">평가 안내</h1>
        </div>

        {/* Code info */}
        <div className="border border-gray-200 p-4 mb-6">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">블라인드 코드</div>
          <div className="text-2xl font-mono text-black tracking-widest">{code?.toUpperCase()}</div>
          <div className="text-xs text-gray-500 mt-2">이 코드는 등록된 키트에 포함되어 있습니다.</div>
        </div>

        {/* Kit info */}
        <div className="border border-gray-200 p-4 mb-6">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">키트 정보</div>
          <div className="text-sm text-black">{kit.name}</div>
          <div className="text-xs text-gray-500 mt-1">마감일 {kit.deadline}</div>
        </div>

        {/* Policy card */}
        <div className="border border-gray-200 p-4 mb-6">
          <div className="text-xs text-gray-500 uppercase tracking-wider mb-4">공개 정책</div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">정답</span>
              <span className="text-xs text-black border border-gray-200 px-2 py-1">{kit.revealPolicy}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">다른 사람 감상</span>
              <span className="text-xs text-black border border-gray-200 px-2 py-1">{kit.visibilityPolicy}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">내 표시명</span>
              <span className="text-xs text-black border border-gray-200 px-2 py-1">{kit.identityPolicy}</span>
            </div>
          </div>
        </div>

        {/* Notice */}
        <div className="bg-gray-50 border border-gray-200 p-4 mb-8">
          <p className="text-xs text-gray-600 leading-relaxed">
            제출 전에는 정답과 다른 사람의 감상을 볼 수 없습니다.
            평가 내용은 제출 후 수정할 수 없습니다.
          </p>
        </div>

        <button
          onClick={() => navigate(`/eval/form/${code}`)}
          className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors"
        >
          평가 시작
        </button>
      </div>
    </div>
  );
}
