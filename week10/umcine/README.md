# UMCine

TMDB 영화 정보를 탐색하고, UMC 백엔드와 연동해 회원가입·로그인·즐겨찾기·평점을 관리하는 Next.js 앱이에요.

## 기술 스택

- Next.js (App Router), React, TypeScript
- TanStack Query, Zustand, ky
- Tailwind CSS

## 시작하기

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

개발 서버는 `http://localhost:5173`에서 실행돼요. 백엔드 CORS 허용 목록에 맞추기 위해 5173 포트를 사용해요.

## 환경 변수

| 이름 | 설명 | 예시 |
| --- | --- | --- |
| `API_ORIGIN` | UMC 백엔드 서버 주소 | `http://localhost:8080` |
| `TMDB_ACCESS_TOKEN` | TMDB API 읽기 액세스 토큰 | TMDB 설정 페이지에서 발급 |

두 값 모두 서버에서만 사용하고 브라우저에는 전달되지 않아요. `NEXT_PUBLIC_`을 붙이지 마세요.

## 요청 흐름

```
브라우저 ── /backend/*   ──▶ Next.js rewrites ──▶ API_ORIGIN (UMC 백엔드)
브라우저 ── /api/tmdb/*  ──▶ Route Handler (토큰 추가) ──▶ TMDB API
```

- `/backend/*`: 브라우저는 같은 출처로 요청하고, Next.js 서버가 백엔드로 전달해요. HTTPS 페이지에서 HTTP 백엔드를 직접 호출할 때 생기는 혼합 콘텐츠 차단을 피해요.
- `/api/tmdb/*`: TMDB 토큰을 서버에서만 붙여요. 영화 목록, 검색, 상세 경로만 허용해요.

## 스크립트

| 명령 | 설명 |
| --- | --- |
| `pnpm dev` | 개발 서버 실행 (5173 포트) |
| `pnpm build` | 프로덕션 빌드 |
| `pnpm start` | 빌드 결과 실행 |
| `pnpm lint` | ESLint 검사 |

## 배포

Vercel에 배포해요. 프로젝트 설정의 Root Directory는 저장소 안의 UMCine 폴더(`week10/umcine`)로 지정하고, 위 환경 변수 두 개를 등록해요.