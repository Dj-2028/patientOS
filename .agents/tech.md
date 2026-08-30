# CareGraph AI — Technical Architecture & Tech Stack

## 1. Architecture Overview

CareGraph AI uses a separated frontend and backend architecture.

```text
┌──────────────────────────────────────────────────────┐
│                     FRONTEND                         │
│                                                      │
│  Next.js + JavaScript + Tailwind CSS                │
│  Clerk + Lucide React + Recharts                    │
└───────────────────────┬──────────────────────────────┘
                        │
                        │ HTTPS / REST API
                        ▼
┌──────────────────────────────────────────────────────┐
│                      BACKEND                         │
│                                                      │
│                     FastAPI                          │
│                                                      │
│  Business Logic • AI Orchestration • Processing     │
└───────┬────────────────┬────────────────┬────────────┘
        │                │                │
        ▼                ▼                ▼
   Neon PostgreSQL    AI Services      ImageKit
        │                │                │
        │          ┌─────┼─────┐     Files / Media
        │          ▼     ▼     ▼
        │       STT    LLM   OCR/Vision
        │
        ▼
   Structured Medical Data
```

---

# 2. Complete Technology Stack

## Frontend

| Technology | Purpose |
|---|---|
| Next.js | Web application framework |
| JavaScript | Frontend language |
| Tailwind CSS | Styling |
| Lucide React | Icons |
| Recharts | Medical charts and trend visualization |
| Clerk | Authentication and user management |

## Backend

| Technology | Purpose |
|---|---|
| Python | Backend language |
| FastAPI | REST API and backend application |
| Pydantic | Request/response validation and AI output schemas |
| SQLAlchemy | Database ORM |
| Alembic | Database migrations |
| Uvicorn | ASGI server |

## Database

| Technology | Purpose |
|---|---|
| Neon PostgreSQL | Primary cloud relational database |
| PostgreSQL JSONB | Flexible storage for raw/structured AI data where needed |

## File Storage

| Technology | Purpose |
|---|---|
| ImageKit | Storage and delivery of medical PDFs, images, and audio files |

## AI & Document Intelligence

| Technology | Purpose |
|---|---|
| Speech-to-Text Provider | Doctor-patient audio transcription |
| LLM | Consultation structuring, summaries, Q&A |
| Vision AI | Medical document understanding |
| PaddleOCR | OCR and document text extraction |

## Data Visualization

| Technology | Purpose |
|---|---|
| Recharts | Line, bar, area, and comparison charts |

---

# 3. Frontend Architecture

## Next.js Responsibilities

The frontend is responsible for:

- Application UI
- Dashboard
- Patient management screens
- Audio recording
- Medical document uploads
- Doctor review forms
- Patient timelines
- Charts
- AI chat interface
- API communication with FastAPI
- Clerk authentication UI

## Suggested Frontend Structure

```text
frontend/
├── app/
│   ├── page.js
│   ├── dashboard/
│   ├── patients/
│   │   └── [patientId]/
│   ├── consultation/
│   ├── reports/
│   └── settings/
│
├── components/
│   ├── dashboard/
│   ├── patients/
│   ├── consultation/
│   ├── reports/
│   ├── charts/
│   └── ui/
│
├── lib/
│   ├── api.js
│   └── utils.js
│
└── hooks/
```

---

# 4. Backend Architecture

## FastAPI Responsibilities

FastAPI handles:

- REST APIs
- Patient CRUD
- Consultation processing
- Audio transcription orchestration
- AI structured extraction
- Medical report processing
- OCR processing
- Vision AI orchestration
- Database operations
- Trend calculations
- Patient history queries
- File metadata management
- Authorization validation

## Suggested Backend Structure

```text
backend/
├── app/
│   ├── main.py
│   │
│   ├── api/
│   │   ├── patients.py
│   │   ├── consultations.py
│   │   ├── reports.py
│   │   ├── medications.py
│   │   ├── analytics.py
│   │   └── chat.py
│   │
│   ├── models/
│   │   ├── patient.py
│   │   ├── consultation.py
│   │   ├── report.py
│   │   └── medication.py
│   │
│   ├── schemas/
│   │   ├── patient.py
│   │   ├── consultation.py
│   │   ├── report.py
│   │   └── ai.py
│   │
│   ├── services/
│   │   ├── transcription_service.py
│   │   ├── ai_service.py
│   │   ├── ocr_service.py
│   │   ├── vision_service.py
│   │   ├── report_service.py
│   │   └── trend_service.py
│   │
│   ├── db/
│   │   ├── database.py
│   │   └── session.py
│   │
│   └── core/
│       ├── config.py
│       └── security.py
│
├── requirements.txt
└── .env
```

---

# 5. Authentication Architecture

## Clerk

Clerk manages:

- Sign up
- Sign in
- Sessions
- User identity
- Protected frontend routes

## Backend Authentication Flow

```text
User
  ↓
Clerk Login
  ↓
Next.js receives authenticated session
  ↓
Frontend sends Clerk token
  ↓
FastAPI verifies token
  ↓
Backend identifies authenticated user
  ↓
Request authorized
```

## Important Rule

Do not trust a doctor ID sent directly from the frontend.

The backend should derive the authenticated user identity from the verified authentication token.

---

# 6. Database — Neon PostgreSQL

Neon is the primary database.

## Why PostgreSQL

The application has strongly relational data:

```text
Doctor
  ↓
Patients
  ↓
Consultations
  ├── Symptoms
  ├── Diagnoses
  ├── Medications
  └── Follow-ups

Patients
  └── Medical Reports
        └── Metrics
```

PostgreSQL is suitable for:

- Relational integrity
- Historical records
- Date-based queries
- Aggregation
- Trend analysis
- JSONB storage for raw AI outputs

---

# 7. Core Database Schema

## doctors

```text
doctors
├── id
├── clerk_user_id
├── name
├── email
├── specialization
├── created_at
└── updated_at
```

## patients

```text
patients
├── id
├── doctor_id
├── full_name
├── date_of_birth
├── gender
├── height_cm
├── weight_kg
├── created_at
└── updated_at
```

## consultations

```text
consultations
├── id
├── patient_id
├── doctor_id
├── consultation_date
├── raw_transcript
├── summary
├── clinical_notes
├── status
├── approved_at
├── created_at
└── updated_at
```

### Suggested Status Values

```text
PROCESSING
DRAFT
REVIEW_REQUIRED
APPROVED
FAILED
```

## symptoms

```text
symptoms
├── id
├── consultation_id
├── patient_id
├── name
├── duration
├── severity
├── status
└── created_at
```

## diagnoses

```text
diagnoses
├── id
├── consultation_id
├── patient_id
├── name
├── diagnosis_type
├── notes
└── created_at
```

`diagnosis_type` can distinguish:

- suspected
- confirmed
- historical

## medications

```text
medications
├── id
├── patient_id
├── consultation_id
├── medicine_name
├── dosage
├── frequency
├── duration
├── instructions
├── start_date
├── end_date
├── status
└── created_at
```

## follow_ups

```text
follow_ups
├── id
├── patient_id
├── consultation_id
├── suggested_date
├── reason
├── status
└── created_at
```

## medical_reports

```text
medical_reports
├── id
├── patient_id
├── uploaded_by
├── report_type
├── report_date
├── file_url
├── file_id
├── extracted_text
├── structured_data
├── processing_status
├── created_at
└── updated_at
```

## medical_metrics

This is one of the most important tables.

```text
medical_metrics
├── id
├── patient_id
├── report_id
├── metric_name
├── normalized_metric_name
├── value_numeric
├── value_text
├── unit
├── reference_min
├── reference_max
├── reference_text
├── measured_at
└── created_at
```

### Why Normalize Metric Names?

Different reports may use:

```text
Hemoglobin
Hb
HGB
Haemoglobin
```

These should map to a common internal identifier:

```text
hemoglobin
```

This makes historical trend analysis reliable.

---

# 8. Database Design Principle

Store data at multiple levels.

## For Medical Documents

```text
Original File
      +
Extracted OCR Text
      +
Raw AI Structured Output
      +
Normalized Database Records
```

## Why?

This provides:

- Traceability
- Ability to reprocess documents
- AI debugging
- Better data reliability
- Future model upgrades

---

# 9. Audio Consultation Pipeline

```text
┌───────────────────────────────┐
│ Doctor-Patient Conversation   │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ Next.js Audio Recorder        │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ ImageKit / Temporary Upload   │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ Speech-to-Text Service        │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ Raw Transcript                │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ LLM Structured Extraction     │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ Pydantic Schema Validation    │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ Draft Consultation            │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ Doctor Review + Edit          │
└───────────────┬───────────────┘
                ↓
┌───────────────────────────────┐
│ Approved Database Record      │
└───────────────────────────────┘
```

---

# 10. Speech-to-Text Layer

The architecture should abstract the transcription provider.

## Interface

```text
Audio Input
    ↓
Transcription Service
    ↓
Normalized Transcript Object
```

### Transcript Object

```json
{
  "text": "...",
  "segments": [
    {
      "speaker": "doctor",
      "start": 0.0,
      "end": 4.2,
      "text": "..."
    }
  ]
}
```

Potential capabilities:

- Batch transcription
- Streaming transcription
- Speaker diarization
- Timestamps
- Multi-language support

The provider should be swappable without changing the consultation business logic.

---

# 11. AI Structured Consultation Extraction

## Input

```text
Raw Transcript
```

## Output

Validated structured JSON.

### Example Schema

```json
{
  "patient_details": {
    "name": null,
    "age": null,
    "height_cm": null,
    "weight_kg": null
  },
  "chief_complaints": [],
  "symptoms": [
    {
      "name": "",
      "duration": null,
      "severity": null
    }
  ],
  "diagnoses": [],
  "medications": [
    {
      "name": "",
      "dosage": null,
      "frequency": null,
      "duration": null,
      "instructions": null
    }
  ],
  "follow_up": {
    "duration": null,
    "instructions": null
  },
  "uncertainties": []
}
```

## Important Design Rule

Use structured output and schema validation.

Avoid:

```text
LLM → Unstructured Paragraph → Manual Regex Parsing
```

Prefer:

```text
LLM → Structured JSON → Pydantic Validation → Database
```

---

# 12. Medical Document Processing Pipeline

```text
Medical PDF / Image
        ↓
ImageKit Upload
        ↓
Document Classification
        ↓
PaddleOCR
        ↓
Extracted Text + Layout
        ↓
Vision AI / Multimodal LLM
        ↓
Structured Report JSON
        ↓
Pydantic Validation
        ↓
Metric Normalization
        ↓
PostgreSQL Storage
```

---

# 13. PaddleOCR

PaddleOCR is responsible primarily for text extraction.

## Input

- PNG
- JPG
- Scanned report images
- PDF pages converted to images

## Output

Depending on configuration:

- Extracted text
- Bounding boxes
- Confidence scores
- Layout information

## Example Intermediate Data

```json
{
  "text": "Hemoglobin 10.2 g/dL",
  "confidence": 0.98
}
```

Do not treat OCR output as the final medical interpretation.

OCR is the extraction layer.

---

# 14. Vision AI Layer

Vision AI handles contextual understanding.

## Responsibilities

- Identify document type
- Understand tables
- Associate test names with values
- Associate values with units
- Extract reference ranges
- Extract report date
- Resolve layout relationships
- Handle OCR ambiguities

## Example

Raw OCR:

```text
Hb
10.2
12-16
g/dL
```

Vision AI should structure:

```json
{
  "metric_name": "Hemoglobin",
  "normalized_metric_name": "hemoglobin",
  "value": 10.2,
  "unit": "g/dL",
  "reference_range": {
    "min": 12,
    "max": 16
  }
}
```

---

# 15. Metric Normalization Layer

A dedicated normalization layer should map aliases.

## Example Mapping

```text
Hb             → hemoglobin
HGB            → hemoglobin
Haemoglobin    → hemoglobin
Hemoglobin     → hemoglobin

Blood Glucose  → glucose
FBS            → fasting_glucose
```

## Why This Matters

Without normalization:

```text
Report 1 → Hb
Report 2 → Hemoglobin
Report 3 → HGB
```

would become three unrelated metrics.

With normalization:

```text
Hb
Hemoglobin
HGB
     ↓
hemoglobin
```

The system can generate reliable historical charts.

---

# 16. Trend Analysis Engine

Trend calculations should be deterministic backend logic where possible.

## Input

```text
Patient ID
+
Normalized Metric Name
+
Date Range
```

## Query

```text
Fetch chronological metric values
```

## Calculate

- Previous value
- Latest value
- Absolute difference
- Percentage change
- Direction
- Historical sequence

## Output

```json
{
  "metric": "hemoglobin",
  "current_value": 11.5,
  "previous_value": 10.2,
  "change": 1.3,
  "percentage_change": 12.75,
  "direction": "up",
  "history": []
}
```

## Important Rule

Use backend code for numerical calculations.

Use AI primarily for:

- Summarization
- Explanation
- Natural language interaction

Do not depend on an LLM for basic arithmetic or trend calculation.

---

# 17. Patient AI Assistant Architecture

For MVP, avoid building a complex vector database immediately.

## MVP Flow

```text
Doctor Question
      ↓
Question Intent Detection
      ↓
Fetch Relevant Structured Data
      ↓
Build Controlled Context
      ↓
LLM
      ↓
Grounded Response
```

### Example

Question:

> When was the patient's hemoglobin lowest?

Backend:

1. Identify metric: `hemoglobin`
2. Query `medical_metrics`
3. Find minimum value
4. Provide result to AI for phrasing

This is more reliable than sending the entire database to an LLM.

---

# 18. Future RAG Architecture

If patient records grow significantly:

```text
Documents / Notes
       ↓
Chunking
       ↓
Embeddings
       ↓
Vector Storage
       ↓
Semantic Retrieval
       ↓
LLM Context
```

Potentially use PostgreSQL vector extensions or a dedicated vector database.

This should be considered a future enhancement, not an MVP requirement.

---

# 19. ImageKit Architecture

ImageKit stores:

- Medical PDFs
- Medical report images
- Audio recordings

## Database Stores

```text
ImageKit File ID
ImageKit URL
File Type
Original File Name
Upload Date
Associated Patient
Associated Record
```

## Upload Flow

```text
Frontend
   ↓
Authenticated Upload
   ↓
ImageKit
   ↓
File URL + File ID
   ↓
FastAPI
   ↓
Neon PostgreSQL Metadata
```

### Security Consideration

Medical files should not be treated as publicly accessible assets by default. Access controls and signed/private delivery mechanisms should be evaluated for production.

---

# 20. API Design

## Patients

```text
POST   /patients
GET    /patients
GET    /patients/{patient_id}
PATCH  /patients/{patient_id}
DELETE /patients/{patient_id}
```

## Consultations

```text
POST /consultations
POST /consultations/{id}/audio
POST /consultations/{id}/process
GET  /consultations/{id}
PATCH /consultations/{id}
POST /consultations/{id}/approve
```

## Reports

```text
POST /reports/upload
POST /reports/{id}/process
GET  /reports/{id}
GET  /patients/{id}/reports
```

## Metrics

```text
GET /patients/{id}/metrics
GET /patients/{id}/metrics/{metric_name}/trend
```

## Patient Summary

```text
GET /patients/{id}/summary
POST /patients/{id}/ask
```

---

# 21. Frontend → Backend Communication

Use a centralized API client.

```text
Next.js Component
      ↓
API Client
      ↓
FastAPI
      ↓
Service Layer
      ↓
Database / AI Service
```

Example API categories:

```text
api/
├── patients
├── consultations
├── reports
├── metrics
└── assistant
```

Avoid placing business logic directly inside React components.

---

# 22. Processing Status System

AI and document processing are asynchronous enough that the UI should expose processing states.

## Suggested Status Values

```text
UPLOADED
PROCESSING
EXTRACTING
STRUCTURING
REVIEW_REQUIRED
COMPLETED
FAILED
```

## Frontend Behavior

```text
Upload Report
      ↓
PROCESSING
      ↓
Show Progress State
      ↓
COMPLETED
      ↓
Open Structured Review
```

---

# 23. Doctor Review Workflow

The AI pipeline should create drafts.

```text
AI Output
   ↓
Pydantic Validation
   ↓
Draft Record
   ↓
Frontend Review Form
   ↓
Doctor Edit
   ↓
Approve
   ↓
Persist Final Record
```

Keep raw AI output separately when useful for auditing and debugging.

---

# 24. Recommended Data Processing Strategy

## Layer 1 — Raw Data

Store:

- Original audio
- Raw transcript
- Original document
- Raw OCR output

## Layer 2 — AI Structured Data

Store:

- Extracted JSON
- Processing metadata
- Confidence/uncertainty information where available

## Layer 3 — Normalized Data

Store in relational tables:

- Symptoms
- Diagnoses
- Medications
- Metrics
- Follow-ups

## Layer 4 — Derived Data

Generate:

- Trends
- Comparisons
- Summaries

This separation improves maintainability and reliability.

---

# 25. Environment Variables

## Frontend

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

## Backend

```env
DATABASE_URL=

CLERK_ISSUER_URL=
CLERK_JWKS_URL=

IMAGEKIT_PUBLIC_KEY=
IMAGEKIT_PRIVATE_KEY=
IMAGEKIT_URL_ENDPOINT=

AI_API_KEY=
VISION_AI_API_KEY=
TRANSCRIPTION_API_KEY=
```

Never expose private backend or AI keys to the frontend.

---

# 26. Security Considerations

Because the project handles medical information:

- Verify Clerk tokens in FastAPI
- Enforce doctor-to-patient ownership checks
- Never trust frontend IDs without authorization
- Protect medical files
- Store secrets in environment variables
- Validate all API input with Pydantic
- Restrict CORS to known frontend origins
- Log errors without unnecessarily exposing sensitive patient data
- Maintain approval status for AI-generated records

---

# 27. Scalability Path

## Hackathon MVP

```text
Next.js
   ↓
FastAPI
   ↓
Neon PostgreSQL
   ↓
External AI APIs
```

## Growth Stage

Add:

- Background job queue
- Redis
- Celery / RQ / Arq
- Worker processes
- Async document processing
- Webhooks
- Observability
- Rate limiting
- Caching

## Enterprise Stage

Potentially add:

- Multi-tenant architecture
- Audit logs
- Role-based access control
- Encryption strategy
- Hospital integrations
- FHIR interoperability
- Background pipelines
- Advanced retrieval

---

# 28. MVP Technical Flow

## Consultation

```text
1. Record Audio
2. Upload Audio
3. Speech-to-Text
4. Save Transcript
5. LLM Structured Extraction
6. Validate with Pydantic
7. Create Draft Consultation
8. Doctor Reviews
9. Doctor Approves
10. Normalize + Save
```

## Medical Report

```text
1. Upload PDF/Image
2. Store in ImageKit
3. Run PaddleOCR
4. Extract Text/Layout
5. Vision AI Processing
6. Generate Structured JSON
7. Validate Schema
8. Normalize Metrics
9. Save to Neon PostgreSQL
10. Update Trend Data
```

## Patient Question

```text
1. Receive Question
2. Identify Intent
3. Query Relevant Records
4. Calculate factual data where needed
5. Provide Controlled Context to LLM
6. Generate Grounded Answer
```

---

# 29. Final Architecture

```text
                           CAREGRAPH AI

┌───────────────────────────────────────────────────────────┐
│                         NEXT.JS                           │
│                                                           │
│  Dashboard • Patients • Timeline • Charts • AI Chat      │
│  Audio Recorder • Document Upload • Review UI            │
│                                                           │
│ Tailwind CSS • Lucide React • Recharts • Clerk           │
└────────────────────────────┬──────────────────────────────┘
                             │
                             │ REST API + Auth Token
                             ▼
┌───────────────────────────────────────────────────────────┐
│                         FASTAPI                           │
│                                                           │
│ API Layer                                                 │
│ Service Layer                                             │
│ AI Orchestration                                          │
│ Document Processing                                       │
│ Trend Engine                                              │
│ Authorization                                             │
└───────────────┬────────────────┬──────────────────────────┘
                │                │
                ▼                ▼
      ┌────────────────┐  ┌─────────────────────────┐
      │ NEON           │  │ AI PROCESSING          │
      │ PostgreSQL     │  │                         │
      │                │  │ Speech-to-Text          │
      │ Patients       │  │ LLM Structured Output   │
      │ Consultations  │  │ PaddleOCR               │
      │ Reports        │  │ Vision AI               │
      │ Metrics        │  │                         │
      │ Medications    │  └─────────────────────────┘
      └────────────────┘
                │
                ▼
      ┌────────────────┐
      │ IMAGEKIT       │
      │                │
      │ Audio          │
      │ PDFs           │
      │ Images         │
      └────────────────┘
```

---

# 30. Final Locked Tech Stack

## Frontend

```text
Next.js
JavaScript
Tailwind CSS
Lucide React
Recharts
Clerk
```

## Backend

```text
Python
FastAPI
Pydantic
SQLAlchemy
Alembic
Uvicorn
```

## Database

```text
Neon PostgreSQL
PostgreSQL JSONB
```

## File Storage

```text
ImageKit
```

## AI

```text
Speech-to-Text Provider
LLM with Structured Output
Vision AI
PaddleOCR
```

## Architecture Principles

```text
Frontend separated from backend
REST API communication
Clerk authentication
FastAPI business logic
Neon relational storage
ImageKit file storage
AI creates drafts
Doctor approves final records
Deterministic code handles calculations
AI handles extraction, summarization, and language
```
