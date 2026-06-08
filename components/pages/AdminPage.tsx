"use client";

import { useState, useRef } from "react";
import { Link } from "@/lib/router";
import { ChevronLeft, Upload, Check, X, Download } from "lucide-react";

const REQUIRED_FILES = {
  kit_info: "kit_info.csv",
  items: "items.csv",
  form_fields: "form_fields.csv",
} as const;

type FileKey = keyof typeof REQUIRED_FILES;

export function AdminPage() {
  const [files, setFiles] = useState<Partial<Record<FileKey, File>>>({});
  const [error, setError] = useState("");
  const [mappingCsv, setMappingCsv] = useState("");
  const [creating, setCreating] = useState(false);

  const allReady = (Object.keys(REQUIRED_FILES) as FileKey[]).every((key) => files[key]);

  const createKit = async () => {
    if (!allReady) return;
    setCreating(true);
    setError("");
    setMappingCsv("");
    const formData = new FormData();
    (Object.keys(REQUIRED_FILES) as FileKey[]).forEach((key) => {
      const file = files[key];
      if (file) formData.append(key, file);
    });
    const response = await fetch("/api/admin/kits", { method: "POST", body: formData });
    const payload = await response.json().catch(() => null);
    if (!payload?.ok) {
      setError(payload?.error ?? "키트를 생성할 수 없습니다.");
      setCreating(false);
      return;
    }
    setMappingCsv(payload.data.mappingCsv);
    setCreating(false);
  };

  const download = () => {
    const blob = new Blob([mappingCsv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "code_mapping.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        <Link to="/" className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors">
          <ChevronLeft size={16} />
          홈으로
        </Link>

        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">관리자</div>
          <h1 className="text-black">관리자 키트 등록</h1>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-6 h-6 border border-black flex items-center justify-center text-xs font-mono shrink-0">1</div>
            <div className="text-sm text-black">CSV 업로드</div>
          </div>
          <div className="space-y-3 pl-9">
            {(Object.keys(REQUIRED_FILES) as FileKey[]).map((key) => (
              <UploadCard
                key={key}
                fileKey={key}
                fileName={REQUIRED_FILES[key]}
                file={files[key] ?? null}
                onSelect={(file) => {
                  setFiles((prev) => ({ ...prev, [key]: file }));
                  setError("");
                  setMappingCsv("");
                }}
              />
            ))}
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-6 h-6 border flex items-center justify-center text-xs font-mono shrink-0 ${allReady ? "border-black" : "border-gray-300"}`}>2</div>
            <div className={`text-sm ${allReady ? "text-black" : "text-gray-400"}`}>키트 생성 및 코드 매핑</div>
          </div>
          <div className="pl-9">
            <button
              onClick={createKit}
              disabled={!allReady || creating}
              className="w-full border border-gray-300 py-3 text-sm text-gray-600 hover:border-black hover:text-black transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {creating ? "생성 중..." : "키트 생성"}
            </button>
            {error && (
              <div className="mt-3 flex items-start gap-2 border border-red-200 bg-red-50 p-3">
                <X size={14} className="text-red-600 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600 leading-relaxed">{error}</p>
              </div>
            )}
            {mappingCsv && (
              <div className="mt-3 flex items-start gap-2 border border-black p-3">
                <Check size={14} className="shrink-0 mt-0.5" />
                <p className="text-xs text-black leading-relaxed">키트와 블라인드 코드가 생성되었습니다.</p>
              </div>
            )}
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-6 h-6 border flex items-center justify-center text-xs font-mono shrink-0 ${mappingCsv ? "border-black" : "border-gray-300"}`}>3</div>
            <div className={`text-sm ${mappingCsv ? "text-black" : "text-gray-400"}`}>코드 매핑 CSV 다운로드</div>
          </div>
          <div className="pl-9">
            <button
              onClick={download}
              disabled={!mappingCsv}
              className="flex items-center justify-center gap-2 w-full bg-black text-white py-3 text-sm hover:bg-gray-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Download size={16} />
              코드 매핑 CSV 다운로드
            </button>
          </div>
        </div>

        <div className="border border-gray-100 p-5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">필수 CSV</div>
          <div className="font-mono text-xs text-gray-500 space-y-1">
            <div>kit_info.csv</div>
            <div>items.csv</div>
            <div>form_fields.csv</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UploadCard({
  fileKey,
  fileName,
  file,
  onSelect,
}: {
  fileKey: string;
  fileName: string;
  file: File | null;
  onSelect: (file: File) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">{fileKey}</div>
          <div className="text-xs font-mono text-gray-600">{fileName}</div>
        </div>
        {file && (
          <div className="flex items-center gap-1 text-green-700 text-xs">
            <Check size={14} />
            선택됨
          </div>
        )}
      </div>
      <input
        ref={ref}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(event) => {
          const selected = event.target.files?.[0];
          if (selected) onSelect(selected);
        }}
      />
      <button
        onClick={() => ref.current?.click()}
        className="flex items-center gap-2 w-full border border-dashed border-gray-300 py-3 px-4 text-sm text-gray-500 hover:border-black hover:text-black transition-colors"
      >
        <Upload size={14} />
        {file ? file.name : `${fileName} 업로드`}
      </button>
    </div>
  );
}
