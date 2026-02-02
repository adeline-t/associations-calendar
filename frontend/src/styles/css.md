# 📁 Project Files Export

Generated on: Sun Feb  1 22:45:19 CET 2026

## 📄 app.css
**Path:** `app.css`

```
@import "./reset.css";
@import "./base.css";
@import "./buttons.css";
@import "./forms.css";
@import "./modal.css";
@import "./badges.css";
@import "./changelog.css";
@import "./header.css";
@import "./mobile-menu.css";
@import "./home-selector.css";
@import "./user-selector.css";
@import "./pills.css";
@import "./errors.css";
@import "./utilities.css";
@import "./alerts.css";
@import "./lists.css";
@import "./table.css";
@import "./card.css";
@import "./loading.css";
```

---

## 📄 alerts.css
**Path:** `common/alerts.css`

```
/* styles/alerts.css */
@import "./variables.css";

.alert {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
}

.alert-success {
  background: #e8f5e9;
  color: #2e7d32;
}

.alert-error {
  background: #fdecea;
  color: var(--color-danger);
}
```

---

## 📄 badges.css
**Path:** `common/badges.css`

```
/* styles/badges.css */
@import "./variables.css";

.badge {
  display: inline-block;
  padding: var(--space-1) var(--space-2);
  border-radius: var(--radius-round);
  font-size: var(--font-size-xs);
  font-weight: 600;
  background-color: var(--badge-bg-default);
  color: var(--badge-text-default);
}

/* Example semantic variations */
.badge[data-type="admin"] {
  background-color: var(--color-primary);
  color: white;
}

.badge[data-type="inactive"] {
  background-color: #ddd;
  color: #666;
}
```

---

## 📄 base.css
**Path:** `common/base.css`

```
/* styles/base.css */
@import "./variables.css";

body {
  font-family: var(--font-family-base);
  font-size: var(--font-size-md);
  line-height: var(--line-height-base);
  color: var(--color-text);
  background-color: var(--color-background);
}

a {
  color: var(--color-primary);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

h1 {
  font-size: var(--font-size-2xl);
  margin-bottom: var(--space-4);
}

h2 {
  font-size: var(--font-size-xl);
  margin-bottom: var(--space-3);
}

h3 {
  font-size: var(--font-size-lg);
  margin-bottom: var(--space-2);
}

p {
  margin-bottom: var(--space-3);
}
```

---

## 📄 buttons.css
**Path:** `common/buttons.css`

```
/* styles/buttons.css */
@import "./variables.css";

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition:
    background-color 0.2s ease,
    transform 0.1s ease;
}

.btn:active {
  transform: translateY(1px);
}

/* Primary */
.btn-primary {
  background-color: var(--color-primary);
  color: white;
}

.btn-primary:hover {
  background-color: var(--color-primary-hover);
}

/* Danger */
.btn-danger {
  background-color: var(--color-danger);
  color: white;
}

.btn-danger:hover {
  background-color: var(--color-danger-hover);
}

/* Secondary / Cancel */
.btn-secondary,
.btn-cancel {
  background-color: var(--color-secondary);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

.btn-secondary:hover,
.btn-cancel:hover {
  background-color: var(--color-secondary-hover);
}

.btn-icon-modern {
  background: transparent;
  border: none;
  padding: var(--space-1);
  border-radius: var(--radius-sm);
  cursor: pointer;
  color: var(--color-text-muted);
}

.btn-icon-modern:hover {
  background: var(--color-background);
  color: var(--color-text);
}

.btn-icon-modern.danger:hover {
  color: var(--color-danger);
}
```

---

## 📄 card.css
**Path:** `common/card.css`

```
/* styles/user-card.css */
@import "./variables.css";

.modal-header-content {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.info-card-avatar {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-round);
  background: var(--color-background);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-header-text h2 {
  margin: 0;
}

.detail-card-meta {
  display: flex;
  gap: var(--space-2);
  margin-top: var(--space-1);
}

.header-actions-group {
  margin-left: auto;
  display: flex;
  gap: var(--space-2);
}

.modal-content-scrollable {
  max-height: 70vh;
  overflow-y: auto;
}

/* Info cards */
.info-card {
  margin-bottom: var(--space-4);
}

.info-card-header h3 {
  margin-bottom: var(--space-2);
}

.info-card-body {
  display: flex;
  gap: var(--space-4);
}

.flex-row {
  flex-direction: row;
}

.info-item-modern {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.info-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}
```

---

## 📄 components.css
**Path:** `common/components.css`

```
/* styles/components.css */
@import "./variables.css";

/* Buttons */
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  border: none;
  cursor: pointer;
  font-weight: 500;
}

.button--primary {
  background-color: var(--color-primary);
  color: #ffffff;
}

.button--primary:hover {
  background-color: var(--color-primary-hover);
}

.button--secondary {
  background-color: var(--color-surface);
  color: var(--color-text);
  border: 1px solid var(--color-border);
}

/* Cards */
.card {
  background-color: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  box-shadow: var(--shadow-sm);
}
```

---

## 📄 errors.css
**Path:** `common/errors.css`

```
/* styles/error-boundary.css */
@import "./variables.css";

.error-boundary {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-6);
  background: var(--color-background);
}

.error-boundary-content {
  background: white;
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  max-width: 600px;
  width: 100%;
  box-shadow: var(--shadow-lg);
  text-align: center;
}

.error-boundary-icon {
  font-size: 3rem;
  margin-bottom: var(--space-3);
}

.error-boundary-message {
  color: var(--color-text-muted);
  margin-bottom: var(--space-5);
}

.error-boundary-details {
  text-align: left;
  margin: var(--space-5) 0;
  padding: var(--space-3);
  background: #f5f5f5;
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
}

.error-boundary-details summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--color-primary);
}

.error-boundary-stack pre {
  background: white;
  padding: var(--space-3);
  border-radius: var(--radius-sm);
  overflow-x: auto;
  font-size: var(--font-size-xs);
  color: var(--color-danger);
}

.error-boundary-actions {
  display: flex;
  gap: var(--space-3);
  justify-content: center;
  margin-top: var(--space-5);
}

.error-boundary-count {
  margin-top: var(--space-4);
  padding: var(--space-2);
  background: #fff3cd;
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
}
```

---

## 📄 forms.css
**Path:** `common/forms.css`

```
/* styles/forms.css */
@import "./variables.css";

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  margin-bottom: var(--space-4);
}

.form-group label {
  font-size: var(--font-size-sm);
  font-weight: 600;
}

.form-input {
  padding: var(--space-2);
  border-radius: var(--radius-md);
  border: 1px solid var(--color-border);
  font-size: var(--font-size-md);
}

.form-input:focus {
  outline: none;
  border-color: var(--color-primary);
}

.form-error {
  color: var(--color-danger);
  font-size: var(--font-size-sm);
  margin-top: var(--space-2);
}

.entity-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

.form-section h3 {
  margin-bottom: var(--space-3);
}

.form-row {
  display: flex;
  gap: var(--space-3);
}

.required {
  color: var(--color-danger);
}

.error-message {
  color: var(--color-danger);
  font-size: var(--font-size-xs);
  margin-top: var(--space-1);
}

/* Segmented control */
.segmented-control {
  display: flex;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.segment-btn {
  flex: 1;
  padding: var(--space-2);
  background: white;
  border: none;
  cursor: pointer;
  font-size: var(--font-size-sm);
}

.segment-btn.active {
  background: var(--color-primary);
  color: white;
}

.event-form h2 {
  margin-bottom: var(--space-4);
}

.form-group--checkbox label {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-4);
}
```

---

## 📄 lists.css
**Path:** `common/lists.css`

```
/* styles/lists.css */
@import "./variables.css";

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
}

.list-header-actions {
  display: flex;
  gap: var(--space-2);
}

.list-filters {
  margin-bottom: var(--space-3);
}

.list-messages {
  margin-bottom: var(--space-3);
}
```

---

## 📄 loading.css
**Path:** `common/loading.css`

```
/* styles/loading.css */
@import "./variables.css";

.loading {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
```

---

## 📄 modal.css
**Path:** `common/modal.css`

```
/* styles/modal.css */
@import "./variables.css";

.modal-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.modal-body {
  margin: var(--space-4) 0;
  font-size: var(--font-size-md);
  line-height: var(--line-height-base);
}
```

---

## 📄 pills.css
**Path:** `common/pills.css`

```
/* styles/pills.css */
@import "./variables.css";

.filter-pills {
  display: flex;
  gap: var(--space-2);
  flex-wrap: wrap;
  margin-bottom: var(--space-4);
}

.pill {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-round);
  border: 1px solid var(--color-border);
  background: white;
  cursor: pointer;
  font-size: var(--font-size-sm);
}

.pill-active {
  background: var(--color-primary);
  color: white;
  border-color: var(--color-primary);
}
```

---

## 📄 reset.css
**Path:** `common/reset.css`

```
/* styles/reset.css */
*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  min-height: 100vh;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}

img,
svg,
video {
  display: block;
  max-width: 100%;
}

button,
input,
select,
textarea {
  font: inherit;
}
```

---

## 📄 table.css
**Path:** `common/table.css`

```
/* styles/table.css */
@import "./variables.css";

.table-container {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: collapse;
}

.table th,
.table td {
  padding: var(--space-2);
  border-bottom: 1px solid var(--color-border);
  text-align: left;
  font-size: var(--font-size-sm);
}

.table th {
  font-weight: 600;
  color: var(--color-text-muted);
}

.row-clickable {
  cursor: pointer;
}

.row-clickable:hover {
  background: var(--color-background);
}

.table-actions {
  text-align: right;
}
```

---

## 📄 utilities.css
**Path:** `common/utilities.css`

```
/* styles/utilities.css */
@import "./variables.css";

/* Spacing */
.mt-1 {
  margin-top: var(--space-1);
}
.mt-2 {
  margin-top: var(--space-2);
}
.mt-3 {
  margin-top: var(--space-3);
}
.mt-4 {
  margin-top: var(--space-4);
}

.mb-2 {
  margin-bottom: var(--space-2);
}
.mb-4 {
  margin-bottom: var(--space-4);
}

.p-2 {
  padding: var(--space-2);
}
.p-4 {
  padding: var(--space-4);
}

/* Layout */
.flex {
  display: flex;
}

.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.gap-2 {
  gap: var(--space-2);
}

.gap-4 {
  gap: var(--space-4);
}
```

---

## 📄 variables.css
**Path:** `common/variables.css`

```
/* styles/variables.css */
:root {
  /* =========================
     Colors
     ========================= */
  --color-primary: #d50000;
  --color-primary-hover: #b40000;

  --color-text: #333333;
  --color-text-muted: #666666;

  --color-background: #fff8e1;
  --color-surface: #ffffff;
  --color-border: #e0e0e0;
  --color-muted: #9a9ab0;

  /* Semantic */
  --color-success: #2e7d32;
  --color-warning: #ed6c02;
  --color-error: #d32f2f;

  /* =========================
   Button colors
   ========================= */
  --color-danger: #d50000;
  --color-danger-hover: #b40000;

  --color-secondary: #f5f5f5;
  --color-secondary-hover: #e0e0e0;

  /* =========================
   Badge colors
   ========================= */
  --badge-bg-default: #eeeeee;
  --badge-text-default: #333333;

  /* =========================
     Typography
     ========================= */
  --font-family-base:
    system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,
    Arial, sans-serif;

  --font-size-xs: 0.75rem; /* 12px */
  --font-size-sm: 0.875rem; /* 14px */
  --font-size-md: 1rem; /* 16px */
  --font-size-lg: 1.125rem; /* 18px */
  --font-size-xl: 1.25rem; /* 20px */
  --font-size-2xl: 1.5rem; /* 24px */

  --line-height-tight: 1.25;
  --line-height-base: 1.5;
  --line-height-loose: 1.75;

  /* =========================
     Spacing (8px scale)
     ========================= */
  --space-1: 0.25rem; /* 4px */
  --space-2: 0.5rem; /* 8px */
  --space-3: 0.75rem; /* 12px */
  --space-4: 1rem; /* 16px */
  --space-5: 1.5rem; /* 24px */
  --space-6: 2rem; /* 32px */
  --space-7: 3rem; /* 48px */

  /* =========================
     Radius
     ========================= */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-round: 9999px;

  /* =========================
     Shadows
     ========================= */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.12);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.16);

  /* =========================
     Z-index
     ========================= */
  --z-base: 0;
  --z-dropdown: 100;
  --z-modal: 1000;
  --z-toast: 1100;
}
```

---

## 📄 calendar.css
**Path:** `feature/calendar.css`

```
@import "./variables.css";

/* ───────────────────────────── */
/* PAGE */
/* ───────────────────────────── */

.calendar-page {
  min-height: 100vh;
  background: var(--color-background);
  padding: var(--space-5) var(--space-4);
}

.calendar-container {
  max-width: 1100px;
  margin: 0 auto;
}

/* Header */

.calendar-title {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  color: var(--color-text);
}

.calendar-subtitle {
  margin: 2px 0 0;
  font-size: 13px;
  color: var(--color-muted);
}

/* ───────────────────────────── */
/* VIEW SELECTOR */
/* ───────────────────────────── */

.view-selector {
  display: flex;
  background: var(--color-text);
  border-radius: var(--radius-lg);
  padding: 3px;
  gap: 2px;
}

.view-selector button {
  flex: 1;
  padding: 8px 0;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  background: transparent;
  color: var(--color-muted);
  transition: all 0.2s ease;
}

.view-selector button.active {
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

/* ───────────────────────────── */
/* LEGEND */
/* ───────────────────────────── */

.calendar-legend {
  display: flex;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
  flex-wrap: wrap;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  font-weight: 600;
  color: var(--color-muted);
}

.legend-color {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

/* ───────────────────────────── */
/* EVENT CARD */
/* ───────────────────────────── */

.event-card {
  background: var(--color-surface);
  border-radius: var(--radius-md);
  padding: var(--space-2) var(--space-3);
  border-left: 4px solid var(--event-color);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  margin-bottom: var(--space-2);
  position: relative;
  transition: box-shadow 0.2s;
}

.event-card:hover {
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.13);
}

.event-title {
  font-size: 13px;
  font-weight: 700;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.event-meta {
  font-size: 11px;
  color: var(--color-muted);
  margin-top: 2px;
}

/* Inscription button */

.event-action {
  font-size: 10px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 20px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.event-action.default {
  background: #f0f0f5;
  color: var(--color-text);
}

.event-action.active {
  background: #5cb85c;
  color: white;
}

.event-action.disabled {
  background: #ddd;
  color: #999;
  cursor: not-allowed;
}

/* Participants */

.event-participants {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.participant {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--event-color) 20%, white);
  border: 1.5px solid var(--event-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: 700;
  color: var(--event-color);
}

/* ───────────────────────────── */
/* WEEK VIEW */
/* ───────────────────────────── */

.week-grid {
  display: grid;
  gap: var(--space-3);
  margin: 0 auto;
}

.week-column {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  overflow: hidden;
}

.week-column.today {
  border-color: var(--color-primary);
}

/* Column header */

.week-column-header {
  padding: var(--space-3);
  background: #f6f6fa;
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.week-column.today .week-column-header {
  background: var(--color-primary);
  color: white;
}

/* ───────────────────────────── */
/* TIMELINE */
/* ───────────────────────────── */

.timeline {
  max-width: 520px;
  margin: 0 auto;
}

.timeline-day {
  display: flex;
  gap: var(--space-4);
  margin-bottom: var(--space-5);
}

.timeline-date {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-md);
  background: #f0f0f5;
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.timeline-date.today {
  background: var(--color-primary);
  color: white;
}

/* ───────────────────────────── */
/* MONTH VIEW */
/* ───────────────────────────── */

.month-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.month-day {
  min-height: 62px;
  border-radius: var(--radius-sm);
  padding: 5px 4px;
  border: 1px solid var(--color-border);
  background: #fafafa;
  cursor: pointer;
  transition: all 0.15s;
}

.month-day.today {
  border-color: var(--color-primary);
}

.month-day.selected {
  border-color: var(--color-primary);
  background: color-mix(in srgb, var(--color-primary) 10%, white);
}

.month-day.outside {
  opacity: 0.35;
  cursor: default;
}

/* Detail panel */

.month-detail {
  margin-top: var(--space-5);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}

/* Header */
.calendar-header {
  max-width: 1100px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}

.calendar-title h1 {
  margin: 0;
  font-size: 22px;
  font-weight: 800;
  color: var(--color-text);
}

.calendar-title p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--color-muted);
}

/* Actions */
.calendar-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* Main content */
.calendar-content {
  max-width: 1100px;
  margin: 0 auto;
}

/* Responsive */
@media (max-width: 768px) {
  .calendar-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .calendar-actions {
    width: 100%;
    justify-content: space-between;
  }
}
```

---

## 📄 changelog.css
**Path:** `feature/changelog.css`

```
/* styles/changelog.css */
@import "./variables.css";

.changelog-content {
  max-height: 60vh;
  overflow-y: auto;
}

.changelog-loading,
.changelog-error {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-text-muted);
}

.changelog-h1 {
  font-size: var(--font-size-xl);
  margin-top: var(--space-4);
}

.changelog-h2 {
  font-size: var(--font-size-lg);
  margin-top: var(--space-4);
}

.changelog-h3 {
  font-size: var(--font-size-md);
  margin-top: var(--space-3);
}

.changelog-list {
  padding-left: var(--space-4);
}

.changelog-item {
  margin-bottom: var(--space-1);
}

.changelog-divider {
  border: none;
  border-top: 1px solid var(--color-border);
  margin: var(--space-4) 0;
}
```

---

## 📄 header.css
**Path:** `feature/header.css`

```
/* styles/header.css */
@import "./variables.css";

.header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.header-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Desktop */
.header-desktop {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.header-title {
  display: flex;
  align-items: center;
  font-size: var(--font-size-lg);
  font-weight: 700;
}

.header-nav {
  display: flex;
  gap: var(--space-4);
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  font-weight: 500;
  color: var(--color-text);
}

.nav-link.active {
  color: var(--color-primary);
}

.btn-group {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

/* Mobile */
.header-mobile {
  display: none;
}

/* Responsive */
@media (max-width: 768px) {
  .header-desktop {
    display: none;
  }

  .header-mobile {
    display: flex;
    justify-content: space-between;
    width: 100%;
  }
}
```

---

## 📄 home-selector.css
**Path:** `feature/home-selector.css`

```
/* styles/home-selector.css */
@import "./variables.css";

.home-selector {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}

.home-selector-card {
  background: white;
  padding: var(--space-6);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  text-align: center;
}

.home-selector-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
  margin-top: var(--space-5);
}

.profile-card {
  display: flex;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: var(--radius-lg);
  border: 1px solid var(--color-border);
  cursor: pointer;
  text-align: left;
}

.profile-card.admin {
  border-color: var(--color-primary);
}
```

---

## 📄 mobile-menu.css
**Path:** `feature/mobile-menu.css`

```
/* styles/mobile-menu.css */
@import "./variables.css";

.mobile-menu-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: var(--z-modal);
}

.mobile-menu {
  background: white;
  width: 85%;
  max-width: 320px;
  height: 100%;
  padding: var(--space-4);
}

.mobile-menu-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mobile-menu-content {
  margin-top: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.mobile-nav-link {
  display: flex;
  gap: var(--space-2);
  padding: var(--space-2);
  border-radius: var(--radius-md);
}

.mobile-nav-link:hover {
  background: var(--color-background);
}
```

---

## 📄 slot-card.css
**Path:** `feature/slot-card.css`

```
@import "./variables.css";

/* ───────────────────────────── */
/* SLOT CARD */
/* ───────────────────────────── */

.slot-card {
  position: relative;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  border-left: 4px solid var(--color-border);
  padding: var(--space-3);
  margin-bottom: var(--space-3);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  transition: all 0.2s;
  cursor: default;
  overflow: hidden;
}

.slot-card:hover {
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.12);
}

/* Optional compact version */
.slot-card.compact {
  padding: var(--space-2);
  font-size: 12px;
}

/* Wash (colored overlay for event type) */
.slot-card__wash {
  position: absolute;
  top: 0;
  left: 0;
  width: 6px;
  height: 100%;
  border-radius: var(--radius-md) 0 0 var(--radius-md);
}

/* Header */
.slot-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--space-3);
}

.slot-card__title {
  flex: 1;
}

.slot-card__name {
  font-weight: 700;
  font-size: 13px;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.slot-card__time {
  font-size: 11px;
  color: var(--color-muted);
  margin-top: 2px;
}

.slot-card__status {
  font-size: 11px;
  color: var(--color-primary);
  margin-top: 2px;
}

.slot-card__optimistic-status {
  font-size: 11px;
  font-weight: 600;
  margin-top: 2px;
}

.slot-card__optimistic-status--pending {
  color: #f0ad4e;
}

.slot-card__optimistic-status--confirmed {
  color: #5cb85c;
}

.slot-card__optimistic-status--conflict {
  color: #e74c3c;
}

/* CTA button */
.slot-card__cta {
  font-size: 10px;
  font-weight: 700;
  padding: 4px 8px;
  border-radius: 20px;
  border: none;
  background: var(--color-primary);
  color: white;
  cursor: pointer;
  transition: all 0.2s;
}

.slot-card__cta:hover {
  filter: brightness(1.1);
}

/* Instructors */
.slot-card__instructors {
  font-size: 11px;
  color: var(--color-text-muted);
  margin-top: var(--space-2);
}

/* Participants */
.slot-card__participants {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
  font-size: 11px;
  color: var(--color-text-muted);
}

.slot-card__avatars {
  display: flex;
  position: relative;
}

.slot-card__avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--color-background);
  border: 1.5px solid var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: 700;
  color: var(--color-primary);
  position: relative;
  margin-left: -6px;
}

.slot-card__avatar--more {
  background: var(--color-muted);
  color: white;
}

/* Slot info (optional detailed display) */
.slot-card__info {
  font-size: 11px;
  color: var(--color-text-muted);
  margin-top: var(--space-2);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
```

---

## 📄 user-selector.css
**Path:** `feature/user-selector.css`

```
/* styles/user-selector.css */
@import "./variables.css";

.user-selector-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.user-selector-card {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: var(--radius-md);
  cursor: pointer;
  border: 1px solid var(--color-border);
}

.user-selector-card:hover {
  background: var(--color-background);
}

.user-selector-name {
  font-weight: 600;
}

.user-selector-type {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}
```

---

