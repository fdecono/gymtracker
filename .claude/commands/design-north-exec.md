# /design-north-exec — Design Reference Implementor

## Description
Apply selected design choices from a `/design-north` analysis. Reads reference doc, presents choices, executes changes using `/frontend-design` skill.

## Trigger
Use when the user runs `/design-north-exec` with arguments.

---

## Execution Protocol

### Phase 1: Load Reference
- "list" or empty → show available references, ask which
- Site name → read reference, extract APP-XX suggestions
- Specific APP-XX IDs → pre-select and skip to Phase 3

### Phase 2: Present Choices
Display all APP-XX suggestions with source, target, effort, impact. Ask user which to implement.

### Phase 3: Implementation Planning
For each selected APP-XX: read full suggestion, find existing code, read design context, create plan. Present plan for approval.

### Phase 4: Execute Changes
Use `/frontend-design` skill, edit existing files, verify with preview tools (snapshot, screenshot, console_logs, inspect). Fix issues. Final screenshot.

### Phase 5: Update Reference Doc
Update status (partially-applied / applied), mark each APP-XX as implemented with date and files.

### Phase 6: Summary
Implemented items, files modified, before/after screenshots, skipped items, follow-up suggestions.

## Important Rules
- Never copy designs verbatim — adapt to project context
- Preserve functionality
- Use `/frontend-design` for significant UI work
- Verify with preview tools
- Incremental (one APP-XX at a time)
- Mobile-first (verify with preview_resize)
