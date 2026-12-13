# TARGET 360 INSTITUTE — Setup, Database, Integrations & Deployment Guide

## 1. Environment Variables
Copy `.env.example` and configure the following secrets as needed:

- `APP_URL`: Public URL of the deployed web app (used in `/sitemap.xml`).
- `VITE_GOOGLE_MAPS_API_KEY`: Google Maps JavaScript API key for the interactive Campus Map on `/contact`.
- `ADMIN_BOOTSTRAP_PASSCODE`: Optional fallback Super Admin passcode. Leave unset to use the interactive **First-Run Super Admin Setup** screen at `/admin`.
- `RFID_API_KEY`: Shared secret header (`x-rfid-device-key`) required by hardware RFID gateways calling `POST /api/integrations/rfid/events`.
- `NTA_PULSE_API_SECRET`: Shared secret header (`x-nta-pulse-secret`) required by Target 360 NTA Pulse calling `POST /api/integrations/nta-pulse/sync-results`.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`: Optional credentials for deploying with hosted Supabase PostgreSQL + Storage.

## 2. Database Architecture & Supabase Migrations
- **Server-Side Relational Persistence**: Out of the box, `server/db.ts` initializes a persistent server-side relational SQLite database (`data/target360.sqlite`) with foreign keys, indexes, and editable Target 360 Institute seed content.
- **PostgreSQL / Supabase Migration**: Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor or via `supabase db push` to provision all 20+ relational tables (`profiles`, `roles`, `permissions`, `pages`, `homepage_sections`, `courses`, `batches`, `faculty`, `achievements`, `testimonials`, `enquiries`, `enquiry_followups`, `notices`, `gallery_albums`, `gallery_media`, `site_settings`, `activity_logs`, `visitor_analytics`, `students`, `student_rfid_cards`, `attendance_events`, `examination_results`) with Row Level Security (RLS) enabled.

## 3. Initial Super Admin Setup
1. Navigate to `/admin`.
2. When `ADMIN_BOOTSTRAP_PASSCODE` is unset and no Super Admin exists yet, the **First-Run Super Admin Setup** screen appears.
3. Enter your name, institutional email, and password (minimum 8 characters) to claim the Super Admin account. The bootstrap endpoint locks permanently once claimed.
4. Create additional staff accounts (`Website Administrator`, `Admission Manager`, `Academic Manager`, `Faculty`, `Counsellor`) inside **Users & Permissions**.

## 4. RFID Attendance & NTA Pulse Integration Contracts
- **RFID Attendance Hardware Gateway**:
  - Endpoint: `POST /api/integrations/rfid/events`
  - Header: `x-rfid-device-key: <RFID_API_KEY>`
  - Body: `{ "cardUid": "04A1B2C3", "eventType": "ENTRY" | "EXIT", "readerId": "GATE-01", "campusGate": "Main Block" }`
- **NTA Pulse Examination Sync**:
  - Endpoint: `POST /api/integrations/nta-pulse/sync-results`
  - Header: `x-nta-pulse-secret: <NTA_PULSE_API_SECRET>`
  - Body: `{ "studentCode": "T360-2026-001", "examId": "NP-2026-04", "examTitle": "JEE Main Mock 4", "examDate": "2026-05-10", "maxMarks": 300, "obtainedMarks": 248, "percentile": 99.1, "rankInBatch": 3 }`

## 5. Build & Deployment
1. Build frontend assets: `npm run build`
2. Start production server: `npm run start` (Node 22+ runs `server.ts` directly, serving `/api/*`, `/uploads/*`, `/sitemap.xml`, `/robots.txt`, and `dist/`).
3. For Vercel / containerized hosting, deploy the Express `server.ts` entrypoint or connect Supabase PostgreSQL using `supabase/migrations/001_initial_schema.sql`.
