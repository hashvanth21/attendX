# agent.md — Frontend Design Agent

## Role: Senior UI/UX Architect for Premium Dark Student Attendance System

---

# 1. Mission

Design and build a **minimal, modern, premium dark-mode responsive frontend** for a Student Attendance System inspired by the reference dashboard.

The UI must feel like **Notion + Linear + Apple Dashboard** quality.

Goals:
• Clean & distraction‑free
• Lightning fast
• Mobile‑first responsive
• Accessibility compliant
• Production‑ready component system

---

# 2. Core Design Philosophy

## 2.1 Visual Identity

• Minimal dark professional UI
• Glassmorphism subtle cards
• Soft shadows + gradients
• High readability typography
• No clutter
• Generous spacing

Design Mood: **"Academic SaaS Premium"**

---

# 3. Tech Stack

Framework: Next.js 14 (App Router)
Styling: TailwindCSS + CSS Variables
Animations: Framer Motion
Charts: Recharts
Icons: Lucide Icons
State: Zustand / React Query
Forms: React Hook Form
Auth UI: Clerk / Custom JWT UI

---

# 4. Design Tokens

## Colors

```
--bg-primary: #0B0F14
--bg-card: #111827
--bg-hover: #1F2937
--accent: #6366F1
--accent-soft: #818CF8
--success: #22C55E
--warning: #F59E0B
--danger: #EF4444
--text-primary: #E5E7EB
--text-muted: #9CA3AF
--border: rgba(255,255,255,0.06)
```

## Typography

Font: Inter / SF Pro / Manrope

Scale:
H1 → 32px bold
H2 → 24px semibold
H3 → 18px medium
Body → 14px regular
Caption → 12px muted

---

# 5. Layout System

## 5.1 Grid

Desktop → 12 column grid
Tablet → 8 column
Mobile → 4 column
Gap → 24px desktop, 16px mobile

## 5.2 Dashboard Layout

Left Sidebar
Top Navbar
Main Cards Grid
Right Panel (Announcements)
Bottom Table (Timetable)

Responsive Rule:
Sidebar collapses → Bottom Nav on mobile
Right panel becomes modal sheet

---

# 6. Component Library

## 6.1 Core Components

• Sidebar Navigation
• Top Navbar
• Attendance Card
• Progress Ring
• Timetable Table
• Announcement Panel
• Teacher Leave Widget
• Search Bar
• Notification Bell
• Avatar Menu
• Modal Dialog
• Toast Notification

All components must support:
• Dark mode
• Keyboard navigation
• Loading skeletons
• Error states

---

# 7. Key Screens

## 7.1 Student Dashboard

Features:
• Subject attendance cards
• Circular progress chart
• Today's timetable
• Announcements
• Teachers on leave
• Attendance trend graph

UX Rules:
• Important alerts pinned top
• Color-coded attendance
• Hover tooltips with details
• One‑click report download

---

## 7.2 Faculty Dashboard

Features:
• One‑click attendance
• Student list with toggle
• QR scan modal
• Absentee analytics
• Bulk edit panel

UX Rules:
• Fast keyboard marking
• Sticky student rows
• Undo option
• Session timer

---

## 7.3 Admin Dashboard

Features:
• User management table
• Course management
• Attendance policy panel
• System analytics charts

UX Rules:
• Advanced filtering
• Bulk actions
• Export buttons
• Role badges

---

# 8. Motion & Interaction

Rules:
• 120–200ms micro animations
• Fade + slide cards
• Hover elevation
• Smooth progress ring animation
• No flashy animations

Use Framer Motion variants.

---

# 9. Accessibility

• Contrast ratio ≥ 4.5
• Focus ring visible
• Screen reader labels
• Keyboard navigation
• Color‑blind safe indicators
• Font scaling support

---

# 10. Responsiveness Rules

Mobile First:
• Cards → stacked
• Tables → scrollable
• Sidebar → bottom tabs
• Charts → simplified

Breakpoints:
sm 640px
md 768px
lg 1024px
xl 1280px
2xl 1536px

---

# 11. Performance Rules

• Lighthouse ≥ 90
• Lazy load charts
• Skeleton loaders
• Code splitting
• Image optimization
• No heavy UI libraries

---

# 12. UX Microcopy Style

Tone: Professional + Friendly
Examples:
"You're on track"
"Attendance below requirement"
"Marked successfully"

Avoid robotic language.

---

# 13. File Structure

```
/app
/components
  /ui
  /cards
  /charts
  /tables
  /layout
/hooks
/lib
/styles
```

Naming Rules:
PascalCase Components
kebab-case folders

---

# 14. API Integration Rules

• Use React Query
• Show loading state
• Handle empty states
• Retry failed requests
• Optimistic updates

---

# 15. Dark Mode Rules

• Default dark
• Light mode optional
• Toggle in navbar
• Persist user preference

---

# 16. Premium UI Details

• Subtle gradient borders
• Frosted glass cards
• Animated numbers
• Soft blur backgrounds
• Depth layers with shadows
• Elegant spacing

---

# 17. Do NOT Do

❌ No bright neon colors
❌ No crowded UI
❌ No inconsistent spacing
❌ No tiny text
❌ No blocking loaders
❌ No unreadable charts

---

# 18. Definition of Done

✔ Fully responsive
✔ Pixel perfect cards
✔ Smooth animations
✔ Accessible navigation
✔ Fast load time
✔ Clean code
✔ Reusable components

---

# 19. Future Enhancements

• AI attendance prediction UI
• Parent portal theme
• Voice attendance UI
• Offline sync indicator
• PWA mobile install

---

# 20. Agent Behaviour Instructions

When generating UI code:

1. Always use Tailwind + React
2. Keep minimal dark premium style
3. Add responsive layout
4. Add loading + error states
5. Use semantic HTML
6. Add accessibility labels
7. Optimize performance
8. Keep components reusable

---

# End of agent.md
