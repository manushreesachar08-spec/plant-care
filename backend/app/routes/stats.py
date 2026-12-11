from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import StatsResponse, StatsData, ScanItem, ScanPerDay, ConditionCount
from app.services.scan_service import get_stats, is_image_missing

router = APIRouter(prefix="/api", tags=["Stats"])


@router.get("/stats", response_model=StatsResponse)
def fetch_stats(db: Session = Depends(get_db)):
    raw_stats = get_stats(db)

    recent_scan_items = []
    for s in raw_stats["recent"]:
        missing = is_image_missing(s.image_filename)
        recent_scan_items.append(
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

    return StatsResponse(
        data=StatsData(
            total_scans=raw_stats["total_scans"],
            healthy_count=raw_stats["healthy_count"],
            disease_count=raw_stats["disease_count"],
            uncertain_count=raw_stats["uncertain_count"],
            scans_per_day=[ScanPerDay(**spd) for spd in raw_stats["scans_per_day"]],
            top_conditions=[ConditionCount(**tc) for tc in raw_stats["top_conditions"]],
            recent=recent_scan_items
        )
    )
