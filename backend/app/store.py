"""Persistence: Firestore when configured, JSON-file store in local mode.

Both implementations expose the same tiny interface (add / get / update /
list / where), so the routers never know which one is live. Firestore's
server SDK bypasses security rules, so every write goes through the
authorized, audited API layer only.
"""
from __future__ import annotations

import json
import threading
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable

from . import config


def now() -> str:
    return datetime.now(timezone.utc).isoformat()


def new_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


class Store:
    """Interface both backends implement."""

    def add(self, collection: str, doc: dict) -> dict: ...
    def get(self, collection: str, doc_id: str) -> dict | None: ...
    def update(self, collection: str, doc_id: str, fields: dict) -> dict | None: ...
    def list(self, collection: str, where: Callable[[dict], bool] | None = None) -> list[dict]: ...
    def delete(self, collection: str, doc_id: str) -> bool: ...


class JSONStore(Store):
    def __init__(self, path: Path):
        self.path = path
        self.lock = threading.RLock()
        path.parent.mkdir(parents=True, exist_ok=True)
        if not path.exists():
            path.write_text("{}", encoding="utf-8")

    def _load(self) -> dict:
        raw = self.path.read_text(encoding="utf-8").strip()
        if not raw:
            return {}
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            # file may have been partially written; return a safe empty state
            return {}

    def _save(self, data: dict) -> None:
        # Atomic write: dump to a sibling .tmp then rename.
        # On Windows, Path.replace() raises PermissionError if any other thread
        # holds the target file open (even for reading).  We therefore hold the
        # instance lock for the entire read-modify-write cycle in every public
        # method, so the file is only open inside _load() which runs under that
        # same lock.  For the rename step we fall back to an overwrite when the
        # atomic rename fails (e.g. cross-device or still-locked by an external
        # process) rather than crashing.
        import os
        import tempfile

        text = json.dumps(data, indent=1, ensure_ascii=False)
        tmp_fd, tmp_path = tempfile.mkstemp(
            dir=self.path.parent, prefix=".store_", suffix=".tmp"
        )
        try:
            with os.fdopen(tmp_fd, "w", encoding="utf-8") as fh:
                fh.write(text)
            try:
                Path(tmp_path).replace(self.path)
            except (PermissionError, OSError):
                # Fallback: direct overwrite under the lock (still safe because
                # every writer holds self.lock and _load is called inside the same lock)
                self.path.write_text(text, encoding="utf-8")
                try:
                    Path(tmp_path).unlink(missing_ok=True)
                except OSError:
                    pass
        except Exception:
            try:
                Path(tmp_path).unlink(missing_ok=True)
            except OSError:
                pass
            raise

    def add(self, collection: str, doc: dict) -> dict:
        with self.lock:
            data = self._load()
            doc = dict(doc)
            doc.setdefault("id", new_id(collection))
            doc.setdefault("createdAt", now())
            data.setdefault(collection, []).append(doc)
            self._save(data)
            return doc

    def get(self, collection: str, doc_id: str) -> dict | None:
        with self.lock:
            return next((d for d in self._load().get(collection, []) if d.get("id") == doc_id), None)

    def update(self, collection: str, doc_id: str, fields: dict) -> dict | None:
        with self.lock:
            data = self._load()
            for i, d in enumerate(data.get(collection, [])):
                if d.get("id") == doc_id:
                    d.update(fields)
                    d["updatedAt"] = now()
                    self._save(data)
                    return d
        return None

    def list(self, collection: str, where=None) -> list[dict]:
        with self.lock:
            rows = list(self._load().get(collection, []))
        return [r for r in rows if not where or where(r)]

    def delete(self, collection: str, doc_id: str) -> bool:
        with self.lock:
            data = self._load()
            rows = data.get(collection, [])
            keep = [r for r in rows if r.get("id") != doc_id]
            if len(keep) == len(rows):
                return False
            data[collection] = keep
            self._save(data)
            return True


class FirestoreStore(Store):
    """Thin Firestore adapter (server SDK, Admin credentials)."""

    def __init__(self):
        import firebase_admin
        from firebase_admin import credentials, firestore

        cred = credentials.Certificate(config.FIREBASE_SERVICE_ACCOUNT)
        self._app = firebase_admin.get_app() if firebase_admin._apps else firebase_admin.initialize_app(cred)
        self.db = firestore.client()
        self._firestore = firestore

    def add(self, collection: str, doc: dict) -> dict:
        doc = dict(doc)
        doc.setdefault("id", new_id(collection))
        doc.setdefault("createdAt", now())
        self.db.collection(collection).document(doc["id"]).set(doc)
        return doc

    def get(self, collection: str, doc_id: str) -> dict | None:
        snap = self.db.collection(collection).document(doc_id).get()
        return snap.to_dict() if snap.exists else None

    def update(self, collection: str, doc_id: str, fields: dict) -> dict | None:
        ref = self.db.collection(collection).document(doc_id)
        fields = {**fields, "updatedAt": now()}
        ref.update(fields)
        snap = ref.get()
        return snap.to_dict() if snap.exists else None

    def list(self, collection: str, where=None) -> list[dict]:
        rows = [d.to_dict() for d in self.db.collection(collection).stream()]
        return [r for r in rows if not where or where(r)]

    def delete(self, collection: str, doc_id: str) -> bool:
        self.db.collection(collection).document(doc_id).delete()
        return True


def get_store() -> Store:
    global _STORE
    if _STORE is None:
        config.ensure_dirs()
        if config.firebase_enabled():
            _STORE = FirestoreStore()
        else:
            _STORE = JSONStore(config.DATA_DIR / "store.json")
    return _STORE


_STORE: Store | None = None
