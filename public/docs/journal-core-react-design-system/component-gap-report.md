# Component Gap Discovery Report

## Candidate Component Backlog

### 1. `IconText` / `LabeledIcon` Component (New Component)
**Justification**: Repeated usage of `<Icon className="h-4 w-4" /> <span>Text</span>` pattern is widespread in cards (`academic-year-card.tsx`, `enrollment-card.tsx`, `attendance-day-card.tsx`). Standardizing this into an `IconText` primitive component in `@repo/react-core` would reduce boilerplate, enforce consistent vertical alignment, gap spacing, and text sizing (typically using `text-muted-foreground` and `text-sm`). It simplifies building list views and metadata grids.
**Recommended Priority**: P1
**Rollout Strategy**: Create `IconText` in `@repo/react-core`. Migrate cards and lists in the ERP to use this primitive. Migration effort: Low.

### 2. `StatGrid` / `MetricGrid` Component (New Component)
**Justification**: Dashboards and detail cards frequently display numerical KPIs in a grid, e.g., in `academic-year-card.tsx` (Total Enrollments, Classes, Sections) and `attendance-day-card.tsx` (Present, Absent, Unmarked). Creating a specialized `StatGrid` component for numerical indicators with optional trend indicators would unify this pattern across the application.
**Recommended Priority**: P2
**Rollout Strategy**: Implement `StatGrid` in `@repo/react-core`. Refactor `AttendanceDayCard` and `AcademicYearCard` to use it instead of custom `grid` classes. Migration effort: Medium.

### 3. `StatusBadge` Tooltip & Icon Enhancements (Upgrade)
**Justification**: Each domain creates custom wrapper components around the core `StatusBadge` to map domain states to visual variants, but they also repeatedly add tooltips and custom icons (e.g., `academic-year-card.tsx`). The core `StatusBadge` should be upgraded to natively support `tooltip` props to avoid duplicating `TooltipProvider` and `TooltipContent` boilerplate everywhere.
**Recommended Priority**: P1
**Rollout Strategy**: Enhance `@repo/react-core/StatusBadge` with a `tooltip` prop. Ensure it works seamlessly with the existing `icon` prop. Refactor `apps/school-erp/src/features/**/components/status-badge.tsx` to use the upgraded base component. Migration effort: Low/Medium.

## Implementation Plan
Based on the analysis, I will implement **IconText** as a new component in `@repo/react-core` to simplify the recurring pattern of an icon paired with text. This component will be used to standardize the rendering of key-value data, dates, and metadata attributes inside cards and lists across the application, adhering to our design tokens and accessibility guidelines.

## Completed Implementations
- **1. IconText Component**: Created `IconText` primitive in `@repo/react-core` to standardize the recurring pattern of an icon paired with text, with variants for sizing and semantic colors.
- **2. StatGrid Component**: Implemented `StatGrid` in `@repo/react-core` to unify numerical KPI display patterns across dashboards and detail cards, mitigating custom layout boilerplate.
