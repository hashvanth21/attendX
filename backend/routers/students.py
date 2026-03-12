from fastapi import APIRouter, HTTPException, Depends, status
from typing import List, Optional
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from dependencies import get_current_user, require_role, get_db
from services.student_service import StudentService

# Pydantic schemas built locally as models.users.Student does not map correctly to Postgres ORM creation
class StudentCreate(BaseModel):
    user_uid: str
    roll_no: str
    program: str
    year: int
    batch: str
    metadata_json: Optional[dict] = None

class StudentUpdate(BaseModel):
    program: Optional[str] = None
    year: Optional[int] = None
    batch: Optional[str] = None
    metadata_json: Optional[dict] = None

router = APIRouter(prefix="/students", tags=["Students"])


# ── /me MUST come before /{student_id} to avoid route shadowing ──────────────
@router.get("/me")
async def get_my_student_profile(user_context=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Student gets their own detailed profile."""
    # Look up by Firebase UID
    student_data = await StudentService.get_student_by_uid(db, user_context["uid"])

    if not student_data:
        raise HTTPException(status_code=404, detail="Student details not found")

    return {
        "status": "success",
        "data": {"uid": user_context["uid"], "roll_no": student_data.roll_no, "program": student_data.program, "batch": student_data.batch},
        "message": "Student profile fetched"
    }


@router.get("/")
async def list_students(user_context=Depends(require_role("teacher", "admin")), db: AsyncSession = Depends(get_db)):
    """Teacher or Admin: list all students."""
    students_models = await StudentService.get_all_students(db)

    students = []
    for s in students_models:
        students.append({
            "id": s.id,
            "user_uid": s.user_uid,
            "roll_no": s.roll_no,
            "program": s.program,
            "year": s.year,
            "batch": s.batch
        })

    return {"status": "success", "data": students, "message": "Students listed successfully"}


@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_student(student: StudentCreate, user_context=Depends(require_role("admin")), db: AsyncSession = Depends(get_db)):
    """Admin-only: Create a student record."""
    try:
        new_student = await StudentService.create_student(
            db=db,
            user_uid=student.user_uid,
            roll_no=student.roll_no,
            program=student.program,
            year=student.year,
            batch=student.batch,
            metadata_json=student.metadata_json
        )
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Could not create student. Ensure roll number and user_uid are unique. Error: {str(e)}",
        )

    return {
        "status": "success",
        "data": {"id": new_student.id, "roll_no": new_student.roll_no},
        "message": "Student created successfully"
    }


@router.get("/{student_id}")
async def get_student(student_id: str, user_context=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Get a student by ID. Teacher/Admin only."""
    student_data = await StudentService.get_student_with_user(db, student_id)

    if not student_data:
        raise HTTPException(status_code=404, detail="Student not found")

    return {
        "status": "success",
        "data": student_data,
        "message": "Student retrieved successfully"
    }


@router.put("/{student_id}")
async def update_student(
    student_id: str, student: StudentUpdate, user_context=Depends(require_role("admin")), db: AsyncSession = Depends(get_db)
):
    """Admin-only: Update student record."""
    update_data = student.dict(exclude_unset=True)
    updated = await StudentService.update_student(db, student_id, update_data)

    if not updated:
        raise HTTPException(status_code=404, detail="Student not found")

    return {
        "status": "success",
        "data": {"id": updated.id, "roll_no": updated.roll_no, "program": updated.program},
        "message": "Student updated successfully"
    }


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_student(student_id: str, user_context=Depends(require_role("admin")), db: AsyncSession = Depends(get_db)):
    """Admin-only: Delete a student."""
    success = await StudentService.delete_student(db, student_id)

    if not success:
        raise HTTPException(status_code=404, detail="Student not found")

    return {
        "status": "success",
        "data": None,
        "message": "Student deleted successfully"
    }
