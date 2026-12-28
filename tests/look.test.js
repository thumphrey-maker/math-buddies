// Map, big Continue button, victory dance and tap hints, on an iPad.  node tests/look.test.js
// Needs Playwright with Chromium. Starts from a save made before these features existed.
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
// Older save: no "cheer" field. Apple Meadow stages 1 and 2 done, so stage 3 is next.
const KID = {id: 'p1', name: 'Leo', g: 'boy', skin: 2, hair: 1, hc: 1, eye: 0, coins: 90, level: 3, rec: [], fast: 0, retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: null, face: null, neck: null, back: null, hand: null, pet: 'dog', bg: 'meadow', house: 'cabin'},
 deco: [], owned: ['top:t-star', 'shoes:s-red', 'pet:dog'], total: 40, right: 35, streak: 0, best: 6,
 log: [], lessons: {}, trial: {}, adv: {'0-0': 3, '0-1': 2}, mast: {}, known: {}, sst: {}, alerts: [], placed: now, snooze: 0, weak: {}, taught: {},
 ups: 1, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false};
const SAVE = {lv: 2, appv: 10, cur: 'p1', mute: true, bkNag: now, ps: [KID]};
(async () => {
 const b = await chromium.launch(), errs = [];
 const c = await b.newContext({...devices['iPad (gen 7)']}), pg = await c.newPage();
 pg.on('pageerror', e => errs.push(e.message));
 await pg.addInitScript(([k, v]) => { if (!localStorage.getItem(k)) localStorage.setItem(k, v); }, [KEY, JSON.stringify(SAVE)]);
 await pg.goto(URL); await pg.waitForTimeout(600);
 const W = ms => pg.waitForTimeout(ms), tap = sel => pg.click(sel, {force: true});
 const kid = () => pg.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps[0])));

 // Old save gets the default victory dance and keeps everything else.
 let k = await kid();
 ok(k.cheer === 'mix', 'old save gets cheer = mix: ' + k.cheer);
 ok(k.coins === 90 && k.level === 3 && k.eq.pet === 'dog' && k.adv['0-1'] === 2, 'old progress kept');

 // Map: one clearly marked next stage, and the big button starts it.
 await tap('[data-mv="adv"]'); await W(400);
 const map = await pg.evaluate(() => ({nxt: [...document.querySelectorAll('.node.nxt')].map(n => n.dataset.w + '-' + n.dataset.s), hero: document.getElementById('advgo')?.textContent || '',
  big: (() => { const r = document.getElementById('advgo')?.getBoundingClientRect(); return r ? [r.width, r.height] : [0, 0]; })(),
  nodes: [...document.querySelectorAll('.node')].map(n => n.getBoundingClientRect()).filter(r => r.width).map(r => Math.min(r.width, r.height))}));
 ok(map.nxt.length === 1 && map.nxt[0] === '0-2', 'exactly one next stage, stage 3: ' + map.nxt);
 ok(/Continue/.test(map.hero) && /stage 3/.test(map.hero), 'Continue button names the next stage: ' + map.hero);
 ok(map.big[0] >= 300 && map.big[1] >= 64, 'Continue button is big: ' + map.big);
 ok(map.nodes.length > 6 && Math.min(...map.nodes) >= 44, 'map stages are at least 44px: ' + Math.min(...map.nodes));
 for (const vp of [{width: 1180, height: 820}, {width: 820, height: 1180}, {width: 390, height: 844}]) { await pg.setViewportSize(vp); await W(150);
  ok(await pg.evaluate(() => { const r = document.getElementById('advgo').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'Continue button is on screen without scrolling at ' + vp.width + 'x' + vp.height); }
 await pg.setViewportSize({width: 810, height: 1080});
 await tap('#advgo'); await W(500);
 const r = await pg.evaluate(() => { const r = MBDebug.run; return r && {mode: r.mode, mech: r.mech}; });
 ok(r && r.mode === 'adv', 'Continue starts an adventure stage: ' + JSON.stringify(r));

 // Tap hint: shows on a hands-on task and goes away on the first touch.
 const cue0 = await pg.$('.mech .cue');
 ok(!!cue0, 'tap hint shows on the hands-on task (' + (r && r.mech) + ')');
 if (cue0) { await pg.dispatchEvent('#mech', 'pointerdown'); await W(50); ok(!(await pg.$('.mech .cue')), 'tap hint goes away on the first touch'); }
 await pg.evaluate(() => document.getElementById('m1') && document.getElementById('m1').click()); await W(300);

 // Victory dance: choose one, it saves, and celebrations use it.
 await pg.evaluate(() => { const m = document.body.classList.contains('focus') && document.querySelector('[data-menu], #rdback'); if (m) m.click(); }); await tap('[data-tab="closet"]'); await W(300);
 const chips = await pg.$$eval('[data-cheer]', a => a.map(x => [x.dataset.cheer, x.getAttribute('aria-pressed'), x.getBoundingClientRect().height]));
 ok(chips.length === 5 && chips.find(x => x[0] === 'mix')[1] === 'true', 'five dance choices, Surprise me picked: ' + JSON.stringify(chips));
 ok(chips.every(x => x[2] >= 44), 'dance buttons are at least 44px tall');
 await tap('[data-cheer="twirl"]'); await W(1500);
 ok((await kid()).cheer === 'twirl', 'dance choice saved in memory'); ok(await pg.evaluate(k => JSON.parse(localStorage.getItem(k)).ps[0].cheer, KEY) === 'twirl', 'dance choice written to the iPad');
 ok(await pg.$eval('[data-cheer="twirl"]', x => x.getAttribute('aria-pressed')) === 'true', 'chosen dance shows as picked');
 for (let i = 0; i < 3; i++) { await W(1600); await pg.evaluate(() => MBDebug.celebrate(false)); await W(50); ok(await pg.evaluate(() => MBDebug.lastAct) === 'twirl', 'celebration uses the chosen dance'); }
 // Open the app again with exactly what it wrote to storage.
 const written = await pg.evaluate(k => localStorage.getItem(k), KEY);
 const c2 = await b.newContext({...devices['iPad (gen 7)']}), pg2 = await c2.newPage(); pg2.on('pageerror', e => errs.push(e.message));
 await pg2.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem(k, v); } }, [KEY, written]);
 await pg2.goto(URL); await pg2.waitForTimeout(600);
 k = await pg2.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps[0]))); ok(k.cheer === 'twirl' && k.coins >= 90 && k.adv['0-0'] === 3, 'dance choice survives a reload, progress kept: ' + JSON.stringify([k.cheer, k.coins, k.adv]));
 await pg2.click('[data-tab="closet"]', {force: true}); await pg2.waitForTimeout(300); await pg2.click('[data-cheer="mix"]', {force: true}); await pg2.waitForTimeout(200);
 ok((await pg2.evaluate(() => MBDebug.state.ps[0].cheer)) === 'mix', 'can switch back to Surprise me');

 ok(!errs.length, 'no page errors: ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} look problems` : 'All map and look checks passed.'); process.exit(fails ? 1 : 0);
})();
