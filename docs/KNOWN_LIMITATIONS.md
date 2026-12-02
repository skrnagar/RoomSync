# RoomSync — Known Limitations & Phase 2 Prerequisites

Phase 1 is strictly a frontend foundation. The following capabilities are intentionally deferred to Phase 2 and are clearly marked as placeholders in the UI:

## 1. Backend & Database Connectivity
- **FastAPI Backend Not Connected**: `RoomSyncApiClient` is configured for `/api/v1`, but no Python FastAPI server runs in this repository. Disabling `VITE_DEVELOPMENT_MOCK_MODE` without a running FastAPI server will correctly surface `NETWORK_ERROR` states in `/explore` and `/flatmates`.
- **PostgreSQL Persistence**: User profiles, preferences, owner listings, and saved items are not persisted to Supabase PostgreSQL yet. Bookmarked items on `/saved` use local browser storage (`localStorage`) for Phase 1 preview continuity only.

## 2. Authentication & Access Control
- **Supabase Auth Session Flow**: `LoginPage` and `RegisterPage` validate inputs via Zod and display Phase 1 status messages. Live token issuance requires installing `@supabase/supabase-js` and wiring `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` in Phase 2.
- **Admin RBAC**: `/admin` is a read-only governance shell. Moderation approvals, verification reviews, and role enforcement are omitted until FastAPI RBAC guards are implemented.

## 3. AI, Machine Learning & Verification
- **Flatmate Compatibility Scores**: Compatibility percentages displayed on `/flatmates` and `/dashboard` are static sample fixture values. Real pairwise compatibility requires the Phase 2 Scikit-learn FastAPI pipeline.
- **AI Assistant (`/assistant`)**: Prompts trigger a deterministic Phase 1 placeholder notice rather than live Google Gemini calls. Gemini remains strictly server-side behind FastAPI.
- **Identity & Property Verification (`/verification`)**: Document upload to Supabase Storage and verification badge transitions are not active.

## 4. Automated Browser Testing
- Headless browser testing (Playwright/Cypress) is not configured in Phase 1. Layout responsiveness across desktop, tablet, and mobile viewports should be verified manually in a browser until an E2E test suite is added.
