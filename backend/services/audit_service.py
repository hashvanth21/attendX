from datetime import datetime, timezone
from typing import Any
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from models.domain_models import AuditLog
import uuid

async def log_action(db: AsyncSession, actor_uid: str, action: str, target: str, payload: Any = None):
    """
    Helper to record administrative actions in the Postgres audit_logs table.
    """
    log_entry = AuditLog(
        id=str(uuid.uuid4()),
        actor_uid=actor_uid,
        action_type=action,
        resource_type="general",
        resource_id=target,
        diff=payload,
        reason=payload.get("reason", None) if isinstance(payload, dict) else None,
        timestamp=datetime.now(timezone.utc)
    )
    db.add(log_entry)
    await db.commit()
    print(f"[AUDIT] {actor_uid} performed {action} on {target}")

async def get_logs(db: AsyncSession, limit: int = 100):
    result = await db.execute(select(AuditLog).order_by(AuditLog.timestamp.desc()).limit(limit))
    return result.scalars().all()
