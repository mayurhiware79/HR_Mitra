"""Document management endpoints (HR-admin gated for mutations)."""
from __future__ import annotations

import threading

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse

from . import config
from .cloudinary_service import (checksum, delete_document,
                                 generate_authorized_document_url, local_file_path,
                                 upload_document)
from .ingestion import (CORPUS, process_document, publish_document,
                        refresh_corpus, seed_handbook)
from .security import get_current_user, require_any_user, require_hr
from .store import get_store, new_id, now

router = APIRouter(prefix="/api/documents", tags=["documents"])


def _audit(actor: dict, action: str, resource: str, resource_id: str) -> None:
    get_store().add("audit_logs", {"id": new_id("evt"), "actorId": actor.get("id"),
                                   "actorEmail": actor.get("email"), "action": action,
                                   "resourceType": resource, "resourceId": resource_id,
                                   "timestamp": now()})


@router.post("/upload")
async def upload_document_endpoint(
    file: UploadFile = File(...),
    title: str = Form(...),
    category: str = Form("General"),
    description: str = Form(""),
    effectiveDate: str = Form(""),
    documentId: str = Form(""),
    user: dict = Depends(require_hr),
):
    data = await file.read()
    if len(data) > config.MAX_UPLOAD_BYTES:
        raise HTTPException(413, "File too large")
    name = file.filename or "document"
    ext = "." + name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if ext not in config.ALLOWED_EXTENSIONS:
        raise HTTPException(415, f"Unsupported file type {ext}; allowed: "
                                 f"{sorted(config.ALLOWED_EXTENSIONS)}")

    store = get_store()
    meta = upload_document(data, name)
    doc = None
    was_published = False
    if documentId:
        doc = store.get("documents", documentId)
        if not doc:
            raise HTTPException(404, "documentId not found")
        was_published = doc.get("status") == "published"
        versions = store.list("document_versions",
                              where=lambda v: v.get("documentId") == documentId)
        version_number = len(versions) + 1
    else:
        version_number = 1

    # while a new version is under review, the document must not answer
    # employee questions (its citations would point at an unpublished draft)
    if was_published:
        CORPUS.remove(documentId)

    fields = {"title": title, "description": description, "category": category,
              "fileName": name, "fileType": file.content_type or "",
              "storage": meta, "uploadedBy": user.get("email"), "effectiveDate": effectiveDate,
              "processingStatus": "uploaded", "checksum": checksum(data),
              "errorMessage": "", "lastProcessedAt": None}
    if doc:  # new version of an existing policy
        doc = store.update("documents", doc["id"], {**fields, "status": "draft"})
    else:
        doc = store.add("documents", {"id": new_id("doc"), "status": "draft", **fields})

    ver = store.add("document_versions", {"documentId": doc["id"],
                                          "versionNumber": version_number,
                                          "effectiveDate": effectiveDate or now()[:10],
                                          "uploadedBy": user.get("email"), "status": "draft",
                                          "checksum": checksum(data)})
    store.update("documents", doc["id"], {"currentVersionId": ver["id"]})
    _audit(user, "document.upload", "document", doc["id"])

    threading.Thread(target=process_document, args=(doc["id"], ver["id"]),
                     daemon=True).start()
    return {"documentId": doc["id"], "versionId": ver["id"], "storage": {
        "provider": meta.get("provider")}, "status": "processing"}


@router.get("")
def list_documents(user: dict = Depends(require_any_user)):
    docs = get_store().list("documents")
    if user.get("role") != "hr_admin":
        docs = [d for d in docs if d.get("status") == "published"]
    for d in docs:
        d.pop("extractedMarkdown", None)
    return docs


@router.get("/stats")
def admin_stats(user: dict = Depends(require_hr)):
    docs = get_store().list("documents")
    jobs = get_store().list("processing_jobs")
    return {
        "totalDocuments": len(docs),
        "published": sum(1 for d in docs if d.get("status") == "published"),
        "draft": sum(1 for d in docs if d.get("status") == "draft"),
        "archived": sum(1 for d in docs if d.get("status") == "archived"),
        "failed": sum(1 for d in docs if d.get("processingStatus") == "failed"),
        "jobs": len(jobs),
        "failedJobs": sum(1 for j in jobs if j.get("status") == "failed"),
        "conversations": len(get_store().list("conversations")),
        "feedback": len(get_store().list("feedback")),
    }


@router.get("/{document_id}")
def get_document(document_id: str, user: dict = Depends(require_any_user)):
    doc = get_store().get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    # Employees can only view published documents
    if user.get("role") != "hr_admin" and doc.get("status") != "published":
        raise HTTPException(403, "document not published")
    md = doc.get("extractedMarkdown")
    return {**{k: v for k, v in doc.items() if k != "extractedMarkdown"},
            "hasMarkdown": bool(md)}


@router.get("/{document_id}/versions")
def get_versions(document_id: str, user: dict = Depends(require_any_user)):
    doc = get_store().get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    # Employees can only view versions of published documents
    if user.get("role") != "hr_admin" and doc.get("status") != "published":
        raise HTTPException(403, "document not published")
    return sorted(get_store().list("document_versions",
                                   where=lambda v: v.get("documentId") == document_id),
                  key=lambda v: v.get("versionNumber", 0))


@router.get("/{document_id}/status")
def get_status(document_id: str, user: dict = Depends(require_any_user)):
    doc = get_store().get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    # Employees can only view status of published documents
    if user.get("role") != "hr_admin" and doc.get("status") != "published":
        raise HTTPException(403, "document not published")
    jobs = get_store().list("processing_jobs",
                            where=lambda j: j.get("documentId") == document_id)
    latest = max(jobs, key=lambda j: j.get("createdAt", "")) if jobs else None
    return {"document": {k: doc.get(k) for k in
                          ("id", "title", "status", "processingStatus", "errorMessage",
                           "extractionWarnings", "sectionCount", "lastProcessedAt")},
            "job": latest}


@router.get("/{document_id}/markdown")
def get_markdown(document_id: str, user: dict = Depends(require_any_user)):
    doc = get_store().get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    if user.get("role") != "hr_admin" and doc.get("status") != "published":
        raise HTTPException(403, "document not published")
    md = doc.get("extractedMarkdown")
    if not md:
        raise HTTPException(409, "document not processed yet")
    return {"documentId": document_id, "title": doc.get("title"), "markdown": md}


@router.post("/{document_id}/publish")
def publish(document_id: str, user: dict = Depends(require_hr)):
    try:
        doc = publish_document(document_id)
    except ValueError as e:
        raise HTTPException(409, str(e))
    _audit(user, "document.publish", "document", document_id)
    refresh_corpus()
    return {"documentId": document_id, "status": doc.get("status")}


@router.post("/{document_id}/archive")
def archive(document_id: str, user: dict = Depends(require_hr)):
    store = get_store()
    doc = store.get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    doc = store.update("documents", document_id, {"status": "archived",
                                                   "processingStatus": "archived"})
    CORPUS.remove(document_id)
    _audit(user, "document.archive", "document", document_id)
    return {"documentId": document_id, "status": doc.get("status")}


@router.post("/{document_id}/reprocess")
def reprocess(document_id: str, user: dict = Depends(require_hr)):
    doc = get_store().get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    if doc.get("processingStatus") not in ("failed", "review_required", "published", "archived"):
        raise HTTPException(409, f"cannot reprocess from state {doc.get('processingStatus')}")
    threading.Thread(target=process_document,
                     args=(document_id, doc.get("currentVersionId")), daemon=True).start()
    _audit(user, "document.reprocess", "document", document_id)
    return {"documentId": document_id, "status": "processing"}


@router.delete("/{document_id}")
def delete_document_endpoint(document_id: str, user: dict = Depends(require_hr)):
    store = get_store()
    doc = store.get("documents", document_id)
    if not doc:
        raise HTTPException(404, "Document not found")
    
    # Remove from corpus if it's published
    CORPUS.remove(document_id)
    
    # Delete the physical file (Cloudinary or local)
    storage = doc.get("storage", {})
    try:
        delete_document(storage)
    except Exception as e:
        # Log but don't fail if file deletion fails
        print(f"Warning: Failed to delete file for document {document_id}: {e}")
    
    # Delete all versions
    versions = store.list("document_versions", where=lambda v: v.get("documentId") == document_id)
    for ver in versions:
        store.delete("document_versions", ver["id"])
    
    # Delete processing jobs
    jobs = store.list("processing_jobs", where=lambda j: j.get("documentId") == document_id)
    for job in jobs:
        store.delete("processing_jobs", job["id"])
    
    # Delete the document record
    store.delete("documents", document_id)
    
    _audit(user, "document.delete", "document", document_id)
    
    return {"success": True, "documentId": document_id, "message": "Document deleted successfully"}


@router.get("/{document_id}/view-url")
def view_url(document_id: str, user: dict = Depends(require_any_user)):
    doc = get_store().get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    if user.get("role") != "hr_admin" and doc.get("status") != "published":
        raise HTTPException(403, "document not published")
    url = generate_authorized_document_url(doc.get("storage", {}))
    return {"url": url, "fileName": doc.get("fileName"),
            "fileType": doc.get("fileType")}


@router.get("/{document_id}/stream")
def stream_document(document_id: str, user: dict = Depends(require_any_user)):
    """Proxy the original file through the backend so the browser can display it inline.

    Cloudinary authenticated download URLs redirect to a signed URL that sets
    Content-Disposition: attachment, which prevents inline PDF/iframe display.
    This endpoint fetches the bytes server-side and re-serves them with
    Content-Disposition: inline, so PDF.js and <iframe> can render them directly.
    """
    from fastapi.responses import Response
    from .cloudinary_service import download_document, local_file_path

    doc = get_store().get("documents", document_id)
    if not doc:
        raise HTTPException(404, "not found")
    if user.get("role") != "hr_admin" and doc.get("status") != "published":
        raise HTTPException(403, "document not published")

    storage = doc.get("storage", {})
    filename = doc.get("fileName", "document")

    try:
        data = download_document(storage)
    except Exception as e:
        raise HTTPException(502, f"Could not fetch document from storage: {e}")

    if data is None:
        raise HTTPException(404, "document file not found in storage")

    # Pick a correct Content-Type
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    media_types = {
        ".pdf":  "application/pdf",
        ".md":   "text/markdown; charset=utf-8",
        ".txt":  "text/plain; charset=utf-8",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
    media_type = media_types.get(ext, doc.get("fileType") or "application/octet-stream")

    # Serve inline — the browser renders it; it does NOT trigger a download
    safe_name = filename.replace('"', '_')
    headers = {
        "Content-Disposition": f'inline; filename="{safe_name}"',
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
    }
    return Response(content=data, media_type=media_type, headers=headers)


# local-mode file delivery. Accepts either:
#   • Authorization: Bearer <token>  (from API calls)
#   • ?token=<signed>               (for direct browser window.open / anchor clicks)
@router.get("/file/{name}")
def local_file(
    name: str,
    token: str | None = None,
    request: Request = None,
    user: dict | None = None,
):
    from .cloudinary_service import verify_token

    authed = False
    # 1) URL-signed token (browser direct open)
    if token and verify_token(name, token):
        authed = True
    # 2) Bearer token (API call)
    if not authed:
        try:
            from .security import get_current_user
            u = get_current_user(request)
            authed = u is not None
        except Exception:
            pass

    if not authed:
        raise HTTPException(401, "not authorized")

    # permission: published docs visible to any authenticated user
    if authed:
        docs = get_store().list(
            "documents",
            where=lambda d: (d.get("storage") or {}).get("publicId") == name)
        if not docs:
            raise HTTPException(404, "document not found")
        # if the user is an employee, the doc must be published
        if not token:  # Bearer path: check role
            try:
                from .security import get_current_user
                u = get_current_user(request)
                if u and u.get("role") != "hr_admin":
                    if not any(d.get("status") == "published" for d in docs):
                        raise HTTPException(403, "document not published")
            except HTTPException:
                raise
            except Exception:
                pass

    p = local_file_path(name)
    if not p:
        raise HTTPException(404, "file not found")

    # pick a reasonable media type
    suffix = p.suffix.lower()
    media = {
        ".pdf": "application/pdf",
        ".md": "text/markdown; charset=utf-8",
        ".txt": "text/plain; charset=utf-8",
        ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }.get(suffix, "application/octet-stream")

    return FileResponse(p, filename=p.name, media_type=media)
