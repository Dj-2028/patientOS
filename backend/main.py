from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from utils.env_loader import load_env

load_env()

from routers import ocr, consultation

app = FastAPI(
    title="patientOS API",
    description="Backend API service for patientOS medical records, OCR processing, and audio consultation AI.",
    version="1.0.0"
)

# Enable CORS for local development and web clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(ocr.router)
app.include_router(consultation.router)


@app.get("/")
def read_root():
    return {
        "service": "patientOS Backend API",
        "status": "running",
        "docs": "/docs",
        "ocr_endpoint": "/api/ocr/extract",
        "consultation_transcribe_endpoint": "/api/consultation/transcribe",
        "consultation_analyze_endpoint": "/api/consultation/analyze"
    }