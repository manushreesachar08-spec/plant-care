import io
import pytest
from PIL import Image
from fastapi.testclient import TestClient
from app.main import app
from app.services import inference_service

client = TestClient(app)


def create_test_image(width=100, height=100, color=(34, 139, 34)):
    img = Image.new("RGB", (width, height), color=color)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    return buf


def test_diagnose_gif_rejected():
    # .gif -> 400 INVALID_FILE_TYPE
    img = Image.new("RGB", (100, 100), color=(0, 255, 0))
    buf = io.BytesIO()
    img.save(buf, format="GIF")
    buf.seek(0)

    response = client.post(
        "/api/diagnose",
        files={"file": ("leaf.gif", buf, "image/gif")}
    )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "INVALID_FILE_TYPE"


def test_diagnose_text_file_renamed_jpg():
    # text file renamed .jpg -> 422 CORRUPT_IMAGE
    fake_content = b"This is not a real image, just plain text."
    response = client.post(
        "/api/diagnose",
        files={"file": ("leaf.jpg", fake_content, "image/jpeg")}
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "CORRUPT_IMAGE"


def test_diagnose_file_too_large():
    # 6 MB file -> 413 FILE_TOO_LARGE
    large_content = b"A" * (6 * 1024 * 1024)
    response = client.post(
        "/api/diagnose",
        files={"file": ("large.jpg", large_content, "image/jpeg")}
    )
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "FILE_TOO_LARGE"


def test_diagnose_model_unavailable(monkeypatch):
    # Model not loaded (monkeypatch) -> 503 and scan is NOT saved
    monkeypatch.setattr(inference_service, "is_model_loaded", lambda: False)

    buf = create_test_image()
    response = client.post(
        "/api/diagnose",
        files={"file": ("leaf.jpg", buf, "image/jpeg")}
    )
    assert response.status_code == 503
    assert response.json()["error"]["code"] == "MODEL_UNAVAILABLE"


def test_diagnose_valid_image():
    if not inference_service.is_model_loaded():
        pytest.skip("AI model is not loaded in this environment")

    buf = create_test_image(width=224, height=224, color=(34, 139, 34))
    response = client.post(
        "/api/diagnose",
        files={"file": ("leaf.jpg", buf, "image/jpeg")},
        data={"language": "en"}
    )
    assert response.status_code == 201
    data = response.json()["data"]
    assert "id" in data
    assert "status" in data
    assert data["status"] in ("confident", "uncertain", "unsupported")
    assert "top3" in data
    assert len(data["top3"]) == 3
    assert "report" in data
    assert "description" in data["report"]
    assert "disclaimer" in data
