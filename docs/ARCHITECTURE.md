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
