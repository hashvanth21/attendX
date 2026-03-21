# AttendX Design System - Quick Reference Guide

## 🎨 Colors

### Text Colors
```css
--text-primary    #ffffff     /* Main text, headings */
--text-secondary  #94a3b8     /* Secondary text */
--text-muted      #8892a8     /* Muted/disabled text */
--text-faint      #5a6577     /* Very faint text */
```

### Background Colors
```css
--bg-primary      #020617     /* Page background */
--bg-card         #0f172a     /* Card background */
--bg-card-solid   #0a0f1b     /* Solid card (darker) */
--bg-hover        #1e293b     /* Hover state */
--bg-hover-subtle rgba(..., 0.04) /* Subtle hover */
```

### Accent Colors
```css
--accent          #4f46e5     /* Primary interactive */
--accent-soft     #7b78f2     /* Lighter accent text */
--accent-glow     rgba(..., 0.12) /* Accent background */
--accent-border   rgba(..., 0.3) /* Accent borders */
```

### Status Colors
```css
--success         #10b981     /* Green */
--warning         #f59e0b     /* Amber */
--danger          #ef4444     /* Red */
--info            #3b82f6     /* Blue */
```

### Borders
```css
--border          #334155     /* Default border */
--border-card     #1e293b     /* Card border */
--border-hover    #475569     /* Hover border */
--border-input    #334155     /* Input border */
```

---

## 📏 Spacing

### Gap Utilities
```css
.gap-1    0.25rem  (4px)
.gap-2    0.5rem   (8px)    ← Text/inline spacing
.gap-3    0.75rem  (12px)
.gap-4    1rem     (16px)   ← Default
.gap-6    1.5rem   (24px)   ← Cards
.gap-8    2rem     (32px)   ← Sections
.gap-12   3rem     (48px)   ← Major sections
```

### Padding Guide
```css
Small component:   0.5rem (0.5rem all sides)
Normal component:  1rem (1rem all sides)
Card:             1.5rem (1.5rem all sides)
Section:          2rem (2rem all sides)
```

---

## 🔷 Border Radius

```css
--radius-xs    0.25rem (4px)    ← Small inputs
--radius-sm    0.375rem (6px)   ← Buttons
--radius-md    0.5rem (8px)     ← Form fields
--radius-lg    0.75rem (12px)   ← Cards
--radius-xl    1rem (16px)      ← Large panels
--radius-full  999px            ← Avatars/badges
```

---

## 🌈 Shadows

```css
--shadow-xs       Subtle (1px)
--shadow-sm       Small (3px)
--shadow-md       Medium (6px)   ← Default hover
--shadow-lg       Large (15px)   ← Modals
--shadow-xl       XL (25px)      ← Max elevation
--shadow-glow     Accent glow    ← Focus/highlight
```

---

## ⏱️ Animation & Transitions

### Speeds
```css
--transition-fast  0.15s   ← Hover effects
--transition-base  0.2s    ← Default
--transition-slow  0.3s    ← Entrance animations
```

### Easing
```css
--ease        ease (standard)
--ease-apple  cubic-bezier(0.22, 1, 0.36, 1)  ← Bouncy
--ease-spring cubic-bezier(0.34, 1.56, 0.64, 1) ← Very bouncy
```

### Animations
```css
slideUp    Fade in from below
fadeIn     Opacity fade
slideIn    Horizontal entrance
pulse      Pulsing opacity
livePulse  Live indicator
```

---

## 📝 Typography

### Sizes
```css
.page-title      1.875rem (30px)   ← Main heading
.section-title   1.25rem (20px)    ← Section heading
.primary-data    1.75rem (28px)    ← Large stats
.text-lg         1.125rem (18px)   ← Large text
.text-base       1rem (16px)       ← Body text
.text-sm         0.875rem (14px)   ← Small text
.text-xs         0.75rem (12px)    ← Extra small
```

### Weights
```css
.font-light      300
.font-normal     400
.font-medium     500
.font-semibold   600
.font-bold       700
```

---

## 🔘 Components

### Buttons
```html
<button class="btn btn-primary">Submit</button>
<button class="btn btn-secondary">Secondary</button>
<button class="btn btn-ghost">Cancel</button>
<button class="btn btn-lg btn-primary">Large</button>
<button class="btn btn-sm btn-ghost">Small</button>
<button class="btn-icon">🔄</button>
```

### Cards
```html
<div class="card">
  <h3 class="section-title">Card Title</h3>
  <p class="secondary-text">Card content</p>
</div>
```

### Inputs
```html
<input class="input" type="text" placeholder="Enter...">
<textarea class="input" placeholder="Message..."></textarea>
<select class="input">
  <option>Option 1</option>
</select>
```

### Badges
```html
<span class="badge badge-success">Active</span>
<span class="badge badge-danger">Error</span>
<span class="badge badge-warning">Warning</span>
<span class="badge badge-info">Info</span>
```

### Status Indicators
```html
<span class="status-dot present"></span>    ← Green
<span class="status-dot late"></span>       ← Amber
<span class="status-dot bunked"></span>     ← Red
<span class="status-dot absent"></span>     ← Gray
```

### Status Badges
```html
<span class="status-badge present">Present</span>
<span class="status-badge late">Late</span>
<span class="status-badge bunked">Bunked</span>
<span class="status-badge absent">Absent</span>
```

---

## 📐 Flexbox Utilities

```css
.flex             display: flex
.flex-col         flex-direction: column
.items-center     align-items: center
.items-start      align-items: flex-start
.items-end        align-items: flex-end
.justify-center   justify-content: center
.justify-between  justify-content: space-between
.justify-end      justify-content: flex-end
.justify-start    justify-content: flex-start
```

### Example
```html
<div class="flex items-center justify-between gap-4">
  <h2 class="section-title">Title</h2>
  <button class="btn btn-primary">Action</button>
</div>
```

---

## 📊 Grid System

### 12-Column Layout
```html
<div class="grid-dashboard">
  <div class="col-span-8">Main Content</div>
  <div class="col-span-4">Sidebar</div>
</div>

<!-- All combinations work: 1-12 -->
<div class="col-span-6">Half width</div>
<div class="col-span-3">Quarter width</div>
```

### Responsive Grid
```html
<div class="stat-cards-row">
  <!-- Auto-responsive, min 260px cards -->
  <div>Card 1</div>
  <div>Card 2</div>
</div>
```

---

## 📱 Responsive Breakpoints

```css
@media (max-width: 1024px) { /* Tablet */ }
@media (max-width: 768px)  { /* Small Tablet */ }
@media (max-width: 640px)  { /* Mobile */ }
```

### Layout Dimensions
```css
--sidebar-width: 256px
--navbar-height: 64px
Max content width: 1400px
```

---

## 🎯 Common Patterns

### Card with Header
```html
<div class="card">
  <h3 class="section-title">Title</h3>
  <p class="secondary-text">Subtitle</p>
  <!-- Content -->
  <div class="flex gap-4 justify-end" style="margin-top: 1.5rem;">
    <button class="btn btn-ghost">Cancel</button>
    <button class="btn btn-primary">Submit</button>
  </div>
</div>
```

### Stat Card
```html
<div class="card">
  <div class="flex items-center gap-3">
    <div style="background: var(--accent-glow); width: 40px; height: 40px; border-radius: var(--radius-md);">
      <!-- Icon -->
    </div>
    <div>
      <div class="text-xs">Label</div>
      <div class="primary-data">42</div>
    </div>
  </div>
</div>
```

### Flex Row with Status
```html
<div class="flex items-center justify-between gap-4">
  <h4 class="section-title">Item Name</h4>
  <span class="status-badge present">Present</span>
</div>
```

---

## 🚫 Common Mistakes (DON'T DO THIS)

```css
/* ❌ Hardcoded color */
color: #94a3b8;

/* ✅ Use variable */
color: var(--text-secondary);

---

/* ❌ Pixel spacing */
padding: 20px;

/* ✅ Use rem */
padding: 1.25rem;

---

/* ❌ Magic border radius */
border-radius: 6px;

/* ✅ Use variable */
border-radius: var(--radius-md);

---

/* ❌ Custom shadow */
box-shadow: 0 4px 8px rgba(0,0,0,0.1);

/* ✅ Use variable */
box-shadow: var(--shadow-md);

---

/* ❌ Inline transition */
transition: all 0.2s ease;

/* ✅ Use variable */
transition: all var(--transition-base);

---

/* ❌ Mixed spacing */
margin: 20px;
padding: 1rem;

/* ✅ Consistent units */
margin: 1.25rem;
padding: 1rem;
```

---

## 🔍 Debugging Checklist

- [ ] Using CSS variables (not hardcoded colors)?
- [ ] Using rem units (not px)?
- [ ] Using defined border radius?
- [ ] Using shadow variables?
- [ ] Using transition variables?
- [ ] Proper text color contrast?
- [ ] Touch targets ≥ 44x44px?
- [ ] Tested at all breakpoints?
- [ ] Proper focus states?
- [ ] Animation timings match design?

---

## 📚 Full Reference

For complete details, see:
- **DESIGN_SYSTEM.md** - Full documentation
- **globals.css** - All variable definitions
- **FIXES_APPLIED.md** - What was changed and why

---

## 💡 Pro Tips

1. **Use gap instead of margin** - Better spacing consistency
   ```html
   <div class="flex gap-4"><!-- Better --></div>
   ```

2. **Prefer flex for alignment** - More reliable than margins
   ```html
   <div class="flex items-center justify-between"><!-- Good --></div>
   ```

3. **Use animations for feedback** - Improves UX
   ```html
   <div class="anim-up"><!-- Auto animates --></div>
   ```

4. **Mobile-first responsive** - Easier to maintain
   ```css
   .component { /* Mobile */ }
   @media (min-width: 768px) { /* Tablet */ }
   @media (min-width: 1024px) { /* Desktop */ }
   ```

5. **Leverage status colors** - User doesn't need to read status
   ```html
   <span class="status-dot present"></span> <!-- Green = Present -->
   ```

---

**Last Updated**: March 2026
**Quick Ref Version**: 1.0
