# Give judges a runnable Winnow link

The browser demo runs the mobile React interface on a phone or desktop. It keeps the queue and reflections in that browser. It needs no login, backend, API key or app store. The browser simulates usage reminders. Physical device testing is still pending.

## Recommended option · GitHub Pages

1. Push the reviewed commit containing [the workflow](../.github/workflows/winnow-pages.yml) to `main` when ready. A push alone does not deploy this workflow.
2. In [Winnow’s Pages settings](https://github.com/DixitaK/Winnow/settings/pages), select **GitHub Actions** under **Build and deployment → Source**.
3. Open [Actions](https://github.com/DixitaK/Winnow/actions), select **Publish Winnow demo**, then **Run workflow** on `main`. The build tests the mobile code and stages only `Winnow.html` as `index.html`. The deploy job publishes that file.
4. Open the **github-pages** URL shown on the successful deployment. The expected default address is `https://dixitak.github.io/Winnow/`. Use the actual deployment URL after checking it in a signed-out browser.
5. In **Today**, choose **Unwind** and **5m**. Check for the Kyoto recommendation. Open **Week → Explore a sample week** and check for 75% Attention ROI and 33% rating coverage. Also check that refreshing the page still loads the app.
6. Use the verified URL for **Live Project URL / Runnable Release Link**. Add it to the README and evidence pack when it is live. Repeat the manual workflow to publish future changes.

GitHub documents [Pages configuration](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [manual workflow runs](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow).

## Alternative · Downloadable release

From `mobile/`, run `npm ci` and `npm run release`. Zip `release/Winnow.html` with the file at the root of the archive. Attach the ZIP to a [GitHub Release](https://github.com/DixitaK/Winnow/releases/new) for the matching source commit. Use a distinct asset name such as `Winnow-demo.zip`. Include the following instructions in the release notes.

> Download Winnow-demo.zip, extract it and open Winnow.html in a modern browser with local storage enabled. Try Unwind and 5m. The reminder is a simulation.

After publishing, download and test the asset signed out. Share the published release page with the visible runnable asset. GitHub’s automatic source archives require a build. See [GitHub’s release instructions](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).
