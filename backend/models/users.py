from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    name: str = Field(..., min_length=2, max_length=100)
    role: str = Field(default="student")
    phone: Optional[str] = ""
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class Student(UserBase):
    enrollment_no: str
    section: str
    semester: int = Field(..., ge=1, le=8)
    department: str
    enrolled_courses: List[str] = []  # List of course IDs

class Teacher(UserBase):
    department: str
    designation: str
    assigned_courses: List[str] = []  # List of course IDs
