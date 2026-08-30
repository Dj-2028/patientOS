import logging
from typing import Optional
from fastapi import APIRouter, File, UploadFile, Form, HTTPException, status
from schemas.consultation import (
    ConsultationAnalysisResponse,
    TranscribeTextRequest
)
from services.transcription_service import transcription_service
from services.consultation_analysis_service import consultation_analysis_service

logger = logging.getLogger("patientOS.router.consultation")
router = APIRouter(prefix="/api/consultation", tags=["Consultation AI"])


@router.get("/health")
def consultation_health():
    """
    Check health status of the Audio Consultation & Clinical Analysis service.
    """
    return {
        "status": "active",
        "service": "Consultation Transcribe & AI Analysis Engine",
        "stt_engine": "Multi-Provider (Whisper/SpeechRecognition)",
        "nlp_engine": "PatientOS Clinical Intelligence Engine"
    }


@router.post("/transcribe", response_model=ConsultationAnalysisResponse)
async def transcribe_and_analyze_consultation_audio(
    file: UploadFile = File(...),
    patient_id: Optional[str] = Form(None, description="Optional associated Patient ID")
):
    """
    Upload a doctor-patient consultation audio file (.wav, .mp3, .webm, .m4a, .ogg).
    The backend automatically transcribes the audio into text and runs the AI Clinical Intelligence Engine
    to generate structured symptoms, diagnoses, medications, follow-up, SOAP clinical notes, and documentation completeness checks.
    """
    if not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded audio file must have a valid filename."
        )

    try:
        audio_bytes = await file.read()
        if not audio_bytes:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded audio file is empty."
            )

        mime_type = file.content_type or "audio/wav"
        filename = file.filename

        logger.info(f"Processing audio upload: {filename} ({len(audio_bytes)} bytes, mime: {mime_type})")

        # Step 1: Perform Audio Speech-to-Text Transcription
        transcript_text, duration_seconds = transcription_service.transcribe(
            audio_bytes=audio_bytes,
            filename=filename,
            mime_type=mime_type
        )

        if not transcript_text:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Failed to extract audio transcript from uploaded recording."
            )

        # Step 2: Perform AI Clinical Structuring & Analysis
        analysis_response = consultation_analysis_service.analyze_transcript(
            transcript_text=transcript_text,
            patient_id=patient_id,
            audio_filename=filename,
            audio_duration_seconds=duration_seconds
        )

        return analysis_response

    except HTTPException:
        raise
    except Exception as err:
        logger.error(f"Error processing consultation audio: {err}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error transcribing and analyzing consultation audio: {str(err)}"
        )


@router.post("/analyze", response_model=ConsultationAnalysisResponse)
def analyze_consultation_transcript_text(request: TranscribeTextRequest):
    """
    Submit raw doctor-patient consultation text transcript directly for AI Clinical Analysis.
    Generates structured symptoms, diagnoses, medications, follow-up, SOAP notes, and completeness prompts.
    """
    if not request.transcript_text or not request.transcript_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Transcript text cannot be empty."
        )

    try:
        analysis_response = consultation_analysis_service.analyze_transcript(
            transcript_text=request.transcript_text.strip(),
            patient_id=request.patient_id
        )
        return analysis_response
    except Exception as err:
        logger.error(f"Error analyzing transcript text: {err}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error analyzing consultation transcript text: {str(err)}"
        )
