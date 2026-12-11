from typing import Optional
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import DiagnoseResponse, DiagnoseData, Top3Item, DiagnosisReport
from app.services.image_service import validate_and_save_image
from app.services import inference_service
from app.services.recommendation_service import get_recommendation, get_photo_tips
from app.services.scan_service import create_scan, get_image_url
from app.config import UPLOAD_DIR

router = APIRouter(prefix="/api", tags=["Diagnose"])

DISCLAIMER_EN = (
    "Preliminary screening only. Not a substitute for professional agricultural or horticultural advice. "
    "Confidence score reflects model pattern matching likelihood and is NOT diagnostic accuracy. "
    "Consult your local agriculture officer or Krishi Vigyan Kendra (KVK) before taking chemical treatments."
)

DISCLAIMER_KN = (
    "ಇದು ಪ್ರಾಥಮಿಕ ತಪಾಸಣೆ ಮಾತ್ರ. ವೃತ್ತಿಪರ ಕೃಷಿ ಅಥವಾ ತೋಟಗಾರಿಕಾ ತಜ್ಞರ ಸಲಹೆಗೆ ಇದು ಪರ್ಯಾಯವಲ್ಲ. "
    "ಕಾನ್ಫಿಡೆನ್ಸ್ ಸ್ಕೋರ್ ಮಾದರಿಯ ಹೊಂದಾಣಿಕೆಯ ಸಂಭವನೀಯತೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ, ರೋಗನಿರ್ಣಯದ ಸಂಪೂರ್ಣ ನಿಖರತೆಯನ್ನಲ್ಲ. "
    "ಯಾವುದೇ ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆಗೆ ಮುನ್ನ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿ ಅಥವಾ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರವನ್ನು (KVK) ಸಂಪರ್ಕಿಸಿ."
)


@router.post("/diagnose", response_model=DiagnoseResponse, status_code=status.HTTP_201_CREATED)
async def diagnose_leaf(
    file: UploadFile = File(...),
    language: Optional[str] = Form("en"),
    db: Session = Depends(get_db)
):
    # 1. Read bytes
    try:
        contents = await file.read()
    except Exception:
        raise HTTPException(
            status_code=422,
            detail={"code": "CORRUPT_IMAGE", "message": "Failed to read uploaded image file"}
        )

    # 2. Validate format, size (max 5MB), Pillow decoding, and dimensions (min 64x64)
    filename, pil_image = validate_and_save_image(
        file_bytes=contents,
        original_filename=file.filename or "leaf.jpg",
        content_type=file.content_type or "image/jpeg"
    )

    # 3. Check if model is loaded
    if not inference_service.is_model_loaded():
        try:
            (UPLOAD_DIR / filename).unlink(missing_ok=True)
        except Exception:
            pass
        raise HTTPException(
            status_code=503,
            detail={
                "code": "MODEL_UNAVAILABLE",
                "message": "Diagnosis is currently unavailable because the AI model is not loaded"
            }
        )

    # 4. Perform Inference
    try:
        pred_res = inference_service.predict(pil_image)
    except RuntimeError:
        try:
            (UPLOAD_DIR / filename).unlink(missing_ok=True)
        except Exception:
            pass
        raise HTTPException(
            status_code=503,
            detail={
                "code": "MODEL_UNAVAILABLE",
                "message": "Diagnosis is currently unavailable because the AI model is not loaded"
            }
        )

    diag_status = pred_res["status"]
    predicted_class = pred_res["predicted_class"]
    confidence = pred_res["confidence"]
    top3_data = pred_res["top3"]

    lang = language.lower() if language in ("en", "kn") else "en"
    disclaimer = DISCLAIMER_KN if lang == "kn" else DISCLAIMER_EN

    # 5. Recommendation / Advice determination
    if diag_status == "unsupported":
        plant_name = None
        condition_name = None
        is_healthy = None
        predicted_class = None
        report_dict = get_photo_tips(language=lang, status="unsupported")
    elif diag_status == "uncertain":
        rec = get_recommendation(predicted_class, language=lang)
        plant_name = rec["plant_name"]
        condition_name = rec["condition_name"]
        is_healthy = rec["is_healthy"]
        report_dict = get_photo_tips(language=lang, status="uncertain")
    else:  # 'confident'
        rec = get_recommendation(predicted_class, language=lang)
        plant_name = rec["plant_name"]
        condition_name = rec["condition_name"]
        is_healthy = rec["is_healthy"]
        report_dict = rec["report"]

    # 6. Save scan to database
    scan = create_scan(
        db=db,
        image_filename=filename,
        predicted_class=predicted_class,
        plant_name=plant_name,
        condition_name=condition_name,
        is_healthy=is_healthy,
        confidence=confidence,
        status=diag_status,
        top3=top3_data,
        language=lang
    )

    return DiagnoseResponse(
        data=DiagnoseData(
            id=scan.id,
            image_url=get_image_url(filename),
            image_missing=False,
            status=diag_status,
            plant_name=plant_name,
            condition_name=condition_name,
            is_healthy=is_healthy,
            confidence=confidence,
            top3=[Top3Item(**item) for item in top3_data],
            report=DiagnosisReport(**report_dict),
            disclaimer=disclaimer,
            created_at=scan.created_at.isoformat()
        )
    )
