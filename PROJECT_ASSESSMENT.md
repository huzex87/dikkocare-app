# DikkoCare Platform — Project Assessment Report
## Strengths, Gaps & Recommendations

**Prepared for:** Katsina State Government / KSPHCA  
**Prepared by:** DikkoCare Development Team  
**Date:** April 2026  
**Status:** Pre-Deployment Review — Awaiting Client Clearance  
**Classification:** Confidential

---

## 1. Executive Summary

DikkoCare is a purpose-built digital health management platform designed to support Non-Communicable Disease (NCD) screening, patient management, and multi-level health service oversight across Katsina State's primary healthcare network. The platform has been approved and officially launched by the Katsina State Government.

This document provides an honest assessment of the platform's current state — what is working well, what is incomplete, what gaps exist before production deployment, and what we recommend as the path forward. The goal is to align with the client before committing to a final development and deployment timeline.

---

## 2. Current Platform Strengths

### 2.1 Domain Fidelity
The platform correctly models Katsina State's healthcare organizational hierarchy — Ministry of Health → KSPHCA → Zones (Funtua, Daura, Katsina) → LGAs → Facilities → CHEWs → Patients. This structure is reflected throughout the data model, API design, and role-based dashboards, ensuring the system maps accurately to how the state health system actually operates.

### 2.2 Comprehensive Patient Registration
The 7-step patient registration wizard captures the full set of data required for NCD screening:

- Patient identification (name, phone, NIN)
- Sociodemographic profiling (age, sex, education, occupation, residence)
- Anthropometric measurements and vital signs (weight, height, BMI, BP, pulse, FBS, HbA1c)
- Clinical and family history
- Lifestyle and behavioral risk factors
- Follow-up scheduling and insurance enrollment

This is clinically complete and aligned with Nigeria's NCD screening protocols.

### 2.3 Automated Clinical Risk Stratification
The system automatically computes BMI, Waist-to-Hip Ratio, Pulse Pressure, Mean Arterial Pressure, Blood Pressure Category (Normal / Elevated / HTN Stage 1 / HTN Stage 2), Glucose Category (Normal / Pre-diabetes / Diabetes), and a Composite Risk Level (Low / Moderate / High). This reduces clinical error and standardizes risk classification across all facilities.

### 2.4 Role-Based Dashboards
Six distinct, purpose-built dashboards serve different roles — each presenting only the data and functionality relevant to that user's responsibilities:

| Role | Dashboard |
|------|-----------|
| CHEW / Clinician | Facility-level patients, tasks, and recent encounters |
| LGA Supervisor | 10-tab oversight panel covering facilities, workforce, coverage, referrals, data quality, reports |
| M&E Officer | State-wide analytics, care cascade, trend charts, export |
| KSPHCA Administrator | Agency-level KPIs, zone distribution, condition breakdown |
| MOH Executive | High-level state summary for executive decision-making |

### 2.5 Care Cascade Visualization
The M&E dashboard includes a care cascade waterfall chart showing patient drop-off at each stage: Screened → BP Measured → Glucose Tested → Diagnosed → Linked to Care → Retained. This is a critical program monitoring tool for KSPHCA and development partners.

### 2.6 Geospatial Facility Mapping
Facilities are plotted on interactive Leaflet maps with GPS coordinates, enabling supervisors to visualize coverage gaps and plan supervision visits geographically.

### 2.7 Report Authoring and Tracking
LGA supervisors can author, submit, and track structured reports (Weekly, Monthly, Supervisory Visit, Incident) directly within the platform, replacing manual paper-based reporting.

### 2.8 Activity Audit Trail
Every user action — logins, patient registrations, encounter logging — is recorded with timestamps, user identity, role, and facility context. This provides an audit trail for data governance and accountability.

### 2.9 Data Quality Monitoring
The LGA dashboard includes a dedicated data quality tab with completeness scoring and automated validation flags for implausible values (e.g., diastolic BP greater than systolic BP, physiologically impossible BMI values). This supports clean data collection from day one.

### 2.10 Modern, Maintainable Technology Stack
The platform is built on widely-used, well-supported open-source technologies (React 19, Express.js, TypeScript, Tailwind CSS) with no expensive licensing requirements, making it cost-effective to maintain and extend.

---

## 3. Current Weaknesses

### 3.1 Authentication Is Not Production-Ready
**Severity: Critical**

The current login system accepts any password without validation. There is no real credential verification, no password hashing, and no secure session management. This is appropriate for a development demonstration but is legally and ethically unacceptable for a system handling real patient health data.

**Risk:** Unauthorized access to patient records, non-compliance with Nigeria's Data Protection Act (NDPA) and health data regulations.

### 3.2 No Session Persistence
**Severity: High**

User sessions are stored only in browser memory. Refreshing the page logs the user out and loses all unsaved work. In a clinical environment — where power interruptions, accidental page refreshes, and device restarts are common — this creates significant workflow disruption.

### 3.3 Database Is Not Backed Up
**Severity: High**

The system uses an embedded SQLite database file stored on the server. There is currently no automated backup strategy. A hardware failure, accidental deletion, or file corruption would result in permanent loss of all patient records.

### 3.4 No HTTPS Encryption
**Severity: High**

Data transmitted between user devices and the server is currently unencrypted. This means patient health data (BP readings, glucose levels, NIN numbers) travels over the network in plain text. HTTPS is a baseline security requirement for any health information system.

### 3.5 Database Not Suitable for Multi-Facility Concurrent Use
**Severity: Medium–High**

SQLite is designed for single-user or low-concurrency applications. When multiple CHEWs at different facilities write records simultaneously, SQLite's file-level locking can cause write failures and data corruption under load. Katsina State's network involves 18+ facilities — this will be a production issue.

---

## 4. Gaps — Features Not Yet Implemented

The following features are present in the navigation but are not yet functional. They exist as placeholder screens only.

### 4.1 Encounters Page
**Priority: Critical**

The Encounters page is the primary daily workflow for CHEWs conducting follow-up visits. It should allow health workers to log clinical measurements (BP, glucose, HbA1c, weight) for existing patients during routine follow-up appointments. Without this, the system cannot track patient progress after initial screening — which is the core purpose of an NCD management platform.

**Current state:** Placeholder screen with a non-functional "Log Encounter" button.

### 4.2 Referrals Page
**Priority: High**

The Referrals page should enable CHEWs to initiate formal referrals from PHCs to General Hospitals, and for supervisors to track referral status and outcomes. Referral management is a key indicator tracked by KSPHCA and development partners.

**Current state:** Placeholder screen with a non-functional "Initiate Referral" button.

### 4.3 M&E Sub-Tabs (Partial)
**Priority: Medium**

The M&E dashboard has tabs for Coverage, Cohorts, Referrals, Data Quality, Facilities, and Reports that are currently empty. Only the Overview and Care Cascade tabs are functional.

### 4.4 No Offline Capability
**Priority: High for rural LGAs**

Many PHCs in rural Katsina operate with intermittent or no internet connectivity. The current platform requires a constant internet connection. Health workers in these facilities will be unable to use the system when connectivity is unavailable, which could lead to reversion to paper forms and data gaps.

**Required:** Progressive Web App (PWA) capability with local data storage and background synchronization when connectivity is restored.

### 4.5 No Password Reset or User Management Interface
**Priority: Medium**

There is no administrative interface for creating user accounts, resetting passwords, deactivating users, or assigning facilities. Once deployed, adding a new CHEW or changing a supervisor will require direct database manipulation.

### 4.6 No SMS / Notification System
**Priority: Medium**

The platform has no mechanism to send appointment reminders to patients or alert supervisors of critical data quality issues. Given that many patients in the target population use basic mobile phones, SMS reminders for follow-up visits would significantly improve retention rates.

### 4.7 No DHIS2 / NHMIS Integration
**Priority: Medium — Required for national reporting**

Nigeria's national health data infrastructure runs on DHIS2 (District Health Information System). Katsina State is required to report NCD indicators to the national system. Without a data export or API bridge to DHIS2, data will need to be manually re-entered, defeating the purpose of digitization.

---

## 5. Recommendations

### 5.1 Immediate Actions (Before Any Real Patient Data)

These must be completed before the platform handles any real patient records:

| # | Action | Rationale |
|---|--------|-----------|
| 1 | Implement real authentication (bcrypt + JWT) | Legal and ethical requirement for patient data |
| 2 | Enable HTTPS with SSL certificate | Protects data in transit; baseline security standard |
| 3 | Set up automated database backups | Protects against data loss |
| 4 | Fix session persistence | Prevents workflow disruption for field staff |

**Estimated effort:** 1–2 weeks

### 5.2 Short-Term Completion (Core Feature Gaps)

These are required for the system to deliver its core value proposition:

| # | Action | Rationale |
|---|--------|-----------|
| 5 | Complete Encounters page | Primary daily workflow for CHEWs |
| 6 | Complete Referrals page | Required for PHC→GH care coordination |
| 7 | Migrate database to PostgreSQL | Required for multi-facility concurrent use |
| 8 | Build user management interface | Required for ongoing administration |

**Estimated effort:** 3–4 weeks

### 5.3 Medium-Term Enhancements (Full Deployment Readiness)

| # | Action | Rationale |
|---|--------|-----------|
| 9 | Offline PWA capability | Required for rural LGAs with poor connectivity |
| 10 | DHIS2 data export | Required for national reporting compliance |
| 11 | SMS appointment reminders | Improves patient retention and follow-up compliance |
| 12 | Complete M&E sub-tabs | Needed for full M&E officer functionality |
| 13 | AI-assisted reporting (Gemini) | Reduces supervisor reporting burden; SDK already integrated |

**Estimated effort:** 4–6 weeks

---

## 6. Proposed Completion Timeline

| Phase | Duration | Deliverables |
|-------|----------|--------------|
| **Phase 1 — Harden** | Weeks 1–2 | Real auth, HTTPS, database backups, session persistence |
| **Phase 2 — Complete** | Weeks 3–5 | Encounters page, Referrals page, PostgreSQL migration, user management |
| **Phase 3 — Deploy** | Week 6 | Production server setup, domain configuration, staff onboarding |
| **Phase 4 — Enhance** | Weeks 7–12 | Offline PWA, DHIS2 integration, SMS reminders, M&E tabs, AI reporting |

---

## 7. Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Data breach from weak authentication | High (if unaddressed) | Critical | Implement auth before any live data |
| Data loss from unbackedup database | Medium | Critical | Automated cloud backups from day one |
| Poor adoption due to connectivity issues | High in rural LGAs | High | PWA offline capability in Phase 4 |
| Double data entry if DHIS2 not integrated | Certain (if unaddressed) | Medium | DHIS2 bridge in Phase 4 |
| Staff resistance to digital workflow | Medium | Medium | Training sessions at facility launch |
| Scope creep delaying core completion | Medium | Medium | Client sign-off on this document before proceeding |

---

## 8. Client Sign-Off Request

We are requesting client review and sign-off on this assessment before proceeding to the next development phase. Specifically, we ask the client to confirm:

- [ ] The strengths documented in Section 2 accurately reflect the agreed scope of the platform
- [ ] The weaknesses in Section 3 are understood and the team is authorized to address them
- [ ] The feature gaps in Section 4 are agreed upon as outstanding work items
- [ ] The completion timeline in Section 6 is acceptable
- [ ] Phase 1 (hardening) is authorized to begin immediately

---

**Prepared by:** DikkoCare Development Team  
**Date:** April 2026  

---

*This document is confidential and intended solely for the use of Katsina State Government and authorized DikkoCare stakeholders.*
