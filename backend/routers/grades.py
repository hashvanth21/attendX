from fastapi import APIRouter, HTTPException, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from models.grades import Grade as GradeSchema
from dependencies import get_current_user, require_role, get_db
from services.grade_service import GradeService

router = APIRouter(prefix="/grades", tags=["Grades"])

@router.get("/student/me")
async def get_my_grades(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Get all grades for the currently authenticated student."""
    grades = await GradeService.get_student_grades(db, user["uid"])
    return [{"id": g.id, "course_id": g.course_id, "student_uid": g.student_uid, "grade": g.grade, "score": g.score, "notes": g.notes, "status": g.status, "entered_by": g.entered_by, "published_at": g.published_at.isoformat() if g.published_at else None, "created_at": g.created_at.isoformat()} for g in grades]

@router.get("/{course_id}")
async def list_grades(course_id: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """List grades for a course. Students only see their own."""
    student_uid = user["uid"] if user.get("role", "student") == "student" else None
    grades = await GradeService.get_course_grades(db, course_id, student_uid)
    return [{"id": g.id, "course_id": g.course_id, "student_uid": g.student_uid, "grade": g.grade, "score": g.score, "notes": g.notes, "status": g.status, "entered_by": g.entered_by, "published_at": g.published_at.isoformat() if g.published_at else None, "created_at": g.created_at.isoformat()} for g in grades]

@router.post("/", status_code=201)
async def enter_grade(grade_data: GradeSchema, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Teacher/Admin: Enter a grade for a student."""
    grade_dict = grade_data.dict()
    grade_dict["entered_by"] = user["uid"]
    g = await GradeService.enter_grade(db, grade_dict)
    return {"id": g.id, "course_id": g.course_id, "student_uid": g.student_uid, "grade": g.grade, "status": g.status}

@router.patch("/{grade_id}/publish")
async def publish_grade(grade_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Publish a grade so the student can see it."""
    success = await GradeService.publish_grade(db, grade_id)
    if not success:
        raise HTTPException(status_code=404, detail="Grade not found")
    return {"message": "Grade published"}

@router.post("/bulk", status_code=201)
async def bulk_import_grades(grades: List[GradeSchema], db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    """Bulk import grades from a JSON array (frontend parses CSV → JSON)."""
    grade_dicts = []
    for gd in grades:
        d = gd.dict()
        d["entered_by"] = user["uid"]
        grade_dicts.append(d)
        
    count = await GradeService.bulk_import(db, grade_dicts)
    return {"message": f"{count} grades imported successfully"}
