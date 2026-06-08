"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "@/lib/router";
import { ChevronLeft } from "lucide-react";

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

interface Me {
  email: string;
  nickname: string;
  registeredKitCount: number;
  submissionCount: number;
}

export function MyPage() {
  const navigate = useNavigate();
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const { register, handleSubmit, reset } = useForm<{ nickname: string }>();

  useEffect(() => {
    fetch("/api/me")
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok) {
          setMe(payload.data);
          reset({ nickname: payload.data.nickname });
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [reset]);

  const login = async () => {
    const response = await fetch("/api/auth/google", { method: "POST" });
    const payload = await response.json().catch(() => null);
    if (payload?.ok && payload.data?.url) window.location.href = payload.data.url;
  };

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setMe(null);
    navigate("/");
  };

  const save = handleSubmit(async (values) => {
    const response = await fetch("/api/me", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    });
    const payload = await response.json().catch(() => null);
    if (payload?.ok && me) {
      setMe({ ...me, nickname: payload.data.nickname });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  });

  if (loading) {
    return <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-400">내 정보를 확인 중입니다.</div>;
  }

  if (!me) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-md mx-auto px-4 pt-6 pb-28">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
            <ChevronLeft size={16} />
            뒤로가기
          </button>
          <div className="mb-8">
            <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">내 계정</div>
            <h1 className="text-black">내 정보</h1>
          </div>
          <div className="border border-gray-200 p-6 text-center">
            <p className="text-sm text-gray-500 mb-6">로그인이 필요합니다.</p>
            <button onClick={login} className="flex items-center justify-center gap-2 w-full border border-gray-300 py-3 text-sm hover:border-black transition-colors">
              <GoogleIcon />
              Google로 로그인
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          뒤로가기
        </button>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">내 계정</div>
          <h1 className="text-black">내 정보</h1>
        </div>

        <div className="border border-gray-200 p-5 mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">계정 정보</div>
          <div className="space-y-4">
            <div>
              <div className="text-xs text-gray-500 mb-1">로그인 계정</div>
              <div className="flex items-center gap-2">
                <GoogleIcon />
                <span className="text-sm text-black">{me.email}</span>
              </div>
            </div>
            <form onSubmit={save}>
              <label className="block text-xs text-gray-500 mb-1">닉네임</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  {...register("nickname", { required: true, maxLength: 20 })}
                  className="flex-1 border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:border-black bg-white"
                  maxLength={20}
                />
                <button type="submit" className="border border-gray-300 px-4 py-2 text-xs hover:border-black transition-colors">
                  {saved ? "저장됨" : "저장"}
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="border border-gray-200 p-5 mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">활동 현황</div>
          <div className="grid grid-cols-2 gap-6 text-center">
            <Link to="/history" className="hover:opacity-70 transition-opacity">
              <div className="text-3xl text-black font-mono">{me.registeredKitCount}</div>
              <div className="text-xs text-gray-500 mt-1">등록한 키트</div>
            </Link>
            <Link to="/history/all" className="hover:opacity-70 transition-opacity">
              <div className="text-3xl text-black font-mono">{me.submissionCount}</div>
              <div className="text-xs text-gray-500 mt-1">제출한 평가</div>
            </Link>
          </div>
        </div>

        <button onClick={logout} className="w-full border border-gray-300 py-3 text-sm text-gray-600 hover:border-black hover:text-black transition-colors">
          로그아웃
        </button>

        <div className="mt-8 pt-6 border-t border-gray-100">
          <p className="text-xs text-gray-400 leading-relaxed">MVP에서는 실명 표시 기능이 제공되지 않습니다. 닉네임으로만 표시됩니다.</p>
        </div>
      </div>
    </div>
  );
}
