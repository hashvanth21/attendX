"""
Timetable Router — Schedule Management
Handles creating, updating, and fetching weekly timetable entries.
"""
from fastapi import APIRouter, HTTPException, Depends, status
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from models.timetable import TimetableEntry as TimetableEntrySchema
from services.timetable_service import TimetableService
from services.course_service import CourseService
from dependencies import get_current_user, require_role, get_db

router = APIRouter(prefix="/timetable", tags=["Timetable"])

@router.get("/")
async def list_timetable(
    section_id: Optional[str] = None,
    day: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    user=Depends(get_current_user),
):
    entries = await TimetableService.list_entries(db, section_id=section_id, day=day)
    return [{"id": e.id, "course_id": e.course_id, "section_id": e.section_id, "teacher_uid": e.teacher_uid, "day_of_week": e.day_of_week, "start_hour": e.start_hour, "end_hour": e.end_hour, "room": e.room, "type": e.type} for e in entries]

@router.get("/my")
async def get_my_timetable(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    uid = user["uid"]
    role = user.get("role", "student")

    section_ids = []
    if role == "student":
        sections = await CourseService.get_student_enrolled_sections(db, uid)
        section_ids = [s.id for s in sections]
    elif role == "teacher":
        sections = await CourseService.get_teacher_assigned_sections(db, uid)
        section_ids = [s.id for s in sections]
    else:
        # Admin — return all
        entries = await TimetableService.list_entries(db)
        return [{"id": e.id, "course_id": e.course_id, "section_id": e.section_id, "teacher_uid": e.teacher_uid, "day_of_week": e.day_of_week, "start_hour": e.start_hour, "end_hour": e.end_hour, "room": e.room, "type": e.type} for e in entries]

    if not section_ids:
        return []

    entries = await TimetableService.get_entries_by_sections(db, section_ids)
    
    results = []
    for e in entries:
        course = await CourseService.get_course_by_id(db, e.course_id)
        course_name = course.name if course else ""
        results.append({
            "id": e.id, 
            "course_id": e.course_id, 
            "section_id": e.section_id, 
            "teacher_uid": e.teacher_uid, 
            "day_of_week": e.day_of_week, 
            "start_hour": e.start_hour, 
            "end_hour": e.end_hour, 
            "room": e.room, 
            "type": e.type, 
            "course_name": course_name
        })

    day_order = {"Mon": 0, "Tue": 1, "Wed": 2, "Thu": 3, "Fri": 4, "Sat": 5}
    results.sort(key=lambda x: (day_order.get(x["day_of_week"], 9), x["start_hour"]))
    return results

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_timetable_entry(entry: TimetableEntrySchema, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    conflict = await TimetableService.check_conflict(db, entry.day_of_week, entry.start_hour, entry.room)
    if conflict:
        raise HTTPException(
            status_code=409,
            detail=f"Room {entry.room} is already booked for {entry.day_of_week} hour {entry.start_hour}",
        )

    db_entry = await TimetableService.create_entry(db, entry.dict())
    return {"id": db_entry.id, "course_id": db_entry.course_id, "section_id": db_entry.section_id, "teacher_uid": db_entry.teacher_uid, "day_of_week": db_entry.day_of_week, "start_hour": db_entry.start_hour, "end_hour": db_entry.end_hour, "room": db_entry.room, "type": db_entry.type}

@router.put("/{entry_id}")
async def update_timetable_entry(entry_id: str, entry: TimetableEntrySchema, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    db_entry = await TimetableService.get_entry_by_id(db, entry_id)
    if not db_entry:
        raise HTTPException(status_code=404, detail="Timetable entry not found")
        
    db_entry.course_id = entry.course_id
    db_entry.section_id = entry.section_id
    db_entry.teacher_uid = entry.teacher_uid
    db_entry.day_of_week = entry.day_of_week
    db_entry.start_hour = entry.start_hour
    db_entry.end_hour = entry.end_hour
    db_entry.room = entry.room
    db_entry.type = entry.type
    await db.commit()
    
    return {"message": "Timetable entry updated", "id": entry_id}

@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_timetable_entry(entry_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    success = await TimetableService.delete_entry(db, entry_id)
    if not success:
        raise HTTPException(status_code=404, detail="Timetable entry not found")
    return None
