"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useParams, useNavigate, Link } from "@/lib/router";
import { ChevronLeft } from "lucide-react";

export function CreatorResultAuthPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm<{ password: string }>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = handleSubmit(async ({ password }) => {
    setLoading(true);
    setError("");
    const response = await fetch("/api/creator/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ slug, password }),
    });
    const payload = await response.json().catch(() => null);
    if (payload?.ok) {
      sessionStorage.setItem(`creator:${slug}`, "ok");
      navigate(`/creator/result/${slug}`);
      return;
    }
    setError(payload?.error ?? "비밀번호가 올바르지 않습니다.");
    setLoading(false);
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          홈으로
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">제작자 접근</div>
          <h1 className="text-black">제작자 결과 페이지</h1>
        </div>

        <p className="text-sm text-gray-500 mb-8 leading-relaxed">제작자에게 발급된 결과 페이지 비밀번호를 입력하세요.</p>

        <form onSubmit={submit} className="space-y-5">
          <div>
            <label className="block text-xs text-gray-500 uppercase tracking-wider mb-2">비밀번호</label>
            <input
              type="password"
              {...register("password", { required: true })}
              placeholder="비밀번호"
              className="w-full border border-gray-300 px-4 py-3 text-base focus:outline-none focus:border-black bg-white"
              required
            />
            {error && <p className="text-red-600 text-xs mt-2">{error}</p>}
          </div>

          <button type="submit" disabled={loading} className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors disabled:opacity-50">
            {loading ? "확인 중..." : "결과 보기"}
          </button>
        </form>
      </div>
    </div>
  );
}
