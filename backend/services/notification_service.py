from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models.domain_models import Notification
from datetime import datetime, timezone
import uuid
import json

class NotificationService:
    @staticmethod
    async def get_notifications_for_user(db: AsyncSession, uid: str) -> List[Notification]:
        result = await db.execute(select(Notification).where(Notification.to_uid.in_([uid, "broadcast"])))
        return result.scalars().all()

    @staticmethod
    async def send_notification(db: AsyncSession, notif_data: dict) -> Notification:
        new_notif = Notification(
            id=str(uuid.uuid4()),
            title=notif_data["title"],
            body=notif_data["body"],
            type=notif_data.get("type", "info"),
            from_uid=notif_data["from_uid"],
            to_uid=notif_data["to_uid"],
            read_by=[],
            created_at=datetime.now(timezone.utc)
        )
        db.add(new_notif)
        await db.commit()
        await db.refresh(new_notif)
        return new_notif

    @staticmethod
    async def mark_as_read(db: AsyncSession, notif_id: str, uid: str) -> bool:
        result = await db.execute(select(Notification).where(Notification.id == notif_id))
        notif = result.scalars().first()
        if not notif:
            return False

        current_read_by = list(notif.read_by) if notif.read_by else []
        if uid not in current_read_by:
            current_read_by.append(uid)
            notif.read_by = current_read_by
            # SQLAlchemy JSON arrays require reassignment or flag_modified to trigger update
            await db.commit()
        return True

    @staticmethod
    async def mark_all_read(db: AsyncSession, uid: str) -> int:
        notifications = await NotificationService.get_notifications_for_user(db, uid)
        count = 0
        for notif in notifications:
            current_read_by = list(notif.read_by) if notif.read_by else []
            if uid not in current_read_by:
                current_read_by.append(uid)
                notif.read_by = current_read_by
                count += 1
        
        if count > 0:
            await db.commit()
        return count

    @staticmethod
    async def get_unread_count(db: AsyncSession, uid: str) -> int:
        notifications = await NotificationService.get_notifications_for_user(db, uid)
        unread = sum(1 for notif in notifications if not notif.read_by or uid not in notif.read_by)
        return unread
