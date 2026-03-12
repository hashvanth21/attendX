from typing import List, Optional
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models.domain_models import Session, HourlyAttendanceRecord, Student
import uuid

class AttendanceService:
    @staticmethod
    async def create_session(db: AsyncSession, session_data: dict) -> Session:
        session = Session(
            id=str(uuid.uuid4()),
            course_section_id=session_data.get("course_section_id", "default"),
            created_by=session_data.get("teacher_id", "unknown"),
            date=datetime.now(timezone.utc),
            start_time=datetime.now(timezone.utc),
            end_time=datetime.now(timezone.utc),
            location=session_data.get("location", "TBD"),
            status="scheduled",
            is_frozen=False
        )
        db.add(session)
        await db.commit()
        await db.refresh(session)
        return session

    @staticmethod
    async def list_sessions(db: AsyncSession, date: Optional[str] = None) -> List[Session]:
        query = select(Session)
        if date:
            # simple string match for demonstration or parse properly
            pass # Skipping string parsing for brevity; Postgres generally expects Date
            
        result = await db.execute(query)
        return result.scalars().all()

    @staticmethod
    async def get_session(db: AsyncSession, session_id: str) -> Optional[Session]:
        result = await db.execute(select(Session).where(Session.id == session_id))
        return result.scalars().first()

    @staticmethod
    async def is_session_frozen(db: AsyncSession, session_id: str) -> bool:
        session = await AttendanceService.get_session(db, session_id)
        return session.is_frozen if session else False

    @staticmethod
    async def update_session_status(db: AsyncSession, session_id: str, updates: dict) -> bool:
        session = await AttendanceService.get_session(db, session_id)
        if not session:
            return False
            
        if "status" in updates: session.status = updates["status"]
        if "is_frozen" in updates: session.is_frozen = updates["is_frozen"]
        
        await db.commit()
        return True

    @staticmethod
    async def freeze_session(db: AsyncSession, session_id: str) -> bool:
        return await AttendanceService.update_session_status(db, session_id, {"is_frozen": True, "status": "ended"})

    @staticmethod
    async def unfreeze_session(db: AsyncSession, session_id: str) -> bool:
        return await AttendanceService.update_session_status(db, session_id, {"is_frozen": False, "status": "active"})

    @staticmethod
    async def log_check_in(db: AsyncSession, session_id: str, student_uid: str, source: str = "manual") -> HourlyAttendanceRecord:
        record_id = f"{session_id}_{student_uid}"
        # Check if record already exists
        result = await db.execute(select(HourlyAttendanceRecord).where(HourlyAttendanceRecord.id == record_id))
        existing = result.scalars().first()
        
        now = datetime.now(timezone.utc)
        if existing:
            existing.check_in_at = now
            existing.status = "present"
            existing.source = source
            await db.commit()
            await db.refresh(existing)
            return existing
            
        new_record = HourlyAttendanceRecord(
            id=record_id,
            session_id=session_id,
            student_id=student_uid,
            check_in_at=now,
            status="present",
            source=source
        )
        db.add(new_record)
        await db.commit()
        await db.refresh(new_record)
        return new_record

    @staticmethod
    async def override_attendance(db: AsyncSession, session_id: str, student_uid: str, status: str, admin_uid: str) -> HourlyAttendanceRecord:
        record_id = f"{session_id}_{student_uid}"
        result = await db.execute(select(HourlyAttendanceRecord).where(HourlyAttendanceRecord.id == record_id))
        existing = result.scalars().first()
        
        now = datetime.now(timezone.utc)
        if existing:
            existing.status = status
            existing.locked_by_admin = True
            await db.commit()
            await db.refresh(existing)
            return existing
            
        new_record = HourlyAttendanceRecord(
            id=record_id,
            session_id=session_id,
            student_id=student_uid,
            status=status,
            locked_by_admin=True,
            check_in_at=now
        )
        db.add(new_record)
        await db.commit()
        await db.refresh(new_record)
        return new_record

    @staticmethod
    async def list_attendance(db: AsyncSession, session_id: str) -> List[HourlyAttendanceRecord]:
        result = await db.execute(select(HourlyAttendanceRecord).where(HourlyAttendanceRecord.session_id == session_id))
        return result.scalars().all()

