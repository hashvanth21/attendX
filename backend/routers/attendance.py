from fastapi import APIRouter, HTTPException, Depends, status
from typing import List, Optional
from firebase_admin import firestore
from models import AttendanceRecord, SessionBase
from dependencies import get_current_user
from datetime import datetime

router = APIRouter(prefix="/attendance", tags=["Attendance"])

def get_db():
    return firestore.client()

@router.post("/sessions", status_code=status.HTTP_201_CREATED)
async def create_session(session: SessionBase, user=Depends(get_current_user)):
    # Faculty or Admin creates a session for an hour
    db = get_db()
    
    session_data = session.dict()
    session_data["created_at"] = datetime.now()
    
    new_session_ref = db.collection("sessions").document()
    new_session_ref.set(session_data)
    
    return {"id": new_session_ref.id, **session_data}

@router.get("/sessions/{date}")
async def get_sessions(date: str, user=Depends(get_current_user)):
    # date format: YYYY-MM-DD
    db = get_db()
    sessions_ref = db.collection("sessions").where("date", "==", date)
    docs = sessions_ref.stream()
    
    sessions = []
    for doc in docs:
        data = doc.to_dict()
        sessions.append({"id": doc.id, **data})
    
    return sessions

@router.post("/mark", status_code=status.HTTP_200_OK)
async def mark_attendance(record: AttendanceRecord, user=Depends(get_current_user)):
    db = get_db()
    
    # Check if session exists
    session_ref = db.collection("sessions").document(record.session_id)
    if not session_ref.get().exists:
        raise HTTPException(status_code=404, detail="Session not found")
        
    # Check if student exists
    student_ref = db.collection("students").document(record.student_id)
    if not student_ref.get().exists:
        raise HTTPException(status_code=404, detail="Student not found")

    # Save attendance record
    # We use a unique ID based on student + session to allow overriding/updates
    record_id = f"{record.student_id}_{record.session_id}"
    attendance_ref = db.collection("attendance").document(record_id)
    
    record_data = record.dict()
    attendance_ref.set(record_data)
    
    return {"message": "Attendance marked successfully", "id": record_id}

@router.get("/status/{session_id}")
async def get_session_attendance(session_id: str, user=Depends(get_current_user)):
    db = get_db()
    records_ref = db.collection("attendance").where("session_id", "==", session_id)
    docs = records_ref.stream()
    
    records = []
    for doc in docs:
        records.append(doc.to_dict())
        
    return records
