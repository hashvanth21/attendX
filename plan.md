# attendX — Next Phase Plan (Structured `plan.md`)

---

## Overview

This document defines the next-phase product and engineering plan to evolve the current frontend into a complete **attendX College System Management Portal** with separate role access (Student, Teacher, Admin). It covers features, role capabilities, data model, API surface, UX flows, security, operational requirements, acceptance criteria and implementation order (no time estimates).

---

# 1. Roles & Access

### Roles

* `student` — view-only for their data (attendance, grades, timetable, notices).
* `teacher` — mark attendance, open/close sessions, enter grades, send notices, request attendance edits.
* `admin` — full management: add/edit students/teachers/courses, bulk imports, edit attendance (with audit), export data, system config.

### Access Control

* RBAC with resource-level permissions.
* Admin-level overrides require audit entry and reason.
* Students can only view their own detailed timelines; aggregated class views only for teachers/admin.

---

# 2. High-Level Feature List

### Student

* Dashboard: live status, weekly timetable, attendance summary, subject cards.
* Hourly timeline: minute-level timeline for each session.
* View grades, marks, exam history.
* Notifications center (in-app + email).
* Export my attendance (CSV/PDF).
* Privacy controls & consent for location/face features.

### Teacher

* Panel: list of scheduled sessions, start/stop session.
* Mark attendance: per-hour check in/out, manual marking UI, bulk actions.
* Auto-freeze attendance: attendance records become immutable after 5 hours from session end; admin unlock required.
* QR / Geo / Wi-Fi check-in options.
* Auto reminders for students (pre-session).
* Enter and publish grades; bulk upload (CSV).
* Notices: class-level notifications to students & parents.
* Reports: class attendance, latecomers, bunked flag list.

### Admin

* CRUD: students, teachers, courses, subjects, rooms.
* Bulk import (CSV/XLSX) and data validation.
* Attendance edit UI with audit log.
* Role & permission management.
* System settings: thresholds (late, early leave, bunk %), export schedules.
* Exports & scheduled jobs (email / S3).
* Analytics overview and anomaly alerts.
* Parent portal configuration & consent management.

---

# 3. Core Functional Concepts

### Hourly Attendance

* Each `AttendanceSession` maps to a scheduled session (subject + date/time).
* `HourlyAttendanceRecord` stores check-in/out timestamps, status & duration.
* Heartbeat pings for presence verification (optional).

### Auto-freeze Policy

* Attendance records are locked automatically **5 hours after session end**.
* Locked records are immutable except via Admin “Unlock” which creates an audit record (who, why, previous values).
* Configurable freeze window (institution setting).

### Bunk Detection

* Primary rule: `presence_duration < bunk_threshold` OR missed heartbeats → flagged.
* Secondary signals: left geofence + no return, Wi-Fi disconnect.
* Flags appear in Teacher BunkAlertList and Admin analytics.

---

# 4. Data Model (Key Tables)

```sql
users (id, email, hashed_password, role, name, phone, created_at, updated_at)
students (id, user_id, roll_no, program, year, batch, metadata)
teachers (id, user_id, staff_no, dept, metadata)
courses (id, code, title, credit)
course_sections (id, course_id, section_code, schedule_template)
sessions (id, course_section_id, subject_id, date, start_time, end_time, location_type, created_by, status)
hourly_attendance_records (
  id, session_id, student_id,
  check_in_at, check_out_at,
  status ENUM('present','late','left_early','partial','bunked','absent','excused'),
  presence_duration_minutes INT,
  source ENUM('qr','gps','wifi','manual','face'),
  geo_point JSONB,
  device_info JSONB,
  locked_until TIMESTAMP NULL, -- null or freeze marker
  locked_by_admin BOOLEAN DEFAULT FALSE,
  created_at, updated_at
)
grades (id, student_id, course_section_id, assessment, marks, grade, published_by, published_at)
notifications (id, to_role_or_id, channel, title, body, payload, sent_at, read_at)
audit_logs (id, actor_id, action_type, resource_type, resource_id, diff JSONB, reason, created_at)
exports (id, requestor_id, filters JSONB, format, status, file_url, created_at)
```

---

# 5. API Surface (Representative)

```txt
POST   /auth/login                       -> { token, refresh }
POST   /auth/refresh
GET    /me
GET    /sessions?date=YYYY-MM-DD&classId=...
POST   /sessions                        -> create session (teacher)
POST   /sessions/:id/start
POST   /sessions/:id/end
POST   /sessions/:id/checkin            -> { studentId, deviceInfo, geo_point, source }
POST   /sessions/:id/checkout
GET    /sessions/:id/attendance         -> [HourlyAttendanceRecord]
POST   /attendance/:id/manual-update    -> admin override {status,...}
POST   /attendance/:id/lock             -> admin lock/unlock
POST   /grades                          -> bulk or single
GET    /students/:id/timeline?date=
POST   /notifications/send
POST   /exports                         -> { type: csv|xlsx|pdf, filters, notifyEmail }
GET    /admin/users
POST   /admin/users/bulk-import
```

---

# 6. UX Flows (High-level)

### Login

* SSO/JWT flow with role detection.
* Students land on Student Dashboard; teachers on Faculty Panel; admins on Admin Console.

### Teacher: Start Session → Student Check-in

1. Teacher creates/starts session (QR & PIN generated).
2. Students scan QR or press “Check in” in app.
3. Server records check_in_at with source metadata.
4. Teacher monitors live list; can force-check-out or mark manual edits.
5. After session end: server auto-closes; records frozen after 5 hours.

### Student: View Timeline & Grades

* Student opens Daily Timeline: shows per-session bar, hover shows timestamps & sources.
* Grades tab shows assessments, publish status, and downloadable grade report.

### Admin: Edit Attendance

* Admin opens attendance edit modal; system shows original record + diff preview.
* Any change writes an `audit_logs` entry and flags record as admin-modified.
* Bulk actions allowed with dry-run preview.

---

# 7. Notifications & Alerts

* Channels: in-app push (FCM / Web Push), email, SMS (Twilio) — configurable per institution.
* Templates for: late arrival, absent day summary, bunk flag, grade published, admin overrides.
* Notification throttling and batching for parents.

---

# 8. Security & Privacy

* Authentication: OAuth2 / JWT with refresh tokens + optional SSO (LDAP / SAML).
* Authorization: RBAC with per-resource ACL.
* Data encryption at rest (DB encryption) and TLS in transit.
* PII minimization; consent flows for location & facial features.
* Audit logging for any manual attendance edits and grade changes.
* GDPR-style retention & deletion API (configurable).

---

# 9. Performance & Scalability

* Stack: Next.js front-end, Node/NestJS or Fastify backend, Postgres (primary), Redis (cache + heartbeat), S3 (exports).
* Horizontal scale via containerization (Docker) + Kubernetes.
* Background workers for exports, notifications, heavy analytics.
* Use database partitioning by term/semester for scale.
* Real-time features via WebSockets / server-sent events (presence, live lists).

---

# 10. Acceptance Criteria (Per Feature)

* Separate role logins with correct landing pages.
* Hourly attendance record exists for checkin/checkout actions.
* Bunk detection flags consistent with configured thresholds.
* Auto-freeze locks records exactly at configured window (default 5 hours) and prevents non-admin edits.
* Admin overrides create immutable audit entries.
* Exports match UI numbers and scheduled exports succeed and deliver files.
* Notifications are delivered (in-app + email); message templates included.
* Student timeline shows precise chronological events and sources.
* Accessibility: keyboard navigation, aria labels, contrast >= 4.5.

---

# 11. Monitoring, Logging, Testing

* Monitoring: Prometheus + Grafana, alerting on queue backlogs, API latency, error rates.
* Logs: structured JSON logs (request id), Cloud logging (ELK / Datadog).
* Testing: unit tests (>=80% coverage), integration tests for API flows, E2E for major flows (Cypress).
* Load testing for peak class-change windows.

---

# 12. Implementation Order (Recommended)

1. Core Auth & RBAC (Student/Teacher/Admin) + role-based landing pages.
2. Data model migration: sessions & hourly attendance tables.
3. Check-in / Check-out endpoints + QR modal + Student check-in UI.
4. Teacher session UI (start/stop, live list, manual mark).
5. Bunk detection server logic and UI flags.
6. Auto-freeze enforcement + admin unlock flow + audit logging.
7. Exports (ad-hoc + scheduled) with background workers.
8. Notifications (in-app + email) + templates.
9. Grades UI (teacher entry + student view) + bulk import.
10. Admin bulk import & user management UI.
11. Optional: Geo/Wi-Fi proof, heartbeat pings, parent portal, analytics heatmaps.
12. Hardening: monitoring, CI/CD, backups, compliance.

---

# 13. Deliverables (Per Sprint/Batch)

* Auth & RBAC endpoints + basic UI
* HourlyAttendance: backend + UI + QR check-in
* Teacher Panel: session controls + bunk list
* Admin Console: user CRUD + audit logs
* Exports & Notifications
* Grades module (teacher + student)
* Documentation: API spec, infra runbook, privacy policy texts

---

# 14. Operational Requirements

* Data backups: daily snapshots + point-in-time recovery.
* Export storage lifecycle: exports stored to S3 with configurable retention.
* Incident runbook for unlocking attendance and handling disputes.
* SLA goals (set by institution): availability, export success, notification delivery rates.

---

# 15. Next Actions (copy/paste for PM / Engineer)

1. Create GitHub epic for `attendX-v2` and subtasks per Implementation Order.
2. Provision infra: Postgres, Redis, S3 dev/test.
3. Implement Auth & RBAC (JWT + roles).
4. Deliver initial DB schema migrations for `sessions` and `hourly_attendance_records`.
5. Develop teacher session flow + QR check-in prototype (frontend + backend).
6. Add auto-freeze enforcement and admin unlock UI.
7. Add export worker and notification worker.

---

# 16. Notes & Constraints

* Location / face features require explicit consent flows and local/regional compliance.
* Freeze-policy must be communicated clearly to users; provide support & unlock audit process.
* Keep privacy transparency: students can view logs and request corrections via a verifiable process.


