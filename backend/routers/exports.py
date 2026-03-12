from fastapi import APIRouter, HTTPException, Depends, Response
from dependencies import get_current_user, require_role, get_db
from services.pdf_service import generate_attendance_pdf
import csv
import io

router = APIRouter(prefix="/exports", tags=["Exports"])

@router.get("/attendance/{student_uid}")
async def export_attendance_pdf(student_uid: str, user=Depends(get_current_user)):
    """
    Downloads attendance report as PDF.
    """
    # Authorization: Student only for self, Teacher/Admin for anyone
    if user.get("role", "student") == "student" and user["uid"] != student_uid:
        raise HTTPException(status_code=403, detail="Unauthorized to export other student data")

    db = get_db()
    
    # Get student name
    student_doc = db.collection("users").document(student_uid).get()
    if not student_doc.exists:
        raise HTTPException(status_code=404, detail="Student user not found")
    name = student_doc.to_dict().get("name", "Student")

    # Fetch records
    records = []
    docs = db.collection("hourly_attendance_records").where("student_uid", "==", student_uid).stream()
    for doc in docs:
        records.append(doc.to_dict())

    # In a real app, we'd join with the 'sessions' info for date/course
    # For now, pdf_service handles the layout
    pdf_bytes = generate_attendance_pdf(name, records)
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=attendance_{student_uid}.pdf"}
    )

@router.get("/grades/{course_id}")
async def export_grades_csv(course_id: str, user=Depends(require_role("teacher", "admin"))):
    """
    Downloads grades for a course as CSV.
    """
    db = get_db()
    docs = db.collection("grades").where("course_id", "==", course_id).stream()
    
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Student UID", "Course ID", "Type", "Score", "Max Score", "Status"])
    
    for doc in docs:
        d = doc.to_dict()
        writer.writerow([
            d.get("student_uid"),
            d.get("course_id"),
            d.get("assessment_type"),
            d.get("score"),
            d.get("max_score"),
            d.get("status")
        ])
    
    csv_content = output.getvalue()
    return Response(
        content=csv_content,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=grades_{course_id}.csv"}
    )
