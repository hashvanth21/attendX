# 🛠️ AttendX — Agentic Frontend Fix Plan
### College ERP Student Portal · iOS-Style Minimal Dark Theme

> **Status**: Route migration broke layout system. Full UI/UX rebuild targeting iOS-grade polish.  
> **Stack**: Next.js 14 (App Router) · TypeScript · Tailwind CSS v3 · Framer Motion · shadcn/ui

---

## 📋 Table of Contents

1. [Stack Upgrade Decisions](#1-stack-upgrade-decisions)
2. [Root Cause Diagnosis](#2-root-cause-diagnosis)
3. [Design System — Tokens & Variables](#3-design-system--tokens--variables)
4. [Layout Architecture Fix](#4-layout-architecture-fix)
5. [Component Rebuild Specs](#5-component-rebuild-specs)
6. [Page-by-Page Fix Checklist](#6-page-by-page-fix-checklist)
7. [Agentic Execution Steps](#7-agentic-execution-steps)
8. [File Structure](#8-file-structure)
9. [Code Templates](#9-code-templates)

---

## 1. Stack Upgrade Decisions

| Current | Recommended | Reason |
|---|---|---|
| Plain HTML/JS | **Next.js 14 App Router + TypeScript** | File-based routing, RSC, type safety |
| Vanilla Tailwind | **Tailwind CSS v3 + `tailwind.config.ts`** | Full token system, JIT, custom theme |
| No component lib | **shadcn/ui (Radix primitives)** | Accessible, unstyled, fully customisable |
| No animation | **Framer Motion** | iOS-quality spring animations |
| No state | **Zustand** | Lightweight client state for sidebar/modals |
| No icons | **Lucide React** | Clean, consistent icon set |
| No fonts | **Geist (Vercel) + Geist Mono** | Sharp, iOS-adjacent modern sans |

### Install Commands

```bash
# Init (if starting fresh)
npx create-next-app@latest attendx --typescript --tailwind --app --src-dir

# Packages
npm install framer-motion zustand lucide-react clsx tailwind-merge
npm install @radix-ui/react-dialog @radix-ui/react-tooltip @radix-ui/react-progress
npx shadcn-ui@latest init
npx shadcn-ui@latest add card badge progress avatar dialog

# Fonts
npm install geist
```

---

## 2. Root Cause Diagnosis

### Known Next.js App Router Migration Breakages

```
❌ ISSUE 1 — Layout nesting collapsed
   pages/_app.tsx sidebar was global.
   App Router needs sidebar in app/layout.tsx only.
   Fix → Move sidebar to app/(dashboard)/layout.tsx

❌ ISSUE 2 — CSS cascade broken
   globals.css was imported in _app.tsx.
   Fix → Import ONLY in app/layout.tsx (root layout).

❌ ISSUE 3 — Client components not marked
   useState/useEffect components crash as Server Components.
   Fix → Add "use client" to every interactive component.

❌ ISSUE 4 — Tailwind classes purged incorrectly
   content[] in tailwind.config.ts missing app/ dir.
   Fix → Update content paths (see Section 3).

❌ ISSUE 5 — Route groups not configured
   Sidebar shouldn't show on /login, /onboarding.
   Fix → Use route groups: app/(auth)/ and app/(dashboard)/

❌ ISSUE 6 — Dynamic routes broken
   Old: pages/course/[id].tsx
   New: app/(dashboard)/courses/[id]/page.tsx
```

---

## 3. Design System — Tokens & Variables

### `tailwind.config.ts`

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Base — iOS-grade dark palette
        background:   "hsl(var(--background))",
        surface:      "hsl(var(--surface))",
        "surface-2":  "hsl(var(--surface-2))",
        border:       "hsl(var(--border))",
        // Text
        primary:      "hsl(var(--primary))",
        secondary:    "hsl(var(--secondary))",
        muted:        "hsl(var(--muted))",
        // Accent
        accent:       "hsl(var(--accent))",
        "accent-2":   "hsl(var(--accent-2))",
        // Semantic
        success:      "hsl(var(--success))",
        warning:      "hsl(var(--warning))",
        danger:       "hsl(var(--danger))",
      },
      fontFamily: {
        sans:  ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono:  ["var(--font-geist-mono)", "monospace"],
      },
      borderRadius: {
        "ios":    "14px",
        "ios-lg": "20px",
        "ios-xl": "28px",
      },
      boxShadow: {
        "ios-sm": "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)",
        "ios":    "0 4px 16px rgba(0,0,0,0.5), 0 1px 4px rgba(0,0,0,0.3)",
        "ios-lg": "0 8px 32px rgba(0,0,0,0.6), 0 2px 8px rgba(0,0,0,0.4)",
        "glow-accent": "0 0 20px rgba(99,102,241,0.3)",
      },
      animation: {
        "fade-in":     "fadeIn 0.4s ease forwards",
        "slide-up":    "slideUp 0.4s cubic-bezier(0.16,1,0.3,1) forwards",
        "slide-right": "slideRight 0.3s cubic-bezier(0.16,1,0.3,1) forwards",
      },
      keyframes: {
        fadeIn:    { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp:   { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideRight:{ from: { opacity: "0", transform: "translateX(-12px)" }, to: { opacity: "1", transform: "translateX(0)" } },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
```

### `app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* iOS Dark — True black system */
    --background:  220 13% 6%;    /* #0d0f12 */
    --surface:     220 12% 10%;   /* #161a20 */
    --surface-2:   220 11% 14%;   /* #1e232b */
    --border:      220 10% 20%;   /* rgba white 8% */

    --primary:   0 0% 98%;         /* Near white */
    --secondary: 0 0% 72%;         /* iOS secondary label */
    --muted:     0 0% 44%;         /* iOS tertiary label */

    --accent:    239 84% 67%;      /* Indigo #6366f1 */
    --accent-2:  258 90% 66%;      /* Purple #a855f7 */

    --success:   142 71% 45%;      /* Green */
    --warning:   38  92% 50%;      /* Amber */
    --danger:    0   72% 51%;      /* Red */

    --radius: 14px;
  }
}

@layer base {
  * { @apply border-border; }

  body {
    @apply bg-background text-primary antialiased;
    font-feature-settings: "rlig" 1, "calt" 1, "ss01" 1;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  /* iOS-style scrollbar */
  ::-webkit-scrollbar { width: 4px; height: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: hsl(var(--border));
    border-radius: 100px;
  }

  /* Selection */
  ::selection {
    background: hsl(var(--accent) / 0.3);
    color: hsl(var(--primary));
  }
}

@layer utilities {
  /* Glass morphism — iOS Control Centre style */
  .glass {
    background: hsl(var(--surface) / 0.7);
    backdrop-filter: blur(20px) saturate(180%);
    -webkit-backdrop-filter: blur(20px) saturate(180%);
    border: 1px solid hsl(var(--border) / 0.6);
  }

  .glass-strong {
    background: hsl(var(--surface-2) / 0.85);
    backdrop-filter: blur(40px) saturate(200%);
    -webkit-backdrop-filter: blur(40px) saturate(200%);
    border: 1px solid hsl(var(--border));
  }

  /* Card surface */
  .card-ios {
    @apply rounded-ios bg-surface border border-[hsl(var(--border)/0.5)] shadow-ios;
  }

  /* Typography scale */
  .text-display  { @apply text-3xl font-bold tracking-tight; }
  .text-title    { @apply text-xl font-semibold tracking-tight; }
  .text-headline { @apply text-base font-semibold; }
  .text-body     { @apply text-sm text-secondary leading-relaxed; }
  .text-caption  { @apply text-xs text-muted font-medium uppercase tracking-widest; }
}
```

---

## 4. Layout Architecture Fix

### Route Group Structure (App Router)

```
app/
├── (auth)/
│   ├── layout.tsx          ← Clean centered layout, no sidebar
│   ├── login/page.tsx
│   └── register/page.tsx
│
├── (dashboard)/
│   ├── layout.tsx          ← Sidebar + Topbar shell ← THE FIX
│   ├── page.tsx            → /dashboard (redirect here from /)
│   ├── attendance/
│   │   └── page.tsx
│   ├── grades/
│   │   └── page.tsx
│   ├── courses/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   ├── timetable/
│   │   └── page.tsx
│   ├── notifications/
│   │   └── page.tsx
│   └── profile/
│       └── page.tsx
│
├── layout.tsx              ← Root: fonts, providers, metadata ONLY
└── globals.css
```

### `app/(dashboard)/layout.tsx` — The Core Fix

```tsx
"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { cn } from "@/lib/utils";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      {/* Main content area */}
      <div
        className={cn(
          "flex flex-col flex-1 min-w-0 transition-all duration-300 ease-out",
          collapsed ? "ml-[72px]" : "ml-[240px]"
        )}
      >
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

---

## 5. Component Rebuild Specs

### A. Sidebar Component

```tsx
// src/components/layout/Sidebar.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarCheck, GraduationCap,
  BookOpen, Clock, Bell, User, LogOut, ChevronLeft
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const NAV_ITEMS = [
  { href: "/dashboard",      icon: LayoutDashboard, label: "Dashboard" },
  { href: "/attendance",     icon: CalendarCheck,   label: "Attendance" },
  { href: "/grades",         icon: GraduationCap,   label: "Grades" },
  { href: "/courses",        icon: BookOpen,        label: "Courses" },
  { href: "/timetable",      icon: Clock,           label: "Timetable" },
  { href: "/notifications",  icon: Bell,            label: "Notifications" },
  { href: "/profile",        icon: User,            label: "Profile" },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="fixed left-0 top-0 h-full glass-strong z-50 flex flex-col overflow-hidden"
    >
      {/* Brand */}
      <div className="flex items-center h-16 px-4 border-b border-[hsl(var(--border)/0.4)]">
        <div className="w-8 h-8 rounded-[10px] bg-accent flex items-center justify-center shrink-0 shadow-glow-accent">
          <span className="text-white font-bold text-sm">A</span>
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="ml-3 font-semibold text-primary tracking-tight"
            >
              AttendX
            </motion.span>
          )}
        </AnimatePresence>

        {/* Toggle */}
        <button
          onClick={onToggle}
          className={cn(
            "ml-auto p-1.5 rounded-lg text-muted hover:text-primary hover:bg-surface-2 transition-all",
            collapsed && "mx-auto"
          )}
        >
          <motion.div animate={{ rotate: collapsed ? 180 : 0 }} transition={{ duration: 0.3 }}>
            <ChevronLeft className="w-4 h-4" />
          </motion.div>
        </button>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link key={href} href={href}>
              <motion.div
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.97 }}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-[10px] transition-all duration-200 group",
                  active
                    ? "bg-accent/15 text-accent"
                    : "text-muted hover:text-primary hover:bg-surface-2"
                )}
              >
                <Icon className={cn("w-[18px] h-[18px] shrink-0", active && "text-accent")} />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-sm font-medium truncate"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {active && !collapsed && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="ml-auto w-1.5 h-1.5 rounded-full bg-accent"
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-[hsl(var(--border)/0.4)]">
        <div className={cn("flex items-center gap-3 px-2 py-2", collapsed && "justify-center")}>
          <Avatar className="w-8 h-8 shrink-0">
            <AvatarFallback className="bg-accent/20 text-accent text-xs font-semibold">
              HV
            </AvatarFallback>
          </Avatar>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium text-primary truncate">Hashhvanthh</p>
                <p className="text-xs text-muted truncate">Student</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.aside>
  );
}
```

### B. Stat Card Component

```tsx
// src/components/ui/StatCard.tsx
"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  trend?: { value: string; positive: boolean };
  icon?: LucideIcon;
  accent?: boolean;
  delay?: number;
}

export function StatCard({ label, value, subtext, trend, icon: Icon, accent, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        "card-ios p-5 relative overflow-hidden group cursor-default",
        accent && "border-accent/30 bg-accent/5"
      )}
    >
      {/* Subtle background glow */}
      {accent && (
        <div className="absolute inset-0 bg-gradient-to-br from-accent/8 to-transparent pointer-events-none" />
      )}

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-caption text-muted mb-2">{label}</p>
          <p className="text-display text-primary">{value}</p>
          {subtext && <p className="text-xs text-muted mt-1">{subtext}</p>}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 mt-2 text-xs font-medium",
              trend.positive ? "text-success" : "text-danger"
            )}>
              {trend.positive
                ? <TrendingUp className="w-3 h-3" />
                : <TrendingDown className="w-3 h-3" />
              }
              <span>{trend.value}</span>
            </div>
          )}
        </div>

        {Icon && (
          <div className={cn(
            "w-10 h-10 rounded-[10px] flex items-center justify-center",
            accent ? "bg-accent/20" : "bg-surface-2"
          )}>
            <Icon className={cn("w-5 h-5", accent ? "text-accent" : "text-muted")} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
```

### C. Dashboard Page

```tsx
// src/app/(dashboard)/page.tsx
"use client";

import { motion } from "framer-motion";
import { CalendarCheck, TrendingUp, BookOpen, Clock } from "lucide-react";
import { StatCard } from "@/components/ui/StatCard";
import { AttendanceTrendChart } from "@/components/charts/AttendanceTrendChart";
import { AttendanceSplitChart } from "@/components/charts/AttendanceSplitChart";
import { UpcomingClasses } from "@/components/dashboard/UpcomingClasses";
import { RecentGrades } from "@/components/dashboard/RecentGrades";
import { NotificationsFeed } from "@/components/dashboard/NotificationsFeed";

const STATS = [
  { label: "Attendance",      value: "91.2%",  icon: CalendarCheck, trend: { value: "+2.1% this semester", positive: true }, accent: true },
  { label: "CGPA",            value: "8.74",   icon: TrendingUp,    trend: { value: "+0.3% current", positive: true } },
  { label: "Courses",         value: "6",      icon: BookOpen,      subtext: "Enrolled" },
  { label: "Classes Today",   value: "4",      icon: Clock,         subtext: "2 remaining" },
];

export default function DashboardPage() {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Greeting */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <h1 className="text-display">
          {greeting}, Hashhvanthh <span className="not-italic">👋</span>
        </h1>
        <p className="text-body mt-1">Here's your academic overview</p>
      </motion.div>

      {/* Stat Grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map((stat, i) => (
          <StatCard key={stat.label} {...stat} delay={i * 0.07} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
        <AttendanceTrendChart />
        <AttendanceSplitChart />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <UpcomingClasses />
        <RecentGrades />
        <NotificationsFeed />
      </div>
    </div>
  );
}
```

---

## 6. Page-by-Page Fix Checklist

### Dashboard `/dashboard`
- [ ] Stat cards grid (`grid-cols-2 xl:grid-cols-4`)
- [ ] Attendance trend chart (Recharts `AreaChart`)
- [ ] Donut chart for attendance split
- [ ] Upcoming classes list component
- [ ] Recent grades with grade badge
- [ ] Notifications feed with badge count

### Attendance `/attendance`
- [ ] Monthly calendar view (build with `date-fns`)
- [ ] Day detail panel (sliding drawer)
- [ ] Status legend (Present · Late · Absent)
- [ ] Per-subject attendance table
- [ ] Warning banner if below 85%

### Grades `/grades`
- [ ] Semester selector (Radix Select)
- [ ] Grade cards per subject
- [ ] Overall CGPA progress ring
- [ ] Grade distribution chart (Bar)

### Courses `/courses`
- [ ] Course card grid (with cover color)
- [ ] Enrolled / total pills
- [ ] `[id]` → Course detail: syllabus, materials, instructor

### Timetable `/timetable`
- [ ] Week grid (7-col CSS grid)
- [ ] Time slot blocks with subject colors
- [ ] Today highlight column

### Notifications `/notifications`
- [ ] Grouped by date
- [ ] Read/unread state
- [ ] Type icons (warning, info, grade)

### Profile `/profile`
- [ ] Avatar upload
- [ ] Info fields (edit mode toggle)
- [ ] Academic details section

---

## 7. Agentic Execution Steps

Execute these steps **in order**. Each step is atomic.

```
STEP 01 — SCAFFOLD
  □ Run create-next-app with --app --typescript --tailwind
  □ Install all packages from Section 1
  □ Set up route groups: (auth)/ and (dashboard)/

STEP 02 — DESIGN TOKENS
  □ Replace tailwind.config.ts with Section 3 config
  □ Replace globals.css with Section 3 CSS
  □ Verify Geist font loads in app/layout.tsx

STEP 03 — ROOT LAYOUT
  □ app/layout.tsx — fonts + providers only, no sidebar
  □ app/(auth)/layout.tsx — centered, no sidebar
  □ app/(dashboard)/layout.tsx — Sidebar + Topbar shell

STEP 04 — SIDEBAR
  □ Build Sidebar.tsx from Section 5A spec
  □ Test collapse/expand animation
  □ Verify active route highlight with usePathname

STEP 05 — TOPBAR
  □ Build Topbar.tsx: search input, notification bell, avatar
  □ Search input: glass morphism style, cmd+K shortcut
  □ Notification bell: badge count

STEP 06 — STAT CARDS
  □ Build StatCard.tsx from Section 5B spec
  □ Test stagger animation on dashboard mount

STEP 07 — CHARTS
  □ Install recharts: npm install recharts
  □ AttendanceTrendChart — AreaChart, custom gradient fill
  □ AttendanceSplitChart — RadialBarChart or custom SVG donut

STEP 08 — DASHBOARD PANELS
  □ UpcomingClasses component
  □ RecentGrades component with Grade badge
  □ NotificationsFeed component

STEP 09 — REMAINING PAGES
  □ Attendance page (calendar + table)
  □ Grades page (cards + chart)
  □ Courses page (grid + detail route)
  □ Timetable page (week grid)
  □ Notifications page (grouped list)
  □ Profile page (form)

STEP 10 — POLISH
  □ Add loading.tsx skeletons to every route
  □ Add error.tsx boundaries to every route
  □ Add not-found.tsx
  □ Audit spacing: all padding multiples of 4px
  □ Audit typography: no font-size below 11px
  □ Test on mobile (sidebar becomes bottom sheet)
  □ Lighthouse score > 90
```

---

## 8. File Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   └── login/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx              ← THE CRITICAL FIX
│   │   ├── page.tsx                → Dashboard
│   │   ├── attendance/page.tsx
│   │   ├── grades/page.tsx
│   │   ├── courses/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── timetable/page.tsx
│   │   ├── notifications/page.tsx
│   │   └── profile/page.tsx
│   ├── layout.tsx                  ← Root (fonts, providers)
│   └── globals.css
│
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   └── Topbar.tsx
│   ├── ui/
│   │   ├── StatCard.tsx
│   │   ├── GradeBadge.tsx
│   │   ├── AttendanceBadge.tsx
│   │   └── Skeleton.tsx
│   ├── charts/
│   │   ├── AttendanceTrendChart.tsx
│   │   └── AttendanceSplitChart.tsx
│   └── dashboard/
│       ├── UpcomingClasses.tsx
│       ├── RecentGrades.tsx
│       └── NotificationsFeed.tsx
│
├── lib/
│   ├── utils.ts                    ← cn() helper
│   └── constants.ts
│
├── hooks/
│   ├── useAttendance.ts
│   └── useNotifications.ts
│
└── types/
    ├── attendance.ts
    ├── grades.ts
    └── course.ts
```

---

## 9. Code Templates

### `lib/utils.ts`

```typescript
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### `app/layout.tsx` (Root)

```tsx
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "AttendX — Student Portal",
  description: "College ERP Student Dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
```

### Grade Badge

```tsx
// src/components/ui/GradeBadge.tsx
import { cn } from "@/lib/utils";

const GRADE_STYLES: Record<string, string> = {
  "A+": "bg-success/15 text-success",
  "A":  "bg-success/15 text-success",
  "B+": "bg-accent/15 text-accent",
  "B":  "bg-accent/10 text-accent",
  "C":  "bg-warning/15 text-warning",
  "F":  "bg-danger/15 text-danger",
};

export function GradeBadge({ grade }: { grade: string }) {
  return (
    <span className={cn(
      "inline-flex items-center justify-center w-9 h-9 rounded-[10px] text-sm font-bold",
      GRADE_STYLES[grade] ?? "bg-surface-2 text-muted"
    )}>
      {grade}
    </span>
  );
}
```

### Skeleton Loader

```tsx
// src/components/ui/Skeleton.tsx
import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn(
      "animate-pulse rounded-ios bg-surface-2",
      className
    )} />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-4 w-48" />
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-4">
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    </div>
  );
}
```

---

## ⚡ Quick Wins (Do These First)

```
1. Fix app/(dashboard)/layout.tsx — this alone restores 80% of broken layout
2. Add "use client" to any component using hooks
3. Update tailwind.config.ts content[] paths to include src/app/**
4. Import globals.css in app/layout.tsx only
5. Move sidebar OUT of root layout INTO (dashboard) group
```

---

## 📐 iOS Design Rules to Never Break

```
✓ Border radius: 14px cards, 10px elements, 8px small chips
✓ Spacing: 4px base unit. Sections: 24px gap. Cards: 20px padding.
✓ Typography: No bold below 12px. Headings tight tracking (-0.025em).
✓ Colors: Max 3 text colors per screen (primary, secondary, muted).
✓ Motion: Spring easing only. cubic-bezier(0.16, 1, 0.3, 1).
✓ Depth: 3 surface levels only (background, surface, surface-2).
✓ Borders: 50–60% opacity borders, never solid white borders.
✓ Icons: 18px nav icons, 20px stat icons. Consistent weight (1.5px stroke).
```

---

*Generated for AttendX ERP · Next.js 14 App Router · iOS Minimal Dark Theme*