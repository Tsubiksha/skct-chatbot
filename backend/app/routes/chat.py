import hashlib
import hmac
import json
import secrets
import time
import uuid
from collections import defaultdict, deque
from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from backend.auth import get_current_user
from backend.database import (
    create_conversation,
    get_conversations_by_user,
    get_conversation,
    delete_conversation,
    rename_conversation,
    add_message,
    get_messages,
    create_guest_session,
    get_guest_session,
    update_guest_session_activity,
    delete_guest_session,
    add_guest_message,
    get_guest_messages,
)
from backend.app.graph_sqlite.answer_service import answer_graph_question as _answer_fn

# Shim: wrap sync answer_graph_question as async for compatibility with existing route
async def graph_rag_query(question: str) -> dict:
    import asyncio
    return await asyncio.get_event_loop().run_in_executor(None, _answer_fn, question)

router = APIRouter(tags=["Chat Operations"])

class CreateConversationRequest(BaseModel):
    title: str = "New Chat"

class RenameConversationRequest(BaseModel):
    title: str

class MessagePostRequest(BaseModel):
    content: str

@router.post("/conversations")
async def create_new_conversation(
    req: CreateConversationRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    try:
        conv_id = create_conversation(current_user["id"], req.title)
        conv = get_conversation(conv_id, current_user["id"])
        return conv
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create conversation: {str(e)}")

@router.get("/conversations")
async def list_conversations(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    try:
        convs = get_conversations_by_user(current_user["id"])
        return convs
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list conversations: {str(e)}")

@router.delete("/conversations/{conv_id}")
async def delete_user_conversation(
    conv_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    success = delete_conversation(conv_id, current_user["id"])
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found or unauthorized")
    return {"success": True}

@router.patch("/conversations/{conv_id}")
async def rename_user_conversation(
    conv_id: int,
    req: RenameConversationRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    clean_title = req.title.strip()
    if not clean_title:
        raise HTTPException(status_code=400, detail="Conversation title cannot be empty")
    success = rename_conversation(conv_id, current_user["id"], clean_title)
    if not success:
        raise HTTPException(status_code=404, detail="Conversation not found or unauthorized")
    conv = get_conversation(conv_id, current_user["id"])
    return conv

@router.get("/conversations/{conv_id}/messages")
async def get_conversation_messages(
    conv_id: int,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    # Verify ownership
    conv = get_conversation(conv_id, current_user["id"])
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found or unauthorized")
    
    messages = get_messages(conv_id)
    return messages

@router.post("/conversations/{conv_id}/messages")
async def stream_assistant_message(
    conv_id: int,
    req: MessagePostRequest,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    # Verify ownership of the conversation
    conv = get_conversation(conv_id, current_user["id"])
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found or unauthorized")
    
    message_content = req.content
    if not message_content.strip():
        raise HTTPException(status_code=400, detail="Message content cannot be empty")

    async def event_generator():
        try:
            result = await graph_rag_query(message_content)
            cleaned_citations = [_format_source(source) for source in result.get("sources", [])]
            cleaned_graph = [_format_graph_row(row) for row in result.get("graph_context", [])]

            yield f"data: {json.dumps({'type': 'citations', 'citations': cleaned_citations})}\n\n"
            yield f"data: {json.dumps({'type': 'graph', 'graph': cleaned_graph})}\n\n"

            complete_text = result.get("answer") or "I could not find this information in the SKCT website data."
            for token in _stream_text_chunks(complete_text):
                yield f"data: {json.dumps({'type': 'token', 'text': token})}\n\n"

            add_message(conv_id, "user", message_content)
            add_message(
                conv_id, 
                "assistant", 
                complete_text, 
                sources=cleaned_citations, 
                graph_context=cleaned_graph
            )
            
            yield "data: [DONE]\n\n"
            
        except Exception as e:
            err_msg = f"[System Error during stream: {str(e)}]"
            yield f"data: {json.dumps({'type': 'token', 'text': err_msg})}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


def _format_source(source: Dict[str, Any]) -> Dict[str, Any]:
    lowered_text = (source.get("chunk_text") or source.get("snippet") or "").lower()
    dept_tag = "General"
    for full_name, keywords in {
        "CSE": ["cse", "computer science", "computer engineering"],
        "AIDS": ["aids", "ai & ds", "ai and ds", "artificial intelligence"],
        "ECE": ["ece", "electronics and communication"],
        "EEE": ["eee", "electrical and electronics"],
        "IT": ["it", "information technology"],
        "Civil": ["civil engineering", "civil"],
        "Mechanical": ["mechanical engineering", "mechanical"],
    }.items():
        if any(keyword in lowered_text for keyword in keywords):
            dept_tag = full_name
            break

    raw_score = source.get("score", source.get("confidence", 0))
    try:
        numeric_score = float(raw_score)
        score = int(numeric_score * 100) if numeric_score <= 1 else int(numeric_score)
    except (TypeError, ValueError):
        score = 0

    return {
        "title": source.get("title", "SKCT Website Page"),
        "url": source.get("url", "https://skct.edu.in"),
        "score": max(0, min(100, score)),
        "rank": source.get("rank"),
        "supporting_chunks": source.get("supporting_chunks", 1),
        "department": dept_tag,
        "snippet": (source.get("chunk_text") or source.get("snippet") or "")[:400],
    }


def _format_graph_row(row: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "source_name": row.get("source_name"),
        "relationship_type": row.get("relation_type") or row.get("relationship_type"),
        "target_name": row.get("target_name"),
    }


def _stream_text_chunks(text: str, chunk_size: int = 80):
    for index in range(0, len(text), chunk_size):
        yield text[index:index + chunk_size]


# ── Anonymous Guest Session Endpoints (Rate-Limited & Secret-Isolated) ────────

_GUEST_RATE_BUCKETS: Dict[str, deque] = defaultdict(deque)
_GUEST_MAX_REQUESTS_PER_MIN = 15
_GUEST_SESSION_CREATES_PER_MIN = 20
_GUEST_MAX_QUESTION_LEN = 1000


def _enforce_rate_limit(bucket_key: str, limit: int, window_seconds: int = 60) -> None:
    now = time.monotonic()
    q = _GUEST_RATE_BUCKETS[bucket_key]
    while q and (now - q[0]) > window_seconds:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many questions sent in a short time. Please wait a moment and try again.",
        )
    q.append(now)


def _hash_guest_secret(secret: str) -> str:
    return hashlib.sha256(secret.encode("utf-8")).hexdigest()


def _verify_guest_session(session_id: str, guest_secret: Optional[str]) -> Dict[str, Any]:
    if not guest_secret:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Guest session credentials are required.",
        )
    session = get_guest_session(session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Guest session not found or expired.",
        )
    expected_hash = session["secret_hash"]
    provided_hash = _hash_guest_secret(guest_secret)
    if not hmac.compare_digest(expected_hash, provided_hash):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Invalid guest session credentials.",
        )
    return session


class GuestSessionCreateRequest(BaseModel):
    title: str = "SKCT Guest Chat"


@router.post("/guest/session")
async def create_anonymous_guest_session(
    request: Request,
    req: Optional[GuestSessionCreateRequest] = None,
):
    client_ip = request.client.host if request.client else "unknown"
    _enforce_rate_limit(f"guest-create:{client_ip}", _GUEST_SESSION_CREATES_PER_MIN)

    session_id = str(uuid.uuid4())
    guest_secret = secrets.token_urlsafe(24)
    title = ((req.title if req else "SKCT Guest Chat") or "SKCT Guest Chat").strip()[:120]
    created = create_guest_session(
        session_id=session_id,
        secret_hash=_hash_guest_secret(guest_secret),
        title=title,
    )
    return {
        "session_id": created["session_id"],
        "guest_secret": guest_secret,
        "title": created["title"],
        "created_at": created["created_at"],
    }


@router.get("/guest/sessions/{session_id}/messages")
async def list_guest_session_messages(
    session_id: str,
    x_guest_secret: Optional[str] = Header(default=None, alias="X-Guest-Secret"),
):
    _verify_guest_session(session_id, x_guest_secret)
    return get_guest_messages(session_id)


@router.delete("/guest/sessions/{session_id}")
async def remove_guest_session(
    session_id: str,
    x_guest_secret: Optional[str] = Header(default=None, alias="X-Guest-Secret"),
):
    _verify_guest_session(session_id, x_guest_secret)
    delete_guest_session(session_id)
    return {"success": True}


@router.post("/guest/sessions/{session_id}/messages")
async def stream_guest_assistant_message(
    session_id: str,
    req: MessagePostRequest,
    request: Request,
    x_guest_secret: Optional[str] = Header(default=None, alias="X-Guest-Secret"),
):
    session = _verify_guest_session(session_id, x_guest_secret)

    client_ip = request.client.host if request.client else "unknown"
    _enforce_rate_limit(f"guest-msg:{client_ip}", _GUEST_MAX_REQUESTS_PER_MIN)
    _enforce_rate_limit(f"guest-sess:{session_id}", _GUEST_MAX_REQUESTS_PER_MIN)

    message_content = (req.content or "").strip()
    if not message_content:
        raise HTTPException(status_code=400, detail="Please enter a question.")
    if len(message_content) > _GUEST_MAX_QUESTION_LEN:
        raise HTTPException(
            status_code=400,
            detail=f"Question is too long (maximum {_GUEST_MAX_QUESTION_LEN} characters).",
        )

    # Update title from first question if still generic
    if session.get("title") in ("SKCT Guest Chat", "New Chat", ""):
        update_guest_session_activity(session_id, title=message_content[:60])
    else:
        update_guest_session_activity(session_id)

    async def guest_event_generator():
        try:
            result = await graph_rag_query(message_content)
            cleaned_citations = [_format_source(source) for source in result.get("sources", [])]
            cleaned_graph = [_format_graph_row(row) for row in result.get("graph_context", [])]

            yield f"data: {json.dumps({'type': 'citations', 'citations': cleaned_citations})}\n\n"
            yield f"data: {json.dumps({'type': 'graph', 'graph': cleaned_graph})}\n\n"

            complete_text = result.get("answer") or "I could not find this information in the SKCT website data."
            for token in _stream_text_chunks(complete_text):
                yield f"data: {json.dumps({'type': 'token', 'text': token})}\n\n"

            add_guest_message(session_id, "user", message_content)
            add_guest_message(
                session_id,
                "assistant",
                complete_text,
                sources=cleaned_citations,
                graph_context=cleaned_graph,
            )

            yield "data: [DONE]\n\n"
        except Exception as e:
            err_msg = f"Unable to complete your request right now: {str(e)}"
            yield f"data: {json.dumps({'type': 'token', 'text': err_msg})}\n\n"
            yield "data: [DONE]\n\n"

    return StreamingResponse(guest_event_generator(), media_type="text/event-stream")
