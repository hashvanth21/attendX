from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import delete
from models.domain_models import TimetableEntry, CourseSection
from typing import List, Optional
import uuid

class TimetableService:
    @staticmethod
    async def create_entry(db: AsyncSession, entry_data: dict) -> TimetableEntry:
        db_entry = TimetableEntry(
            id=str(uuid.uuid4()),
            course_id=entry_data["course_id"],
            section_id=entry_data["section_id"],
            teacher_uid=entry_data["teacher_uid"],
            day_of_week=entry_data["day_of_week"],
            start_hour=entry_data["start_hour"],
            end_hour=entry_data["end_hour"],
            room=entry_data.get("room", "TBD"),
            type=entry_data.get("type", "lecture"),
        )
        db.add(db_entry)
        await db.commit()
        await db.refresh(db_entry)
        return db_entry

    @staticmethod
    async def get_entry_by_id(db: AsyncSession, entry_id: str) -> Optional[TimetableEntry]:
        result = await db.execute(select(TimetableEntry).where(TimetableEntry.id == entry_id))
        return result.scalars().first()

    @staticmethod
    async def list_entries(db: AsyncSession, section_id: Optional[str] = None, day: Optional[str] = None) -> List[TimetableEntry]:
        query = select(TimetableEntry)
        if section_id:
            query = query.where(TimetableEntry.section_id == section_id)
        if day:
            query = query.where(TimetableEntry.day_of_week == day)
            
        result = await db.execute(query)
        return result.scalars().all()

    @staticmethod
    async def check_conflict(db: AsyncSession, day: str, start_hour: int, room: str) -> bool:
        stmt = select(TimetableEntry).where(
            TimetableEntry.day_of_week == day,
            TimetableEntry.room == room,
            TimetableEntry.start_hour == start_hour
        )
        result = await db.execute(stmt)
        return result.scalars().first() is not None

    @staticmethod
    async def delete_entry(db: AsyncSession, entry_id: str) -> bool:
        entry = await TimetableService.get_entry_by_id(db, entry_id)
        if not entry:
            return False
        await db.delete(entry)
        await db.commit()
        return True

    @staticmethod
    async def get_entries_by_sections(db: AsyncSession, section_ids: List[str]) -> List[TimetableEntry]:
        if not section_ids:
            return []
        stmt = select(TimetableEntry).where(TimetableEntry.section_id.in_(section_ids))
        result = await db.execute(stmt)
        return result.scalars().all()
