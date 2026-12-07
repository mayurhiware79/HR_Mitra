"""Cloudinary storage for original policy documents.

Secrets stay on the backend; the frontend never sees an API key. When
Cloudinary is not configured, documents are stored on the backend filesystem
and served through an authorized local endpoint instead.

Local file URLs use a short-lived HMAC token so the browser can open them
without an Authorization header (browsers don't send custom headers for
window.open / anchor clicks).
"""
from __future__ import annotations

import hashlib
import hmac
import os
import time
from pathlib import Path

from . import config

# secret key for HMAC tokens — generated once per process, good enough for local dev
_LOCAL_SECRET = os.urandom(32)

# Cloudinary folder for all HR policy documents
CLOUDINARY_FOLDER = "hr_documents"


def checksum(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _make_token(name: str, ttl: int = 600) -> str:
    exp = int(time.time()) + ttl
    msg = f"{name}:{exp}".encode()
    sig = hmac.new(_LOCAL_SECRET, msg, hashlib.sha256).hexdigest()[:16]
    return f"{exp}.{sig}"


def verify_token(name: str, token: str) -> bool:
    try:
        exp_str, sig = token.split(".", 1)
        exp = int(exp_str)
    except (ValueError, AttributeError):
        return False
    if time.time() > exp:
        return False
    msg = f"{name}:{exp}".encode()
    expected = hmac.new(_LOCAL_SECRET, msg, hashlib.sha256).hexdigest()[:16]
    return hmac.compare_digest(expected, sig)


def _configure_cloudinary() -> None:
    """Apply Cloudinary credentials (call before every cloudinary operation)."""
    import cloudinary
    cloudinary.config(
        cloud_name=config.CLOUDINARY_CLOUD_NAME,
        api_key=config.CLOUDINARY_API_KEY,
        api_secret=config.CLOUDINARY_API_SECRET,
        secure=True,
    )


def upload_document(data: bytes, filename: str, resource_type: str = "raw") -> dict:
    """Store the original file in Cloudinary (or local fallback).

    Returns storage metadata dict — never contains API secrets.
    Cloudinary `public_id` includes the folder prefix, e.g. ``hr_documents/handbook``.
    """
    if config.cloudinary_enabled():
        import cloudinary.uploader

        _configure_cloudinary()

        stem = Path(filename).stem
        # unique public_id: folder/stem-<short-hash>
        short = hashlib.md5(data).hexdigest()[:8]
        public_id = f"{CLOUDINARY_FOLDER}/{stem}-{short}"

        res = cloudinary.uploader.upload(
            data,
            resource_type=resource_type,
            public_id=public_id,
            # authenticated delivery — only signed URLs work (never public)
            type="authenticated",
            overwrite=True,
            use_filename=False,
        )
        return {
            "provider": "cloudinary",
            "publicId": res["public_id"],        # e.g. hr_documents/handbook-abc12345
            "resourceType": res["resource_type"],
            "version": str(res.get("version", "")),
            "secureUrl": res.get("secure_url", ""),
            "bytes": res.get("bytes", len(data)),
            "format": res.get("format", Path(filename).suffix.lstrip(".")),
            "originalFilename": filename,
        }

    # ── local fallback ───────────────────────────────────────────────────────
    config.ensure_dirs()
    safe = Path(filename).name
    dest = config.STORAGE_DIR / safe
    i = 1
    while dest.exists():
        dest = config.STORAGE_DIR / f"{Path(safe).stem}-{i}{Path(safe).suffix}"
        i += 1
    dest.write_bytes(data)
    return {
        "provider": "local",
        "publicId": dest.name,
        "resourceType": "file",
        "version": "",
        "secureUrl": "",
        "bytes": len(data),
        "format": Path(filename).suffix.lstrip("."),
        "originalFilename": filename,
    }


def download_document(meta: dict) -> bytes | None:
    """Fetch the raw file bytes for a stored document.

    Used by the ingestion pipeline when it needs to (re-)extract a document
    that was stored on Cloudinary.  Returns ``None`` if the file cannot be
    retrieved.
    """
    if meta.get("provider") == "cloudinary" and config.cloudinary_enabled():
        import urllib.request

        _configure_cloudinary()
        try:
            url = generate_authorized_document_url(meta, ttl_seconds=120)
            with urllib.request.urlopen(url, timeout=30) as resp:  # noqa: S310
                return resp.read()
        except Exception as exc:
            raise RuntimeError(f"Cloudinary download failed: {exc}") from exc

    # local path
    p = local_file_path(meta.get("publicId", ""))
    if p and p.exists():
        return p.read_bytes()
    return None


def delete_document(meta: dict) -> bool:
    if meta.get("provider") == "cloudinary" and config.cloudinary_enabled():
        import cloudinary.api

        _configure_cloudinary()
        try:
            cloudinary.api.delete_resources(
                [meta.get("publicId", "")],
                resource_type=meta.get("resourceType", "raw"),
                type="authenticated",
            )
            return True
        except Exception:
            return False

    p = local_file_path(meta.get("publicId", ""))
    if p and p.exists():
        p.unlink()
        return True
    return False


def generate_authorized_document_url(meta: dict, ttl_seconds: int = 600) -> str:
    """Return a URL the browser can open directly (no Authorization header needed)."""
    if meta.get("provider") == "cloudinary" and config.cloudinary_enabled():
        import cloudinary.utils

        _configure_cloudinary()
        # private_download_url returns a time-limited authenticated URL
        return cloudinary.utils.private_download_url(
            meta.get("publicId", ""),
            meta.get("format", meta.get("resourceType", "raw")),
            resource_type=meta.get("resourceType", "raw"),
            type="authenticated",
            expires_at=int(time.time()) + ttl_seconds,
            attachment=False,
        )

    # Local: embed a signed token so the serve endpoint accepts unauthenticated GETs
    name = meta.get("publicId", "")
    token = _make_token(name, ttl=ttl_seconds)
    return f"/api/documents/file/{name}?token={token}"


def local_file_path(public_id: str) -> Path | None:
    p = config.STORAGE_DIR / Path(str(public_id)).name
    return p if p.exists() else None
