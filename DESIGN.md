---
name: Buku Uang Light
colors:
  primary: "#DD614C"
  primary-hover: "#C94F3B"
  secondary: "#DAA144"
  surface: "#F7F3EB"
  card: "#FFFFFF"
  on-surface: "#0A0A0A"
  ink: "#191919"
  accent: "#D9EF70"
  success: "#237A4B"
  error: "#C9362B"
typography:
  heading-lg:
    fontFamily: Darker Grotesque
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
  body-md:
    fontFamily: Darker Grotesque
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
  label-md:
    fontFamily: Darker Grotesque
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  numeric-md:
    fontFamily: Geist Variable
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
rounded:
  md: 0px
---

# Design System

## Overview

Buku Uang is a personal finance tracker with a warm, light interface inspired by a paper ledger. Sharp corners, dark outlines, and solid offset shadows give the interface a distinctive neobrutalist character.

Clear typography, consistent spacing, and aligned numbers support everyday transaction tracking.

## Colors

- **Primary** (#DD614C) — Coral for primary actions, active navigation, and selected controls.
- **Primary hover** (#C94F3B) — A deeper coral for primary button hover states.
- **Secondary** (#DAA144) — Ochre for supporting emphasis and secondary buttons.
- **Surface** (#F7F3EB) — Warm cream for page and sidebar backgrounds.
- **Card** (#FFFFFF) — White for forms, panels, cards, and dialogs.
- **On-surface** (#0A0A0A) — Main text.
- **Ink** (#191919) — Borders, dividers, focus outlines, and solid shadows.
- **Accent** (#D9EF70) — Lime for selected highlights, progress indicators, and calendar emphasis.
- **Success** (#237A4B) — Income amounts and positive status.
- **Error** (#C9362B) — Expense amounts, validation errors, and destructive actions.

## Typography

- **Headlines** — Darker Grotesque, 24–32px, semi-bold or bold. Landing-page display headings scale up to 72px.
- **Body** — Darker Grotesque, regular, 14–18px. Standard body text uses 16px with 24px line height.
- **Labels** — Darker Grotesque, medium, 12–16px. Use sentence case for form fields and controls.
- **Financial totals** — Geist Variable, semi-bold or bold, with tabular numerals for aligned amounts. Numeric variants use 28px and 36px.
- **Fallback numeric font** — Space Mono.

## Spacing & Layout

### Spacing System

- Use a consistent 4px-based spacing scale.
- Prefer Tailwind's standard spacing utilities.
- Use spacing to establish clear visual hierarchy.
- Keep spacing consistent across similar components.
- Avoid arbitrary spacing values unless necessary.
- Prefer existing spacing tokens over hardcoded pixel values.

Recommended spacing scale:

| Token | Value | Usage |
|---|---|---|
| 1 | 4px | Tight spacing, icons and text |
| 2 | 8px | Labels and closely related elements |
| 3 | 12px | Compact controls and groups |
| 4 | 16px | Default component spacing |
| 6 | 24px | Card padding and content groups |
| 8 | 32px | Section spacing |
| 12 | 48px | Major section separation |
| 16 | 64px | Large page sections |

### Page Layout

- Use 16px horizontal padding on mobile.
- Use 24px horizontal padding on tablet.
- Use 32px horizontal padding on desktop.
- Maintain consistent alignment across page sections.
- Use 24–32px spacing between related sections.
- Use 32–48px spacing between major sections.
- Avoid unnecessary nested padding.
- Keep page headings, filters, and actions visually aligned.
- Respect existing sidebar and content container dimensions.

### Cards & Panels

- Use 16px internal padding for compact cards.
- Use 24px internal padding for standard cards.
- Use consistent padding within similar components.
- Use 16–24px gaps between cards in grid layouts.
- Use 12–16px spacing between related card elements.
- Allow sufficient room for borders and offset shadows.
- Maintain consistent spacing between card headings, descriptions, and content.

### Forms & Controls

- Use 4–8px spacing between labels and inputs.
- Use 16–24px spacing between form fields.
- Use 24–32px spacing between form sections.
- Use 8–12px spacing between related buttons.
- Maintain consistent control heights.
- Ensure touch targets are comfortably accessible.
- Keep validation messages visually associated with their respective fields.

### Typography Spacing

- Use 8–12px between headings and descriptions.
- Use 16–24px between paragraphs.
- Use 24–32px between content groups.
- Keep related text visually grouped.
- Avoid excessive spacing between labels and values.
- Maintain consistent line heights and vertical rhythm.

### Data-Dense Interfaces

- Prefer compact, consistent spacing for tables.
- Use 12–16px horizontal padding for table cells.
- Use 12–16px vertical padding for table cells.
- Keep financial amounts and labels aligned.
- Use whitespace and subtle dividers to separate data.
- Avoid excessive padding in transaction lists.
- Prioritize readability when displaying financial information.

### Responsive Spacing

- Use smaller spacing on mobile screens.
- Increase spacing progressively on larger screens.
- Prefer responsive Tailwind utilities.
- Preserve visual hierarchy across breakpoints.
- Prevent horizontal overflow.
- Do not sacrifice readability for compactness.
- Keep related controls grouped when layouts change.

### Spacing Rules

- Prefer `gap` over margins for flex and grid layouts.
- Use padding for internal component spacing.
- Use gap or margins for separation between components.
- Avoid arbitrary values such as `gap-[17px]` unless justified.
- Avoid mixing multiple spacing patterns in one component.
- Reuse existing layout patterns before introducing new ones.
- Maintain consistent spacing across similar pages.

## Components

- **Buttons** — Square corners, 2px ink border, and a solid 3px offset shadow. Primary buttons use coral with ink text. On hover, buttons move 2px down and right while the shadow reduces to 1px.
- **Inputs and selects** — Rectangular controls with a 1.5px ink border. Focus uses a visible outline or ring. Validation uses the error color.
- **Cards** — White surfaces, square corners, 2px borders, and a solid 6px offset shadow.
- **Data panels** — White surfaces with 2px ink borders. Transaction lists and analytics panels use dividers and spacing to organize information.
- **Dialogs** — White surfaces with square corners, 2px borders, and a solid 6px offset shadow. Constrain height and allow internal scrolling.
- **Date pickers** — Calendar popovers open near their trigger and adjust position to fit the viewport.
- **Charts** — Recharts with clear axes, currency tooltips, and readable legends. Income uses green, expenses use red, and cash flow uses coral.

## Do's and Don'ts

### Do

- Reuse the shared color tokens and Typography variants.
- Use sharp corners and solid offset shadows for core controls.
- Align financial amounts and use tabular numerals.
- Pair status colors with labels, signs, or legends.
- Keep focus indicators visible and calendars within the viewport.
- Follow the defined spacing scale consistently.
- Maintain consistent padding across similar components.
- Use responsive layouts that preserve visual hierarchy.
- Prioritize readability for financial data.

### Don't

- Add decorative gradients or blurred shadows to core components.
- Apply lime hover backgrounds to transaction rows.
- Use uppercase for every heading or form label.
- Introduce arbitrary spacing without justification.
- Mix inconsistent padding patterns across similar components.
- Overcrowd cards, tables, or form layouts.
- Introduce new visual styles that conflict with the established design system.

