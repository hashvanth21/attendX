from fastapi import APIRouter, HTTPException, Depends
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from models.notifications import Notification as NotificationSchema
from dependencies import get_current_user, require_role, get_db
from services.email_service import send_notification_email
from services.notification_service import NotificationService

router = APIRouter(prefix="/notifications", tags=["Notifications"])

@router.get("/")
async def list_notifications(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    notifs = await NotificationService.get_notifications_for_user(db, user["uid"])
    return [{"id": n.id, "title": n.title, "body": n.body, "type": n.type, "from_uid": n.from_uid, "to_uid": n.to_uid, "read_by": n.read_by, "created_at": n.created_at.isoformat()} for n in notifs]

@router.post("/", status_code=201)
async def send_notification(notif: NotificationSchema, db: AsyncSession = Depends(get_db), user=Depends(require_role("teacher", "admin"))):
    notif_dict = notif.dict()
    notif_dict["from_uid"] = user["uid"]
    n = await NotificationService.send_notification(db, notif_dict)
    
    # Optional: trigger email dispatch (simplified)
    # send_notification_email(target_student_email, notif.title, notif.body)
    
    return {"message": "Notification sent", "id": n.id}

@router.patch("/{notif_id}/read")
async def mark_read(notif_id: str, db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    success = await NotificationService.mark_as_read(db, notif_id, user["uid"])
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"message": "Marked as read"}

@router.patch("/bulk-read")
async def mark_all_read(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Mark all notifications as read for the current user."""
    count = await NotificationService.mark_all_read(db, user["uid"])
    return {"message": f"{count} notifications marked as read"}

@router.get("/unread-count")
async def get_unread_count(db: AsyncSession = Depends(get_db), user=Depends(get_current_user)):
    """Get the number of unread notifications for the navbar badge."""
    unread = await NotificationService.get_unread_count(db, user["uid"])
    return {"unread": unread}
