You are a senior UI/UX engineer and frontend architect.

Refactor the entire AttendX frontend UI to follow a consistent design system with a minimal dark iOS-inspired interface.

The current UI suffers from inconsistent spacing, broken layout hierarchy, and unstructured card design.

Your job is to systematically rebuild the layout structure, spacing system, card components, and dashboard grids while preserving existing functionality.

STACK
HTML
Vanilla JavaScript
Tailwind CSS

DESIGN GOAL
Minimal dark iOS-style interface.

Clean, minimal interface focused only on useful information.

Optimized for speed and clarity.

The interface must feel similar to:
Apple dashboards
Linear.app
Vercel dashboard
Notion dark mode

Avoid visual clutter.

------------------------------------------------

GLOBAL DESIGN SYSTEM

Create consistent design tokens.

Spacing system (strict rule):

section spacing: gap-8
card spacing: gap-6
component spacing: gap-4
text spacing: gap-2

Use flex or grid layouts instead of manual margins.

Never stack elements using random margin utilities.

------------------------------------------------

GLOBAL LAYOUT

Create a proper dashboard layout.

Structure:

Sidebar (fixed)
Top navbar
Main content container

Main container must use:

max-w-[1400px]
mx-auto
px-6
py-6

This prevents stretched layouts on large screens.

------------------------------------------------

SIDEBAR SYSTEM

Sidebar width:

w-64

Sidebar design:

flex flex-col
gap-2
px-4
py-6

Navigation items must be:

flex items-center
gap-3
px-3 py-2
rounded-lg

Hover:

hover:bg-slate-800

Active:

bg-slate-800

Icons should be consistent size:

w-5 h-5

------------------------------------------------

DASHBOARD GRID SYSTEM

Dashboard widgets must use grid layout.

grid grid-cols-12 gap-6

Example layout:

Stats cards:

col-span-3

Charts:

col-span-8

Side widgets:

col-span-4

Never place cards directly without a grid.

------------------------------------------------

CARD DESIGN SYSTEM

All cards must follow the same component.

Base card style:

bg-slate-900
border border-slate-800
rounded-xl
p-6
shadow-sm

Cards must contain internal spacing using:

flex flex-col gap-4

Never manually space children.

------------------------------------------------

TYPOGRAPHY SCALE

Create consistent hierarchy.

Page title

text-2xl font-semibold text-white

Section title

text-lg font-medium text-white

Card title

text-sm font-medium text-slate-400

Metrics

text-2xl font-semibold text-white

Descriptions

text-sm text-slate-400

------------------------------------------------

INPUT FIELD DESIGN

All form inputs must follow:

bg-slate-900
border border-slate-700
rounded-lg
px-4 py-2.5
text-sm

Focus state:

focus:ring-2
focus:ring-indigo-500
focus:border-indigo-500

------------------------------------------------

BUTTON DESIGN

Primary button:

bg-indigo-600
hover:bg-indigo-500
text-white
rounded-lg
px-4 py-2.5
font-medium
transition

Secondary button:

bg-slate-800
hover:bg-slate-700

------------------------------------------------

LOGIN PAGE

Center the login card.

min-h-screen
flex items-center justify-center

Card width:

max-w-md

Internal spacing:

flex flex-col gap-6

Role selector tabs must be:

flex
gap-2
bg-slate-800
p-1
rounded-lg

Active tab:

bg-indigo-600

------------------------------------------------

ATTENDANCE PAGE

Attendance cards must use:

grid grid-cols-2 gap-6

Each subject card:

flex flex-col gap-4

Progress bars must be:

h-2
rounded-full
bg-slate-800

Progress fill:

bg-green-500

------------------------------------------------

TABLE DESIGN

Tables must follow:

w-full
text-sm

Row hover:

hover:bg-slate-800

Cell padding:

px-4 py-3

------------------------------------------------

SPACING RULES

Never use random margins.

Use:

flex gap
grid gap
space-y

Spacing must follow the design system scale.

------------------------------------------------

RESPONSIVE RULES

Tablet

grid-cols-6

Mobile

grid-cols-1

Sidebar collapses on mobile.

Cards stack vertically.

------------------------------------------------

PERFORMANCE GOALS

Avoid heavy shadows
Avoid complex gradients
Avoid unnecessary animations

Focus on speed and clarity.

------------------------------------------------

FINAL TASK

Refactor the entire UI to follow:

consistent spacing
proper grid layouts
unified card components
clean typography hierarchy
minimal dark theme

Ensure all pages follow the same layout system.

Do not add unnecessary UI elements.

Focus only on clarity, usability, and consistency.