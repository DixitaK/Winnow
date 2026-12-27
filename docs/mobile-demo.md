# Winnow · Mobile walkthrough

**The problem** — “I saved something useful last week. What should I open in the next five minutes?”

## One-minute demonstration

1. Use a fresh demo. Today starts on Learn with ten minutes available. The eight-minute sample fits.
2. Switch to Unwind and five minutes. The Kyoto sample replaces it.
3. Open Nudges. Select Instagram, YouTube or Facebook. Choose a daily threshold, tap Review permissions, select both demo switches and choose Enable and preview. Check that a second app keeps its own limit. Manage preview access allows turning each one off. The selected app represents where time was spent. The suggested item can come from any platform.
4. Tap See my pick, then Finish sample. Choose a rating, enter the minutes spent and optionally record one takeaway. Diary labels the sample. Open **Week** to check that your report is still empty. Select **Explore a sample week** to see the separate example. Return to Today to see the completed item excluded.
5. Tap **+**, paste a link, and give it a title, minutes and intention. The host supplies the source label. A saved real link ranks ahead of samples in the same time window. Remove an item from Saved or delete a diary entry to clear it.

## Verify a personal report

Save two links under Learn. Mark one done with **Yes** and 8 minutes. Mark the other **Unrated** and enter 12 minutes. Week should show 100% Attention ROI with only 40% coverage. Delete the Yes entry and check for **No rated minutes**. The 12 minutes still count as logged.

To see adaptation, rate a YouTube pick **Yes** under Learn, then save another 5-minute YouTube link and an 8-minute article for Learn. With 10 minutes free, **Today** should favor YouTube and explain why. Disable **Use my ratings for picks** in Diary. The longer article should win if these are the only two eligible personal links. The order always respects your selected goal and time limit.

## Device workflow

The [shared interface](../mobile/src/main.jsx) uses [Capacitor](https://capacitorjs.com/docs/getting-started). From the mobile folder, run `npm ci` followed by `npm run android` with Android Studio and an Android SDK, or `npm run ios` on a Mac with full Xcode and signing configured. These commands build the assets, sync the native projects and open the IDE. Select a target there to run. No store release is required for the browser demo.

Under **Nudges → On this phone**, choose an app and allow notifications. Set a daily limit, then select **Enable usage reminder**. The **Try a simulation** controls are independent. The browser never requests OS permissions.

- **Android** opens [Usage Access](https://developer.android.com/reference/android/app/usage/UsageStatsManager) settings, then the installed-app picker. Access is device-wide. The [background job](../mobile/android/app/src/main/java/app/winnow/mobile/UsageReminderJob.java) estimates foreground minutes since local midnight for selected packages. It requests checks every 15 minutes. Delivery can be delayed, and a session that started before midnight can be undercounted.
- **iPhone** requests individual Screen Time authorization. Select one app with Apple’s picker, then enter a name for the rule. Use distinct names for different apps. The [monitor extension](../mobile/ios/App/UsageMonitor/Monitor.swift) handles a [Device Activity threshold](https://developer.apple.com/documentation/deviceactivity/deviceactivitycenter). Sign both App and UsageMonitor with Family Controls. Distribution requires [Apple approval](https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement).
- **Daily reminder** is a separate scheduled notification. It needs notification permission only. Usage and scheduled notifications use generic text to keep link titles and reflections private.

## Device verification checklist

**Pending on physical Android and iPhone devices.** The source and browser tests do not establish native delivery. Record OS version, device, permission state, threshold time and delivery time for each run.

1. Decline usage access and notification permission. Confirm manual saving, recommendations and diary entries still work.
2. Allow both permissions. Configure two different apps with 10- and 20-minute limits. Check that changing one leaves the other intact.
3. Background Winnow and use the first app past its threshold. Verify the alert opens Today with the current pick, including after a cold start. Repeat with the second app. Check for duplicate alerts before midnight and a fresh reminder the next day.
4. Turn off one rule and revoke OS permissions. Confirm alerts stop. Restore access and inspect whether the rules need re-enabling.
5. Try the separate daily reminder, verify delivery and cancellation, then disable it.

## Future validation

- **Connections** — offer a user-selected [YouTube playlist](https://developers.google.com/youtube/v3/docs/playlistItems/list) with read-only authorization. Watch Later and watch history are excluded. [Facebook Login](https://developers.facebook.com/docs/graph-api/get-started/) supplies identity. No personal Saved import or control of Instagram's feed has been verified. Keep manual capture available.
- **Validation** — test whether people prefer a reminder, a daily digest or no interruptions. Ask whether they would choose the same content again. Do not treat demo ratings as user research.

The demo uses device or browser preferences, not a secure vault. Avoid sensitive links or notes. It sends no queue data to the shared backend. Opening an external link contacts its destination.
