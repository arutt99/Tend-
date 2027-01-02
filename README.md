# Tend

Tend is a private daily journal for drinking less and steadying anxiety. It runs in the browser with no build, account, database, analytics or third-party scripts.

## Try this branch

For a quick desktop preview, extract the entire branch ZIP and open `index.html` in a browser. Use sample entries. Local file viewers can restrict scripts, storage and image downloads. For the full experience, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and visit [localhost](http://127.0.0.1:8000/). This uses separate browser storage from your regular installation.

1. In **Today**, make a check-in and log any habits you track: exercise sessions, food, or weight in pounds. Below them is one suggestion that fits the moment, such as a morning intention, a letter that is due or the daily reading. **Not now** moves on for the day. To change a recent day, tap its date. A day without a check-in stays blank.
2. Write down something that helped. Choose **Keep this note close** if you want your most recent selected note this year on Today and in **Steady me → I want a drink**. Your personal plan, today's intention and letters are available there when unlocked. Recording a passed urge is separate from logging the day.
3. Tap **Write in my journal** on Today to write freely, as often as you like. Entries save as you type. In **Journal**, tap **Write** to start any kind of entry. Your writing is gathered by month, with a monthly review for each. **Letters** holds words for a hard moment and sealed letters for a future date, which become available in the app on or after that date. No email or notification is sent. **My why** holds your reason and first step.
4. In **Garden**, see your painting, calendar and habit trends. Tap a date to view or edit it. Switch to **Year** for patterns, weekend counts and a savings estimate. Only days logged without alcohol add to that year’s painting. Correcting an entry redraws the painting.
   Habits are optional. **Customize** in Garden or Settings hides a tracker without deleting its history. Weight averages in monthly reviews are opt-in. Weeks start Monday.
5. In **Practice**, read the day's short reflection, answer its question or sit with it. There are 80 daily reflections and 47 longer readings, drawn from named Buddhist teachers and early discourses. Each reflection says what it’s for: craving, habits, anxiety, hard days or starting again. Browse the longer readings by subject, or follow **A week with craving**. When you revisit a reading, you can reopen your earlier answer. Some earlier reflections have left the daily rotation, but any you answered or bookmarked still open with their original text. **Saved** keeps bookmarks from the earlier edition with their original text and exercise. **Sit** includes timed practices and the spring retreat. **Play** opens Still Life. Keep the screen awake for the closing bell.
6. Tap **Feeling anxious?** on Today to go straight to the anxiety page. Start with **Breathe with me**, or choose another practice for your body or for racing thoughts. **Steady me** is on every tab, for anxiety, a craving or both. If you rate your anxiety before you start, Tend asks again afterward. Ratings are optional and appear in Garden and on that date, where you can remove them. After three tries, a practice shows how much it has eased your anxiety on average, if it has. Ratings never affect the alcohol check-in or the painting, and are not requested while Tend is locked.

The settings menu includes a simplified Today view. Before January 1, 2027, the calendar is for practice. The app uses the local device date and keeps prior years available in Garden. Your words, letters and bookmarks carry over. The app records days with and without alcohol, without drink quantities.

## Using an existing installation

Back up the journal before updating. Keep the same address, installation and browser. Update all application files together. Reopen online after the new offline cache has installed. If the old navigation is visible, reload after installation. Do not clear website data. This branch uses the same browser key and encrypted backup format. The previous version will not display newer reading responses or bookmarks.

## Privacy and backups

Entries stay in localStorage. Without a passphrase they are plain text. In Settings, set a long unique passphrase before entering anything personal. Keep the passphrase safe. There is no password recovery. Download encrypted backups regularly. Restoring a backup replaces the current journal, including all years, and uses the original passphrase.

Encryption uses AES-GCM and a PBKDF2-SHA256 derived key. It cannot protect against compromised site code, other scripts on the same origin while unlocked or someone using an unlocked device. Prefer a dedicated origin. GitHub Pages projects on one hostname share an origin. Use one tab at a time. Locking when hidden can discard unsaved edits. Browser storage can be evicted. An installed app may use separate storage from a browser tab.

A public repository exposes the app source and artwork. Never commit journal entries, backups, personal screenshots or credentials. Hosting providers receive ordinary web requests, and external reading links open their source sites.

## Exporting to Word

In **Journal**, choose **Export my journal to Word** and pick a month, a year or everything. The document has your journal entries, notes, reflections, reading responses and monthly reviews in date order. **Everything** also adds My why and your letters for hard moments. Check-ins, feelings and anxiety ratings are optional, and future letters are left out until you open them. Tend builds the file on your device. The document isn't encrypted, and it can't be restored into Tend, so keep making backups too.

## Hosting and development

For GitHub Pages, serve the repository root with `index.html` at the top level. Check visibility and review the code before publishing. In iPhone Safari, use Share → Add to Home Screen. Open the new icon online before starting a journal. Use a local server or HTTPS to test offline caching. When changing the shell, update the file list and bump the cache version in `sw.js`.

Run `node tests/regression.cjs` with Node 20 or later. For optional browser tests, install Python Playwright and its Chromium or WebKit browser. Run `python3 tests/mobile.py` or `BROWSER=webkit python3 tests/mobile.py`. Set `BROWSER_PATH` if using a custom executable. These tests use a temporary local server and synthetic data. They never need an actual journal.
## December 19, 2026 · Still Life

Built on redesign/daily-practice at 6fe88d9. Launch from Practice → Play or Steady me. Drag to rotate or tilt the miniature. Tap the glint or the large button to inspect a mechanism. Use the map to move between five places or replay a completed puzzle in the current location. The eye hides the controls. Sound is optional and starts off each time.

All 15 puzzles are handcrafted. The game runs locally using two canvases for geometry and effects, with no external libraries, audio files or network calls. Game progress and unfinished moves are saved unencrypted under tend.still-life.v1 on this origin. They contain no journal data and are separate from Tend backups. Play in one tab at a time. An interrupted replay leaves the original completion intact.

Run node tests/still-life.cjs for all solutions, miniature rendering and controller tests. The test file contains spoilers for the puzzles. Both this suite and node tests/regression.cjs passed, including simulated offline reload. Browser QA on the private shell covered the game, navigation, solving, reload, hints and 320 and 390 pixel frames. Physical iPhone playback and airplane mode remain unverified.
