import pytest
from app.database import engine, Base, SessionLocal
from app.routes.care_guide import seed_care_guides
from app.services.recommendation_service import load_recommendations
from app.services.inference_service import load_model


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    # Create all tables in SQLite test DB
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_care_guides(db)
    finally:
        db.close()
    load_recommendations()
    load_model()
    yield
