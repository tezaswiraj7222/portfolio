# Portfolio Design System Foundation

Date: 2026-06-24
Scope: Design-system contract for the Tezaswi Raj portfolio.

## Purpose

The portfolio design system exists to prevent visual drift. All future sections, pages, themes, and animations should build on this foundation instead of adding one-off CSS overrides.

The current implementation uses plain CSS in `src/app/globals.css`, but it is organized as a design system:

1. Theme tokens.
2. Base elements.
3. Layout primitives.
4. Shared components.
5. Page-specific surfaces.
6. Responsive rules.
7. Reduced-motion rules.

## Token Model

Tokens are semantic. Components should consume semantic tokens such as:

- `--color-page`
- `--color-surface`
- `--color-surface-raised`
- `--color-text`
- `--color-text-soft`
- `--color-text-muted`
- `--color-border`
- `--color-accent`
- `--color-accent-strong`
- `--color-accent-warm`
- `--color-accent-cool`
- `--shadow-md`
- `--shadow-accent`
- `--radius-sm`
- `--text-hero`
- `--text-route`
- `--text-section`

Primitive palette values may exist for reference, but section/component rules should not depend on raw primitive colors unless the value is intentionally non-themed, such as the dark project visual gradient.

The accent model intentionally uses three roles:

- `--color-accent`: primary action and system identity.
- `--color-accent-warm`: energy, contrast, and editorial warmth.
- `--color-accent-cool`: technical depth and secondary emphasis.

Use the warm and cool accents sparingly through gradients, borders, chips, and proof surfaces. They should make the portfolio feel alive without turning every section into a competing focal point.

## Theme Strategy

Themes are controlled by `data-theme` on the root `<html>` element:

```html
<html data-theme="light">
```

Current supported themes:

- `light`
- `dark`

The theme toggle updates `document.documentElement.dataset.theme` and stores the preference in `localStorage` using `tezaswi-portfolio-theme`.

The root layout includes a `beforeInteractive` bootstrap script so the stored/preferred theme is applied before the page paints.

## Adding Future Themes

To add a future theme, add a new block:

```css
:root[data-theme="high-contrast"] {
  --color-page: ...;
  --color-surface: ...;
  --color-text: ...;
}
```

No component CSS should need to change if the semantic tokens are complete.

Before adding a theme, verify:

- Body background.
- Header.
- Hero cards.
- Project cards.
- Journal cards.
- Contact/footer.
- Buttons.
- Links and focus states.
- Badges and metadata chips.

## Typography Rules

The type scale has three display levels:

- `--text-hero`: homepage H1 only.
- `--text-route`: project and journal route H1s.
- `--text-section`: section headings.

Do not use hero-scale text inside cards, sidebars, compact panels, or repeated grids.

Body text should use `--line-body` and should stay on semantic text colors.

## Layout Rules

Use these primitives consistently:

- `.section-shell` for page width.
- `.section-block` for vertical spacing and anchor offset.
- `.button`, `.button-primary`, `.button-muted`, `.button-compact` for actions.
- `.text-link` for inline navigation.
- `.project-card`, `.journal-card`, `.side-panel`, `.about-card` for framed content.

Avoid nesting cards inside cards unless the inner element is a repeated item or source/evidence card.

## Responsive Rules

The system currently uses two breakpoints:

- `1100px`: collapse major two-column layouts and allow header nav to wrap.
- `760px`: mobile spacing, single-column cards/grids, compact header actions.

Do not introduce new breakpoints casually. Add one only if a real layout problem cannot be solved with existing constraints.

## Motion Rules

Motion is currently CSS-only. If Framer Motion is added later:

- Keep motion subtle.
- Use shared reveal/stagger primitives.
- Respect `prefers-reduced-motion`.
- Do not animate every section.
- Do not use motion to hide layout instability.

Good candidates:

- Hero entrance.
- Project card reveal.
- Journal timeline reveal.
- Mobile menu open/close.
- Active nav indicator.

## Quality Gate

After any design-system change, verify:

```text
npm run typecheck
npm run lint
npm run build
```

Then visually inspect:

- `/`
- `/#work`
- `/#contact`
- `/journal`
- `/projects/school-erp`

Check both light and dark themes.

## Design Principle

The portfolio should feel like a serious engineering dossier: calm, precise, credible, and source-backed. The design system should make that impression easier to maintain as more projects, journal entries, proof artifacts, and themes are added.