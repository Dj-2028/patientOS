import io
import logging
import os
import time
from typing import Dict, Any, List, Optional
import numpy as np
from PIL import Image

# Disable model source check for faster startup
os.environ["PADDLE_PDX_DISABLE_MODEL_SOURCE_CHECK"] = "True"

logger = logging.getLogger(__name__)


class PaddleOCRService:
    """Service wrapper for PaddleOCR engine managing model initialization and image inference."""

    def __init__(self, lang: str = "en"):
        self.lang = lang
        self._ocr_instances: Dict[str, Any] = {}

    def get_ocr_engine(self, lang: Optional[str] = None):
        target_lang = lang or self.lang
        if target_lang not in self._ocr_instances:
            from paddleocr import PaddleOCR
            logger.info("Initializing PaddleOCR instance for language: %s", target_lang)
            # Disable mkldnn to avoid oneDNN static PIR runtime attribute issues on Linux CPU
            self._ocr_instances[target_lang] = PaddleOCR(
                lang=target_lang,
                enable_mkldnn=False
            )
        return self._ocr_instances[target_lang]

    def process_image_bytes(self, image_bytes: bytes, lang: Optional[str] = None) -> Dict[str, Any]:
        """
        Process raw image bytes using PaddleOCR.

        Returns:
            Dict containing:
            - full_text: string of all extracted lines combined with newlines
            - line_count: integer count of detected text lines
            - blocks: list of dicts with box coordinates, extracted text, and confidence score
        """
        start_time = time.perf_counter()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img_np = np.array(image)

        ocr_engine = self.get_ocr_engine(lang=lang)
        
        # PaddleOCR 3.x predict API
        results = list(ocr_engine.predict(img_np))

        blocks: List[Dict[str, Any]] = []
        full_text_lines: List[str] = []

        if results and len(results) > 0:
            res_item = results[0]
            if isinstance(res_item, dict):
                rec_texts = res_item.get("rec_texts", [])
                rec_scores = res_item.get("rec_scores", [])
                rec_polys = res_item.get("rec_polys", res_item.get("dt_polys", []))

                for i, text in enumerate(rec_texts):
                    score = float(rec_scores[i]) if i < len(rec_scores) else 1.0
                    box_poly = rec_polys[i] if i < len(rec_polys) else []
                    
                    bbox_list = []
                    if box_poly is not None and len(box_poly) > 0:
                        try:
                            bbox_list = [[float(point[0]), float(point[1])] for point in box_poly]
                        except Exception:
                            bbox_list = []

                    blocks.append({
                        "box": bbox_list,
                        "text": text,
                        "confidence": round(score, 4)
                    })
                    full_text_lines.append(text)

        processing_time_ms = round((time.perf_counter() - start_time) * 1000, 2)

        return {
            "full_text": "\n".join(full_text_lines),
            "line_count": len(blocks),
            "blocks": blocks,
            "processing_time_ms": processing_time_ms
        }


# Singleton service instance
ocr_service = PaddleOCRService()
