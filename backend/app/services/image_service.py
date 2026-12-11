import io
import uuid
from pathlib import Path
from PIL import Image, UnidentifiedImageError
from fastapi import HTTPException
from app.config import MAX_UPLOAD_MB, UPLOAD_DIR

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/pjpeg",
    "image/png",
    "image/x-png",
    "image/webp"
}


def validate_and_save_image(file_bytes: bytes, original_filename: str, content_type: str) -> tuple[str, Image.Image]:
    """
    Validates file size, extension, MIME type, Pillow integrity, and min 64x64 dimensions.
    Re-saves the image cleanly as a standard JPEG with a UUID filename to prevent traversal and corruption.
    Returns: (uuid_filename, PIL.Image object)
    """
    # 1. Size check
    max_bytes = MAX_UPLOAD_MB * 1024 * 1024
    if len(file_bytes) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail={"code": "FILE_TOO_LARGE", "message": f"File exceeds maximum allowed size of {MAX_UPLOAD_MB}MB"}
        )

    # 2. Extension check
    ext = Path(original_filename or "").suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail={"code": "INVALID_FILE_TYPE", "message": f"Invalid file extension '{ext}'. Allowed: .jpg, .jpeg, .png, .webp"}
        )

    # 3. MIME check (if provided by client)
    if content_type and content_type.lower() not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail={"code": "INVALID_FILE_TYPE", "message": f"Invalid file content type '{content_type}'. Allowed: image/jpeg, image/png, image/webp"}
        )

    # 4. Pillow integrity check
    try:
        image = Image.open(io.BytesIO(file_bytes))
        image.load()  # Fully decode to catch truncated or corrupted image data
    except (UnidentifiedImageError, OSError, Exception):
        raise HTTPException(
            status_code=422,
            detail={"code": "CORRUPT_IMAGE", "message": "Corrupted or unreadable image file"}
        )

    # 5. Dimension check (min 64x64)
    width, height = image.size
    if width < 64 or height < 64:
        raise HTTPException(
            status_code=422,
            detail={"code": "CORRUPT_IMAGE", "message": f"Image resolution ({width}x{height}) is too small. Minimum required is 64x64 pixels"}
        )

    # 6. Re-save cleanly with UUID filename (convert RGBA to RGB for JPEG)
    saved_filename = f"{uuid.uuid4().hex}.jpg"
    saved_path = UPLOAD_DIR / saved_filename

    rgb_image = image.convert("RGB")
    rgb_image.save(saved_path, format="JPEG", quality=90)

    return saved_filename, rgb_image
