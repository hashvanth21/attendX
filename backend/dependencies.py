"""
Shared FastAPI dependencies — imported by routers, not by main.py directly.
Provides authentication and role-based access control (RBAC).
"""
from functools import wraps
from fastapi import HTTPException, Request, Depends
from firebase_admin import auth, firestore


async def get_current_user(request: Request) -> dict:
    """Verify Firebase JWT token and return decoded payload with role info."""
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")

    id_token = auth_header.split("Bearer ")[1]
    try:
        decoded_token = auth.verify_id_token(id_token)
        # Role comes from custom claims set via Firebase Admin SDK
        decoded_token["role"] = decoded_token.get("role", "student")
        return decoded_token
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")


def require_role(*allowed_roles: str):
    """
    Dependency factory that enforces role-based access control.
    
    Usage:
        @router.get("/admin-only", dependencies=[Depends(require_role("admin"))])
        async def admin_endpoint():
            ...
        
        # Or inject the user:
        @router.get("/teachers")
        async def teacher_endpoint(user=Depends(require_role("teacher", "admin"))):
            ...
    """
    async def role_checker(request: Request) -> dict:
        user = await get_current_user(request)
        user_role = user.get("role", "student")
        
        if user_role not in allowed_roles:
            raise HTTPException(
                status_code=403,
                detail=f"Access denied. Required role: {', '.join(allowed_roles)}. Your role: {user_role}"
            )
        return user
    
    return role_checker


from database import get_db

# Re-export get_db for routers
__all__ = ["get_current_user", "require_role", "get_db"]
