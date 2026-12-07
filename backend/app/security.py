"""Authentication and role enforcement.

Production: Firebase ID tokens from the Authorization header, verified with
the Admin SDK. The role always comes from the backend user record, never from
the frontend.

Local / hybrid mode: a clearly-labelled dev token "dev:<email>" selects one
of the seeded dev users.  Dev tokens are accepted when either:
  • FIREBASE_SERVICE_ACCOUNT_PATH is not configured (pure local mode), or
  • DEV_MODE=true is explicitly set in the environment (lets you use Firestore
    + Cloudinary for storage while still logging in without Firebase Auth).
"""
from __future__ import annotations

import os

from fastapi import Depends, HTTPException, Request

from . import config
from .store import get_store, new_id, now

ROLES = ("hr_admin", "employee")

# Allow dev tokens even when Firebase Admin SDK is configured.
# Set DEV_MODE=true in .env when you want Firestore/Cloudinary storage
# but don't yet have Firebase Auth users created.
_DEV_MODE = os.environ.get("DEV_MODE", "").lower() in ("1", "true", "yes")


def _seed_dev_users() -> None:
    store = get_store()
    if not store.list("users"):
        for email, name, role in (
            ("hr@example.com", "HR Admin (dev)", "hr_admin"),
            ("employee@example.com", "Employee (dev)", "employee"),
        ):
            store.add("users", {"id": new_id("usr"), "uid": f"dev-{email.split('@')[0]}",
                                "email": email, "displayName": name, "role": role,
                                "department": "People", "isActive": True})


def get_current_user(request: Request) -> dict:
    auth = request.headers.get("authorization", "") or request.headers.get("Authorization", "")
    token = auth.removeprefix("Bearer ").strip()

    # ---- dev-token fast path (local mode OR DEV_MODE=true) ----------------
    # Check dev tokens first so they always work when DEV_MODE is on,
    # regardless of whether Firebase is configured.
    if (not config.firebase_enabled() or _DEV_MODE) and token.startswith("dev:") and "@" in token:
        _seed_dev_users()
        email = token.removeprefix("dev:").strip().lower()
        user = next((u for u in get_store().list("users")
                     if u.get("email", "").lower() == email), None)
        if user:
            return user
        raise HTTPException(401, f"Dev user '{email}' not found. "
                                 "Use hr@example.com or employee@example.com")

    if config.firebase_enabled():
        import firebase_admin
        from firebase_admin import auth as fb_auth

        if not token:
            raise HTTPException(401, "Missing Firebase ID token")
        try:
            decoded = fb_auth.verify_id_token(token)
        except Exception as e:  # invalid, expired, revoked
            raise HTTPException(401, f"Invalid token: {e}")
        email = decoded.get("email") or ""
        store = get_store()
        user = next((u for u in store.list("users") if u.get("email", "").lower() == email.lower()), None)
        if not user:
            # first login: create the profile with the default employee role;
            # only an existing hr_admin or the console can promote
            user = store.add("users", {"id": new_id("usr"), "uid": decoded["uid"], "email": email,
                                       "displayName": decoded.get("name", email), "role": "employee",
                                       "department": "", "isActive": True})
        if not user.get("isActive", True):
            raise HTTPException(403, "Account disabled")
        return user

    # ---- pure local dev mode (no Firebase configured) ----------------------
    _seed_dev_users()
    if token.startswith("dev:") and "@" in token:
        email = token.removeprefix("dev:").strip().lower()
        user = next((u for u in get_store().list("users")
                     if u.get("email", "").lower() == email), None)
        if user:
            return user
    raise HTTPException(401, "Not authenticated (dev mode: use 'dev:<email>' where email "
                             "is hr@example.com or employee@example.com)")


def require_role(*roles: str):
    def dep(user: dict = Depends(get_current_user)) -> dict:
        if user.get("role") not in roles:
            raise HTTPException(403, f"Requires role: {roles}")
        return user
    return dep


require_hr = require_role("hr_admin")
require_any_user = require_role("hr_admin", "employee")
