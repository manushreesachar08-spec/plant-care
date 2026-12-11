from fastapi import APIRouter
from app.schemas import HealthResponse, HealthData
from app.services.inference_service import is_model_loaded, get_model_name

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health", response_model=HealthResponse)
def get_health():
    return HealthResponse(
        data=HealthData(
            status="ok",
            model_loaded=is_model_loaded(),
            model_name=get_model_name()
        )
    )
