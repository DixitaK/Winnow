# Winnow mobile build plan

Winnow helps viewers use a spare few minutes for something they chose to save. The test is whether a timely suggestion helps someone finish a useful item and feel that the time was worthwhile.

## In scope

| Feature | What works today | What the next build should do |
|---|---|---|
| Redirect attention | A simulated threshold opens a pick. Native permission and app selection code exists. | With explicit permission, use real app activity to offer a relevant pick. Let the user dismiss the reminder or turn it off. |
| Content diary | Finished picks have a date, rating and optional note. | Ask for a rating without preselecting Yes. Let the viewer confirm minutes spent. Keep the original estimate separate. |
| Attention ROI | The diary counts items rated Yes. | Show the share of rated minutes the viewer found worthwhile and state how much time was rated. |
| Adaptive recommendations | The app uses intention, time and recency. Real links rank ahead of samples. | Learn from past ratings while keeping the current intention and available time as firm limits. Explain the recommendation. |
| Weekly report | Diary entries are dated. | Compare time by goal, ratings and missing observations across weeks. Keep sample data separate. |

## Example journey

A viewer sets a twenty-minute Instagram reminder and chooses Learn with five minutes free. When the threshold is reached, Winnow offers a five-minute item from the viewer’s saved queue. They can dismiss it. If they finish, they record the minutes spent, rate the pick and optionally save a takeaway. The next weekly report shows how that choice contributed to their goal.

## Open questions

**Which minutes should count toward Attention ROI?** Proposed starting point — use minutes the viewer confirms and rates. Show unclassified time separately when device usage is available. App usage alone cannot tell us whether a particular post was worthwhile.

| Example for one week | Proposed diary measure | Alternative device measure |
|---|---|---|
| 60 minutes on tracked apps, 20 rated, 15 rated Yes | 75% of rated minutes were worthwhile. Coverage is 20 of 60 minutes if the records can be matched. | 25% of tracked time is confirmed worthwhile. The value of the 40 unrated minutes is unknown. |

The proposed measure counts only Yes minutes in the numerator. Somewhat and No remain visible. If no time is rated, show an empty state. A device-wide percentage needs reliable matching between sessions and phone usage to avoid counting time twice.

## Product and technical boundaries

- Keep the [mobile queue and diary](../mobile/src/model.mjs) local. The [original Docker demo](../docker-compose.yml) has a shared queue. Do not send personal diary records to it.
- Keep the [browser simulation](../mobile/src/Access.jsx) available for judges. Real Android Usage Access and iPhone Screen Time require separate device tests. The [walkthrough](mobile-demo.md) describes the current behavior.
- Permission denial must leave manual saving, recommendations and reflection usable. Do not inspect private feeds, messages or social account credentials.
- A user may save a link without watching it. The estimated duration, observed app usage and viewer-confirmed minutes are different quantities.
- Keep the challenge demonstration local until publication is settled. The owner handles the submission form.

## What must be verified on phones

The [Android adapter](../mobile/android/app/src/main/java/app/winnow/mobile/WinnowAccessPlugin.java) reads foreground time on request. The [iPhone adapter](../mobile/ios/App/App/CapacitorView.swift) saves the selected apps. Neither currently runs a threshold monitor. Proposed engineering order — first verify diary calculations and ranking with local data, then test periodic checks on Android and a signed Device Activity extension on iPhone. Keep the preview labeled until each platform passes its own device test.

## Validation and evidence

- Verify the same goal and time window before and after a useful or unhelpful rating. Another goal, an overlong item or a completed item must never win.
- Test missing minutes, samples, deletion, week boundaries, repeat reminders and revoked permissions. Compare the report with a hand-calculated example.
- Test a physical Android phone and iPhone before claiming background delivery. Record delayed or missed notifications and the active permissions.
- Interview five to eight frequent savers. Ask them to choose a pick, explain why it appeared and rate it. Check whether they return within a week. User validation remains pending.
- Link the [evidence pack](../CODEX_EVIDENCE_PACK.md) to test results and feature commits. Keep plans distinct from verified delivery. The [market scan](market-scan.md) covers the original problem.
