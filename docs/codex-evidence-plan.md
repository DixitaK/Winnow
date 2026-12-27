# Codex evidence plan

## What the challenge asks for

The public challenge page asks for a Codex Evidence Pack describing lifecycle stages and models used. It does not state that every full chat, response latency, or token count must be included. Keep the submission concise, reviewable, and backed by artifacts. See the [challenge requirements](https://www.geeksforgeeks.org/build-with-codex-access-code).

## Recommended capture

For each meaningful project milestone, record:

- Stage and date; include a start/end time only when it is observed reliably.
- A short task summary and representative prompt, not an unredacted transcript.
- Codex capability used, such as Plan mode, repository instructions, terminal commands, code review, web research, or a skill.
- Model and reasoning effort as displayed in the Codex model selector or session record.
- Files or artifacts changed, exact verification commands, and observed outcomes.
- User decision or correction that materially changed scope.
- A screenshot or source link when it adds checkable evidence.

Keep a chronological working log in `docs/evidence-pack.md` or an appendix. Do not create a separate skill just for this project yet: the workflow is not repetitive enough to justify one. Add a project skill only if the same review or evidence process recurs and needs executable, shared instructions.

## Model and effort choice

Use **GPT-6.3 Astra at High reasoning** for architecture spanning Next.js, Node, Python, Docker, integration debugging, and the final code review. OpenAI describes GPT-6.3 Astra as its flagship for coding and complex professional work, and describes High as appropriate for hard reasoning, complex debugging, and agentic coding. Select it in Codex’s model selector; the repository cannot change the active chat’s model or effort.

Use a lighter available model/effort only for narrow, deterministic tasks such as correcting copy or formatting. Keep the submission honest by logging the exact selection actually used for each milestone. Do not claim every change was made with Astra/High if the selector was not set that way.

## Useful Codex capabilities for this build

| Capability | How it helps this project | Evidence to capture |
|---|---|---|
| Plan mode | Break the three-service build into reviewable milestones before broad edits. | Accepted plan and milestone updates. |
| `AGENTS.md` | Keep the stack, no-commit rule, branch preference, and evidence rules available between tasks. | The instructions file and a task that follows it. |
| Scoped repository tasks | Give Codex one feature or integration issue at a time with files and acceptance criteria. | Representative prompts and resulting diffs. |
| Terminal and runtime tools | Run JavaScript/Python syntax checks, dependency install, Docker build, and service-level smoke checks when tools are available. | Exact command and actual output. |
| Web research | Check current Next.js/Docker documentation and compare competitors with source links. | Dated citations in product notes. |
| Code review | Ask for a dedicated pass against correctness, security, accessibility, and architecture after implementation. | Review findings and concrete fixes. |
| Skills | Add reusable instructions only after a workflow repeats, such as a release/evidence review. | Skill file, trigger, and actual use if added. |
| Git worktrees | Isolate concurrent code changes if parallel work is approved and repository metadata is writable. | Branch/worktree and integrated diff, if used. |
| Automations | Later run repeatable checks or draft a release summary after the repository and CI exist. | Automation definition and reviewable output, if used. |

Avoid adding plugins or MCP servers without a user need. The current app needs ordinary coding, documentation, local runtime tools, and official web research; no live third-party account data is required. GitHub tools may help only after a repository destination and publishing authorization are provided.

## Evidence limits

- The current thread does not expose authoritative per-message model, effort, token totals, or response latency to the repository. Those fields cannot be reconstructed from response text or shell output.
- Codex CLI usage stats are an official place to inspect usage information when working through the CLI, but that is distinct from a guaranteed export of every desktop thread message and latency. See [Codex usage guidance](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan).
- OpenAI’s Agents API observability/tracing can expose session events and token usage for Agents API sessions. This project is not using the Agents API, so those traces do not automatically cover this Codex build session. See [Agents API observability](https://developers.openai.com/api/docs/guides/agents-api/observability).
- If exact per-message timing or token usage is required by the organizers, use a supported Codex export/report or ask the organizers what source they accept. Do not estimate values or publish private chat history.
- Keep raw prompts/transcripts out of the public repo if they contain private material. Use short representative excerpts, redactions, model/effort evidence, and links to project artifacts.

## Final pack checklist

- [ ] All eight contest lifecycle stages have evidence and clear status.
- [ ] Model and reasoning effort are recorded from the actual Codex surface.
- [ ] Representative Codex capabilities and tasks are mapped to changed artifacts.
- [ ] Verification commands and results are reproducible; blocked checks are explicit.
- [ ] Response times and token totals are included only if available from an authoritative source.
- [ ] No fabricated metrics, secrets, raw private conversations, or user data.
- [ ] README links to the evidence pack and runnable release.
