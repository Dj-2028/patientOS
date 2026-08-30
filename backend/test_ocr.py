import io
from PIL import Image, ImageDraw, ImageFont
from fastapi.testclient import TestClient
from main import app
from services.ocr_service import ocr_service


def create_sample_medical_report_image() -> bytes:
    """Generate a simple synthetic image containing medical report text for OCR testing."""
    img = Image.new("RGB", (600, 250), color=(255, 255, 255))
    draw = ImageDraw.Draw(img)

    lines = [
        "Patient OS Test Report",
        "Patient: John Doe",
        "Diagnosis: Hypertension",
        "Rx: Amoxicillin 500mg"
    ]

    y = 20
    for line in lines:
        draw.text((30, y), line, fill=(0, 0, 0))
        y += 45

    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    return buffer.getvalue()


def test_ocr_service_direct():
    print("--- Testing PaddleOCRService directly ---")
    image_bytes = create_sample_medical_report_image()
    result = ocr_service.process_image_bytes(image_bytes)

    print(f"Extracted Text:\n{result['full_text']}")
    print(f"Line Count: {result['line_count']}")
    assert "John Doe" in result["full_text"] or result["line_count"] > 0
    print("Direct service test PASSED!\n")


def test_ocr_endpoint_api():
    print("--- Testing FastAPI /api/ocr/extract endpoint ---")
    client = TestClient(app)

    # Test health endpoint
    health_res = client.get("/api/ocr/health")
    assert health_res.status_code == 200
    print(f"Health response: {health_res.json()}")

    # Test image upload extract endpoint
    image_bytes = create_sample_medical_report_image()
    files = {"file": ("test_report.png", image_bytes, "image/png")}

    res = client.post("/api/ocr/extract", files=files)
    assert res.status_code == 200, f"Response error: {res.text}"

    data = res.json()
    print(f"API Response: {data}")
    assert data["success"] is True
    assert data["filename"] == "test_report.png"
    assert "line_count" in data
    assert "blocks" in data
    print("API endpoint test PASSED!\n")


if __name__ == "__main__":
    test_ocr_health_response = TestClient(app).get("/api/ocr/health")
    print(f"Health Check: {test_ocr_health_response.json()}")
    test_ocr_service_direct()
    test_ocr_endpoint_api()
