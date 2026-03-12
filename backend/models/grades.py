from pydantic import BaseModel, Field, model_validator
from typing import Optional
from datetime import datetime


class Grade(BaseModel):
    student_uid: str
    course_id: str
    assessment_type: str  # Midterm, Final, Assignment 1, etc.
    score: float = Field(..., ge=0)
    max_score: float = Field(..., gt=0)
    status: str = Field(default="draft")  # draft, published
    # entered_by is always set server-side from auth token, not from client
    entered_by: Optional[str] = ""
    published_at: Optional[datetime] = None

    @model_validator(mode="after")
    def check_score_limit(self) -> "Grade":
        if self.score > self.max_score:
            raise ValueError("Score cannot be greater than maximum score")
        return self
