from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class StudentBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    roll_no: str = Field(..., min_length=3, max_length=20)
    department: str
    section: str
    semester: int = Field(..., ge=1, le=8)
    email: EmailStr

class StudentCreate(StudentBase):
    pass

class StudentUpdate(BaseModel):
    name: Optional[str] = None
    department: Optional[str] = None
    section: Optional[str] = None
    semester: Optional[int] = None
    email: Optional[EmailStr] = None

class StudentResponse(StudentBase):
    id: str
    created_at: Optional[datetime] = None

class AttendanceRecord(BaseModel):
    student_id: str
    session_id: str
    status: str # present, late, absent, etc.
    timestamp: datetime = Field(default_factory=datetime.now)

class SessionBase(BaseModel):
    subject_code: str
    subject_name: str
    hour: int
    room: str
    faculty_id: str
    date: str # YYYY-MM-DD
