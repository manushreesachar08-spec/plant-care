import logging
from typing import Optional, Dict, Any, List
import torch
import torch.nn.functional as F
from PIL import Image
from transformers import AutoModelForImageClassification, AutoImageProcessor, MobileNetV2ImageProcessor

from app.config import MODEL_NAME, CONF_HIGH, CONF_LOW, DISABLE_MODEL
from app.services.recommendation_service import check_missing_labels

logger = logging.getLogger("plantcare.inference")

_MODEL: Optional[Any] = None
_PROCESSOR: Optional[Any] = None
_MODEL_LOADED: bool = False
_ID2LABEL: Dict[int, str] = {}


def load_model() -> bool:
    """
    Loads model and processor once on startup and caches in module singleton.
    Reads class names from model.config.id2label.
    If fails or DISABLE_MODEL is set: logs it, sets _MODEL_LOADED=False, keeps server running.
    """
    global _MODEL, _PROCESSOR, _MODEL_LOADED, _ID2LABEL

    if DISABLE_MODEL:
        logger.warning("DISABLE_MODEL is True. Skipping AI model loading.")
        _MODEL_LOADED = False
        return False

    try:
        logger.info(f"Loading image classification model: {MODEL_NAME}")
        # Load model
        model = AutoModelForImageClassification.from_pretrained(MODEL_NAME)
        model.eval()

        # Load processor
        try:
            processor = AutoImageProcessor.from_pretrained(MODEL_NAME)
        except Exception:
            # Fallback directly to MobileNetV2ImageProcessor
            processor = MobileNetV2ImageProcessor.from_pretrained(MODEL_NAME)

        _MODEL = model
        _PROCESSOR = processor
        _ID2LABEL = model.config.id2label
        _MODEL_LOADED = True

        logger.info(f"Model loaded successfully with {len(_ID2LABEL)} labels.")

        # Check against recommendation labels
        check_missing_labels(list(_ID2LABEL.values()))
        return True
    except Exception as e:
        logger.error(f"Failed to load AI model '{MODEL_NAME}': {e}", exc_info=True)
        _MODEL = None
        _PROCESSOR = None
        _ID2LABEL = {}
        _MODEL_LOADED = False
        return False


def is_model_loaded() -> bool:
    return _MODEL_LOADED and _MODEL is not None and _PROCESSOR is not None


def get_model_name() -> str:
    return MODEL_NAME


def get_id2label() -> Dict[int, str]:
    return _ID2LABEL


def predict(image: Image.Image) -> Dict[str, Any]:
    """
    Performs inference on a decoded PIL Image.
    Returns:
    {
        "status": 'confident' | 'uncertain' | 'unsupported',
        "predicted_class": str or None,
        "confidence": float or None,
        "top3": list of {"label": str, "confidence": float}
    }
    """
    if not is_model_loaded():
        raise RuntimeError("MODEL_UNAVAILABLE")

    # Ensure RGB
    if image.mode != "RGB":
        image = image.convert("RGB")

    inputs = _PROCESSOR(images=image, return_tensors="pt")

    with torch.no_grad():
        outputs = _MODEL(**inputs)
        logits = outputs.logits
        probabilities = F.softmax(logits, dim=-1).squeeze(0)

    # Top-3 predictions
    top_k = min(3, len(probabilities))
    top_probs, top_indices = torch.topk(probabilities, k=top_k)

    top3: List[Dict[str, Any]] = []
    for prob, idx in zip(top_probs.tolist(), top_indices.tolist()):
        label_str = _ID2LABEL.get(idx, f"Class {idx}")
        top3.append({
            "label": label_str,
            "confidence": round(float(prob), 4)
        })

    top1 = top3[0] if top3 else {"label": "Unknown", "confidence": 0.0}
    top1_conf = top1["confidence"]
    top1_label = top1["label"]

    # Confidence logic based on env thresholds:
    # top1 >= CONF_HIGH (0.70) -> 'confident'
    # CONF_LOW (0.40) <= top1 < CONF_HIGH (0.70) -> 'uncertain'
    # top1 < CONF_LOW (0.40) -> 'unsupported'
    if top1_conf >= CONF_HIGH:
        status = "confident"
        predicted_class = top1_label
        confidence = top1_conf
    elif top1_conf >= CONF_LOW:
        status = "uncertain"
        predicted_class = top1_label
        confidence = top1_conf
    else:
        status = "unsupported"
        predicted_class = None
        confidence = None

    return {
        "status": status,
        "predicted_class": predicted_class,
        "confidence": confidence,
        "top3": top3
    }
