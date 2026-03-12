from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from models.sessions import Session as SessionBase, HourlyAttendanceRecord as AttendanceRecord
from dependencies import get_current_user, require_role, get_db
from datetime import datetime, timezone
from services.attendance_service import AttendanceService

router = APIRouter(prefix="/attendance", tags=["Attendance"])

@router.post("/sessions", status_code=status.HTTP_201_CREATED)
async def create_session(session: SessionBase, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Faculty or Admin creates a session for an hour."""
    db_session = await AttendanceService.create_session(db, session.dict())
    return {"id": db_session.id, "course_section_id": db_session.course_section_id, "created_by": db_session.created_by, "status": db_session.status}

@router.get("/sessions/{date}")
async def get_sessions(date: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Get all sessions for a given date (YYYY-MM-DD)."""
    sessions = await AttendanceService.list_sessions(db, date=date)
    return [{"id": s.id, "course_section_id": s.course_section_id, "created_by": s.created_by, "status": s.status, "is_frozen": s.is_frozen} for s in sessions]

@router.post("/mark", status_code=status.HTTP_200_OK)
async def mark_attendance(record: AttendanceRecord, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Teacher/Admin marks attendance for a student in a session."""
    is_frozen = await AttendanceService.is_session_frozen(db, record.session_id)
    if is_frozen:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Session is frozen. Contact Admin.")

    db_record = await AttendanceService.override_attendance(db, record.session_id, record.student_uid, record.status, user["uid"])
    return {"message": "Attendance marked successfully", "id": db_record.id}

@router.get("/status/{session_id}")
async def get_session_attendance(session_id: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Get all attendance records for a session."""
    records = await AttendanceService.list_attendance(db, session_id)
    return [{"id": r.id, "session_id": r.session_id, "student_id": r.student_id, "status": r.status, "check_in_at": r.check_in_at.isoformat() if r.check_in_at else None, "source": r.source} for r in records]

