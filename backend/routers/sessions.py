"""
Sessions Router — Attendance Session Management
Manages creating, starting/stopping, checkin, override, and unfreeze of sessions.
"""
from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from models.sessions import Session, HourlyAttendanceRecord
from dependencies import get_current_user, require_role, get_db
from services.qr_service import generate_session_qr
from services.audit_service import log_action
from services.attendance_service import AttendanceService
from datetime import datetime, timedelta, timezone
import uuid

router = APIRouter(prefix="/sessions", tags=["Sessions"])

@router.get("/", response_model=List[dict])
async def list_sessions(date: Optional[str] = None, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    sessions = await AttendanceService.list_sessions(db, date=date)
    return [{"id": s.id, "course_section_id": s.course_section_id, "status": s.status, "date": s.date} for s in sessions]

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_session(session_data: Session, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Teacher creates a scheduled session. Returns QR code for check-in."""
    db_session = await AttendanceService.create_session(db, session_data.dict())
    qr = generate_session_qr(db_session.id)
    return {"id": db_session.id, "course_section_id": db_session.course_section_id, "qr_code": qr}

@router.patch("/{session_id}/start")
async def start_session(session_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    success = await AttendanceService.update_session_status(db, session_id, {"status": "active", "started_at": datetime.now(timezone.utc)})
    if not success:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session started"}

@router.patch("/{session_id}/stop")
async def stop_session(session_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    success = await AttendanceService.update_session_status(db, session_id, {"status": "ended", "ended_at": datetime.now(timezone.utc)})
    if not success:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session ended"}

@router.post("/{session_id}/checkin")
async def checkin(session_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("student"))):
    """Student checks in to an active session."""
    session = await AttendanceService.get_session(db, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    if session.status == "ended" and session.end_time:
        if datetime.now(timezone.utc) > session.end_time.replace(tzinfo=timezone.utc) + timedelta(hours=5):
            raise HTTPException(status_code=423, detail="Attendance frozen (5-hour limit)")

    if session.status != "active":
        raise HTTPException(status_code=400, detail="Session is not active")

    await AttendanceService.log_check_in(db, session_id, user["uid"])
    return {"message": "Check-in successful"}

@router.patch("/{session_id}/override")
async def override_attendance(session_id: str, student_uid: str, req_status: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Teacher/Admin manually overrides a student's attendance."""
    record = await AttendanceService.override_attendance(db, session_id, student_uid, req_status, user["uid"])
    await log_action(db, user["uid"], "OVERRIDE_ATTENDANCE", record.id, {"new_status": req_status})
    return {"message": f"Attendance for {student_uid} updated to {req_status}"}

@router.patch("/{session_id}/unfreeze")
async def unfreeze_session(session_id: str, reason: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Admin only: Unfreezes a session for late edits."""
    success = await AttendanceService.unfreeze_session(db, session_id)
    if not success:
        raise HTTPException(status_code=404, detail="Session not found")
    await log_action(db, user["uid"], "UNFREEZE_SESSION", session_id, {"reason": reason})
    return {"message": "Session unfrozen successfully"}

@router.get("/{session_id}/status")
async def get_session_status(session_id: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Get the current status of a session."""
    session = await AttendanceService.get_session(db, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"id": session.id, "status": session.status, "is_frozen": session.is_frozen}
