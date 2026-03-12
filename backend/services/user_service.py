from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models.domain_models import User
from datetime import datetime, timezone

class UserService:
    @staticmethod
    async def get_user_by_uid(db: AsyncSession, uid: str) -> Optional[User]:
        result = await db.execute(select(User).where(User.uid == uid))
        return result.scalars().first()

    @staticmethod
    async def create_user(db: AsyncSession, uid: str, email: str, name: str, role: str = "student", department: str = "", phone: Optional[str] = None) -> User:
        # Check if user already exists
        existing_user = await UserService.get_user_by_uid(db, uid)
        if existing_user:
            return existing_user

        new_user = User(
            uid=uid,
            email=email,
            name=name,
            role=role,
            department=department,
            phone=phone
        )
        db.add(new_user)
        # Flush or commit handled by the caller or inside here depending on pattern.
        # But for atomic operations inside routers, commit here is fine for now.
        await db.commit()
        await db.refresh(new_user)
        return new_user

    @staticmethod
    async def update_user_role(db: AsyncSession, uid: str, new_role: str) -> Optional[User]:
        user = await UserService.get_user_by_uid(db, uid)
        if not user:
            return None
        
        user.role = new_role
        user.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(user)
        return user

    @staticmethod
    async def update_user_status(db: AsyncSession, uid: str, new_status: str) -> Optional[User]:
        user = await UserService.get_user_by_uid(db, uid)
        if not user:
            return None
            
        user.status = new_status
        user.updated_at = datetime.now(timezone.utc)
        await db.commit()
        await db.refresh(user)
        return user
