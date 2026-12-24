# PatientOS — Project Structure

## 1. Overview

PatientOS uses a separated frontend and backend architecture.

```text
patientos/
├── .agents/       # AI agent instructions and configuration
├── backend/       # API, business logic, database and AI processing
├── docs/          # Product, architecture, frontend, backend and structure docs
├── frontend/      # Web application and user interface
├── .python-version
├── AGENTS.md      # Repository-level rules for AI coding agents
├── index.html
└── README.md
```

> The tree above reflects the repository's verified top-level entries. Nested paths must be documented from the actual source code.

## 2. Root Directory

| Path | Responsibility |
|---|---|
| `.agents/` | Agent-specific instructions and configuration. |
| `backend/` | Backend application, APIs, database operations and processing logic. |
| `docs/` | Project documentation (`prd.md`, `tech.md`, `frontend.md`, `backend.md`, `structure.md`). |
| `frontend/` | Frontend application, UI, routing and client-side logic. |
| `.python-version` | Python version configuration. |
| `AGENTS.md` | Mandatory agent maintenance rules (including keeping `docs/` updated). |
| `index.html` | Legacy/standalone HTML prototype file; verify its role against Next.js in `frontend/`. |
| `README.md` | Project overview and setup documentation. |

## 3. Frontend (`frontend/`)

**Responsibility:** User interface, navigation, client-side state, API communication and presentation of patient information.

Document the actual source tree using these logical boundaries and scopes (avoiding un-scoped global uploaders, record views, or AI chats):

| Module | Scope | Responsibility |
|---|---|---|
| Authentication | Account / Global | Sign-in, sign-up and session-related UI. |
| Dashboard | Account / Global | Role-aware overview and application entry experience. |
| Patients | Account (Doctor) | Patient directory, search, creation and selection (`/patients`). |
| Consultations | Patient-Scoped (`patient_id`) | Recording, transcription and consultation review UI for a specific patient. |
| Medical Reports | Patient-Scoped (`patient_id`) | Document upload (bound to target `patient_id`), processing status and extracted data. |
| Patient History | Patient-Scoped (`patient_id`) | Longitudinal medical history, approved consultations and uploaded reports for one patient. |
| Analytics | Patient-Scoped (`patient_id`) | Health metrics, charts and trends for one patient. |
| AI Assistant | User + Patient-Scoped (`patient_id`) | Authenticated, patient-specific Q&A chat (self-records for patients; selected patient for doctors). |
| Preferences | Account / Global | User settings and personalization. |
| Notifications | Account / Global | User notification interface and status. |

These are logical feature boundaries, not verified directory or component names.

## 4. Backend (`backend/`)

**Responsibility:** API endpoints, authentication and authorization, business logic, persistence, AI workflows and document processing.

Document the actual source tree using these logical boundaries:

| Module | Responsibility |
|---|---|
| API / Routes | HTTP endpoints and request handling. |
| Schemas | Request validation and response models. |
| Models | Database entities and relationships. |
| Services | Application and business logic. |
| Database | Connection, sessions and persistence configuration. |
| AI Processing | LLM workflows and structured extraction. |
| Document Processing | OCR, multimodal extraction and validation. |
| Consultation Processing | Transcription and structured consultation generation. |
| Analytics | Deterministic metric calculations and trend analysis. |
| Integrations | External APIs and service clients. |
| Utilities | Shared helpers and common functionality. |

These are logical responsibilities, not verified Python package names.

## 5. Cross-Module Data Flow

### Consultation (Patient-Scoped)

```text
Frontend (Authenticated Doctor + Target patient_id)
   ↓
Backend API (Auth + Patient-Level Authorization)
   ↓
Temporary Audio Staging → Transcription → Delete Audio
   ↓
LLM Extraction (Clinical + Patient-Friendly Summary)
   ↓
Schema Validation
   ↓
Doctor Review
   ↓
Approval
   ↓
Database (Linked to patient_id)
```

### Medical Report (Patient-Scoped)

```text
Frontend Upload (Doctor or Self-Patient + Target patient_id)
   ↓
Backend (Auth + Patient-Level Authorization)
   ↓
Persistent Document Storage (ImageKit)
   ↓
OCR / Vision Extraction (Structured JSON + Patient-Friendly Summary)
   ↓
Structured Data Validation
   ↓
Metric Normalization
   ↓
Auto-Save to Database (Linked to patient_id)
   ↓
Patient History & Analytics (With Optional Doctor Post-Save Correction)
```

### AI Assistant (User- & Patient-Scoped)

```text
User Question (Authenticated User + Target patient_id)
   ↓
Backend API (Auth + Patient-Level Authorization)
   ↓
Patient Context Retrieval (Strictly scoped to patient_id)
   ↓
Relevant Medical Records
   ↓
LLM Response Generation
   ↓
Grounded Response
   ↓
Frontend (User + Patient Chat Session)
```

## 6. Module Boundaries and Rules

- Keep UI rendering separate from business logic.
- Keep backend business logic separate from API route handlers.
- Reuse shared schemas and validation instead of duplicating them.
- Keep database operations inside the established persistence layer.
- Keep AI prompts and workflows separate from unrelated application logic.
- Normalize medical metrics before comparing historical values.
- Perform medical calculations using deterministic backend logic.
- Enforce patient-level authorization on the backend.
- Do not allow AI-generated consultations to bypass doctor approval.

## 7. Rules for AI Coding Agents

Before modifying the codebase:

1. Inspect the existing directory structure.
2. Read the relevant module and its dependencies.
3. Identify the existing patterns for routing, state, validation and database access.
4. Reuse existing utilities and components.
5. Avoid creating duplicate services, schemas or components.
6. Keep changes within the appropriate frontend or backend boundary.
7. Update this document when adding, moving or removing important modules.
8. Never assume a file, endpoint, database model or environment variable exists without checking the source.

## 8. Documentation References

| Document | Purpose |
|---|---|
| `prd.md` | Product requirements and business rules. |
| `tech.md` | Technology stack and system architecture. |
| `frontend.md` | Frontend implementation guidelines. |
| `backend.md` | Backend implementation guidelines. |
| `structure.md` | Repository organization and module responsibilities. |

## 9. Maintenance

This document should reflect the actual repository, not an idealized architecture.

When the codebase changes:
- Update paths and module responsibilities.
- Remove obsolete references.
- Document newly introduced shared modules.
- Keep implementation details consistent with the source code.

**Source of truth:** The current repository implementation.