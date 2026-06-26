
# School ERP Weekly Release Readiness Summary
Date: 2026-04-21

## Grouped Changes by Domain/Feature

### Academics
- chore: add school-erp architecture-debt-review workflow
- docs(school-erp): update UI compliance report to pass
- chore: mark school-erp pr-lld-gate workflow as complete
- docs: Add domain drift report for school-erp
- feat(school-erp): Implement unit tests for Academic Year domain logic
- docs: Generate weekly runtime smoke report for school-erp
- chore(school-erp): verify LLD gate automation workflow
- fix(school-erp): resolve Next.js build errors in audit hooks
- docs(school-erp): add UI compliance report
- docs(school-erp): generate domain drift report for type consistency and state transitions
- docs(school-erp): generate domain contract drift report
- docs: add school-erp UI compliance report

### Enrollments
- fix: implement enrollment domain contracts and testing
- docs(school-erp): append enrollment form any bypasses to drift report
- feat: implement FilterBadge component and migrate enrollment-list

### Attendance
- feat: Update attendance grid to use core DataTable component
- docs: Freeze Attendance LLD implementation
- feat(school-erp): migrate attendance day card to use stat components
- ⚡ perf: wrap handleMark with useCallback in attendance-grid
- feat(school-erp): migrate attendance-day-card to use standard Stat components
- chore: add domain drift report and fix attendance state machine drift

### Shared Component / Core (@repo/react-core & @repo/design-tokens)
- feat: add tooltip to user menu avatar trigger
- 🎨 Palette: Standardize Button loading states
- feat(ui): adopt native isLoading prop on Buttons
- feat(react-core): add ActionMenu component and refactor School ERP cards
- 🎨 Palette: Add tooltips to generic action buttons on entity cards
- Refactor Activate buttons to use Button isLoading prop
- feat(react-core): add PageHeader component based on gap discovery
- feat(ui): add tooltips to refresh buttons
- chore: update weekly shared component uplift report
- chore: confirm UX/Motion Quality automation configuration
- docs: append school erp ui compliance report and gap discovery
- docs: Generate domain drift report for School ERP
- chore: add LLD gate workflow
- docs: generate domain drift report
- refactor(ui): improve UX and motion quality across School ERP components
- 🔒 Fix potential Open Redirect in ErrorBoundary
- fix(ui): apply UX and motion quality sweep
- docs: Generate UI Standards Compliance Report

## Semver Impact for Shared Packages
- **@repo/react-core:** MINOR - Added new primitives (e.g. ActionMenu, PageHeader, FilterBadge, tooltip support on Buttons) and native isLoading prop.
- **@repo/design-tokens:** PATCH - Standardized Button loading states and tooltip configurations.

## Migrations and Rollback Notes
### Migrations
- Replaced custom spinners with native `isLoading` prop on Buttons across domains.
- Updated Attendance Grids to use `@repo/react-core` DataTable component.
- Extracted and centralized `ActionMenu`, `PageHeader`, and `FilterBadge` for reusable consumption.

### Rollback Notes
- Reverting `@repo/react-core` changes to Button `isLoading` requires cascading rollbacks across Academics, Attendance, and Enrollment forms.
- Reverting the DataTable migration in Attendance will require restoring the previous manual grid implementation.

## Unresolved High-Risk Issues & Blockers
- **Blockers:** None currently identified.
- **High-Risk:** Ensure `useCallback` optimizations in Attendance grid do not cause stale closures during rapid sequential updates.

## Owner Assignment Suggestions
- **Academics/Enrollment/Attendance Domains:** Backend/Domain Engineering Leads
- **Shared UI & @repo/react-core:** Design System Maintainer (Jules)
- **Deployment & Infra:** DevOps / Platform Team

---

### UX & Motion Quality
- refactor: use Button isLoading prop instead of custom inline spinners for better accessibility (aria-busy).
- fix(ui): fix mobile grid layout missing base col count in transfer enrollment form.
- refactor(ui): update hover transitions on attendance cards to be less noisy and follow 150ms rule.

# School ERP Weekly Release Readiness Summary
Date: 2026-04-14

## Grouped Changes by Domain/Feature

### Academics
- docs(school-erp): update DOMAIN_DRIFT_REPORT.md with missing optimistic concurrency checks
- feat(accessibility): add aria-label to back button in academic year closure
- feat: Create MetadataGrid and migrate ERP entity cards
- fix(academics): populate missing optimistic locking version fields
- feat: implement ConditionList component in react-core
- chore: fix contract drift by enforcing domain policies
- fix(ui): improve responsiveness and motion discipline across dashboard
- feat(academics): complete academic year UI and closure workflow
- refactor: improve ui ux motion quality and mobile responsiveness
- refactor(react-core): apply CVA sizing to StatusBadge and deduplicate app styles

### Enrollments
- docs(school-erp): update DOMAIN_DRIFT_REPORT.md with missing optimistic concurrency checks
- docs: generate drift report for school-erp domain
- feat: Create MetadataGrid and migrate ERP entity cards
- chore: fix contract drift by enforcing domain policies
- refactor: improve ui ux motion quality and mobile responsiveness
- refactor(react-core): apply CVA sizing to StatusBadge and deduplicate app styles
- docs(research): add enrollment lld implementation report
- fix(domain): address domain drift and missing validations in school-erp
- feat(ui): add aria-describedby for form errors in enrollment creation
- feat: implementation of enrollment phase 3 and 4 structural stubs

### Attendance
- docs(school-erp): update DOMAIN_DRIFT_REPORT.md with missing optimistic concurrency checks
- docs: generate drift report for school-erp domain
- feat(attendance): implement attendance correction dialog and flow
- chore: address domain contract drift in attendance module
- chore: fix contract drift by enforcing domain policies
- fix(ui): improve responsiveness and motion discipline across dashboard
- fix: enforce domain policy guards and fix missing audit fields
- refactor: improve ui ux motion quality and mobile responsiveness
- refactor(school-erp): resolve UI standard violations in attendance domain
- feat: implement attendance feature layer and UI components

### Shared Component / Core (@repo/react-core & @repo/design-tokens)
- feat(core): implement reusable ActionDialog and migrate domain dialogs
- feat: run gap discovery and implement Stat and ActionDialog in react-core
- fix: UX quality and motion discipline improvements
- feat(react-core): add IconText component
- feat(react-core): add FormDialog component and component gap report
- feat: Create MetadataGrid and migrate ERP entity cards
- feat(react-core): add DescriptionList component
- feat(react-core): add aria-label support to CommandInput
- feat: implement ConditionList component in react-core
- feat: integrate ResourceList and EntityCard primitives into school-erp

## Semver Impact for Shared Packages
- **@repo/react-core:** MINOR - Added new primitives (e.g. ActionDialog, FormDialog, IconText, MetadataGrid, ConditionList) and enforced UX motion quality/A11y standards.
- **@repo/design-tokens:** PATCH - Internal optimizations. No breaking changes.

## Migrations and Rollback Notes
### Migrations
- Domain models and forms have been updated to enforce optimistic concurrency control (`version` field) and audit traits (`remarks`). Forms that mutate state must include these fields.
- Replaced native `window.confirm` and `window.prompt` calls with new `ConfirmDialog`, `PromptDialog`, and `ActionDialog` accessible components.

### Rollback Notes
- If reverting shared component changes, ensure that domain UI usages of the new Dialog and EntityCard components are also reverted or shimmed.

## Unresolved High-Risk Issues & Blockers
- **Blockers:** None currently identified.
- **High-Risk:** Ensure `version` propagation in newly migrated domains functions properly under load.

## Owner Assignment Suggestions
- **Academics/Enrollment/Attendance Domains:** Backend/Domain Engineering Leads
- **Shared UI & @repo/react-core:** Design System Maintainer (Jules)
- **Deployment & Infra:** DevOps / Platform Team

---

# School ERP Weekly Release Readiness Summary
Date: 2026-04-14

## Grouped Changes by Domain/Feature

### Academics
- docs(school-erp): update DOMAIN_DRIFT_REPORT.md with missing optimistic concurrency checks
- feat(accessibility): add aria-label to back button in academic year closure
- feat: Create MetadataGrid and migrate ERP entity cards
- fix(academics): populate missing optimistic locking version fields
- feat: implement ConditionList component in react-core
- chore: fix contract drift by enforcing domain policies
- fix(ui): improve responsiveness and motion discipline across dashboard
- feat(academics): complete academic year UI and closure workflow
- refactor: improve ui ux motion quality and mobile responsiveness
- refactor(react-core): apply CVA sizing to StatusBadge and deduplicate app styles

### Enrollments
- docs(school-erp): update DOMAIN_DRIFT_REPORT.md with missing optimistic concurrency checks
- docs: generate drift report for school-erp domain
- feat: Create MetadataGrid and migrate ERP entity cards
- chore: fix contract drift by enforcing domain policies
- refactor: improve ui ux motion quality and mobile responsiveness
- refactor(react-core): apply CVA sizing to StatusBadge and deduplicate app styles
- docs(research): add enrollment lld implementation report
- fix(domain): address domain drift and missing validations in school-erp
- feat(ui): add aria-describedby for form errors in enrollment creation
- feat: implementation of enrollment phase 3 and 4 structural stubs

### Attendance
- docs(school-erp): update DOMAIN_DRIFT_REPORT.md with missing optimistic concurrency checks
- docs: generate drift report for school-erp domain
- feat(attendance): implement attendance correction dialog and flow
- chore: address domain contract drift in attendance module
- chore: fix contract drift by enforcing domain policies
- fix(ui): improve responsiveness and motion discipline across dashboard
- fix: enforce domain policy guards and fix missing audit fields
- refactor: improve ui ux motion quality and mobile responsiveness
- refactor(school-erp): resolve UI standard violations in attendance domain
- feat: implement attendance feature layer and UI components

### Shared Component / Core (@repo/react-core & @repo/design-tokens)
- feat(core): implement reusable ActionDialog and migrate domain dialogs
- feat: run gap discovery and implement Stat and ActionDialog in react-core
- fix: UX quality and motion discipline improvements
- feat(react-core): add IconText component
- feat(react-core): add FormDialog component and component gap report
- feat: Create MetadataGrid and migrate ERP entity cards
- feat(react-core): add DescriptionList component
- feat(react-core): add aria-label support to CommandInput
- feat: implement ConditionList component in react-core
- feat: integrate ResourceList and EntityCard primitives into school-erp

## Semver Impact for Shared Packages
- **@repo/react-core:** MINOR - Added new primitives (e.g. ActionDialog, FormDialog, IconText, MetadataGrid, ConditionList) and enforced UX motion quality/A11y standards.
- **@repo/design-tokens:** PATCH - Internal optimizations. No breaking changes.

## Migrations and Rollback Notes
### Migrations
- Domain models and forms have been updated to enforce optimistic concurrency control (`version` field) and audit traits (`remarks`). Forms that mutate state must include these fields.
- Replaced native `window.confirm` and `window.prompt` calls with new `ConfirmDialog`, `PromptDialog`, and `ActionDialog` accessible components.

### Rollback Notes
- If reverting shared component changes, ensure that domain UI usages of the new Dialog and EntityCard components are also reverted or shimmed.

## Unresolved High-Risk Issues & Blockers
- **Blockers:** None currently identified.
- **High-Risk:** Ensure `version` propagation in newly migrated domains functions properly under load.

## Owner Assignment Suggestions
- **Academics/Enrollment/Attendance Domains:** Backend/Domain Engineering Leads
- **Shared UI & @repo/react-core:** Design System Maintainer (Jules)
- **Deployment & Infra:** DevOps / Platform Team
