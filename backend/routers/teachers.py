"""
Teachers Router — Teacher Profile & Schedule Management
Handles teacher CRUD, assigned classes, and schedule queries.
"""
from fastapi import APIRouter, HTTPException, Depends, status
from typing import List, Optional
from dependencies import get_current_user, require_role, get_db
from datetime import datetime

router = APIRouter(prefix="/teachers", tags=["Teachers"])


@router.get("/")
async def list_teachers(user=Depends(require_role("admin"))):
    """Admin-only: List all teachers."""
    db = get_db()
    docs = db.collection("users").where("role", "==", "teacher").stream()

    teachers = []
    for doc in docs:
        data = doc.to_dict()
        teachers.append({
            "uid": doc.id,
            "name": data.get("name", ""),
            "email": data.get("email", ""),
            "department": data.get("department", ""),
            "designation": data.get("designation", ""),
            "status": data.get("status", "active"),
        })
    return teachers


@router.get("/my/classes")
async def get_my_classes(user=Depends(require_role("teacher"))):
    """Teacher: Get list of today's assigned classes with student counts."""
    db = get_db()
    uid = user["uid"]
    today = datetime.now().strftime("%A")[:3]  # Mon, Tue, etc.

    # Get sections assigned to this teacher
    sections = list(
        db.collection("course_sections")
        .where("teacher_uid", "==", uid)
        .stream()
    )
    section_ids = [doc.id for doc in sections]
    section_map = {doc.id: doc.to_dict() for doc in sections}

    if not section_ids:
        return []

    # Get today's timetable entries for those sections
    results = []
    for i in range(0, len(section_ids), 10):
        batch = section_ids[i : i + 10]
        entries = db.collection("timetable").where(
            "section_id", "in", batch
        ).where("day_of_week", "==", today).stream()

        for entry_doc in entries:
            entry = entry_doc.to_dict()
            sec_data = section_map.get(entry.get("section_id"), {})

            # Get course name
            course_doc = db.collection("courses").document(
                entry.get("course_id", "")
            ).get()
            course_name = (
                course_doc.to_dict().get("name", "")
                if course_doc.exists
                else ""
            )

            results.append({
                "id": entry_doc.id,
                "course_id": entry.get("course_id"),
                "course_name": course_name,
                "section_id": entry.get("section_id"),
                "start_hour": entry.get("start_hour"),
                "end_hour": entry.get("end_hour"),
                "room": entry.get("room"),
                "type": entry.get("type"),
                "student_count": len(sec_data.get("students", [])),
            })

    results.sort(key=lambda x: x.get("start_hour", 0))
    return results


@router.get("/my/schedule")
async def get_my_schedule(user=Depends(require_role("teacher"))):
    """Teacher: Get full weekly schedule."""
    db = get_db()
    uid = user["uid"]

    sections = list(
        db.collection("course_sections")
        .where("teacher_uid", "==", uid)
        .stream()
    )
    section_ids = [doc.id for doc in sections]

    if not section_ids:
        return []

    results = []
    for i in range(0, len(section_ids), 10):
        batch = section_ids[i : i + 10]
        entries = db.collection("timetable").where(
            "section_id", "in", batch
        ).stream()

        for doc in entries:
            data = doc.to_dict()
            course_doc = db.collection("courses").document(
                data.get("course_id", "")
            ).get()
            course_name = (
                course_doc.to_dict().get("name", "")
                if course_doc.exists
                else ""
            )
            results.append({
                "id": doc.id,
                **data,
                "course_name": course_name,
            })

    day_order = {"Mon": 0, "Tue": 1, "Wed": 2, "Thu": 3, "Fri": 4, "Sat": 5}
    results.sort(
        key=lambda x: (
            day_order.get(x.get("day_of_week", "Mon"), 9),
            x.get("start_hour", 0),
        )
    )
    return results


@router.get("/{uid}")
async def get_teacher(uid: str, user=Depends(get_current_user)):
    """Get teacher profile details."""
    db = get_db()
    doc = db.collection("users").document(uid).get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Teacher not found")

    data = doc.to_dict()
    if data.get("role") != "teacher":
        raise HTTPException(status_code=404, detail="User is not a teacher")

    # Get assigned courses
    sections = list(
        db.collection("course_sections")
        .where("teacher_uid", "==", uid)
        .stream()
    )
    assigned_courses = []
    for sec in sections:
        sec_data = sec.to_dict()
        course_doc = db.collection("courses").document(
            sec_data.get("course_id", "")
        ).get()
        if course_doc.exists:
            assigned_courses.append({
                "course_id": course_doc.id,
                "course_name": course_doc.to_dict().get("name", ""),
                "section_id": sec.id,
                "student_count": len(sec_data.get("students", [])),
            })

    return {
        "uid": uid,
        "name": data.get("name", ""),
        "email": data.get("email", ""),
        "department": data.get("department", ""),
        "designation": data.get("designation", ""),
        "assigned_courses": assigned_courses,
    }


@router.put("/{uid}")
async def update_teacher(
    uid: str,
    name: Optional[str] = None,
    department: Optional[str] = None,
    designation: Optional[str] = None,
    user=Depends(require_role("admin")),
):
    """Admin-only: Update a teacher's profile."""
    db = get_db()
    user_ref = db.collection("users").document(uid)

    if not user_ref.get().exists:
        raise HTTPException(status_code=404, detail="Teacher not found")

    update_data = {"updated_at": datetime.now()}
    if name:
        update_data["name"] = name
    if department:
        update_data["department"] = department
    if designation:
        update_data["designation"] = designation

    if len(update_data) == 1:
        return {"message": "No changes provided"}

    user_ref.update(update_data)
    return {"message": "Teacher profile updated", "uid": uid}
