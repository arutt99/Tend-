# Tend development history

## December 29, 2026 · Why this reading

The daily reflections had been chosen as good Zen stories and never checked against what Tend is for. Many had no visible connection to drinking, habits or anxiety. Each of the 90 was reread with one test: could someone drinking less, steadying anxiety or breaking a habit tell from the card alone why it's there? 34 stayed and 56 left the rotation. 46 new ones come from passages on craving, addiction, fear and starting over in the same books, and one early discourse. Quotations from the books were checked by script against the source texts.

Each reflection now belongs to Craving, Habits, Anxiety, Hard days or Starting again. The card names the theme, Practice groups the full list by it, and the themes are mixed evenly through the 80-day rotation. New reflections use IDs 143–188. Retired ones keep their IDs, so saved answers and bookmarks open their original text. Stored data is unchanged. Offline cache is now 20.

## December 23, 2026 · Feeling anxious?

Today, including simplified Today, has a **Feeling anxious?** button under the check-in that opens the anxiety page in one tap. The lock screen has one too, and needs no passphrase. The page now starts with **Breathe with me**, the same two-minute longer breath out, with the optional rating and other practices below it. Stored data is unchanged. Offline cache is now 19.

## December 22, 2026 · Steady me

Craving help is now Steady me. It opens by asking whether you feel anxious, want a drink or both. The craving screen is unchanged behind **I want a drink**. Anxiety has six practices: a longer breath out, tightening and letting go, walking, noticing your surroundings, Still Life and a version of RAIN. An optional 0–10 rating before and after shows which ones ease it.

Ratings are saved in an optional `steady` field, by date, as the practice ID and two numbers. Earlier versions ignore it. The storage key and backup format are unchanged. Offline cache is now 18.

## December 22, 2026 · Library readings

Replaced the 53 daily reflections with 90 new ones and added 47 longer readings, each with a practice and a question. Seven of them form A week with craving. Both draw on Charlotte Joko Beck, Ezra Bayda, Diane Eshin Rizzetto, Barry Magid, Guo Gu, Pema Chödrön, Toni Packer, Shunryu Suzuki, Henry Shukman, Dōgen and early discourses translated by Bhikkhu Sujato. Modern books are summarized, with short credited quotations. Quotations were checked by script against the source texts. The passage attributed to Bodhidharma is a free rendering, compared with the text on Chinese Wikisource. Books and extracted text stay out of the repository.

The earlier reflections keep their IDs 0–52, so saved answers and bookmarks open their original text. New reflections use 53–142. Longer readings use `t0`, `t1` and so on in the same saved fields, which earlier versions ignore. The storage key and backup format are unchanged. Offline cache is now 17.

Every reading and short passage was checked again against its subjects. Loose matches were removed, and each listing now says why the reading belongs under the chosen subject. Six short passages fit no subject and appear only in the full list.

## December 22, 2026 · Teachings

Added 27 passages with practices to the subject shelves in Practice and 10 verses from the Müller Dhammapada. Early Buddhist entries were checked against SuttaCentral, Zen entries against Chinese Wikisource, and verses against Project Gutenberg. The two Bashō poems were checked only through search results. Offline cache is now 15. Daily reflections and bookmarks are unchanged.

## December 22, 2026 · Four tabs

Reorganized the app so each feature has one home: Today, Journal, Garden and Practice. Habits are logged on Today or a date's sheet and summarized in Garden. Journal gathers all writing, letters and My why behind one Write menu. Today offers a single suggestion at a time. Still Life moved from Today to Practice → Play and remains in Craving help. The bell moved to Practice → Sit.

The storage key, journal format and encrypted backups are unchanged, apart from an optional `later` field that remembers suggestions dismissed today. Offline cache is now 14.

## December 19, 2026 · Still Life and garden

Added Play Still Life directly below the Today check-in, including in simplified Today, and labeled the Practice launcher. My garden starts on textured paper and shows the marks earned through alcohol-free check-ins in the selected year. The Today lake retains its existing day and night appearance. Updated the offline cache to 13. The app reads existing journal and puzzle progress from the same storage keys.

Verified the Today launcher, garden stages, and offline behavior with synthetic data.

## Daily practice redesign

Reworked Today around one check-in, a seven-day calendar and notes chosen by the writer. Journal connects the selected date with optional Habits, writing and practice. Practice groups readings, timers and saved items. My why supplies personal words and letters to Craving help. The new readings have individual questions and dated responses.

Offline cache 10 keeps the existing journal key, encrypted backup format and earlier bookmarks. The mobile test covers five viewport widths, same-date navigation, locked help and offline reload. A real iPhone installation still needs device verification.

## December 14, 2026

Added optional exercise, weight and meat-day tracking, monthly reviews, sealed letters, Just Today, a welcome after two weeks away, seasonal prompts and a seven-day retreat. The app uses the existing local record and encrypted backups. Only alcohol check-ins affect the garden.

Tracking uses local dates, Monday weeks and pounds. Weight remains outside monthly reviews unless enabled. Letters become available in the app on their delivery date.

Run `node tests/regression.cjs` with Node 20 or later. Tests use synthetic records and a simulated offline cache. Physical iPhone behavior and offline launch still need device verification.
