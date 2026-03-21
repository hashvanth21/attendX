# AttendX Design System Documentation

## Overview

This document outlines the comprehensive design system used across the AttendX college management platform. The system is built on CSS variables, ensuring consistency, maintainability, and ease of theming.

---

## 1. Color Palette

### Core Colors

All colors are defined as CSS variables in `src/styles/globals.css`.

#### Primary Brand Colors
```css
--accent: #4f46e5 (Indigo primary)
--accent-soft: #7b78f2 (Lighter accent)
--accent-border: rgba(79, 70, 229, 0.3) (Accent border)
--accent-glow: rgba(94, 92, 230, 0.12) (Accent background)
```

#### Semantic Colors (Status)
```css
--success: #10b981 (Green - positive actions)
--success-soft: rgba(16, 185, 129, 0.1)

--warning: #f59e0b (Amber - warnings)
--warning-soft: rgba(245, 158, 11, 0.1)

--danger: #ef4444 (Red - destructive actions)
--danger-soft: rgba(239, 68, 68, 0.1)

--info: #3b82f6 (Blue - informational)
--info-soft: rgba(59, 130, 246, 0.1)
```

#### Neutral Colors (Dark Theme)
```css
--bg-primary: #020617 (Darkest background)
--bg-card: #0f172a (Card background)
--bg-card-solid: #0a0f1b (Solid card background)
--bg-input: #0f172a (Input background)
--bg-hover: #1e293b (Hover state background)
--bg-hover-subtle: rgba(255, 255, 255, 0.04) (Subtle hover)

--text-primary: #ffffff (Primary text)
--text-secondary: #94a3b8 (Secondary text)
--text-muted: #8892a8 (Muted text)
--text-faint: #5a6577 (Faint text)

--border: #334155 (Default borders)
--border-card: #1e293b (Card borders)
--border-input: #334155 (Input borders)
--border-hover: #475569 (Hover borders)
```

#### Slate Palette (Supporting)
```css
--slate-50: #f8fafc
--slate-100: #f1f5f9
--slate-200: #e2e8f0
--slate-300: #cbd5e1
--slate-400: #94a3b8
--slate-500: #64748b
--slate-600: #475569
--slate-700: #334155
--slate-800: #1e293b
--slate-900: #0f172a
--slate-950: #020617
```

#### Indigo Palette (Primary Brand)
```css
--indigo-500: #6366f1
--indigo-600: #4f46e5 (Primary CTA)
--indigo-700: #4338ca
```

---

## 2. Typography

### Font Family
```css
--font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
```

### Typography Scales

| Class | Size | Weight | Use Case |
|-------|------|--------|----------|
| `.page-title` | 1.875rem (30px) | 700 | Page headings |
| `.section-title` | 1.25rem (20px) | 600 | Section headings |
| `.text-xl` | 1.25rem | 400 | Large text |
| `.text-lg` | 1.125rem | 400 | Medium-large text |
| `.text-base` | 1rem | 400 | Body text |
| `.primary-data` | 1.75rem (28px) | 700 | Large stats/data |
| `.text-sm` | 0.875rem | 400 | Small text, labels |
| `.secondary-text` | 0.9375rem (15px) | 400 | Secondary descriptions |
| `.card-title` | 0.875rem | 600 | Card titles |
| `.text-xs` | 0.75rem | 400 | Extra small text |

### Font Weights
```css
.font-light { font-weight: 300; }
.font-normal { font-weight: 400; }
.font-medium { font-weight: 500; }
.font-semibold { font-weight: 600; }
.font-bold { font-weight: 700; }
```

---

## 3. Spacing System

All spacing is based on a consistent 0.25rem (4px) unit system.

```css
0.25rem (4px)   - xs spacing
0.5rem (8px)    - sm spacing
0.75rem (12px)  - md spacing
1rem (16px)     - lg spacing (default)
1.25rem (20px)  - xl spacing
1.5rem (24px)   - 2xl spacing
2rem (32px)     - 3xl spacing
3rem (48px)     - 4xl spacing
```

### Gap Utilities
```css
.gap-1 { gap: 0.25rem; }    /* 4px - tight */
.gap-2 { gap: 0.5rem; }     /* 8px - text/inline spacing */
.gap-3 { gap: 0.75rem; }    /* 12px - small components */
.gap-4 { gap: 1rem; }       /* 16px - default components */
.gap-6 { gap: 1.5rem; }     /* 24px - cards */
.gap-8 { gap: 2rem; }       /* 32px - page sections */
.gap-12 { gap: 3rem; }      /* 48px - major sections */
```

---

## 4. Border Radius

```css
--radius-xs: 0.25rem (4px)
--radius-sm: 0.375rem (6px)
--radius-md: 0.5rem (8px)
--radius-lg: 0.75rem (12px)
--radius-xl: 1rem (16px)
--radius-2xl: 1.5rem (24px)
--radius-full: 999px (circular)
```

### Usage Guide
- `radius-sm`: Small buttons, form inputs
- `radius-md`: Input fields, toggles
- `radius-lg`: Cards, modals, containers
- `radius-xl`: Large panels
- `radius-full`: Avatars, badges

---

## 5. Shadows

```css
--shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05)
--shadow-sm: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)
--shadow-glow: 0 0 20px rgba(94, 92, 230, 0.15) (Accent glow)
```

### Usage Guide
- `shadow-xs`: Subtle elevation
- `shadow-sm`: Small components hover
- `shadow-md`: Default hover state
- `shadow-lg`: Modal/drawer
- `shadow-xl`: Maximum elevation
- `shadow-glow`: Accent/focus states

---

## 6. Transitions & Animations

### Transition Speeds
```css
--transition-fast: all 0.15s ease
--transition-base: all 0.2s ease
--transition-slow: all 0.3s ease
```

### Easing Functions
```css
--ease: cubic-bezier(0.4, 0, 0.2, 1) (Standard)
--ease-apple: cubic-bezier(0.22, 1, 0.36, 1) (Bouncy/Spring)
--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1) (Extra bouncy)
```

### Predefined Animations
```css
@keyframes slideUp /* Entrance animation from below */
@keyframes fadeIn /* Opacity animation */
@keyframes slideIn /* Horizontal entrance */
@keyframes pulse /* Pulsing opacity */
@keyframes livePulse /* Live indicator pulse */
```

### Animation Utility Classes
```css
.anim-up { animation: slideUp 0.3s ease forwards; }
.d1 { animation-delay: 0.05s; }
.d2 { animation-delay: 0.10s; }
.d3 { animation-delay: 0.15s; }
.d4 { animation-delay: 0.20s; }
.d5 { animation-delay: 0.25s; }
```

---

## 7. Components

### Buttons

#### Variants
```css
.btn-primary    /* Accent background, white text - primary actions */
.btn-secondary  /* Gray background, white text - secondary actions */
.btn-ghost      /* Transparent, bordered - tertiary actions */
```

#### Sizes
```css
.btn-sm  /* Small: 0.5rem 0.75rem, text-sm */
.btn     /* Medium: 0.625rem 1rem, text-sm (default) */
.btn-lg  /* Large: 0.75rem 1.5rem, text-base */
```

#### Example
```html
<button class="btn btn-primary">Submit</button>
<button class="btn btn-ghost btn-sm">Cancel</button>
<button class="btn-icon" title="Close">✕</button>
```

### Cards

```html
<div class="card">
  <h3 class="section-title">Card Title</h3>
  <p class="secondary-text">Card description</p>
</div>
```

Features:
- `background: var(--bg-card)`
- `border: 1px solid var(--border-card)`
- `border-radius: var(--radius-lg)`
- `padding: 1.5rem`
- Hover elevates with `shadow-md`

### Input Fields

```html
<input class="input" type="text" placeholder="Search..." />
```

Features:
- Full width by default
- Focus ring on accent color
- Disabled state support
- Placeholder styling

### Badges

```html
<span class="badge badge-success">Active</span>
<span class="badge badge-danger">Error</span>
```

Variants: `badge-success`, `badge-danger`, `badge-warning`, `badge-info`, `badge-accent`, `badge-muted`

### Status Indicators

#### Dots
```html
<span class="status-dot present"></span>
<span class="status-dot late"></span>
<span class="status-dot bunked"></span>
```

Available statuses: `present`, `late`, `left-early`, `bunked`, `absent`, `excused`, `upcoming`

#### Badges
```html
<span class="status-badge present">Present</span>
```

---

## 8. Layout System

### Grid System

#### 12-Column Dashboard Grid
```html
<div class="grid-dashboard">
  <div class="col-span-8">Main content</div>
  <div class="col-span-4">Sidebar</div>
</div>
```

Available spans: `col-span-1` through `col-span-12`

### Flexbox Utilities

```css
.flex                 /* display: flex; */
.flex-col             /* flex-direction: column; */
.items-center         /* align-items: center; */
.items-start          /* align-items: flex-start; */
.items-end            /* align-items: flex-end; */
.justify-between      /* justify-content: space-between; */
.justify-center       /* justify-content: center; */
.justify-start        /* justify-content: flex-start; */
.justify-end          /* justify-content: flex-end; */
```

### App Structure

```
.app-wrapper
├── .sidebar (256px fixed)
└── .main-area
    ├── .navbar (64px fixed)
    └── .main-content
        ├── .page-header
        ├── .stats-row (responsive grid)
        └── .grid-dashboard (12-col grid)
```

---

## 9. Responsive Design

### Layout Dimensions
```css
--sidebar-width: 256px
--navbar-height: 64px
--max-content-width: 1400px
```

### Breakpoints

| Breakpoint | Screen Size | Changes |
|------------|-------------|---------|
| Desktop | > 1024px | Full sidebar, 2-column grid |
| Tablet | 768px - 1024px | Collapsible sidebar, 1-column grid |
| Mobile | < 768px | Hidden sidebar, mobile bottom nav, optimized spacing |

#### Responsive Grid Behavior
```css
/* Desktop: 4 columns */
@media (max-width: 1024px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
}

/* Tablet: 2 columns */
@media (max-width: 768px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); }
}

/* Mobile: 1 column */
@media (max-width: 640px) {
  .stats-row { grid-template-columns: 1fr; }
  .subject-grid { grid-template-columns: 1fr; }
}
```

---

## 10. State Variations

### Hover States
```css
.card:hover {
  border-color: var(--border-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.btn:hover {
  background: var(--indigo-700);
  box-shadow: 0 0 0 3px var(--accent-glow);
}
```

### Active States
```css
.sidebar-link.active {
  background: var(--bg-hover);
  color: var(--accent);
}

.session-tab.active {
  border-color: var(--accent);
  background: var(--accent-glow);
}
```

### Disabled States
```css
.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input:disabled {
  background: var(--bg-hover);
  cursor: not-allowed;
  opacity: 0.6;
}
```

---

## 11. Best Practices

### ✅ DO

1. **Use CSS Variables** - Always use CSS variables for colors, spacing, shadows
   ```css
   color: var(--text-primary);
   background: var(--bg-card);
   ```

2. **Consistent Spacing** - Use gap utilities for component spacing
   ```html
   <div class="flex gap-4">
     <!-- Components with consistent spacing -->
   </div>
   ```

3. **Responsive Design** - Use mobile-first approach with breakpoints
   ```css
   .component { /* Mobile styles */ }
   @media (max-width: 768px) { /* Tablet */ }
   @media (max-width: 1024px) { /* Desktop */ }
   ```

4. **Semantic Colors** - Use semantic color variables for status/state
   ```css
   background: var(--success-soft);
   color: var(--success);
   ```

### ❌ DON'T

1. **Hardcoded Colors** - Avoid inline color values
   ```css
   /* ❌ Wrong */
   color: #94a3b8;
   
   /* ✅ Right */
   color: var(--text-secondary);
   ```

2. **Inconsistent Spacing** - Don't mix px and rem units
   ```css
   /* ❌ Wrong */
   padding: 20px 24px;
   
   /* ✅ Right */
   padding: 1.25rem 1.5rem;
   ```

3. **Multiple Shadow Styles** - Stick to shadow scale
   ```css
   /* ❌ Wrong */
   box-shadow: 0 4px 8px rgba(0,0,0,0.15);
   
   /* ✅ Right */
   box-shadow: var(--shadow-md);
   ```

4. **Magic Numbers** - Use defined radius values
   ```css
   /* ❌ Wrong */
   border-radius: 6px;
   
   /* ✅ Right */
   border-radius: var(--radius-md);
   ```

---

## 12. Layout Fixes Applied

### Grid System
- Fixed 12-column grid with proper colspan alignment
- Added responsive grid for stat cards: `repeat(auto-fit, minmax(260px, 1fr))`
- Removed conflicting inline pixel-based spacing

### Spacing Consistency
- Converted all hardcoded padding/margin to rem units
- Unified gap utilities across all components
- Consistent 0.25rem base unit throughout

### Color Consistency
- Added missing CSS variables (23 previously undefined)
- Replaced all hardcoded color values with variables
- Unified status color system across pages

### Typography
- Established consistent text hierarchy
- Defined specific use cases for each size
- Improved readability on mobile devices

### Animation Fixes
- Added missing easing function definitions
- Defined all animation keyframes in globals.css
- Consistent timing across transitions

### Responsive Design
- Established mobile-first approach
- Clear breakpoints at 640px, 768px, 1024px
- Fixed sidebar margin shifts on tablet
- Optimized touch targets for mobile

---

## 13. Migration Guide (Legacy → React/Tailwind)

For the new React frontend (`/frontend`), the design system principles remain the same but use Tailwind classes:

### Color Mapping
```
Legacy CSS var → Tailwind class
--text-primary → text-white
--text-secondary → text-slate-400
--accent → bg-indigo-600
--success → text-green-500
```

### Spacing Mapping
```
Legacy CSS var → Tailwind class
gap: 1rem → gap-4
p: 1.5rem → p-6
mx-auto → mx-auto
```

### Component Example
```jsx
// Legacy
<div class="card">
  <h3 class="section-title">Title</h3>
  <p class="secondary-text">Description</p>
</div>

// React + Tailwind
<Card>
  <CardTitle>Title</CardTitle>
  <CardDescription>Description</CardDescription>
</Card>
```

---

## 14. Accessibility Considerations

### Color Contrast
- All text colors meet WCAG AA standards (4.5:1 for normal text)
- Status indicators use both color and shape/pattern

### Typography
- Base font size: 16px (1rem)
- Line height: 1.5 for readability
- Maximum line length: 70-80 characters recommended

### Interactive Elements
- Minimum touch target: 44x44px
- Visible focus states on all buttons/inputs
- Clear hover/active state differentiation

### Animations
- Respects `prefers-reduced-motion` media query
- No auto-playing animations
- Animations aid usability, not distract

---

## 15. File Structure

```
src/styles/
├── globals.css       ← All CSS variables & base utilities
├── dashboard.css     ← Layout, grid, stat cards
├── navbar.css        ← Navigation bar styles
├── sidebar.css       ← Sidebar & mobile nav
├── pages.css         ← Page-specific components (1100+ lines)
└── student.css       ← Student dashboard extensions

frontend/
├── tailwind.config.js ← Tailwind theme extensions
├── src/index.css      ← Tailwind imports + custom classes
└── src/components/ui/ ← React UI components
```

---

## 16. Future Improvements

1. **Dark/Light Theme Toggle** - Extend CSS variables to support theme switching
2. **Component Library** - Formalize component variants with Storybook
3. **Design Tokens** - Convert CSS variables to design tokens system
4. **Accessibility Audit** - Comprehensive WCAG AAA compliance
5. **Performance Optimization** - CSS optimization and critical path CSS

---

## Support & Questions

For design system questions or to propose changes:
1. Review this documentation
2. Check `globals.css` for available variables
3. Test responsive behavior at all breakpoints
4. Maintain consistency with existing patterns

**Last Updated**: March 2026
**System Version**: 2.0 (Fixed & Consolidated)
