// Quick mode: a stage already won with 3 stars replays as quick answers; a miss brings the hands-on game back for the next one.
// node tests/quick.test.js   (needs Playwright with Chromium)
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
const adv = {};
for (const w of [0, 1, 2]) { for (let s = 0; s < 6; s++) adv[w + '-' + s] = 3; adv[w + '-b'] = 3; }
Object.assign(adv, {'1-2': 2, '3-0': 3, '3-1': 2, '3-2': 3, '3-3': 3, '3-4': 3, '3-5': 3, '3-b': 3});
const KID = {id: 'p1', name: 'Ava', g: 'girl', skin: 3, hair: 6, hc: 4, eye: 2, coins: 250, level: 23, rec: [], fast: 0, retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: 'crown', face: null, neck: 'medal', back: null, hand: null, pet: 'cat', bg: 'beach', house: 'cabin'},
 deco: [], owned: ['top:t-star', 'shoes:s-red', 'head:crown', 'pet:cat', 'bg:beach', 'house:cabin', 'neck:medal'], total: 200, right: 170, streak: 0, best: 9,
 log: [], lessons: {19: 2}, trial: {}, adv, ups: 3, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false};
const SAVE = {lv: 2, appv: 12, cur: 'p1', mute: true, bkNag: now, ps: [KID]}; // a save from the version before quick mode

async function session(b, opt, errs) {
 const c = await b.newContext(opt), pg = await c.newPage(); pg.on('pageerror', e => errs.push(e.message));
 await pg.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem(k, v); } }, [KEY, JSON.stringify(SAVE)]);
 await pg.goto(URL); await pg.waitForTimeout(500);
 const W = ms => pg.waitForTimeout(ms), tap = sel => pg.click(sel, {force: true});
 const run = () => pg.evaluate(() => { const r = MBDebug.run; return r && {mech: r.mech, assist: r.assist, q: r.q, lock: r.lock, n: r.results.length, quick: r.quick, can: r.canQuick, mode: r.mode, total: r.total}; });
 const kid = () => pg.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps[0])));
 const ovOpen = () => pg.evaluate(() => !document.getElementById('ov').hidden);
 const clearPops = async () => { for (let i = 0; i < 25 && await pg.evaluate(() => !document.getElementById('ov').hidden && !!document.querySelector('#box #tl, #box #okb, #box #ok, #box .tro button')); i++) { await pg.evaluate(() => (document.querySelector('#box #tl') || document.querySelector('#box #okb') || document.querySelector('#box #ok') || document.querySelector('#box button:last-child')).click()); await W(250); } };
 const toMap = async () => {
  await clearPops();
  if (await ovOpen() && await pg.$('#box #m1')) { await tap('#box #m1'); await W(300); }
  await clearPops();
  for (let k = 0; k < 4 && !(await pg.$('.node')); k++) {
   await pg.evaluate(() => { const m = document.body.classList.contains('focus') && document.querySelector('[data-menu], #rdback'); if (m) m.click(); }); await tap('[data-tab="closet"]'); await W(150); await clearPops(); await tap('[data-tab="math"]'); await W(250); await clearPops();
   if (!(await pg.$('.node'))) { const m = await pg.$('[data-menu]'); if (m) { await m.click({force: true}); await W(200); } await clearPops(); if (await pg.$('[data-mv="adv"]')) { await tap('[data-mv="adv"]'); await W(300); } }
  }
 };
 const open = async (w, s) => { await toMap(); await tap(`.node[data-w="${w}"][data-s="${s}"]`); await W(450); };
 // Quick answer: a choice button or the number pad. off: answer wrong first.
 const quickAnswer = async off => {
  const q = (await run()).q;
  if (await pg.$('#ch')) { const v = off ? (await pg.$$eval('#ch button', bs => bs.map(b => +b.dataset.v))).find(v => v !== q.a) : q.a; await tap(`#ch button[data-v="${v}"]`); }
  else { for (const d of String(off ? q.a + 1 : q.a)) await tap(`#pad [data-k="${d}"]`); await tap('#pad [data-k="go"]'); }
  await W(350);
 };
 // Any hands-on game: use the bot's moves (kept small: only what these stages use).
 const handsOn = async () => {
  const r = await run(), q = r.q;
  if (r.mech === 'ufo') { for (let i = 0; i < q.x; i++) await tap('#uadd'); }
  else if (r.mech === 'share') { for (let i = 0; i < q.a; i++) await tap('#sdeal'); }
  else if (r.mech === 'cargo' && q.t === 'sub') { for (let i = 0; i < Math.floor(q.y / 10); i++) await tap('.fort .rod:not(.melt)'); if (q.x % 10 < q.y % 10) { for (let i = 0; i < q.x % 10; i++) await tap('.fort .one:not(.melt)'); await tap('#fbreak'); for (let i = q.x % 10; i < q.y % 10; i++) await tap('.fort .one:not(.melt)'); } else for (let i = 0; i < q.y % 10; i++) await tap('.fort .one:not(.melt)'); }
  else if (r.mech === 'cargo') { for (let i = 0; i < Math.floor(q.y / 10); i++) await tap('#sled .rod'); for (let i = 0; i < q.y % 10; i++) await tap('#sled .one'); await W(900); if (await pg.$eval('#ftrade', b => !b.hidden)) await tap('#ftrade'); }
  await W(900); await tap(`#ch button[data-v="${q.a}"]`); await W(350);
 };
 const finish = async () => { for (let i = 0; i < 24; i++) { if (await ovOpen()) { if (await pg.$('#box #m1')) break; await clearPops(); continue; } const r = await run(); if (!r) break; if (r.lock) { await W(500); continue; } if (r.mech) await handsOn(); else await quickAnswer(0); await W(1000); } };
 return {pg, W, tap, run, kid, ovOpen, clearPops, toMap, open, quickAnswer, handsOn, finish, c};
}

(async () => {
 const b = await chromium.launch(), errs = [];
 const S = await session(b, {...devices['iPad (gen 7)']}, errs), {pg, W, tap, run, kid} = S;

 const k0 = await kid(); ok(k0.coins === 250 && k0.adv['3-0'] === 3 && k0.adv['3-1'] === 2 && k0.eq.pet === 'cat', 'old save loads with everything kept');

 // Not yet 3 stars: games, and no way to skip them.
 await S.open(3, 1);
 let r = await run(); ok(r.mech === 'ufo' && !r.quick && !(await pg.$('#qmode')), `2-star stage: hands-on game, no quick button (mech ${r.mech})`);

 // 3 stars: quick mode on, the game is skipped.
 await S.open(3, 0);
 r = await run(); ok(r.quick && !r.mech && await pg.$('#qmode.on'), `3-star stage starts in quick mode (mech ${r.mech})`);
 ok(/Quick/.test(await pg.textContent('#qmode')) && await pg.getAttribute('#qmode', 'aria-pressed') === 'true', 'quick button says Quick and is pressed');
 ok(!(await pg.$('.fort')), 'no blocks on screen in quick mode');
 { const c = (await kid()).coins; await S.quickAnswer(0); await W(150); const fb = await pg.textContent('#fb'); await W(850);
  ok((await kid()).coins === c + 1 && /\+1 coins?/.test(fb), `quick answer earns 1 coin (${c} -> ${(await kid()).coins}, "${fb}")`); }
 r = await run(); ok(r.quick && !r.mech, 'right answer: next one stays quick');

 // A miss brings the game back, with the helper, for the next question only.
 await S.quickAnswer(1); await W(300);
 r = await run(); ok(!r.lock && r.n === 1, 'miss: same question, second try');
 await S.quickAnswer(0); await W(1100);
 r = await run(); ok(r.mech === 'cargo' && r.assist && await pg.$('.fort.space'), `after a miss the next question is hands-on with the helper (mech ${r.mech}, assist ${r.assist})`);
 const before = (await kid()).log.length, cg = (await kid()).coins;
 await S.handsOn(); await W(1000);
 ok((await kid()).coins - cg >= 2, `answer done with the game earns full coins (+${(await kid()).coins - cg})`);
 const lg = (await kid()).log.slice(before); ok(lg.length === 1 && lg[0].ok && lg[0].h === 1, 'that answer is logged as helped, like everywhere else');
 r = await run(); ok(r.quick && !r.mech, 'after the game answer it goes back to quick');

 // Switching mid-question, both ways, keeps the same question.
 const q1 = (await run()).q;
 await tap('#qmode'); await W(300);
 r = await run(); ok(!r.quick && r.mech === 'cargo' && r.q.x === q1.x && r.q.y === q1.y && await pg.$('.fort.space'), 'tap Quick: the same question turns into the game');
 ok(/Games/.test(await pg.textContent('#qmode')) && !(await pg.$('#qmode.on')), 'button now says Games');
 await tap('#qmode'); await W(300);
 r = await run(); ok(r.quick && !r.mech && r.q.x === q1.x && !(await pg.$('.fort')), 'tap again: back to quick, same question');
 ok(r.n === 3 && !(await kid()).log.slice(before + 1).length, 'switching does not count as an answer');

 // No 5-in-a-row bonus in quick rounds (the streak still counts).
 await pg.evaluate(() => { MBDebug.state.ps[0].streak = 4; });
 { const c = (await kid()).coins; await S.quickAnswer(0); await W(1000); const k = await kid(); ok(k.coins === c + 1 && k.streak === 5, `5th in a row in quick mode: streak counts, no +5 bonus (+${k.coins - c}, streak ${k.streak})`); }
 // Finish the stage in quick mode: stars kept, a few coins, replay bonus 1, and the card says why.
 const c0 = (await kid()).coins;
 const rc0 = (await run()).n;
 await S.finish();
 const k1 = await kid(), card = await pg.textContent('#box');
 ok(k1.adv['3-0'] === 3 && k1.coins > c0, `quick replay keeps 3 stars and earns coins (${c0} -> ${k1.coins})`);
 ok(k1.coins - c0 <= (6 - rc0) * 1 + 1 + 3, `quick round stays cheap: +${k1.coins - c0} for the last ${6 - rc0} answers`);
 ok(/Quick round: 1 coin each/.test(card), 'end card explains quick coins');
 // Same stage with Games on: full coins, no quick note.
 await S.open(3, 2); await tap('#qmode'); await W(300);
 { const c = (await kid()).coins; await S.finish(); const k = await kid(), cd = await pg.textContent('#box');
  ok(k.coins - c >= 6 * 2 + 2 && !/Quick round/.test(cd), `Games-on replay earns full coins (+${k.coins - c})`); }

 // Turning games on for a replay lasts only for that play: the next replay starts quick again.
 await S.open(3, 2); await tap('#qmode'); await W(300); r = await run(); ok(!r.quick && r.mech === 'ufo', 'games turned on for this replay');
 await S.open(3, 2); r = await run(); ok(r.quick && !r.mech, 'next replay starts quick again');

 // Other worlds and the boss work the same way.
 for (const [w, s, nm] of [[0, 2, 'Apple Meadow'], [1, 0, 'Sunny Beach'], [2, 0, 'Snowy Peaks'], [3, 'b', 'Star Space boss']]) {
  await S.open(w, s); if (s === 'b') { await W(300); await pg.evaluate(() => { const b = document.querySelector('#box #m2'); if (b && /Battle/.test(b.textContent)) b.click(); }); await W(500); } r = await run();
  ok(r.quick && !r.mech && await pg.$('#qmode.on'), `${nm} with 3 stars starts quick (mech ${r.mech})`);
 }
 await S.open(1, 2); r = await run(); ok(!r.quick && !!r.mech && !(await pg.$('#qmode')), 'Sunny Beach stage with 2 stars keeps its game');

 // Lessons and drills always use the games.
 await S.toMap(); const m = await pg.$('[data-menu]'); if (m) { await m.click({force: true}); await W(250); }
 await tap('[data-mv="lessons"]'); await W(300); await tap('.lcard[data-l="19"]'); await W(400);
 for (let i = 0; i < 12 && await pg.isVisible('#lnext'); i++) { await tap('#lnext'); await W(150); }
 if (await pg.$('#trynow')) { await tap('#trynow'); await W(400); r = await run(); ok(r.mode === 'lesson' && r.mech === 'ufo' && !(await pg.$('#qmode')), 'lesson "Let me try" still uses the game, no quick button'); }
 else ok(false, 'could not reach "Let me try"');

 // Phone: the header fits with the extra button.
 const P = await session(b, {...devices['iPhone 12'], viewport: {width: 375, height: 740}}, errs);
 await P.open(3, 0);
 const fit = await P.pg.evaluate(() => { const row = document.getElementById('qmode').parentElement, bx = [...row.children].map(e => e.getBoundingClientRect()); return {w: document.documentElement.scrollWidth, v: innerWidth, right: Math.max(...bx.map(x => x.right)), rowR: row.getBoundingClientRect().right, h: Math.max(...bx.map(x => x.height))}; });
 ok(fit.w <= fit.v && fit.right <= fit.rowR + 1 && fit.h >= 44, 'phone: header with Quick button fits, buttons 44px+ ' + JSON.stringify(fit));
 await P.pg.screenshot({path: path.join(require('os').tmpdir(), 'quick-phone.png')});

 // Saved to disk.
 const disk = await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).ps[0], KEY);
 ok(disk.adv['3-0'] === 3 && disk.coins === (await kid()).coins && disk.eq.pet === 'cat', 'progress saved');
 ok(!errs.length, 'no page errors ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} quick-mode problems` : 'All quick-mode checks passed.');
 process.exit(fails ? 1 : 0);
})();
