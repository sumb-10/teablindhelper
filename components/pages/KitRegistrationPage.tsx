"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from '@/lib/router';
import { ChevronLeft } from 'lucide-react';

export function KitRegistrationPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, setValue } = useForm<{ entryCode: string; entryPassword: string }>();
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [loading, setLoading] = useState(false);

  const submit = handleSubmit(async (values) => {
    setLoading(true);
    const response = await fetch('/api/kits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        entryCode: values.entryCode.trim().toUpperCase(),
        entryPassword: values.entryPassword,
      }),
    });
    const payload = await response.json().catch(() => null);
    if (payload?.ok) {
      setStatus('success');
      setLoading(false);
      return;
    }
    setStatus('error');
    setLoading(false);
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        {/* Back */}
        <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          홈으로
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Kit Registration</div>
          <h1 className="text-black">키트 등록</h1>
        </div>

        <p className="text-sm text-gray-500 mb-8 leading-relaxed">
          제작자에게 받은 입장코드와 비밀번호를 입력하세요.
        </p>

        {status === 'success' ? (
          <div className="border border-black p-6">
            <div className="text-sm font-medium text-black mb-1">키트가 등록되었습니다.</div>
            <div className="text-xs text-gray-500 mb-6">이제 해당 키트의 블라인드 코드를 평가할 수 있습니다.</div>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors"
            >
              홈으로 이동
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
                입장코드
              </label>
              <input
                type="text"
                {...register('entryCode', { required: true })}
                onChange={e => {
                  setValue('entryCode', e.target.value.toUpperCase());
                  setStatus('idle');
                }}
                placeholder="SPRING2026"
                className="w-full border border-gray-300 px-4 py-3 text-base focus:outline-none focus:border-black bg-white uppercase tracking-wider"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">
                비밀번호
              </label>
              <input
                type="password"
                {...register('entryPassword', { required: true })}
                onChange={e => {
                  setValue('entryPassword', e.target.value);
                  setStatus('idle');
                }}
                placeholder="비밀번호"
                className="w-full border border-gray-300 px-4 py-3 text-base focus:outline-none focus:border-black bg-white"
                required
              />
            </div>

            {status === 'error' && (
              <p className="text-red-600 text-xs leading-relaxed">
                키트를 등록할 수 없습니다. 입장코드와 비밀번호를 확인해주세요.
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors disabled:opacity-50 mt-2"
            >
              {loading ? '확인 중...' : '등록하기'}
            </button>
          </form>
        )}

      </div>
    </div>
  );
}
