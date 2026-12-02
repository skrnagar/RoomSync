# RoomSync — Frontend Foundation (Phase 1)

**Tagline:** *Find your space. Match your lifestyle.*

RoomSync is an AI-powered accommodation discovery and flatmate compatibility platform built as an academic minor project. This repository contains the **Phase 1 Frontend Foundation**, structured for seamless Phase 2 integration with a separately developed **Python FastAPI** backend, **Supabase PostgreSQL**, **Supabase Auth**, **Supabase Storage**, **Scikit-learn**, and **Google Gemini** (accessed strictly server-side through FastAPI).

---

## Frozen Technology Architecture

| Layer | Technologies | Phase 1 Status |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript (strict), Vite, Tailwind CSS v4, shadcn/ui, Lucide React, React Router, TanStack Query, React Hook Form, Zod | **Implemented (Phase 1)** |
| **Backend** | Python, FastAPI, SQLAlchemy 2.x, Alembic, Pydantic | Phase 2 (External Service) |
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

   Available variables:
   - `VITE_API_BASE_URL` — Base URL of the Python FastAPI server (defaults to `/api/v1` if unset; expected path `/api/v1`).
   - `VITE_DEVELOPMENT_MOCK_MODE` — Set to `"true"` to browse isolated Phase 1 development fixtures, or `"false"` to require live FastAPI responses without silent mock fallback.
   - `VITE_SUPABASE_URL` — Public Supabase project URL (Phase 2).
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — Public Supabase anon/publishable key (Phase 2).

   **Security Note:** Never place Supabase service-role keys, database passwords, or Gemini API keys in frontend environment variables or source code.

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Typecheck & Production Build**
   ```bash
   npm run lint
   npm run build
   ```

---

## Project Structure

```text
src/
  app/            # App providers, QueryClient, BrowserRouter, route table
  assets/images/  # Generated architectural interior & co-living imagery
  components/
    common/       # ErrorBoundary, EmptyState, LoadingSkeletons, ConfirmDialog, SafeImage
    flatmate/     # FlatmateCard, FlatmateDetailDialog
    layout/       # PublicLayout, DashboardLayout
    navigation/   # Navbar, Footer, DashboardSidebar
    property/     # PropertyCard, PropertyDetailDialog
    ui/           # shadcn/ui primitives (Button, Card, Dialog, Input, Select, Tabs, etc.)
  constants/      # Typed environment config & route constants
  hooks/          # TanStack Query hooks & Phase 1 local saved-items hook
  lib/            # Class-name utility (cn)
  pages/
    public/       # LandingPage, ExplorePage, FlatmatesPage, AboutPage, NotFoundPage
    auth/         # LoginPage, RegisterPage
    dashboard/    # DashboardPage, ProfilePage, PreferencesPage, RecommendationsPage, VerificationPage
    properties/   # MyListingsPage, SavedPage
    flatmates/    # MatchesPage
    assistant/    # AssistantPage
    admin/        # AdminDashboardPage
  schemas/        # Zod schemas for auth and lifestyle preferences
  services/
    api/          # RoomSyncApiClient (/api/v1), isolated Phase 1 fixtures, domain services
    auth/         # SupabaseAuthBoundary token-provider & configuration status
  styles/         # Design tokens CSS variables
  types/          # Strict TypeScript API & domain contracts
  utils/          # INR currency & domain enum formatters
```

---

## Phase 1 Routes

- `/` — Landing page with hero, quick search entry, featured listings, flatmate intro, workflow, and architecture overview
- `/explore` — Accommodation discovery with search, city, locality, budget, category, furnishing, sorting, pagination, loading, and empty states
- `/flatmates` — Flatmate discovery with lifestyle filters and clearly labeled sample compatibility placeholders
- `/about` — Academic project overview & frozen architecture
- `/login` & `/register` — Zod-validated forms, password visibility controls, loading/error states, and Supabase Auth boundary
- `/dashboard`, `/profile`, `/preferences`, `/my-listings`, `/saved`, `/matches`, `/recommendations`, `/assistant`, `/verification`, `/admin` — Workspace and governance Phase 1 shells

---

## Phase 1 vs. Phase 2 Boundaries

- **Development Mock Mode (`VITE_DEVELOPMENT_MOCK_MODE`):** When enabled, `src/services/api/fixtures.ts` supplies isolated sample data labeled as development fixtures. When disabled, `RoomSyncApiClient` queries `VITE_API_BASE_URL` directly and surfaces real HTTP/network errors without silent fallbacks.
- **No Fake Verification or AI:** Verification statuses remain `Not verified (Phase 1)`, Admin mutations are disabled, and the AI Assistant page explicitly acts as a UI shell until FastAPI + Gemini endpoints are connected in Phase 2.
