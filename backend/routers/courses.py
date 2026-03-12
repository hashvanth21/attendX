"""
Courses Router — Course & Section Management
Handles CRUD for courses, section creation, and student enrollment.
"""
from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from models.courses import Course as CourseSchema, CourseSection as CourseSectionSchema
from services.course_service import CourseService
from dependencies import get_current_user, require_role, get_db

router = APIRouter(prefix="/courses", tags=["Courses"])

@router.get("/")
async def list_courses(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """List all courses. Available to all authenticated users."""
    courses = await CourseService.list_courses(db)
    return [{"id": c.id, "code": c.code, "name": c.name, "department": c.department, "credits": c.credits} for c in courses]

@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_course(course: CourseSchema, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Admin-only: Create a new course."""
    existing = await CourseService.get_course_by_code(db, course.code)
    if existing:
        raise HTTPException(status_code=400, detail=f"Course with code '{course.code}' already exists")
    db_course = await CourseService.create_course(db, course.dict())
    return {"id": db_course.id, "code": db_course.code, "name": db_course.name, "department": db_course.department}

@router.get("/my")
async def get_my_courses(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Students: list enrolled courses. Teachers: list assigned courses."""
    uid = user["uid"]
    role = user.get("role", "student")
    
    sections = []
    if role == "student":
        sections = await CourseService.get_student_enrolled_sections(db, uid)
    elif role == "teacher":
        sections = await CourseService.get_teacher_assigned_sections(db, uid)
    else:
        # Admin generally views all
        return []
        
    results = []
    seen_courses = set()
    for sec in sections:
        course_id = sec.course_id
        if course_id not in seen_courses:
            seen_courses.add(course_id)
            course = await CourseService.get_course_by_id(db, course_id)
            if course:
                results.append({
                    "id": course.id,
                    "section_id": sec.id,
                    "code": course.code,
                    "name": course.name,
                    "teacher_uid": sec.teacher_id,
                    "student_count": 0, # Fetched async or independently for dashboard if heavily needed
                })
    return results

@router.get("/{course_id}")
async def get_course(course_id: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Get course details by ID."""
    course = await CourseService.get_course_by_id(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return {"id": course.id, "code": course.code, "name": course.name, "department": course.department, "credits": course.credits}

@router.put("/{course_id}")
async def update_course(course_id: str, course: CourseSchema, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Admin-only: Update course details."""
    db_course = await CourseService.get_course_by_id(db, course_id)
    if not db_course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    db_course.name = course.name
    db_course.code = course.code
    db_course.department = course.department
    db_course.credits = course.credits
    await db.commit()
    return {"message": "Course updated", "id": course_id}

@router.delete("/{course_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_course(course_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Admin-only: Delete a course and its sections."""
    success = await CourseService.delete_course(db, course_id)
    if not success:
        raise HTTPException(status_code=404, detail="Course not found")
    return None

# ── Section Management ──────────────────────────────────────────────────────────

@router.get("/{course_id}/sections")
async def list_sections(course_id: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """List all sections for a course."""
    sections = await CourseService.list_sections(db, course_id)
    return [{"id": s.id, "course_id": s.course_id, "section_code": s.section_code, "teacher_uid": s.teacher_id, "semester": s.semester} for s in sections]

@router.post("/{course_id}/sections", status_code=status.HTTP_201_CREATED)
async def create_section(course_id: str, section: CourseSectionSchema, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Admin-only: Create a section for a course and assign a teacher."""
    course = await CourseService.get_course_by_id(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    sec = await CourseService.create_section(db, course_id, section.dict())
    return {"id": sec.id, "course_id": course_id, "teacher_uid": sec.teacher_id}

@router.post("/{course_id}/enroll", status_code=status.HTTP_200_OK)
async def enroll_student(course_id: str, section_id: str, student_uid: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Admin-only: Enroll a student in a course section."""
    sec = await CourseService.get_section_by_id(db, section_id)
    if not sec or sec.course_id != course_id:
        raise HTTPException(status_code=404, detail="Section not found or mismatch")
        
    already = await CourseService.check_enrollment(db, section_id, student_uid)
    if already:
        raise HTTPException(status_code=400, detail="Student already enrolled")
        
    await CourseService.enroll_student(db, section_id, student_uid)
    return {"message": f"Student {student_uid} enrolled in section {section_id}"}
