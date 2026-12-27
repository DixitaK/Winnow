# Winnow project guidance

## Product
- Build a viewer-first tool for intentionally choosing and tracking social content.
- The product helps people decide what to watch/read/listen to based on their own goals, available time, and energy.
- Do not add creator scheduling, publishing, or social account integrations to the MVP.

## Engineering
- Keep the app dependency-free unless there is a clear product need.
- The Node API stores a single shared queue on the server. Keep the README and interface accurate about who can access it.
- Keep the interface accessible, responsive, and usable with keyboard input.
- Make changes in small, reviewable steps and update README/evidence when product behavior changes.

## Workflow
- Before a substantial change, inspect the current files and describe a concise plan.
- After a change, run the app/build checks that are available and report outcomes accurately.
- Never claim customer validation, deployment, or external integrations that have not happened.
- Do not create commits or push changes unless the user explicitly asks.
- Keep the default Git branch named `main`.
- Omit agent and model names from commit messages, including co-author trailers. The evidence pack must record the actual model and effort shown in Codex for each captured milestone.
- Commit messages, when authorized, must be short and concise, naming the feature without a description.
- Keep the project on the agreed stack: Next.js frontend, Node.js API, Python recommendation service, Docker Compose for containers.
- Maintain a truthful Codex evidence log as work progresses. Record dates/times, tasks, representative prompts, capabilities used, and observed outcomes. Record exact model, reasoning effort, latency, and token figures only when the Codex surface exposes them; mark unavailable fields as unavailable rather than estimating.
- Keep complete raw conversation exports out of the public repository. The challenge asks for lifecycle stages and models used; publish a concise, redacted evidence pack with representative prompts and artifact links instead of private chat contents.
