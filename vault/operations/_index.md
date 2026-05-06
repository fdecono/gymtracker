---
title: Operations Overview
type: index
category: operations
last-updated: 2026-05-06
---

# Operations Overview

## Session Protocol Reference

### Every Session Starts With
```bash
/resume
```
Reads execution plan + latest handoff → loads relevant context → recommends next task

### During Session
- Reference vault notes for context
- Update vault notes when making decisions
- Keep execution plan current
- Document decisions in decisions-log.md

### Every Session Ends With
```bash
/wrap-up
```
Updates execution plan → creates handoff note → commits changes

## Key Files
- [[execution-plan|Execution Plan]] — Master task tracker with dependency graph
- [[decisions-log|Decisions Log]] — Append-only decision record
- `handoffs/` — Session handoff notes (one per session)

## Current Status
**Session**: 1 (Initialization)
**Phase**: Phase 0 — MVP Setup
**Active Work**: Project scaffolding
