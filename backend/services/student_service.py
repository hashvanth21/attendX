from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models.domain_models import Student, User

class StudentService:
    @staticmethod
    async def create_student(
        db: AsyncSession, 
        user_uid: str, 
        roll_no: str, 
        program: str, 
        year: int, 
        batch: str,
        metadata_json: Optional[dict] = None
    ) -> Student:
        student = Student(
            id=f"stu_{user_uid}",
            user_uid=user_uid,
            roll_no=roll_no,
            program=program,
            year=year,
            batch=batch,
            metadata_json=metadata_json
        )
        db.add(student)
        await db.commit()
        await db.refresh(student)
        return student

    @staticmethod
    async def get_student_by_uid(db: AsyncSession, user_uid: str) -> Student | None:
        result = await db.execute(select(Student).where(Student.user_uid == user_uid))
        return result.scalars().first()

    @staticmethod
    async def get_all_students(db: AsyncSession) -> list[Student]:
        result = await db.execute(select(Student))
        return result.scalars().all()
        
    @staticmethod
    async def get_student_with_user(db: AsyncSession, student_id: str) -> dict | None:
        result = await db.execute(
            select(Student, User)
            .join(User, Student.user_uid == User.uid)
            .where(Student.id == student_id)
        )
        row = result.first()
        if not row:
            return None
            
        student, user = row
        student_data = {
            "id": student.id,
            "roll_no": student.roll_no,
            "program": student.program,
            "year": student.year,
            "batch": student.batch,
            "name": user.name,
            "email": user.email,
            "phone": user.phone
        }
        if student.metadata_json:
            student_data.update(student.metadata_json)
        return student_data

    @staticmethod
    async def update_student(db: AsyncSession, student_id: str, update_data: dict) -> Student | None:
        result = await db.execute(select(Student).where(Student.id == student_id))
        student = result.scalars().first()
        if not student:
            return None
            
        for key, value in update_data.items():
            if hasattr(student, key):
                setattr(student, key, value)
                
        await db.commit()
        await db.refresh(student)
        return student

    @staticmethod
    async def delete_student(db: AsyncSession, student_id: str) -> bool:
        result = await db.execute(select(Student).where(Student.id == student_id))
        student = result.scalars().first()
        if student:
            await db.delete(student)
            await db.commit()
            return True
        return False
