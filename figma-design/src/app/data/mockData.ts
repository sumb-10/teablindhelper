export interface Kit {
  id: string;
  name: string;
  entryCode: string;
  entryPassword: string;
  creatorResultPassword: string;
  creatorResultSlug: string;
  totalSamples: number;
  revealPolicy: string;
  visibilityPolicy: string;
  identityPolicy: string;
  deadline: string;
  active: boolean;
  description: string;
  kitType: string;
  creatorName: string;
}

export interface BlindCode {
  code: string;
  kitId: string;
  itemNo: number;
  itemName: string;
}

export interface Submission {
  code: string;
  kitId: string;
  scores: Record<string, number>;
  memos: Record<string, string>;
  answerRevealed: boolean;
  submittedAt: string;
}

export const MOCK_KITS: Kit[] = [
  {
    id: 'spring2026',
    name: '2026 Spring Tea Blind Set',
    entryCode: 'SPRING2026',
    entryPassword: '4829',
    creatorResultPassword: 'creator123',
    creatorResultSlug: 'spring2026-result',
    totalSamples: 6,
    revealPolicy: '제출 후 공개',
    visibilityPolicy: '제출 후 공개',
    identityPolicy: '닉네임 표시',
    deadline: '2026-08-31',
    active: true,
    description: '2026년 봄 대만차 블라인드 테이스팅 세트',
    kitType: '차',
    creatorName: '다람차방',
  },
  {
    id: 'ethiopia',
    name: 'Ethiopia Coffee Blind Set',
    entryCode: 'ETHIOPIA24',
    entryPassword: '7731',
    creatorResultPassword: 'creator456',
    creatorResultSlug: 'ethiopia-result',
    totalSamples: 4,
    revealPolicy: '마감 후 공개',
    visibilityPolicy: '제작자에게만 공개',
    identityPolicy: '완전 익명',
    deadline: '2026-07-15',
    active: true,
    description: '에티오피아 원산지 커피 블라인드 테이스팅 세트',
    kitType: '커피',
    creatorName: '커피랩',
  },
];

export const MOCK_BLIND_CODES: BlindCode[] = [
  { code: 'A3F91C', kitId: 'spring2026', itemNo: 1, itemName: '동방미인 우롱차' },
  { code: '9B20EF', kitId: 'spring2026', itemNo: 2, itemName: '알리산 고산차' },
  { code: 'C8AA21', kitId: 'spring2026', itemNo: 3, itemName: '문산포종' },
  { code: 'D4E55F', kitId: 'spring2026', itemNo: 4, itemName: '대만 홍옥' },
  { code: 'F1B234', kitId: 'spring2026', itemNo: 5, itemName: '사계춘' },
  { code: '8C9D01', kitId: 'spring2026', itemNo: 6, itemName: '청심오룡' },
  { code: 'E2F345', kitId: 'ethiopia', itemNo: 1, itemName: 'Ethiopia Yirgacheffe G1' },
  { code: 'A1B2C3', kitId: 'ethiopia', itemNo: 2, itemName: 'Ethiopia Sidama G2' },
  { code: '789DEF', kitId: 'ethiopia', itemNo: 3, itemName: 'Ethiopia Guji Natural' },
  { code: '456ABC', kitId: 'ethiopia', itemNo: 4, itemName: 'Ethiopia Harrar G4' },
];

export const INITIAL_SUBMISSIONS: Submission[] = [
  {
    code: 'A3F91C',
    kitId: 'spring2026',
    scores: { 향강도: 4.0, 단맛: 3.5, 산미: 2.0, 바디감: 3.0, 여운: 4.5, 선호도: 8 },
    memos: { 향메모: '흰꽃향, 복숭아향', 맛메모: '부드럽고 달콤', 정체추측: '대만 우롱 계열', 자유메모: '매우 좋음' },
    answerRevealed: true,
    submittedAt: '2026-04-15',
  },
  {
    code: '9B20EF',
    kitId: 'spring2026',
    scores: { 향강도: 3.5, 단맛: 2.5, 산미: 3.5, 바디감: 2.5, 여운: 3.0, 선호도: 7 },
    memos: { 향메모: '풀향, 청량감', 맛메모: '산뜻한 맛', 정체추측: '고산지대 녹차', 자유메모: '' },
    answerRevealed: false,
    submittedAt: '2026-04-15',
  },
  {
    code: 'C8AA21',
    kitId: 'spring2026',
    scores: { 향강도: 2.5, 단맛: 4.0, 산미: 1.5, 바디감: 3.5, 여운: 3.5, 선호도: 9 },
    memos: { 향메모: '꽃향, 과일향', 맛메모: '달콤하고 부드러운 끝맛', 정체추측: '포종차 계열', 자유메모: '최애' },
    answerRevealed: true,
    submittedAt: '2026-04-16',
  },
  {
    code: 'E2F345',
    kitId: 'ethiopia',
    scores: { 향강도: 4.5, 단맛: 3.0, 산미: 4.5, 바디감: 2.0, 여운: 4.0, 선호도: 8 },
    memos: { 향메모: '베리향, 와인향', 맛메모: '강한 산미, 과일맛', 정체추측: '에티오피아 내추럴', 자유메모: '' },
    answerRevealed: false,
    submittedAt: '2026-05-10',
  },
  {
    code: 'A1B2C3',
    kitId: 'ethiopia',
    scores: { 향강도: 3.0, 단맛: 3.5, 산미: 3.0, 바디감: 3.0, 여운: 3.0, 선호도: 7 },
    memos: { 향메모: '견과류향', 맛메모: '균형잡힌 맛', 정체추측: '워시드 처리', 자유메모: '무난' },
    answerRevealed: false,
    submittedAt: '2026-05-10',
  },
];

export const SCORE_FIELDS = [
  { key: '향강도', label: '향 강도', min: 0, max: 5, step: 0.5 },
  { key: '단맛', label: '단맛', min: 0, max: 5, step: 0.5 },
  { key: '산미', label: '산미', min: 0, max: 5, step: 0.5 },
  { key: '바디감', label: '바디감', min: 0, max: 5, step: 0.5 },
  { key: '여운', label: '여운', min: 0, max: 5, step: 0.5 },
  { key: '선호도', label: '선호도', min: 0, max: 10, step: 1 },
];

export const MEMO_FIELDS = [
  { key: '향메모', label: '향 메모' },
  { key: '맛메모', label: '맛 메모' },
  { key: '정체추측', label: '정체 추측' },
  { key: '자유메모', label: '자유 메모' },
];

export const CREATOR_RESULT_DATA = {
  'spring2026-result': {
    kitName: '2026 Spring Tea Blind Set',
    totalSubmissions: 43,
    totalSamples: 80,
    items: [
      {
        itemNo: 1,
        submissions: 9,
        scores: { 향강도: 4.1, 단맛: 3.7, 산미: 2.3, 바디감: 3.2, 여운: 4.3, 선호도: 8.2 },
        memos: [
          { identity: '익명 1', text: '흰꽃향, 꿀향, 부드러운 질감' },
          { identity: '익명 2', text: '대만 우롱 계열로 추측' },
          { identity: '익명 3', text: '복숭아향이 강하게 남. 후미가 길다.' },
        ],
      },
      {
        itemNo: 2,
        submissions: 8,
        scores: { 향강도: 3.5, 단맛: 2.8, 산미: 3.6, 바디감: 2.4, 여운: 3.1, 선호도: 7.1 },
        memos: [
          { identity: '익명 1', text: '청량하고 풀내가 강함' },
          { identity: '익명 2', text: '고산 녹차 계열로 추측' },
        ],
      },
    ],
  },
  'ethiopia-result': {
    kitName: 'Ethiopia Coffee Blind Set',
    totalSubmissions: 27,
    totalSamples: 40,
    items: [
      {
        itemNo: 1,
        submissions: 7,
        scores: { 향강도: 4.5, 단맛: 3.1, 산미: 4.4, 바디감: 2.1, 여운: 4.0, 선호도: 8.0 },
        memos: [
          { identity: '익명 1', text: '베리향, 와인향이 강함' },
          { identity: '익명 2', text: '에티오피아 내추럴 계열' },
        ],
      },
    ],
  },
};
