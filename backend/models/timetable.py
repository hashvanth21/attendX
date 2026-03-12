from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class TimetableEntry(BaseModel):
    course_id: str
    section_id: str
    teacher_uid: str
    day_of_week: str = Field(..., pattern=r"^(Mon|Tue|Wed|Thu|Fri|Sat)$")
    start_hour: int = Field(..., ge=1, le=8)
    end_hour: int = Field(..., ge=1, le=8)
    room: str = Field(default="TBD", max_length=20)
    type: str = Field(default="lecture")  # lecture, lab, tutorial
    created_at: datetime = Field(default_factory=datetime.now)
