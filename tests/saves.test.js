// Progress-safety test: run before every update.  node tests/saves.test.js
// Needs Playwright with Chromium (require('playwright')). Loads old-style saves into the current app
// and checks nothing a kid earned is lost.
const {chromium} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } };
// A save as it looked before trophies, sections and backups existed (no appv, no tro/cnt/ups/reps).
const OLD = {lv: 2, cur: 'p1', mute: false, ps: [{id: 'p1', name: 'Ava', g: 'girl', skin: 1, hair: 3, hc: 2, eye: 1, coins: 412, level: 12,
 rec: [2, 2], fast: 0, retry: [], eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: 'crown', face: null, neck: null, back: null, hand: null, pet: 'cat', bg: 'beach', house: 'cabin'},
 deco: ['tree'], owned: ['top:t-star', 'shoes:s-red', 'head:crown', 'pet:cat', 'bg:beach', 'house:cabin', 'deco:tree'], total: 300, right: 250, streak: 3, best: 14,
 log: [{l: 12, s: 12, ok: true, t: 3.1, d: 1797000000000, m: 'p'}], lessons: {3: 3, 5: 2}, trial: {4: 11}, adv: {'0-0': 3}, mast: {}, known: {}, alerts: [], day: {d: '', n: 0, open: false}, auto: false}]};
const check = (p, m) => { ok(p && p.name === 'Ava', m + ': name'); ok(p.level === 12, m + ': level'); ok(p.coins === 412, m + ': coins'); ok(p.right === 250 && p.total === 300 && p.best === 14, m + ': counts');
 ok(['head:crown', 'pet:cat', 'house:cabin', 'deco:tree'].every(k => p.owned.includes(k)), m + ': owned items'); ok(p.eq.head === 'crown' && p.eq.pet === 'cat' && p.eq.house === 'cabin', m + ': outfit');
 ok(p.lessons[3] === 3 && p.trial[4] === 11 && p.adv['0-0'] === 3, m + ': lesson, trial, adventure stars'); ok(p.log.length === 1, m + ': history'); };
(async () => {
 const b = await chromium.launch(), errs = [];
 const page = async () => { const c = await b.newContext(); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(URL); return p; };
 const put = (p, v) => p.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, v]);
 const state = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
 const copies = p => p.evaluate(k => JSON.parse(localStorage.getItem(k + '.snaps') || '[]'), KEY);
 // 1. Old save opens in the new version with everything kept, new fields added, and a copy made first.
 let p = await page(); await put(p, JSON.stringify(OLD)); await p.reload(); await p.waitForTimeout(500);
 let s = await state(p); check(s.ps[0], 'upgrade');
 ok(s.ps[0].tro && s.ps[0].cnt && s.ps[0].reps && s.ps[0].ups === 0, 'upgrade: new fields filled in'); ok(s.appv > 0, 'upgrade: version recorded');
 let cs = await copies(p); ok(cs.length === 1 && cs[0].why === 'update' && JSON.parse(cs[0].raw).ps[0].coins === 412, 'upgrade: copy of the old save made first');
 // 2. Reopening the same version doesn't pile up copies.
 await p.reload(); await p.waitForTimeout(400); ok((await copies(p)).length === 1, 'reopen: no extra copy');
 // 3. A bug that empties the player list can't save over real players.
 await p.evaluate(() => { MBDebug.state.ps.length = 0; }); await p.evaluate(() => document.getElementById('snd').click()); // snd click calls save()
 s = await state(p); ok(s.ps.length === 1 && s.ps[0].name === 'Ava', 'guard: empty list not saved');
 // 4. Damaged save data is kept aside, not destroyed.
 p = await page(); await put(p, '{"ps":[{"name":"Ava"'); await p.reload(); await p.waitForTimeout(400);
 cs = await copies(p); ok(cs.some(x => x.why === 'damaged' && x.raw.startsWith('{"ps"')), 'damaged: raw data kept');
 // 5. Restoring an automatic copy brings progress back (through the Grown-ups code path).
 p = await page(); await put(p, JSON.stringify(OLD)); await p.reload(); await p.waitForTimeout(400);
 await p.evaluate(() => { const q = MBDebug.state.ps[0]; q.coins = 0; q.owned = q.owned.slice(0, 2); }); await p.evaluate(() => document.getElementById('snd').click());
 ok((await state(p)).ps[0].coins === 0, 'restore: progress changed before restore');
 await p.evaluate(k => { const x = JSON.parse(localStorage.getItem(k + '.snaps'))[0]; localStorage.setItem(k, x.raw); }, KEY); await p.reload(); await p.waitForTimeout(400);
 check((await state(p)).ps[0], 'restore');
 // 6. The very first version's saves (mathBuddies.v1) still carry over.
 p = await page(); await p.evaluate(() => localStorage.setItem('mathBuddies.v1', JSON.stringify({ps: [{name: 'Old', coins: 5, level: 2, owned: ['a']}]}))); await p.reload(); await p.waitForTimeout(400);
 s = await state(p); ok(s && s.ps[0].name === 'Old' && s.ps[0].level === 2, 'v1 save carried over');
 ok(!errs.length, 'no page errors: ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} progress-safety checks FAILED` : 'All progress-safety checks passed.'); process.exit(fails ? 1 : 0);
})();
