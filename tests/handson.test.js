// Hands-on lessons and adventures, played on an iPad-sized screen.  node tests/handson.test.js
// Needs Playwright with Chromium. Loads an existing kid's save, plays the new tasks by tapping, and checks
// the save keeps everything (level, coins, pets, stars) and only gains.
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2', SHOTS = process.env.SHOTS || '';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
// A kid from the version before this one: level 12, coins, a pet, some Adventure stars already won.
const KID = {id: 'p1', name: 'Mia', g: 'girl', skin: 1, hair: 3, hc: 2, eye: 1, coins: 412, level: 12, rec: [], fast: 0, retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: 'crown', face: null, neck: null, back: null, hand: null, pet: 'cat', bg: 'beach', house: 'cabin'},
 deco: [], owned: ['top:t-star', 'shoes:s-red', 'head:crown', 'pet:cat', 'bg:beach', 'house:cabin', 'neck:medal'], total: 300, right: 250, streak: 0, best: 14,
 log: [], lessons: {3: 3}, trial: {4: 11}, adv: {'0-0': 3, '0-1': 2, '0-b': 3, '1-0': 1}, mast: {}, known: {}, sst: {}, alerts: [], placed: now, snooze: 0, weak: {}, taught: {},
 ups: 2, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false};
const SAVE = {lv: 2, appv: 10, cur: 'p1', mute: true, bkNag: now, ps: [KID]};
(async () => {
 const b = await chromium.launch(), errs = [];
 const c = await b.newContext({...devices['iPad (gen 7)']}), pg = await c.newPage();
 pg.on('pageerror', e => errs.push(e.message));
 await pg.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify(SAVE)]);
 await pg.goto(URL); await pg.waitForTimeout(600);
 const W = ms => pg.waitForTimeout(ms);
 const kid = () => pg.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps[0])));
 const run = () => pg.evaluate(() => { const r = MBDebug.run; return r && {mode: r.mode, mech: r.mech, assist: r.assist, q: r.q, phase: r.phase, n: r.results.length, lock: r.lock, hint: r.hint}; });
 const shot = async n => { if (SHOTS) await pg.screenshot({path: `${SHOTS}/${n}.png`}); };
 const tap = sel => pg.click(sel, {force: true});
 const ovOpen = () => pg.evaluate(() => !document.getElementById('ov').hidden);
 // Close trophy and other pop-ups that can appear between tasks (not the end-of-stage card we want to read).
 const clearPops = async () => { for (let i = 0; i < 6 && await pg.evaluate(() => !document.getElementById('ov').hidden && !!document.querySelector('#box #tl, #box #okb, #box .tro button, #box #ok')); i++) { await pg.evaluate(() => { const b = document.querySelector('#box #tl, #box #okb, #box #ok') || document.querySelector('#box button:last-child'); b.click(); }); await W(400); } };
 // Do one task the way a kid would: tap apples, hop, feed, build. wrong = answer wrong first, then fix it.
 async function play(wrong) {
  const r = await run(), q = r.q;
  if (r.mech === 'basket') {
   const n = wrong ? q.a + 1 : q.a; for (let i = 0; i < n; i++) await tap('.tree .apl:not(.gone)');
   await tap('#mdone'); await W(300);
   if (wrong) { ok(await pg.evaluate(() => document.querySelector('#bsk').classList.contains('assist')), 'basket: helper turns on after a miss'); await shot('basket-helper'); await tap('#bsk .apl'); await tap('#mdone'); }
  } else if (r.mech === 'hop') {
   for (let i = 0; i < q.y + (wrong ? 1 : 0); i++) { if (wrong && i === q.y && (q.t === 'sub' ? q.a === 0 : q.a === 10)) break; await tap('#hgo'); }
   const land = await pg.evaluate(() => +document.querySelector('.bun').style.left.replace('%', '')); ok(land > 0, 'hop: bunny moves');
   await tap('#mdone'); await W(300);
   if (wrong && !(await run()).lock) { ok(await pg.evaluate(() => /of/.test(document.getElementById('hopn').textContent)), 'hop: hop counter after a miss'); await tap('#hundo'); await tap('#mdone'); }
  } else if (r.mech === 'feed') {
   for (let i = 0; i < q.y; i++) await tap('.feed .apl:not(.gone)');
   await tap('.feed .apl:not(.gone)');
   // A delayed tap may count a leftover apple. It must never feed an extra bird.
   ok(await pg.locator('.feed .apl.gone').count() === q.y && await pg.locator('.bird.fed').count() === q.y, "feed: can't overfeed");
   await W(800); ok(await pg.isVisible('#ch'), 'feed: "how many are left" appears');
   if (wrong) { await tap(`#ch button:not([data-v="${q.a}"])`); await W(200); ok(await pg.evaluate(() => document.querySelectorAll('.feed .apl.counted').length > 0 || !document.querySelector('.feed .apl:not(.gone)')), 'feed: leftover apples numbered after a miss'); }
   await tap(`#ch button[data-v="${q.a}"]`);
  } else if (r.mech === 'build') {
   for (let i = 0; i < Math.floor(q.a / 10); i++) await tap('[data-b="t+"]');
   for (let i = 0; i < q.a % 10 + (wrong ? 1 : 0); i++) await tap('[data-b="o+"]');
   if (!r.assist) ok(await pg.evaluate(() => document.getElementById('bnum').textContent === ''), 'build: number hidden until a miss');
   await tap('#mdone'); await W(300);
   if (wrong) { ok(/\d/.test(await pg.textContent('#bnum')), 'build: number shown after a miss'); await tap('[data-b="o-"]'); await tap('#mdone'); }
  } else {
   if (await pg.$('.apples[data-tap]')) { const a = await pg.$$('.apples[data-tap] .apl:not(.x)'); for (const x of a) await x.click({force: true}); ok(await pg.$$eval('.apl.counted .n', e => e.map(x => x.textContent).join()) === a.map((_, i) => i + 1).join(), 'tap to count numbers each apple in order'); }
   await tap(`#ch button[data-v="${q.a}"]`);
  }
  await W(1150); await clearPops();
 }
 async function stage(w, s, label, wrongAt = -1) {
  await pg.evaluate(() => { document.querySelector('[data-tab="math"]').click(); }); await W(200);
  await pg.evaluate(() => { const m = document.querySelector('[data-menu]'); if (m) m.click(); }); await W(200);
  await tap('[data-mv="adv"]'); await W(300);
  await tap(`.node[data-w="${w}"][data-s="${s}"]`); await W(400); if (await pg.$("#qmode.on")) { await tap("#qmode"); await W(200); }
  if (s === 'b') { await tap('#m2'); await W(400); if (await pg.$("#qmode.on")) { await tap("#qmode"); await W(200); } }
  const kinds = new Set();
  for (let i = 0; i < 12 && !(await ovOpen()); i++) { const r = await run(); if (!r) break; kinds.add(r.mech || 'tap'); if (i === 0) await shot(label); await play(i === wrongAt); }
  await shot(label + '-end');
  const won = await pg.evaluate(() => /cleared|beat/i.test(document.getElementById('box').textContent));
  await pg.evaluate(() => { const b = document.getElementById('m1'); if (b) b.click(); }); await W(300);
  return {kinds: [...kinds], won};
 }
 const before = await kid();
 ok(before.coins === 412 && before.level === 12 && before.eq.pet === 'cat', 'old save loads');
 // The map shows which game each stage is.
 await tap('[data-mv="adv"]'); await W(300); await shot('map');
 ok(await pg.$$eval('.node .mk', e => e.length) >= 7, 'map shows the game on hands-on stages');
 const sz = await pg.$eval('.node[data-w="0"][data-s="0"]', e => e.getBoundingClientRect().width); ok(sz >= 56, 'map stages big enough to tap');
 let res = await stage(0, 0, 'basket', 1); ok(res.won && res.kinds.includes('basket') && res.kinds.includes('tap'), 'Apple Basket stage: ' + JSON.stringify(res));
 for (const [w, st, label, want] of [[0, 2, 'hop', 'hop'], [0, 3, 'feed', 'feed'], [0, 5, 'hopback', 'hop'], [1, 5, 'build', 'build'], [0, 'b', 'boss', 'hop']]) {
  res = await stage(w, st, label, 0); ok(res.won && res.kinds.includes(want), `${label} stage: ${JSON.stringify(res)}`);
 }
 // Counting lesson: tap every apple, pick how many, fill the basket, then "Let me try!" with the same tasks.
 await pg.evaluate(() => { const m = document.querySelector('[data-menu]'); if (m) m.click(); }); await W(200);
 await tap('[data-mv="lessons"]'); await W(300);
 await pg.evaluate(() => [...document.querySelectorAll('#view button')].find(b => /Counting to 5/.test(b.textContent)).click()); await W(400);
 const L = await pg.evaluate(() => MBDebug.run.les.steps.map(s => s.act));
 ok(L.map(a => a && a.k).join() === 'tapcount,howmany,fill', 'counting lesson is hands-on: ' + JSON.stringify(L));
 const nextShown = () => pg.evaluate(() => !!(document.getElementById('lnext') || document.getElementById('trynow')));
 ok(!(await nextShown()), 'lesson: Next hidden before counting');
 const ap = await pg.$$('#act .apl'); await ap[0].click({force: true}); await ap[0].click({force: true});
 ok(/already/.test(await pg.textContent('#acnt')), 'lesson: tapping an apple twice says it was counted');
 for (const a of ap.slice(1)) await a.click({force: true}); await W(600); await shot('lesson1');
 ok(await nextShown(), 'lesson: Next after every apple is counted');
 await tap('#lnext'); await W(300);
 await tap(`#hm button:not([data-v="${L[1].n}"])`); ok(await pg.$('.apl.glow'), 'lesson: wrong count points at the last apple');
 await tap(`#hm button[data-v="${L[1].n}"]`); await W(300); ok(await nextShown(), 'lesson: Next after picking how many');
 await tap('#lnext'); await W(300);
 for (let i = 0; i <= L[2].n; i++) await tap('.tree .apl:not(.gone)');
 ok(!(await nextShown()), 'lesson: basket does not finish by itself'); await tap('#mdone');
 ok(/too many/.test(await pg.textContent('#bcnt')), 'lesson: too many in the basket is caught'); await shot('lesson3');
 await tap('#bsk .apl'); await tap('#mdone'); await W(500); ok(await nextShown(), 'lesson: done when the basket has the right number');
 await tap('#trynow'); await W(400);
 const kinds = new Set(); for (let i = 0; i < 5 && !(await ovOpen()); i++) { const r = await run(); kinds.add(r.mech || 'tap'); await play(false); }
 ok(kinds.has('basket') && kinds.has('tap'), 'lesson try uses the hands-on tasks: ' + [...kinds]);
 ok(/Lesson complete/.test(await pg.textContent('#box')), 'lesson completes'); await shot('lesson-end');
 await pg.evaluate(() => { const b = document.getElementById('m1'); if (b) b.click(); }); await W(300);
 // Practice stays quick-answer, with tappable apples on counting questions.
 await pg.evaluate(() => { MBDebug.state.ps[0].level = 0; }); await pg.evaluate(() => { const m = document.querySelector('[data-menu]'); if (m) m.click(); }); await W(200);
 await tap('[data-mv="practice"]'); await W(400);
 const pr = await run(); ok(pr.mode === 'practice' && !pr.mech && await pg.$('.apples[data-tap]'), 'practice: no hands-on task, but apples tap to count');
 await pg.evaluate(() => { MBDebug.state.ps[0].level = 12; });
 const after = await kid();
 ok(after.adv['0-0'] === 3 && after.adv['0-1'] === 2 && after.adv['1-0'] === 1, 'stars kept');
 ok(['0-2', '0-3', '0-5', '1-5'].every(k => after.adv[k] >= 1) && after.adv['0-b'] === 3, 'adventure stars added: ' + JSON.stringify(after.adv));
 ok(after.lessons[0] >= 1 && after.lessons[3] === 3 && after.trial[4] === 11, 'lesson stars added, old ones kept');
 ok(after.coins > 412 && after.level === 12 && after.eq.pet === 'cat' && after.owned.includes('neck:medal'), 'coins grew, level, pet and items kept');
 // Helped answers: kept apart from independent mastery, still rewarded.
 {
  const c2 = await b.newContext({...devices['iPad (gen 7)']}), p2 = await c2.newPage(); p2.on('pageerror', e => errs.push(e.message));
  const old = Array.from({length: 12}, (_, i) => ({l: 2, s: 2, ok: true, t: 2, d: now - 1000 * i, m: 'p'})); // history from before this change: no helper marks
  const k2 = Object.assign(JSON.parse(JSON.stringify(KID)), {level: 0, coins: 50, adv: {'0-0': 3}, log: old, streak: 4, best: 4, tst: 4, tbest: 4});
  await p2.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify(Object.assign({}, SAVE, {ps: [k2]}))]);
  await p2.goto(URL); await p2.waitForTimeout(500);
  ok(await p2.evaluate(() => MBDebug.skillInfo(MBDebug.state.ps[0], 2).st) === 'star', 'old history without helper marks still counts (Strong)');
  // Stage 2 (Counting to 10): miss, helped, miss, helped, then 2 on their own. 4 of 6 right, but only 2 alone.
  await p2.click('[data-mv="adv"]', {force: true}); await p2.waitForTimeout(300); await p2.click('.node[data-w="0"][data-s="1"]', {force: true}); await p2.waitForTimeout(400);
  const r2 = () => p2.evaluate(() => { const r = MBDebug.run; return {mech: r.mech, assist: r.assist, q: r.q, lock: r.lock}; });
  const doTask = async wrongFirst => { const r = await r2(), q = r.q;
   const answer = async v => { if (r.mech === 'basket') { while (await p2.$('#bsk .apl')) await p2.click('#bsk .apl', {force: true}); for (let i = 0; i < v; i++) await p2.click('.tree .apl:not(.gone)', {force: true}); await p2.click('#mdone', {force: true}); } else { const btn = await p2.$(`#ch button[data-v="${v}"]:not(:disabled)`) || await p2.$(`#ch button:not(:disabled):not([data-v="${q.a}"])`); await btn.click({force: true}); } await p2.waitForTimeout(250); };
   if (wrongFirst) await answer(q.a > 1 ? q.a - 1 : 2);
   const fb0 = r.assist && !wrongFirst; await answer(q.a); const fbt = await p2.textContent('#fb'); await p2.waitForTimeout(1150);
   for (let i = 0; i < 4 && await p2.evaluate(() => !document.getElementById('ov').hidden && !!document.querySelector('#box #tl, #box #okb')); i++) { await p2.evaluate(() => (document.querySelector('#box #tl') || document.querySelector('#box #okb')).click()); await p2.waitForTimeout(300); }
   return {assist: r.assist, fbt, fb0};
  };
  const coins0 = (await p2.evaluate(() => MBDebug.state.ps[0].coins));
  const seq = [true, false, true, false, false, false], got = [];
  for (const w of seq) got.push(await doTask(w));
  ok(got[1].assist && got[3].assist && !got[4].assist && !got[5].assist, 'helper is on right after a miss and off after a solo answer: ' + got.map(g => g.assist));
  ok(/teamwork|did it|got it/i.test(got[1].fbt) && /own/.test(got[1].fbt) && /\+2 coins/.test(got[1].fbt), 'helped answer gets a cheer and coins: ' + got[1].fbt);
  await p2.waitForTimeout(300);
  const endTxt = await p2.textContent('#box'); ok(/Stage cleared/.test(endTxt), 'stage still cleared with helped answers');
  const k = await p2.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps[0])));
  const mine = k.log.slice(12);
  ok(mine.filter(x => x.h).length === 2 && mine.filter(x => x.ok && !x.h).length === 2, 'two answers marked helped, two solo: ' + JSON.stringify(mine.map(x => [x.ok, x.h || 0])));
  ok(k.adv['0-1'] === 2, 'stars: 2 for 4 of 6 right (helped answers count for stars)');
  ok(k.level === 0, 'level NOT moved up: only 2 answers done alone (was ' + k.level + ')');
  ok(k.coins > coins0, 'coins earned');
  const si = await p2.evaluate(() => MBDebug.skillInfo(MBDebug.state.ps[0], 1));
  ok(si.aided === 2 && si.n === 4 && si.acc === .5, 'skill status uses only the 4 solo-or-missed answers; 2 helped counted apart: ' + JSON.stringify({n: si.n, acc: si.acc, aided: si.aided}));
  ok(k.tst <= 2 || k.streak <= 2, 'streak only grows from solo answers');
  // Unassisted path: a clean stage still moves the level up as before.
  await p2.evaluate(() => document.getElementById('m1').click()); await p2.waitForTimeout(300);
  await p2.click('.node[data-w="0"][data-s="2"]', {force: true}); await p2.waitForTimeout(400);
  for (let i = 0; i < 6 && await p2.evaluate(() => document.getElementById('ov').hidden); i++) { const r = await r2(); const q = r.q;
   for (let j = 0; j < q.y; j++) await p2.click('#hgo', {force: true}); await p2.click('#mdone', {force: true}); await p2.waitForTimeout(1150);
   for (let z = 0; z < 4 && await p2.evaluate(() => !document.getElementById('ov').hidden && !!document.querySelector('#box #tl, #box #okb')); z++) { await p2.evaluate(() => (document.querySelector('#box #tl') || document.querySelector('#box #okb')).click()); await p2.waitForTimeout(300); } }
  const k3 = await p2.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps[0])));
  ok(k3.adv['0-2'] === 3 && k3.level === 2 && !k3.log.slice(-6).some(x => x.h), 'solo stage: 3 stars, level moves up, nothing marked helped (level ' + k3.level + ')');
  // Grown-ups table shows the helped count.
  ok(await p2.evaluate(() => { const s = MBDebug.skillInfo(MBDebug.state.ps[0], 1); return s.aided; }) === 2, 'helped count kept after more play');
  await c2.close();
 }
 const disk = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).ps[0], KEY); ok(disk.coins === after.coins && JSON.stringify(disk.adv) === JSON.stringify(after.adv), 'progress saved to the iPad');
 ok(!errs.length, 'no page errors: ' + errs.join(' | '));
 console.log('errors', errs); await b.close();
 console.log(fails ? `${fails} hands-on problems` : 'All hands-on checks passed.'); process.exit(fails ? 1 : 0);
})();
