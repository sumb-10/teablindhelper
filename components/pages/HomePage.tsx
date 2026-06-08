"use client";

import { useEffect, useState } from 'react';
import { useNavigate, Link } from '@/lib/router';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<{ email: string; nickname: string } | null>(null);
  const [kits, setKits] = useState<Array<{ kit_id: string; kits: { kit_name: string; sample_count: number } | { kit_name: string; sample_count: number }[] | null }>>([]);
  const [codeInput, setCodeInput] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch('/api/me').then((res) => res.json()).catch(() => null),
      fetch('/api/kits').then((res) => res.json()).catch(() => null),
    ]).then(([mePayload, kitsPayload]) => {
      if (!alive) return;
      if (mePayload?.ok) setUser({ email: mePayload.data.email, nickname: mePayload.data.nickname });
      if (kitsPayload?.ok) setKits(kitsPayload.data ?? []);
      setChecking(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const handleGoogleLogin = async () => {
    const response = await fetch('/api/auth/google', { method: 'POST' });
    const payload = await response.json();
    if (payload.ok && payload.data?.url) {
      window.location.href = payload.data.url;
      return;
    }
  };

  const handleEval = async () => {
    if (!user) {
      setError('평가를 시작하려면 먼저 로그인해주세요.');
      return;
    }
    const code = codeInput.trim().toUpperCase();
    if (!code) {
      setError('블라인드 코드를 입력해주세요.');
      return;
    }
    const response = await fetch(`/api/blind-codes?code=${encodeURIComponent(code)}`);
    const payload = await response.json().catch(() => null);
    if (payload?.ok && payload.data?.submission) {
      setError('이미 제출한 코드입니다.');
      return;
    }
    if (!payload?.ok) {
      setError(payload?.error ?? '평가할 수 없는 코드입니다. 코드를 확인하거나, 먼저 키트를 등록해주세요.');
      return;
    }
    setError('');
    navigate(`/evaluate/${code}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleEval();
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-12 pb-28">
        {/* Header */}
        <div className="mb-10">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Blind Tasting Kit</div>
          <h1 className="text-black leading-tight">Tea & Coffee<br />Blind Tasting</h1>
        </div>

        {/* Auth */}
        {checking ? (
          <div className="mb-8 border border-gray-200 p-4">
            <p className="text-sm text-gray-500">로그인 상태를 확인 중입니다.</p>
          </div>
        ) : !user ? (
          <div className="mb-8 border border-gray-200 p-4">
            <p className="text-sm text-gray-500 mb-3">평가를 시작하려면 로그인이 필요합니다.</p>
            <button
              onClick={handleGoogleLogin}
              className="w-full border border-gray-300 text-black py-3 text-sm flex items-center justify-center gap-2 hover:border-black transition-colors"
            >
              <GoogleIcon />
              Google로 로그인
            </button>
          </div>
        ) : (
          <div className="mb-5 flex items-center gap-2 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-black inline-block" />
            {user.nickname} · {user.email}
          </div>
        )}

        {/* Blind Code Input */}
        <div className="mb-4">
          <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
            블라인드 코드 Blind Code
          </label>
          <input
            type="text"
            value={codeInput}
            onChange={e => { setCodeInput(e.target.value.toUpperCase()); setError(''); }}
            onKeyDown={handleKeyDown}
            placeholder="A3F91C"
            className="w-full border border-gray-300 px-4 py-3 text-base focus:outline-none focus:border-black bg-white tracking-widest placeholder:tracking-widest placeholder:text-gray-300"
            maxLength={6}
          />
          {error && (
            <p className="text-red-600 text-xs mt-2 leading-relaxed">{error}</p>
          )}
        </div>

        <button
          onClick={handleEval}
          className="w-full bg-black text-white py-3 text-base mb-3 hover:bg-gray-900 transition-colors"
        >
          평가 시작
        </button>

        <Link
          to="/register-kit"
          className="block w-full border border-gray-300 text-center py-3 text-base text-gray-700 hover:border-black hover:text-black transition-colors"
        >
          키트 등록
        </Link>

        {user && (
          <div className="mt-8 border-t border-gray-100 pt-5">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-3">등록한 키트</div>
            {kits.length === 0 ? (
              <p className="text-xs text-gray-400">등록된 키트가 없습니다.</p>
            ) : (
              <div className="space-y-2">
                {kits.slice(0, 3).map((row) => {
                  const kit = Array.isArray(row.kits) ? row.kits[0] : row.kits;
                  return (
                    <div key={row.kit_id} className="flex items-center justify-between border border-gray-200 px-3 py-2">
                      <span className="text-xs text-black">{kit?.kit_name ?? '키트'}</span>
                      <span className="text-xs text-gray-400">{kit?.sample_count ?? 0}개</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
