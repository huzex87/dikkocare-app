# DikkoCare: Digital Health Management Platform
## Technical Whitepaper

**Version:** 1.0  
**Date:** April 2026  
**Domain:** Public Health — Non-Communicable Disease Management  
**Geography:** Katsina State, Nigeria

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem Statement](#2-problem-statement)
3. [Solution Overview](#3-solution-overview)
4. [System Architecture](#4-system-architecture)
5. [Feature Set](#5-feature-set)
6. [Data Model & Schema](#6-data-model--schema)
7. [API Reference](#7-api-reference)
8. [Authentication & Authorization](#8-authentication--authorization)
9. [Technology Stack](#9-technology-stack)
10. [Clinical Logic & Risk Stratification](#10-clinical-logic--risk-stratification)
11. [Deployment & Operations](#11-deployment--operations)
12. [Limitations & Roadmap](#12-limitations--roadmap)
13. [Conclusion](#13-conclusion)

---

## 1. Executive Summary

DikkoCare is a comprehensive digital health management platform engineered to modernize Non-Communicable Disease (NCD) screening, patient management, and health service delivery across a hierarchical healthcare system. Built for Katsina State's primary healthcare network, the platform serves a chain of stakeholders — from Community Health Extension Workers (CHEWs) at the facility level to Ministry of Health executives at the state level — each with purpose-built dashboards, analytics, and reporting capabilities.

The platform addresses a critical gap in Nigeria's primary healthcare infrastructure: the absence of a unified, digital system capable of capturing patient screening data, computing risk stratification, coordinating referrals, tracking follow-up compliance, and generating evidence-grade analytics for program managers and policymakers — all within a single, role-aware application.

Key capabilities include:

- **Structured Patient Screening**: A 7-step registration wizard capturing demographics, vitals, clinical history, lifestyle factors, and insurance enrollment
- **Automated Risk Stratification**: Client-side computation of BMI, blood pressure category, glucose category, and composite NCD risk level
- **Multi-Level Dashboards**: Six distinct dashboard views tailored to facility staff, LGA supervisors, M&E officers, KSPHCA administrators, and MOH executives
- **Geospatial Facility Management**: Interactive Leaflet maps showing facility locations across zones and LGAs
- **Data Quality Monitoring**: Automated validation flags for implausible values and completeness tracking
- **Audit Trails**: Timestamped activity logging for every user action and system event

---

## 2. Problem Statement

Non-communicable diseases — particularly hypertension and diabetes — represent a growing burden on Nigeria's public health system. Katsina State's primary healthcare network, coordinated through the Katsina State Primary Healthcare Coordination Agency (KSPHCA), operates across three zones, multiple Local Government Areas (LGAs), and dozens of facility types ranging from Primary Health Centers (PHCs) to General Hospitals.

Before DikkoCare, this network faced:

- **Fragmented Data Collection**: Patient screening records maintained on paper forms, leading to data loss, transcription errors, and inability to aggregate across facilities
- **Delayed Reporting**: Weekly and monthly reports compiled manually by LGA supervisors, with significant delays before reaching state-level decision-makers
- **No Care Cascade Visibility**: No mechanism to track patient progression from screening → diagnosis → linkage to care → retention
- **Risk Stratification Inconsistency**: Clinical staff applying BP and glucose categorization manually, leading to inconsistent risk classification
- **Poor Follow-up Tracking**: Defaulter identification required manual cross-referencing of appointment records
- **Data Quality Blind Spots**: No automated detection of implausible values (e.g., diastolic BP higher than systolic, BMI outside physiological ranges)

---

## 3. Solution Overview

DikkoCare addresses these challenges through a full-stack web application with a React frontend, Express.js backend, and embedded SQLite database. The system implements a role-based access control (RBAC) architecture where each user role sees only the data and functionality relevant to their responsibilities.

### Organizational Hierarchy Supported

```
Ministry of Health (MOH)
  └── Katsina State PHC Agency (KSPHCA)
        └── Zones (Funtua, Daura, Katsina)
              └── Local Government Areas (LGAs)
                    └── Facilities (PHC, GH, MCH, MCHC, IWC)
                          └── Community Health Extension Workers (CHEWs)
                                └── Patients
```

### User Roles

| Role | Scope | Primary Use |
|------|-------|-------------|
| CHEW / Clinician | Single facility | Patient registration, encounter logging |
| LGA Supervisor | All facilities in an LGA | Facility oversight, report authoring |
| M&E Officer | State-wide analytics | Program monitoring, data quality |
| KSPHCA Administrator | PHC/MCH network | Agency-level coordination |
| MOH Executive | Full state view | Policy and executive reporting |

---

## 4. System Architecture

### 4.1 Architectural Overview

DikkoCare follows a **monolithic full-stack architecture** optimized for deployment simplicity in low-resource environments. The Express.js server handles both API requests and static file serving, while the React frontend is compiled to a production bundle during deployment.

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Browser                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              React 19 SPA (Vite-built)               │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │   │
│  │  │  Dashboards  │  │  Patients &  │  │  Reports  │  │   │
│  │  │  (6 views)   │  │  Encounters  │  │  Module   │  │   │
│  │  └──────────────┘  └──────────────┘  └───────────┘  │   │
│  │         Tailwind CSS + Radix UI + Recharts + Leaflet  │   │
│  └────────────────────────────┬─────────────────────────┘   │
└───────────────────────────────│─────────────────────────────┘
                                │ HTTP / REST
┌───────────────────────────────▼─────────────────────────────┐
│                    Express.js Server (Node)                   │
│  ┌────────────────┐  ┌──────────────┐  ┌─────────────────┐  │
│  │  REST API      │  │  CORS +      │  │  Static File    │  │
│  │  /api/*        │  │  Body Parser │  │  Serving /dist  │  │
│  └────────────────┘  └──────────────┘  └─────────────────┘  │
│                          │                                    │
│  ┌───────────────────────▼──────────────────────────────┐   │
│  │              better-sqlite3 Database Layer            │   │
│  │                   dikkocare.db                        │   │
│  └───────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Frontend Architecture

- **Framework**: React 19 with TypeScript
- **Routing**: React Router DOM 7 for client-side page navigation
- **State Management**: React hooks (useState, useEffect, useMemo) — no external state library
- **Styling**: Tailwind CSS 4 with responsive utility classes
- **Component Library**: Radix UI (Dialog, Select, Tabs, Slot) for accessible primitives
- **Charts**: Recharts for bar, line, pie, area, and stacked bar visualizations
- **Maps**: React-Leaflet wrapping Leaflet.js for geospatial facility mapping
- **Animations**: Framer Motion (via `motion` package) for page transitions and micro-interactions
- **Icons**: Lucide React icon set
- **API Communication**: Native Fetch API

### 4.3 Backend Architecture

- **Framework**: Express.js 4 on Node.js
- **Middleware**: CORS, JSON body parser
- **Database**: better-sqlite3 (synchronous SQLite driver)
- **Development Server**: Vite dev server embedded into Express for hot module reloading (HMR)
- **Production**: Static file serving from `/dist` with SPA fallback route
- **Port**: 3000 on `0.0.0.0`

### 4.4 Data Layer

- **Database**: SQLite via better-sqlite3
- **Query Pattern**: Direct parameterized SQL queries (no ORM)
- **Initialization**: Auto-creates schema and seeds reference data on first run
- **Seed Data**: 3 zones, 6 LGAs, 18 facilities, 100 mock patients, 100 encounters, sample reports and activity logs

---

## 5. Feature Set

### 5.1 Authentication & Role Selection

The login flow is a two-step process:

1. **Role Selection**: User selects their role. For CHEW/Clinician, they additionally select their facility from a database-driven dropdown. For LGA Supervisor, they select their LGA.
2. **Credential Entry**: Password entry screen (demo mode accepts any password).

Upon login, a `UserContext` object is created in React state containing the user's role, facility ID, LGA ID, zone ID, name, and email. CHEW logins are recorded in the `activity_logs` table.

### 5.2 Facility Dashboard (CHEW / Clinician)

The entry-level dashboard for facility-based healthcare workers displays:

- **KPI Cards**: Total patients screened, high-risk alerts, pending follow-ups, referrals initiated
- **CHW Task List**: Pending follow-up tasks with patient names and due dates
- **Recent Encounters**: Table of latest patient encounters with BP readings, glucose values, and risk classification badges (color-coded: green/yellow/red)

### 5.3 LGA Dashboard (LGA Supervisor)

A comprehensive 10-tab interface for Local Government Authority supervision:

| Tab | Content |
|-----|---------|
| **Overview** | KPI strip, facility comparison bar chart, recent activity feed |
| **Facilities** | Interactive Leaflet map + facility status table with sync health |
| **Workforce** | CHEW deployment by facility, staffing metrics |
| **Coverage** | Screening coverage pie chart + velocity trend area chart |
| **Follow-up** | Defaulters list with due dates, compliance KPIs |
| **Referrals** | Weekly referral outcomes stacked bar chart |
| **Data Quality** | Completeness score gauge, validation flags panel |
| **Implementation** | Phase rollout checklist with progress indicators |
| **Reports** | Report authoring form + submitted reports table with statuses |
| **Alerts** | Critical alerts for disease clusters and stock-outs |

### 5.4 State Dashboard (MOH Executive)

A high-level executive view with:

- **KPI Strip**: Total screened, high-risk detected, linkage to care rate, KATSCHMA enrollment rate
- **Zone Comparison**: Bar chart of screening volume across Funtua, Daura, and Katsina zones
- **Program Trends**: Dual-axis line chart showing screening volume and linkage rate over time

### 5.5 Zone Dashboard (M&E Context)

Zone-level metrics including screening totals, high-risk counts, active facilities, and follow-up compliance, with breakdown by constituent LGAs.

### 5.6 M&E Officer Dashboard

A six-tab analytics workbench for Monitoring & Evaluation:

- **Overview**: Six-column KPI strip, dual-line trend chart, alert engine panel
- **Care Cascade**: Waterfall bar chart visualizing patient drop-off at each clinical stage (Screened → BP Measured → Glucose Tested → Diagnosed → Linked → Retained)
- **Export**: CSV download of aggregated metrics
- **Global Filters**: Date range, zone, and facility type selectors

### 5.7 KSPHCA Dashboard

A Power BI–style executive dashboard for the state PHC agency:

- Total patient counts with high/moderate/low risk breakdown
- Age distribution donut chart
- Top conditions horizontal bar chart (Hypertension, Type 2 Diabetes, Malaria, Malnutrition, Pneumonia)
- Abstract geospatial zone visualization with patient markers
- Stacked bar chart: patient distribution by zone and care stage

### 5.8 Patient Registration Wizard

A 7-step accordion form for structured patient data capture:

| Step | Fields |
|------|--------|
| 1. Patient Identification | First name, last name, phone, NIN |
| 2. Sociodemographic | Age, sex, marital status, education level, residence type, occupation |
| 3. Anthropometric & Vitals | Weight (kg), height (cm), waist/hip (→ WHR), systolic/diastolic BP, pulse, FBS, RBS, HbA1c |
| 4. Clinical History | Known hypertension/diabetes/stroke/heart disease, family history, medication adherence |
| 5. Lifestyle & Behavior | Smoking status, alcohol use, physical activity level, salt intake, fruit/vegetable intake |
| 6. Follow-up & Insurance | Follow-up scheduling, referral configuration, insurance scheme enrollment |
| 7. Classification & Review | Auto-calculated risk display: BP category, glucose category, composite risk level |

### 5.9 Reports Module

Accessible to LGA Supervisors, the reports module supports:

- **Authoring**: Title, report type (Weekly/Monthly/Supervisory Visit/Incident), free-text content
- **Submission**: Single-click submission with automatic timestamping
- **Tracking**: Table showing all submitted reports with status (Submitted / Reviewed / Feedback Issued)

### 5.10 Activity Audit Log

Every significant user action generates a timestamped log entry capturing the user name, role, facility, LGA, and action description. The LGA Dashboard displays the 50 most recent log entries for operational awareness.

---

## 6. Data Model & Schema

### 6.1 Entity Relationship Overview

```
zones
  └── lgas (zone_id → zones.id)
        └── facilities (lga_id → lgas.id, zone_id → zones.id)
              ├── users (facility_id → facilities.id)
              ├── patients (facility_id → facilities.id, lga_id → lgas.id)
              │     └── encounters (patient_id → patients.id, facility_id → facilities.id)
              └── activity_logs
reports (lga_id → lgas.id)
```

### 6.2 Table Definitions

#### `zones`
```sql
CREATE TABLE zones (
  id   INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);
```
Seed data: Funtua, Daura, Katsina

#### `lgas`
```sql
CREATE TABLE lgas (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  name    TEXT NOT NULL,
  zone_id INTEGER REFERENCES zones(id)
);
```
Seed data: 6 LGAs distributed across 3 zones (e.g., Funtua, Dandume in Funtua Zone; Malumfashi, Kafur in Daura Zone)

#### `facilities`
```sql
CREATE TABLE facilities (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  facility_type TEXT NOT NULL,   -- PHC | GH | MCH | MCHC | IWC
  lga_id        INTEGER REFERENCES lgas(id),
  zone_id       INTEGER REFERENCES zones(id),
  latitude      REAL,
  longitude     REAL,
  is_active     BOOLEAN DEFAULT 1
);
```
Seed data: 18 facilities with GPS coordinates for Leaflet map rendering

#### `users`
```sql
CREATE TABLE users (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  role        TEXT NOT NULL,
  facility_id INTEGER REFERENCES facilities(id),
  lga_id      INTEGER,
  zone_id     INTEGER
);
```

#### `patients`
```sql
CREATE TABLE patients (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  age         INTEGER,
  sex         TEXT,
  phone       TEXT,
  lga_id      INTEGER REFERENCES lgas(id),
  facility_id INTEGER REFERENCES facilities(id)
);
```
Seed data: 100 mock patients with random facility/LGA assignments

#### `encounters`
```sql
CREATE TABLE encounters (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id    INTEGER REFERENCES patients(id),
  facility_id   INTEGER REFERENCES facilities(id),
  bp_systolic   INTEGER,
  bp_diastolic  INTEGER,
  glucose       REAL,
  hba1c         REAL,
  risk_level    TEXT,   -- normal | pre-disease | high-risk
  date          TEXT
);
```
Seed data: 100 encounters linked to seeded patients with randomized BP and glucose values

#### `activity_logs`
```sql
CREATE TABLE activity_logs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_name   TEXT NOT NULL,
  role        TEXT NOT NULL,
  facility_id INTEGER,
  lga_id      INTEGER,
  action      TEXT NOT NULL,
  timestamp   TEXT NOT NULL
);
```

#### `reports`
```sql
CREATE TABLE reports (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  author_name TEXT NOT NULL,
  lga_id      INTEGER,
  title       TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'Monthly Report',
  content     TEXT NOT NULL,
  status      TEXT NOT NULL DEFAULT 'Submitted',
  timestamp   TEXT NOT NULL
);
```
Report types: Weekly Report, Monthly Report, Supervisory Visit Report, Incident Report  
Statuses: Submitted, Reviewed, Feedback Issued

---

## 7. API Reference

All endpoints are served under `/api/` relative to the application host.

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Returns `{ status: "ok" }` |

### Geographic Data

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/zones` | All zones |
| GET | `/api/lgas` | All LGAs with zone names |
| GET | `/api/facilities` | All facilities with LGA and zone names joined |

### Metrics

**`GET /api/metrics`**

Returns aggregated statistics filtered by the authenticated user's role and scope.

Query parameters:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `role` | string | Yes | CHEW, LGA_SUPERVISOR, M&E, KSPHCA, MOH |
| `facility_id` | integer | Conditional | Required for CHEW role |
| `lga_id` | integer | Conditional | Required for LGA_SUPERVISOR role |
| `zone_id` | integer | Optional | Zone-level filtering |

Response:
```json
{
  "totalPatients": 847,
  "totalEncounters": 1204,
  "highRiskPatients": 134,
  "zoneBreakdown": [
    { "name": "Funtua", "patient_count": 312 },
    { "name": "Daura", "patient_count": 278 },
    { "name": "Katsina", "patient_count": 257 }
  ],
  "facilityName": "Funtua PHC"
}
```

RBAC filtering applied server-side:
- **CHEW**: `WHERE facility_id = ?`
- **LGA_SUPERVISOR**: `WHERE lga_id = ?`
- **KSPHCA**: `WHERE facility_type IN ('PHC', 'MCH', 'MCHC', 'IWC')`
- **M&E / MOH**: No additional filter (full state view)

### Encounters

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/encounters?facility_id=<id>` | Last 10 encounters for a facility, joined with patient names |

### Activity Logs

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/activity-logs?lga_id=<id>` | — | Last 50 logs for LGA with facility names |
| POST | `/api/activity-logs` | `{ user_name, role, facility_id, lga_id, action }` | Insert new log entry |

### Reports

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/reports?lga_id=<id>` | — | All reports for LGA, newest first |
| POST | `/api/reports` | `{ author_name, lga_id, title, type, content, status? }` | Submit new report |

---

## 8. Authentication & Authorization

### 8.1 Authentication Flow

DikkoCare currently implements **demo authentication**: any password is accepted. The login process establishes an in-memory session context with the following structure:

```typescript
interface UserContext {
  role: 'CHEW' | 'Clinician' | 'LGA_SUPERVISOR' | 'M&E' | 'KSPHCA' | 'MOH';
  facility_id?: number;
  lga_id?: number;
  zone_id?: number;
  email: string;
  name: string;
}
```

This context is held in React component state and is lost on page refresh (no session persistence).

### 8.2 Role-Based Access Control

Authorization is enforced at two layers:

**Frontend Layer**: Component rendering is conditionally gated by role. Each role maps to a distinct dashboard component:

```
CHEW / Clinician     → FacilityDashboard + Patients, Encounters, Referrals pages
LGA_SUPERVISOR       → LGADashboard
M&E                  → MEDashboard
KSPHCA               → KSPHCADashboard
MOH                  → StateDashboard
```

**Backend Layer**: The `/api/metrics` endpoint applies SQL `WHERE` clauses based on the `role` query parameter:

| Role | SQL Filter Applied |
|------|--------------------|
| CHEW / Clinician | `WHERE f.id = :facility_id` |
| LGA_SUPERVISOR | `WHERE f.lga_id = :lga_id` |
| KSPHCA | `WHERE f.facility_type IN ('PHC','MCH','MCHC','IWC')` |
| M&E / MOH | No additional filter |

All SQL queries use parameterized statements (`?` placeholders) via better-sqlite3, preventing SQL injection.

### 8.3 Production Security Requirements

For production deployment the following must be implemented:

- Password hashing (bcrypt or Argon2)
- JWT or server-side session tokens
- HTTPS enforcement
- Token-based API authorization (replace role query parameters with verified JWT claims)
- Session expiry and refresh token rotation

---

## 9. Technology Stack

### Frontend Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | 19.0.0 | UI framework |
| react-dom | 19.0.0 | DOM rendering |
| react-router-dom | 7.14.0 | Client-side routing |
| tailwindcss | 4.1.14 | Utility-first CSS framework |
| @tailwindcss/vite | 4.1.14 | Tailwind Vite plugin |
| recharts | 3.8.1 | Composable React chart library |
| leaflet | 1.9.4 | Open-source mapping library |
| react-leaflet | 5.0.0 | React bindings for Leaflet |
| motion | 12.23.24 | Animation library (Framer Motion fork) |
| lucide-react | 0.546.0 | SVG icon set |
| @radix-ui/react-dialog | 1.1.15 | Accessible dialog primitives |
| @radix-ui/react-select | 2.2.6 | Accessible select primitives |
| @radix-ui/react-tabs | 1.1.13 | Accessible tab primitives |
| @radix-ui/react-slot | 1.2.4 | Slot composition utility |
| clsx | 2.1.1 | Conditional class name utility |
| tailwind-merge | 3.5.0 | Merge conflicting Tailwind classes |
| @google/genai | 1.29.0 | Google Gemini API SDK (future AI features) |

### Backend Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| express | 4.21.2 | HTTP server framework |
| better-sqlite3 | 12.8.0 | Synchronous SQLite driver |
| cors | 2.8.6 | Cross-Origin Resource Sharing middleware |
| dotenv | 17.2.3 | Environment variable loader |

### Development Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| typescript | ~5.8.2 | Static type checking |
| vite | 6.2.0 | Build tool and dev server |
| @vitejs/plugin-react | 5.0.4 | React fast refresh plugin for Vite |
| tsx | 4.21.0 | TypeScript executor for Node.js |
| autoprefixer | 10.4.21 | CSS vendor prefix automation |

---

## 10. Clinical Logic & Risk Stratification

All clinical calculations are performed client-side using React's `useMemo` hook in the patient registration wizard.

### 10.1 Anthropometric Calculations

**Body Mass Index (BMI)**
```
BMI = weight_kg / (height_m)²
```

**Waist-to-Hip Ratio (WHR)**
```
WHR = waist_cm / hip_cm
```

**Pulse Pressure (PP)**
```
PP = systolic_bp - diastolic_bp
```

**Mean Arterial Pressure (MAP)**
```
MAP = diastolic_bp + (PP / 3)
```

### 10.2 Blood Pressure Classification

| Category | Systolic | Diastolic |
|----------|----------|-----------|
| Normal | < 120 | < 80 |
| Elevated | 120–129 | < 80 |
| Hypertension Stage 1 | 130–139 | 80–89 |
| Hypertension Stage 2 | ≥ 140 | ≥ 90 |

### 10.3 Glucose Classification

| Category | Fasting Blood Sugar (FBS) |
|----------|--------------------------|
| Normal | < 100 mg/dL |
| Pre-diabetes | 100–125 mg/dL |
| Diabetes | ≥ 126 mg/dL |

### 10.4 Composite Risk Stratification

| Risk Level | Criteria |
|------------|----------|
| **Low** | Normal BP and Normal glucose |
| **Moderate** | Elevated BP or Pre-diabetes (not both) |
| **High** | HTN Stage 2, or Diabetes, or both HTN Stage 1 + Pre-diabetes |

### 10.5 Data Validation Flags

The data quality module flags implausible values including:

- Diastolic BP ≥ Systolic BP
- BMI outside range 10–80 kg/m²
- FBS outside physiological range
- Missing mandatory fields on completed encounters

---

## 11. Deployment & Operations

### 11.1 Environment Variables

```bash
GEMINI_API_KEY=<your_gemini_api_key>   # Google Gemini API (future AI features)
APP_URL=<deployed_application_url>      # Canonical URL for self-referential links
```

Copy `.env.example` to `.env.local` and populate before running.

### 11.2 NPM Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `dev` | `tsx server.ts` | Start development server (Express + Vite HMR) on port 3000 |
| `build` | `vite build` | Compile React app to `/dist` |
| `preview` | `vite preview` | Preview production build locally |
| `clean` | `rm -rf dist` | Remove build output |
| `lint` | `tsc --noEmit` | TypeScript type checking |

### 11.3 First-Run Database Initialization

On first run, `src/db/init.ts` is executed by `server.ts`. If `dikkocare.db` does not exist:

1. SQLite database file is created
2. All tables are created with the schema defined above
3. Seed data is inserted: 3 zones, 6 LGAs, 18 facilities with GPS coordinates, 100 mock patients, 100 encounters, 3 activity log entries, 2 sample reports

If the database already exists, the existing data is used and no migration logic runs.

### 11.4 Production Deployment Steps

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with real values

# 3. Build frontend
npm run build

# 4. Start server (serves /dist statically)
NODE_ENV=production npm start
```

### 11.5 Excluded from Version Control

The following are excluded via `.gitignore`:

- `node_modules/` — npm dependencies
- `dist/`, `build/`, `coverage/` — build artifacts
- `.env*` (except `.env.example`) — secrets and environment config
- `*.db` — SQLite database files (contain patient data)
- `debug.html` — development debug output
- `*.log` — log files

---

## 12. Limitations & Roadmap

### 12.1 Current Limitations

| Area | Current State | Impact |
|------|--------------|--------|
| **Authentication** | Demo mode — any password accepted | Not suitable for production |
| **Session Persistence** | Lost on page refresh | Users must re-login after refresh |
| **Database Concurrency** | SQLite (synchronous) | Not suitable for multi-user concurrent writes at scale |
| **Offline Capability** | None — requires connectivity | Limits use in low-bandwidth environments |
| **Encounters Page** | Stub — not implemented | Cannot log follow-up encounter details |
| **Referrals Page** | Stub — not implemented | Cannot track PHC→GH referral status |
| **Report Editing** | Submit-only — no edit/versioning | Errors require new submission |
| **Real-time Updates** | None — no WebSocket | Dashboard data requires manual refresh |
| **AI Integration** | Gemini SDK included but unused | No AI-assisted features yet |

### 12.2 Roadmap

**Phase 1 — Production Hardening**
- Implement JWT-based authentication with bcrypt password hashing
- Add session refresh tokens and secure cookie storage
- Migrate database to PostgreSQL for multi-user concurrency
- Add HTTPS enforcement and rate limiting

**Phase 2 — Feature Completion**
- Complete Encounters page for follow-up visit logging (BP, glucose, HbA1c)
- Complete Referrals page with PHC→GH referral tracking and outcome recording
- Add report editing, versioning, and approval workflow
- Implement real-time dashboard updates via WebSocket

**Phase 3 — Mobile & Offline**
- Progressive Web App (PWA) with service worker for offline form capture
- Background sync when connectivity is restored
- Mobile-optimized UI for field CHEWs using smartphones

**Phase 4 — AI Integration**
- Gemini API integration for clinical decision support (risk alerts, treatment reminders)
- Natural language report generation from structured data
- Predictive analytics for defaulter identification

**Phase 5 — Interoperability**
- FHIR R4 API layer for integration with national health information systems (DHIS2, NHMIS)
- HL7 messaging for laboratory result ingestion
- OpenHIE-compliant patient identity management

---

## 13. Conclusion

DikkoCare represents a purpose-built approach to digital health management for Nigeria's primary healthcare tier. By combining a structured patient registration workflow, automated clinical risk stratification, role-layered analytics dashboards, and geospatial facility management in a single deployable application, it addresses the core operational needs of health workers from the facility floor to the state executive office.

The platform's architecture — a React SPA backed by Express.js and SQLite — prioritizes deployment simplicity and ease of operation in resource-constrained environments, while the modular component design and API-first backend provide a clear path to scaling toward a production-grade, multi-user system.

With the Google Gemini SDK already integrated as a dependency, DikkoCare is positioned to incorporate AI-assisted clinical decision support, predictive analytics, and automated reporting as the platform matures. The path from the current demonstration-grade system to a production-ready national health information asset requires attention to authentication security, database scalability, and offline capability — all achievable within the existing architectural framework.

---

*DikkoCare Whitepaper — Version 1.0 — April 2026*  
*Built with React 19, Express.js, SQLite, and Tailwind CSS*
