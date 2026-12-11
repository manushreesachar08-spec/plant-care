from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.models import Scan
from app.services.scan_service import create_scan

client = TestClient(app)


def test_scans_empty_or_listing():
    response = client.get("/api/scans")
    assert response.status_code == 200
    data = response.json()["data"]
    assert "items" in data
    assert "total" in data
    assert "page" in data
    assert "page_size" in data


def test_scan_not_found():
    response = client.get("/api/scans/999999")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "SCAN_NOT_FOUND"


def test_scan_delete_and_missing_image():
    # Insert a test scan directly
    db = SessionLocal()
    try:
        scan = create_scan(
            db=db,
            image_filename="non_existent_file.jpg",
            predicted_class="Apple Scab",
            plant_name="Apple",
            condition_name="Apple Scab",
            is_healthy=False,
            confidence=0.85,
            status="confident",
            top3=[{"label": "Apple Scab", "confidence": 0.85}],
            language="en"
        )
        scan_id = scan.id
    finally:
        db.close()

    # Get scan -> image_missing should be True, image_url should be None
    res = client.get(f"/api/scans/{scan_id}")
    assert res.status_code == 200
    data = res.json()["data"]
    assert data["image_missing"] is True
    assert data["image_url"] is None
    assert data["plant_name"] == "Apple"

    # Delete scan -> 204
    del_res = client.delete(f"/api/scans/{scan_id}")
    assert del_res.status_code == 204

    # Getting deleted scan -> 404
    get_again = client.get(f"/api/scans/{scan_id}")
    assert get_again.status_code == 404


def test_scans_search_filter_sort():
    # Test valid query params
    res = client.get("/api/scans?search=apple&status=confident&sort=oldest&page=1&page_size=5")
    assert res.status_code == 200

    # Test invalid query params -> 400
    bad_res = client.get("/api/scans?page=0")
    assert bad_res.status_code == 400

    bad_sort = client.get("/api/scans?sort=invalid")
    assert bad_sort.status_code == 400
