from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_care_guide_list():
    response = client.get("/api/care-guide?language=en")
    assert response.status_code == 200
    data = response.json()["data"]
    assert len(data) >= 14
    first = data[0]
    assert "plant_name" in first
    assert "overview" in first
    assert "care_instructions" in first
    assert "common_diseases" in first
    assert "prevention" in first


def test_care_guide_search():
    response = client.get("/api/care-guide?search=tomato&language=en")
    assert response.status_code == 200
    data = response.json()["data"]
    assert len(data) >= 1
    assert any("tomato" in item["plant_name"].lower() for item in data)


def test_care_guide_kannada():
    response = client.get("/api/care-guide?language=kn")
    assert response.status_code == 200
    data = response.json()["data"]
    assert len(data) >= 14
