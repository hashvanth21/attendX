import firebase_admin
from firebase_admin import credentials, firestore, auth
import os
from datetime import datetime, timedelta
import random

# Load credentials
current_dir = os.path.dirname(os.path.abspath(__file__))
cred_path = os.path.join(current_dir, 'firebase-adminsdk.json')

if not os.path.exists(cred_path):
    print(f"Error: {cred_path} not found. Cannot seed database.")
    exit(1)

cred = credentials.Certificate(cred_path)
firebase_admin.initialize_app(cred)
db = firestore.client()

print("Connected to Firestore. Starting DB Seed...")

def create_or_update_user(email, password, name, role, phone=""):
    try:
        user = auth.get_user_by_email(email)
        print(f"User {email} already exists in Firebase Auth.")
    except Exception:
        user = auth.create_user(
            email=email,
            password=password,
            display_name=name
        )
        print(f"Created user {email} in Firebase Auth.")
        
    uid = user.uid
    auth.set_custom_user_claims(uid, {"role": role})
    
    # Create Firestore doc
    user_ref = db.collection('users').document(uid)
    user_ref.set({
        "email": email,
        "name": name,
        "role": role,
        "phone": phone,
        "created_at": datetime.now(),
        "updated_at": datetime.now()
    }, merge=True)
    
    return uid

# 1. Create Admins & Teachers
print("--- Creating Staff ---")
admin_uid = create_or_update_user("admin@university.edu", "password123", "System Admin", "admin")
teacher1_uid = create_or_update_user("teacher@university.edu", "password123", "Dr. Alan Turing", "teacher")
teacher2_uid = create_or_update_user("lovelace@university.edu", "password123", "Dr. Ada Lovelace", "teacher")

# Add Teacher specifics
db.collection('teachers').document(teacher1_uid).set({
    "department": "Computer Science",
    "designation": "Professor"
})

# 2. Create Students
print("--- Creating Students ---")
students = [
    ("student1@university.edu", "password123", "Alice Smith", "CS101"),
    ("student2@university.edu", "password123", "Bob Jones", "CS102"),
    ("student3@university.edu", "password123", "Charlie Brown", "CS103"),
    ("hashvanthh21@gmail.com", "password123", "Kamalesh Kumar", "CS001"), # Primary Test Student
    ("test@university.edu", "password123", "Test User", "CS999")
]

student_uids = []
for email, pwd, name, roll in students:
    uid = create_or_update_user(email, pwd, name, "student")
    student_uids.append(uid)
    db.collection('students').document(uid).set({
        "enrollment_no": roll,
        "section": "A",
        "semester": 6,
        "department": "Computer Science",
        "enrolled_courses": ["CS201", "CS202"]
    })

primary_student_uid = student_uids[3] # hashvanthh21

# 3. Create Courses
print("--- Creating Courses ---")
course1_ref = db.collection('courses').document('CS201')
course1_ref.set({
    "code": "CS201",
    "name": "Data Structures",
    "department": "Computer Science",
    "credits": 4,
    "sections": ["CS201-A"]
})

course2_ref = db.collection('courses').document('CS202')
course2_ref.set({
    "code": "CS202",
    "name": "Operating Systems",
    "department": "Computer Science",
    "credits": 3,
    "sections": ["CS202-A"]
})

# 4. Create Sections
print("--- Creating Sections ---")
section1_ref = db.collection('course_sections').document('CS201-A')
section1_ref.set({
    "course_id": "CS201",
    "teacher_uid": teacher1_uid,
    "students": student_uids,
    "schedule": {"Mon": 1, "Wed": 3}
})

section2_ref = db.collection('course_sections').document('CS202-A')
section2_ref.set({
    "course_id": "CS202",
    "teacher_uid": teacher2_uid,
    "students": student_uids,
    "schedule": {"Tue": 2, "Thu": 4}
})

# 5. Create past sessions and attendance (for graph data)
print("--- Generating Attendance History ---")
today = datetime.now()
statuses = ["present", "present", "present", "present", "absent", "late"]

for day_offset in range(14, 0, -1):
    past_date = today - timedelta(days=day_offset)
    
    # Skip weekends
    if past_date.weekday() >= 5: continue 
    
    date_str = past_date.strftime("%Y-%m-%d")
    
    # Create a session for CS201
    sess_ref = db.collection('sessions').document()
    sess_data = {
        "course_id": "CS201",
        "section_id": "CS201-A",
        "teacher_uid": teacher1_uid,
        "date": date_str,
        "hour": 1,
        "status": "frozen",
        "started_at": past_date.replace(hour=9, minute=0),
        "ended_at": past_date.replace(hour=10, minute=0)
    }
    sess_ref.set(sess_data)
    
    # Generate attendance for all students for this session
    for uid in student_uids:
        att_status = random.choice(statuses)
        # Make the primary student mostly present
        if uid == primary_student_uid and random.random() < 0.85:
            att_status = "present"
            
        record_id = f"{uid}_{sess_ref.id}"
        db.collection('hourly_attendance_records').document(record_id).set({
            "session_id": sess_ref.id,
            "student_uid": uid,
            "status": att_status,
            "check_in_time": past_date.replace(hour=9, minute=random.randint(0, 15)) if att_status in ["present", "late"] else None,
            "presence_duration_mins": random.randint(45, 60) if att_status == "present" else 0
        })

print("✅ Database Seed Complete!")
