import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useApp } from '../../context/AppContext';
import { MOCK_KITS } from '../../data/mockData';
import { ChevronLeft } from 'lucide-react';

export function CreatorResultAuthPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { authenticateCreatorSlug } = useApp();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const kit = MOCK_KITS.find(k => k.creatorResultSlug === slug);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kit) {
      setError('존재하지 않는 결과 페이지입니다.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      if (password === kit.creatorResultPassword) {
        authenticateCreatorSlug(slug!);
        navigate(`/creator/result/${slug}`);
      } else {
        setError('비밀번호가 올바르지 않습니다.');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        {/* Back */}
        <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          홈으로
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Creator Access</div>
          <h1 className="text-black">제작자 결과 페이지</h1>
        </div>

        {kit && (
          <div className="border border-gray-200 p-4 mb-6">
            <div className="text-xs text-gray-400 mb-1">키트</div>
            <div className="text-sm text-black">{kit.name}</div>
          </div>
        )}

        <p className="text-sm text-gray-500 mb-8 leading-relaxed">
          제작자에게 발급된 결과 페이지 비밀번호를 입력하세요.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              placeholder="••••••••"
              className="w-full border border-gray-300 px-4 py-3 text-base focus:outline-none focus:border-black bg-white"
              required
            />
            {error && (
              <p className="text-red-600 text-xs mt-2">{error}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors disabled:opacity-50"
          >
            {loading ? '확인 중...' : '결과 보기'}
          </button>
        </form>

        {/* Hint */}
        <div className="mt-8 border border-dashed border-gray-200 p-4">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">테스트 비밀번호</div>
          <div className="text-xs text-gray-500">
            spring2026-result: <span className="font-mono text-black">creator123</span>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            ethiopia-result: <span className="font-mono text-black">creator456</span>
          </div>
        </div>
      </div>
    </div>
  );
}
