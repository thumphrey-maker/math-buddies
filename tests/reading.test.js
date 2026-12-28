// Reading: placement check from a grade, practice rounds, hints, level up and down, grown-ups report, old saves.
// node tests/reading.test.js   (needs Playwright with Chromium)
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
// Two kids from a v18 save (no reading fields at all).
const kid = (id, name, level, coins, extra) => Object.assign({id, name, g: 'girl', skin: 2, hair: 3, hc: 1, eye: 1, coins, level, rec: [], fast: 0, retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: 'crown', face: null, neck: null, back: null, hand: null, pet: 'cat', bg: 'beach', house: 'cabin'},
 deco: [], owned: ['top:t-star', 'shoes:s-red', 'head:crown', 'pet:cat', 'bg:beach', 'house:cabin'], total: 120, right: 100, streak: 0, best: 7,
 log: [], lessons: {3: 2}, trial: {}, adv: {'0-0': 3, '0-1': 2}, ups: 2, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false, placed: now - 864e5, alerts: []}, extra);
const SAVE = {lv: 2, appv: 18, cur: 'p1', mute: true, bkNag: now, ps: [kid('p1', 'Ava', 12, 140), kid('p2', 'Leo', 3, 60)]};

(async () => {
 const b = await chromium.launch(), errs = [];
 for (const [label, dev] of [['iPad', devices['iPad (gen 7)']], ['phone', {viewport: {width: 375, height: 740}, hasTouch: true, isMobile: true}]]) {
  const c = await b.newContext(dev), pg = await c.newPage(); pg.on('pageerror', e => errs.push(label + ': ' + e.message));
  await pg.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem(k, v); } }, [KEY, JSON.stringify(SAVE)]);
  await pg.goto(URL); await pg.waitForTimeout(600);
  const W = ms => pg.waitForTimeout(ms), tap = s => pg.click(s, {force: true});
  const st = () => pg.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps)));
  const rd = () => pg.evaluate(() => { const r = MBDebug.read; return r && JSON.parse(JSON.stringify({mode: r.mode, level: r.level, q: r.q, n: r.n, attempt: r.attempt, done: r.done, lock: r.lock, results: r.results, wrong: r.wrong})); });
  const clearPops = async () => { for (let i = 0; i < 25 && await pg.evaluate(() => !document.getElementById('ov').hidden && !!document.querySelector('#box #tl, #box #okb, #box #ok, #box .tro button')); i++) { await pg.evaluate(() => (document.querySelector('#box #tl') || document.querySelector('#box #okb') || document.querySelector('#box #ok') || document.querySelector('#box button:last-child')).click()); await W(250); } };
  // answer: 'right', 'wrong', or a function of the question
  const answer = async how => {
   const r = await rd(); const vs = r.q.choices.map(c => c.v);
   const i = how === 'right' ? vs.indexOf(r.q.a) : vs.findIndex((v, k) => v !== r.q.a && !(r.wrong || []).includes(k));
   await tap(`#rch [data-ri="${i}"]`); await W(150);
  };
  const pop = id => pg.evaluate(id => !document.getElementById('ov').hidden && !!document.querySelector('#box #' + id), id);
  const waitQ = async n => { for (let i = 0; i < 40; i++) { const r = await rd(); if (r && r.q && !r.lock && r.n !== n) return r; await W(100); } return rd(); };

  // --- old save opens fine, nothing lost ---
  await clearPops();
  let ps = await st();
  ok(ps[0].level === 12 && ps[0].coins >= 140 && ps[0].eq.pet === 'cat' && ps[0].adv['0-0'] === 3 && ps[1].level === 3, `${label}: math progress kept`);
  ok(ps[0].rd && ps[0].rd.level === 0 && ps[0].rd.placed === 0 && Array.isArray(ps[0].rd.log), `${label}: reading fields added with defaults`);
  ok(await pg.$('[data-tab="read"]'), `${label}: Reading tab exists`);
  // tab bar fits
  const tb = await pg.evaluate(() => [...document.querySelectorAll('[data-tab]')].map(b => { const r = b.getBoundingClientRect(); return [r.left, r.right - innerWidth, r.height, b.scrollWidth <= b.clientWidth + 1]; }));
  ok(tb.every(t => t[0] >= 0 && t[1] <= 1 && t[2] >= 44 && t[3]), `${label}: 4 tabs fit ${JSON.stringify(tb)}`);

  // --- reading check for an 8-year-old (3rd grade): starts at level 12 ---
  await tap('[data-tab="read"]'); await W(400);
  ok(await pg.$('#rdplace'), `${label}: first visit offers the reading check`);
  await tap('#rdplace'); await W(300); await tap('[data-rg="3"]'); await W(500);
  let r = await rd(); ok(r && r.mode === 'place' && r.q.level === 11, `${label}: 3rd grade check starts at level 12 (got ${r && r.q.level})`);
  ok(await pg.$('#rpass'), `${label}: story shown for comprehension levels`);
  // pass 12, 13, 14; miss 15 twice -> placed at level 15 (index 14)
  let plan = ['right', 'right', 'right', 'right', 'right', 'right', 'wrong', 'wrong'], seenLv = [];
  for (const h of plan) { r = await waitQ(); seenLv.push(r.q.level); await answer(h); await W(1500); await clearPops(); }
  ps = await st();
  ok(ps[0].rd.level === 14 && ps[0].rd.placed > 0, `${label}: placed at reading level 15 (got ${ps[0].rd.level + 1}, saw ${seenLv})`);
  ok(ps[0].rd.start && ps[0].rd.start.lv === 14, `${label}: start point saved`);
  ok(ps[0].alerts.some(a => a.type === 'place' && /Reading check/.test(a.txt)), `${label}: grown-ups told the start level`);
  ok(ps[0].level === 12, `${label}: math level untouched by reading check`);
  // the end card
  const endTxt = await pg.evaluate(() => document.getElementById('box').innerText);
  ok(/reading level/i.test(endTxt) && /15/.test(endTxt), `${label}: end card shows the level`);
  await tap('#rpgo'); await W(500);

  // --- practice: a miss highlights the answer sentence, second try counts as helped ---
  r = await waitQ(); ok(r.mode === 'practice', `${label}: practice started`);
  if (r.q.passage) {
   await answer('wrong'); await W(200);
   const hl = await pg.$$eval('#rpass .ps.hl', e => e.length); ok(hl === 1, `${label}: hint highlights one sentence`);
   await answer('right'); await W(1600);
   ps = await st(); const last = ps[0].rd.log[ps[0].rd.log.length - 1]; ok(last.h === 1 && !last.ok, `${label}: second-try answer logged as with a hint`);
  }
  // miss twice -> Next button shows the right answer
  r = await waitQ(r.n); await answer('wrong'); await W(150); await answer('wrong'); await W(300);
  ok(await pg.$('#rdnext') && await pg.$('#rch button.right'), `${label}: two misses show the answer and a Next button`);
  await tap('#rdnext'); await W(400);
  // fit: passage and choices inside the screen, buttons big enough
  const fit = await pg.evaluate(() => { const els = [...document.querySelectorAll('#rpass, #rch button, #rsay')]; return els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.height)]; }); });
  ok(fit.length && fit.every(f => f[0] >= 0 && f[1] <= (dev.viewport ? dev.viewport.width : 810) + 1), `${label}: reading screen fits ${JSON.stringify(fit)}`);
  ok(fit.filter((_, i) => i > 0).every(f => f[2] >= 44), `${label}: buttons at least 44px tall`);
  await pg.screenshot({path: `/tmp/claude-0/s/853177765336/scratchpad/read-${label}-story.png`});

  // --- level up: 8 right first try in a row ---
  const before = (await st())[0].rd.level, coins0 = (await st())[0].coins;
  for (let i = 0; i < 14 && (await st())[0].rd.level === before; i++) { r = await waitQ(r.n); await answer('right'); await W(1500); if (await pop('ragain')) { await tap('#box #ragain'); await W(400); } }
  ps = await st(); ok(ps[0].rd.level === before + 1, `${label}: moved up a reading level (${before + 1} -> ${ps[0].rd.level + 1})`);
  ok(await pop('rup'), `${label}: move-up card shown`);
  ok(ps[0].coins > coins0, `${label}: coins earned`);
  ok(ps[0].alerts.some(a => a.type === 'up' && /Reading/.test(a.txt)), `${label}: grown-ups told about the move up`);
  if (await pop('rup')) { await tap('#box #rup'); await W(400); }
  await tap('#rdback'); await W(300);
  ok(await pg.$('#rdgo'), `${label}: back to the reading menu`);

  // --- younger kid: K check, picture and sound questions ---
  await pg.evaluate(() => { MBDebug.state.cur = 'p2'; }); await tap('[data-tab="math"]'); await W(200); await tap('[data-tab="read"]'); await W(400);
  await tap('#rdplace'); await W(300); await tap('[data-rg="0"]'); await W(500);
  r = await rd(); ok(r.q.level === 0, `${label}: K check starts at letters`);
  // pass letters, first sounds, rhymes; miss sight words -> level 4
  plan = ['right', 'right', 'right', 'right', 'right', 'right', 'wrong', 'right', 'wrong'];
  const kinds = [];
  for (const h of plan) { r = await waitQ(); kinds.push(r.q.kind); if (r.q.kind === 'sound' || r.q.kind === 'rhyme') { const em = await pg.$$eval('#rch .re', e => e.length); ok(em === 3, `${label}: picture choices for ${r.q.kind}`); if (kinds.filter(k => k === r.q.kind).length === 1) await pg.screenshot({path: `/tmp/claude-0/s/853177765336/scratchpad/read-${label}-${r.q.kind}.png`}); } await answer(h); await W(1500); await clearPops(); }
  ps = await st(); ok(ps[1].rd.level === 3, `${label}: young reader placed at level 4 (got ${ps[1].rd.level + 1}; kinds ${kinds})`);
  if (await pg.$('#rpgo')) { await tap('#rpgo'); await W(500); }
  // --- step down: 8 misses at level 4 ---
  for (let i = 0; i < 24 && (await st())[1].rd.level === 3; i++) { r = await waitQ(r && r.n); if (r.q.review) { await answer('right'); await W(1500); continue; } await answer('wrong'); await W(150); await answer('wrong'); await W(300); if (await pg.$('#rdnext')) { await tap('#rdnext'); await W(400); } if (await pop('ragain')) { await tap('#box #ragain'); await W(400); } }
  ps = await st(); if (ps[1].rd.level !== 2) console.log('DEBUG', JSON.stringify(ps[1].rd.rec), JSON.stringify(await rd()).slice(0, 300), ps[1].rd.log.length);
  ok(ps[1].rd.level === 2, `${label}: struggling reader stepped back one level (now ${ps[1].rd.level + 1})`);
  ok(ps[1].alerts.some(a => a.type === 'down' && /Reading/.test(a.txt)), `${label}: grown-ups told about the step back`);
  // --- grown-ups report shows reading for both kids, and the story library ---
  if (await pg.$('#rdback')) await tap('#rdback'); await W(200); await clearPops();
  await pg.focus('#par'); await pg.keyboard.press('Enter'); await W(300);
  const [gx, gy] = (await pg.evaluate(() => document.querySelector('#box p').innerText)).match(/\d+/g).map(Number);
  await pg.fill('#gk', String(gx * gy)); await tap('#gok'); await W(600);
  const rep = await pg.evaluate(() => document.getElementById('box').innerText);
  ok((rep.match(/Reading level \d+ of 16/g) || []).length === 2, `${label}: report shows both reading levels`);
  ok(/Started at level 15/.test(rep), `${label}: report shows the starting point`);
  ok(/Read every story/.test(rep) && /The Lighthouse Keeper|Lighthouse Keeper/.test(await pg.evaluate(() => document.getElementById('box').textContent)), `${label}: story library listed for review`);
  ok(await pg.$('[data-a="rplace"]') && await pg.$('[data-a="rdn"]') && await pg.$('[data-a="rup"]'), `${label}: grown-up reading buttons`);
  // grown-up reading level up for Leo
  await tap('[data-a="rup"][data-id="p2"]'); await W(400);
  ps = await st(); ok(ps[1].rd.level === 3 && ps[1].rd.hist.some(h => h.why === 'grown'), `${label}: grown-up moved reading level up (now ${ps[1].rd.level + 1})`);
  if (label === 'iPad') await pg.screenshot({path: '/tmp/claude-0/s/853177765336/scratchpad/read-report.png', fullPage: true});
  await c.close();
 }
 ok(!errs.length, 'no page errors ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} FAILED` : 'reading: all passed');
 process.exit(fails ? 1 : 0);
})();
