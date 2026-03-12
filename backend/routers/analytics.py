from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from typing import List, Dict
from dependencies import get_current_user, require_role, get_db
from datetime import datetime, timedelta, timezone

from models.domain_models import User, Course, Session, HourlyAttendanceRecord

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/student/{uid}")
async def get_student_analytics(uid: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """
    Returns attendance % and breakdown for a student.
    Students can only view their own; teachers/admins can view any.
    """
    role = user.get("role", "student")
    if role == "student" and user["uid"] != uid:
        raise HTTPException(status_code=403, detail="Unauthorized to view other student analytics")

    # 1. Total sessions attended
    total_records = await db.scalar(select(func.count(HourlyAttendanceRecord.id)).where(HourlyAttendanceRecord.student_id == uid))
    
    # 2. Present count
    present_records = await db.scalar(select(func.count(HourlyAttendanceRecord.id)).where(
        HourlyAttendanceRecord.student_id == uid,
        HourlyAttendanceRecord.status == "present"
    ))

    # Note: True "percentage" also requires knowing the denominator of total sessions enrolled in that occurred
    # Assuming `total_records` corresponds to sessions that have occurred and were marked absent/present thus far.
    # We will compute based on records that exist for the student.
    
    total = total_records or 0
    present = present_records or 0
    percentage = (present / total * 100) if total > 0 else 0

    return {
        "uid": uid,
        "total_sessions": total,
        "present_sessions": present,
        "overall_percentage": round(percentage, 2),
        "status": "Warning" if percentage < 75 else "Good",
    }

@router.get("/admin/overview")
async def get_admin_overview(db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Get top-level stats for the Admin dashboard."""
    students_count = await db.scalar(select(func.count(User.uid)).where(User.role == "student")) or 0
    teachers_count = await db.scalar(select(func.count(User.uid)).where(User.role == "teacher")) or 0
    courses_count = await db.scalar(select(func.count(Course.id))) or 0

    return {
        "total_students": students_count,
        "total_teachers": teachers_count,
        "total_courses": courses_count,
        "system_status": "All systems operational",
    }

@router.get("/section/{section_id}")
async def get_section_analytics(section_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Average attendance for a class section."""
    session_count = await db.scalar(select(func.count(Session.id)).where(Session.course_section_id == section_id)) or 0

    return {
        "section_id": section_id,
        "session_count": session_count,
        "note": "Class analytics aggregation pending implementation",
    }

