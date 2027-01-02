// Read along switch: Off stays quiet until the child taps the speaker; Early reading keeps the old behaviour; old saves keep their setting.
// node tests/readalong.test.js   (needs Playwright with Chromium and the local server below)
const {chromium, devices} = require('playwright');
const path = require('path');
const URL = process.env.GAME_URL || 'http://127.0.0.1:3000/'; // needs a local server: python3 -m http.server 3000 --bind 127.0.0.1
let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else if (process.env.V) console.log('ok', m); };
const now = Date.now();
const kid = (id, name, rdLevel, extra) => Object.assign({id, name, g: 'girl', skin: 2, hair: 3, hc: 1, eye: 1, coins: 150, level: 4, placed: now, rec: [], retry: [],
 eq: {top: 't-star', bottom: 'b-jeans', dress: null, shoes: null, head: null, face: null, neck: null, back: null, hand: null, pet: null, bg: 'meadow', house: null},
 owned: [], deco: [], total: 10, right: 8, best: 3, log: [], lessons: {}, auto: false,
 rd: {level: rdLevel, placed: now, start: {d: now, lv: rdLevel}, log: [], rec: [], hist: [], titles: [], stories: 0, best: 0, proofs: 0, tags: {}, les: {}, v: 2}, discovered: {}}, extra);
// A v26 save: nobody has the new field yet.
const SAVE = {lv: 2, appv: 26, cur: 'a', mute: false, bkNag: now, ps: [kid('a', 'Mia', 1), kid('b', 'Sam', 12, {auto: true})]};

(async () => {
 const b = await chromium.launch(), errs = [];
 for (const [label, dev] of [['iPad', devices['iPad (gen 7)']], ['phone', {viewport: {width: 375, height: 740}, hasTouch: true, isMobile: true}]]) {
  const c = await b.newContext(dev), pg = await c.newPage(); pg.on('pageerror', e => errs.push(label + ': ' + e.message));
  await pg.addInitScript(v => {
   if (!localStorage.getItem('raSeeded')) { localStorage.setItem('raSeeded', 1); localStorage.setItem('mathBuddies.v2', v); }
   window.SAID = [];
   const fake = {speak: u => SAID.push(u.text), cancel() {}, getVoices: () => []};
   Object.defineProperty(window, 'speechSynthesis', {value: fake, configurable: true});
   window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  }, JSON.stringify(SAVE));
  const W = ms => pg.waitForTimeout(ms), tap = s => pg.click(s, {force: true});
  const kids = () => pg.evaluate(() => JSON.parse(JSON.stringify(MBDebug.state.ps)));
  const clear = async () => { for (let i = 0; i < 10 && await pg.evaluate(() => !document.getElementById('ov').hidden); i++) { await pg.evaluate(() => document.querySelector('#box button:last-child').click()); await W(250); } };
  const said = () => pg.evaluate(() => SAID.slice());
  const openGrownups = async () => {
   await pg.focus('#par'); await pg.keyboard.press('Enter'); await W(250);
   const [x, y] = (await pg.textContent('#box p')).match(/\d+/g).map(Number);
   await pg.fill('#gk', String(x * y)); await tap('#gok'); await W(300);
  };
  const readQuestion = async () => {
   await pg.evaluate(() => { for (const p of MBDebug.state.ps) p.rd.tags = Object.fromEntries(Object.keys(MBRead.TAGS).map(k => [k, 1])); });
   await pg.evaluate(() => { SAID.length = 0; }); await tap('[data-tab="read"]'); await W(300); await tap('#rdgo'); await W(700);
   return pg.evaluate(() => ({hear: !!MBDebug.read.q.hear, say: MBDebug.read.q.say, a: MBDebug.read.q.a, choices: MBDebug.read.q.choices.map(c => c.v)}));
  };

  await pg.goto(URL); await W(700); await clear();
  // 1. Old saves: Mia keeps "Early reading", Sam (who had the old checkbox on) keeps "Everything".
  await openGrownups();
  const pressed = await pg.$$eval('.readAlong', g => g.map(x => x.querySelector('[aria-pressed=true]').dataset.ra));
  ok(pressed[0] === 'early' && pressed[1] === 'all', `${label}: old saves keep their setting (${pressed})`);
  const h = await pg.$eval('.readAlong button', e => e.getBoundingClientRect().height);
  ok(h >= 44, `${label}: switch buttons are finger-sized (${h}px)`);
  // Early reading still reads an early question automatically.
  // 2. Turn Mia's read along off.
  await tap('.readAlong [data-ra="off"][data-id="a"]'); await W(200);
  let k = await kids();
  ok(k[0].quiet === true && k[0].auto === false && !k[1].quiet && k[1].auto === true, `${label}: Off saved for Mia only`);
  ok(await pg.$eval('[data-ra="off"][data-id="a"]', e => e.getAttribute('aria-pressed')) === 'true', `${label}: Off shows as selected`);
  ok(errs.length === 0, `${label}: no errors in grown-ups`);
  // 3. Reload: setting survives; an early reading question stays quiet unless it is a listening question.
  await W(1200); await pg.reload(); await W(700); await clear();
  k = await kids(); ok(k[0].quiet === true, `${label}: Off survives a reload`);
  let quietOk = true, heardOk = true;
  for (let i = 0; i < 6; i++) {
   const q = await readQuestion();
   const s = await said();
   if (q.hear) heardOk = heardOk && s.length === 1; else quietOk = quietOk && s.length === 0;
   // a wrong try does not read the tip out
   await pg.evaluate(() => { SAID.length = 0; });
   const wrong = q.choices.findIndex(v => v !== q.a); await tap(`#rch [data-ri="${wrong}"]`); await W(300);
   if (!q.hear) quietOk = quietOk && (await said()).length === 0;
   // the speaker button still reads on request
   await pg.evaluate(() => { SAID.length = 0; }); await tap('#rsay'); await W(150);
   ok((await said()).length === 1, `${label}: speaker button reads when tapped`);
   await tap('#rdback'); await W(300); await clear();
  }
  ok(quietOk, `${label}: Off reads nothing on its own`);
  ok(heardOk, `${label}: listening questions still play their word`);
  // 4. Adventure games start without reading the question out.
  await pg.evaluate(() => { SAID.length = 0; const m = document.querySelector('[data-menu]'); if (m) m.click(); }); await W(200);
  await tap('[data-tab="math"]'); await W(200); await tap('[data-mv="adv"]'); await W(300); await tap('.node[data-w="0"][data-s="0"]'); await W(900);
  ok((await said()).length === 0, `${label}: adventure question not read out (${await said()})`);
  await pg.evaluate(() => { const m = document.querySelector('.back, [data-menu]'); if (m) m.click(); }); await W(300); await clear();
  // 5. Back to Early reading: early questions read out again.
  await openGrownups(); await tap('.readAlong [data-ra="early"][data-id="a"]'); await W(200);
  await W(1200); await pg.reload(); await W(700); await clear();
  let early = 0;
  for (let i = 0; i < 3; i++) { await readQuestion(); early += (await said()).length ? 1 : 0; await tap('#rdback'); await W(300); await clear(); }
  ok(early === 3, `${label}: Early reading reads questions again (${early}/3)`);
  k = await kids(); ok(k[0].coins >= 150 && k[0].rd.level >= 0 && k[1].rd.level === 12, `${label}: progress kept`);
  await pg.screenshot({path: `/tmp/claude-0/s/853177765336/scratchpad/readalong-${label}.png`});
  await c.close();
 }
 ok(errs.length === 0, 'no page errors: ' + errs.join(' | '));
 await b.close();
 console.log(fails ? `${fails} FAILED` : 'readalong: all passed'); process.exit(fails ? 1 : 0);
})();
