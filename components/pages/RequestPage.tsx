"use client";

import { useNavigate } from '@/lib/router';
import { ChevronLeft } from 'lucide-react';

export function RequestPage() {
  const navigate = useNavigate();
  const steps = [
    '노션에서 제작의뢰 양식을 확인합니다.',
    'CSV 양식에 키트 정보를 작성하고 메일로 의뢰서를 제출합니다.',
    '관리자가 블라인드 코드를 생성합니다.',
    '제작자는 코드를 샘플에 기입해 발송합니다.',
    '평가자는 앱에서 키트를 등록하고 평가를 제출합니다.',
  ];

  const required = [
    '키트 이름',
    '차/커피 리스트',
    '각 차/커피의 소분 개수',
    '평가 항목',
    '메모 항목',
    '정답 공개 방식',
    '감상 공개 방식',
    '평가자 표시 방식',
  ];

  const openNotion = async () => {
    const response = await fetch('/api/request-link');
    const payload = await response.json().catch(() => null);
    if (payload?.ok && payload.data?.url) {
      window.open(payload.data.url, '_blank', 'noopener,noreferrer');
      return;
    }
    alert(payload?.error ?? '제작의뢰 노션 링크가 아직 설정되지 않았습니다.');
  };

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

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Kit Production</div>
          <h1 className="text-black">블라인드 키트 제작의뢰</h1>
        </div>

        <p className="text-sm text-gray-600 leading-relaxed mb-8">
          블라인드 키트 제작을 원하시는 경우, 아래 노션 페이지에서 제작의뢰 방식과 양식을 확인해주세요.
        </p>

        <button
          onClick={openNotion}
          className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors mb-10"
        >
          제작의뢰 노션 페이지 열기
        </button>

        {/* Required info */}
        <div className="border border-gray-200 p-5 mb-6">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">필수 제공 정보</div>
          <div className="space-y-2">
            {required.map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-gray-300 font-mono w-4 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-sm text-black">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Process */}
        <div className="border border-gray-200 p-5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">진행 방식</div>
          <div className="space-y-4">
            {steps.map((step, i) => (
              <div key={i} className="flex gap-4">
                <div className="shrink-0 w-6 h-6 border border-black flex items-center justify-center text-xs font-mono">
                  {i + 1}
                </div>
                <p className="text-sm text-gray-700 leading-relaxed pt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CSV format info */}
        <div className="mt-6 border border-gray-100 p-5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">CSV 파일 구성</div>
          <div className="space-y-3">
            {[
              { file: 'kit_info.csv', desc: '키트 기본 정보, 정책, 입장코드' },
              { file: 'items.csv', desc: '차/커피 항목 정보, 정답 노트' },
              { file: 'form_fields.csv', desc: '평가 항목 구성 및 설정' },
            ].map(({ file, desc }) => (
              <div key={file} className="flex items-start gap-3">
                <span className="text-xs font-mono text-black border border-gray-200 px-2 py-0.5 shrink-0">{file}</span>
                <span className="text-xs text-gray-500">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
