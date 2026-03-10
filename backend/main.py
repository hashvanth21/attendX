import os
import json
import firebase_admin
from firebase_admin import credentials
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from routers import students, attendance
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
app = FastAPI(title="AttendX API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ─────────────────────────────────────────────────────────────────────
app.include_router(students.router)
app.include_router(attendance.router)

# ── Core Routes ─────────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {"message": "Welcome to AttendX API", "status": "online"}

@app.get("/health")
async def health():
    return {"status": "ok"}

@app.get("/me")
async def get_me(user=Depends(get_current_user)):
    return {"uid": user.get("uid"), "email": user.get("email")}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
