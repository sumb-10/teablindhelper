아래 프롬프트를 그대로 Figma Make / Claude에 붙여 넣으면 됩니다.
핵심은 **지시문은 영어**, **최종 UI 문구는 전부 한국어**로 나오도록 강하게 명시한 버전입니다.

Create a complete responsive web app prototype for a service called **Tea & Coffee Blind Tasting Helper**.

IMPORTANT:

* The prompt is written in English, but **all visible UI text in the final website must be Korean**.
* Do not use English labels in the final UI except for unavoidable product terms such as “Blind Code” if used together with Korean.
* The final website should feel like a real MVP web app, not just a landing page.
* Use a black-and-white minimalist grid-based design.
* Mobile-first layout is the priority.
* Use clean cards, thin borders, strong typography hierarchy, and form-first UI.
* Do not add unnecessary decorative illustrations, colors, gradients, or complex animations.
* The visual mood should be: minimal, archive-like, lab sheet, tasting card, neutral interface.

Build the following web app:

# Product Overview

Tea & Coffee Blind Tasting Helper is a code-based evaluation web app for tea and coffee blind tasting kits.

A blind kit creator sends tea/coffee information, sample counts, answer information, evaluation form fields, and disclosure policies to the site administrator. The administrator generates unique Blind Codes for each sample and returns a CSV mapping file to the creator. The creator writes each Blind Code on the corresponding sample and sends the kit to evaluators.

Evaluators must log in with Google, register a kit using an Entry Code and Entry Password provided by the creator, and can only evaluate Blind Codes that belong to kits they have registered.

The core purpose of the service is:

“블라인드 키트의 코드 발급, 평가 권한 관리, 정답 공개, 감상 수집, 평가 이력 관리를 통합하는 운영 도구”

# Global Navigation

Every main page must have the same fixed bottom navigation:

[홈 | 제작의뢰 | 블라인드 이력 | 내 정보]

Do not split the navigation into evaluator/creator versions. Use one unified bottom navigation for all users.

# Core Pages to Build

Build these pages/screens:

1. 홈
2. 키트 등록
3. 평가 전 안내
4. 평가 폼
5. 제출 완료
6. 블라인드 이력
7. 블라인드 이력 — 키트 상세
8. 블라인드 이력 — 전체 펼쳐보기
9. 제작의뢰
10. 내 정보
11. 제작자 결과 페이지
12. 제작자 결과 페이지 비밀번호 입력
13. 관리자 CSV 업로드 / 코드 생성 화면

Use realistic mock data. The prototype does not need real backend integration, but the UI and flow should clearly represent the final product.

# Authentication

The MVP requires Google login.

Create login states:

* Logged out state: show a “Google로 로그인” button.
* Logged in state: show the user email and nickname.

Use Korean UI text:

* “Google로 로그인”
* “로그아웃”
* “로그인 계정”
* “닉네임”

# Home Page

The home page is the primary entry point.

It should contain:

* Service title: “Tea & Coffee Blind Tasting”
* Blind Code input
* Primary button: “평가 시작”
* Secondary button/link: “키트 등록”
* Small list of registered kits
* Fixed bottom navigation

Example UI copy:

Title:
“Tea & Coffee Blind Tasting”

Input label:
“블라인드 코드 Blind Code”

Placeholder:
“A3F91C”

Buttons:
“평가 시작”
“키트 등록”

Registered kit section:
“등록한 키트”

* “2026 Spring Tea Blind Set”
* “Ethiopia Coffee Blind Set”

When a user enters a code, the system should conceptually check:

1. Is the user logged in?
2. Has the user registered the kit that contains this code?
3. Is the code valid?
4. Has the user already submitted this code?
5. Is the kit active?
6. Is the submission deadline still valid?

If the code cannot be evaluated, show this Korean error message:

“평가할 수 없는 코드입니다. 코드를 확인하거나, 먼저 키트를 등록해주세요.”

Do not expose whether the code exists or whether it belongs to another kit.

# Kit Registration Page

Evaluators register a kit before evaluating its Blind Codes.

Fields:

* 입장코드
* 비밀번호

Example UI copy:

Page title:
“키트 등록”

Description:
“제작자에게 받은 입장코드와 비밀번호를 입력하세요.”

Fields:
“입장코드”
“비밀번호”

Button:
“등록하기”

Success state:
“키트가 등록되었습니다.”

Failure state:
“키트를 등록할 수 없습니다. 입장코드와 비밀번호를 확인해주세요.”

Mock example:
입장코드: SPRING2026
비밀번호: 4829

# Evaluation Pre-Notice Page

Before showing the evaluation form, show a policy confirmation page.

Example UI copy:

Title:
“평가 안내”

Body:
“이 코드는 등록된 키트에 포함되어 있습니다.”

Policy card:
“공개 정책”

* “정답: 제출 후 공개”
* “다른 사람 감상: 제출 후 공개”
* “내 표시명: 닉네임”

Important notice:
“제출 전에는 정답과 다른 사람의 감상을 볼 수 없습니다.”

Button:
“평가 시작”

# Evaluation Form Page

The evaluation form is generated from a custom form schema.

Use the Blind Code as the main identifier. Do not use public labels like Sample A or Sample B.

Example:

Title:
“Blind Code”
“A3F91C”

Number fields should use tappable segmented scale buttons, not only sliders.

Example number fields:

* 향 강도: 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5
* 단맛: 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5
* 산미: 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5
* 바디감: 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5
* 여운: 0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5
* 선호도: 0 to 10, step 1

Text memo fields:

* 향 메모
* 맛 메모
* 정체 추측
* 자유 메모

Each text field must show a character counter:
“0 / 200”

Text memo fields are limited to under 200 Korean characters.

Submit button:
“제출하기”

# Submission Complete Page

After submission, show:

Title:
“제출이 완료되었습니다.”

Buttons:

* “내 평가 보기”
* “정답 확인”
* “다른 사람 감상 보기”

If the answer is not available yet, show:

“이 키트는 아직 정답이 공개되지 않았습니다.”

If other people’s notes are not available yet, show:

“아직 다른 사람의 감상을 볼 수 없습니다.”

# Blind History Page

The history page shows kits registered by the logged-in evaluator.

Use kit cards.

Example:

Title:
“블라인드 이력”

Card 1:
“2026 Spring Tea Blind Set”
“제출 완료: 3 / 6”
“정답 공개: 제출 후 공개”
“다른 감상: 제출 후 공개”
Button: “상세 보기”

Card 2:
“Ethiopia Coffee Blind Set”
“제출 완료: 2 / 4”
“정답 공개: 마감 후 공개”
“다른 감상: 제작자에게만 공개”
Button: “상세 보기”

Button:
“전체 펼쳐보기”

# Kit Detail History Page

This page shows a user’s evaluation history for a single kit.

Important rule:
The MVP only displays codes that the user has actually evaluated. Unsubmitted codes are not listed individually.

Example UI:

Title:
“2026 Spring Tea Blind Set”

Section:
“내 평가 현황”

Stats:
“이 키트의 전체 샘플 수: 6”
“제출 완료: 3”
“남은 예상 평가 수: 3”

Submitted codes:
“내가 제출한 코드”

* “A3F91C / 제출 완료 / 정답 공개됨”
* “9B20EF / 제출 완료 / 정답 비공개”
* “C8AA21 / 제출 완료 / 정답 공개됨”

Notice:
“아직 제출하지 않은 코드는 표시되지 않습니다.”

# Full Expanded History Page

This page shows all submissions across all registered kits.

Include search.

Search placeholder:
“코드 또는 공개된 차 이름 검색”

List examples:

* “2026 Spring Tea Blind Set / A3F91C / 평가 완료”
* “2026 Spring Tea Blind Set / 9B20EF / 평가 완료”
* “Ethiopia Coffee Blind Set / C8AA21 / 평가 완료”

Search rules:

* Code search is always allowed.
* Kit name search is always allowed.
* Tea/coffee name search is only allowed if the answer has been revealed.
* User’s own memo text search is allowed.
* Do not expose actual item names before answer reveal.

# Request Production Page

The “제작의뢰” page is a static guide page.

It should not be a full creator dashboard.

Content:

Title:
“블라인드 키트 제작의뢰”

Body:
“블라인드 키트 제작을 원하시는 경우, 아래 노션 페이지에서 제작의뢰 방식과 양식을 확인해주세요.”

Required information list:

* “키트 이름”
* “차/커피 리스트”
* “각 차/커피의 소분 개수”
* “평가 항목”
* “메모 항목”
* “정답 공개 방식”
* “감상 공개 방식”
* “평가자 표시 방식”

Primary button:
“제작의뢰 노션 페이지 열기”

Secondary section:
“진행 방식”

1. “노션에서 제작의뢰 양식을 확인합니다.”
2. “CSV 양식에 키트 정보를 작성합니다.”
3. “관리자가 블라인드 코드를 생성합니다.”
4. “제작자는 코드를 샘플에 기입해 발송합니다.”
5. “평가자는 앱에서 키트를 등록하고 평가를 제출합니다.”

# My Page

The “내 정보” page contains:

Title:
“내 정보”

Fields:
“로그인 계정”
“닉네임”

Stats:
“등록한 키트”
“제출한 평가”

Example:
로그인 계정: [user@gmail.com](mailto:user@gmail.com)
닉네임: daramtea
등록한 키트: 3개
제출한 평가: 17개

Buttons:
“닉네임 저장”
“로그아웃”

Real-name functionality is excluded from MVP.

# Creator Result Password Page

Before accessing the creator result page, show a password screen.

Title:
“제작자 결과 페이지”

Description:
“제작자에게 발급된 결과 페이지 비밀번호를 입력하세요.”

Field:
“비밀번호”

Button:
“결과 보기”

Failure message:
“비밀번호가 올바르지 않습니다.”

# Creator Result Page

URL format:
`/creator/result/{access_slug}`

The page is protected by a Creator Result Password.

Show creator-facing result dashboard in Korean.

Example content:

Title:
“2026 Spring Tea Blind Set”

Stats:

* “전체 제출: 43건”
* “전체 샘플 수: 80개”
* “제출률: 53.8%”

Item result cards:
“Item 1”
“제출 9건”
“향 강도 평균 4.1”
“단맛 평균 3.7”
“선호도 평균 8.2”

Memo list:
“감상 메모”

* “익명 1: 흰꽃향, 꿀향, 부드러운 질감”
* “익명 2: 대만 우롱 계열로 추측”

Controls:

* “CSV 다운로드”
* “코드별 제출 상태 보기”
* “정답 공개 상태 확인”

Identity display must follow the configured policy:

* 완전 익명
* 닉네임 표시
* 제작자에게만 닉네임 표시

# Admin CSV Upload / Code Generation Page

Create an admin-facing page for MVP operation.

Title:
“관리자 키트 등록”

Sections:

1. “CSV 업로드”
2. “키트 정보 확인”
3. “블라인드 코드 생성”
4. “코드 매핑 CSV 다운로드”

CSV files:

* kit_info.csv
* items.csv
* form_fields.csv

Upload UI:
“kit_info.csv 업로드”
“items.csv 업로드”
“form_fields.csv 업로드”

Validation states:

* “CSV 검증 완료”
* “컬럼이 누락되었습니다.”
* “타입 오류가 있습니다.”
* “sample_count는 양의 정수여야 합니다.”
* “deadline 형식이 올바르지 않습니다.”

Code generation:
Button:
“블라인드 코드 생성”

Success:
“중복 없는 블라인드 코드가 생성되었습니다.”

Download:
“코드 매핑 CSV 다운로드”

# Data and Policy Requirements

Represent these concepts in the UI and mock data:

User types:

* 평가자
* 제작자
* 관리자

Main data entities:

* Blind Kit
* Item
* Sample
* Blind Code
* Entry Code
* Entry Password
* Creator Result Password
* Form Schema
* Submission
* Reveal Policy
* Visibility Policy
* Identity Policy

Blind Code policy:

* 6 uppercase hexadecimal characters
* Case-insensitive input
* Trim spaces
* Unique across the whole service
* Example: A3F91C, 9B20EF, C8AA21

Kit registration security:

* A user must register a kit with Entry Code + Entry Password before evaluating any Blind Code in that kit.
* A valid Blind Code alone must not open the evaluation form.
* If a code is invalid or unauthorized, do not reveal whether the code exists.

Answer reveal policies:

* 제출 직후 공개
* 마감 후 공개
* 제작자 수동 공개
* 비공개

Rule:
Never show answer information before the user submits their own evaluation.

Visibility policies:

* 제출 후 공개
* 마감 후 공개
* 제작자에게만 공개
* 비공개

Rule:
Never show other people’s notes before the user submits their own evaluation.

Identity policies:

* 완전 익명
* 닉네임 표시
* 제작자에게만 닉네임 표시

Exclude real-name display from the MVP.

# CSV Operation

The MVP uses exactly three CSV files for kit registration:

1. kit_info.csv
2. items.csv
3. form_fields.csv

Do not present Excel as the main MVP workflow.

kit_info.csv columns:

* kit_name
* creator_name
* kit_type
* description
* deadline
* reveal_policy
* visibility_policy
* identity_policy
* entry_code
* entry_password
* creator_result_password

items.csv columns:

* item_no
* item_name_admin
* category
* origin
* cultivar
* processing
* roast_level
* quantity_per_sample
* sample_count
* answer_note

form_fields.csv columns:

* field_key
* label
* type
* min
* max
* step
* max_length
* required
* order

Admin return CSV columns:

* item_no
* item_name_admin
* sample_no
* blind_code
* quantity_per_sample

# Technical Stack to Reflect

Use this stack in the project structure and naming:

* Next.js
* TailwindCSS
* Supabase Auth
* Supabase Database
* Supabase Storage
* Vercel
* CSV processing library
* React Hook Form
* Zod

The prototype does not need real credentials, but structure the UI and components as if these systems will be connected.

# MVP Included Features

Include these:

* Google login
* Home code input
* Unified bottom navigation
* Production request guide page
* Notion request link button
* Kit registration with Entry Code + Entry Password
* Evaluation access only for registered kits
* Custom evaluation form
* Number field validation
* Text memo under 200 characters
* Submission flow
* Blind history by kit
* Full expanded blind history
* Code search
* Search by revealed tea/coffee name
* Creator result page
* Creator result page password
* CSV-based kit registration
* Code mapping CSV generation
* Supabase-style database concept

# MVP Excluded Features

Do not add these:

* Creator self-service dashboard
* Payment
* Shipping management
* Photo upload
* Public community
* Real-name evaluation
* Complex analytics
* QR code generation

# Design Requirements

Use a strict black-and-white visual system.

Style:

* White or off-white background
* Black text
* Gray secondary text
* Thin black or light-gray borders
* No colorful accents except minimal error state if needed
* Rectangular cards
* Grid layout
* Large form inputs
* Bottom navigation fixed on mobile
* Desktop layout can use centered max-width content with grid cards

Typography:

* Korean UI should be highly readable.
* Use a clean sans-serif style.
* Use strong section titles.
* Avoid decorative type.

Interaction style:

* Minimal
* Fast
* Form-centered
* Clear validation messages
* No unnecessary animation

# Final Output Expectation

Generate a complete high-fidelity responsive web app prototype with all pages above.

All visible copy must be in Korean.

The app should clearly demonstrate:

1. Logging in
2. Registering a kit
3. Entering a Blind Code
4. Seeing the pre-evaluation policy notice
5. Filling out a custom evaluation form
6. Submitting an evaluation
7. Viewing answer/other notes based on policy
8. Viewing blind history by kit
9. Viewing expanded history with search
10. Viewing the static production request page
11. Viewing my profile page
12. Viewing creator result page after password
13. Viewing admin CSV upload and code generation workflow

Do not simplify this into a generic survey app. It must specifically feel like a tea and coffee blind tasting kit operation tool.
