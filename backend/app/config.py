"""Backend configuration: environment variables only, safe defaults for local dev."""
from __future__ import annotations

import os
from pathlib import Path

# Load .env from root directory so credentials are available before any import
_root_env = Path(__file__).resolve().parents[2] / ".env"
if _root_env.exists():
    try:
        for _line in _root_env.read_text(encoding="utf-8").splitlines():
            _line = _line.strip()
            if _line and not _line.startswith("#") and "=" in _line:
                _k, _, _v = _line.partition("=")
                _k = _k.strip()
                _v = _v.strip().strip('"').strip("'")
                if _k and _k not in os.environ:
                    os.environ[_k] = _v
    except Exception:
        pass

BACKEND_DIR = Path(__file__).resolve().parents[1]
ROOT = BACKEND_DIR.parent
DATA_DIR = Path(os.environ.get("APP_DATA_DIR", str(BACKEND_DIR / ".data")))
STORAGE_DIR = DATA_DIR / "files"

MAX_UPLOAD_BYTES = int(os.environ.get("MAX_UPLOAD_BYTES", 20 * 1024 * 1024))
ALLOWED_TYPES = {
    "application/pdf": ".pdf",
    "text/markdown": ".md",
    "text/plain": ".txt",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
}
ALLOWED_EXTENSIONS = {".pdf", ".md", ".txt", ".docx"}

# Resolve service account path: try as-is first, then relative to ROOT
_sa_raw = os.environ.get("FIREBASE_SERVICE_ACCOUNT_PATH", "")
if _sa_raw:
    _sa_path = Path(_sa_raw)
    if not _sa_path.is_absolute():
        # try relative to project root first
        _sa_root_rel = ROOT / _sa_raw
        _sa_backend_rel = BACKEND_DIR / _sa_raw
        if _sa_root_rel.exists():
            _sa_raw = str(_sa_root_rel)
        elif _sa_backend_rel.exists():
            _sa_raw = str(_sa_backend_rel)

FIREBASE_SERVICE_ACCOUNT = _sa_raw
FIREBASE_PROJECT_ID = os.environ.get("FIREBASE_PROJECT_ID", "")

CLOUDINARY_CLOUD_NAME = os.environ.get("CLOUDINARY_CLOUD_NAME", "")
CLOUDINARY_API_KEY = os.environ.get("CLOUDINARY_API_KEY", "")
CLOUDINARY_API_SECRET = os.environ.get("CLOUDINARY_API_SECRET", "")

# local mode: no Firebase and no Cloudinary configured -> JSON store + local files


def firebase_enabled() -> bool:
    return bool(FIREBASE_SERVICE_ACCOUNT and Path(FIREBASE_SERVICE_ACCOUNT).exists())


def cloudinary_enabled() -> bool:
    """True only when all three distinct Cloudinary credentials are present."""
    return bool(
        CLOUDINARY_CLOUD_NAME and CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET
        # guard against accidental copy-paste where cloud_name == api_key
        and CLOUDINARY_CLOUD_NAME != CLOUDINARY_API_KEY
    )


def ensure_dirs() -> None:
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    DATA_DIR.mkdir(parents=True, exist_ok=True)
