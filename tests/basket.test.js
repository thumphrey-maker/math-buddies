// Apple Basket: looks like a basket (handle, rim, weave) and fits on an iPad and a phone.  node tests/basket.test.js
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const KEY = 'mathBuddies.v2';
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const KID = {id: 'p1', name: 'Ava', g: 'girl', skin: 3, hair: 6, hc: 4, eye: 2, coins: 30, level: 1, rec: [], fast: 0, retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: 's-red', head: 'crown', face: null, neck: 'medal', back: null, hand: null, pet: 'cat', bg: 'beach', house: 'cabin'},
 deco: [], owned: ['top:t-star', 'shoes:s-red', 'head:crown', 'pet:cat', 'bg:beach', 'house:cabin', 'neck:medal'], total: 200, right: 170, streak: 0, best: 9,
 log: [], lessons: {19: 2}, trial: {}, adv: {}, ups: 3, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false};
const SAVE = {lv: 2, appv: 14, cur: 'p1', mute: true, bkNag: Date.now(), ps: [KID]};

(async () => {
 const b = await chromium.launch(), errs = [];
 for (const [nm, opt] of [['iPad', {...devices['iPad (gen 7)']}], ['phone', {...devices['iPhone 12'], viewport: {width: 375, height: 740}}], ['small phone', {...devices['iPhone SE'], viewport: {width: 320, height: 640}}]]) {
  const c = await b.newContext(opt), pg = await c.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { sessionStorage.setItem('seeded', 1); localStorage.setItem(k, v); } }, [KEY, JSON.stringify(SAVE)]);
  await pg.goto(URL); await pg.waitForTimeout(500);
  const W = ms => pg.waitForTimeout(ms), tap = sel => pg.click(sel, {force: true});
  const run = () => pg.evaluate(() => { const r = MBDebug.run; return r && {mech: r.mech, q: r.q, lock: r.lock}; });
  for (let i = 0; i < 20 && await pg.evaluate(() => !document.getElementById('ov').hidden); i++) { await pg.evaluate(() => { const x = document.querySelector('#box #tl') || document.querySelector('#box button:last-child'); x && x.click(); }); await W(200); }
  await pg.evaluate(() => { const m = document.querySelector('[data-menu]'); if (m) m.click(); }); await W(200);
  await tap('[data-mv="adv"]'); await W(300); await tap('.node[data-w="0"][data-s="0"]'); await W(500);
  // Answer non-basket questions until the basket comes up.
  for (let i = 0; i < 6 && (await run()).mech !== 'basket'; i++) {
   const q = (await run()).q;
   if (await pg.$('.apples[data-tap]')) { for (const x of await pg.$$('.apples[data-tap] .apl:not(.x)')) await x.click({force: true}); await W(300); }
   if (await pg.$(`#ch button[data-v="${q.a}"]`)) await tap(`#ch button[data-v="${q.a}"]`);
   else if (await pg.$('#pad')) { for (const d of String(q.a)) await tap(`#pad [data-k="${d}"]`); await tap('#pad [data-k="go"]'); }
   await W(1300);
  }
  const r = await run(); ok(r.mech === 'basket', `${nm}: basket question comes up`);
  ok(/basket/.test(await pg.textContent('#qq')), `${nm}: question says basket`);
  // Looks like a basket: handle above, rim, woven body, round apple spots.
  const look = await pg.evaluate(() => { const bk = document.querySelector('.basket'), cs = getComputedStyle(bk), h = getComputedStyle(bk, '::before'), rim = getComputedStyle(bk, '::after'), sl = document.querySelector('.slot');
   return {handle: h.content !== 'none' && parseFloat(h.borderTopWidth) >= 8 && parseFloat(h.top) < 0, rim: rim.content !== 'none', weave: /repeating-linear-gradient/.test(cs.backgroundImage), round: getComputedStyle(sl).borderRadius === '50%', slots: document.querySelectorAll('.slot').length}; });
  ok(look.handle && look.rim && look.weave && look.round && look.slots === 10, `${nm}: basket has a handle, rim, weave and 10 round spots ${JSON.stringify(look)}`);
  // Fits: basket (with its rim) inside the card, nothing sideways-scrolls, slots big enough to tap, handle clear of the tree.
  const fit = await pg.evaluate(() => { const g = e => document.querySelector(e).getBoundingClientRect(), el = document.querySelector('.basket'), bk = g('.basket'), v = g('#view'), t = g('.tree'), s = g('.slot'), cs = getComputedStyle(el), hs = getComputedStyle(el, '::before'), rs = getComputedStyle(el, '::after');
   const rim = -parseFloat(rs.left), handleTop = bk.top + parseFloat(cs.borderTopWidth) + parseFloat(hs.top);
   return {sw: document.documentElement.scrollWidth, vw: innerWidth, l: Math.round(bk.left - rim - v.left), r: Math.round(v.right - bk.right - rim), slot: Math.round(s.width), gap: Math.round(handleTop - t.bottom)}; });
  ok(fit.sw <= fit.vw && fit.l >= 0 && fit.r >= 0, `${nm}: basket fits inside the card ${JSON.stringify(fit)}`);
  ok(fit.slot >= (nm === 'small phone' ? 40 : 44), `${nm}: apple spots are big enough to tap (${fit.slot}px)`);
  ok(fit.gap >= 0, `${nm}: handle does not cover the tree (${fit.gap}px clear)`);
  // The apples hang in a tree: leafy top, trunk behind, everything on screen and tappable.
  const tr = await pg.evaluate(() => { const el = document.querySelector('.tree'), g = e => e.getBoundingClientRect(), t = g(el), v = g(document.getElementById('view')), qq = g(document.getElementById('qq')), lv = getComputedStyle(el, '::after'), tk = getComputedStyle(el, '::before');
   const top = t.top + parseFloat(lv.top), left = t.left + parseFloat(lv.left), right = t.right - parseFloat(lv.right);
   const apples = [...el.querySelectorAll('.apl:not(.gone)')].map(g), inside = apples.every(a => a.left >= left && a.right <= right && a.top >= top && a.bottom <= t.bottom);
   const hit = [...el.querySelectorAll('.apl:not(.gone)')].every(e => { e.scrollIntoView({block: 'nearest'}); const a = g(e), x = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2); return x && x.closest('.apl'); }); // scroll to each apple first, like a kid would on a small phone
   return {leaves: lv.content !== 'none' && /radial-gradient/.test(lv.backgroundImage), trunk: tk.content !== 'none' && +tk.zIndex < +lv.zIndex, inCard: Math.round(left - v.left) >= 0 && Math.round(v.right - right) >= 0, belowQ: Math.round(top - qq.bottom), inside, hit, n: apples.length}; });
  ok(tr.leaves && tr.trunk, `${nm}: tree has leaves and a trunk behind them`);
  ok(tr.inCard && tr.belowQ >= 0, `${nm}: tree fits the card and stays below the question (${tr.belowQ}px)`);
  ok(tr.inside && tr.hit && tr.n > 0, `${nm}: all ${tr.n} apples sit in the leaves and can be tapped`);
  // Still plays: fill, take one out, put it back, Done.
  const n = r.q.a;
  for (let i = 0; i < n; i++) await tap('.tree .apl:not(.gone)');
  ok(await pg.$$eval('.basket .apl', a => a.length) === n, `${nm}: ${n} apples go in the basket`);
  await tap('.basket .apl'); ok(await pg.$$eval('.basket .apl', a => a.length) === n - 1, `${nm}: tapping one in the basket takes it out`);
  await tap('.tree .apl:not(.gone)'); await tap('#mdone'); await W(300);
  ok((await run()).lock || await pg.evaluate(() => /coin/.test(document.getElementById('fb').textContent)), `${nm}: Done with the right number is correct`);
  if (nm === 'phone') await pg.screenshot({path: path.join(require('os').tmpdir(), 'basket-phone.png')});
  await c.close();
 }
 ok(!errs.length, 'no page errors ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} basket problems` : 'All basket checks passed.');
 process.exit(fails ? 1 : 0);
})();
