from typing import Optional, List, Any
from pydantic import BaseModel, ConfigDict


# Standard Error Schemas
class ErrorDetail(BaseModel):
    code: str
    message: str


class ErrorResponse(BaseModel):
    error: ErrorDetail


# Standard Generic Data Response
class DataResponse(BaseModel):
    data: Any


# Health
class HealthData(BaseModel):
    status: str
    model_loaded: bool
    model_name: str


class HealthResponse(BaseModel):
    data: HealthData


# Top 3 prediction item
class Top3Item(BaseModel):
    label: str
    confidence: float


# Report schema
class DiagnosisReport(BaseModel):
    description: str
    symptoms: List[str] = []
    prevention: List[str] = []
    management: List[str] = []
    care_tips: List[str] = []


# Diagnose Data
class DiagnoseData(BaseModel):
    id: int
    image_url: Optional[str] = None
    image_missing: bool = False
    status: str  # 'confident' | 'uncertain' | 'unsupported'
    plant_name: Optional[str] = None
    condition_name: Optional[str] = None
    is_healthy: Optional[bool] = None
    confidence: Optional[float] = None
    top3: List[Top3Item] = []
    report: DiagnosisReport
    disclaimer: str
    created_at: str


class DiagnoseResponse(BaseModel):
    data: DiagnoseData


# Scan List Item
class ScanItem(BaseModel):
    id: int
    image_filename: str
    image_url: Optional[str] = None
    image_missing: bool = False
    plant_name: Optional[str] = None
    condition_name: Optional[str] = None
    is_healthy: Optional[bool] = None
    confidence: Optional[float] = None
    status: str
    language: str
    created_at: str

    model_config = ConfigDict(from_attributes=True)


class ScanListPagination(BaseModel):
    items: List[ScanItem]
    total: int
    page: int
    page_size: int


class ScanListResponse(BaseModel):
    data: ScanListPagination


# Scan Detail Data
class ScanDetailData(BaseModel):
    id: int
    image_filename: str
    image_url: Optional[str] = None
    image_missing: bool = False
    predicted_class: Optional[str] = None
    plant_name: Optional[str] = None
    condition_name: Optional[str] = None
    is_healthy: Optional[bool] = None
    confidence: Optional[float] = None
    status: str
    top3: List[Top3Item] = []
    report: DiagnosisReport
    language: str
    disclaimer: str
    created_at: str


class ScanDetailResponse(BaseModel):
    data: ScanDetailData


# Care Guide Item
class CareGuideItem(BaseModel):
    plant_name: str
    overview: str
    care_instructions: List[str] = []
    common_diseases: List[str] = []
    prevention: List[str] = []


class CareGuideResponse(BaseModel):
    data: List[CareGuideItem]


# Stats
class ScanPerDay(BaseModel):
    date: str
    count: int


class ConditionCount(BaseModel):
    name: str
    count: int


class StatsData(BaseModel):
    total_scans: int
    healthy_count: int
    disease_count: int
    uncertain_count: int
    scans_per_day: List[ScanPerDay]
    top_conditions: List[ConditionCount]
    recent: List[ScanItem]


class StatsResponse(BaseModel):
    data: StatsData
