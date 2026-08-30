from typing import List, Optional
from fastapi import APIRouter, File, UploadFile, HTTPException, Query, status
from pydantic import BaseModel, Field
from services.ocr_service import ocr_service

router = APIRouter(prefix="/api/ocr", tags=["OCR"])


class OCRBlock(BaseModel):
    box: List[List[float]] = Field(..., description="4-point polygon bounding box [[x1, y1], [x2, y2], [x3, y3], [x4, y4]]")
    text: str = Field(..., description="Extracted text string")
    confidence: float = Field(..., description="OCR prediction confidence score (0.0 - 1.0)")


class OCRResponse(BaseModel):
    success: bool
    filename: str
    full_text: str = Field(..., description="Combined text of all extracted lines separated by newlines")
    line_count: int = Field(..., description="Total number of detected text lines")
    processing_time_ms: float = Field(..., description="Processing time in milliseconds")
    blocks: List[OCRBlock] = Field(..., description="Detailed list of detected text blocks with coordinates and scores")


class OCRStatusResponse(BaseModel):
    status: str
    default_language: str
    engine: str


@router.get("/health", response_model=OCRStatusResponse)
def ocr_health():
    """Check health status of the PaddleOCR service engine."""
    return OCRStatusResponse(
        status="active",
        default_language=ocr_service.lang,
        engine="PaddleOCR"
    )


@router.post("/extract", response_model=OCRResponse)
async def extract_text_from_image(
    file: UploadFile = File(...),
    lang: Optional[str] = Query(default="en", description="Language code for PaddleOCR (e.g., 'en', 'es', 'fr', 'ch')")
):
    """
    Upload an image file to perform text extraction via PaddleOCR.
    Returns full text as well as bounding box coordinates and confidence scores for each block.
    """
    if file.content_type and not (file.content_type.startswith("image/") or file.content_type == "application/octet-stream"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File '{file.filename}' is not a valid image file. Content-Type: {file.content_type}"
        )

    try:
        contents = await file.read()
        if not contents:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is empty."
            )

        ocr_result = ocr_service.process_image_bytes(contents, lang=lang)

        return OCRResponse(
            success=True,
            filename=file.filename or "uploaded_image",
            full_text=ocr_result["full_text"],
            line_count=ocr_result["line_count"],
            processing_time_ms=ocr_result["processing_time_ms"],
            blocks=[OCRBlock(**b) for b in ocr_result["blocks"]]
        )


    except HTTPException:
        raise
    except Exception as err:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing image with PaddleOCR: {str(err)}"
        )
