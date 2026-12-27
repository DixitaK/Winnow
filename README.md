# Winnow

**Pick one saved video, article, or podcast that fits your goal and the time you have.**

Winnow is a mobile prototype for viewers. Try a five-minute break, see a suggested pick, and record whether it was worth your time.

[Demo workflow](docs/mobile-demo.md) · [Codex Evidence Pack](CODEX_EVIDENCE_PACK.md) · [React and Capacitor source](mobile) · [Project guidance](AGENTS.md)

## Run the mobile prototype

Use Node.js and npm. The local build used Node 26.14.0.

```sh
cd mobile
npm ci
npm run release
```

Open `mobile/release/Winnow.html` from the project root in a modern browser. If local storage is restricted for files, run `npm run dev` from the mobile folder and open the local address it prints. The single-file demo runs without a backend. Browser data is local to that browser and origin. Use sample data for review.

**Try it** — select **Unwind** and **5m**, open **Nudges**, select **Facebook**, then **Review permissions**, enable the two demo switches, choose **Enable and preview** and **See my pick**. Finish the sample and save a reflection. Change the priority to **Learn** to see a different suggestion.

| Feature | Prototype status |
|---|---|
| Paste a link, choose a goal and time, save a note | Working locally. Platform labels come from the domain. |
| Rank picks and keep a dated diary | Working locally. Real links take priority over fictional examples. |
| Instagram, Facebook and YouTube time reminders | Per-app simulation. On native builds only, separate opt-in controls can request OS access. |
| Scheduled, permission-based daily notification | Native code included. Device verification pending. |
| Account login, Saved sync, native share sheet, feed access | Outside this prototype. |

The [Android](mobile/android) and [iOS](mobile/ios) projects use the same React interface. Their assets and plugins have been synced. Neither has been compiled or signed here. Apple signing must include the Family Controls entitlement. The mobile prototype stores its queue separately from the original shared server.

## Original full-stack demo

With Docker and Docker Compose installed, run this from the repository root.

```sh
docker compose up --build
```

Open [Winnow on localhost](http://localhost:3000) once the services are ready. The first launch includes six fictional examples so you can explore the queue without adding links.

Use `Ctrl+C` to stop the app. Running `docker compose down` removes the containers and keeps the saved queue in the named volume.

### Try the server demo

On **Today**, change the time and intention to see how one choice changes the recommendation. These are the expected results with the original sample queue.

| Time available | Intention | Winnow’s pick |
| --- | --- | --- |
| 15 min | Unwind | Five minutes of breathing room |
| 15 min | Learn | How to build a reading habit that actually sticks |
| 30 min | Unwind | A quiet walk through Kyoto in the rain |
| 5 min | Learn | No match. Try a longer window or save a shorter item. |

To try it with your own content, choose **Save something**, enter a title and optional link, then add an intention and a time estimate. Leave a note about why you saved it. Mark it **Done** when you finish, or use **Restore** in **Completed** to bring it back.

### How the server demo works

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
- [Codex Evidence Pack](CODEX_EVIDENCE_PACK.md) records work across the eight stages, observed results, and gaps.
- [Repository guidance](AGENTS.md) describes the development workflow.

The Next.js production build passed after the rename. The Node.js and Python services passed syntax checks. Docker Compose has not been run here. See the evidence pack for the mobile demo checks.
