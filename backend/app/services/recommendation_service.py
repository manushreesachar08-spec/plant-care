import json
import logging
from typing import Dict, Any, List, Optional
from app.config import DATA_DIR

logger = logging.getLogger("plantcare.recommendations")

_RECOMMENDATIONS: Dict[str, Any] = {}

FALLBACK_REPORT_EN = {
    "plant_name": "Unknown Plant",
    "condition_name": "Unspecified Condition",
    "is_healthy": False,
    "description": "Signs may indicate an unidentified foliar condition. Further in-person observation is recommended.",
    "symptoms": [
        "Visual leaf discoloration or physical irregularity",
        "Atypical leaf texture or surface spotting"
    ],
    "prevention": [
        "Maintain good garden sanitation and remove rotting plant litter",
        "Avoid prolonged leaf wetness by watering at the soil base",
        "Ensure adequate plant spacing to allow ample sunlight and airflow"
    ],
    "management": [
        "Isolate or prune visibly damaged leaves using clean shears",
        "Avoid overhead irrigation during humid weather",
        "Consult your local agricultural extension service or Krishi Vigyan Kendra (KVK) for specialized advice"
    ],
    "care_tips": [
        "Monitor soil moisture and maintain balanced fertilization",
        "Keep records of symptom progression across consecutive weeks"
    ]
}

FALLBACK_REPORT_KN = {
    "plant_name": "ಅಪರಿಚಿತ ಸಸ್ಯ",
    "condition_name": "ಅನಿರ್ದಿಷ್ಟ ಸ್ಥಿತಿ",
    "is_healthy": False,
    "description": "ಲಕ್ಷಣಗಳು ಗುರುತಿಸಲಾಗದ ಎಲೆಯ ಸಮಸ್ಯೆಯನ್ನು ಸೂಚಿಸಬಹುದು. ತಜ್ಞರ ನೇರ ಪರಿಶೀಲನೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.",
    "symptoms": [
        "ಎಲೆಯ ಬಣ್ಣ ಬದಲಾವಣೆ ಅಥವಾ ಅಸಹಜ ವಿನ್ಯಾಸ",
        "ಎಲೆಯ ಮೇಲೆ ಗುರುತಿಸಲಾಗದ ಚುಕ್ಕೆಗಳು ಅಥವಾ ಕಲೆಗಳು"
    ],
    "prevention": [
        "ತೋಟದಲ್ಲಿ ಸ್ವಚ್ಛತೆ ಕಾಪಾಡಿ ಮತ್ತು ಒಣಗಿದ ಎಲೆಗಳನ್ನು ತೆಗೆದುಹಾಕಿ",
        "ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಬೀಳದಂತೆ ಬುಡಕ್ಕೆ ಮಾತ್ರ ನೀರುಣಿಸಿ",
        "ಗಿಡಗಳಿಗೆ ಸಾಕಷ್ಟು ಬಿಸಿಲು ಮತ್ತು ಗಾಳಿ ಸಿಗುವಂತೆ ನೋಡಿಕೊಳ್ಳಿ"
    ],
    "management": [
        "ರೋಗಪೀಡಿತ ಎಲೆಗಳನ್ನು ಕತ್ತರಿಸಿ ತೋಟದಿಂದ ಹೊರಹಾಕಿ",
        "ಆರ್ದ್ರ ವಾತಾವರಣದಲ್ಲಿ ಎಲೆಗಳ ಮೇಲೆ ನೀರು ಚಿಮುಕಿಸಬೇಡಿ",
        "ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗಾಗಿ ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ"
    ],
    "care_tips": [
        "ಮಣ್ಣಿನ ತೇವಾಂಶವನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ಸಮತೋಲಿತ ಗೊಬ್ಬರ ನೀಡಿ",
        "ರೋಗದ ಬದಲಾವಣೆಗಳನ್ನು ವಾರಕ್ಕೊಮ್ಮೆ ಗಮನಿಸಿ"
    ]
}

PHOTO_TIPS_EN = {
    "description": "A conclusive diagnosis could not be determined. Please retake the photo following the tips below or consult your local agriculture officer.",
    "symptoms": [
        "Image may be blurry, out of focus, or taken from too far away",
        "Lighting may be too harsh, backlit, or casting heavy shadows",
        "Leaf subject may be partially obscured or mixed with busy background"
    ],
    "prevention": [
        "Position the camera 4 to 8 inches away for a clear, close-up view",
        "Capture a single leaf showing clear symptoms against a neutral or plain background",
        "Take photos in bright, natural daylight without harsh direct sun glare"
    ],
    "management": [
        "Retake a clear, well-focused photo of a single symptomatic leaf",
        "Ensure the leaf fills most of the camera frame",
        "If problems persist, consult your local agricultural extension officer or Krishi Vigyan Kendra (KVK)"
    ],
    "care_tips": [
        "Inspect both upper and lower leaf surfaces for pests or webbing",
        "Observe neighboring plants to check if symptoms are isolated or widespread"
    ]
}

PHOTO_TIPS_KN = {
    "description": "ಖಚಿತ ರೋಗನಿರ್ಣಯವನ್ನು ನಿರ್ಧರಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ಸಲಹೆಗಳನ್ನು ಪಾಲಿಸಿ ಮತ್ತೊಂದು ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆಯಿರಿ ಅಥವಾ ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    "symptoms": [
        "ಚಿತ್ರವು ಮಸುಕಾಗಿರಬಹುದು ಅಥವಾ ತುಂಬಾ ದೂರದಿಂದ ತೆಗೆದಿರಬಹುದು",
        "ಬೆಳಕು ತುಂಬಾ ಮಬ್ಬಾಗಿರಬಹುದು ಅಥವಾ ನೆರಳು ಬಿದ್ದಿರಬಹುದು",
        "ಎಲೆಯು ಸ್ಪಷ್ಟವಾಗಿ ಕಾಣಿಸದೆ ಹಿನ್ನೆಲೆಯಲ್ಲಿ ಇತರ ವಸ್ತುಗಳು ಅಡ್ಡಿಯಾಗಿರಬಹುದು"
    ],
    "prevention": [
        "ಕ್ಯಾಮೆರಾವನ್ನು ೪ ರಿಂದ ೮ ಇಂಚು ಹತ್ತಿರವಿಟ್ಟು ಸ್ಪಷ್ಟವಾದ ಕ್ಲೋಸ್-ಅಪ್ ಫೋಟೋ ತೆಗೆಯಿರಿ",
        "ಸರಳ ಹಿನ್ನೆಲೆಯೊಂದಿಗೆ ಕೇವಲ ಒಂದೇ ಒಂದು ಎಲೆಯ ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಸೆರೆಹಿಡಿಯಿರಿ",
        "ನೈಸರ್ಗಿಕ ಹಗಲು ಬೆಳಕಿನಲ್ಲಿ ನೆರಳು ಬೀಳದಂತೆ ಫೋಟೋ ತೆಗೆಯಿರಿ"
    ],
    "management": [
        "ರೋಗ ಲಕ್ಷಣವಿರುವ ಎಲೆಯ ಮತ್ತೊಂದು ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದು ಪರೀಕ್ಷಿಸಿ",
        "ಎಲೆಯು ಕ್ಯಾಮೆರಾದ ಹೆಚ್ಚಿನ ಜಾಗವನ್ನು ಆವರಿಸುವಂತೆ ಫೋಕಸ್ ಮಾಡಿ",
        "ಸಮಸ್ಯೆ ಮುಂದುವರಿದರೆ ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ತೋಟಗಾರಿಕಾ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ"
    ],
    "care_tips": [
        "ಕೀಟಗಳು ಅಥವಾ ಬಲೆಗಳಿಗಾಗಿ ಎಲೆಯ ಕೆಳಭಾಗವನ್ನು ಸಹ ಪರಿಶೀಲಿಸಿ",
        "ತೋಟದ ಇತರ ಗಿಡಗಳಲ್ಲೂ ಇದೇ ಲಕ್ಷಣಗಳಿವೆಯೇ ಎಂದು ಗಮನಿಸಿ"
    ]
}


def load_recommendations():
    global _RECOMMENDATIONS
    rec_path = DATA_DIR / "recommendations.json"
    if rec_path.exists():
        try:
            with open(rec_path, "r", encoding="utf-8") as f:
                _RECOMMENDATIONS = json.load(f)
            logger.info(f"Loaded {len(_RECOMMENDATIONS)} recommendations from {rec_path}")
        except Exception as e:
            logger.error(f"Failed to load recommendations.json: {e}")
            _RECOMMENDATIONS = {}
    else:
        logger.warning(f"recommendations.json not found at {rec_path}")
        _RECOMMENDATIONS = {}


def check_missing_labels(model_labels: List[str]):
    """Logs any model label that has no corresponding entry in recommendations.json."""
    if not _RECOMMENDATIONS:
        load_recommendations()
    missing = [label for label in model_labels if label not in _RECOMMENDATIONS]
    if missing:
        logger.warning(f"Model labels without recommendation entries ({len(missing)}): {missing}")
    else:
        logger.info("All model labels successfully mapped in recommendations.json")


def get_recommendation(label: Optional[str], language: str = "en") -> Dict[str, Any]:
    """
    Returns curated advice for a model class label in en or kn.
    Falls back gracefully if the label or language is not found.
    """
    if not _RECOMMENDATIONS:
        load_recommendations()

    lang = language.lower() if language else "en"
    if lang not in ("en", "kn"):
        lang = "en"

    if not label or label not in _RECOMMENDATIONS:
        fallback = FALLBACK_REPORT_KN if lang == "kn" else FALLBACK_REPORT_EN
        return {
            "plant_name": fallback["plant_name"],
            "condition_name": fallback["condition_name"],
            "is_healthy": fallback["is_healthy"],
            "report": {
                "description": fallback["description"],
                "symptoms": fallback["symptoms"],
                "prevention": fallback["prevention"],
                "management": fallback["management"],
                "care_tips": fallback["care_tips"],
            }
        }

    entry = _RECOMMENDATIONS[label]
    plant_name = entry.get("plant_name_kn" if lang == "kn" else "plant_name", entry.get("plant_name"))
    condition_name = entry.get("condition_name_kn" if lang == "kn" else "condition_name", entry.get("condition_name"))
    is_healthy = entry.get("is_healthy", False)

    content = entry.get(lang) or entry.get("en") or {}

    return {
        "plant_name": plant_name,
        "condition_name": condition_name,
        "is_healthy": is_healthy,
        "report": {
            "description": content.get("description", ""),
            "symptoms": content.get("symptoms", []),
            "prevention": content.get("prevention", []),
            "management": content.get("management", []),
            "care_tips": content.get("care_tips", []),
        }
    }


def get_photo_tips(language: str = "en", status: str = "uncertain") -> Dict[str, Any]:
    """
    Returns standardized photo retake advice for uncertain and unsupported states.
    """
    lang = language.lower() if language else "en"
    if lang not in ("en", "kn"):
        lang = "en"

    tips = PHOTO_TIPS_KN if lang == "kn" else PHOTO_TIPS_EN
    
    if status == "unsupported":
        desc = (
            "ಚಿತ್ರದಲ್ಲಿ ಬೆಂಬಲಿತ ಸಸ್ಯದ ಎಲೆಯನ್ನು ಗುರುತಿಸಲು ಸಾಧ್ಯವಾಗಿಲ್ಲ. ಬೆಂಬಲಿತ ೧೪ ಬೆಳೆಗಳ ಸ್ಪಷ್ಟ ಎಲೆಯ ಫೋಟೋವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ."
            if lang == "kn"
            else "Could not recognise a supported plant leaf. Please upload a clear photo of a leaf from one of the 14 supported crops."
        )
    else:
        desc = tips["description"]

    return {
        "description": desc,
        "symptoms": tips["symptoms"],
        "prevention": tips["prevention"],
        "management": tips["management"],
        "care_tips": tips["care_tips"],
    }
