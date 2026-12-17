# Keeping kids' progress safe across updates

Kids' progress (levels, coins, items, trophies, skill history) is stored only on each iPad, in the
browser storage for this site's address. Updates replace the app files, never the saved progress.
Breaking these rules is how progress gets lost, so every update must follow them.

## Rules for every update

1. **Never change the save key.** Progress lives under `mathBuddies.v2`. A new key would start every kid from zero.
2. **Never remove or rename a saved field.** Only add new fields, with a default in `newP()`. `fix()` fills
   missing fields into older saves without touching existing values.
3. **Changing what an old value means needs a migration in `load()`**, like the `lv` level re-order:
   convert the old value once, record a flag, and add a case to `tests/saves.test.js`.
4. **Bump `APPV` in `game.js` and the cache name in `sw.js` on every release.** On the first open of a new
   version, the app copies the old save aside before changing anything.
5. **Run all tests before pushing**, especially `node tests/saves.test.js`. It must pass.
6. **Never change the site address** (repository name, GitHub account or custom domain) without a backup.
   Browser storage belongs to the address, so a new address starts empty. Save a backup file on each iPad
   first, then restore it at the new address.

## Built-in safety nets

- Progress saves after every answer.
- Before each new version runs, and once a week, the app keeps an automatic copy (the last 4). Grown-ups can
  restore one under Grown-ups, Backup, "Automatic copies on this iPad".
- Save data that can't be read is kept aside, never thrown away.
- The app refuses to save fewer players than it has, unless a grown-up deleted one or restored a backup.
- The app asks the browser to keep its storage instead of clearing it to free up space.
- Grown-ups get a reminder about once a month to save a backup file. Only a backup file protects against
  a reset iPad or a deleted Home Screen icon, because those wipe the iPad's copy too.
