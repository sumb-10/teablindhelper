# Tea & Coffee Blind Tasting Helper 기능명세서

> 목적: Codex가 기존 Figma Make 기반 React 디자인 파일을 실제 동작하는 MVP 웹앱으로 전환할 때 필요한 기능을 체크할 수 있도록 정리한 기능 목록이다.  
> 최종 UI 문구는 한국어를 기준으로 한다.  
> 배포 대상은 Vercel이 아니라 Cloudflare OpenNext/Wrangler 기반 Cloudflare 배포이다.

---

## 0. 기술 스택 및 프로젝트 기반

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| TECH-001 | Next.js 전환/확정 | 기존 Figma Make React 프로젝트를 Next.js App Router 기반으로 전환하거나 기존 Next.js 구조를 정리한다. | `app/` 기반 라우팅이 동작하고 모든 주요 페이지가 실제 route로 존재한다. |
| TECH-002 | TypeScript 적용 | 전체 앱을 TypeScript 기준으로 구현한다. | `tsc --noEmit` 통과. |
| TECH-003 | TailwindCSS 적용 | 기존 디자인을 TailwindCSS 기반으로 유지·정리한다. | 블랙앤화이트, 그리드, 미니멀 디자인이 유지된다. |
| TECH-004 | Supabase 연동 | Auth, Database, Storage를 Supabase로 구현한다. | 브라우저/서버/관리자 Supabase client가 분리되어 동작한다. |
| TECH-005 | Supabase SSR 지원 | `@supabase/ssr`를 사용해 쿠키 기반 서버 클라이언트를 구성한다. | 로그인 세션이 서버/클라이언트 양쪽에서 안정적으로 인식된다. |
| TECH-006 | React Hook Form | 평가 폼, 키트 등록 폼, 닉네임 폼, 비밀번호 폼을 React Hook Form으로 처리한다. | 주요 입력 폼이 React Hook Form 기반으로 구현된다. |
| TECH-007 | Zod 검증 | 사용자 입력, CSV, 동적 평가 폼을 Zod로 검증한다. | 모든 중요 폼과 CSV 업로드에 Zod 검증이 적용된다. |
| TECH-008 | CSV 처리 | CSV 업로드, 검증, 코드 매핑 CSV 생성, 제출 결과 CSV 다운로드를 구현한다. | 관리자 CSV 업로드 및 다운로드 플로우가 동작한다. |
| TECH-009 | Cloudflare OpenNext 배포 | Vercel이 아닌 `@opennextjs/cloudflare` + `wrangler` 기반 배포를 준비한다. | `wrangler.jsonc`, `open-next.config.ts`, OpenNext scripts가 존재한다. |
| TECH-010 | Vercel 의존 제거 | Vercel 전용 설정, 문서, 배포 가정을 제거한다. | 최종 문서와 설정에서 Vercel 배포가 기본값으로 언급되지 않는다. |

---

## 1. 공통 레이아웃 및 내비게이션

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| NAV-001 | 고정 하단 내비게이션 | 모든 주요 사용자 페이지에 `[홈 \| 제작의뢰 \| 블라인드 이력 \| 내 정보]`를 고정 표시한다. | 모바일 화면 하단에 공통 내비가 표시된다. |
| NAV-002 | 통합 내비 구조 | 평가자용/제작자용 내비를 분리하지 않는다. | 모든 일반 사용자 페이지가 동일한 내비를 사용한다. |
| NAV-003 | 현재 페이지 표시 | 현재 위치한 메뉴를 시각적으로 구분한다. | 활성 메뉴가 명확히 표시된다. |
| NAV-004 | 관리자/제작자 예외 레이아웃 | 관리자 페이지와 제작자 결과 페이지는 별도 단순 레이아웃을 사용할 수 있다. | 일반 사용자 플로우와 관리자/제작자 플로우가 혼동되지 않는다. |

---

## 2. 인증 및 사용자 프로필

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| AUTH-001 | Google 로그인 | Supabase Auth Google OAuth로 로그인한다. | “Google로 로그인” 버튼으로 로그인 가능. |
| AUTH-002 | 로그아웃 | 로그인한 사용자가 로그아웃할 수 있다. | “로그아웃” 버튼이 정상 동작. |
| AUTH-003 | 세션 유지 | 새로고침 후에도 로그인 상태가 유지된다. | 세션 쿠키 기반으로 사용자 정보가 유지된다. |
| AUTH-004 | 보호 라우트 | 평가, 키트 등록, 이력, 내 정보는 로그인 필요. | 비로그인 사용자는 로그인으로 유도된다. |
| AUTH-005 | 프로필 자동 생성 | 첫 로그인 시 `profiles` row를 생성한다. | 로그인 후 `profiles.id = auth.users.id` row가 존재한다. |
| AUTH-006 | 닉네임 수정 | 내 정보 페이지에서 닉네임을 저장할 수 있다. | 닉네임 수정 후 DB에 반영된다. |
| AUTH-007 | 실명 기능 제외 | MVP에서는 실명 입력/표시 기능을 제공하지 않는다. | UI/DB/폼에 실명 필드가 없다. |

---

## 3. 홈 페이지

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| HOME-001 | 홈 route | `/` 경로에 홈 페이지를 구현한다. | 홈 페이지 접근 가능. |
| HOME-002 | Blind Code 입력 | 블라인드 코드 입력창을 제공한다. | `A3F91C` 형식 입력 가능. |
| HOME-003 | 평가 시작 버튼 | 입력한 블라인드 코드로 평가 플로우에 진입한다. | 유효 입력 시 `/evaluate/[blind_code]`로 이동. |
| HOME-004 | 키트 등록 CTA | 홈에서 “키트 등록” 버튼을 제공한다. | `/register-kit`로 이동 가능. |
| HOME-005 | 등록 키트 간단 표시 | 사용자가 등록한 키트 목록을 간략히 표시한다. | 로그인 사용자의 membership 기반 목록 표시. |
| HOME-006 | 비인가 코드 오류 | 평가 불가능한 코드는 존재 여부를 노출하지 않고 동일 오류를 표시한다. | “평가할 수 없는 코드입니다. 코드를 확인하거나, 먼저 키트를 등록해주세요.” 표시. |

---

## 4. 키트 등록

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| KITREG-001 | 키트 등록 route | `/register-kit` 페이지를 구현한다. | 페이지 접근 가능. |
| KITREG-002 | 입장코드 입력 | 제작자에게 받은 Entry Code 입력. | 공백 제거 및 대문자 정규화. |
| KITREG-003 | 비밀번호 입력 | Entry Password 입력. | password input 사용. |
| KITREG-004 | 서버 검증 | Entry Code와 Entry Password를 서버에서 검증한다. | 클라이언트에서 비밀번호 검증하지 않음. |
| KITREG-005 | membership 생성 | 검증 성공 시 `kit_memberships` row를 생성한다. | `unique(user_id, kit_id)` 보장. |
| KITREG-006 | 중복 등록 처리 | 이미 등록한 키트는 성공 상태로 처리한다. | 중복 에러 대신 등록 완료 메시지 표시. |
| KITREG-007 | 실패 응답 은닉 | entry_code 존재 여부를 노출하지 않는다. | 실패 시 동일 메시지만 표시. |
| KITREG-008 | 성공 메시지 | 등록 완료 메시지를 표시한다. | “키트가 등록되었습니다.” 표시. |
| KITREG-009 | 실패 메시지 | 등록 실패 메시지를 표시한다. | “키트를 등록할 수 없습니다. 입장코드와 비밀번호를 확인해주세요.” 표시. |

---

## 5. 블라인드 코드 권한 확인

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| CODE-001 | 코드 정규화 | 블라인드 코드는 trim + uppercase 처리한다. | `a3f91c` 입력 시 `A3F91C`로 처리. |
| CODE-002 | 코드 형식 | 6자리 대문자 16진수 형식을 사용한다. | 형식 검증 적용. |
| CODE-003 | 전체 중복 금지 | 전체 서비스에서 `blind_code`는 unique. | DB unique constraint 존재. |
| CODE-004 | 등록 키트 권한 | 사용자가 등록한 키트에 속한 코드만 평가 가능. | 미등록 키트 코드는 평가폼 접근 불가. |
| CODE-005 | 활성 키트 확인 | 키트 상태가 `active`일 때만 평가 가능. | draft/closed 키트는 평가 불가. |
| CODE-006 | 마감일 확인 | deadline이 지났으면 평가 불가. | “제출 마감일이 지났습니다.” 표시. |
| CODE-007 | 중복 제출 확인 | 같은 사용자가 같은 코드에 두 번 제출할 수 없다. | `unique(user_id, sample_code_id)` 보장. |
| CODE-008 | 비인가 응답 은닉 | 코드 존재 여부를 노출하지 않는다. | 미등록/무효 코드 모두 동일 오류. |

---

## 6. 평가 전 안내

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| PRE-001 | 평가 전 안내 표시 | 평가 폼 진입 전에 공개 정책 안내를 보여준다. | `/evaluate/[blind_code]`에서 안내 단계 표시. |
| PRE-002 | 정답 공개 정책 표시 | 현재 키트의 Reveal Policy를 한국어로 표시한다. | 예: “정답: 제출 후 공개”. |
| PRE-003 | 감상 공개 정책 표시 | 현재 키트의 Visibility Policy를 한국어로 표시한다. | 예: “다른 사람 감상: 제출 후 공개”. |
| PRE-004 | 표시명 정책 표시 | 현재 키트의 Identity Policy를 한국어로 표시한다. | 예: “내 표시명: 닉네임”. |
| PRE-005 | 블라인드 원칙 안내 | 제출 전 정답/타인 감상 비공개 안내. | “제출 전에는 정답과 다른 사람의 감상을 볼 수 없습니다.” 표시. |

---

## 7. 동적 평가 폼

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| FORM-001 | 폼 스키마 기반 렌더링 | `form_schemas.fields_json`을 기반으로 평가 폼을 생성한다. | 키트별 다른 평가 폼 렌더링 가능. |
| FORM-002 | number field | 숫자 항목을 정수/소수 값으로 입력한다. | min/max/step 검증 적용. |
| FORM-003 | 세그먼트 버튼 UI | 숫자 항목은 탭 가능한 scale 버튼으로 표시한다. | 0, 0.5, 1 ... 형태 선택 가능. |
| FORM-004 | text field | 메모 항목은 텍스트 입력으로 처리한다. | 텍스트 입력 가능. |
| FORM-005 | 200자 미만 제한 | 메모 항목은 200자 미만으로 제한한다. | 200자 이상 입력 시 오류. |
| FORM-006 | 글자 수 표시 | 메모 항목에 `0 / 200` 카운터를 표시한다. | 입력 길이에 따라 카운터 갱신. |
| FORM-007 | 필수 항목 검증 | required 필드는 반드시 입력해야 한다. | “필수 항목입니다.” 표시. |
| FORM-008 | 제출 버튼 | “제출하기” 버튼으로 평가 제출. | 제출 API 호출. |
| FORM-009 | 차 기본 템플릿 지원 | 향 강도, 단맛, 쓴맛, 떫은맛, 바디감, 여운, 선호도, 향 메모, 맛 메모, 정체 추측, 자유 메모. | seed/template에 반영 가능. |
| FORM-010 | 커피 기본 템플릿 지원 | 아로마, 산미, 단맛, 바디, 쓴맛, 후미, 선호도, 향미 메모, 로스팅 추측, 원산지 추측, 자유 메모. | seed/template에 반영 가능. |

---

## 8. 평가 제출

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| SUB-001 | 제출 API | 평가 데이터를 서버 Route Handler로 제출한다. | `submissions` row 생성. |
| SUB-002 | 서버 측 권한 재검증 | 제출 시에도 코드 권한, membership, 중복 제출 여부를 재검증한다. | 클라이언트 우회 제출 방지. |
| SUB-003 | nickname snapshot | 제출 당시 닉네임을 `nickname_snapshot`으로 저장한다. | 제출 후 닉네임 변경에도 당시 표시명 유지. |
| SUB-004 | answers_json 저장 | 동적 폼 답변을 JSON으로 저장한다. | `answers_json`에 필드별 답변 저장. |
| SUB-005 | 제출 완료 페이지 | 제출 후 완료 화면을 표시한다. | `/evaluate/[blind_code]/complete` 접근 가능. |
| SUB-006 | 완료 후 액션 | 내 평가 보기, 정답 확인, 다른 사람 감상 보기 버튼 제공. | 각 기능으로 이동 가능. |

---

## 9. 정답 공개 정책

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| REVEAL-001 | 제출 전 정답 비공개 | 사용자가 제출하기 전에는 정답 정보를 절대 내려주지 않는다. | 서버 응답에 answer fields 미포함. |
| REVEAL-002 | 제출 직후 공개 | `after_submit`이면 제출 후 정답 표시 가능. | 제출 후 answer API 응답. |
| REVEAL-003 | 마감 후 공개 | `after_deadline`이면 deadline 이후 정답 표시. | deadline 전에는 비공개. |
| REVEAL-004 | 제작자 수동 공개 | `manual`이면 `is_answer_revealed=true`일 때 공개. | 수동 공개 상태 반영. |
| REVEAL-005 | 비공개 | `private`이면 평가자에게 정답 비공개. | 항상 비공개 안내. |
| REVEAL-006 | 정답 필드 제한 | `item_name_admin`, `origin`, `cultivar`, `processing`, `roast_level`, `answer_note` 보호. | 권한 조건 충족 시에만 노출. |

---

## 10. 다른 사람 감상 공개 정책

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| VIS-001 | 제출 전 타인 감상 비공개 | 본인 제출 전에는 다른 사람 감상을 볼 수 없다. | 공개 API 접근 차단. |
| VIS-002 | 제출 후 공개 | `after_submit`이면 본인 제출 후 타인 감상 열람 가능. | 제출 후 public notes 표시. |
| VIS-003 | 마감 후 공개 | `after_deadline`이면 deadline 이후 타인 감상 공개. | deadline 전에는 비공개. |
| VIS-004 | 제작자에게만 공개 | `creator_only`이면 평가자끼리는 볼 수 없다. | 제작자 결과 페이지에서만 표시. |
| VIS-005 | 비공개 | `private`이면 타인 감상 비공개. | 평가자 공개 없음. |

---

## 11. 평가자 표시 정책

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| IDPOL-001 | 완전 익명 | `anonymous`이면 “익명 1”, “익명 2”처럼 표시한다. | 닉네임 노출 없음. |
| IDPOL-002 | 닉네임 표시 | `nickname`이면 `nickname_snapshot` 표시. | 평가자 간 닉네임 표시. |
| IDPOL-003 | 제작자에게만 닉네임 | `creator_only_nickname`이면 제작자 페이지에서는 닉네임, 평가자 공개 페이지에서는 익명 표시. | 역할에 따라 표시명 분기. |
| IDPOL-004 | 실명 제외 | 실명 기반 표시 정책은 구현하지 않는다. | 실명 필드/표시 없음. |

---

## 12. 블라인드 이력

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| HIST-001 | 이력 메인 route | `/history`에서 등록한 키트 목록을 카드로 표시한다. | membership 기반 카드 표시. |
| HIST-002 | 제출 수 표시 | 키트별 제출 완료 수와 전체 샘플 수를 표시한다. | “제출 완료: 3 / 6” 형태. |
| HIST-003 | 공개 정책 표시 | 카드에 정답 공개/다른 감상 공개 정책을 표시한다. | 한국어 정책 라벨 표시. |
| HIST-004 | 상세 보기 | 키트 카드를 클릭해 `/history/[kit_id]`로 이동한다. | 키트 상세 접근 가능. |
| HIST-005 | 키트 상세 | 평가한 코드 기준으로 이력을 표시한다. | 제출한 코드만 개별 표시. |
| HIST-006 | 미제출 코드 비표시 | 아직 입력/제출하지 않은 코드는 개별 목록에 표시하지 않는다. | “아직 제출하지 않은 코드는 표시되지 않습니다.” 표시. |
| HIST-007 | 남은 예상 평가 수 | 전체 샘플 수 - 사용자 제출 수로 계산한다. | 계산값 표시. |
| HIST-008 | 전체 펼쳐보기 | `/history/all`에서 전체 제출 기록을 표시한다. | 모든 키트의 제출 기록 표시. |
| HIST-009 | 검색 | 코드, 키트명, 본인 메모, 공개된 차/커피 이름 검색 지원. | 검색 결과 필터링 동작. |
| HIST-010 | 정답명 검색 보호 | 정답 공개 전 item name은 검색/결과에 노출하지 않는다. | 미공개 정답명 노출 없음. |

---

## 13. 제작의뢰 페이지

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| REQ-001 | 제작의뢰 route | `/request` 정적 안내 페이지를 구현한다. | 페이지 접근 가능. |
| REQ-002 | 노션 링크 | `NOTION_REQUEST_URL`로 제작의뢰 노션 버튼 연결. | “제작의뢰 노션 페이지 열기” 동작. |
| REQ-003 | 필요 정보 안내 | 키트 이름, 리스트, 소분 개수, 평가 항목, 메모 항목, 공개 정책 안내. | 안내 문구 표시. |
| REQ-004 | 진행 방식 안내 | 노션 확인 → CSV 작성 → 코드 생성 → 샘플 기입 → 평가 제출 흐름 안내. | 단계별 설명 표시. |
| REQ-005 | 대시보드 아님 | 제작의뢰 페이지는 제작자 셀프 대시보드가 아니다. | 입력/관리 기능 없이 안내 중심. |

---

## 14. 내 정보 페이지

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| ME-001 | 내 정보 route | `/me` 페이지 구현. | 로그인 사용자 접근 가능. |
| ME-002 | 이메일 표시 | 로그인 계정 이메일 표시. | Supabase user email 표시. |
| ME-003 | 닉네임 입력 | 닉네임 수정 입력 제공. | 저장 가능. |
| ME-004 | 등록 키트 수 | 사용자가 등록한 키트 수 표시. | `kit_memberships` count 표시. |
| ME-005 | 제출 평가 수 | 사용자의 제출 수 표시. | `submissions` count 표시. |
| ME-006 | 로그아웃 | 로그아웃 버튼 제공. | 세션 종료. |

---

## 15. 제작자 결과 페이지

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| CREATOR-001 | 결과 route | `/creator/result/[access_slug]` 구현. | 접근 가능. |
| CREATOR-002 | 비밀번호 보호 | 결과 페이지 접근 전 Creator Result Password 입력. | 서버 검증 후 결과 표시. |
| CREATOR-003 | 비밀번호 오류 | 비밀번호 실패 시 오류 표시. | “비밀번호가 올바르지 않습니다.” 표시. |
| CREATOR-004 | 전체 제출 통계 | 전체 제출 수, 전체 샘플 수, 제출률 표시. | 집계값 표시. |
| CREATOR-005 | Item별 통계 | Item별 제출 수 및 숫자 항목 평균 표시. | 항목별 평균 계산. |
| CREATOR-006 | 코드별 제출 상태 | 각 blind_code의 제출 여부 표시. | 코드별 상태 확인 가능. |
| CREATOR-007 | 감상 메모 목록 | 제출된 메모를 정책에 맞는 표시명과 함께 보여준다. | 익명/닉네임 정책 반영. |
| CREATOR-008 | CSV 다운로드 | 전체 제출 결과 CSV 다운로드 제공. | 다운로드 가능. |
| CREATOR-009 | 정답 공개 상태 확인 | 현재 reveal policy/manual 공개 상태 표시. | 상태 표시. |

---

## 16. 관리자 기능

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| ADMIN-001 | 관리자 접근 제한 | `ADMIN_EMAILS`에 포함된 이메일만 `/admin` 접근 가능. | 일반 사용자 접근 차단. |
| ADMIN-002 | 관리자 메인 | 기존 키트 목록, 상태, 제출 수, 새 키트 생성 버튼 표시. | `/admin` 동작. |
| ADMIN-003 | CSV 업로드 | `kit_info.csv`, `items.csv`, `form_fields.csv` 업로드. | `/admin/kits/new`에서 업로드 가능. |
| ADMIN-004 | CSV 검증 | 필수 컬럼, 타입, enum, 날짜, sample_count, form field 조건 검증. | 검증 성공/실패 메시지 표시. |
| ADMIN-005 | 키트 생성 | CSV 기반으로 `kits` row 생성. | DB 저장 완료. |
| ADMIN-006 | 비밀번호 해시 저장 | entry_password, creator_result_password를 해시 저장. | 원문 저장 없음. |
| ADMIN-007 | item 생성 | `items.csv` 기반으로 items 생성. | sample_count 반영. |
| ADMIN-008 | form schema 생성 | `form_fields.csv` 기반으로 fields_json 생성. | form_schemas 저장. |
| ADMIN-009 | blind code 생성 | sample_count만큼 중복 없는 6자리 코드 생성. | sample_codes 생성. |
| ADMIN-010 | 원본 CSV 보관 | 업로드 원본 CSV를 Supabase Storage에 보관. | storage path 기록. |
| ADMIN-011 | 코드 매핑 CSV 생성 | item_no, item_name_admin, sample_no, blind_code, quantity_per_sample 출력. | 다운로드 가능. |
| ADMIN-012 | 제출 결과 CSV | 키트별 submissions CSV 다운로드. | creator/admin 다운로드 가능. |

---

## 17. CSV 명세

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| CSV-001 | kit_info.csv | 키트 기본 정보와 정책, 입장코드/비밀번호 포함. | 필수 컬럼 모두 검증. |
| CSV-002 | items.csv | 실제 차/커피 정보와 sample_count 포함. | item 생성 가능. |
| CSV-003 | form_fields.csv | 동적 평가 폼 필드 정의. | form_schemas.fields_json 생성 가능. |
| CSV-004 | 코드 매핑 CSV | 관리자 반환용 blind code 매핑 파일. | 제작자가 샘플에 코드 기입 가능. |
| CSV-005 | CSV 오류 메시지 | 한국어 검증 메시지 제공. | 사용자 친화적 오류 표시. |

### kit_info.csv 필수 컬럼

```txt
kit_name
creator_name
kit_type
description
deadline
reveal_policy
visibility_policy
identity_policy
entry_code
entry_password
creator_result_password
```

### items.csv 필수 컬럼

```txt
item_no
item_name_admin
category
origin
cultivar
processing
roast_level
quantity_per_sample
sample_count
answer_note
```

### form_fields.csv 필수 컬럼

```txt
field_key
label
type
min
max
step
max_length
required
order
```

### code_mapping.csv 출력 컬럼

```txt
item_no
item_name_admin
sample_no
blind_code
quantity_per_sample
```

---

## 18. 데이터베이스 및 RLS

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| DB-001 | profiles | 사용자 프로필 테이블. | migration 존재. |
| DB-002 | kits | 블라인드 키트 테이블. | 정책/비밀번호 해시/slug 포함. |
| DB-003 | kit_memberships | 평가자 키트 등록 관계. | unique(user_id, kit_id). |
| DB-004 | items | 실제 차/커피 정보. | 정답 필드 보호. |
| DB-005 | sample_codes | 소분 샘플별 blind_code. | unique(blind_code). |
| DB-006 | form_schemas | 키트별 평가 폼 JSON. | version 관리. |
| DB-007 | submissions | 평가 제출 기록. | unique(user_id, sample_code_id). |
| DB-008 | admin_uploaded_files | CSV 파일 저장 기록. | Supabase Storage 경로 보관. |
| DB-009 | security_attempts | rate limit용 시도 기록. | register/check/password 시도 기록. |
| RLS-001 | RLS 활성화 | 모든 주요 테이블에 RLS 적용. | migration에 RLS 설정. |
| RLS-002 | client 직접 접근 제한 | 민감 데이터는 client에서 직접 query하지 않음. | Route Handler 통제. |
| RLS-003 | service key 보호 | secret/service key는 서버에서만 사용. | client bundle에 노출 없음. |

---

## 19. 보안 요구사항

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| SEC-001 | 비밀번호 원문 저장 금지 | Entry/Creator 비밀번호는 해시만 저장. | DB에 원문 없음. |
| SEC-002 | Web Crypto PBKDF2 | Cloudflare Workers 호환 방식으로 비밀번호 해싱. | PBKDF2-SHA-256 구현. |
| SEC-003 | constant-time 비교 | 비밀번호 검증 시 timing attack 완화. | constant-time comparison 사용. |
| SEC-004 | 코드 존재 여부 은닉 | 비인가 사용자는 코드 존재 여부 알 수 없음. | 동일 오류 메시지. |
| SEC-005 | 요청 제한 | 키트 등록, 코드 확인, 제작자 비밀번호 시도에 rate limit 적용. | security_attempts 기록 및 제한. |
| SEC-006 | 정답 서버 보호 | 정답 필드는 제출 전 서버 응답에서 제외. | 프론트 숨김이 아닌 서버 차단. |
| SEC-007 | 관리자 제한 | ADMIN_EMAILS 기반 접근 제어. | 일반 사용자 접근 불가. |
| SEC-008 | 환경변수 보호 | secret key는 서버/Cloudflare secret으로만 사용. | 클라이언트 노출 없음. |

---

## 20. Cloudflare 배포

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| CF-001 | OpenNext adapter | `@opennextjs/cloudflare` 사용. | dependency 및 config 존재. |
| CF-002 | Wrangler | `wrangler`로 preview/deploy 구성. | `wrangler.jsonc` 존재. |
| CF-003 | open-next config | `open-next.config.ts` 작성. | 빌드 가능. |
| CF-004 | nodejs_compat | Cloudflare compatibility flag 설정. | `wrangler.jsonc`에 포함. |
| CF-005 | Vercel 설정 제거 | Vercel 전용 설정 제거. | Vercel 의존 없음. |
| CF-006 | `.open-next` ignore | `.open-next`를 gitignore에 추가. | git 추적 제외. |
| CF-007 | 환경변수 문서화 | Cloudflare vars/secrets 설정 방법 문서화. | README에 포함. |
| CF-008 | Supabase redirect URL | Cloudflare 배포 도메인을 Supabase Auth redirect URL에 반영. | 문서화 완료. |

---

## 21. UI/디자인 요구사항

| ID | 기능/요구사항 | 간단 설명 | 완료 기준 |
|---|---|---|---|
| UI-001 | 한글 UI | 모든 사용자 표시 문구는 한국어. | English-only UI 없음. |
| UI-002 | 허용 영어 | Tea & Coffee Blind Tasting, Blind Code, Item 정도만 허용. | 제품 용어 외 영어 최소화. |
| UI-003 | 블랙앤화이트 | 색상은 흑백/회색 중심. | 불필요한 컬러 없음. |
| UI-004 | 미니멀 그리드 | 그리드 기반 카드/폼 중심 디자인. | Figma 디자인 방향 유지. |
| UI-005 | 모바일 우선 | 휴대폰 시음 상황에 최적화. | 모바일 레이아웃 우선. |
| UI-006 | 얇은 보더 | 실험지/평가표 느낌의 thin border. | 카드/폼 스타일 일관. |
| UI-007 | 불필요한 장식 제거 | 일러스트/그라디언트/과한 애니메이션 금지. | 간결한 UI 유지. |
| UI-008 | 상태 표시 | loading, empty, error 상태 제공. | 목업 대신 실제 상태 반영. |

---

## 22. 제외 기능

| ID | 제외 기능 | 설명 |
|---|---|---|
| EX-001 | 제작자 셀프 대시보드 | MVP에서는 제작의뢰 노션 + 관리자 대행 방식으로 운영한다. |
| EX-002 | 결제 기능 | MVP 범위가 아니다. |
| EX-003 | 배송 관리 | MVP 범위가 아니다. |
| EX-004 | 사진 업로드 | MVP 범위에서 제외한다. |
| EX-005 | 공개 커뮤니티 | 블라인드 평가 운영 도구와 목적이 다르다. |
| EX-006 | 실명 평가 | 개인정보 부담으로 제외한다. |
| EX-007 | 복잡한 통계 분석 | 평균, 제출 수, CSV 다운로드만 제공한다. |
| EX-008 | QR 코드 생성 | MVP 범위에서 제외한다. |
| EX-009 | Excel 중심 운영 | MVP는 CSV 3개 파일 방식으로 운영한다. |
| EX-010 | Vercel 배포 | 배포 대상은 Cloudflare OpenNext/Wrangler이다. |

---

## 23. 최종 완료 기준

Codex는 다음 조건을 모두 만족해야 작업 완료로 본다.

- [ ] Google 로그인 가능
- [ ] 사용자 프로필 자동 생성
- [ ] 닉네임 수정 가능
- [ ] 홈에서 Blind Code 입력 가능
- [ ] 키트 등록 가능
- [ ] 미등록 키트 코드 평가 차단
- [ ] 코드 존재 여부 은닉
- [ ] 평가 전 안내 표시
- [ ] 동적 평가 폼 렌더링
- [ ] 숫자 필드 min/max/step 검증
- [ ] 텍스트 필드 200자 미만 검증
- [ ] 평가 제출 가능
- [ ] 같은 코드 중복 제출 차단
- [ ] 제출 전 정답 비공개
- [ ] 제출 전 타인 감상 비공개
- [ ] reveal_policy 반영
- [ ] visibility_policy 반영
- [ ] identity_policy 반영
- [ ] 블라인드 이력 키트별 표시
- [ ] 키트 상세에서 제출한 코드만 표시
- [ ] 남은 예상 평가 수 계산
- [ ] 전체 펼쳐보기 검색 구현
- [ ] 제작의뢰 페이지 구현
- [ ] 내 정보 페이지 구현
- [ ] 제작자 결과 페이지 비밀번호 보호
- [ ] 제작자 결과 통계 표시
- [ ] 관리자 CSV 업로드 구현
- [ ] CSV 검증 구현
- [ ] 코드 매핑 CSV 생성
- [ ] 제출 결과 CSV 다운로드
- [ ] Supabase migrations 작성
- [ ] RLS 적용
- [ ] 비밀번호 해시 저장
- [ ] Cloudflare OpenNext 설정
- [ ] Vercel 의존 제거
- [ ] 목업 데이터 제거
- [ ] 모든 visible UI 문구 한국어화
