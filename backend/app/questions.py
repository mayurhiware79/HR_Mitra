"""Employee Q&A: conversations, the ask endpoint (with citations), feedback."""
from __future__ import annotations

import sys
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from . import config
from .ingestion import CORPUS
from .security import get_current_user, require_any_user
from .store import get_store, new_id, now

sys.path.insert(0, str(config.ROOT))

router = APIRouter(prefix="/api", tags=["questions"])


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)
    conversationId: str | None = None


class FeedbackRequest(BaseModel):
    messageId: str
    rating: int = Field(ge=1, le=2)  # 1 = helpful, 2 = not helpful
    comment: str = ""


@router.get("/auth/me")
def me(user: dict = Depends(get_current_user)):
    return {k: user.get(k) for k in
            ("id", "uid", "email", "displayName", "role", "department", "isActive")}


@router.post("/questions/ask")
def ask_question(req: AskRequest, user: dict = Depends(require_any_user)):
    question = req.question.strip()
    if len(question) < 3:
        raise HTTPException(422, "question too short")

    store = get_store()
    conv_id = req.conversationId
    if conv_id:
        conv = store.get("conversations", conv_id)
        if not conv or conv.get("userId") != user.get("id"):
            raise HTTPException(404, "conversation not found")
    else:
        conv = store.add("conversations", {"id": new_id("conv"), "userId": user.get("id"),
                                           "title": question[:60], "createdAt": now()})
        conv_id = conv["id"]

    # the challenge engine answers handbook questions; the corpus engine
    # answers across every published document (same validated machinery)
    result = CORPUS.ask(question)

    # if the winning document is the handbook, the challenge contract answer
    # is authoritative for the plain answer text
    first = (result.get("citations") or [{}])[0]
    if first.get("document_id") and _is_handbook(first["document_id"]):
        from assistant import answer as challenge_answer
        core = challenge_answer(question)
        if core.get("section"):
            result["answer"] = core["answer"]
            result["section"] = core["section"]

    msg = store.add("messages", {"id": new_id("msg"), "conversationId": conv_id,
                                 "userId": user.get("id"), "role": "assistant",
                                 "content": result["answer"],
                                 "citations": result.get("citations", []),
                                 "supported": result.get("supported", False),
                                 "question": question})
    store.update("conversations", conv_id, {"updatedAt": now()})
    return {"conversationId": conv_id, "messageId": msg["id"],
            "answer": result["answer"], "section": result.get("section"),
            "supported": result.get("supported", False),
            "citations": result.get("citations", [])}


def _is_handbook(doc_id: str) -> bool:
    doc = get_store().get("documents", doc_id) or {}
    return doc.get("source") == "handbook"


@router.get("/conversations")
def list_conversations(user: dict = Depends(require_any_user)):
    return sorted(get_store().list("conversations",
                                   where=lambda c: c.get("userId") == user.get("id")),
                 key=lambda c: c.get("updatedAt") or c.get("createdAt") or "", reverse=True)


@router.get("/conversations/{conversation_id}")
def get_conversation(conversation_id: str, user: dict = Depends(require_any_user)):
    conv = get_store().get("conversations", conversation_id)
    if not conv or conv.get("userId") != user.get("id"):
        raise HTTPException(404, "conversation not found")
    msgs = get_store().list("messages",
                            where=lambda m: m.get("conversationId") == conversation_id)
    msgs.sort(key=lambda m: m.get("createdAt") or "")
    return {"conversation": conv, "messages": msgs}


@router.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: str, user: dict = Depends(require_any_user)):
    store = get_store()
    conv = store.get("conversations", conversation_id)
    if not conv or conv.get("userId") != user.get("id"):
        raise HTTPException(404, "conversation not found")
    for m in store.list("messages", where=lambda m: m.get("conversationId") == conversation_id):
        store.delete("messages", m["id"])
    store.delete("conversations", conversation_id)
    return {"deleted": conversation_id}


@router.post("/feedback")
def feedback(req: FeedbackRequest, user: dict = Depends(require_any_user)):
    msg = get_store().get("messages", req.messageId)
    if not msg:
        raise HTTPException(404, "message not found")
    existing = get_store().list("feedback",
                                where=lambda f: f.get("messageId") == req.messageId
                                and f.get("userId") == user.get("id"))
    if existing:
        get_store().update("feedback", existing[0]["id"],
                           {"rating": req.rating, "comment": req.comment, "updatedAt": now()})
        return {"updated": existing[0]["id"]}
    fb = get_store().add("feedback", {"messageId": req.messageId, "userId": user.get("id"),
                                      "rating": req.rating, "comment": req.comment})
    return {"feedbackId": fb["id"]}
