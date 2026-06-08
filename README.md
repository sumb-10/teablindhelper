# Tea & Coffee Blind Tasting Helper

차와 커피 블라인드 테이스팅 키트 운영을 위한 MVP입니다.

## Stack

- Next.js App Router
- TypeScript
- TailwindCSS
- Supabase Auth, Database, Storage-ready server setup
- `@supabase/ssr`
- Cloudflare OpenNext adapter
- Wrangler
- React Hook Form, Zod
- CSV parse/stringify utilities

## Local Setup

```bash
npm install
npm run dev
```

현재 머신에서 `node`가 PATH에 없다면 다음처럼 실행할 수 있습니다.

```bash
PATH=/usr/local/bin:$PATH npm run dev
```

## Environment

`.env.local`에 다음 값을 설정합니다.

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ADMIN_EMAILS=admin@example.com
NOTION_REQUEST_URL=https://www.notion.so/...
```

`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`는 legacy fallback으로만 사용합니다.

## Supabase

1. `supabase/migrations/20260607000000_initial_schema.sql`을 Supabase 프로젝트에 적용합니다.
2. Supabase Auth에서 Google provider를 활성화합니다.
3. OAuth redirect URL에 `/api/auth/callback`을 포함한 사이트 URL을 등록합니다.

## Cloudflare Deployment

이 앱은 정적 export나 Vercel 배포를 대상으로 하지 않습니다. full-stack Next.js Route Handlers를 사용하므로 Cloudflare OpenNext adapter로 배포합니다.

```bash
npm run build
npm run preview
npm run deploy
```

Cloudflare Workers/Wrangler 최신 패키지는 Node 22 이상을 권장합니다. 로컬 Node가 낮으면 preview/deploy 전에 Node를 업그레이드하세요.
