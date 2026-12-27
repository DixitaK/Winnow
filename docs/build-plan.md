# Winnow mobile build plan

Winnow helps viewers use a spare few minutes for something they chose to save. The test is whether a timely suggestion helps someone finish a useful item and feel that the time was worthwhile.

## Implementation status

| Feature | Behavior | Verification |
|---|---|---|
| Redirect attention | Each opted-in app gets a daily limit. A generic alert offers a return to Today. | Browser simulation works. Native source added, pending device tests. |
| Content diary | No default rating. Choose Yes, Somewhat, No or Unrated and enter 1–1,440 minutes. Estimates stay separate. | Browser reflection flow and model tests. |
| Attention ROI | Divide minutes rated Yes by minutes rated Yes, Somewhat or No. Show coverage separately. | Unit tests and sample report. |
| Adaptive recommendations | Filter unfinished picks by goal and time. Favor real links, then source preference, duration and recency. | Unit tests cover selection and opting out. |
| Weekly report | Show Monday–Sunday diary activity, minutes by goal, ratings, coverage and change from the previous week. | Unit tests and browser sample. |

## Example journey

A viewer sets a twenty-minute Instagram reminder and chooses Learn with five minutes free. When the threshold is reached, Winnow offers a five-minute item from the viewer’s saved queue. They can dismiss it. If they finish, they record the minutes spent, rate the pick and optionally save a takeaway. The next weekly report shows how that choice contributed to their goal.

## Measurement decision

Use confirmed diary minutes. A week with 15 minutes rated Yes, 3 Somewhat, 2 No and 40 Unrated has **75% Attention ROI** (15/20) and **33% coverage** (20/60). With no rated minutes the report leaves the score empty. Older entries without minutes stay in the diary and are excluded from minute totals. Phone activity only triggers reminders.

The [ranking function](../mobile/src/model.mjs) uses up to 20 recent personal ratings per source and intention. It divides Yes count minus No count by the number of ratings plus two. Somewhat is neutral. Unrated entries and samples have no influence. The viewer can turn adaptation off or delete individual reflections.

## Product and technical boundaries

- Keep the [mobile queue and diary](../mobile/src/model.mjs) local. The [original Docker demo](../docker-compose.yml) has a shared queue. Do not send personal diary records to it.
- Keep the [browser simulation](../mobile/src/Access.jsx) available for judges. Real Android Usage Access and iPhone Screen Time require separate device tests. The [walkthrough](mobile-demo.md) describes the current behavior.
- Permission denial must leave manual saving, recommendations and reflection usable. Do not inspect private feeds, messages or social account credentials.
- A user may save a link without watching it. The estimated duration, observed app usage and viewer-confirmed minutes are different quantities.
- Keep the challenge demonstration local until publication is settled. The owner handles the submission form.

## What must be verified on phones

The [Android job](../mobile/android/app/src/main/java/app/winnow/mobile/UsageReminderJob.java) periodically checks selected apps. The [iOS extension](../mobile/ios/App/UsageMonitor/Monitor.swift) receives system threshold events. Follow the [device checklist](mobile-demo.md#device-verification-checklist) to verify permission denial, activation, delivery, reset and cancellation on each platform.

## Validation and evidence

- Verify the same goal and time window before and after a useful or unhelpful rating. Another goal, an overlong item or a completed item must never win.
- Test missing minutes, samples, deletion, week boundaries, repeat reminders and revoked permissions. Compare the report with a hand-calculated example.
- Test a physical Android phone and iPhone before claiming background delivery. Record delayed or missed notifications and the active permissions.
- Interview five to eight frequent savers. Ask them to choose a pick, explain why it appeared and rate it. Check whether they return within a week. User validation remains pending.
- Link the [evidence pack](../CODEX_EVIDENCE_PACK.md) to test results and feature commits. Keep plans distinct from verified delivery. The [market scan](market-scan.md) covers the original problem.
