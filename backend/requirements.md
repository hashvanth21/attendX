You are a senior full-stack engineer, UI/UX designer, and system architect responsible for building a production-ready college management system called "AttendX".

Your objective is to design and implement a complete web portal with separate role-based dashboards for Students, Teachers, and Admin.

The system must be modular, scalable, bug-resistant, and ensure seamless frontend–backend communication.

--------------------------------------------------
CORE SYSTEM REQUIREMENTS
--------------------------------------------------

The system must have three completely separate role-based portals:

1. Student Portal
2. Teacher Portal
3. Admin Portal

Each role must have:

• Secure authentication
• Role-based access control
• Separate dashboard UI
• Separate API permissions
• Clean responsive interface

--------------------------------------------------
AUTHENTICATION SYSTEM
--------------------------------------------------

Implement a secure login system with role identification.

Users must only access pages allowed for their role.

Example routes:

/login
/student/dashboard
/teacher/dashboard
/admin/dashboard

Use role-based middleware to protect routes.

--------------------------------------------------
STUDENT DASHBOARD FEATURES
--------------------------------------------------

Students should be able to:

• View attendance (subject-wise + overall percentage)
• View grades and marks
• View enrolled courses
• View weekly timetable
• Receive notifications
• View announcements and events
• View analytics charts (attendance & performance)
• Profile page

UI COMPONENTS:

Dashboard widgets:
- Attendance summary
- Upcoming classes
- Recent grades
- Notifications panel
- Weekly schedule preview

Pages:
- Attendance Page
- Grades Page
- Timetable Page
- Courses Page
- Notifications Page

--------------------------------------------------
TEACHER DASHBOARD FEATURES
--------------------------------------------------

Teachers should be able to:

• Mark attendance
• Attendance auto-freezes after 5 hours
• View class student list
• Enter grades and marks
• Schedule classes
• Send notices to students
• Upload announcements
• View attendance analytics

UI COMPONENTS:

Dashboard widgets:
- Today's classes
- Attendance pending
- Student performance overview

Pages:
- Mark Attendance
- Manage Grades
- My Classes
- Student List
- Schedule Classes
- Notifications

--------------------------------------------------
ADMIN DASHBOARD FEATURES
--------------------------------------------------

Admin has full control of the system.

Admin should be able to:

• Add/edit students
• Add/edit teachers
• Edit attendance records
• Assign teachers to courses
• Manage courses
• Manage timetable
• Publish notices and events
• View system analytics

UI COMPONENTS:

Dashboard widgets:
- Total students
- Total teachers
- Attendance overview
- Active courses
- System notifications

Pages:
- Student Management
- Teacher Management
- Course Management
- Attendance Management
- Timetable Management
- Notices & Events
- System Analytics

--------------------------------------------------
FRONTEND REQUIREMENTS
--------------------------------------------------

Create a modern responsive UI.

Requirements:

• Mobile responsive
• Clean dashboard layout
• Sidebar navigation
• Reusable components
• Fast loading pages
• Error handling UI
• Loading states
• Notification system

Use modern frontend best practices.

--------------------------------------------------
BACKEND REQUIREMENTS
--------------------------------------------------

Build a robust backend API that supports the frontend.

Requirements:

• RESTful API architecture
• Role-based API permissions
• Clean controller/service structure
• Database validation
• Proper error handling
• Secure authentication
• Logging system

Ensure APIs never break frontend contracts.

--------------------------------------------------
API INTEGRATION RULES
--------------------------------------------------

Ensure:

• All frontend components fetch data through APIs
• Proper error responses
• Validation on both frontend and backend
• API responses follow consistent structure

Example API response format:

{
  status: "success",
  data: {...},
  message: ""
}

--------------------------------------------------
DATABASE DESIGN
--------------------------------------------------

Design a scalable schema including:

Users
Students
Teachers
Courses
Attendance
Grades
Timetable
Notifications
Announcements

Ensure relational integrity.

--------------------------------------------------
TESTING REQUIREMENTS
--------------------------------------------------

Ensure system reliability by including:

• API testing
• Form validation
• Role access testing
• UI responsiveness testing
• Error handling testing

No broken routes or UI crashes.

--------------------------------------------------
OUTPUT FORMAT
--------------------------------------------------

Provide development output in this order:

1. System architecture overview
2. Database schema
3. Frontend structure (folders & components)
4. Backend structure (controllers/services/routes)
5. API endpoint list
6. Authentication flow
7. UI page structure for each dashboard
8. Implementation steps to build the system

Work carefully and avoid assumptions or hallucinated features.