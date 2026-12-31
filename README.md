# Learning Buddies

A math and reading app for kids (Kindergarten to 3rd grade), built to run on an iPad from the Home Screen.

- Adaptive practice that aims for about 80% right, plus Lessons, Timed Trial and Adventure.
- Step-by-step lessons for all 24 skills, automatic re-teaching when a child struggles, and a monthly level check.
- A dress-up buddy with clothes, pets and a house earned with coins, plus earn-only trophy prizes.
- Reading practice and a daily choice of one math problem, one reading question or a lesson.
- Science and Our World each offer six short activities, with read-aloud prompts and a collection saved per child.
- The Super prizes bar follows the 11 math trophies. Tap it to see what each trophy requires. Exploring new subjects leaves math trophy requirements unchanged.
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

## Preview and release

Keep previews on a separate address with test players. Each iPad should keep using its existing Home Screen icon. Before a release, save a backup from Grown-ups on each iPad and follow [SAVES.md](SAVES.md). Publish to the existing GitHub Pages address only after approval.

Version 21 and later check for an updated service worker when the app returns to the foreground, reconnects, or stays open for five minutes. A newer active worker offers an update button at the bottom of the math menu. It never reloads an active round automatically. The first upgrade from version 20 may require fully closing and reopening the app online.

Run `node tests/menu.test.js` with Playwright and Chromium to check the trophy bar, new subjects, daily activities and saved progress. Set `GAME_URL` to a local development server if the browser blocks local files. The test uses an isolated browser context.

## Buddy artwork

The avatar uses separately animated SVG layers and illustrated WebP sprite sheets. The same renderer draws the player in the wardrobe, on the map and in lessons. Keep the saved item keys and the order of the hair, skin and eye options stable. Sprite positions are independent of the shop order.

Run `node tests/wardrobe.test.js` with Playwright and Chromium to load a simulated version 22 save with all 176 original items. This checks the original backup, ownership, equipped items, trophy and lesson records, house taps and both lesson companions. The test accepts the same `GAME_URL` as the menu test.

## Scenery and speech

Each background uses its existing shop ID as the filename under `images/`. Adventure uses a separate overhead painting for each map and the corresponding landscape during a stage. The route, stars and stage controls are drawn separately so they can adapt to the screen width. Include new artwork in the offline cache in `sw.js`.

Try **Closet → My look → Hear my voice**. The character creator also offers this preview. The game selects an English voice from the browser and adjusts its pitch and pacing. The exact voice depends on the device. Test on the target iPad before release.

With the local server running, use `GAME_URL=http://127.0.0.1:3000/ node tests/worlds.test.js` to check the nine backgrounds, four maps, stage buttons and voice selection. The test uses simulated speech voices and an isolated player.
