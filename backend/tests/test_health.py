from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert "data" in data
    assert data["data"]["status"] == "ok"
    assert "model_loaded" in data["data"]
    assert isinstance(data["data"]["model_loaded"], bool)
    assert "model_name" in data["data"]
