# Tea & Coffee Blind Tasting Helper MVP Todo

## 기능 명세 반영

- [x] `tea_coffee_blind_tasting_feature_spec.md` 전체 요구사항 확인
- [x] 기존 `/eval`, `/kit/register`, `/mypage` 중심 라우트를 명세 경로(`/evaluate/[blind_code]`, `/register-kit`, `/me`)와 호환되도록 정리
- [x] 목업 기본 로그인/등록/제출 상태 제거
- [x] 사용자 표시 문구를 한국어 중심으로 정리

## 인증 및 프로필

- [x] Supabase Google OAuth 로그인 API 구현
- [x] Supabase 로그아웃 API 구현
- [x] OAuth callback에서 `profiles` 자동 생성
- [x] `/api/me`에서 이메일, 닉네임, 등록 키트 수, 제출 수 조회
- [x] `/api/me`에서 닉네임 수정 저장
- [ ] 실제 Supabase Google provider/redirect URL 설정 후 로그인 플로우 운영 검증

## 키트 등록 및 코드 권한

- [x] Entry Code trim + uppercase 정규화
- [x] Entry Password 서버 검증
- [x] `kit_memberships` 생성 및 중복 등록 성공 처리
- [x] 등록 실패 메시지 은닉 처리
- [x] 블라인드 코드 6자리 대문자 16진수 검증
- [x] 등록 키트 membership 기반 평가 권한 확인
- [x] active 키트와 마감일 확인
- [x] 코드 존재 여부 은닉 메시지 통일

## 평가 플로우

- [x] `/evaluate/[blind_code]` 평가 전 안내 구현
- [x] reveal/visibility/identity policy 한국어 라벨 표시
- [x] 제출 전 정답/타인 감상 비공개 안내
- [x] `form_schemas.fields_json` 기반 동적 평가 폼 렌더링
- [x] 숫자 필드 세그먼트 버튼 UI 구현
- [x] 숫자 필드 min/max/step 서버 검증
- [x] 텍스트 필드 200자 미만 제한 및 카운터 표시
- [x] 필수 항목 검증
- [x] 제출 API에서 권한, membership, 마감일, 중복 제출 재검증
- [x] `nickname_snapshot`, `answers_json` 저장
- [x] 제출 완료 화면 구현
- [x] reveal_policy 조건별 정답 공개 판단
- [x] visibility_policy 조건별 타인 감상 공개 판단 기반 마련
- [x] identity_policy 기반 익명/닉네임 표시 기반 마련

## 이력 및 내 정보

- [x] `/history` 등록 키트 카드 표시
- [x] 키트별 제출 완료 수 / 전체 샘플 수 표시
- [x] 공개 정책 표시
- [x] `/history/[kit_id]` 키트 상세 구현
- [x] 제출한 코드만 상세 목록에 표시
- [x] 남은 예상 평가 수 계산
- [x] `/history/all` 전체 제출 기록 및 검색 구현
- [x] 정답 공개 전 item name 검색/노출 보호
- [x] `/me` 내 정보 구현

## 제작의뢰 및 제작자 결과

- [x] `/request` 제작의뢰 안내 페이지 유지
- [x] `/creator/result/[access_slug]/auth` 비밀번호 보호 구현
- [x] `/creator/result/[access_slug]` 제출 통계 표시
- [x] Item별 제출 수 및 숫자 항목 평균 표시
- [x] 제출 메모 목록 표시
- [x] 제작자 CSV 다운로드 구현

## 관리자 및 CSV

- [x] `ADMIN_EMAILS` 기반 관리자 API 접근 제한
- [x] `kit_info.csv`, `items.csv`, `form_fields.csv` multipart 업로드
- [x] CSV 필수 컬럼/타입/enum Zod 검증
- [x] 키트 생성, item 생성, form schema 생성
- [x] entry/creator 비밀번호 PBKDF2 해시 저장
- [x] item `sample_count` 기반 중복 없는 6자리 blind code 생성
- [x] 코드 매핑 CSV 생성 및 다운로드
- [x] 제출 결과 CSV 다운로드 API 정리
- [ ] Supabase Storage 원본 CSV 보관 연결
- [ ] 보안 시도 `security_attempts` 기록 기반 rate limit 적용

## 데이터베이스 및 배포

- [x] 명세 기준 Supabase migration 작성
- [x] RLS 활성화 및 기본 policy 작성
- [x] 정답 필드 서버 보호 구조 반영
- [x] Cloudflare OpenNext/Wrangler 설정 유지
- [x] Vercel 배포 가정 제거
- [ ] Supabase remote DB에 migration 적용 후 RLS 정책 운영 검증
- [ ] Cloudflare preview/deploy 환경변수와 secret 설정 후 배포 검증

## 검증

- [x] `npm run typecheck`
- [x] `npm run build`
- [ ] 주요 모바일 화면 수동 점검
