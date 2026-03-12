from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models.domain_models import Grade
from datetime import datetime, timezone
import uuid

class GradeService:
    @staticmethod
    async def get_student_grades(db: AsyncSession, student_uid: str) -> List[Grade]:
        result = await db.execute(select(Grade).where(Grade.student_uid == student_uid))
        return result.scalars().all()

    @staticmethod
    async def get_course_grades(db: AsyncSession, course_id: str, student_uid: Optional[str] = None) -> List[Grade]:
        query = select(Grade).where(Grade.course_id == course_id)
        if student_uid:
            query = query.where(Grade.student_uid == student_uid)
        result = await db.execute(query)
        return result.scalars().all()

    @staticmethod
    async def enter_grade(db: AsyncSession, grade_data: dict) -> Grade:
        new_grade = Grade(
            id=str(uuid.uuid4()),
            student_uid=grade_data["student_uid"],
            course_id=grade_data["course_id"],
            grade=grade_data["grade"],
            score=grade_data.get("score"),
            notes=grade_data.get("notes"),
            status=grade_data.get("status", "draft"),
            entered_by=grade_data["entered_by"],
            created_at=datetime.now(timezone.utc)
        )
        db.add(new_grade)
        await db.commit()
        await db.refresh(new_grade)
        return new_grade

    @staticmethod
    async def publish_grade(db: AsyncSession, grade_id: str) -> bool:
        result = await db.execute(select(Grade).where(Grade.id == grade_id))
        grade = result.scalars().first()
        if not grade:
            return False

        grade.status = "published"
        grade.published_at = datetime.now(timezone.utc)
        await db.commit()
        return True

    @staticmethod
    async def bulk_import(db: AsyncSession, grades: List[dict]):
        db_grades = []
        for gd in grades:
            db_grades.append(Grade(
                id=str(uuid.uuid4()),
                student_uid=gd["student_uid"],
                course_id=gd["course_id"],
                grade=gd["grade"],
                score=gd.get("score"),
                notes=gd.get("notes"),
                status=gd.get("status", "draft"),
                entered_by=gd["entered_by"],
                created_at=datetime.now(timezone.utc)
            ))
        db.add_all(db_grades)
        await db.commit()
        return len(db_grades)
