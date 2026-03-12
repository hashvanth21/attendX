from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime


class Notification(BaseModel):
    to_uid: str  # Can be user ID, "broadcast", or "section:{section_id}"
    # from_uid is set server-side from the auth token — optional here
    from_uid: Optional[str] = ""
    title: str = Field(..., min_length=2, max_length=150)
    body: str
    type: str  # alert, announcement, grade_update, system
    read_by: List[str] = []  # List of UIDs who have read it
    created_at: datetime = Field(default_factory=datetime.utcnow)


class AuditLog(BaseModel):
    actor_uid: str
    action: str  # e.g., "OVERRIDE_ATTENDANCE", "DELETE_STUDENT"
    target: str  # ID of the modified entity
    payload: Any  # JSON dict of the changes
    timestamp: datetime = Field(default_factory=datetime.utcnow)
