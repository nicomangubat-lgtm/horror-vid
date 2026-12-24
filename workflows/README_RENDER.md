# Render your video on GitHub Actions (free)

You need a free GitHub account. Everything is clicks in the browser, no git or terminal.

## One-time setup
1. github.com -> **New repository**. Name it anything. **Public** = unlimited free render minutes (but your voiceover and script are public). **Private** = 2,000 free minutes per month (about 1-2 long videos) and files stay private.
2. In the repo click **Add file -> Upload files**. Unzip this pack, open the folder, select everything inside **except** `RENDER_WORKFLOW.yml` and this README, and drag it in. Click **Commit changes**.
   - GitHub allows 100 files and 25 MB per file per upload. If it complains, upload the `web` folder contents in a second batch.
3. **Add file -> Create new file**. In the name box type `.github/workflows/render.yml` (typing the slashes creates the folders). Open `RENDER_WORKFLOW.yml` from this pack, copy all of it, paste it in, **Commit changes**.
4. If the **Actions** tab shows a button to enable workflows, click it.

## Render
1. **Actions** tab -> **Render video** (left list) -> **Run workflow**.
2. FIRST RUN: set `test_frames` to `60` and run. This renders 2 seconds and takes a few minutes. When it is green, download the video from **Artifacts** and check the picture and sound.
3. Real run: `test_frames` = `0`, set `title`, **Run workflow**. A 5-minute video takes roughly 30-90 minutes. You can close the tab.
4. When the run is green, open it, scroll to **Artifacts**, download **final-video** (a zip with your MP4 and `qa_sheet.jpg`). It is kept for 7 days.

## If something fails
- A red render job: open it, click **Re-run failed jobs** (finished chunks are kept).
- Still failing: copy the last 30 lines of the red job's log and send them back to Claude.
- Want it faster or lighter? Leave `chunk_frames` at 240.

## Optional: render on your own PC instead
Needs Node 22+, Python 3 + numpy, ffmpeg, and `npm i playwright && npx playwright install chromium`. Then run `bash render_local.sh "My Title" 4` (4 = parallel workers). Safe to stop and re-run; it resumes.
