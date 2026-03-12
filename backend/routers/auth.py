"""
Auth Router — Authentication & Role Management
Handles login verification, role assignment, and user profile endpoints.
"""
from typing import Optional
from fastapi import APIRouter, HTTPException, Depends, Body
from firebase_admin import auth
from sqlalchemy.ext.asyncio import AsyncSession
from dependencies import get_current_user, require_role, get_db
from services.user_service import UserService

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/login")
async def login(token: str = Body(..., embed=True), db: AsyncSession = Depends(get_db)):
    """
    Verify a Firebase ID token and return user profile with role.
    
    Called by the frontend after Firebase client-side auth succeeds.
    - Verifies the token
    - Checks/creates user document in Firestore 'users' collection
    - Sets custom claims if not already set
    - Returns user info with role
    """
    try:
        decoded_token = auth.verify_id_token(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
    
    uid = decoded_token["uid"]
    email = decoded_token.get("email", "")
    name = decoded_token.get("name", email.split("@")[0] if email else "User")
    
    # Delegate tracking/creation to UserService
    user = await UserService.create_user(db, uid, email, name, role="student")
    
    # Ensure Firebase claims are synchronized with DB role
    current_claims = decoded_token.get("role")
    if current_claims != user.role:
        auth.set_custom_user_claims(uid, {"role": user.role})
    
    return {
        "status": "success",
        "data": {
            "uid": user.uid,
            "email": user.email,
            "name": user.name,
            "role": user.role,
            "phone": user.phone or ""
        },
        "message": "Login successful"
    }


@router.post("/set-role")
async def set_user_role(
    target_uid: str = Body(...),
    role: str = Body(...),
    user_context=Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db)
):
    """
    Admin-only: Assign a role to a user.
    Updates both Firebase custom claims and the database user row.
    """
    valid_roles = ("student", "teacher", "admin")
    if role not in valid_roles:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid role '{role}'. Must be one of: {', '.join(valid_roles)}"
        )
    
    # Verify target user exists in Firebase Auth
    try:
        auth.get_user(target_uid)
    except auth.UserNotFoundError:
        raise HTTPException(status_code=404, detail=f"User {target_uid} not found in Firebase Auth")
    
    # Update Firebase custom claims
    auth.set_custom_user_claims(target_uid, {"role": role})
    
    # Update relational DB user role
    await UserService.update_user_role(db, target_uid, role)
    
    return {
        "status": "success",
        "data": {
            "target_uid": target_uid,
            "role": role
        },
        "message": f"Role updated to '{role}' for user {target_uid}"
    }


@router.get("/me")
async def get_me(user_context=Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    """Get the current authenticated user's profile."""
    user = await UserService.get_user_by_uid(db, user_context["uid"])
        
    if user:
        return {
            "status": "success",
            "data": {
                "uid": user.uid,
                "email": user.email,
                "name": user.name,
                "role": user.role,
                "phone": user.phone or ""
            },
            "message": "Profile fetched successfully"
        }
    
    raise HTTPException(status_code=404, detail="User profile not found in database.")


@router.post("/refresh")
async def refresh_token(user_context=Depends(get_current_user)):
    """
    Refresh endpoint — client should call this after getting a new Firebase token
    to ensure custom claims are still valid. Returns current role.
    """
    return {
        "status": "success",
        "data": {
            "uid": user_context["uid"],
            "role": user_context.get("role", "student")
        },
        "message": "Token valid"
    }

@router.patch("/me")
async def update_profile(
    name: Optional[str] = Body(None),
    phone: Optional[str] = Body(None),
    user_context=Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's profile info."""
    user = await UserService.get_user_by_uid(db, user_context["uid"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if name: 
        user.name = name
    if phone: 
        user.phone = phone
        
    if not name and not phone:
        return {"status": "success", "data": None, "message": "No changes provided"}
        
    await db.commit()
    await db.refresh(user)
    
    return {
        "status": "success", 
        "data": {
            "uid": user.uid,
            "name": user.name,
            "phone": user.phone
        }, 
        "message": "Profile updated successfully"
    }
