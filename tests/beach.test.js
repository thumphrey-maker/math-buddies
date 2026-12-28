// Sunny Beach hands-on games (Shell Tray, Twin Pools, Crab Walk), played on an iPad and a phone.  node tests/beach.test.js
// Needs Playwright with Chromium. Starts from a save made before these games existed and checks nothing is lost.
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
// Older save: Apple Meadow done, Sunny Beach stage 1 won with 1 star, a pet and some coins.
const KID = {id: 'p1', name: 'Ava', g: 'girl', skin: 3, hair: 6, hc: 4, eye: 2, coins: 250, level: 11, rec: [], fast: 0, retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: 'crown', face: null, neck: 'medal', back: null, hand: null, pet: 'cat', bg: 'beach', house: 'cabin'},
 deco: [], owned: ['top:t-star', 'shoes:s-red', 'head:crown', 'pet:cat', 'bg:beach', 'house:cabin', 'neck:medal'], total: 200, right: 170, streak: 0, best: 9,
 log: [], lessons: {6: 2}, trial: {}, adv: {'0-0': 3, '0-1': 3, '0-2': 3, '0-3': 3, '0-4': 3, '0-5': 3, '0-b': 3, '1-0': 1}, mast: {}, known: {}, sst: {}, alerts: [], placed: now, snooze: 0, weak: {}, taught: {},
 ups: 3, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false};
const SAVE = {lv: 2, appv: 10, cur: 'p1', mute: true, bkNag: now, ps: [KID]};
const EXPECT = {0: 'tray', 1: 'twins', 2: 'crab', 3: 'crab', 4: 'tray'};

async function session(b, opt, errs) {
 const c = await b.newContext(opt), pg = await c.newPage(); pg.on('pageerror', e => errs.push(e.message));
 await pg.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem(k, v); } }, [KEY, JSON.stringify(SAVE)]);
 await pg.goto(URL); await pg.waitForTimeout(500);
 const W = ms => pg.waitForTimeout(ms), tap = sel => pg.click(sel, {force: true});
 const run = () => pg.evaluate(() => { const r = MBDebug.run; return r && {mech: r.mech, assist: r.assist, q: r.q, lock: r.lock, n: r.results.length, mode: r.mode}; });
 const kid = () => pg.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps[0])));
 const ovOpen = () => pg.evaluate(() => !document.getElementById('ov').hidden);
 const clearPops = async () => { for (let i = 0; i < 25 && await pg.evaluate(() => !document.getElementById('ov').hidden && !!document.querySelector('#box #tl, #box #okb, #box #ok, #box .tro button')); i++) { await pg.evaluate(() => (document.querySelector('#box #tl') || document.querySelector('#box #okb') || document.querySelector('#box #ok') || document.querySelector('#box button:last-child')).click()); await W(350); } };
 // Move around inside the app like a kid would (no page reloads, so nothing depends on the browser re-reading storage).
 const toMap = async () => {
  await clearPops();
  if (await ovOpen() && await pg.$('#box #m1')) { await tap('#box #m1'); await W(300); }
  await clearPops();
  for (let k = 0; k < 4 && !(await pg.$('.node')); k++) { // retry: a late pop-up can swallow a tap
   await pg.evaluate(() => { const m = document.body.classList.contains('focus') && document.querySelector('[data-menu], #rdback'); if (m) m.click(); }); await tap('[data-tab="closet"]'); await W(150); await clearPops(); await tap('[data-tab="math"]'); await W(250); await clearPops();
   if (!(await pg.$('.node'))) { const m = await pg.$('[data-menu]'); if (m) { await m.click({force: true}); await W(200); } await clearPops(); if (await pg.$('[data-mv="adv"]')) { await tap('[data-mv="adv"]'); await W(300); } }
  }
  await clearPops();
 };
 const toMenu = async () => { await toMap(); const m = await pg.$('[data-menu]'); if (m) { await m.click({force: true}); await W(250); } };
 const openStage = async s => { await toMap(); await tap(`.node[data-w="1"][data-s="${s}"]`); await W(450); if (await pg.$('#qmode.on')) { await tap('#qmode'); await W(200); } };
 // Answer the current task. off = how far off the first answer is (0 = right).
 async function answer(off) {
  const r = await run(), q = r.q;
  if (r.mech === 'tray') {
   const want = off ? q.a - 1 : q.a; for (let i = 0; i < want; i++) await tap('#tadd');
   const shown = await pg.evaluate(() => document.querySelectorAll('.tslot.new').length); ok(shown === want, `tray: ${want} shells added on screen (${shown})`);
   await tap('#mdone');
  } else if (r.mech === 'twins') {
   for (let i = 0; i < q.x; i++) await tap('#wadd');
   await W(900); ok(await pg.$('#ch'), 'twins: matching the pools asks how many in all');
   ok(await pg.evaluate(() => getComputedStyle(document.getElementById('wb')).display === 'none' && document.getElementById('ch').getBoundingClientRect().width >= .8 * document.getElementById('mech').getBoundingClientRect().width), 'twins: add buttons hide and answer choices use the full width');
   const v = off ? (await pg.$$eval('#ch button', bs => bs.map(b => +b.dataset.v))).find(v => v !== q.a) : q.a;
   await tap(`#ch button[data-v="${v}"]`);
  } else if (r.mech === 'crab') {
   const vals = await pg.$$eval('.hpath.sand .stone', s => s.map(x => +x.dataset.v));
   ok(vals.length === 11 && vals.includes(q.x) && vals.includes(q.a), `crab: path ${vals[0]}-${vals[10]} shows start ${q.x} and answer ${q.a}`);
   const steps = off ? Math.max(0, q.y - 1) : q.y; for (let i = 0; i < steps; i++) await tap('#hgo');
   await tap('#mdone');
  } else if (!r.mech) { const v = off ? (await pg.$$eval('#ch button', bs => bs.map(b => +b.dataset.v))).find(v => v !== q.a) : q.a; await tap(`#ch button[data-v="${v}"]`); }
  else ok(false, 'unexpected task ' + r.mech);
  await W(300);
 }
 async function finishStage() {
  for (let i = 0; i < 12 && !(await ovOpen() && await pg.evaluate(() => /Stage cleared|Try again|stars?/i.test(document.getElementById('box').textContent) && !document.querySelector('#box #tl, #box #okb'))); i++) {
   const r = await run(); if (!r || r.lock) { await W(500); await clearPops(); continue; }
   await answer(0); await W(1000); await clearPops();
  }
 }
 return {c, pg, W, tap, run, kid, ovOpen, clearPops, openStage, answer, finishStage, toMap, toMenu};
}

(async () => {
 const b = await chromium.launch(), errs = [];
 const S = await session(b, {...devices['iPad (gen 7)']}, errs), {pg, W, tap, run, kid} = S;
 const k0 = await kid();
 ok(k0.coins === 250 && k0.level === 11 && k0.eq.pet === 'cat' && k0.adv['1-0'] === 1 && k0.lessons[6] === 2, 'old save loads with everything kept');

 // Map shows the new game badges on Sunny Beach.
 await S.clearPops(); await tap('[data-mv="adv"]'); await W(300);
 const badges = await pg.$$eval('.node[data-w="1"]', ns => ns.map(n => n.textContent));
 ok(/\u{1F41A}/u.test(badges.join('')) || await pg.evaluate(() => /Shell Tray|Twin Pools|Crab Walk/.test(document.getElementById('advgo')?.textContent || '')), 'map or Continue button names the new games');

 // Every Sunny Beach stage uses its hands-on game, and a clean stage gives 3 stars.
 for (const s of [0, 1, 2, 3, 4]) {
  await S.openStage(s);
  const r = await run(); ok(r && r.mech === EXPECT[s], `stage ${s + 1} uses ${EXPECT[s]} (got ${r && r.mech})`);
  const cue = await pg.$('.mech .cue'); if (s < 3) ok(!!cue, `stage ${s + 1}: tap hint shows the first time`);
  const big = await pg.$$eval('.mech .big', bs => bs.map(x => x.getBoundingClientRect()).filter(r => r.width).every(r => r.height >= 44 && r.width >= 44));
  ok(big, `stage ${s + 1}: buttons at least 44px`);
  await S.finishStage();
  const k = await kid(); ok(k.adv['1-' + s] === 3, `stage ${s + 1} cleared with 3 stars (${k.adv['1-' + s]})`);
 }
 // Boss: Cheeky Monkey's questions come from Sunny Beach skills, so they use the new games too.
 await pg.evaluate(() => { const p = MBDebug.state.ps[0]; if (!p.adv['1-5']) p.adv['1-5'] = 2; }); await S.toMap();
 await tap('.node[data-w="1"][data-s="b"]'); await W(400);
 await tap('#m2'); await W(450);
 { const kinds = new Set();
  for (let i = 0; i < 14 && !(await S.ovOpen()); i++) { const r = await run(); if (!r) break; if (r.lock) { await W(500); continue; } kinds.add(r.mech || 'tap'); await S.answer(0); await W(1000); }
  const won = await pg.evaluate(() => /beat/i.test(document.getElementById('box').textContent));
  ok(won && ['tray', 'twins', 'crab'].filter(k => kinds.has(k)).length >= 2, 'boss beaten with the new games: ' + [...kinds] + ' won=' + won);
  ok((await kid()).adv['1-b'] >= 1, 'boss win saved'); await S.clearPops(); }
 const k1 = await kid();
 ok(k1.coins > 250 && k1.eq.pet === 'cat' && k1.adv['0-b'] === 3, 'coins grew, pet and old stars kept');
 ok(k1.log.slice(-30).every(x => !x.h), 'solo answers are not marked helped');

 // Wrong first: the helper turns on, the fix is logged as helped, and is still rewarded.
 for (const s of [0, 1, 2]) {
  await S.openStage(s);
  const before = (await kid()).log.length;
  await S.answer(1); await W(400);
  const r = await run(); ok(r.assist, `stage ${s + 1}: helper on after a miss`);
  if (r.mech === 'tray') { ok(await pg.$('.shtrays.assist'), 'tray helper: shows the sum and outlines the slots to fill'); ok(/\+/.test(await pg.textContent('#tcnt')), 'tray helper shows the number sentence: ' + await pg.textContent('#tcnt')); }
  if (r.mech === 'twins') ok(await pg.$$eval('.sf i', a => a.length) === r.q.x * 2, 'twins helper numbers every starfish');
  if (r.mech === 'crab') ok(/of/.test(await pg.textContent('#hopn')), 'crab helper counts steps: ' + await pg.textContent('#hopn'));
  // Fix it (a retry), then the next task is answered with the helper still showing: that one is logged as helped.
  if (r.mech === 'tray') { await tap('#tadd'); await tap('#mdone'); }
  else if (r.mech === 'twins') await tap(`#ch button[data-v="${r.q.a}"]`);
  else { await tap('#hgo'); await tap('#mdone'); }
  await W(1200); await S.clearPops();
  const r2 = await run(); ok(r2.assist && r2.n === 1, `stage ${s + 1}: helper still on for the next task`);
  await S.answer(0); await W(150);
  const fb = await pg.textContent('#fb'); ok(/coins/.test(fb) && /own/.test(fb), 'helped answer still earns coins and a cheer: ' + fb);
  await W(1000);
  const lg = (await kid()).log.slice(before); ok(lg.length === 2 && !lg[0].h && lg[1].h === 1 && lg[1].ok, 'miss-then-fix is a retry; next answer logged as helped: ' + JSON.stringify(lg.map(x => [x.ok, x.h || 0])));
 }

 // Twin Pools: too many starfish does not move on; taking one out does.
 await S.openStage(1);
 { const q = (await run()).q;
  for (let i = 0; i <= q.x; i++) await tap('#wadd'); await W(900);
  ok(!(await pg.$('#ch')) && /Too many/.test(await pg.textContent('#wcnt')), 'twins: too many starfish says so and waits');
  await tap('#wundo'); await W(900); ok(await pg.$('#ch'), 'twins: taking one out makes them match');
 }
 // Shell Tray: you cannot add past the end of the tray, and tapping a new shell takes it out.
 await S.openStage(0);
 { const q = (await run()).q;
  for (let i = 0; i < 12; i++) await tap('#tadd');
  ok(await pg.$$eval('.tslot.new', a => a.length) === 10 - q.x, 'tray: stops at the end of the ten frame');
  await tap('.tslot.new'); ok(await pg.$$eval('.tslot.new', a => a.length) === 9 - q.x, 'tray: tapping an added shell takes it out');
 }

 // Lessons use the games in their "your turn" part (doubles lesson -> Twin Pools).
 await S.toMenu();
 await tap('[data-mv="lessons"]'); await W(300); await tap('.lcard[data-l="7"]'); await W(400);
 for (let i = 0; i < 15 && !(await pg.$('#trynow')); i++) { const nx = await pg.$('#lnext:not([hidden])'); if (!nx) break; await nx.click({force: true}); await W(250); }
 if (await pg.$('#trynow')) { await tap('#trynow'); await W(400); const lr = await run(); ok(lr && lr.mode === 'lesson' && lr.mech === 'twins', 'doubles lesson "Let me try" uses Twin Pools: ' + (lr && lr.mech)); }
 else ok(false, 'could not reach "Let me try" in the doubles lesson');

 // Phone size: everything fits, nothing sideways-scrolls.
 const P = await session(b, {viewport: {width: 375, height: 667}, hasTouch: true, isMobile: true}, errs);
 for (const s of [0, 1, 2, 4]) {
  await P.openStage(s);
  const fit = await P.pg.evaluate(() => ({w: document.documentElement.scrollWidth, v: innerWidth, m: document.getElementById('mech').getBoundingClientRect().right}));
  ok(fit.w <= fit.v + 1 && fit.m <= fit.v + 1, `phone stage ${s + 1}: fits on screen ${JSON.stringify(fit)}`);
  await P.finishStage(); ok((await P.kid()).adv['1-' + s] >= 1, `phone stage ${s + 1} playable to the end`);
 }

 const disk = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).ps[0], KEY);
 ok(disk.adv['1-4'] === 3 && disk.coins >= k1.coins && disk.eq.pet === 'cat', 'progress written to the iPad');
 ok(!errs.length, 'no page errors: ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} beach problems` : 'All Sunny Beach checks passed.'); process.exit(fails ? 1 : 0);
})();
