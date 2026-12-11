import os
from pathlib import Path
from dotenv import load_dotenv

# Base backend directory
BASE_DIR = Path(__file__).resolve().parent.parent

# Load .env if present
env_path = BASE_DIR / ".env"
load_dotenv(dotenv_path=env_path)

MAX_UPLOAD_MB: int = int(os.getenv("MAX_UPLOAD_MB", "5"))
ALLOWED_ORIGINS_RAW: str = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173")
ALLOWED_ORIGINS: list[str] = [origin.strip() for origin in ALLOWED_ORIGINS_RAW.split(",") if origin.strip()]

CONF_HIGH: float = float(os.getenv("CONF_HIGH", "0.70"))
CONF_LOW: float = float(os.getenv("CONF_LOW", "0.40"))

DATABASE_URL: str = os.getenv("DATABASE_URL", f"sqlite:///{BASE_DIR / 'plantcare.db'}")

upload_dir_env = os.getenv("UPLOAD_DIR", "uploads")
UPLOAD_DIR: Path = (BASE_DIR / upload_dir_env).resolve()
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MODEL_NAME: str = os.getenv("MODEL_NAME", "linkanjarad/mobilenet_v2_1.0_224-plant-disease-identification")
DISABLE_MODEL: bool = os.getenv("DISABLE_MODEL", "false").lower() in ("true", "1", "yes")

DATA_DIR: Path = Path(__file__).resolve().parent / "data"
