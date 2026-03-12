from pydantic import BaseModel, Field
from typing import List, Dict, Optional


class Course(BaseModel):
    code: str = Field(..., min_length=2, max_length=10)  # e.g. CS201
    name: str = Field(..., min_length=3, max_length=100)
    department: str
    credits: int = Field(..., ge=1, le=5)
    sections: List[str] = []  # List of section_ids


class CourseSection(BaseModel):
    # course_id is injected from the URL path in the router, so optional here
    course_id: Optional[str] = ""
    teacher_uid: str
    students: List[str] = []  # List of student_uids enrolled
    schedule: Dict[str, int] = {}  # e.g. {"Mon": 1, "Wed": 3} → day: hour
