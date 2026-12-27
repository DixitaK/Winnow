# Codex Evidence Pack

This is a working record for the Build with Codex challenge. The public requirements mention lifecycle stages and models used; this document is designed to make those claims traceable to source artifacts. Full private conversation transcripts, exact response latencies, and token totals are not available in this thread and will not be guessed.

## Project summary

- **Name:** Winnow
- **Problem:** viewers save content for later but can struggle to choose what fits their available time and intention.
- **Approach:** Next.js UI, Node queue API, Python recommendation service, Docker Compose.
- **Research:** initial desk scan is in `market-scan.md`; no user interviews yet.
- **Current state:** first full-stack scaffold; integration and runtime validation are still pending.

## Lifecycle evidence

| Stage | Work and artifact | Status |
|---|---|---|
| Understand | Viewer-side problem clarified; adjacent products recorded in `market-scan.md`. | Desk research done; interviews pending |
| Plan | Scope, stack, decision rule, milestones, and user validation in `build-plan.md`. | Initial plan done |
| Build | Next.js routes/UI, Node API, Python matcher, Docker Compose, and `AGENTS.md`. | First implementation complete |
| Test | Actual syntax/build/service/user-flow results. | `npm run build`, `node --check services/api/server.mjs`, and Python AST syntax parse passed; Compose and UI flows pending |
| Review | Security, accessibility, error handling, API validation, and review findings. | Pending |
| Document | README, market scan, plan, and this pack. | Initial docs done |
| Ship | Docker run, release artifact, and live URL. | Pending; Docker is absent in the current host environment |
| Automate | Python recommendation service makes a deterministic match from time and intention. | Implemented in code; runtime outcome pending |

## Codex activity log

Append one concise row per meaningful milestone. Capture the exact model/effort from the selector or an authoritative session record. The builder reported a model change after the initial scaffold. The precise effort setting is unconfirmed.

| Date | Stage/task | Representative prompt summary | Codex capability | Model/effort | Observed result |
|---|---|---|---|---|---|
| 2026-12-27 | Understand/Plan | Clarify the viewer use case, compare the three concepts, and shape an MVP against contest criteria. | Web research, scoped planning, repository instructions | Earlier selector details unavailable | Market scan and build plan added |
| 2026-12-27 | Build foundation | Rebuild in Next.js with Node and Python services and Docker. | Repository context, file edits, terminal environment inspection | Earlier settings unverified | Next.js build passed; Node/Python syntax checks passed; Docker runtime unavailable |
| 2026-12-27 | Document | Choose Winnow and explain its purpose in one line. | Repository search and coordinated edits | GPT-6.3 Astra / effort unavailable | Updated the local Git description, package metadata, interface and README with a sample walkthrough. The production build passed after the rename. |

## Useful capability evidence to collect

- [ ] Plan mode output and accepted milestones.
- [ ] Repository instructions in `AGENTS.md` used during a scoped build task.
- [ ] Web research with current citations and documented product decisions.
- [ ] Multi-file implementation across the Next.js, Node, and Python services.
- [ ] Syntax/build checks and, once available, Docker health and user-flow checks.
- [ ] A dedicated code review and recorded fixes.
- [ ] Documentation update and release preparation.
- [ ] Automation evidence if CI is added and actually run.

## Timing, tokens, and transcript completeness

The current Codex thread does not expose authoritative per-message model, reasoning effort, token usage, or response latency to this repo. Do not backfill them from timestamps on tool output or estimates. If Codex UI/CLI provides usage stats for a specific session, capture a screenshot or exported summary and identify exactly what it covers. The official challenge page does not require full chat transcripts or response-time data; it asks for lifecycle stages and models used. The [Codex evidence plan](codex-evidence-plan.md) documents the limits and recommended capture.

## Submission checklist

- [ ] Verify all eight stage claims against actual work.
- [ ] Record the selected model and effort for each meaningful milestone from Codex.
- [ ] Add exact commands and outcomes only after they are run.
- [ ] Add a short demo and runnable release evidence.
- [ ] Redact private information and exclude secrets.
- [ ] Keep all repository changes uncommitted until the user requests commits.
