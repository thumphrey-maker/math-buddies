// Reading saves from v19 (16 levels) move to the v20 ladder (4 phonics levels added after Magic e), and the new phonics lessons work.
// node tests/readmigrate.test.js   (needs Playwright with Chromium)
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
const kid = (id, name, rd) => ({id, name, g: 'boy', skin: 1, hair: 2, hc: 1, eye: 1, coins: 300, level: 9, rec: [], fast: 0, retry: [], eq: {top: 't-blue', bottom: 'b-jeans', dress: null, shoes: 's-white', head: null, face: null, neck: null, back: null, hand: null, pet: 'dog', bg: 'meadow', house: null}, deco: [], owned: [], total: 50, right: 40, streak: 0, best: 5, log: [], lessons: {}, trial: {}, adv: {'0-0': 3}, ups: 0, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false, placed: now - 864e5, alerts: [], rd});
// v19 shapes: no rd.v. Older kid at old level 14 (Reading between the lines), younger at old level 6 (Sh, ch, th).
const big = {level: 14, placed: now - 5 * 864e5, start: {d: now - 5 * 864e5, lv: 11}, log: [{l: 11, k: 'story', g: 'there', ok: true, t: 5, d: now, m: 'p'}, {l: 14, k: 'story', g: 'infer', ok: false, t: 7, d: now, m: 'p'}, {l: 4, k: 'word', ok: true, t: 3, d: now, m: 'l'}], rec: [2, 2], hist: [{d: now, lv: 11, why: 'check'}, {d: now, lv: 14, why: 'up'}], titles: [], stories: 4, best: 3, proofs: 2, tags: {there: 1}, les: {4: 3, 9: 1, 14: 2}};
const small = {level: 6, placed: now - 864e5, start: {d: now, lv: 6}, log: [{l: 6, k: 'word', ok: true, t: 4, d: now, m: 'p'}], rec: [], hist: [{d: now, lv: 6, why: 'check'}], titles: [], stories: 0, best: 1, proofs: 0, tags: {}, les: {5: 2}};
const SAVE = {lv: 2, appv: 19, cur: 'p2', mute: true, bkNag: now, ps: [kid('p1', 'Ava', big), kid('p2', 'Leo', small)]};
(async () => {
 const b = await chromium.launch(), errs = [];
 for (const [label, dev] of [['iPad', devices['iPad (gen 7)']], ['phone', {viewport: {width: 375, height: 740}, hasTouch: true, isMobile: true}]]) {
  const c = await b.newContext(dev), pg = await c.newPage(); pg.on('pageerror', e => errs.push(label + ': ' + e.message));
  await pg.addInitScript(v => { if (!sessionStorage.getItem('s')) { sessionStorage.setItem('s', 1); localStorage.setItem('mathBuddies.v2', v); } }, JSON.stringify(SAVE));
  await pg.goto(URL); await pg.waitForTimeout(700);
  const W = ms => pg.waitForTimeout(ms), tap = s => pg.click(s, {force: true});
  const st = () => pg.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps)));
  for (let i = 0; i < 15 && await pg.evaluate(() => !document.getElementById('ov').hidden); i++) { await pg.evaluate(() => document.querySelector('#box button:last-child').click()); await W(250); }
  let [A, L] = await st();
  ok(A.rd.level === 18 && A.rd.v === 2, `${label}: older kid moved from old 15 to new 19 (${A.rd.level + 1})`);
  ok(JSON.stringify(A.rd.les) === JSON.stringify({4: 3, 13: 1, 18: 2}), `${label}: lesson stars moved ${JSON.stringify(A.rd.les)}`);
  ok(A.rd.start.lv === 15 && A.rd.hist.map(h => h.lv).join() === '15,18' && A.rd.log.map(x => x.l).join() === '15,18,4', `${label}: start, history and log moved`);
  ok(A.rd.proofs === 2 && A.rd.stories === 4 && A.rd.tags.there === 1 && A.coins === 300 && A.level === 9 && A.eq.pet === 'dog', `${label}: everything else kept`);
  ok(L.rd.level === 6 && JSON.stringify(L.rd.les) === '{"5":2}' && L.rd.v === 2, `${label}: younger kid below the new levels unchanged`);
  const names = await pg.evaluate(() => [MBRead.L[18].n, MBRead.L[6].n, MBRead.L.length]);
  ok(names[0] === 'Reading between the lines' && names[1] === 'Sh, ch, th words' && names[2] === 20, `${label}: same skills after the move ${names}`);
  // reload: the move happens only once
  await pg.reload(); await W(700); [A] = await st(); ok(A.rd.level === 18 && A.rd.les[18] === 2, `${label}: no second move after reload`);
  // younger kid: lessons list shows 13 sound-and-word lessons with the new ones
  await tap('[data-tab="read"]'); await W(400); await tap('#rdlist'); await W(400);
  const cards = await pg.$$eval('.lessons', ls => ls.map(l => l.querySelectorAll('.lcard').length));
  ok(cards[0] === 13 && cards[1] === 7, `${label}: lesson sections 13 + 7 (${cards})`);
  const txt = await pg.$eval('#view', e => e.textContent);
  ok(/Blends/.test(txt) && /Vowel teams/.test(txt) && /Bossy r/.test(txt) && /Word endings/.test(txt), `${label}: new phonics lessons listed`);
  // walk each new lesson's 4 steps and check every example fits the screen
  for (const lv of [9, 10, 11, 12]) {
   await pg.evaluate(lv => { MBDebug.state.ps[1].rd.level = lv; }, lv); await tap('#rlback'); await W(200); await tap('#rdlist'); await W(300);
   await tap(`[data-rl="${lv}"]`); await W(400);
   for (let s = 0; s < 4; s++) {
    const fit = await pg.evaluate(() => [...document.querySelectorAll('.lshow *, .lstep p')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }));
    ok(fit, `${label}: lesson ${lv + 1} step ${s + 1} fits`);
    if (lv === 12 && s === 0 || lv === 10 && s === 1) await pg.screenshot({path: `/tmp/claude-0/s/853177765336/scratchpad/phon-${label}-${lv}-${s}.png`});
    await tap('#lnext'); await W(250);
   }
   const q = await pg.evaluate(() => MBDebug.read.q);
   ok(q && q.level === lv && q.choices.some(c => c.v === q.a), `${label}: lesson ${lv + 1} try-one question (${q && q.kind})`);
   const fitq = await pg.evaluate(() => [...document.querySelectorAll('#rch button, .rq')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && e.scrollWidth <= e.clientWidth + 2; }));
   ok(fitq, `${label}: lesson ${lv + 1} question fits`);
   if (lv === 12) await pg.screenshot({path: `/tmp/claude-0/s/853177765336/scratchpad/phon-${label}-endingq.png`});
   await tap('#rdback'); await W(300);
  }
  await c.close();
 }
 ok(!errs.length, 'no page errors ' + errs.join(' | '));
 await b.close(); console.log(fails ? `${fails} FAILED` : 'reading migration: all passed'); process.exit(fails ? 1 : 0);
})();
