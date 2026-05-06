# /design-north — Design Reference Extractor

## Description
Extract design DNA from a successful website to use as a "north star" reference. Analyzes visual design, layout, components, interactions — produces actionable design reference document.

## Trigger
Use when the user runs `/design-north <url>`.

---

## Execution Protocol

### Phase 1: Setup & Navigate
Get Chrome tab context, create new tab, navigate to URL, wait for load.

### Phase 2: Full-Page Analysis
- Global screenshot (desktop)
- Above-the-fold deep dive (zoom into hero/header)
- Component inventory (navigation, hero, content sections, interactive elements, footer, icons, images)
- Visual design extraction via JavaScript (color palette, typography, spacing, shapes)
- Responsive check (resize to 375px mobile, screenshot, resize back)
- Interaction patterns (hover states, animations, transitions)

### Phase 3: Read Current Project Design Context
Read vault/design/_index.md and relevant design notes.

### Phase 4: Generate Design Reference Document
Output: `docs/design-north/<slugified-site-name>.md`

Structure: Source & Date, Executive Summary, Design DNA (colors, typography, spacing, shapes), Component Catalog (DN-01, DN-02...), Layout Patterns, Responsive Strategy, Interaction & Motion, Suggested Applications (APP-01, APP-02... with source component, target, what to adopt, adaptation notes, effort/impact), Raw Extracted Values.

### Phase 5: Summary
Close tab, report DN-XX count, APP-XX count, instruct to review and run `/design-north-exec`.

## Important Notes
- Take MULTIPLE screenshots — zoom into sections
- Extract REAL values (hex colors, px sizes, font names)
- Every APP-XX must be concrete and actionable
- Analysis only — no implementation
