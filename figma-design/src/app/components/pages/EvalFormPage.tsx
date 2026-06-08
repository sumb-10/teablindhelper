import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useApp } from '../../context/AppContext';
import { MOCK_BLIND_CODES, SCORE_FIELDS, MEMO_FIELDS } from '../../data/mockData';
import { ChevronLeft } from 'lucide-react';

function getScaleValues(min: number, max: number, step: number): number[] {
  const values: number[] = [];
  for (let v = min; v <= max; v = Math.round((v + step) * 100) / 100) {
    values.push(v);
  }
  return values;
}

function SegmentedScale({
  label,
  values,
  selected,
  onSelect,
}: {
  label: string;
  values: number[];
  selected: number | null;
  onSelect: (v: number) => void;
}) {
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label className="text-xs text-gray-500 uppercase tracking-wider">{label}</label>
        {selected !== null && (
          <span className="text-xs font-mono text-black">{selected}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-1">
        {values.map(v => (
          <button
            key={v}
            type="button"
            onClick={() => onSelect(v)}
            className={`px-2.5 py-1.5 text-xs border transition-colors ${
              selected === v
                ? 'bg-black text-white border-black'
                : 'bg-white text-black border-gray-300 hover:border-black'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

export function EvalFormPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { kits, addSubmission, user } = useApp();

  const blindCode = MOCK_BLIND_CODES.find(c => c.code === code?.toUpperCase());
  const kit = blindCode ? kits.find(k => k.id === blindCode.kitId) : null;

  const [scores, setScores] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(SCORE_FIELDS.map(f => [f.key, null]))
  );
  const [memos, setMemos] = useState<Record<string, string>>(() =>
    Object.fromEntries(MEMO_FIELDS.map(f => [f.key, '']))
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!user || !blindCode || !kit) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-sm text-gray-500 mb-4">유효하지 않은 접근입니다.</p>
          <Link to="/" className="text-sm underline">홈으로 돌아가기</Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const missing: string[] = [];
    SCORE_FIELDS.forEach(f => {
      if (scores[f.key] === null) missing.push(f.label);
    });
    if (missing.length > 0) {
      setErrors([`다음 항목을 입력해주세요: ${missing.join(', ')}`]);
      return;
    }
    setErrors([]);
    setSubmitting(true);
    setTimeout(() => {
      addSubmission({
        code: code!.toUpperCase(),
        kitId: kit.id,
        scores: Object.fromEntries(
          Object.entries(scores).map(([k, v]) => [k, v as number])
        ),
        memos,
        answerRevealed: kit.revealPolicy === '제출 후 공개',
        submittedAt: new Date().toISOString().slice(0, 10),
      });
      navigate(`/eval/complete/${code}`);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-md mx-auto px-4 pt-6 pb-28">
        {/* Back */}
        <Link
          to={`/eval/pre/${code}`}
          className="flex items-center gap-1 text-gray-500 text-sm mb-8 hover:text-black transition-colors"
        >
          <ChevronLeft size={16} />
          평가 안내
        </Link>

        {/* Header */}
        <div className="mb-8">
          <div className="text-xs text-gray-400 uppercase tracking-widest mb-1">Blind Code</div>
          <div className="text-3xl font-mono text-black tracking-widest">{code?.toUpperCase()}</div>
          <div className="text-xs text-gray-500 mt-2">{kit.name}</div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Score fields */}
          <div className="border border-gray-200 p-5 mb-6">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-5">점수 평가</div>
            {SCORE_FIELDS.map(field => (
              <SegmentedScale
                key={field.key}
                label={field.label}
                values={getScaleValues(field.min, field.max, field.step)}
                selected={scores[field.key] ?? null}
                onSelect={v => setScores(prev => ({ ...prev, [field.key]: v }))}
              />
            ))}
          </div>

          {/* Memo fields */}
          <div className="border border-gray-200 p-5 mb-6">
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-5">메모</div>
            {MEMO_FIELDS.map(field => (
              <div key={field.key} className="mb-5">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs text-gray-500 uppercase tracking-wider">{field.label}</label>
                  <span className="text-xs text-gray-400 font-mono">
                    {memos[field.key].length} / 200
                  </span>
                </div>
                <textarea
                  value={memos[field.key]}
                  onChange={e => {
                    if (e.target.value.length <= 200) {
                      setMemos(prev => ({ ...prev, [field.key]: e.target.value }));
                    }
                  }}
                  rows={3}
                  className="w-full border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:border-black bg-white resize-none"
                  placeholder={`${field.label}을 입력하세요`}
                />
              </div>
            ))}
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <div className="border border-red-200 bg-red-50 p-4 mb-6">
              {errors.map((err, i) => (
                <p key={i} className="text-red-600 text-xs">{err}</p>
              ))}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-black text-white py-3 text-base hover:bg-gray-900 transition-colors disabled:opacity-50"
          >
            {submitting ? '제출 중...' : '제출하기'}
          </button>

          <p className="text-xs text-gray-400 text-center mt-4">
            제출 후에는 수정할 수 없습니다.
          </p>
        </form>
      </div>
    </div>
  );
}
