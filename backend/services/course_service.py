from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from models.domain_models import Course, CourseSection, Enrollment
from typing import List, Optional
import uuid

class CourseService:
    @staticmethod
    async def create_course(db: AsyncSession, course_data: dict) -> Course:
        db_course = Course(
            id=str(uuid.uuid4()),
            code=course_data["code"],
            name=course_data["name"],
            department=course_data.get("department", "General"),
            credits=course_data.get("credits", 3),
        )
        db.add(db_course)
        await db.commit()
        await db.refresh(db_course)
        return db_course

    @staticmethod
    async def get_course_by_id(db: AsyncSession, course_id: str) -> Optional[Course]:
        result = await db.execute(select(Course).where(Course.id == course_id))
        return result.scalars().first()

    @staticmethod
    async def get_course_by_code(db: AsyncSession, code: str) -> Optional[Course]:
        result = await db.execute(select(Course).where(Course.code == code))
        return result.scalars().first()

    @staticmethod
    async def list_courses(db: AsyncSession) -> List[Course]:
        result = await db.execute(select(Course))
        return result.scalars().all()

    @staticmethod
    async def delete_course(db: AsyncSession, course_id: str) -> bool:
        course = await CourseService.get_course_by_id(db, course_id)
        if not course:
            return False
            
        # First delete all sections linked to this course
        await db.execute(delete(CourseSection).where(CourseSection.course_id == course_id))
        await db.delete(course)
        await db.commit()
        return True

    @staticmethod
    async def create_section(db: AsyncSession, course_id: str, section_data: dict) -> CourseSection:
        db_section = CourseSection(
            id=str(uuid.uuid4()),
            course_id=course_id,
            section_code=section_data.get("section_code", "A"),
            semester=section_data.get("semester", 1),
            teacher_id=section_data.get("teacher_uid"),
        )
        db.add(db_section)
        await db.commit()
        await db.refresh(db_section)
        return db_section

    @staticmethod
    async def list_sections(db: AsyncSession, course_id: str) -> List[CourseSection]:
        result = await db.execute(select(CourseSection).where(CourseSection.course_id == course_id))
        return result.scalars().all()

    @staticmethod
    async def get_section_by_id(db: AsyncSession, section_id: str) -> Optional[CourseSection]:
        result = await db.execute(select(CourseSection).where(CourseSection.id == section_id))
        return result.scalars().first()

    @staticmethod
    async def enroll_student(db: AsyncSession, section_id: str, student_uid: str) -> Enrollment:
        enrollment = Enrollment(
            student_uid=student_uid,
            section_id=section_id
        )
        db.add(enrollment)
        await db.commit()
        return enrollment

    @staticmethod
    async def check_enrollment(db: AsyncSession, section_id: str, student_uid: str) -> bool:
        result = await db.execute(
            select(Enrollment).where(
                Enrollment.section_id == section_id,
                Enrollment.student_uid == student_uid
            )
        )
        return result.scalars().first() is not None

    @staticmethod
    async def get_student_enrolled_sections(db: AsyncSession, student_uid: str) -> List[CourseSection]:
        # Join enrollments with sections to get all registered sections for the student
        stmt = select(CourseSection).join(Enrollment, CourseSection.id == Enrollment.section_id).where(Enrollment.student_uid == student_uid)
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def get_teacher_assigned_sections(db: AsyncSession, teacher_uid: str) -> List[CourseSection]:
        result = await db.execute(select(CourseSection).where(CourseSection.teacher_id == teacher_uid))
        return result.scalars().all()
