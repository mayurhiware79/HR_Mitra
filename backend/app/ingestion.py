"""Document ingestion: upload -> validate -> extract -> index -> review -> publish.

Every format is reduced to one canonical artifact: *extracted Markdown* with
`###` section headings (PDF/DOCX headings carry their page number). The
search/answer layer reuses the validated challenge engine
(assistant.parser + assistant.engine) on that Markdown, so employee answers
and citations behave exactly like the handbook answers.

A document only becomes searchable when it is published. Superseded versions
keep their text in history but are excluded from the active corpus.
"""
from __future__ import annotations

import re
import threading
import time
from pathlib import Path

from . import config
from .store import get_store, new_id, now

sys_path_root = str(config.ROOT)
import sys

if sys_path_root not in sys.path:
    sys.path.insert(0, sys_path_root)

from assistant.engine import HandbookEngine  # noqa: E402
from assistant.parser import parse_handbook  # noqa: E402

PIPELINE_STAGES = ["uploaded", "validating", "extracting", "indexing",
                   "review_required", "published", "failed", "archived"]


# ---------------------------------------------------------------- extraction
def extract_pdf(data: bytes, title: str = "Document") -> tuple[str, list[str]]:
    import fitz  # PyMuPDF

    warnings: list[str] = []
    doc = fitz.open(stream=data, filetype="pdf")
    md: list[str] = [f"# {title}", ""]
    sizes = []
    for page in doc:
        for b in page.get_text("dict")["blocks"]:
            for line in b.get("lines", []):
                for span in line.get("spans", []):
                    sizes.append(span["size"])
    med = sorted(sizes)[len(sizes) // 2] if sizes else 10
    for pno, page in enumerate(doc, start=1):
        page_text = page.get_text("blocks")
        for b in sorted(page_text, key=lambda x: (x[0], x[1])):
            x0, y0, x1, y1, text = b[0], b[1], b[2], b[3], (b[4] or "").strip()
            if not text:
                continue
            first_span = None
            d = page.get_text("dict", clip=fitz.Rect(x0, y0, x1, y1))
            for bl in d.get("blocks", []):
                for ln in bl.get("lines", []):
                    for sp in ln.get("spans", []):
                        if first_span is None:
                            first_span = sp
            size = (first_span or {}).get("size", med)
            if size >= 1.25 * med and len(text) < 90 and "\n" not in text:
                md += [f"### p{pno} {text}", ""]
            else:
                md += [text, ""]
        if not page.get_text().strip():
            md += [f"### p{pno} (empty page)", ""]
            warnings.append(f"page {pno} has no extractable text (scanned?)")
    if len("".join(md)) < 40:
        warnings.append("document appears to be empty or scanned; OCR required")
    doc.close()
    return "\n".join(md), warnings


def extract_docx(data: bytes) -> tuple[str, list[str]]:
    import io

    import docx

    d = docx.Document(io.BytesIO(data))
    title = d.core_properties.title or "Document"
    md: list[str] = [f"# {title}", ""]
    for para in d.paragraphs:
        style = (para.style.name or "").lower()
        text = para.text.strip()
        if not text:
            continue
        if "heading 1" in style:
            md += [f"## {text}", ""]
        elif "heading" in style:  # Heading 2..n
            md += [f"### {text}", ""]
        elif text.isupper() and len(text) < 80:
            md += [f"### {text.title()}", ""]
        else:
            md += [text, ""]
    for table in d.tables:
        header = [c.text.strip() for c in table.rows[0].cells]
        for row in table.rows[1:]:
            cells = [c.text.strip() for c in row.cells]
            md += ["| " + " | ".join(cells) + " |"]
        md += [""]
    return "\n".join(md), []


def extract_text(data: bytes, filename: str) -> str:
    text = data.decode("utf-8", "replace")
    lines = text.split("\n")
    md: list[str] = [f"# {Path(filename).stem}", ""]
    for line in lines:
        s = line.strip()
        if re.match(r"^\d+(\.\d+)*\.?\s+[A-Z]", s) and len(s) < 90:
            number = s.split()[0].rstrip(".")
            md += [f"### {number} {' '.join(s.split()[1:])}", ""]
        elif s and s == s.upper() and len(s) < 80:
            md += [f"### {s.title()}", ""]
        elif s:
            md += [s, ""]
    return "\n".join(md)


def extract(data: bytes, filename: str, ext: str) -> tuple[str, list[str]]:
    if ext == ".pdf":
        return extract_pdf(data)
    if ext == ".docx":
        return extract_docx(data)
    if ext == ".md":
        return data.decode("utf-8", "replace"), []
    if ext == ".txt":
        return extract_text(data, filename), []
    raise ValueError(f"unsupported extension {ext}")


# ------------------------------------------------------------------- corpus
class Corpus:
    """Engines for every published document + best-answer selection."""

    def __init__(self):
        self.lock = threading.RLock()
        self.engines: dict[str, HandbookEngine] = {}
        self.markdowns: dict[str, str] = {}

    def rebuild(self, doc_id: str, markdown: str) -> None:
        with self.lock:
            self.markdowns[doc_id] = markdown
            self.engines[doc_id] = HandbookEngine(markdown)

    def remove(self, doc_id: str) -> None:
        with self.lock:
            self.engines.pop(doc_id, None)
            self.markdowns.pop(doc_id, None)

    def ask(self, question: str) -> dict:
        with self.lock:
            engines = list(self.engines.items())
        store = get_store()
        best = None
        for doc_id, eng in engines:
            try:
                r = eng.ask(question)
            except Exception:
                continue
            if not r.supported:
                continue
            doc = store.get("documents", doc_id) or {}
            # rank: coverage first, then recency (newest effective policy wins
            # coverage ties — never an old/superseded doc), then retrieval score
            rank = (round(r.coverage, 2),
                    doc.get("effectiveDate") or doc.get("createdAt") or "",
                    r.score)
            if best is None or rank > best[0]:
                best = (rank, doc_id, r)
        if best is None:
            return {"answer": "The available policies do not cover this. Please ask HR.",
                    "supported": False, "citations": []}
        _, doc_id, r = best
        doc = get_store().get("documents", doc_id) or {}
        citations = []
        for c in r.citations:
            citations.append({
                "document_id": doc_id,
                "document_name": doc.get("title", "Document"),
                "version_id": doc.get("currentVersionId"),
                "section_id": c.section_id,
                "section_title": c.section_title,
                "section_label": c.section_label,
                "page_number": _page_of(c.section_label),
                "evidence_text": c.evidence_text,
                "start": c.start,
                "end": c.end,
                "kind": c.kind,
            })
        return {"answer": r.answer, "supported": r.supported, "citations": citations,
                "section": r.section}


def _page_of(label: str) -> int | None:
    m = re.search(r"\bp(\d+)", label or "")
    return int(m.group(1)) if m else None


CORPUS = Corpus()


def refresh_corpus() -> None:
    """Rebuild the active corpus from all published documents."""
    from .cloudinary_service import download_document, local_file_path

    store = get_store()
    for doc in store.list("documents", where=lambda d: d.get("status") == "published"):
        md = doc.get("extractedMarkdown")
        if md:
            CORPUS.rebuild(doc["id"], md)
            continue

        # Older pipeline entry without cached markdown — re-extract from storage
        meta = doc.get("storage", {})
        try:
            if meta.get("provider") == "cloudinary":
                data = download_document(meta)
                if data is None:
                    continue
                filename = meta.get("originalFilename") or doc.get("fileName", "document")
                ext = Path(filename).suffix.lower()
                md, _ = extract(data, filename, ext)
            else:
                p = local_file_path(meta.get("publicId", ""))
                if not p:
                    continue
                md, _ = extract(p.read_bytes(), p.name, p.suffix.lower())

            store.update("documents", doc["id"], {"extractedMarkdown": md})
            CORPUS.rebuild(doc["id"], md)
        except Exception:
            continue


# ------------------------------------------------------------------ pipeline
def process_document(doc_id: str, version_id: str) -> None:
    """Run the ingestion stages for one document version, updating the job.

    Works for both local and Cloudinary-stored files:
    - Local: reads from STORAGE_DIR directly.
    - Cloudinary: downloads via a short-lived signed URL, then extracts.
    """
    from .cloudinary_service import download_document, local_file_path

    store = get_store()
    doc = store.get("documents", doc_id)
    if not doc:
        return
    job = {"id": new_id("job"), "documentId": doc_id, "versionId": version_id,
           "currentStage": "validating", "status": "running", "progress": 10,
           "errorMessage": "", "createdAt": now()}
    store.add("processing_jobs", job)
    job_id = job["id"]

    def stage(name: str, progress: int):
        store.update("processing_jobs", job_id, {"currentStage": name, "progress": progress})

    try:
        meta = doc.get("storage", {})
        provider = meta.get("provider", "local")
        filename = meta.get("originalFilename") or doc.get("fileName", "document")
        ext = Path(filename).suffix.lower()

        stage("extracting", 30)
        if provider == "cloudinary":
            # Download the file bytes from Cloudinary for extraction
            data = download_document(meta)
            if data is None:
                raise RuntimeError("Could not download document from Cloudinary for processing")
        else:
            p = local_file_path(meta.get("publicId", ""))
            if not p:
                raise FileNotFoundError("original file missing from local storage")
            data = p.read_bytes()
            filename = p.name
            ext = p.suffix.lower()

        stage("extracting", 50)
        md, warnings = extract(data, filename, ext)

        stage("indexing", 70)
        parsed = parse_handbook(md)
        if not parsed.sections:
            raise ValueError("no sections could be extracted from the document")
        if len(md.strip()) < 40:
            raise ValueError("extracted text is empty")

        updates = {
            "extractedMarkdown": md,
            "extractionWarnings": warnings,
            "processingStatus": "review_required",
            "lastProcessedAt": now(),
            "sectionCount": len(parsed.sections),
        }
        store.update("documents", doc_id, updates)
        store.update("processing_jobs", job_id,
                     {"currentStage": "review_required", "status": "success", "progress": 100})
    except Exception as e:
        store.update("documents", doc_id, {"processingStatus": "failed",
                                            "errorMessage": str(e)[:500]})
        store.update("processing_jobs", job_id,
                     {"currentStage": "failed", "status": "failed", "progress": 100,
                      "errorMessage": str(e)[:500]})


def publish_document(doc_id: str) -> dict:
    """Activate the reviewed document; supersede the previous published one."""
    store = get_store()
    doc = store.get("documents", doc_id)
    if not doc or doc.get("processingStatus") != "review_required":
        raise ValueError("document must be successfully processed and awaiting review")
    md = doc.get("extractedMarkdown") or ""
    CORPUS.rebuild(doc_id, md)
    versions = store.list("document_versions", where=lambda v: v.get("documentId") == doc_id)
    for v in versions:
        if v.get("status") == "published":
            store.update("document_versions", v["id"], {"status": "superseded"})
    if doc.get("currentVersionId"):
        store.update("document_versions", doc["currentVersionId"], {"status": "published"})
    doc = store.update("documents", doc_id, {"status": "published", "processingStatus": "published"})
    return doc


def seed_handbook() -> None:
    """Ingest the generated handbook as the first published document.

    If Cloudinary is configured, the handbook file is uploaded there and the
    Firestore document links back to it.  Otherwise, a local copy is used.
    """
    from .cloudinary_service import upload_document as cloud_upload

    store = get_store()
    if store.list("documents", where=lambda d: d.get("source") == "handbook"):
        refresh_corpus()
        return
    hb = config.ROOT / "data" / "handbook.md"
    if not hb.exists():
        return
    text = hb.read_text(encoding="utf-8")
    import hashlib as _hl
    import shutil

    config.ensure_dirs()
    hb_bytes = hb.read_bytes()

    # Upload to Cloudinary when available; fall back to local copy
    storage_meta = cloud_upload(hb_bytes, "handbook.md", resource_type="raw")

    if storage_meta["provider"] == "local":
        # ensure the local copy sits in STORAGE_DIR (cloud_upload already wrote it)
        local_copy = config.STORAGE_DIR / "handbook.md"
        if not local_copy.exists():
            shutil.copy(hb, local_copy)

    doc = store.add("documents", {
        "id": new_id("doc"), "title": "Employee Handbook",
        "description": "Tarangini Softworks employee handbook (auto-ingested)",
        "category": "Handbook", "fileName": "handbook.md", "fileType": "text/markdown",
        "source": "handbook", "status": "published", "processingStatus": "published",
        "uploadedBy": "system", "effectiveDate": now()[:10],
        "storage": storage_meta,
        "extractedMarkdown": text, "sectionCount": 0, "extractionWarnings": [],
    })
    ver = store.add("document_versions", {"documentId": doc["id"],
                                          "versionNumber": 1, "effectiveDate": now()[:10],
                                          "uploadedBy": "system", "status": "published",
                                          "checksum": _hl.sha256(text.encode()).hexdigest()[:16]})
    store.update("documents", doc["id"], {"currentVersionId": ver["id"]})
    CORPUS.rebuild(doc["id"], text)
