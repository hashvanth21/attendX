from sqlalchemy import Column, String, Integer, Boolean, ForeignKey, DateTime, JSON, Float
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base

class User(Base):
    __tablename__ = "users"

    uid = Column(String, primary_key=True, index=True) # Firebase UID
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    role = Column(String, default="student", nullable=False) # student, teacher, admin
    phone = Column(String, nullable=True)
    status = Column(String, default="active") # active, on-leave, deactivated
    department = Column(String, nullable=True)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    # Relationships
    student_profile = relationship("Student", back_populates="user", uselist=False)
    teacher_profile = relationship("Teacher", back_populates="user", uselist=False)


class Student(Base):
    __tablename__ = "students"

    id = Column(String, primary_key=True, index=True)
    user_uid = Column(String, ForeignKey("users.uid"), unique=True, nullable=False)
    roll_no = Column(String, unique=True, index=True, nullable=False)
    program = Column(String, nullable=False)
    year = Column(Integer, nullable=False)
    batch = Column(String, nullable=False)
    metadata_json = Column(JSON, nullable=True)

    user = relationship("User", back_populates="student_profile")


class Teacher(Base):
    __tablename__ = "teachers"

    id = Column(String, primary_key=True, index=True)
    user_uid = Column(String, ForeignKey("users.uid"), unique=True, nullable=False)
    staff_no = Column(String, unique=True, index=True, nullable=False)
    department = Column(String, nullable=False)
    metadata_json = Column(JSON, nullable=True)

    user = relationship("User", back_populates="teacher_profile")


class Course(Base):
    __tablename__ = "courses"

    id = Column(String, primary_key=True, index=True)
    code = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    department = Column(String, nullable=True)
    credits = Column(Integer, default=3)

    sections = relationship("CourseSection", back_populates="course")


class CourseSection(Base):
    __tablename__ = "course_sections"

    id = Column(String, primary_key=True, index=True)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False)
    section_code = Column(String, nullable=False)
    semester = Column(Integer, nullable=False)
    teacher_id = Column(String, ForeignKey("teachers.id"), nullable=True)

    course = relationship("Course", back_populates="sections")
    sessions = relationship("Session", back_populates="section")


class Enrollment(Base):
    __tablename__ = "enrollments"

    student_uid = Column(String, ForeignKey("users.uid"), primary_key=True)
    section_id = Column(String, ForeignKey("course_sections.id"), primary_key=True)
    enrolled_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))


class Session(Base):
    __tablename__ = "sessions"

    id = Column(String, primary_key=True, index=True)
    course_section_id = Column(String, ForeignKey("course_sections.id"), nullable=False)
    date = Column(DateTime(timezone=True), nullable=False)
    start_time = Column(DateTime(timezone=True), nullable=False)
    end_time = Column(DateTime(timezone=True), nullable=False)
    location = Column(String, nullable=True)
    created_by = Column(String, ForeignKey("teachers.id"), nullable=False)
    status = Column(String, default="scheduled") # scheduled, ongoing, completed, break
    is_frozen = Column(Boolean, default=False)

    section = relationship("CourseSection", back_populates="sessions")
    attendance_records = relationship("HourlyAttendanceRecord", back_populates="session")


class HourlyAttendanceRecord(Base):
    __tablename__ = "hourly_attendance_records"

    id = Column(String, primary_key=True, index=True)
    session_id = Column(String, ForeignKey("sessions.id"), nullable=False, index=True)
    student_id = Column(String, ForeignKey("students.id"), nullable=False, index=True)
    
    check_in_at = Column(DateTime(timezone=True), nullable=True)
    check_out_at = Column(DateTime(timezone=True), nullable=True)
    
    # present, late, left_early, partial, bunked, absent, excused
    status = Column(String, nullable=False, default="absent")
    presence_duration_minutes = Column(Float, default=0.0)
    source = Column(String, default="manual") # manual, qr, geo, face
    
    geo_point = Column(JSON, nullable=True)
    device_info = Column(JSON, nullable=True)
    locked_by_admin = Column(Boolean, default=False)

    session = relationship("Session", back_populates="attendance_records")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, index=True)
    actor_uid = Column(String, ForeignKey("users.uid"), nullable=False)
    action_type = Column(String, nullable=False)
    resource_type = Column(String, nullable=False)
    resource_id = Column(String, nullable=False)
    diff = Column(JSON, nullable=True)
    reason = Column(String, nullable=True)
    timestamp = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class TimetableEntry(Base):
    __tablename__ = "timetable"

    id = Column(String, primary_key=True, index=True)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False)
    section_id = Column(String, ForeignKey("course_sections.id"), nullable=False)
    teacher_uid = Column(String, ForeignKey("users.uid"), nullable=False)
    day_of_week = Column(String, nullable=False) # Mon, Tue, etc.
    start_hour = Column(Integer, nullable=False)
    end_hour = Column(Integer, nullable=False)
    room = Column(String, default="TBD")
    type = Column(String, default="lecture")
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

class Grade(Base):
    __tablename__ = "grades"

    id = Column(String, primary_key=True, index=True)
    student_uid = Column(String, ForeignKey("students.id"), nullable=False, index=True)
    course_id = Column(String, ForeignKey("courses.id"), nullable=False, index=True)
    grade = Column(String, nullable=False)
    score = Column(Float, nullable=True)
    notes = Column(String, nullable=True)
    status = Column(String, default="draft")
    entered_by = Column(String, ForeignKey("users.uid"), nullable=False)
    published_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    body = Column(String, nullable=False)
    type = Column(String, default="info")
    from_uid = Column(String, ForeignKey("users.uid"), nullable=False)
    to_uid = Column(String, nullable=False, index=True) # uid or 'broadcast'
    read_by = Column(JSON, default=list)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
