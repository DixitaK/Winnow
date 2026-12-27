# Winnow · Mobile walkthrough

**The problem** — “I saved something useful last week. What should I open in the next five minutes?”

## One-minute demonstration

1. Use a fresh demo. Today starts on Learn with ten minutes available. The eight-minute sample fits.
2. Switch to Unwind and five minutes. The Kyoto sample replaces it.
3. Open Nudges. Select Instagram, YouTube or Facebook. Choose a daily threshold, tap Review permissions, select both demo switches and choose Enable and preview. Check that a second app keeps its own limit. Manage preview access allows turning each one off. The selected app represents where time was spent. The suggested item can come from any platform.
4. Tap See my pick, then Finish sample. Rate the experience and record one takeaway. The diary shows a dated entry. Return to Today to see the completed item excluded.
5. Tap **+**, paste a link, and give it a title, minutes and intention. The host supplies the source label. A saved real link ranks ahead of samples in the same time window. Remove an item from Saved or delete a diary entry to clear it.

## Device workflow

The [shared interface](../mobile/src/main.jsx) uses [Capacitor](https://capacitorjs.com/docs/getting-started). From the mobile folder, run `npm ci` followed by `npm run android` with Android Studio and an Android SDK, or `npm run ios` on a Mac with full Xcode and signing configured. These commands build the assets, sync the native projects and open the IDE. Select a target there to run. No store release is required for the browser demo.

On a native build, the Phone permissions panel is separate from the simulation. Android opens Usage Access settings and offers a system app picker for an on-demand foreground-time report. This permission is device-wide. Winnow displays only the chosen package. On iPhone, individual Screen Time authorization opens Apple's picker, which stores opaque selections locally. Apple signing needs the Family Controls entitlement. Neither platform runs a background threshold monitor. The picker and the mock app labels are independent. These native paths are awaiting phone tests.

Nudges offers an optional daily reminder. Pick a time, allow notifications, check delivery, then turn it off. This path uses a generic message without the diary or link title. It needs real-device testing. The browser simulation never requests notification access.

## What would come next

- **Android** — after opting in to [Usage Access](https://developer.android.com/reference/android/app/usage/UsageStatsManager), count usage locally and cap alerts at one per day. Periodic background checks can be delayed.
- **iPhone** — after Screen Time authorization, a [Device Activity monitor](https://developer.apple.com/documentation/deviceactivity/deviceactivitycenter) would respond to a threshold. [Family Controls distribution approval](https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement) is required.
- **Connections** — offer a user-selected [YouTube playlist](https://developers.google.com/youtube/v3/docs/playlistItems/list) with read-only authorization. Watch Later and watch history are excluded. [Facebook Login](https://developers.facebook.com/docs/graph-api/get-started/) supplies identity. No personal Saved import or control of Instagram's feed has been verified. Keep manual capture available.
- **Validation** — test whether people prefer a reminder, a daily digest or no interruptions. Ask whether they would choose the same content again. Do not treat demo ratings as user research.

The demo uses device or browser preferences, not a secure vault. Avoid sensitive links or notes. It sends no queue data to the shared backend. Opening an external link contacts its destination.
