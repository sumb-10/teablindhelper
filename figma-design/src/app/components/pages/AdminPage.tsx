import { useState, useRef } from 'react';
import { Link } from 'react-router';
import { ChevronLeft, Upload, Check, X, Download } from 'lucide-react';

type FileState = 'idle' | 'valid' | 'error';

interface CsvFile {
  name: string;
  state: FileState;
  error?: string;
  rows?: number;
}

const REQUIRED_COLUMNS = {
  'kit_info.csv': ['kit_name', 'creator_name', 'kit_type', 'deadline', 'reveal_policy', 'visibility_policy', 'identity_policy', 'entry_code', 'entry_password', 'creator_result_password'],
  'items.csv': ['item_no', 'item_name_admin', 'category', 'quantity_per_sample', 'sample_count'],
  'form_fields.csv': ['field_key', 'label', 'type', 'order'],
};

const SAMPLE_GENERATED_CODES = [
  { item_no: 1, item_name_admin: '동방미인 우롱차', sample_no: 1, blind_code: 'A3F91C', quantity_per_sample: '5g' },
  { item_no: 1, item_name_admin: '동방미인 우롱차', sample_no: 2, blind_code: '9B20EF', quantity_per_sample: '5g' },
  { item_no: 2, item_name_admin: '알리산 고산차', sample_no: 1, blind_code: 'C8AA21', quantity_per_sample: '5g' },
  { item_no: 2, item_name_admin: '알리산 고산차', sample_no: 2, blind_code: 'D4E55F', quantity_per_sample: '5g' },
];

function FileUploadCard({
  label,
  fileKey,
  csvFile,
  onUpload,
}: {
  label: string;
  fileKey: keyof typeof REQUIRED_COLUMNS;
  csvFile: CsvFile | null;
  onUpload: (fileKey: keyof typeof REQUIRED_COLUMNS, file: File) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);

  return (
    <div className="border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">{label}</div>
          <div className="text-xs font-mono text-gray-600">{fileKey}</div>
        </div>
        {csvFile?.state === 'valid' && (
          <div className="flex items-center gap-1 text-green-600 text-xs">
            <Check size={14} />
            CSV 검증 완료
          </div>
        )}
        {csvFile?.state === 'error' && (
          <div className="flex items-center gap-1 text-red-600 text-xs">
            <X size={14} />
            오류
          </div>
        )}
      </div>

      <input
        ref={ref}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) onUpload(fileKey, file);
        }}
      />

      <button
        onClick={() => ref.current?.click()}
        className="flex items-center gap-2 w-full border border-dashed border-gray-300 py-3 px-4 text-sm text-gray-500 hover:border-black hover:text-black transition-colors"
      >
        <Upload size={14} />
        {csvFile ? csvFile.name : `${fileKey} 업로드`}
      </button>

      {csvFile?.error && (
        <p className="text-red-600 text-xs mt-2">{csvFile.error}</p>
      )}
      {csvFile?.state === 'valid' && (
        <p className="text-xs text-gray-400 mt-2">{csvFile.rows}행 확인됨</p>
      )}
    </div>
  );
}

export function AdminPage() {
  const [files, setFiles] = useState<Partial<Record<keyof typeof REQUIRED_COLUMNS, CsvFile>>>({});
  const [codesGenerated, setCodesGenerated] = useState(false);
  const [generating, setGenerating] = useState(false);

  const simulateUpload = (fileKey: keyof typeof REQUIRED_COLUMNS, file: File) => {
    // Simulate CSV parsing with random validation
    setTimeout(() => {
      const isValid = file.name.endsWith('.csv');
      setFiles(prev => ({
        ...prev,
        [fileKey]: {
          name: file.name,
          state: isValid ? 'valid' : 'error',
          error: isValid ? undefined : 'CSV 파일만 업로드 가능합니다.',
          rows: isValid ? Math.floor(Math.random() * 10) + 2 : undefined,
        },
      }));
    }, 400);
  };

  const allValid = Object.keys(REQUIRED_COLUMNS).every(
    key => files[key as keyof typeof REQUIRED_COLUMNS]?.state === 'valid'
  );

  const handleGenerate = () => {
    setGenerating(true);
    setTimeout(() => {
      setCodesGenerated(true);
      setGenerating(false);
    }, 1200);
  };

  const handleDownload = () => {
    const csvContent = [
      'item_no,item_name_admin,sample_no,blind_code,quantity_per_sample',
      ...SAMPLE_GENERATED_CODES.map(r =>
        `${r.item_no},${r.item_name_admin},${r.sample_no},${r.blind_code},${r.quantity_per_sample}`
      ),
    ].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blind_codes_mapping.csv';
    a.click();
    URL.revokeObjectURL(url);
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
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Administrator</div>
          <h1 className="text-black">관리자 키트 등록</h1>
        </div>

        {/* Step 1: CSV Upload */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-6 h-6 border border-black flex items-center justify-center text-xs font-mono shrink-0">1</div>
            <div className="text-sm text-black">CSV 업로드</div>
          </div>
          <div className="space-y-3 pl-9">
            {(Object.keys(REQUIRED_COLUMNS) as Array<keyof typeof REQUIRED_COLUMNS>).map(key => (
              <FileUploadCard
                key={key}
                label={key.replace('.csv', '').replace('_', ' ')}
                fileKey={key}
                csvFile={files[key] ?? null}
                onUpload={simulateUpload}
              />
            ))}
          </div>
        </div>

        {/* Step 2: Kit info verification */}
        {allValid && (
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-6 h-6 border border-black flex items-center justify-center text-xs font-mono shrink-0">2</div>
              <div className="text-sm text-black">키트 정보 확인</div>
            </div>
            <div className="pl-9">
              <div className="border border-green-200 bg-green-50 p-4">
                <div className="text-xs text-green-700 mb-3">모든 CSV가 검증되었습니다.</div>
                <div className="space-y-1.5">
                  {(Object.keys(REQUIRED_COLUMNS) as Array<keyof typeof REQUIRED_COLUMNS>).map(key => (
                    <div key={key} className="flex items-center gap-2 text-xs">
                      <Check size={12} className="text-green-600" />
                      <span className="font-mono text-gray-700">{key}</span>
                      <span className="text-gray-400">— {files[key]?.rows}행</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Generate codes */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-6 h-6 border flex items-center justify-center text-xs font-mono shrink-0 ${allValid ? 'border-black' : 'border-gray-300'}`}>3</div>
            <div className={`text-sm ${allValid ? 'text-black' : 'text-gray-400'}`}>블라인드 코드 생성</div>
          </div>
          <div className="pl-9">
            {codesGenerated ? (
              <div className="border border-black p-4">
                <div className="flex items-center gap-2 text-sm text-black mb-3">
                  <Check size={16} />
                  중복 없는 블라인드 코드가 생성되었습니다.
                </div>
                <div className="space-y-1">
                  {SAMPLE_GENERATED_CODES.map((row, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs">
                      <span className="text-gray-400 font-mono w-16">{row.blind_code}</span>
                      <span className="text-gray-500 text-xs">Item {row.item_no} / Sample {row.sample_no}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={!allValid || generating}
                className="w-full border border-gray-300 py-3 text-sm text-gray-600 hover:border-black hover:text-black transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {generating ? '생성 중...' : '블라인드 코드 생성'}
              </button>
            )}
          </div>
        </div>

        {/* Step 4: Download */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-6 h-6 border flex items-center justify-center text-xs font-mono shrink-0 ${codesGenerated ? 'border-black' : 'border-gray-300'}`}>4</div>
            <div className={`text-sm ${codesGenerated ? 'text-black' : 'text-gray-400'}`}>코드 매핑 CSV 다운로드</div>
          </div>
          <div className="pl-9">
            <button
              onClick={handleDownload}
              disabled={!codesGenerated}
              className="flex items-center justify-center gap-2 w-full bg-black text-white py-3 text-sm hover:bg-gray-900 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Download size={16} />
              코드 매핑 CSV 다운로드
            </button>
            {codesGenerated && (
              <p className="text-xs text-gray-400 mt-2 text-center">
                blind_codes_mapping.csv
              </p>
            )}
          </div>
        </div>

        {/* CSV format reference */}
        <div className="border border-gray-100 p-5">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-4">출력 CSV 컬럼</div>
          <div className="font-mono text-xs text-gray-500 space-y-1">
            <div>item_no</div>
            <div>item_name_admin</div>
            <div>sample_no</div>
            <div>blind_code</div>
            <div>quantity_per_sample</div>
          </div>
        </div>
      </div>
    </div>
  );
}
