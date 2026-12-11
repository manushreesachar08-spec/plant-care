from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from app.database import Base


def utc_now():
    return datetime.now(timezone.utc)


class Scan(Base):
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    image_filename = Column(String(255), nullable=False)
    predicted_class = Column(String(255), nullable=True)  # raw model label, null if unsupported
    plant_name = Column(String(255), nullable=True)
    condition_name = Column(String(255), nullable=True)
    is_healthy = Column(Boolean, nullable=True)
    confidence = Column(Float, nullable=True)  # 0..1
    status = Column(String(50), nullable=False)  # 'confident' | 'uncertain' | 'unsupported'
    top3_json = Column(Text, nullable=False)  # JSON list of {label, confidence}
    language = Column(String(10), nullable=False, default="en")
    created_at = Column(DateTime, nullable=False, default=utc_now)


class CareGuide(Base):
    __tablename__ = "care_guides"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    plant_name = Column(String(255), unique=True, nullable=False, index=True)
    content_en = Column(Text, nullable=False)  # JSON string
    content_kn = Column(Text, nullable=False)  # JSON string
    updated_at = Column(DateTime, nullable=True, default=utc_now, onupdate=utc_now)
