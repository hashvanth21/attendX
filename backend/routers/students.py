from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from firebase_admin import firestore
from models import StudentCreate, StudentUpdate, StudentResponse
from dependencies import get_current_user
from datetime import datetime

router = APIRouter(prefix="/students", tags=["Students"])

def get_db():
    return firestore.client()

@router.get("/", response_model=List[StudentResponse])
async def list_students(user=Depends(get_current_user)):
    # Check if user has permission (Admin or Faculty)
    # user_role = user.get("role") # In a real app, role would be in the token or a separate 'users' doc
    
    db = get_db()
    students_ref = db.collection("students")
    docs = students_ref.stream()
    
    students = []
    for doc in docs:
        data = doc.to_dict()
        students.append(StudentResponse(id=doc.id, **data))
    
    return students

@router.post("/", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
async def create_student(student: StudentCreate, user=Depends(get_current_user)):
    # Only Admin can create students
    db = get_db()
    
    # Check if roll_no already exists
    existing = db.collection("students").where("roll_no", "==", student.roll_no).limit(1).get()
    if existing:
        raise HTTPException(status_code=400, detail="Student with this roll number already exists")
    
    student_data = student.dict()
    student_data["created_at"] = datetime.now()
    
    # Add to Firestore
    new_student_ref = db.collection("students").document()
    new_student_ref.set(student_data)
    
    return StudentResponse(id=new_student_ref.id, **student_data)

@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(student_id: str, user=Depends(get_current_user)):
    db = get_db()
    student_doc = db.collection("students").document(student_id).get()
    
    if not student_doc.exists:
        raise HTTPException(status_code=404, detail="Student not found")
        
    return StudentResponse(id=student_doc.id, **student_doc.to_dict())

@router.put("/{student_id}", response_model=StudentResponse)
async def update_student(student_id: str, student: StudentUpdate, user=Depends(get_current_user)):
    db = get_db()
    student_ref = db.collection("students").document(student_id)
    
    if not student_ref.get().exists:
        raise HTTPException(status_code=404, detail="Student not found")
    
    update_data = student.dict(exclude_unset=True)
    student_ref.update(update_data)
    
    updated_doc = student_ref.get()
    return StudentResponse(id=updated_doc.id, **updated_doc.to_dict())

@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_student(student_id: str, user=Depends(get_current_user)):
    db = get_db()
    student_ref = db.collection("students").document(student_id)
    
    if not student_ref.get().exists:
        raise HTTPException(status_code=404, detail="Student not found")
        
    student_ref.delete()
    return None
