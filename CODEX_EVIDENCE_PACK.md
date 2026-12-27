# Winnow · Codex Evidence Pack

GeeksforGeeks × OpenAI · Build with Codex 1-Month Build Challenge

**Evidence status — Git history verified, Codex attribution unavailable.** No local session metadata matched the repository root. This pack records what Git establishes and leaves unsupported fields as `N/A`. The session totals cover the eligible records only.

## 1. Project Summary

Winnow helps viewers choose something to watch, read or listen to when their saved list is longer than the time they have. The viewer’s goal, available time and energy guide the choice. [Project guidance](AGENTS.md) defines the viewer-first scope and excludes social-account integrations from the MVP.

| Field | Evidence |
|---|---|
| Solo-builder confirmation | N/A. Git records one author identity across the three implementation commits. A sole-builder declaration cannot be inferred from that count. |
| Repository URL | N/A · No Git remote configured at the evidence cutoff. |
| Live URL or runnable release URL | N/A · [Release script](mobile/scripts/release.mjs) and [demo walkthrough](docs/mobile-demo.md) are tracked. |
| First eligible session timestamp | N/A |
| Last eligible session timestamp | N/A |
| Total active window, first to last session event | N/A |
| Git coverage, separate from session activity | 2026-12-27 15:17:56 to 15:30:42 UTC+05:30 · three implementation commits on `main` |

## 2. Totals Snapshot

| Measure | Observed value |
|---|---:|
| Sessions matching the repository root | 0 |
| Completed turns with paired `task_started` and `task_complete` | 0 |
| Input tokens | N/A |
| Output tokens | N/A |
| Reasoning tokens | N/A |
| Models used | N/A |
| Reasoning-effort levels used | N/A |

The local scan checked only the initial `session_meta` record of each candidate before applying the working-directory filter. It compared the resolved `cwd` with the resolved repository root from `git rev-parse --show-toplevel`. Session bodies from other directories were excluded even if a command could have targeted this project.

| Local source | JSONL | Zstandard-compressed JSONL | Matching headers | Unreadable headers |
|---|---:|---:|---:|---:|
| `~/.codex/sessions/` | 8 | 27 | 0 | 0 |
| `~/.codex/archived_sessions/` | 0 | 6 | 0 | 0 |
| **Total** | **8** | **33** | **0** | **0** |

No eligible `token_count` or `token_usage_record` events were available. Missing usage is unknown, not zero. No raw transcripts, account identifiers, credential values or author email addresses are included.

## 3. Lifecycle Coverage

Each row distinguishes repository artifacts from session evidence. Commit references resolve to full hashes and Git author dates below. A file appearing in a commit establishes that the artifact exists. It cannot establish who invoked a tool, whether a test passed or whether a release was published.

| Stage | Git evidence and limits | Commit | Session ID | Session timestamp | Codex capability | Model | Effort | Why that effort fit |
|---|---|---|---|---|---|---|---|---|
| Understand | [Market scan](docs/market-scan.md) and viewer-focused [instructions](AGENTS.md). Interviews unverified. | A | N/A | N/A | N/A | N/A | N/A | N/A |
| Plan | [Build plan](docs/build-plan.md) and [evidence plan](docs/codex-evidence-plan.md). Use of plan mode unverified. | A | N/A | N/A | N/A | N/A | N/A | N/A |
| Build | [Next.js interface](app/page.js), [Node API](services/api/server.mjs), [Python recommender](services/recommender/server.py), [mobile interface](mobile/src/main.jsx) and [access controls](mobile/src/Access.jsx). | A, B, C | N/A | N/A | N/A | N/A | N/A | N/A |
| Test | [Mobile model tests](mobile/test/model.test.mjs) added and extended. Test execution and outcomes unavailable from eligible logs. | B, C | N/A | N/A | N/A | N/A | N/A | N/A |
| Review | [Review guidance](AGENTS.md) exists. A dedicated review event or review commit could not be established. | N/A | N/A | N/A | N/A | N/A | N/A | N/A |
| Document | [README](README.md), [project guidance](AGENTS.md) and [mobile walkthrough](docs/mobile-demo.md). | A, C | N/A | N/A | N/A | N/A | N/A | N/A |
| Ship | [Compose configuration](docker-compose.yml), [mobile package](mobile/package.json) and [release script](mobile/scripts/release.mjs). Distribution and device installation unverified. | A, B | N/A | N/A | N/A | N/A | N/A | N/A |
| Automate | [Release script](mobile/scripts/release.mjs) and [test source](mobile/test/model.test.mjs). Automated run history unavailable. | B, C | N/A | N/A | N/A | N/A | N/A | N/A |

### Git cross-reference

The evidence cutoff is commit C. The table uses `git log --stat --date=iso` and preserves each author date and offset. The subsequent packaging of this report is outside that window.

| Ref | Full commit hash | Git author date | Subject | Files changed |
|---|---|---|---|---:|
| A | `733c1f4f6c7c3035bc3b19bd9710f669a8266efd` | 2026-12-27 15:17:56 +0530 | Build Winnow queue and recommendation service | 25 |
| B | `9f1bf4c3c6f365cc9f3feb30aa7a56f3aced6c66` | 2026-12-27 15:23:54 +0530 | Add Winnow mobile prototype and offline demo | 85 |
| C | `dcb69c318d213edd6af8aa45a531559ade97bac8` | 2026-12-27 15:30:42 +0530 | Add per-app reminders and device access options | 16 |

[AGENTS.md](AGENTS.md) requires short feature commits, verifiable evidence and explicit gaps. The three subjects omit model attribution. The original guidance describes a Next.js, Node, Python and Docker stack. Commit B adds mobile projects and commit C adds access options. Neither change establishes authenticated social-platform access.

## 4. Chronological Session & Turn Log

**No qualifying sessions or turns.** There are no chronological rows to report. The following records field availability without inventing a session.

| Requested field | Eligible value |
|---|---|
| Session ID and start/end timestamps | N/A |
| Turn ID, `task_started` and `task_complete` timestamps | N/A |
| Model and reasoning effort from `turn_context` | N/A |
| Input, output and reasoning tokens per turn | N/A |
| Tool names from `function_call` and `custom_tool_call` | N/A |
| User prompt summary | N/A |
| Assistant response summary | N/A |

## 5. Model & Reasoning-Effort Discipline

| Task category | Verified model | Verified effort | Evidence of the choice |
|---|---|---|---|
| Routine edits and documentation | N/A | N/A | N/A |
| Architecture, platform integration and debugging | N/A | N/A | N/A |

The eligible records do not establish whether lower effort was used for routine work or higher effort for complex changes. Git file counts and commit intervals cannot reconstruct those decisions. A current model selection would also be insufficient to establish historical settings for individual turns.
