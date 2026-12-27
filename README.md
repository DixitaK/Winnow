# Winnow

**Winnow helps you pick a saved video, article, or podcast that fits your goal and the time you have.**

You have 15 minutes between meetings. Your saved list has a short audio break, a half-hour walk through Kyoto, and a video about building a reading habit. Choose **Unwind** and Winnow surfaces the audio break. Switch to **Learn** and it picks the reading video.

[Quick start](#quick-start) · [Try the demo](#try-the-demo) · [How it works](#how-it-works) · [Codex evidence](docs/evidence-pack.md)

## Quick start

With Docker and Docker Compose installed, run this from the repository root.

```sh
docker compose up --build
```

Open [Winnow on localhost](http://localhost:3000) once the services are ready. The first launch includes six fictional examples so you can explore the queue without adding links.

Use `Ctrl+C` to stop the app. Running `docker compose down` removes the containers and keeps the saved queue in the named volume.

## Try the demo

On **Today**, change the time and intention to see how one choice changes the recommendation. These are the expected results with the original sample queue.

| Time available | Intention | Winnow’s pick |
| --- | --- | --- |
| 15 min | Unwind | Five minutes of breathing room |
| 15 min | Learn | How to build a reading habit that actually sticks |
| 30 min | Unwind | A quiet walk through Kyoto in the rain |
| 5 min | Learn | No match. Try a longer window or save a shorter item. |

To try it with your own content, choose **Save something**, enter a title and optional link, then add an intention and a time estimate. Leave a note about why you saved it. Mark it **Done** when you finish, or use **Restore** in **Completed** to bring it back.

## How it works

Winnow skips completed items, applies your selected intention, and excludes anything longer than your available time. It picks the longest remaining item. If two items take the same time, the most recently saved one wins. Choosing **Explore anything** lets every intention qualify.

| Component | Responsibility |
| --- | --- |
| [Next.js interface](app/page.js) | Displays the queue and sends requests through [same-origin routes](app/api). |
| [Node.js API](services/api/server.mjs) | Manages saved items and intentions, stores them as JSON, and requests a recommendation. |
| [Python matcher](services/recommender/server.py) | Applies the selection rules and returns a pick or an explanation when nothing fits. |
| [Docker Compose](docker-compose.yml) | Runs the three services and keeps the queue in the `queue-data` volume. |

**Data and access.** Each installation has one shared queue. Anyone who can reach the app can view and change it. Use a trusted environment for personal links and notes. No account or AI API key is required.

## Build with Codex

Winnow is a solo project for the [GeeksforGeeks × OpenAI Build with Codex challenge](https://www.geeksforgeeks.org/build-with-codex-access-code).

- [Market research](docs/market-scan.md) covers existing tools and the user problem to validate.
- [Build plan](docs/build-plan.md) tracks decisions and remaining milestones.
- [Codex Evidence Pack](docs/evidence-pack.md) records work across the eight stages, observed results, and gaps.
- [Repository guidance](AGENTS.md) describes the development workflow.

The Next.js production build passed after the rename. The Node.js and Python services passed syntax checks. Docker Compose and browser flows still need verification.
