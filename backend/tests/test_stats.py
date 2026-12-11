from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_stats_endpoint():
    response = client.get("/api/stats")
    assert response.status_code == 200
    data = response.json()["data"]
    assert "total_scans" in data
    assert "healthy_count" in data
    assert "disease_count" in data
    assert "uncertain_count" in data
    assert "scans_per_day" in data
    assert len(data["scans_per_day"]) == 14
    assert "top_conditions" in data
    assert "recent" in data
