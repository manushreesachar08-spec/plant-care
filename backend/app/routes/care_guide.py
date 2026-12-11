import json
from pathlib import Path
from typing import Optional, List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import CareGuide
from app.schemas import CareGuideResponse, CareGuideItem
from app.config import DATA_DIR

router = APIRouter(prefix="/api", tags=["Care Guide"])


def seed_care_guides(db: Session):
    """Seed care_guides from data/care_guide.json at startup if empty."""
    count = db.query(CareGuide).count()
    if count > 0:
        return

    json_path = DATA_DIR / "care_guide.json"
    if not json_path.exists():
        return

    try:
        with open(json_path, "r", encoding="utf-8") as f:
            guides_data = json.load(f)

        for item in guides_data:
            content_en_str = json.dumps(item["content_en"]) if isinstance(item["content_en"], dict) else item["content_en"]
            content_kn_str = json.dumps(item["content_kn"]) if isinstance(item["content_kn"], dict) else item["content_kn"]
            
            cg = CareGuide(
                plant_name=item["plant_name"],
                content_en=content_en_str,
                content_kn=content_kn_str
            )
            db.add(cg)
        db.commit()
    except Exception as e:
        db.rollback()


@router.get("/care-guide", response_model=CareGuideResponse)
def get_care_guides(
    search: Optional[str] = Query(None),
    language: Optional[str] = Query("en"),
    db: Session = Depends(get_db)
):
    lang = (language or "en").lower()
    if lang not in ("en", "kn"):
        lang = "en"

    # Ensure table has seed data if empty
    seed_care_guides(db)

    guides = db.query(CareGuide).all()

    result_items: List[CareGuideItem] = []
    search_lower = search.strip().lower() if search else None

    # Kannada plant name mapping for display & search
    kn_plant_names = {
        "Apple": "ಸೇಬು (Apple)",
        "Blueberry": "ಬ್ಲೂಬೆರ್ರಿ (Blueberry)",
        "Cherry": "ಚೆರ್ರಿ (Cherry)",
        "Corn": "ಮೆಕ್ಕೆಜೋಳ (Corn)",
        "Grape": "ದ್ರಾಕ್ಷಿ (Grape)",
        "Orange": "ಕಿತ್ತಳೆ (Orange)",
        "Peach": "ಪೀಚ್ (Peach)",
        "Bell Pepper": "ದಪ್ಪ ಮೆಣಸಿನಕಾಯಿ / ಕ್ಯಾಪ್ಸಿಕಂ (Bell Pepper)",
        "Potato": "ಆಲೂಗಡ್ಡೆ (Potato)",
        "Raspberry": "ರಾಸ್ಪ್ಬೆರಿ (Raspberry)",
        "Soybean": "ಸೋಯಾಬೀನ್ (Soybean)",
        "Squash": "ಕುಂಬಳ / ಸೋರೆ (Squash)",
        "Strawberry": "ಸ್ಟ್ರಾಬೆರಿ (Strawberry)",
        "Tomato": "ಟೊಮೆಟೊ (Tomato)"
    }

    for g in guides:
        raw_content = g.content_kn if lang == "kn" else g.content_en
        try:
            content_dict = json.loads(raw_content)
        except Exception:
            content_dict = {}

        display_name = kn_plant_names.get(g.plant_name, g.plant_name) if lang == "kn" else g.plant_name

        # If search query is present, check against plant_name, display_name, and overview
        if search_lower:
            text_to_search = f"{g.plant_name} {display_name} {content_dict.get('overview', '')}".lower()
            if search_lower not in text_to_search:
                continue

        result_items.append(
            CareGuideItem(
                plant_name=display_name,
                overview=content_dict.get("overview", ""),
                care_instructions=content_dict.get("care_instructions", []),
                common_diseases=content_dict.get("common_diseases", []),
                prevention=content_dict.get("prevention", [])
            )
        )

    return CareGuideResponse(data=result_items)
