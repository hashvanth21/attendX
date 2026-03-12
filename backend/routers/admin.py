from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from dependencies import require_role, get_db
from models.notifications import AuditLog as AuditSchema
from datetime import datetime, timezone
from pydantic import BaseModel
import firebase_admin.auth as fb_auth

from services.user_service import UserService
from services.attendance_service import AttendanceService
from services.audit_service import log_action, get_logs

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users")
async def list_users(user=Depends(require_role("admin"))):
    """List all users from Firebase Auth."""
    users = []
    # page_size can be up to 1000
    page = fb_auth.list_users()
    while page:
        for user_record in page.users:
            users.append({
                "uid": user_record.uid,
                "email": user_record.email,
                "display_name": user_record.display_name,
                "role": user_record.custom_claims.get("role") if user_record.custom_claims else "student"
            })
        page = page.get_next_page()
    return users

@router.patch("/users/{uid}/role")
async def update_user_role(uid: str, role: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Change a user's role in Firebase Custom Claims and PostgreSQL DB."""
    if role not in ["student", "teacher", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    # 1. Update Firebase Auth claim
    fb_auth.set_custom_user_claims(uid, {"role": role})
    
    # 2. Sync to Postgres
    await UserService.update_user_role(db, uid, role)
        
    return {"message": f"User role updated to {role}"}

@router.get("/audit-logs", response_model=List[dict])
async def get_audit_logs(db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    logs = await get_logs(db, limit=100)
    return [{
        "id": log.id,
        "actor_uid": log.actor_uid,
        "action": log.action_type,
        "target": log.resource_id,
        "payload": log.diff,
        "timestamp": log.timestamp.isoformat() if log.timestamp else None
    } for log in logs]

@router.post("/sessions/{session_id}/unlock")
async def unlock_session(session_id: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Admin override to unlock a frozen attendance session."""
    session = await AttendanceService.get_session(db, session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
        
    await AttendanceService.unfreeze_session(db, session_id)
    
    # Log the action
    await log_action(db, user.get("uid"), "unlock_session", session_id, {"reason": "Admin unlocked"})
    
    return {"message": "Session successfully unlocked"}

class BulkUserEntry(BaseModel):
    email: str
    name: str
    role: str = "student"
    department: str = ""

@router.post("/users/bulk", status_code=201)
async def bulk_import_users(entries: List[BulkUserEntry], db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Bulk create users from a list of entries (parsed from CSV on the frontend)."""
    created = 0
    errors = []
    
    for entry in entries:
        try:
            # 1. Create Firebase Auth user
            user_record = fb_auth.create_user(
                email=entry.email,
                display_name=entry.name,
                password=entry.email.split('@')[0] + '@temp123'  # Temporary password
            )
            
            # 2. Set custom claim role
            fb_auth.set_custom_user_claims(user_record.uid, {"role": entry.role})
            
            # 3. Insert into Postgres
            await UserService.create_user(
                db=db, 
                uid=user_record.uid, 
                email=entry.email, 
                name=entry.name, 
                role=entry.role,
                department=entry.department
            )
            created += 1
        except Exception as e:
            errors.append({"email": entry.email, "error": str(e)})
    
    # Audit logging
    await log_action(db, user.get("uid"), "bulk_import_users", "users_bulk", {"count": created, "errors": len(errors)})
    
    return {"created": created, "errors": errors}

@router.patch("/users/{uid}/deactivate")
async def deactivate_user(uid: str, db: AsyncSession = Depends(get_db), user=Depends(require_role("admin"))):
    """Disable a user account."""
    try:
        fb_auth.update_user(uid, disabled=True)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    
    # Update Postgres status
    await UserService.update_user_status(db, uid, "deactivated")
    
    return {"message": "User deactivated"}
