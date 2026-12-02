# RoomSync — Frontend Foundation (Phase 1)

**Tagline:** *Find your space. Match your lifestyle.*

RoomSync is an AI-powered accommodation discovery and flatmate compatibility platform built as an academic minor project. This repository contains the **Phase 1 Frontend Foundation**, structured for Phase 2 integration with a separately developed **Python FastAPI** backend, **Supabase PostgreSQL**, **Supabase Auth**, **Supabase Storage**, **Scikit-learn**, and **Google Gemini** (accessed strictly server-side through FastAPI).

---

## Frozen Technology Architecture

| Layer | Technologies | Phase 1 Status |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript (strict), Vite, Tailwind CSS v4, shadcn/ui, Lucide React, React Router, TanStack Query, React Hook Form, Zod | **Implemented (Phase 1)** |
| **Backend** | Python, FastAPI, SQLAlchemy 2.x, Alembic, Pydantic | Phase 2 (Separate Service) |
| **Database & Storage** | Supabase PostgreSQL, Supabase Storage | Phase 2 |
| **Authentication** | Supabase Auth (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) | Boundary Ready (Phase 2) |
| **AI & ML** | Google Gemini API & Scikit-learn (accessed via FastAPI only) | UI Shells Ready (Phase 2) |

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```

   Variables:
   - `VITE_API_BASE_URL` — Base URL of the Python FastAPI backend (defaults to `/api/v1` if unset).
   - `VITE_DEVELOPMENT_MOCK_MODE` — `"true"` enables isolated Phase 1 sample fixtures; `"false"` requires live FastAPI responses without silent fallback.
   - `VITE_SUPABASE_URL` — Public Supabase project URL (Phase 2).
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — Public Supabase anon/publishable key (Phase 2).

   **Security Rule:** Never place Supabase service-role keys, database passwords, or Gemini API keys in frontend `.env` files or source code.

3. **Run development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

4. **Typecheck & Production Build**
   ```bash
   npm run lint
   npm run build
   ```

---

## Additional Documentation

- `docs/PROJECT_STRUCTURE.md` — Directory layout and architectural boundaries
- `docs/PHASE_1_IMPLEMENTATION.md` — Implemented routes, components, validation, and API readiness
- `docs/KNOWN_LIMITATIONS.md` — Explicit Phase 1 limitations and Phase 2 handoff prerequisites
