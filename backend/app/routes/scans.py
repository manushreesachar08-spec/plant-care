import json
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.config import UPLOAD_DIR
from app.database import get_db
from app.models import Scan
from app.schemas import (
    ScanListResponse,
    ScanListPagination,
    ScanItem,
    ScanDetailResponse,
    ScanDetailData,
    Top3Item,
    DiagnosisReport
)
from app.services.recommendation_service import get_recommendation, get_photo_tips
from app.services.scan_service import (
    get_scans,
    get_scan_by_id,
    delete_scan,
    is_image_missing,
    get_image_url
)
from app.routes.diagnose import DISCLAIMER_EN, DISCLAIMER_KN

router = APIRouter(prefix="/api", tags=["Scans"])


@router.get("/scans", response_model=ScanListResponse)
def list_scans(
    search: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    healthy: Optional[bool] = Query(None),
    sort: str = Query("newest"),
    page: int = Query(1),
    page_size: int = Query(10),
    db: Session = Depends(get_db)
):
    # Parameter validations (400 on invalid params)
    if page < 1:
        raise HTTPException(
            status_code=400,
            detail={"code": "INVALID_PARAMETERS", "message": "Parameter 'page' must be greater than or equal to 1"}
        )
    if page_size < 1 or page_size > 100:
        raise HTTPException(
            status_code=400,
            detail={"code": "INVALID_PARAMETERS", "message": "Parameter 'page_size' must be between 1 and 100"}
        )
    if sort not in ("newest", "oldest"):
        raise HTTPException(
            status_code=400,
            detail={"code": "INVALID_PARAMETERS", "message": "Parameter 'sort' must be either 'newest' or 'oldest'"}
        )
    if status and status.lower() not in ("confident", "uncertain", "unsupported"):
        raise HTTPException(
            status_code=400,
            detail={"code": "INVALID_PARAMETERS", "message": "Parameter 'status' must be 'confident', 'uncertain', or 'unsupported'"}
        )

    items, total = get_scans(
        db=db,
        search=search,
        status=status,
        healthy=healthy,
        sort=sort,
        page=page,
        page_size=page_size
    )

    scan_items = []
    for s in items:
        missing = is_image_missing(s.image_filename)
        scan_items.append(
            ScanItem(
                id=s.id,
                image_filename=s.image_filename,
                image_url=None if missing else f"/api/images/{s.image_filename}",
                image_missing=missing,
                plant_name=s.plant_name,
                condition_name=s.condition_name,
                is_healthy=s.is_healthy,
                confidence=s.confidence,
                status=s.status,
                language=s.language,
                created_at=s.created_at.isoformat() if s.created_at else ""
            )
        )

    return ScanListResponse(
        data=ScanListPagination(
            items=scan_items,
            total=total,
            page=page,
            page_size=page_size
        )
    )


@router.get("/scans/{id}", response_model=ScanDetailResponse)
def get_scan(
    id: int,
    language: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    scan = get_scan_by_id(db, id)
    if not scan:
        raise HTTPException(
            status_code=404,
            detail={"code": "SCAN_NOT_FOUND", "message": f"Scan with ID {id} not found"}
        )

    lang = (language or scan.language or "en").lower()
    if lang not in ("en", "kn"):
        lang = "en"

    # Decode top3
    try:
        top3_list = json.loads(scan.top3_json) if scan.top3_json else []
    except Exception:
        top3_list = []

    # Reconstruct report based on status and chosen language
    if scan.status == "unsupported":
        report_dict = get_photo_tips(language=lang, status="unsupported")
        plant_name = None
        condition_name = None
    elif scan.status == "uncertain":
        rec = get_recommendation(scan.predicted_class, language=lang)
        plant_name = rec["plant_name"]
        condition_name = rec["condition_name"]
        report_dict = get_photo_tips(language=lang, status="uncertain")
    else:
        rec = get_recommendation(scan.predicted_class, language=lang)
        plant_name = rec["plant_name"]
        condition_name = rec["condition_name"]
        report_dict = rec["report"]

    missing = is_image_missing(scan.image_filename)
    disclaimer = DISCLAIMER_KN if lang == "kn" else DISCLAIMER_EN

    return ScanDetailResponse(
        data=ScanDetailData(
            id=scan.id,
            image_filename=scan.image_filename,
            image_url=None if missing else f"/api/images/{scan.image_filename}",
            image_missing=missing,
            predicted_class=scan.predicted_class,
            plant_name=plant_name,
            condition_name=condition_name,
            is_healthy=scan.is_healthy,
            confidence=scan.confidence,
            status=scan.status,
            top3=[Top3Item(**t) for t in top3_list],
            report=DiagnosisReport(**report_dict),
            language=lang,
            disclaimer=disclaimer,
            created_at=scan.created_at.isoformat() if scan.created_at else ""
        )
    )


@router.delete("/scans/{id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_scan(id: int, db: Session = Depends(get_db)):
    success = delete_scan(db, id)
    if not success:
        raise HTTPException(
            status_code=404,
            detail={"code": "SCAN_NOT_FOUND", "message": f"Scan with ID {id} not found"}
        )
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/images/{filename}")
def serve_image(filename: str, db: Session = Depends(get_db)):
    """
    Prevents path traversal: serves image only if filename strictly matches a scan row in the DB.
    """
    # Check if this filename exists in DB
    scan = db.query(Scan).filter(Scan.image_filename == filename).first()
    if not scan:
        raise HTTPException(
            status_code=404,
            detail={"code": "IMAGE_NOT_FOUND", "message": "Image not found"}
        )

    safe_path = (UPLOAD_DIR / filename).resolve()
    # Path traversal safety check
    if not str(safe_path).startswith(str(UPLOAD_DIR.resolve())):
        raise HTTPException(
            status_code=403,
            detail={"code": "ACCESS_DENIED", "message": "Invalid file path"}
        )

    if not safe_path.is_file():
        raise HTTPException(
            status_code=404,
            detail={"code": "IMAGE_NOT_FOUND", "message": "Image file is missing from storage"}
        )

    return FileResponse(path=safe_path, media_type="image/jpeg")
