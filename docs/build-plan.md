# Winnow build plan

## Product decision

Build a viewer-first queue that recommends something already saved based on available time and intention. The demand for Winnow still needs validation. Unwatched, Matter, and Quiche Reader show that adjacent queue and save-for-later products exist; our test is whether a cross-media, time-and-intention decision helps people return to saved items.

## Architecture

- Next.js App Router renders the product and proxies same-origin routes.
- Node.js owns queue and intention CRUD and persists JSON in a named volume.
- A Python standard-library HTTP service recommends an incomplete item that fits the viewer's available minutes and chosen intention.
- Docker Compose starts the three services and health-checks the API and recommender.
- The suggestion rule is transparent and deterministic; the app does not call an LLM.

## Contest lifecycle

1. **Understand** — initial desk research is recorded in `market-scan.md`; interviews are still needed.
2. **Plan** — product boundary, architecture, and validation criteria are recorded here.
3. **Build** — Next.js, Node, Python, and Compose foundations are implemented.
4. **Test** — Next.js production build and Node/Python syntax checks pass; service integration and user-flow checks are still outstanding.
5. **Review** — accessibility, privacy, API validation, error handling, and code review remain to do.
6. **Document** — README, AGENTS, market scan, and Codex evidence plan are in place; update evidence as work progresses.
7. **Ship** — local Docker deployment is specified; Docker is unavailable in the current environment, and public hosting has not been authorized.
8. **Automate** — Python's recommendation service performs a repeatable match; a CI workflow can be added after repo access is available.

## Validation

Interview 5–8 people who save content for later. Ask about current behavior and the last time their saved list felt hard to choose from. Then test whether people can add a mixed media item, pick an intention and time, understand the suggestion, and return to finish something. Track whether participants voluntarily return within a week. Do not treat positive reactions alone as validation.

## Remaining milestones

- [x] Correct the idea to a viewer-side product and scan adjacent tools.
- [x] Set up an evidence strategy around Codex stages and capabilities.
- [x] Create the Next.js frontend and Node/Python service structure.
- [x] Run the Next.js production build and syntax checks for Node/Python.
- [ ] Run Docker Compose and service integration checks.
- [ ] Conduct user interviews and revise the selection rule from observations.
- [ ] Review accessibility, privacy, and error states.
- [ ] Run Docker Compose and capture a demo.
- [ ] Create a public repository, publish a runnable release, and submit after the user authorizes destination and visibility.
