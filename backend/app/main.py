"""FastAPI application entry point.

Run (local mode, no external services needed):
    uvicorn app.main:app --reload --port 8000

Production mode: set FIREBASE_SERVICE_ACCOUNT_PATH (Firestore + Auth) and the
CLOUDINARY_* variables; the same code paths then use the real services.
"""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import config
from .documents import router as documents_router
from .ingestion import CORPUS, seed_handbook
from .questions import router as questions_router


@asynccontextmanager
async def lifespan(application: FastAPI):
    # startup
    config.ensure_dirs()
    seed_handbook()
    yield
    # shutdown (nothing to clean up)


app = FastAPI(title="HR Mitra — VeriPolicy backend", version="1.0.0",
              lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173",
                   "http://localhost:5174", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents_router)
app.include_router(questions_router)


@app.get("/api/health")
def health():
    return {"ok": True, "documents": len(CORPUS.engines),
            "mode": "firebase+cloudinary" if config.firebase_enabled() else "local"}
