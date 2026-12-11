from app.services import inference_service
from app.services.recommendation_service import get_recommendation, load_recommendations


def test_every_model_label_has_recommendation():
    load_recommendations()
    id2label = inference_service.get_id2label()

    if not id2label:
        # Load model if not loaded yet
        inference_service.load_model()
        id2label = inference_service.get_id2label()

    assert len(id2label) == 38, f"Expected 38 classes, got {len(id2label)}"

    for class_id, label in id2label.items():
        # Check English
        rec_en = get_recommendation(label, language="en")
        assert rec_en is not None, f"Missing recommendation for {label}"
        assert rec_en["plant_name"], f"Missing plant_name for {label}"
        assert rec_en["condition_name"], f"Missing condition_name for {label}"
        assert "report" in rec_en
        assert len(rec_en["report"]["description"]) > 10
        assert len(rec_en["report"]["symptoms"]) > 0
        assert len(rec_en["report"]["prevention"]) > 0
        assert len(rec_en["report"]["management"]) > 0
        assert len(rec_en["report"]["care_tips"]) > 0

        # Check Kannada
        rec_kn = get_recommendation(label, language="kn")
        assert rec_kn is not None, f"Missing Kannada recommendation for {label}"
        assert rec_kn["plant_name"], f"Missing Kannada plant_name for {label}"
        assert rec_kn["condition_name"], f"Missing Kannada condition_name for {label}"
        assert "report" in rec_kn
        assert len(rec_kn["report"]["description"]) > 5
        assert len(rec_kn["report"]["symptoms"]) > 0
        assert len(rec_kn["report"]["prevention"]) > 0
        assert len(rec_kn["report"]["management"]) > 0
        assert len(rec_kn["report"]["care_tips"]) > 0
