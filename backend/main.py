import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import json
import firebase_admin
from firebase_admin import credentials
from fastapi import FastAPI, Depends, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv

from routers import (
    auth, students, attendance, sessions, grades,
    notifications, admin, analytics, exports,
    courses, timetable, teachers,
)
from dependencies import get_current_user

# Load environment variables
load_dotenv()

# ── Firebase Admin Initialization ──────────────────────────────────────────────
service_account_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")
service_account_path = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH")

if not firebase_admin._apps:
    if service_account_json:
        try:
            cred_dict = json.loads(service_account_json)
            cred = credentials.Certificate(cred_dict)
            firebase_admin.initialize_app(cred)
            print("[OK] Firebase initialized from environment variable JSON.")
        except Exception as e:
            print(f"[ERROR] Firebase init failed (JSON): {e}")
    elif service_account_path and os.path.exists(service_account_path):
        cred = credentials.Certificate(service_account_path)
        firebase_admin.initialize_app(cred)
        print(f"[OK] Firebase initialized from file: {service_account_path}")
    else:
        print("[WARNING] No Firebase credentials found. Database operations WILL fail.")
else:
    print("[INFO] Firebase already initialized.")

# ── App & Middleware ────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="AttendX API", version="1.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ─────────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(students.router)
app.include_router(teachers.router)
app.include_router(courses.router)
app.include_router(timetable.router)
app.include_router(attendance.router)
app.include_router(sessions.router)
app.include_router(grades.router)
app.include_router(notifications.router)
app.include_router(admin.router)
app.include_router(analytics.router)
app.include_router(exports.router)

# ── Core Routes ─────────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {"message": "Welcome to AttendX API", "status": "online"}

@app.get("/health")
async def health():
    return {"status": "ok"}


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all for unhandled exceptions — returns clean JSON 500."""
    import traceback
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": "An internal server error occurred. Please try again."},
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
