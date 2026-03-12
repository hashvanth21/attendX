from pydantic import BaseModel, Field, field_validator
from typing import Optional
from datetime import datetime
import re

class Session(BaseModel):
    course_id: str
    section_id: str
    teacher_uid: str
    date: str  # YYYY-MM-DD
    hour: int = Field(..., ge=1, le=8)
    status: str = Field(default="scheduled")  # scheduled, active, ended, frozen
    started_at: Optional[datetime] = None
    ended_at: Optional[datetime] = None
    frozen_at: Optional[datetime] = None

    @field_validator('date')
    @classmethod
    def validate_date_format(cls, v):
        if not re.match(r'^\d{4}-\d{2}-\d{2}$', v):
            raise ValueError('Date must be in YYYY-MM-DD format')
        return v

class HourlyAttendanceRecord(BaseModel):
    session_id: str
    student_uid: str
    status: str = Field(...)  # present, absent, late, excused
    check_in_time: Optional[datetime] = None
    check_out_time: Optional[datetime] = None
    presence_duration_mins: int = 0
