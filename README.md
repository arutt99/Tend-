# Tend

Cultivate what matters. A personal daily practice. No build step, database, account or third-party scripts.

## GitHub Pages

1. Extract the ZIP. In a new repository upload the files together at the root, with index.html at the top level. Commit to main. Only upload the supplied app files. Never commit your own entries or backups.
2. GitHub Pages: in repository Settings → Pages, select Deploy from a branch, main, and / (root). Review visibility and commit author metadata before making any repository public. A Pages site can be public even when its repository is private. A new hosting address has separate browser storage; use an encrypted backup to migrate existing entries.
3. In iPhone Safari, use Share → Add to Home Screen. Open the new icon before starting your journal. Load once online to prepare offline access. Some browsers isolate installed app storage from regular tabs.
4. In the gear menu, set a long unique passphrase before recording anything personal. Keep it somewhere safe. Download an encrypted backup regularly and before changing devices or URLs. To recover, use Restore a backup and its original passphrase. Restore replaces the entire current journal. Use one tab at a time.

## Privacy and reliability

A public repository and a public Pages site expose the application source and artwork, not the contents of an individual's browser journal. Avoid inspecting the artwork-generation code if you want to preserve the surprise. Never put private information, credentials, personal entries or backups in source files, commit messages, issues or pull requests. Hosting providers receive ordinary web requests. External support links leave the app. App entries stay in localStorage. Without a passphrase they are plain text. With one they are encrypted using AES-GCM and a PBKDF2-SHA256 derived key. A passphrase cannot protect against compromised site code, other scripts on the same origin while unlocked, or someone using an unlocked device. Prefer a dedicated origin. GitHub Pages projects at different paths on one hostname share an origin. Locking when hidden can discard unsaved edits. Browser storage may be evicted. There is no password recovery.

Practice entries before 2027 stay separate. Each January 1 opens an empty year by device date, keeping intentions and bookmarks. Tap Log a past day on Today to choose a date. Use Year to review or edit entries across years. The app stores binary days, not quantities. All years are included in encrypted backups.

On updates, bump the cache version in sw.js. For development serve over localhost. No dependencies. Use the standalone HTML for preview only. Its storage is separate and some file viewers disable JavaScript.

This is a reflection aid.

## Garden edition

Today opens the garden, daily practices and check-in. Add context after logging, or use Log a past day. The painting grows from your alcohol-free dates, including backdated entries. Correcting an entry redraws it. Each year has its own painting. Select Year to view older paintings, patterns and optional cost estimates. Weekends count when both days are logged alcohol-free in that year.

Write letters under My why. Saved letters are available from the craving button when unlocked. You can explicitly record a passed urge there, separately from your daily check-in. Keep the app open for timed practices. The four ambient soundscapes are synthesized. Use Today to review past reflections, including Sunday entries. The Treasury provides original practices, historical summaries and free renderings with references. No photo uploads or external audio requests.

If upgrading an existing installation, replace all application files together. Reload after the updated service worker is installed. Keep existing site data and the same hosting address.

## Development history

- 2026-12-14: Renamed Stillwater to Tend in the portable source snapshot. Retained the existing storage key, backup format, artwork and behavior; incremented the offline cache version to 6. JavaScript syntax and archive integrity checked. Live deployment and physical iPhone behavior not tested or changed.

- 2026-12-14: Neutralized default motivation and morning reflection wording for public distribution; documented Pages visibility, browser storage migration, and source privacy; added ignore rules for common personal export and credential files; bumped offline cache to 7. Existing storage key, saved entries, backup format and artwork unchanged. Deployment and device testing not performed.
