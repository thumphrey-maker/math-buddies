# Math Buddies

A math practice app for kids (Kindergarten to 3rd grade), built to run on an iPad from the Home Screen.

- Adaptive practice that aims for about 80% right, plus Lessons, Timed Trial and Adventure.
- Step-by-step lessons for all 24 skills, automatic re-teaching when a child struggles, and a monthly level check.
- A dress-up buddy with clothes, pets and a house earned with coins, plus earn-only trophy prizes.
- A grown-ups area (behind a math question) with a skill-by-skill report and alerts.

## Privacy

Plain HTML, CSS and JavaScript. No accounts, no tracking and no outside requests (the font is bundled).
Each child's progress is stored only on their own device. Deleting the Home Screen icon deletes that progress.

## Install on an iPad

1. Open the site in Safari.
2. Tap Share, then Add to Home Screen.
3. Always open it from the Home Screen icon.

## Keeping progress safe

Progress saves after every answer. Grown-ups can save a backup file and restore it (Grown-ups, Backup), and the app
keeps automatic copies before each update. Rules every update must follow are in [SAVES.md](SAVES.md).

## Tests

```bash
node tests/math.test.js
```

```bash
node tests/teach.test.js
```

This one needs Playwright with Chromium, and must pass before every update:

```bash
node tests/saves.test.js
```

The font is Baloo 2, under the SIL Open Font License (see `fonts/OFL.txt`).
