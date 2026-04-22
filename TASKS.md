# DikkoCare — Project Task List
## Collaborator Guide for Completion & Deployment

**Project:** DikkoCare Digital Health Platform  
**Client:** Katsina State Government / KSPHCA  
**Status:** Approved & Launched — Active Development  
**Last Updated:** April 2026

> This document is the single source of truth for all outstanding development tasks.
> Every collaborator should check this file before starting work, update their task status
> as they progress, and mark tasks done with a note when complete.

---

## How to Use This Document

- Tasks are grouped by phase and priority
- Each task has an **Owner** field — assign your name when you pick it up
- Update the checkbox `[ ]` to `[x]` when a task is complete
- Add a `✓ Done by [Name] on [Date]` note below any completed task
- **Do not start Phase 2 tasks until all Phase 1 tasks are complete**
- If you are blocked, add a `⚠ BLOCKED:` note with the reason

---

## Phase 1 — Security Hardening
### `Priority: CRITICAL — Must complete before any real patient data enters the system`

---

### TASK-001: Implement Real Authentication System
**Owner:** _______________  
**Effort:** 3–4 days  
**Depends on:** Nothing  

- [ ] Install `bcrypt` and `jsonwebtoken` npm packages
- [ ] Create a `users` table seed with real hashed passwords for each role (CHEW, LGA_SUPERVISOR, M&E, KSPHCA, MOH)
- [ ] Build `POST /api/auth/login` endpoint that validates credentials against hashed passwords and returns a signed JWT
- [ ] Build `POST /api/auth/logout` endpoint that clears the session cookie
- [ ] Build `GET /api/auth/me` endpoint that returns current user from JWT
- [ ] Add JWT middleware to all protected `/api/*` routes
- [ ] Store JWT in an `httpOnly` cookie (not localStorage)
- [ ] Update React Login component to call the real auth endpoint
- [ ] Remove all demo/mock password bypass logic from Login component
- [ ] Test login with correct and incorrect credentials
- [ ] Test that protected API routes reject unauthenticated requests

**Acceptance Criteria:** A user cannot access any patient data without a valid username and password. An incorrect password is rejected.

---

### TASK-002: Enable HTTPS / SSL
**Owner:** _______________  
**Effort:** 1 day  
**Depends on:** Deployment server provisioned  

- [ ] Obtain domain name for the application (e.g., `dikkocare.ksphca.gov.ng`)
- [ ] Install Nginx on the production server
- [ ] Obtain SSL certificate via Let's Encrypt (Certbot)
- [ ] Configure Nginx to terminate SSL and proxy to Node.js on port 3000
- [ ] Set up automatic certificate renewal (cron job via Certbot)
- [ ] Verify HTTPS is working and HTTP redirects to HTTPS
- [ ] Add `Strict-Transport-Security` header to Nginx config

**Acceptance Criteria:** The application is only accessible over HTTPS. Visiting the HTTP URL redirects automatically.

---

### TASK-003: Automated Database Backups
**Owner:** _______________  
**Effort:** 1 day  
**Depends on:** Decision on database (SQLite or PostgreSQL — see TASK-007)  

**If keeping SQLite (short-term):**
- [ ] Write a backup shell script that copies `dikkocare.db` to a timestamped file
- [ ] Set up cron job to run backup every 6 hours
- [ ] Configure backup destination (cloud storage: AWS S3, Google Cloud Storage, or Backblaze B2)
- [ ] Test restore from backup on a clean environment
- [ ] Set up backup failure alerting (email or SMS)

**If migrating to PostgreSQL (recommended — see TASK-007):**
- [ ] Configure `pg_dump` on a cron schedule (every 6 hours)
- [ ] Upload dumps to cloud storage automatically
- [ ] Test restore from dump

**Acceptance Criteria:** A complete database backup exists in cloud storage at least every 6 hours. A restore test succeeds.

---

### TASK-004: Fix Session Persistence
**Owner:** _______________  
**Effort:** 1 day  
**Depends on:** TASK-001 (JWT auth)  

- [ ] On app load, call `GET /api/auth/me` to check for an existing valid session
- [ ] If session exists, restore `UserContext` state without requiring re-login
- [ ] If session is expired or invalid, redirect to login page
- [ ] Test: refresh the page while logged in — user should remain logged in
- [ ] Test: close and reopen the browser — user should remain logged in (within JWT expiry window)
- [ ] Set JWT expiry to 8 hours (one working shift)

**Acceptance Criteria:** A logged-in user who refreshes the page is not logged out.

---

## Phase 2 — Feature Completion
### `Priority: HIGH — Core functionality that CHEWs need daily`

---

### TASK-005: Build the Encounters Page
**Owner:** _______________  
**Effort:** 4–5 days  
**Depends on:** TASK-001  

This is the most critical missing feature. CHEWs need to log follow-up visits for existing patients.

**Database:**
- [ ] Add `follow_up_encounters` table to schema:
  ```sql
  CREATE TABLE follow_up_encounters (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id    INTEGER REFERENCES patients(id),
    facility_id   INTEGER REFERENCES facilities(id),
    chew_name     TEXT,
    visit_date    TEXT,
    bp_systolic   INTEGER,
    bp_diastolic  INTEGER,
    weight        REAL,
    glucose_fbs   REAL,
    glucose_rbs   REAL,
    hba1c         REAL,
    medication_adherence TEXT,
    symptoms      TEXT,
    risk_level    TEXT,
    next_visit_date TEXT,
    notes         TEXT,
    created_at    TEXT
  );
  ```

**API:**
- [ ] `GET /api/encounters?facility_id=&patient_id=` — list encounters for a patient or facility
- [ ] `POST /api/encounters` — log a new follow-up encounter
- [ ] `GET /api/patients/search?q=` — search patients by name or ID for encounter lookup

**Frontend (`src/components/EncountersPage.tsx`):**
- [ ] Patient search bar — search by name or patient ID
- [ ] Patient summary card — shows selected patient's name, age, risk level, last visit date
- [ ] Encounter form with fields: visit date, BP (systolic/diastolic), weight, FBS/RBS, HbA1c, medication adherence (Yes/No/Partial), symptoms, next visit date, notes
- [ ] Auto-calculate risk level from BP and glucose (reuse logic from PatientsPage)
- [ ] Encounter history table — list of all previous encounters for selected patient
- [ ] Submit button logs encounter and records activity log entry

**Acceptance Criteria:** A CHEW can search for a patient, log a follow-up encounter with clinical measurements, and view the patient's encounter history.

---

### TASK-006: Build the Referrals Page
**Owner:** _______________  
**Effort:** 3–4 days  
**Depends on:** TASK-001  

**Database:**
- [ ] Add `referrals` table to schema:
  ```sql
  CREATE TABLE referrals (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id      INTEGER REFERENCES patients(id),
    from_facility_id INTEGER REFERENCES facilities(id),
    to_facility_id  INTEGER REFERENCES facilities(id),
    referred_by     TEXT,
    referral_reason TEXT,
    urgency         TEXT,   -- Routine | Urgent | Emergency
    status          TEXT,   -- Initiated | Accepted | Completed | Not Attended
    referral_date   TEXT,
    outcome_date    TEXT,
    outcome_notes   TEXT,
    created_at      TEXT
  );
  ```

**API:**
- [ ] `GET /api/referrals?facility_id=&lga_id=` — list referrals for a facility or LGA
- [ ] `POST /api/referrals` — initiate new referral
- [ ] `PATCH /api/referrals/:id` — update referral status/outcome

**Frontend (`src/components/ReferralsPage.tsx`):**
- [ ] Two tabs: **Initiate Referral** and **Track Referrals**
- [ ] Initiate form: patient search, destination facility (dropdown of facilities), reason, urgency level, free-text notes
- [ ] Track table: all referrals with columns — patient, referred to, date, urgency, status (color-coded), outcome
- [ ] Status update button: allows receiving facility to mark referral as Accepted, Completed, or Not Attended
- [ ] Summary stats row: total referrals, completed %, pending count

**Acceptance Criteria:** A CHEW can initiate a referral for a patient to a named facility. A supervisor can view all referrals and track their outcomes.

---

### TASK-007: Migrate Database to PostgreSQL
**Owner:** _______________  
**Effort:** 3–4 days  
**Depends on:** Nothing (can run in parallel with other tasks)  

- [ ] Provision PostgreSQL instance on the production server (or use managed service: AWS RDS, Supabase, Railway)
- [ ] Install `pg` npm package; remove `better-sqlite3` from production dependencies
- [ ] Rewrite `src/db/init.ts` to use PostgreSQL connection pool (`pg.Pool`)
- [ ] Convert all SQL queries in `server.ts` from SQLite syntax to PostgreSQL syntax (main difference: `?` placeholders → `$1, $2` placeholders)
- [ ] Create a migration script to transfer existing SQLite data to PostgreSQL
- [ ] Update all `INSERT`, `SELECT`, `WHERE` queries for PostgreSQL compatibility
- [ ] Update `.env.example` with `DATABASE_URL` variable
- [ ] Test all API endpoints against PostgreSQL
- [ ] Remove `dikkocare.db` from the project

**Acceptance Criteria:** All API endpoints work correctly against PostgreSQL. Multiple simultaneous write operations succeed without errors.

---

### TASK-008: Build User Management Interface
**Owner:** _______________  
**Effort:** 2–3 days  
**Depends on:** TASK-001  

This allows administrators to create, edit, and deactivate user accounts without touching the database directly.

- [ ] Add `password_hash` and `is_active` columns to the `users` table
- [ ] `GET /api/admin/users` — list all users (admin only)
- [ ] `POST /api/admin/users` — create new user
- [ ] `PATCH /api/admin/users/:id` — update user (role, facility, active status)
- [ ] `POST /api/admin/users/:id/reset-password` — reset a user's password
- [ ] Build admin UI page (accessible to KSPHCA role only):
  - User table with columns: name, role, facility/LGA, status (active/inactive)
  - "Add User" form: name, email, role, facility/LGA assignment, temporary password
  - Deactivate/reactivate toggle per user
  - Reset password button

**Acceptance Criteria:** A KSPHCA administrator can create a new CHEW account and assign them to a facility without touching the database.

---

## Phase 3 — Production Deployment
### `Priority: HIGH — Infrastructure required for go-live`

---

### TASK-009: Provision and Configure Production Server
**Owner:** _______________  
**Effort:** 1–2 days  
**Depends on:** TASK-002, TASK-007  

- [ ] Provision Linux server (Ubuntu 22.04 LTS recommended) — VPS or cloud instance
- [ ] Install Node.js 20 LTS, npm, PM2
- [ ] Install PostgreSQL (if self-hosting) or configure connection to managed database
- [ ] Install Nginx and configure as reverse proxy
- [ ] Configure firewall: allow ports 80 (HTTP), 443 (HTTPS), block direct access to port 3000
- [ ] Install PM2 and create ecosystem config to keep Node.js running on boot
- [ ] Set up PM2 log rotation
- [ ] Create a deployment script (pull from GitHub → npm install → npm run build → pm2 restart)
- [ ] Test cold boot: server restart should bring the app back up automatically

**Acceptance Criteria:** The application starts automatically on server boot. Nginx serves the app over HTTPS.

---

### TASK-010: Configure Environment for Production
**Owner:** _______________  
**Effort:** 0.5 days  
**Depends on:** TASK-009  

- [ ] Create `.env.production` on the server with all required variables:
  - `DATABASE_URL` (PostgreSQL connection string)
  - `JWT_SECRET` (strong random secret, minimum 32 characters)
  - `JWT_EXPIRY` (e.g., `8h`)
  - `APP_URL` (production domain)
  - `GEMINI_API_KEY`
  - `NODE_ENV=production`
- [ ] Verify `.env.production` is NOT committed to Git (already in `.gitignore`)
- [ ] Set `NODE_ENV=production` in PM2 ecosystem config
- [ ] Disable Vite HMR in production mode

---

### TASK-011: Seed Production User Accounts
**Owner:** _______________  
**Effort:** 0.5 days  
**Depends on:** TASK-001, TASK-009  

- [ ] Get list of real users and their roles from KSPHCA
- [ ] Create a secure seed script that creates hashed-password accounts for each user
- [ ] Assign each CHEW to their correct facility
- [ ] Assign each LGA Supervisor to their correct LGA
- [ ] Remove all demo/mock user data from production seed
- [ ] Distribute credentials securely (not via email — use secure channel)

---

### TASK-012: Staff Training Materials
**Owner:** _______________  
**Effort:** 2–3 days  

- [ ] Write a short CHEW User Guide (how to register a patient, log an encounter, initiate a referral) — 1–2 pages with screenshots
- [ ] Write an LGA Supervisor User Guide (how to view dashboards, author reports, manage alerts)
- [ ] Write a System Administrator Guide (how to create users, reset passwords, check server status)
- [ ] Prepare a training session agenda for facility launch day
- [ ] Create a quick-reference card (laminated A5) for CHEWs at facility level

---

## Phase 4 — Enhancements
### `Priority: MEDIUM — Required for full deployment across all LGAs`

---

### TASK-013: Offline / PWA Capability
**Owner:** _______________  
**Effort:** 5–7 days  
**Context:** Many PHCs in rural Katsina have intermittent or no internet connectivity  

- [ ] Install `vite-plugin-pwa` and configure service worker
- [ ] Define offline cache strategy: cache app shell and static assets permanently; cache API responses with stale-while-revalidate
- [ ] Implement local form storage: save patient registration and encounter forms to IndexedDB when offline
- [ ] Build background sync: when connectivity is restored, push queued records to the server automatically
- [ ] Add connectivity indicator to UI header (Online / Offline / Syncing)
- [ ] Add conflict resolution logic for records created offline then synced
- [ ] Test on a real mobile device with airplane mode enabled

**Acceptance Criteria:** A CHEW can register a patient and log an encounter with no internet connection. When connectivity returns, the data syncs automatically.

---

### TASK-014: DHIS2 Data Export Integration
**Owner:** _______________  
**Effort:** 5–7 days  
**Context:** Katsina State is required to report NCD indicators to Nigeria's national DHIS2 system  

- [ ] Obtain DHIS2 data element IDs for NCD indicators from the national system administrator
- [ ] Build `GET /api/export/dhis2?period=&orgUnit=` endpoint that formats DikkoCare data as DHIS2 Data Value Sets (JSON)
- [ ] Build a manual export UI for M&E officers: select period → preview data → export to DHIS2
- [ ] Authenticate to DHIS2 API using service account credentials
- [ ] Map DikkoCare fields to DHIS2 data elements: patients screened, high risk count, referrals made, follow-up compliance rate
- [ ] Test import on DHIS2 staging environment before production
- [ ] Schedule automated monthly export via cron

**Acceptance Criteria:** An M&E officer can export DikkoCare's monthly NCD indicators to DHIS2 in one click.

---

### TASK-015: SMS Appointment Reminders
**Owner:** _______________  
**Effort:** 3–4 days  
**Context:** Improves patient follow-up compliance — patients miss appointments due to forgetting  

- [ ] Choose SMS provider compatible with Nigerian networks (Termii, Africa's Talking, or Bulksmsnigeria)
- [ ] Create SMS service module in backend
- [ ] Build cron job that runs daily at 8am: queries patients with follow-up date = tomorrow, sends reminder SMS
- [ ] SMS template: "Dear [Name], you have a follow-up appointment at [Facility] tomorrow [Date]. Please attend. DikkoCare / KSPHCA"
- [ ] Log all SMS sends to a `sms_logs` table (patient_id, phone, message, status, timestamp)
- [ ] Add SMS opt-out mechanism
- [ ] Test with real phone numbers on Nigerian networks

**Acceptance Criteria:** Patients with a scheduled follow-up visit receive an SMS reminder the day before their appointment.

---

### TASK-016: Complete M&E Dashboard Sub-Tabs
**Owner:** _______________  
**Effort:** 4–5 days  
**Depends on:** TASK-005, TASK-006  

Currently only Overview and Care Cascade are functional. Complete the remaining tabs:

- [ ] **Coverage tab**: Map of LGAs with screening coverage heatmap; target vs. actual bar chart per LGA
- [ ] **Referrals tab**: Referral volume trend, acceptance rate, outcome breakdown, average time to outcome
- [ ] **Data Quality tab**: Completeness scores per facility, trend over time, validation error table
- [ ] **Facilities tab**: Facility activity table (last sync, total records, active CHEWs)
- [ ] **Reports tab**: List of all submitted reports across all LGAs with filter by type and status

---

### TASK-017: AI-Assisted Report Generation (Gemini)
**Owner:** _______________  
**Effort:** 3–4 days  
**Context:** Gemini API SDK is already installed in the project  

- [ ] In the LGA Reports tab, add "Generate Draft with AI" button
- [ ] When clicked: pull the LGA's metrics (total screened, high risk count, follow-up compliance, referral rate) and send to Gemini API
- [ ] Prompt Gemini to generate a structured monthly report narrative based on the data
- [ ] Display the generated draft in the report text field for the supervisor to review and edit before submitting
- [ ] Add a similar "AI Summary" button to the MOH dashboard that generates a 3-bullet executive summary
- [ ] Ensure Gemini API key is secured on the backend (never exposed to the browser)

**Acceptance Criteria:** An LGA supervisor can generate a draft report narrative from their dashboard data in one click, then edit and submit it.

---

## Completion Tracker

| Task | Description | Owner | Status |
|------|-------------|-------|--------|
| TASK-001 | Real Authentication (bcrypt + JWT) | | ⬜ Not Started |
| TASK-002 | HTTPS / SSL Setup | | ⬜ Not Started |
| TASK-003 | Automated Database Backups | | ⬜ Not Started |
| TASK-004 | Session Persistence on Refresh | | ⬜ Not Started |
| TASK-005 | Encounters Page — Full Build | | ⬜ Not Started |
| TASK-006 | Referrals Page — Full Build | | ⬜ Not Started |
| TASK-007 | PostgreSQL Migration | | ⬜ Not Started |
| TASK-008 | User Management Interface | | ⬜ Not Started |
| TASK-009 | Production Server Setup | | ⬜ Not Started |
| TASK-010 | Production Environment Config | | ⬜ Not Started |
| TASK-011 | Seed Production User Accounts | | ⬜ Not Started |
| TASK-012 | Staff Training Materials | | ⬜ Not Started |
| TASK-013 | Offline / PWA Capability | | ⬜ Not Started |
| TASK-014 | DHIS2 Export Integration | | ⬜ Not Started |
| TASK-015 | SMS Appointment Reminders | | ⬜ Not Started |
| TASK-016 | Complete M&E Sub-Tabs | | ⬜ Not Started |
| TASK-017 | AI-Assisted Report Generation | | ⬜ Not Started |

---

## Dependency Map

```
TASK-001 (Auth)
  ├── TASK-004 (Session)
  ├── TASK-005 (Encounters)
  ├── TASK-006 (Referrals)
  └── TASK-008 (User Management)

TASK-007 (PostgreSQL)
  └── TASK-003 (Backups)

TASK-002 (HTTPS) ──┐
TASK-007 (DB)   ──┤─── TASK-009 (Server)
                   │         └── TASK-010 (Env Config)
                   │               └── TASK-011 (User Seeds)

TASK-005 + TASK-006 ──── TASK-016 (M&E Tabs)
```

---

## Questions for Client Before Starting

These decisions require client input before the team can proceed:

1. **Database hosting:** Should PostgreSQL be self-hosted on the government server, or use a managed cloud service?
2. **Server hosting:** Where will the production server be hosted? (Government data center, AWS, Azure, Nigerian cloud provider)
3. **Domain name:** What is the agreed URL for the platform? (e.g., `dikkocare.ksphca.gov.ng`)
4. **DHIS2 access:** Can the development team get access to Katsina State's DHIS2 staging environment for integration testing?
5. **SMS provider:** Is there an existing government SMS contract with a provider, or should the team procure one?
6. **User list:** Can KSPHCA provide the list of initial users (names, roles, facilities) for account seeding?
7. **Go-live date:** What is the target date for first facility to go live?

---

*DikkoCare Task List — Version 1.0 — April 2026*  
*Update this document as tasks are completed. The tracker table is the team's shared status board.*
