// Star Space hands-on games (Rocket Cargo, UFO Rows, Share the Stars), played on an iPad and a phone.  node tests/space.test.js
// Needs Playwright with Chromium. Starts from a save made before these games existed and checks nothing is lost.
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
// Older save: three worlds done, Star Space stage 1 won with 1 star, a pet and some coins.
const KID = {id: 'p1', name: 'Ava', g: 'girl', skin: 3, hair: 6, hc: 4, eye: 2, coins: 250, level: 23, rec: [], fast: 0, retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: 'crown', face: null, neck: 'medal', back: null, hand: null, pet: 'cat', bg: 'beach', house: 'cabin'},
 deco: [], owned: ['top:t-star', 'shoes:s-red', 'head:crown', 'pet:cat', 'bg:beach', 'house:cabin', 'neck:medal'], total: 200, right: 170, streak: 0, best: 9,
 log: [], lessons: {19: 2}, trial: {}, adv: {'0-0': 3, '0-1': 3, '0-2': 3, '0-3': 3, '0-4': 3, '0-5': 3, '0-b': 3, '1-0': 3, '1-1': 3, '1-2': 2, '1-3': 3, '1-4': 3, '1-5': 3, '1-b': 3, '2-0': 3, '2-1': 3, '2-2': 3, '2-3': 3, '2-4': 3, '2-5': 2, '2-b': 3, '3-0': 1}, mast: {}, known: {}, sst: {}, alerts: [], placed: now, snooze: 0, weak: {}, taught: {},
 ups: 3, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false};
const SAVE = {lv: 2, appv: 10, cur: 'p1', mute: true, bkNag: now, ps: [KID]};
const EXPECT = {0: 'cargo', 1: 'ufo', 2: 'ufo', 3: 'ufo', 4: 'share', 5: 'mixed'};
const MIX = {mul: 'ufo', div: 'share', add: 'cargo', sub: 'cargo'};
const W2 = 3; // Star Space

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
 const openStage = async s => { await toMap(); await tap(`.node[data-w="${W2}"][data-s="${s}"]`); await W(450); if (await pg.$('#qmode.on')) { await tap('#qmode'); await W(200); } };
 // Answer the current task. off = how far off the first answer is (0 = right).
 async function answer(off) {
  const r = await run(), q = r.q;
  const choose = async () => { const v = off ? (await pg.$$eval('#ch button', bs => bs.map(b => +b.dataset.v))).find(v => v !== q.a) : q.a; await tap(`#ch button[data-v="${v}"]`); };
  if (r.mech === 'cargo') {
   const yt = Math.floor(q.y / 10), yo = q.y % 10;
   if (q.t === 'sub') {
    for (let i = 0; i < yt; i++) await tap('.fort .rod:not(.melt)');
    const need = q.x % 10 < yo;
    ok(await pg.$eval('#fbreak', b => b.hidden) === !need, `cargo: break-a-ten button ${need ? 'shows' : 'stays hidden'} (${q.x} - ${q.y})`);
    if (need) {
     for (let i = 0; i < q.x % 10; i++) await tap('.fort .one:not(.melt)');
     ok(/Not enough ones/.test(await pg.textContent('#fcnt')), 'cargo: out of ones says to break a ten: ' + await pg.textContent('#fcnt'));
     const before = await pg.$$eval('.fort .rod', a => a.length);
     await tap('#fbreak');
     ok(await pg.$$eval('.fort .rod', a => a.length) === before - 1 && await pg.$$eval('.fort .one:not(.melt)', a => a.length) === 10, 'cargo: breaking a ten gives 10 ones');
     for (let i = q.x % 10; i < yo; i++) await tap('.fort .one:not(.melt)');
    } else for (let i = 0; i < yo; i++) await tap('.fort .one:not(.melt)');
   } else {
    for (let i = 0; i < yt; i++) await tap('#sled .rod');
    for (let i = 0; i < yo; i++) await tap('#sled .one');
    await W(900); if (await pg.$eval('#ftrade', b => !b.hidden)) await tap('#ftrade');
   }
   await W(900); ok(await pg.$('#ch'), 'cargo: asks how many once the blocks are done');
   if (q.t === 'sub') { const flip = Math.abs(Math.floor(q.x / 10) - Math.floor(q.y / 10)) * 10 + Math.abs(q.x % 10 - q.y % 10); if (flip !== q.a) ok(await pg.$(`#ch button[data-v="${flip}"]`), `cargo: the "smaller from bigger" mistake (${flip}) is one of the choices`); }
   await choose();
  } else if (r.mech === 'ufo') {
   for (let i = 0; i < q.x; i++) await tap('#uadd');
   ok(await pg.$$eval('.ufo', a => a.length) === q.x && await pg.$$eval('.ufo:first-child .alien', a => a.length) === q.y, `ufo: ${q.x} UFOs with ${q.y} aliens each`);
   await W(900); ok(await pg.$('#ch') && await pg.evaluate(() => getComputedStyle(document.getElementById('ub')).display === 'none'), 'ufo: right number of UFOs asks how many in all, buttons hide');
   await choose();
  } else if (r.mech === 'share') {
   for (let i = 0; i < q.a; i++) await tap('#sdeal');
   const per = await pg.$$eval('.rkt', a => a.map(x => x.querySelectorAll('.rks .sst').length));
   ok(per.length === q.y && per.every(n => n === q.a), `share: ${q.y} rockets with ${q.a} each (${per})`);
   await W(900); ok(await pg.$('#ch'), 'share: empty pile asks how many each');
   await choose();
  } else if (!r.mech) await choose();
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
 ok(k0.coins === 250 && k0.level === 23 && k0.eq.pet === 'cat' && k0.adv['3-0'] === 1 && k0.adv['2-b'] === 3 && k0.lessons[19] === 2, 'old save loads with everything kept');

 // Map shows the new game badges on Star Space.
 await S.toMap();
 const badges = await pg.$$eval('.node[data-w="3"]', ns => ns.map(n => n.textContent).join(''));
 ok(/\u{1F4E6}/u.test(badges) && /\u{1F6F8}/u.test(badges) && /\u{1F680}/u.test(badges) && /\u{1F30C}/u.test(badges), 'map shows cargo, UFO, rocket and mix badges: ' + badges.replace(/\s+/g, ''));

 // Every Star Space stage uses its hands-on game, and a clean stage gives 3 stars.
 for (const s of [0, 1, 2, 3, 4, 5]) {
  await S.openStage(s);
  const r = await run(); ok(r && r.mech === (EXPECT[s] === 'mixed' ? MIX[r.q.t] : EXPECT[s]), `stage ${s + 1} uses ${EXPECT[s] === 'mixed' ? MIX[r.q.t] + ' for ' + r.q.t : EXPECT[s]} (got ${r && r.mech})`);
  if (s === 0 || s === 1 || s === 4) ok(!!(await pg.$('.mech .cue')), `stage ${s + 1}: tap hint shows the first time`);
  const big = await pg.$$eval('.mech .big', bs => bs.map(x => x.getBoundingClientRect()).filter(r => r.width).every(r => r.height >= 44 && r.width >= 44));
  ok(big, `stage ${s + 1}: buttons at least 44px`);
  await S.finishStage();
  const k = await kid(); ok(k.adv['3-' + s] === 3, `stage ${s + 1} cleared with 3 stars (${k.adv['3-' + s]})`);
 }
 // Boss: Star Dragon's questions come from Star Space skills, so they use the new games too.
 await S.toMap(); await tap('.node[data-w="3"][data-s="b"]'); await W(400); await tap('#m2'); await W(450);
 { const kinds = new Set();
  for (let i = 0; i < 20; i++) { if (await S.ovOpen()) { if (await pg.$('#box #m1')) break; await S.clearPops(); continue; } const r = await run(); if (!r) break; if (r.lock) { await W(500); continue; } kinds.add(r.mech || 'tap'); await S.answer(0); await W(1000); }
  const won = await pg.evaluate(() => /beat/i.test(document.getElementById('box').textContent));
  ok(won && ['cargo', 'ufo', 'share'].filter(k => kinds.has(k)).length >= 2, 'boss beaten with the new games: ' + [...kinds] + ' won=' + won);
  ok((await kid()).adv['3-b'] >= 1, 'boss win saved'); await S.clearPops(); }
 const k1 = await kid();
 ok(k1.coins > 250 && k1.eq.pet === 'cat' && k1.adv['2-b'] === 3 && k1.adv['2-5'] === 2 && k1.adv['1-2'] === 2, 'coins grew, pet and old stars kept');
 ok(k1.log.slice(-30).every(x => !x.h), 'solo answers are not marked helped');

 // Wrong first: the helper turns on, then the next task answered with it showing is logged as helped and still rewarded.
 for (const s of [0, 1, 4]) {
  await S.openStage(s);
  const before = (await kid()).log.length;
  await S.answer(1); await W(400);
  const r = await run(); ok(r.assist, `stage ${s + 1}: helper on after a miss`);
  if (r.mech === 'ufo') ok(await pg.$$eval('.ufo .ut', a => a.map(x => +x.textContent)).then(v => v.every((n, i) => n === (i + 1) * r.q.y)), 'ufo helper labels each row with the running total (skip counting)');
  if (r.mech === 'share') ok(await pg.$$eval('.rkt b', a => a.length) === r.q.y, 'share helper counts each rocket');
  if (r.mech === 'cargo') ok(/tens? and/.test(await pg.textContent('#fcnt')) && await pg.$$eval('.fort .lab', a => a.length) > 0, 'cargo helper counts tens and ones: ' + await pg.textContent('#fcnt'));
  await tap(`#ch button[data-v="${r.q.a}"]`); // fix it (a retry)
  await W(1200); await S.clearPops();
  const r2 = await run(); ok(r2.assist && r2.n === 1, `stage ${s + 1}: helper still on for the next task`);
  await S.answer(0); await W(150);
  const fb = await pg.textContent('#fb'); ok(/coins/.test(fb) && /own/.test(fb), 'helped answer still earns coins and a cheer: ' + fb);
  await W(1000);
  const lg = (await kid()).log.slice(before); ok(lg.length === 2 && !lg[0].h && lg[1].h === 1 && lg[1].ok, 'miss-then-fix is a retry; next answer logged as helped: ' + JSON.stringify(lg.map(x => [x.ok, x.h || 0])));
 }

 // UFO Rows: too many UFOs does not move on; sending one away does.
 await S.openStage(2);
 { const q = (await run()).q;
  for (let i = 0; i <= q.x; i++) await tap('#uadd'); await W(900);
  ok(!(await pg.$('#ch')) && /Too many/.test(await pg.textContent('#ucnt')), 'ufo: too many UFOs says so and waits');
  await tap('#uundo'); await W(900); ok(await pg.$('#ch'), 'ufo: sending one away makes it right'); }
 // Share the Stars: you cannot give out more than the pile.
 await S.openStage(4);
 { const q = (await run()).q;
  for (let i = 0; i < q.a; i++) await tap('#sdeal');
  await tap('#sundo'); await tap('#sdeal'); await tap('#sdeal');
  ok(await pg.$$eval('.rkt:first-child .rks .sst', a => a.length) === q.a, 'share: stops when the pile is empty'); }
 // Rocket Cargo: no break-a-ten when there are enough ones (taking away 0 ones never needs it).
 await S.openStage(0);
 { const q = (await run()).q; for (let i = 0; i < Math.floor(q.y / 10); i++) await tap('.fort .rod:not(.melt)');
  ok(await pg.$eval('#fbreak', b => b.hidden) === !(q.x % 10 < q.y % 10), 'cargo: break button only when the ones run short'); }

 // Lessons use the games in their "your turn" part (sharing lesson -> Share the Stars).
 await S.toMenu();
 await tap('[data-mv="lessons"]'); await W(300); await tap('.lcard[data-l="22"]'); await W(400);
 for (let i = 0; i < 15 && !(await pg.$('#trynow')); i++) { const nx = await pg.$('#lnext:not([hidden])'); if (!nx) break; await nx.click({force: true}); await W(250); }
 if (await pg.$('#trynow')) { await tap('#trynow'); await W(400); const lr = await run(); ok(lr && lr.mode === 'lesson' && lr.mech === 'share', 'sharing lesson "Let me try" uses Share the Stars: ' + (lr && lr.mech)); }
 else ok(false, 'could not reach "Let me try" in the sharing lesson');

 // Phone size: everything fits, nothing sideways-scrolls.
 const P = await session(b, {viewport: {width: 375, height: 667}, hasTouch: true, isMobile: true}, errs);
 for (const s of [0, 3, 4, 5]) {
  await P.openStage(s);
  const fit = await P.pg.evaluate(() => ({w: document.documentElement.scrollWidth, v: innerWidth, m: document.getElementById('mech').getBoundingClientRect().right}));
  ok(fit.w <= fit.v + 1 && fit.m <= fit.v + 1, `phone stage ${s + 1}: fits on screen ${JSON.stringify(fit)}`);
  await P.finishStage(); ok((await P.kid()).adv['3-' + s] >= 1, `phone stage ${s + 1} playable to the end`);
 }

 const disk = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).ps[0], KEY);
 ok(disk.adv['3-5'] === 3 && disk.coins >= k1.coins && disk.eq.pet === 'cat', 'progress written to the iPad');
 ok(!errs.length, 'no page errors: ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} space problems` : 'All Star Space checks passed.'); process.exit(fails ? 1 : 0);
})();
