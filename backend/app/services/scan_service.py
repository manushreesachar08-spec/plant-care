import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy import desc, asc, or_, func
from sqlalchemy.orm import Session

from app.config import UPLOAD_DIR
from app.models import Scan


def is_image_missing(image_filename: Optional[str]) -> bool:
    if not image_filename:
        return True
    path = UPLOAD_DIR / image_filename
    return not path.is_file()


def get_image_url(image_filename: Optional[str]) -> Optional[str]:
    if not image_filename or is_image_missing(image_filename):
        return None
    return f"/api/images/{image_filename}"


def create_scan(
    db: Session,
    image_filename: str,
    predicted_class: Optional[str],
    plant_name: Optional[str],
    condition_name: Optional[str],
    is_healthy: Optional[bool],
    confidence: Optional[float],
    status: str,
    top3: List[Dict[str, Any]],
    language: str = "en"
) -> Scan:
    top3_json = json.dumps(top3)
    scan = Scan(
        image_filename=image_filename,
        predicted_class=predicted_class,
        plant_name=plant_name,
        condition_name=condition_name,
        is_healthy=is_healthy,
        confidence=confidence,
        status=status,
        top3_json=top3_json,
        language=language,
        created_at=datetime.now(timezone.utc)
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)
    return scan


def get_scans(
    db: Session,
    search: Optional[str] = None,
    status: Optional[str] = None,
    healthy: Optional[bool] = None,
    sort: str = "newest",
    page: int = 1,
    page_size: int = 10
) -> Tuple[List[Scan], int]:
    query = db.query(Scan)

    # Search filter (plant_name or condition_name)
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Scan.plant_name.ilike(search_term),
                Scan.condition_name.ilike(search_term)
            )
        )

    # Status filter
    if status:
        query = query.filter(Scan.status == status.strip().lower())

    # Healthy filter
    if healthy is not None:
        query = query.filter(Scan.is_healthy == healthy)

    # Total count before pagination
    total = query.count()

    # Sort
    if sort == "oldest":
        query = query.order_by(asc(Scan.created_at))
    else:
        query = query.order_by(desc(Scan.created_at))

    # Pagination
    offset = (page - 1) * page_size
    items = query.offset(offset).limit(page_size).all()

    return items, total


def get_scan_by_id(db: Session, scan_id: int) -> Optional[Scan]:
    return db.query(Scan).filter(Scan.id == scan_id).first()


def delete_scan(db: Session, scan_id: int) -> bool:
    scan = get_scan_by_id(db, scan_id)
    if not scan:
        return False

    filename = scan.image_filename
    db.delete(scan)
    db.commit()

    # Safely delete image file from disk (ignore if missing)
    if filename:
        try:
            file_path = UPLOAD_DIR / filename
            if file_path.is_file():
                file_path.unlink()
        except Exception:
            pass

    return True


def get_stats(db: Session) -> Dict[str, Any]:
    total_scans = db.query(Scan).count()
    healthy_count = db.query(Scan).filter(Scan.is_healthy == True).count()
    disease_count = db.query(Scan).filter(Scan.is_healthy == False).count()
    uncertain_count = db.query(Scan).filter(Scan.status == "uncertain").count()

    # Last 14 days scans per day
    now = datetime.now(timezone.utc)
    scans_per_day = []
    # Build a lookup for the last 14 calendar days
    for i in range(13, -1, -1):
        day_date = (now - timedelta(days=i)).strftime("%Y-%m-%d")
        scans_per_day.append({"date": day_date, "count": 0})

    # Group counts by date
    fourteen_days_ago = now - timedelta(days=14)
    recent_scans = db.query(Scan).filter(Scan.created_at >= fourteen_days_ago).all()
    date_counts = {}
    for s in recent_scans:
        if s.created_at:
            d_str = s.created_at.strftime("%Y-%m-%d")
            date_counts[d_str] = date_counts.get(d_str, 0) + 1

    for entry in scans_per_day:
        entry["count"] = date_counts.get(entry["date"], 0)

    # Top conditions (excluding healthy / unsupported / null condition_name)
    conditions = (
        db.query(Scan.condition_name, func.count(Scan.id).label("count"))
        .filter(Scan.condition_name != None)
        .filter(Scan.condition_name != "Healthy")
        .filter(Scan.condition_name != "ಆರೋಗ್ಯಕರ ಸ್ಥಿತಿ")
        .group_by(Scan.condition_name)
        .order_by(desc("count"))
        .limit(5)
        .all()
    )
    top_conditions = [{"name": c[0], "count": c[1]} for c in conditions]

    # Recent 5 scans
    recent_items = (
        db.query(Scan)
        .order_by(desc(Scan.created_at))
        .limit(5)
        .all()
    )

    return {
        "total_scans": total_scans,
        "healthy_count": healthy_count,
        "disease_count": disease_count,
        "uncertain_count": uncertain_count,
        "scans_per_day": scans_per_day,
        "top_conditions": top_conditions,
        "recent": recent_items
    }
