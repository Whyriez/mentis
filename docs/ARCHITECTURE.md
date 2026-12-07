# Architecture

## Stack
Frontend:
- Next.js (App Router)
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

Backend:
- Supabase
- PostgreSQL
- Auth
- Storage

AI
- Gemini API

Hosting
- Vercel

## Folder Structure

features/
  auth/
  dashboard/
  learn/
  quiz/
  analytics/
  roadmap/

lib/
hooks/
types/

## Principles
- Feature-based architecture
- Server Components first
- TypeScript strict
- Mobile-first
- Reusable components
- Clean architecture

## Data Flow
User
→ Next.js
→ Server Action
→ Supabase
→ UI

## Authentication sessions

Supabase Auth issues and rotates the refresh token. The Next.js Proxy refreshes the session before rendering and forwards the updated cookies to both the current request and the browser. The Proxy applies Supabase's private, no-store cache headers when it updates auth cookies, including on redirects. Admin routes still verify the user and profile role before rendering. Once a Supabase session has expired or been revoked, the user must sign in again.

Ordinary routes refresh session cookies in the Proxy and verify the user where authenticated data is read or written. The learner shell streams its account header separately from route content. Dashboard queries run in parallel and share profile and streak results within the render request. Successful completion actions revalidate the learner layout so the streak and account data update together.

The public module catalog is fetched anonymously and revalidated every 60 seconds. Learner profile, streak, and progress queries remain scoped to the authenticated request.
