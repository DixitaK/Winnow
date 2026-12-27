# Winnow

**Pick one saved video, article, or podcast that fits your goal and the time you have.**

Winnow is a mobile prototype for viewers. A reminder offers one alternative from your own queue. Your verdict on that pick helps decide what comes up next. The weekly report shows how much of the time you rated felt worthwhile.

[Demo workflow](docs/mobile-demo.md) · [Codex Evidence Pack](CODEX_EVIDENCE_PACK.md) · [React and Capacitor source](mobile) · [Project guidance](AGENTS.md)

## A five-minute break with Winnow

Choose **Unwind** and **5m**. Winnow picks a short walk through Kyoto from your queue. Afterward, record whether those minutes felt worthwhile. Your ratings guide future picks for the same goal.

| Choose a pick | Rate the experience | Review your week |
|:---:|:---:|:---:|
| [<img src="docs/screenshots/today.jpg" width="260" alt="Today suggests A quiet morning in Kyoto for a five-minute break">](docs/screenshots/today.jpg) | [<img src="docs/screenshots/reflection.jpg" width="260" alt="A Yes rating with five minutes and a short takeaway">](docs/screenshots/reflection.jpg) | [<img src="docs/screenshots/week.jpg" width="260" alt="A sample week with 75% worthwhile time and 33% rating coverage">](docs/screenshots/week.jpg) |

<details>
<summary>See the saved queue, reminder settings and content diary</summary>

| Saved | Nudges | Diary |
|:---:|:---:|:---:|
| [<img src="docs/screenshots/saved.jpg" width="260" alt="Five sample links across YouTube, Instagram, Facebook and podcasts">](docs/screenshots/saved.jpg) | [<img src="docs/screenshots/nudges.jpg" width="260" alt="Preview of an Instagram reminder after twenty minutes">](docs/screenshots/nudges.jpg) | [<img src="docs/screenshots/diary.jpg" width="260" alt="A dated sample reflection and the option to use ratings for picks">](docs/screenshots/diary.jpg) |

</details>

These screenshots show the browser prototype with fictional entries. The weekly example is separate from your diary. Usage reminders are simulated in the browser.

## Run the mobile prototype

Use Node.js and npm. The local build used Node 26.14.0.

```sh
cd mobile
npm ci
npm run release
```

Open `mobile/release/Winnow.html` from the project root in a modern browser. If local storage is restricted for files, run `npm run dev` from the mobile folder and open the local address it prints. The single-file demo runs without a backend. Browser data is local to that browser and origin. Use sample data for review.

**Try the reminder** — select **Unwind** and **5m**, open **Nudges**, select **Facebook**, then **Review permissions**, enable the two demo switches, choose **Enable and preview** and **See my pick**. Finish the sample, choose a rating, enter minutes and save a reflection. In **Week**, select **Explore a sample week**. You’ll see 15 worthwhile minutes out of 20 rated (75%) and 20 rated out of 60 logged (33% coverage). Samples never change your personal score.

| Feature | Prototype status |
|---|---|
| Paste a link, choose a goal and time, save a note | Working locally. Platform labels come from the domain. |
| Recommendations and diary | Picks adapt to ratings for the same goal and source. Disable this in Diary. Enter actual minutes and choose Yes, Somewhat, No or Unrated. |
| Weekly report and Attention ROI | Local Monday–Sunday totals, rating coverage, minutes by goal and change from the prior week. |
| Instagram, Facebook, YouTube and other app reminders | Browser simulation. Android periodic checks and an iOS Screen Time monitor are implemented in source. Native installation and delivery remain unverified. |
| Scheduled, permission-based daily notification | Native code included. Device verification pending. |
| Account login, Saved sync, native share sheet, feed access | Outside this prototype. |

The [Android](mobile/android) and [iOS](mobile/ios) projects use the same React interface. Their assets and plugins have been synced. Neither has been compiled or signed here. Apple signing must include the Family Controls entitlement for both the app and the monitor extension. See the [device test checklist](docs/mobile-demo.md#device-verification-checklist). The mobile prototype stores its queue separately from the original shared server.

## Share a runnable demo

The [release guide](docs/runnable-demo.md) covers a browser link through GitHub Pages and a downloadable GitHub Release. The [Pages workflow](.github/workflows/winnow-pages.yml) runs only when started manually. Both options use the same standalone HTML file.

## Verify locally

Run both commands from the project root to check the mobile rules, API, Next.js routes and Python matcher.

```sh
node --test mobile/test/*.test.mjs tests/*.test.mjs
python3 -B -m unittest discover -s tests -v
```

No credentials are needed. For custom local service addresses, copy [`.env.example`](.env.example) to a private `.env` if you do not already have one. Local environment and signing files are ignored. Keep secrets out of `VITE_*` and `NEXT_PUBLIC_*` variables.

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
