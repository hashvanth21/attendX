# Student Attendance System – Add-On Features Specification

---

# 🚀 Add-On Features — Priority & Overview

## ✅ MVP (Must-Have)

1. Hourly attendance tracker  
   → Per-session check-in / check-out timestamps.

2. Late-comer detection & notifications  
   → Configurable late threshold.

3. Mid-hour bunk / abscond detection  
   → Detect leaving class during session.

4. Export system  
   → CSV / XLSX / PDF  
   → Scheduled export jobs.

5. Live student status
   → Present  
   → Late  
   → Left early  
   → Bunked  
   → Absent  
   → Excused

---

## ⭐ Phase 2 (Value-Add)

6. Geo / QR + Wi-Fi proof options  
   → Geofence or campus Wi-Fi fingerprint.

7. In-app push + SMS delivery  
   → Notification templates.

8. Hourly heatmaps & per-student timeline visualizations.

9. Admin auto-rules  
   → Auto-excuse  
   → Auto-penalty.

10. Parent portal  
   → View hourly logs  
   → Receive alerts.

---

# 🧠 Hourly Attendance Tracker — Concept

### Purpose
Record who entered and left each scheduled hour to detect:

• Full attendance  
• Late arrival  
• Left early  
• Mid-hour bunk  
• Absence  

---

# 🗄 Data Model

## AttendanceSession
