# /research — Parallel Online Research Orchestrator

## Description
Deep-dive online research on specific topics, links, or concepts. Spawns parallel agents to investigate from multiple angles, then synthesizes findings into docs/ and vault/.

## Trigger
Use when the user runs `/research` with arguments (topics, URLs, concepts, questions).

---

## Steps

### Step 1: Parse Input & Plan Research
Classify items (URLs, concepts, questions, competitor names). Determine topic name (kebab-case). Read existing context to avoid duplication.

### Step 2: Spawn 2-4 Parallel Research Agents

| User Input | Agents to Spawn |
|---|---|
| Only URLs/links | A (Direct) + D (Link Deep-Dive) |
| A technology/library | A (Direct) + B (Alternatives) + C (Patterns) |
| A concept/approach | A (Direct) + B (Alternatives) |
| A question | A (Direct) + C (Patterns) |
| Mixed | A (Direct) + B or C + D |

**Agent A: Direct Investigation** (always) → docs/research/[TOPIC]/findings.md
**Agent B: Alternatives & Comparisons** → docs/research/[TOPIC]/alternatives.md
**Agent C: Implementation Patterns** → docs/research/[TOPIC]/patterns.md
**Agent D: Link Deep-Dive** → docs/research/[TOPIC]/sources.md

### Step 3: Synthesize into docs/research/[TOPIC]/summary.md
Key Takeaways, Recommendation, Detailed Findings, Impact on Project, Action Items, Sources.

### Step 4: Update CHANGELOG.md
### Step 5: Update Vault (create vault/research/[TOPIC].md, update _index.md, update related notes)
### Step 6: Report to User

## Agent Configuration
- subagent_type: "general-purpose", WebSearch + WebFetch primary tools
- Run all in parallel, synthesize sequentially after completion
