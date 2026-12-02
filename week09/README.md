# UMCine · Week 09

UMCine migrated from Vite and React Router to Next.js App Router.

## Run locally

1. Copy `.env.example` to `.env.local` and fill in the TMDB token and backend API URL.
2. Install dependencies with `pnpm install`.
3. Start the app with `pnpm dev`.

The movie list, search, details, login, signup, favorites, ratings, and profile pages are preserved. App Router pages are Server Components by default; interactive screens and browser state are isolated in Client Components and initialized after mount.
