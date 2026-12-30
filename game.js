/* Math Buddies: game logic. Needs math.js (MBMath) and art.js (MBArt). */
(function () {
'use strict';
const M = window.MBMath, A = window.MBArt;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const RM = matchMedia('(prefers-reduced-motion: reduce)');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const COIN = '<svg viewBox="0 0 24 24" class="coin"><circle cx="12" cy="12" r="10" fill="#ffc83d" stroke="#d99a00" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#d99a00" stroke-width="2"/></svg>';
const SPK = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9Z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
const MUTE = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9Z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="5" y="10" width="14" height="11" rx="2" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.5" fill="none"/></svg>';
const starsHTML = (n, of = 3) => `<span class="stars" aria-label="${n} of ${of} stars">${Array.from({length: of}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

/* ---------------- saved data ---------------- */
const KEY = 'mathBuddies.v2';
const FREE = A.I.filter(i => !i.p && !i.earn).map(i => i.key);
function newP(name, g, skin = 0, hair = 0, hc = 0, eye = 0) {
 const girl = g === 'girl';
 return {id: 'p' + Date.now() + R(100, 999), name, g, skin, hair, hc, eye, coins: 10, level: 0, rec: [], fast: 0, retry: [],
  eq: {top: girl ? 't-pink' : 't-blue', bottom: 'b-jeans', dress: girl ? 'd-sun' : null, shoes: 's-white', head: null, face: null, neck: null, back: null, hand: null, pet: null, bg: 'meadow', house: null},
  deco: [], cheer: 'mix', owned: FREE.slice(), total: 0, right: 0, streak: 0, best: 0, log: [], lessons: {}, trial: {}, adv: {}, mast: {}, known: {}, sst: {}, alerts: [], placed: 0, weak: {}, snooze: 0, taught: {}, ups: 0, tro: {}, troQ: [], cnt: {p: 0, l: 0, t: 0, a: 0}, fresh: [], tst: 0, tbest: 0, reps: {}, day: {d: '', n: 0, open: false}, auto: false,
  discovered: {},
  rd: {level: 0, placed: 0, start: null, log: [], rec: [], hist: [], titles: [], stories: 0, best: 0, proofs: 0, tags: {}, les: {}, v: 2}};
}
function fix(p) { const d = newP(p.name || 'Buddy', p.g || 'boy'); for (const k in d) if (p[k] === undefined) p[k] = d[k]; p.eq = Object.assign({}, d.eq, p.eq); FREE.forEach(k => p.owned.includes(k) || p.owned.push(k)); if (p.level >= M.L.length) p.level = M.L.length - 1;
 const rdv = p.rd && typeof p.rd === 'object' ? (p.rd.v || 1) : 2;
 p.rd = Object.assign({}, d.rd, p.rd && typeof p.rd === 'object' ? p.rd : {});
 if (rdv < 2) { // v20 added 4 phonics levels after Magic e (level 9 on): move saved reading levels to their new numbers
  const sh = l => typeof l === 'number' && l >= 9 ? l + 4 : l, rd = p.rd, les = {};
  rd.level = sh(+rd.level | 0); if (rd.start) rd.start.lv = sh(rd.start.lv);
  (rd.hist || []).forEach(h => { h.lv = sh(h.lv); }); (rd.log || []).forEach(x => { x.l = sh(x.l); });
  for (const k in rd.les || {}) les[sh(+k)] = rd.les[k]; rd.les = les; rd.v = 2;
 } ['log', 'rec', 'hist', 'titles'].forEach(k => { if (!Array.isArray(p.rd[k])) p.rd[k] = []; }); p.rd.level = Math.max(0, Math.min(MBRead.L.length - 1, +p.rd.level | 0)); }
/* ---------------- keeping progress safe ----------------
   Rules for every future update (see SAVES.md):
   - The save always lives under KEY. Never rename KEY, never delete a field, only add with a default (fix() fills them in).
   - Bump APPV every release. The first time a new version opens, it copies the old save aside before touching it.
   - A copy is also made once a week. The last 4 copies are kept and can be restored from Grown-ups.
   - Save data that can't be read is copied aside, never thrown away.
   - save() refuses to write fewer players than were there, unless a grown-up deleted one or restored a backup. */
const APPV = 23;
const SNAPS = KEY + '.snaps';
function snaps() { try { const l = JSON.parse(localStorage.getItem(SNAPS) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function snapshot(raw, why, v) {
 if (!raw) return;
 const l = snaps().filter(x => x.raw !== raw); l.unshift({d: Date.now(), why, v: v || 0, raw});
 for (let n = 4; n > 0; n--) { try { localStorage.setItem(SNAPS, JSON.stringify(l.slice(0, n))); return; } catch (e) {} } // storage full: keep fewer copies
}
function load() {
 let s = null; const raw = localStorage.getItem(KEY);
 try { s = JSON.parse(raw); } catch (e) {}
 if (raw && (!s || !Array.isArray(s.ps))) { snapshot(raw, 'damaged'); s = null; } // keep unreadable data aside, never lose it
 if (s && Array.isArray(s.ps) && s.ps.length) {
  if ((s.appv || 0) !== APPV) snapshot(raw, 'update', s.appv || 0); // copy before this version changes anything
  else if (!snaps().some(x => Date.now() - x.d < 7 * 864e5)) snapshot(raw, 'weekly', APPV);
 }
 if (!s || !Array.isArray(s.ps)) {
  s = {ps: [], cur: null, mute: false, lv: 2};
  try { // bring players over from the first version
   const o = JSON.parse(localStorage.getItem('mathBuddies.v1'));
   if (o && Array.isArray(o.ps)) { const map = [0, 1, 2, 3, 4, 5, 8, 9, 10, 15, 15, 16, 17, 18, 19, 20, 21, 22, 23]; o.ps.forEach(q => { const p = newP(String(q.name || 'Buddy').slice(0, 14), 'boy', Math.min(5, q.skin | 0), 0, [0, 1, 5, 3, 7, 8][q.hair | 0] || 0, 0); p.coins = (q.coins | 0) + (Array.isArray(q.owned) ? q.owned.length * 10 : 0); p.level = map[q.level | 0] || 0; s.ps.push(p); }); s.cur = s.ps[0] ? s.ps[0].id : null; }
  } catch (e) {}
 }
 if (s.ps.length && s.lv !== 2) { // levels were re-ordered (Tens and ones before Skip counting, two bridge levels added)
  const mv = i => i <= 10 ? i : i === 11 ? 12 : i === 12 ? 11 : i + 2, mvObj = o => { const n = {}; for (const k in o || {}) n[mv(+k)] = o[k]; return n; };
  s.ps.forEach(p => { p.level = mv(p.level | 0); p.lessons = mvObj(p.lessons); p.trial = mvObj(p.trial); p.retry = []; p.rec = []; });
 }
 s.lv = 2; s.appv = APPV;
 s.ps = s.ps.filter(p => p && typeof p === 'object');
 s.ps.forEach(fix);
 return s;
}
let S = load();
let savedN = S.ps.length, shrinkOK = false;
const allowShrink = () => { shrinkOK = true; };
const save = () => {
 if (S.ps.length < savedN && !shrinkOK) return; // a bug must never be able to save away a player
 shrinkOK = false; savedN = S.ps.length;
 try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
};
const T = window.MBTeach;

/* ---------------- skill tracking ----------------
   Each answer is logged with its skill. A skill's status comes from the last 12 answers:
   first-try accuracy, then speed. "Quick" times are a guide, not a test (taken from how
   fact-fluency programs set them: about 6 s in K-1, 5 s in 2nd-3rd, longer for multi-digit work). */
const QUICK = [6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 8, 6, 10, 10, 20, 20, 25, 25, 6, 7, 8, 8, 20];
const STAT = {
 star: {k: 'Super star!', g: 'Strong', c: '#e0a800', i: '\u2605'},
 slow: {k: 'Right! Now get quicker', g: 'Accurate, still slow', c: '#1e8fd6', i: '\u2713'},
 close: {k: 'Getting there', g: 'Getting there', c: '#2a9d5c', i: '\u2197'},
 help: {k: 'Needs practice', g: 'Needs help', c: '#e8642c', i: '!'},
 check: {k: 'Check-up time', g: 'Strong, check-up due', c: '#7b61ff', i: '\u21bb'},
 passed: {k: 'Passed the level check', g: 'Passed level check (little practice yet)', c: '#13a3a0', i: '\u2713'},
 start: {k: 'Just started', g: 'Just started', c: '#8a94a6', i: '\u2026'},
 fresh: {k: 'Not tried yet', g: 'Not tried yet', c: '#b7c0cf', i: ''}
};
const skillOf = x => x.s !== undefined ? x.s : x.l;
const median = a => { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
function skillInfo(p, lv) {
 const all = p.log.filter(x => skillOf(x) === lv && !x.h && !(x.m === 'c' && !x.ok)), rec = all.slice(-12), n = rec.length; // a level-check miss only sets the level; it doesn't count against the skill
 // h = right on the first try with the helper on: a real success, but not proof they can do it alone, so it is kept out of the status
 const aided = p.log.filter(x => skillOf(x) === lv && x.h).length;
 const first = rec.filter(x => x.ok).length, acc = n ? first / n : 0, med = median(rec.filter(x => x.ok).map(x => x.t));
 const last = all.length ? all[all.length - 1].d : 0, errs = {};
 all.slice(-20).forEach(x => { if (x.e && x.e !== 'other') errs[x.e] = (errs[x.e] || 0) + 1; });
 let st;
 if (!n) st = p.known[lv] ? 'passed' : p.mast[lv] ? (Date.now() - p.mast[lv] > 7 * 864e5 ? 'check' : 'star') : 'fresh';
 else if (n < 4) st = p.known[lv] && acc === 1 ? 'passed' : 'start';
 else if (acc < .6) st = 'help';
 else if (acc < .85) st = 'close';
 else if (med > QUICK[lv]) st = 'slow';
 else st = 'star';
 if (st === 'star') { if (!p.mast[lv]) p.mast[lv] = Date.now(); if (Date.now() - last > 7 * 864e5 && last) st = 'check'; }
 const top = Object.keys(errs).sort((a, b) => errs[b] - errs[a])[0];
 return {lv, n, total: all.length, acc, med, last, st, errs, top: top && errs[top] >= 2 ? top : null, aided};
}
/* Skills a child has reached (current level and below, plus anything played). */
function skillList(p) { const top = Math.max(p.level, ...p.log.map(skillOf)); return M.L.slice(0, Math.min(top + 1, M.L.length - 1)).map((_, i) => skillInfo(p, i)); }
/* What to suggest next: a skill that needs help, then a check-up, then the next lesson. */
/* ---------------- grown-up alerts ----------------
   Something worth a grown-up's attention gets an alert once. After the grown-up has seen it
   (opened Grown-ups), it stops counting, so they are only told things they don't know yet. */
function note(p, type, lv, txt) {
 if (p.alerts.some(a => !a.seen && a.type === type && a.lv === lv)) return;
 p.alerts.push({d: Date.now(), type, lv, txt, seen: false});
 if (p.alerts.length > 60) p.alerts.splice(0, p.alerts.length - 60);
 drawBadge();
}
function syncSkill(p, lv) {
 if (lv === undefined || lv >= M.L.length - 1) return;
 const si = skillInfo(p, lv), prev = p.sst[lv];
 if (p.weak[lv] && /star|slow/.test(si.st) && si.n >= 4) delete p.weak[lv];
 if (si.st === prev) return;
 p.sst[lv] = si.st;
 if (p.weak[lv] && /star|slow/.test(si.st)) delete p.weak[lv];
 const nm = M.L[lv].n;
 if (si.st === 'help') { p.needTeach = lv; note(p, 'help', lv, `${p.name} is finding ${nm} hard (${Math.round(si.acc * 100)}% right on the first try).${si.top ? ` Most common mistake: ${M.MISTAKES[si.top].n.toLowerCase()}.` : ''} The app stepped back and is re-teaching the lesson.`); }
 if (si.st === 'star' && prev && prev !== 'check') note(p, 'star', lv, `${p.name} is now strong at ${nm}.`);
 if (si.st === 'check') note(p, 'check', lv, `${nm} hasn't been practiced in over a week. The app will bring it back for a check-up.`);
}
const NEEDS_YOU = ['help', 'down', 'check', 'place', 'together', 'backup']; // good news shows in the list but doesn't add to the red count
const unseen = () => S.ps.reduce((n, p) => n + (p.alerts || []).filter(a => !a.seen && NEEDS_YOU.includes(a.type)).length, 0);
function drawBadge() { const n = unseen(); $('par').innerHTML = 'Grown-ups' + (n ? ` <span class="dot" aria-label="${n} new">${n}</span>` : ''); }
/* Level check every 30 days, so the app keeps up with what they learn at school too. */
/* ---------------- trophies ----------------
   Earn-only rewards. They can't be bought, and they can't be farmed:
   - Answers count per section (Practice, Lessons, Timed Trial, Adventure). The big answer trophies
     need a minimum in EVERY section as well as the overall total.
   - An answer only counts if it's at the child's level or up to 2 below. Practice always counts
     (it picks the level itself). The level check never counts, and neither do its level jumps.
   - Streak trophies use their own streak, built from counted answers only.
   - "Never give up" counts finishing the same lesson, Adventure stage or Timed Trial (5+ right),
     again only at the child's level or up to 2 below. Win them all for the uber prize. */
const stars = p => skillList(p).filter(s => s.st === 'star').length;
const SECS = [['p', 'Practice'], ['l', 'Lessons'], ['t', 'Timed Trial'], ['a', 'Adventure']];
const SEC_OF = {practice: 'p', lesson: 'l', trial: 't', adv: 'a'};
const tot = p => SECS.reduce((n, [k]) => n + p.cnt[k], 0);
const counts = (p, lv) => lv >= p.level - 2;
function didRepeat(p, key, lv) { if (counts(p, lv)) p.reps[key] = (p.reps[key] || 0) + 1; }
const TROPHIES = [
 {id: 'r25', n: 'Explorer', how: 'Get 25 right, with at least 5 in every section', v: tot, goal: 25, each: 5, gift: ['hand:pencil']},
 {id: 's10', n: 'On a roll', how: 'Get 10 right in a row', v: p => p.tbest, goal: 10, gift: ['neck:scarf-gold']},
 {id: 'u3', n: 'Climber', how: 'Move up 3 levels by playing', v: p => p.ups, goal: 3, gift: ['head:grad']},
 {id: 'r100', n: 'Hundred club', how: 'Get 100 right, with at least 20 in every section', v: tot, goal: 100, each: 20, gift: ['face:g-rainbow']},
 {id: 'st3', n: 'Super star', how: 'Make 3 skills super stars', v: stars, goal: 3, gift: ['hand:abacus']},
 {id: 'rep5', n: 'Never give up', how: 'Finish the same lesson, Adventure stage or Timed Trial 5 times', v: p => Math.max(0, ...Object.values(p.reps)), goal: 5, gift: ['back:w-star']},
 {id: 'r250', n: 'Math machine', how: 'Get 250 right, with at least 50 in every section', v: tot, goal: 250, each: 50, gift: ['back:cape-comet']},
 {id: 's20', n: 'Unstoppable', how: 'Get 20 right in a row', v: p => p.tbest, goal: 20, gift: ['shoes:s-rocket']},
 {id: 'st6', n: 'Star team', how: 'Make 6 skills super stars', v: stars, goal: 6, gift: ['top:gold-jersey']},
 {id: 'u8', n: 'Mountain top', how: 'Move up 8 levels by playing', v: p => p.ups, goal: 8, gift: ['bg:numland']},
 {id: 'r500', n: 'Math legend', how: 'Get 500 right, with at least 100 in every section', v: tot, goal: 500, each: 100, gift: ['pet:robot']}
];
const UBER = {id: 'uber', n: 'Galaxy Champion', how: `Win all ${TROPHIES.length} trophies`, v: p => TROPHIES.filter(t => p.tro[t.id]).length, goal: TROPHIES.length, gift: ['pet:phoenix', 'head:u-crown', 'back:u-cape', 'top:u-champ', 'bottom:u-champ', 'dress:u-champ', 'shoes:u-champ'], uber: true};
const troOk = (t, p) => t.v(p) >= t.goal && (!t.each || SECS.every(([k]) => p.cnt[k] >= t.each));
const ALLTRO = TROPHIES.concat(UBER);
const troOf = id => ALLTRO.find(t => t.id === id);
const earnHow = it => { const t = troOf(it.earn); return t ? t.how : 'Win a trophy'; };
function checkTrophies(p) {
 let got = false;
 ALLTRO.forEach(t => {
  if (p.tro[t.id] || !troOk(t, p)) return;
  p.tro[t.id] = Date.now(); got = true;
  t.gift.forEach(k => { if (!p.owned.includes(k)) p.owned.push(k); if (!p.fresh.includes(k)) p.fresh.push(k); });
  p.troQ.push(t.id);
  if (t.uber) note(p, 'trophy', t.id, `${p.name} won all ${TROPHIES.length} trophies and unlocked the Galaxy Champion outfit and Rainbow Phoenix. Big deal: that's months of steady practice. Worth a real-life high five.`);
  else note(p, 'trophy', t.id, `${p.name} won the "${t.n}" trophy (${t.how.toLowerCase()}) and unlocked the ${A.IT[t.gift[0]].n}.`);
 });
 if (got) save();
 return got;
}
function wear(p, it) {
 if (it.s === 'deco') { if (!p.deco.includes(it.id)) p.deco.push(it.id); return; }
 if (it.s === 'top' || it.s === 'bottom') { p.eq[it.s] = it.id; p.eq.dress = null; return; }
 p.eq[it.s] = it.id;
}
const TROPHY_SVG = (c = '#ffc83d', d = '#e09b12') => `<svg viewBox="0 0 64 64"><path d="M18 8 H46 V22 Q46 38 32 40 Q18 38 18 22Z" fill="${c}" stroke="${d}" stroke-width="2.5"/><path d="M18 14 Q6 14 8 24 Q10 32 20 30 M46 14 Q58 14 56 24 Q54 32 44 30" stroke="${d}" stroke-width="3" fill="none"/><rect x="28" y="40" width="8" height="8" fill="${d}"/><rect x="20" y="48" width="24" height="8" rx="2" fill="${d}"/>${A.star(32, 22, 7, '#fff6c2')}</svg>`;
/* Show any trophies waiting in the queue, one at a time, then carry on with done(). */
function showTrophy(done) {
 const p = P(); if (!p || !p.troQ.length) { if (done) done(); return; }
 const t = troOf(p.troQ.shift()); save(); drawTop();
 if (!t) return showTrophy(done);
 const items = t.gift.map(k => A.IT[k]).filter(Boolean), L = look(p);
 confetti(); celebrate(true);
 if (t.uber) {
  [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, .3, 'triangle', i * .14));
  setTimeout(confetti, 700); setTimeout(confetti, 1400);
  const champ = Object.assign({}, L, {eq: Object.assign({}, p.eq, {head: 'u-crown', back: 'u-cape', shoes: 'u-champ', top: 'u-champ', bottom: 'u-champ', dress: p.g === 'girl' ? 'u-champ' : null, hand: null, face: null, neck: null})});
  show(`<div class="uber"><h2>GALAXY CHAMPION!</h2><p style="font-size:20px">You won all ${TROPHIES.length} trophies! That's the biggest prize in Math Buddies.</p><div class="uberstage"><svg viewBox="0 -40 200 340" class="uberkid">${A.char(champ, 'happy')}</svg><svg viewBox="-68 -115 136 120" class="uberpet"><g class="petMove">${A.pet('phoenix')}</g></svg></div><p style="font-size:18px">You get the <b>Champion outfit</b>, the <b>Aurora cape</b>, the <b>Champion crown</b> and the <b>Rainbow Phoenix</b>!</p><div class="btns"><button class="big go" id="tw">Wear it all!</button><button class="big alt" id="tl">Later</button></div></div>`);
  speak('Galaxy Champion! You won every trophy!');
  $('tw').onclick = () => { ['top:u-champ', 'bottom:u-champ', 'head:u-crown', 'back:u-cape', 'shoes:u-champ', 'pet:phoenix'].concat(p.g === 'girl' ? ['dress:u-champ'] : []).forEach(k => wear(p, A.IT[k])); p.eq.hand = null; p.eq.face = null; p.eq.neck = null; p.fresh = p.fresh.filter(k => !t.gift.includes(k)); save(); hide(); drawScene(); drawTop(); setTimeout(() => { kidAct('flip'); petAct('spin'); petSay('You are a CHAMPION!'); fx('star', 158, 120, 12); }, 80); showTrophy(done); };
 } else {
  sfx.win();
  show(`<h2>New trophy!</h2><div class="trohero">${TROPHY_SVG()}<div><b>${esc(t.n)}</b><span>${esc(t.how)}</span></div></div><p style="font-size:20px">You unlocked:</p><div class="gifts">${items.map(it => `<div class="gift">${A.icon(it, L)}<b>${esc(it.n)}</b></div>`).join('')}</div><p class="mute">Only trophy winners can get this. Find it any time in your ${items[0].s === 'bg' ? 'Home' : 'Closet'}: look for the <b>NEW!</b> sign.</p><div class="btns"><button class="big go" id="tw">${items[0].s === 'pet' ? 'Bring it along!' : items[0].s === 'bg' ? 'Go there now!' : 'Wear it now!'}</button><button class="big alt" id="tl">Later</button></div>`);
  speak(`New trophy! ${t.n}! You unlocked the ${items[0].n}.`);
  $('tw').onclick = () => { items.forEach(it => wear(p, it)); p.fresh = p.fresh.filter(k => !t.gift.includes(k)); save(); hide(); drawScene(); drawTop(); setTimeout(() => { if (items[0].s === 'pet') { petAct('hop'); petSay(items[0].say); } else { kidAct('twirl'); kidSay('Look at me!'); } }, 80); showTrophy(done); };
 }
 $('tl').onclick = () => { hide(); showTrophy(done); };
}
function maybeTrophy() { const p = P(); if (p && $('ov').hidden && !RUN && (checkTrophies(p) || p.troQ.length)) showTrophy(() => { if (MV === 'menu' && TAB === 'math') renderMath(); }); }
function renderTrophies() {
 const p = P(), L = look(p), won = TROPHIES.filter(t => p.tro[t.id]).length, uberWon = !!p.tro.uber;
 const champ = Object.assign({}, L, {eq: Object.assign({}, p.eq, {head: 'u-crown', back: 'u-cape', shoes: 'u-champ', top: 'u-champ', bottom: 'u-champ', dress: p.g === 'girl' ? 'u-champ' : null, hand: null, face: null, neck: null})});
 const card = t => { const done = !!p.tro[t.id], v = done ? t.goal : Math.min(t.v(p), t.goal), it = A.IT[t.gift[0]]; return `<div class="tro ${done ? 'won' : ''}"><div class="troi">${done ? TROPHY_SVG() : TROPHY_SVG('#dfe4ee', '#b8c0d0')}</div><div class="trot"><b>${esc(t.n)}</b><span class="mute">${esc(t.how)}</span><div class="bar"><span style="width:${Math.round(v / t.goal * 100)}%"></span></div><span class="mute">${done ? 'Won!' : `${v} of ${t.goal}`}</span>${t.each && !done ? `<div class="secs">${SECS.map(([k, nm]) => `<span class="${p.cnt[k] >= t.each ? 'met' : ''}">${nm} ${Math.min(p.cnt[k], t.each)}/${t.each}</span>`).join('')}</div>` : ''}</div><div class="trog ${done ? '' : 'lockd'}">${A.icon(it, L)}<span>${esc(it.n)}</span></div></div>`; };
 $('view').innerHTML = `<div class="row"><button class="back" data-menu>Menu</button><b>Trophies</b><span class="mute" style="margin-left:auto">${won} of ${TROPHIES.length} won</span></div>
 <div class="ubercard ${uberWon ? 'won' : ''}"><div class="uberpics"><svg viewBox="0 -40 200 340">${A.char(champ, uberWon ? 'happy' : 'smile')}</svg><svg viewBox="-68 -115 136 120"><g class="petMove">${A.pet('phoenix')}</g></svg></div><div><span class="mute" style="color:#ffe9a8">Super prizes</span><b>Galaxy Champion</b><span>${uberWon ? 'You did it! The whole outfit and the Rainbow Phoenix are yours.' : `Win all ${TROPHIES.length} trophies to unlock the Champion outfit, crown, Aurora cape and the Rainbow Phoenix.`}</span><div class="bar"><span style="width:${Math.round(won / TROPHIES.length * 100)}%"></span></div><span>${won} of ${TROPHIES.length} trophies</span></div></div>
 <div class="tros">${TROPHIES.map(card).join('')}</div>`;
}
const MONTH = 30 * 864e5;
const checkDue = p => !!p.placed && Date.now() - p.placed > MONTH;
const checkStart = p => p.placed ? Math.max(0, p.level - 3) : 0;
/* First check starts at the skills from the grade before, and steps down if they miss there. */
const GRADE_START = [0, 4, 8, 15]; // K, 1st, 2nd, 3rd+: Counting, Adding up to 10, Adding up to 20, Adding big numbers
/* The one thing to do next, in kid words. Everything else on the menu is optional. */
function nextStep(p) {
 const sg = suggestion(p), got = Math.min(5, Math.max(0, p.rec.filter(x => x === 2).length - p.rec.filter(x => x === 0).length)), top = p.level >= M.L.length - 1;
 if (sg) return {sg, got, icon: sg.kind === 'lesson' ? ICONS.les : ICONS.pra, title: sg.kind === 'place' ? (p.placed ? 'Monthly level check' : 'Find your level!') : `${sg.kind === 'lesson' ? 'Lesson' : 'Check-up'}: ${M.L[sg.lv].n}`, why: sg.why};
 return {got, icon: ICONS.pra, title: `Practice: ${M.L[p.level].n}`, why: top ? "You're at the top level! Keep your skills sharp." : `Get ${5 - got} more ${5 - got === 1 ? 'star' : 'stars'} to reach Level ${p.level + 2}!`};
}
const CAT_ICON = {look: '\ud83d\ude42', top: '\ud83d\udc55', dress: '\ud83d\udc57', bottom: '\ud83d\udc56', shoes: '\ud83d\udc5f', head: '\ud83c\udfa9', face: '\ud83d\udc53', neck: '\ud83e\udde3', back: '\ud83e\uddb8', hand: '\ud83c\udf88', pet: '\ud83d\udc36', bg: '\ud83c\udfde\ufe0f', house: '\ud83c\udfe0', deco: '\ud83c\udf37'};
const freshOf = p => p.fresh.filter(k => p.owned.includes(k) && A.IT[k]);
const tabOf = s => ['bg', 'house', 'deco'].includes(s) ? 'home' : 'closet';
let FINDING = false;
function findNew() {
 const p = P(), f = freshOf(p); if (!f.length) return;
 const it = A.IT[f[0]]; stopRun(); TAB = tabOf(it.s); if (TAB === 'home') HCAT = it.s; else CAT = it.s; PREV = null; FINDING = true; drawScene(); render();
}
function drawTabs() {
 const p = P(); if (!p) return; const f = freshOf(p);
 document.querySelectorAll('[data-tab]').forEach(b => { const n = b.dataset.tab === 'math' ? 0 : f.filter(k => tabOf(A.IT[k].s) === b.dataset.tab).length; if (n) b.dataset.n = n; else delete b.dataset.n; });
}
function suggestion(p) {
 if (!p.placed && p.total < 15) return {lv: 0, kind: 'place', why: "A quick check to find the right level for you. It starts easy!"};
 if (checkDue(p)) return {lv: 0, kind: 'place', why: "It's been a month! Let's see how much you've grown."};
 const L = skillList(p);
 const help = L.filter(s => s.st === 'help' && s.lv <= p.level).sort((a, b) => b.last - a.last)[0];
 if (help) return {lv: help.lv, kind: 'lesson', why: 'This one is tricky right now. A lesson will help!'};
 const chk = L.filter(s => s.st === 'check').sort((a, b) => a.last - b.last)[0];
 if (chk) return {lv: chk.lv, kind: 'drill', why: "You were great at this! Let's make sure you still are."};
 if (!p.lessons[p.level] && p.level < M.L.length - 1) return {lv: p.level, kind: 'lesson', why: "It's your level right now. Learn the trick!"};
 return null;
}
const P = () => S.ps.find(x => x.id === S.cur);
function playerFace(p) {
 return `<svg class="head" viewBox="30 30 140 140">${A.char(Object.assign(look(p), {eq: Object.assign({}, p.eq, {back: null, hand: null})}))}</svg>`;
}
const look = p => ({name: p.name, g: p.g, skin: p.skin, hair: p.hair, hc: p.hc, eye: p.eye, eq: p.eq});
function dayInfo(p) { const t = today(); if (p.day.d !== t) p.day = {d: t, n: 0, open: false}; return p.day; }
const GOAL = 20;

/* ---------------- sound and voice ---------------- */
let AC = null;
function tone(f, d = .12, type = 'sine', when = 0, vol = .16, slide) {
 if (S.mute) return;
 try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state !== 'running') AC.resume(); const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d); } catch (e) {}
}
const sfx = {
 ok: () => { tone(660, .12, 'triangle'); tone(990, .2, 'triangle', .1); },
 no: () => tone(230, .25, 'sine', 0, .12, 170),
 coin: () => { tone(1320, .08, 'square', 0, .05); tone(1760, .12, 'square', .07, .05); },
 boing: () => tone(220, .35, 'sine', 0, .15, 700),
 pop: () => tone(600, .1, 'triangle', 0, .12, 1200),
 hit: () => { tone(160, .15, 'square', 0, .08, 80); tone(900, .1, 'triangle', .05, .1); },
 tick: () => tone(1200, .04, 'square', 0, .04),
 up: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, 'triangle', i * .12)),
 win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .25, 'triangle', i * .1)),
 chest: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .18, 'square', i * .08, .05))
};
function speak(t) {
 try { if (!('speechSynthesis' in window) || !t) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/\u2212/g, ' minus ').replace(/\u00d7/g, ' times ').replace(/\u00f7/g, ' divided by ').replace(/\?/g, '?')); u.rate = .9; u.pitch = 1.1; speechSynthesis.speak(u); } catch (e) {}
}

/* ---------------- tiny animation engine ---------------- */
function tw(dur, f, done) { if (RM.matches) { f(1); if (done) done(); return; } const t0 = performance.now(); const st = n => { const t = Math.min(1, (n - t0) / dur); f(t); if (t < 1) requestAnimationFrame(st); else if (done) done(); }; requestAnimationFrame(st); }
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const acting = new WeakSet();
function companion() {
 const p = P();
 return `<svg aria-hidden="true" viewBox="-35 -38 ${p.eq.pet ? 368 : 270} 352">${A.char(look(p))}${p.eq.pet ? `<g class="pact" transform="translate(260 289)"><g class="petMove">${A.pet(p.eq.pet)}</g></g>` : ''}</svg>`;
}
function mentor() {
 return `<button type="button" class="mentor" aria-label="Wave to your buddy">${companion()}</button>`;
}
function activeBuddy() {
 return document.querySelector('#ov:not([hidden]) .bigchar, #ov:not([hidden]) .uberstage') ||
  (document.body.classList.contains('focus') ? document.querySelector('#view .mentor') || $('coach') : $('kid'));
}
let LAST_ACT = null;
function kidAct(name, root = activeBuddy()) {
 LAST_ACT = name;
 const k = root?.querySelector('.pose');
 if (!k || acting.has(k)) return;
 acting.add(k);
 const ch = k.closest('.ch');
 const setMood = m => ch.setAttribute('data-m',m);
 const aL = k.querySelector('.armL'), aR = k.querySelector('.armR');
 const arms = (l, r) => { if (aL) aL.setAttribute('transform', `rotate(${l.toFixed(1)} 73 167)`); if (aR) aR.setAttribute('transform', `rotate(${r.toFixed(1)} 127 167)`); };
 const end = () => { k.removeAttribute('transform'); arms(0, 0); setMood('smile'); acting.delete(k); };
 setMood(name === 'hmm' ? 'hmm' : name === 'wow' ? 'wow' : 'happy');
 const sin = Math.sin, PI = Math.PI;
 const moves = {
  jump: [800, t => { const s = sin(PI * t); k.setAttribute('transform', `translate(0 ${(-70 * s).toFixed(1)})`); arms(110 * s, -110 * s); }],
  twirl: [900, t => { let sx = Math.cos(2 * PI * ease(t)); if (Math.abs(sx) < .03) sx = sx < 0 ? -.03 : .03; k.setAttribute('transform', `translate(100 0) scale(${sx.toFixed(3)} 1) translate(-100 0)`); arms(40 * sin(PI * t), -40 * sin(PI * t)); }],
  flip: [1000, t => { const y = -95 * sin(PI * t); k.setAttribute('transform', `translate(0 ${y.toFixed(1)}) rotate(${(-360 * ease(t)).toFixed(1)} 100 190)`); arms(150 * sin(PI * t), -150 * sin(PI * t)); }],
  dance: [1600, t => { const s = sin(4 * PI * t); k.setAttribute('transform', `rotate(${(10 * s).toFixed(1)} 100 296) translate(0 ${(-8 * Math.abs(s)).toFixed(1)})`); arms(120 * Math.max(0, s), -120 * Math.max(0, -s)); }],
  wave: [1500, t => { const e = t < .2 ? t / .2 : t > .8 ? (1 - t) / .2 : 1; arms(0, -(140 * e) + 22 * sin(10 * PI * t) * e); }],
  giggle: [900, t => { k.setAttribute('transform', `translate(${(4 * sin(24 * PI * t)).toFixed(1)} 0)`); }],
  hmm: [900, t => { k.setAttribute('transform', `rotate(${(-4 * sin(PI * t)).toFixed(1)} 100 296)`); }],
  wow: [700, t => { k.setAttribute('transform', `translate(0 ${(-14 * sin(PI * t)).toFixed(1)})`); arms(60 * sin(PI * t), -60 * sin(PI * t)); }]
 };
 const m = moves[name] || moves.jump;
 tw(m[0], m[1], end);
}
function petAct(kind = 'hop') {
 const g = activeBuddy()?.querySelector('.petMove') || document.querySelector('#pet .pact'); if (!g) return;
 if (kind === 'spin') tw(800, t => { let sx = Math.cos(2 * Math.PI * ease(t)); if (Math.abs(sx) < .03) sx = .03; g.setAttribute('transform', `scale(${sx.toFixed(3)} 1)`); }, () => g.removeAttribute('transform'));
 else tw(600, t => g.setAttribute('transform', `translate(0 ${(-34 * Math.sin(Math.PI * t)).toFixed(1)})`), () => g.removeAttribute('transform'));
}
function wiggle(el) { if (!el) return; const b = el.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height; tw(600, t => el.setAttribute('transform', `rotate(${(6 * Math.sin(t * Math.PI * 4) * (1 - t)).toFixed(2)} ${cx} ${cy})`), () => el.removeAttribute('transform')); }
const FXS = {heart: () => A.heart(0, 0, 7, '#ff5a8a'), star: () => A.star(0, 0, 8, '#ffd84a'), coin: () => '<circle r="7" fill="#ffc83d" stroke="#d99a00" stroke-width="2"/>', drop: () => '<circle r="4" fill="#4fc3f7"/>', spark: () => A.star(0, 0, 6, '#fff'), letter: () => '<rect x="-8" y="-5" width="16" height="10" fill="#fff" stroke="#9aa5b8"/><path d="M-8 -5 L0 1 L8 -5" stroke="#9aa5b8" fill="none"/>', leaf: () => '<ellipse rx="6" ry="3" fill="#3fae49"/>'};
function fx(kind, x, y, n = 6, spread = 80) {
 const g = $('fx'); if (!g || RM.matches) return;
 for (let i = 0; i < n; i++) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.innerHTML = FXS[kind](); g.appendChild(el);
  const dx = (Math.random() - .5) * spread, dy = -40 - Math.random() * 60, rot = (Math.random() - .5) * 120, grav = kind === 'drop' || kind === 'leaf' ? 140 : 0;
  tw(900 + Math.random() * 500, t => { el.setAttribute('transform', `translate(${(x + dx * t).toFixed(1)} ${(y + dy * t + grav * t * t).toFixed(1)}) rotate(${(rot * t).toFixed(0)}) scale(${(1 - .3 * t).toFixed(2)})`); el.setAttribute('opacity', (1 - t * t).toFixed(2)); }, () => el.remove());
 }
}
function floatText(txt, x, y, color = '#d99a00') {
 const g = $('fx'); if (!g) return;
 const el = document.createElementNS('http://www.w3.org/2000/svg', 'text'); el.setAttribute('text-anchor', 'middle'); el.setAttribute('font-size', '22'); el.setAttribute('font-weight', '800'); el.setAttribute('fill', color); el.setAttribute('stroke', '#fff'); el.setAttribute('stroke-width', '4'); el.setAttribute('paint-order', 'stroke'); el.setAttribute('font-family', 'Baloo 2,Arial,sans-serif'); el.textContent = txt; g.appendChild(el);
 tw(1100, t => { el.setAttribute('transform', `translate(${x} ${(y - 40 * t).toFixed(1)})`); el.setAttribute('opacity', (1 - t * t).toFixed(2)); }, () => el.remove());
}
let bubT = 0;
function bubble(t, x, y) {
 const b = $('bub'); if (!b) return;
 const w = Math.max(70, String(t).length * 9.6 + 28), bx = Math.min(476 - w, Math.max(4, x)), px = Math.min(w - 36, Math.max(10, x - bx));
 $('bubr').setAttribute('width', w); $('bubt').setAttribute('x', w / 2); $('bubt').textContent = t;
 $('bubp').setAttribute('transform', `translate(${px - 12} 0)`); $('bubc').setAttribute('x', px - 2);
 b.setAttribute('transform', `translate(${bx.toFixed(0)} ${y})`); b.setAttribute('opacity', 1);
 clearTimeout(bubT); bubT = setTimeout(() => b.setAttribute('opacity', 0), 1800);
}
const kidSay = t => bubble(t, 176, 70);
const petSay = t => bubble(t, 250, 152);
function confetti() {
 if (RM.matches) return; const cs = ['#ff5a5f', '#ffc83d', '#2fb36b', '#1ea6e8', '#7b61ff'];
 for (let i = 0; i < 60; i++) { const d = document.createElement('div'); d.className = 'conf'; d.style.left = Math.random() * 100 + 'vw'; d.style.background = pick(cs); d.style.animationDelay = Math.random() * .6 + 's'; document.body.appendChild(d); setTimeout(() => d.remove(), 3000); }
}
const CHEERS = [['mix', 'Surprise me', '\ud83c\udfb2'], ['jump', 'Jump', '\u2b06\ufe0f'], ['twirl', 'Twirl', '\ud83c\udf00'], ['dance', 'Dance', '\ud83d\udc83'], ['flip', 'Flip', '\ud83e\udd38']];
function celebrate(big) {
 const c = (P() || {}).cheer;
 kidAct(c && c !== 'mix' && CHEERS.some(x => x[0] === c) ? c : pick(big ? ['flip', 'dance', 'twirl'] : ['jump', 'jump', 'twirl', 'dance', 'wave', 'flip']));
 fx(big ? 'star' : pick(['star', 'heart']), 158, 120, big ? 10 : 5);
 if (big && document.querySelector('#pet')) setTimeout(() => { petAct('hop'); fx('heart', 262, 220, 4); }, 300);
}

/* ---------------- scene ---------------- */
let PREV = null;
function applyItem(st, it) {
 const eq = Object.assign({}, st.eq); let deco = st.deco.slice();
 if (it.s === 'deco') deco = deco.includes(it.id) ? deco.filter(x => x !== it.id) : deco.concat(it.id);
 else if (it.s === 'dress') eq.dress = eq.dress === it.id ? null : it.id;
 else if (it.s === 'top' || it.s === 'bottom') { eq[it.s] = it.id; eq.dress = null; }
 else if (it.s === 'shoes' || it.s === 'bg') eq[it.s] = it.id;
 else eq[it.s] = eq[it.s] === it.id ? null : it.id;
 return {eq, deco};
}
function shown() { const p = P(); let st = {eq: Object.assign({}, p.eq), deco: p.deco.slice()}; if (PREV) st = applyItem(st, PREV); return st; }
function drawScene() { const p = P(); if (!p) return; const st = shown(); $('scene').classList.toggle('meadow', !st.eq.bg || st.eq.bg === 'meadow'); $('scene').innerHTML = A.scene(look(p), st.eq, st.deco); }
// Align a purchased house with the hillside on wide menus. In all other
// views the original 480-by-300 scene coordinates are used.
function positionHome() {
 const house = $('house'), st = $('scene');
 if (!house || !house.firstElementChild) return;
 if (!st.classList.contains('meadow') || !document.querySelector('.quest')) {
  house.removeAttribute('transform'); return;
 }
 const frame = st.getBoundingClientRect(), art = st.firstElementChild.getBoundingClientRect();
 if (!art.height || !frame.width) return;
 const unit = art.height / 300, phone = innerWidth <= 660;
 const x = (frame.left + frame.width*(phone ? .81 : .89) - art.left) / unit;
 const y = (frame.top + frame.height*.68 - art.top) / unit;
 const scale = Math.min(.92, (phone ? .32 : .19)*frame.width/(190*unit));
 house.setAttribute('transform',`translate(${x} ${y}) scale(${scale}) translate(-385 -240)`);
}
new ResizeObserver(positionHome).observe($('scene'));
new MutationObserver(positionHome).observe($('scene'),{childList:true});
function drawTop() {
 const p = P(); if (!p) return;
 $('coins').innerHTML = COIN + `<span>${p.coins}</span>`;
 $('who').innerHTML = `${playerFace(p)}${esc(p.name)}`;
 $('snd').innerHTML = (S.mute ? MUTE : SPK) + `<span class="sl">${S.mute ? 'Sound off' : 'Sound on'}</span>`; $('snd').setAttribute('aria-label', S.mute ? 'Sound off' : 'Sound on'); drawTabs(); drawBuddy();
 const d = dayInfo(p);
 $('chestb').innerHTML = d.n >= GOAL && !d.open && !(RUN && RUN.mode === 'trial') ? '<button class="pill chest" id="chestgo">Open your chest!</button>' : '';
}

/* Buddy card (wide screens): under the scene, the character "says" what's next, with level stars,
   today's chest and trophies. On narrow screens it's hidden and the Math menu shows the same things. */
const practiceStars = p => Math.min(5, Math.max(0, p.rec.filter(x => x === 2).length - p.rec.filter(x => x === 0).length));
const nextLine = t => { const m = t.match(/^(Lesson|Check-up|Practice): (.+)$/); return !m ? `Up next: ${t}` : m[1] === 'Practice' ? `Ready to practice ${m[2]}?` : `Ready for a ${m[1].toLowerCase()} on ${m[2]}?`; };
function drawBuddy() {
 const p = P(), el = $('buddy'); if (!p || !el) return;
 const d = dayInfo(p), top = p.level >= M.L.length - 1, w = TROPHIES.filter(t => p.tro[t.id]).length, nx = nextStep(p);
 const say = RUN && MV === 'run' ? (RUN.mode === 'lesson' ? 'Take your time. You can tap Back any time.' : 'You can do it!') : nextLine(nx.title);
 el.innerHTML = `<div class="bubw"><svg class="bface" viewBox="40 40 120 120" aria-hidden="true">${A.char(Object.assign(look(p), {eq: Object.assign({}, p.eq, {back: null, hand: null})}), 'happy')}</svg><div class="bub"><b>Hi ${esc(p.name)}!</b> <span>${esc(say)}</span></div></div>
 <div class="brow"><span class="tag">Level ${p.level + 1}</span><b>${esc(M.L[p.level].n)}</b></div>
 ${top ? '' : `<div class="brow"><span class="mute">Stars to Level ${p.level + 2}</span>${starsHTML(practiceStars(p), 5)}</div>`}
 <div class="bday"><span>\ud83c\udf81 Treasure chest</span><div class="bar"><span style="width:${Math.min(100, d.n / GOAL * 100)}%"></span></div><span class="mute">${Math.min(d.n, GOAL)} of ${GOAL}</span></div>
 <div class="bmini"><span>\ud83c\udfc6 ${w} of ${TROPHIES.length} trophies</span><span>\u2b50 ${Object.values(p.adv).reduce((a, x) => a + x, 0)} map stars</span></div>`;
}
/* Screens slide in softly when they change (not on every question), and not at all with Reduce Motion. */
let LASTV = '';
function enter(key) { if (key === LASTV) return; LASTV = key; const v = $('view'); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); }

/* scene taps */
$('scene').addEventListener('click', e => {
 const p = P(); if (!p) return;
 const t = e.target.closest('[data-tap]'); if (!t) return;
 const w = t.dataset.tap;
 if (w === 'kid') { const m = pick(['jump', 'twirl', 'flip', 'dance', 'wave', 'giggle']); kidAct(m); sfx.boing(); kidSay(pick([`Hi ${p.name.slice(0, 10)}!`, 'Hee hee!', 'Wheee!', 'Math time!', 'Look at me!', 'That tickles!', 'High five!', "Let's play!"])); fx(pick(['heart', 'star']), 158, 110, 4); }
 else if (w === 'pet') { petAct(pick(['hop', 'hop', 'spin'])); const it = A.get('pet', p.eq.pet); petSay(it ? it.say : 'Hi!'); fx('heart', 262, 220, 4); tone(pick([880, 990, 1100]), .15, 'triangle'); }
 else if (w === 'house') {
  const building = t.querySelector('.building');
  if (building) {
   building.classList.toggle('lit');
   tw(540, f => building.setAttribute('transform', `rotate(${4*Math.sin(4*Math.PI*f)*(1-f)} 385 240)`), () => building.removeAttribute('transform'));
   const pt = new DOMPoint(385,126).matrixTransform(t.getCTM()).matrixTransform($('fx').getCTM().inverse());
   fx('spark',pt.x,pt.y,7);
  }
  const sm = document.querySelector('#house .smoke'); if (sm) { sm.setAttribute('opacity', '.9'); setTimeout(() => sm.setAttribute('opacity', '0'), 1400); }
  tone(520, .1, 'square', 0, .05); tone(780, .1, 'square', .1, .05);
 } else if (w === 'deco') decoTap(t, t.dataset.d);
});
function decoTap(g, id) {
 sfx.pop();
 if (id === 'tree') { const ap = pick([...g.querySelectorAll('.apples circle')]); if (ap) { const y0 = +ap.getAttribute('cy'); tw(700, t => ap.setAttribute('cy', (y0 + (234 - y0) * t * t).toFixed(1)), () => setTimeout(() => ap.setAttribute('cy', y0), 1500)); } wiggle(g); }
 else if (id === 'lamp') { const gl = g.querySelector('.glow'), on = gl.getAttribute('opacity') !== '0'; gl.setAttribute('opacity', on ? '0' : '.45'); g.querySelector('.bulb').setAttribute('fill', on ? '#fff3b0' : '#ffd84a'); }
 else if (id === 'snowman') { const h = g.querySelector('.smhat'); tw(600, t => h.setAttribute('transform', `translate(0 ${(-22 * Math.sin(Math.PI * t)).toFixed(1)}) rotate(${(30 * Math.sin(Math.PI * t)).toFixed(0)} 40 232)`), () => h.removeAttribute('transform')); }
 else if (id === 'mailbox') { const f = g.querySelector('.mflag'); tw(400, t => f.setAttribute('transform', `rotate(${(-90 * t).toFixed(0)} 301 262)`), () => setTimeout(() => f.removeAttribute('transform'), 1200)); fx('letter', 90, 244, 2, 40); }
 else if (id === 'flowers') { const f = g.querySelector('.fl'); tw(700, t => f.setAttribute('transform', `translate(0 ${(296 * (1 - (1 + .25 * Math.sin(Math.PI * t))))}) scale(1 ${(1 + .25 * Math.sin(Math.PI * t)).toFixed(3)})`), () => f.removeAttribute('transform')); fx('spark', 345, 270, 5); }
 else if (id === 'pool') fx('drop', 434, 280, 10, 70);
 else if (id === 'kite') tw(900, t => g.setAttribute('transform', `rotate(${(360 * ease(t)).toFixed(0)} 150 54)`), () => g.removeAttribute('transform'));
 else if (id === 'rainbow') { for (let i = 0; i < 5; i++) fx('spark', 140 + i * 50, 100 + Math.abs(2 - i) * 20, 2); }
 else if (id === 'balloon') tw(1400, t => g.setAttribute('transform', `translate(0 ${(-40 * Math.sin(Math.PI * t)).toFixed(1)})`), () => g.removeAttribute('transform'));
 else if (id === 'birds') { tone(2200, .06, 'sine', 0, .05); tone(2600, .06, 'sine', .08, .05); tw(1400, t => g.setAttribute('transform', `translate(${(260 * Math.sin(Math.PI * t)).toFixed(0)} ${(-30 * Math.sin(Math.PI * t)).toFixed(0)})`), () => g.removeAttribute('transform')); }
 else { wiggle(g); if (id === 'bushes') fx('leaf', 390, 226, 5, 160); }
}
/* little idle life */
setInterval(() => {
 if (document.hidden || document.body.classList.contains('focus') || !P() || acting.has(activeBuddy()?.querySelector('.pose')) || (RUN && RUN.mode === 'trial') || !$('ov').hidden) return;
 const r = Math.random();
 if (r < .25) { kidAct('wave'); if (Math.random() < .5) kidSay(pick(['Tap me!', 'Hi there!', 'Ready for math?'])); }
 else if (r < .45 && document.querySelector('#pet')) petAct('hop');
}, 9000);

/* ---------------- tabs ---------------- */
let TAB = 'math', MV = 'menu', CAT = 'look', HCAT = 'bg';
document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { TAB = b.dataset.tab; PREV = null; { const p = P(), f = p ? freshOf(p).map(k => A.IT[k]).filter(it => tabOf(it.s) === TAB) : []; if (f.length) { const cur = TAB === 'home' ? HCAT : CAT; if (!f.some(it => it.s === cur)) { if (TAB === 'home') HCAT = f[0].s; else CAT = f[0].s; } FINDING = true; } } if (TAB !== 'math') stopRun(); drawScene(); render(); }));
// Stable keys keep discoveries attached to the child even if we reorder the cards.
const discoveries = {
 science: [
  ['ice','🧊 ☀️','Melting','Leave an ice cube on a warm plate. What will you see?',['A puddle','A bigger cube','Snow'],'Heat turns solid ice into liquid water. Try watching an ice cube melt in a bowl.'],
  ['magnet','🧲','Magnets','Which thing will stick to a magnet?',['An iron nail','A wooden spoon','A rubber ball'],'Magnets pull on iron. Wood and rubber do not stick to a magnet.'],
  ['shadow','🔦 🧸','Light','Shine a flashlight at a teddy bear. What appears on the wall behind it?',['A shadow','A rainbow','A cloud'],'The bear blocks the light. The dark shape behind it is a shadow.'],
  ['plant','🌱 🪴','Plants','Two plants get water. One is in a dark closet. What is it missing?',['Light','Soil','A bigger name tag'],'Green plants use light to make food. Look for leaves growing toward a window.'],
  ['frog','🥚 → ? → 🐸','Life cycles','What hatches from a frog egg in a pond?',['A tadpole','A caterpillar','A duckling'],'A tadpole swims with a tail. As it grows into a frog, it develops legs.'],
  ['sound','🥁','Sound','What happens to a drum skin when you tap it?',['It vibrates','It melts','It grows'],'A vibration is a quick back-and-forth movement. Vibrations make sound.']
 ],
 world: [
  ['route','🏠 → 🌳 → 🏫','Map walk','Walk from home to school. What do you pass on the way?',['A tree','A shop','A lake'],'The tree is between home and school. The arrows show your route.'],
  ['library','📚','Our community','Where can you borrow a book and bring it back?',['The library','The bakery','The fire station'],'Libraries share books. Returning a book lets someone else read it.'],
  ['past','📷','History','How could you find out what your street looked like 50 years ago?',['Find an old photo','Check today’s weather','Draw a future car'],'An old photo is a clue about the past. Historians use clues like this.'],
  ['key','🟦 = 💧   🟩 = 🌳','Map keys','Your map shows a blue square. What does it stand for?',['Water','Trees','A road'],'A map key explains the symbols. Blue means water on this map.'],
  ['vote','⚽ 3     🏀 5','Voting','Everyone votes once. Soccer gets 3 votes and basketball gets 5. Which game won?',['Basketball','Soccer','It’s a tie'],'Basketball got more votes. A vote is one way a group can choose together.'],
  ['island','🏝️','Land and water','What do we call land with water all around it?',['An island','A lake','A river'],'An island has water all around it. A lake has land all around it.']
 ]
};
function renderDiscoveries() {
 const p = P(), list = discoveries[TAB], name = TAB === 'science' ? 'Science' : 'Our World';
 const count = list.filter(([id]) => p.discovered[id]).length;
 $('view').innerHTML = `<div class="row"><h2>${name}</h2><b>${count} of ${list.length} explored</b></div>
 <div class="bar"><span style="width:${100*count/list.length}%"></span></div>
 <div class="exploreGrid">${list.map(([id,pic,title],i) => `<button data-explore="${i}"><span aria-hidden="true">${pic}</span>${p.discovered[id] ? '✓ ' : ''}${title}</button>`).join('')}</div>`;
 $('view').querySelectorAll('[data-explore]').forEach(b => b.onclick = () => explore(+b.dataset.explore));
}
function explore(index) {
 const p = P(), list = discoveries[TAB];
 const [id,pic,title,question,answers,why] = list[index];
 const order = [0,1,2], first = R(0,2);
 [order[0],order[first]] = [order[first],order[0]];
 show(`<div class="row"><button class="back" id="closeCard">Back</button><b>${title}</b><button class="say" id="readCard" aria-label="Read aloud">${SPK}</button></div>
 <div class="discoveryPic" aria-hidden="true">${pic}</div><h2>${question}</h2>
 <div id="cardAnswers">${order.map(i => `<button class="big alt" data-option="${i}">${answers[i]}</button>`).join('')}</div>
 <p role="status" id="explain"></p><button class="big go" id="nextCard" hidden>${index+1===list.length?'Done':'Next discovery'}</button>`);
 $('closeCard').onclick = hide;
 $('readCard').onclick = () => speak(question+' '+order.map(i => answers[i]).join('. ')+'. '+$('explain').textContent);
 $('nextCard').onclick = () => index+1===list.length ? hide() : explore(index+1);
 $('cardAnswers').onclick = e => {
  const b = e.target.closest('[data-option]'); if (!b || b.disabled) return;
  if (+b.dataset.option !== 0) {
   b.disabled = true; $('explain').textContent = 'Take another look. Try a different answer.'; return;
  }
  p.discovered[id] = Date.now(); save(); sfx.ok();
  $('cardAnswers').innerHTML = `<b>✓ ${answers[0]}</b>`;
  $('explain').textContent = why; $('nextCard').hidden = false; $('nextCard').focus();
  renderDiscoveries();
 };
}
function render() {
 document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === TAB)); drawTabs();
 if (TAB === 'math') renderMath(); else if (TAB === 'read') renderRead(); else if (discoveries[TAB]) renderDiscoveries(); else if (TAB === 'closet') renderShop(true); else renderShop(false);
 if (TAB !== 'math' && TAB !== 'read') enter(TAB); scrollHint(); drawBuddy();
}
/* Category rows that scroll sideways fade at the edge, so kids can tell there's more. */
function scrollHint() { document.querySelectorAll('#view .cats').forEach(c => { const f = () => c.classList.toggle('more', c.scrollLeft + c.clientWidth < c.scrollWidth - 4); c.onscroll = f; f(); }); }

/* ---------------- math: menu ---------------- */
const ICONS = {
 adv: '<svg viewBox="0 0 64 64"><path d="M4 54 L22 22 L32 36 L42 18 L60 54Z" fill="#fff" opacity=".9"/><path d="M42 18 V4 L54 8 L42 12" fill="#ffd84a" stroke="#fff" stroke-width="2"/><path d="M14 54 Q24 44 34 50 T56 46" stroke="#ffd84a" stroke-width="3" stroke-dasharray="4 4" fill="none"/></svg>',
 les: '<svg viewBox="0 0 64 64"><rect x="6" y="10" width="52" height="36" rx="5" fill="#fff"/><rect x="10" y="14" width="44" height="28" rx="3" fill="#1d6b45"/><text x="32" y="35" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="Baloo 2,Arial">2+3</text><path d="M20 46 L14 58 M44 46 L50 58" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>',
 tri: '<svg viewBox="0 0 64 64"><circle cx="32" cy="36" r="22" fill="#fff"/><circle cx="32" cy="36" r="17" fill="none" stroke="#5b3fd0" stroke-width="3"/><path d="M32 36 V24 M32 36 L40 40" stroke="#5b3fd0" stroke-width="4" stroke-linecap="round"/><rect x="27" y="6" width="10" height="7" rx="2" fill="#fff"/></svg>',
 pra: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#fff"/><circle cx="32" cy="32" r="18" fill="#ff5a5f"/><circle cx="32" cy="32" r="10" fill="#fff"/><circle cx="32" cy="32" r="4" fill="#ff5a5f"/></svg>'
};
function prizeTrail(p) {
 const won = UBER.v(p), left = UBER.goal - won;
 return `<button class="prizeTrail" data-mv="trophies">
  <svg viewBox="-70 -122 140 132" aria-hidden="true">${A.pet('phoenix')}</svg>
  <span class="prizeText"><b>Super prizes</b><span>Rainbow Phoenix + Galaxy Champion outfit</span></span>
  <span class="trackText"><b>${left ? left + (left === 1 ? ' trophy to go!' : ' trophies to go!') : 'You unlocked them!'}</b>
  <span class="rail" aria-hidden="true" style="--progress:${100*won/UBER.goal}%"><span></span><i>★</i></span>
  <span>${won} of ${UBER.goal} trophies</span></span>
  <span class="seeGoals">See trophies ›</span></button>`;
}
function dailyPick(p) {
 const date = new Date(), midnight = date.setHours(0,0,0,0);
 const done = Object.values(p.discovered).some(d => d >= midnight) || p.log.some(q => q.d >= midnight) || p.rd.log.some(q => q.d >= midnight);
 return `<div class="pickDay"><b>${done ? '✓ You practised today!' : 'Today’s pick'}</b>
  <button data-pick="math">1 math problem</button>
  <button data-pick="read">1 reading question</button>
  <button data-pick="lesson">Try a lesson</button></div>`;
}
function finishPick() {
 stopRun(); RD = null; TAB = 'math'; MV = 'menu';
 save(); drawScene(); drawTop(); render(); window.scrollTo(0, 0);
}
function renderMath() {
 const p = P(); if (!p) return;
 enter('math:' + MV); drawBuddy();
 if (MV === 'run' && RUN) return renderRun();
 if (MV === 'lessons') return renderLessons();
 if (MV === 'trial') return renderTrialPick();
 if (MV === 'adv') return renderMap();
 if (MV === 'skills') return renderSkills();
 if (MV === 'trophies') return renderTrophies();
 $('scene').parentElement.dataset.hello = 'Hi, ' + p.name + '!';
 const d = dayInfo(p), nx = nextStep(p), f = freshOf(p), top = p.level >= M.L.length - 1;
 $('view').innerHTML = `${f.length ? `<button class="newprize" data-findnew><span class="gi">\ud83c\udf81</span><span><b>You got ${f.length === 1 ? 'a new prize' : f.length + ' new prizes'}!</b><span>Tap to find ${f.length === 1 ? 'it' : 'them'}</span></span></button>` : ''}
 <div class="next quest"><div class="row"><span class="tag">Level ${p.level + 1}</span><b>${esc(M.L[p.level].n)}</b><button class="say" id="saynext" aria-label="Read it to me">${SPK}</button></div>
 <h2 id="quest-title">${esc(nx.title)}</h2>
 <p>${nx.sg?.kind === 'place' && !p.placed ? 'Try a few questions to get started.' : esc(nx.why)}</p>
 <button class="go-next" data-next aria-describedby="quest-title">Let’s play!</button>
 ${top ? '' : `<div class="path">${starsHTML(nx.got, 5)}<span>To Level ${p.level + 2}</span><button class="treasureLink" aria-label="Today's treasure chest, ${Math.min(d.n, GOAL)} of ${GOAL} questions"></button></div>`}</div>
 ${prizeTrail(p)}
 ${dailyPick(p)}
 <div class="lbl">More ways to play</div>
 <div class="modes">
  <button class="mode m-adv" data-mv="adv">${ICONS.adv}<b>Adventure</b><span>Beat stages and boss battles</span></button>
  <button class="mode m-les" data-mv="lessons">${ICONS.les}<b>Lessons</b><span>Learn it step by step</span></button>
  <button class="mode m-tri" data-mv="trial">${ICONS.tri}<b>Timed Trial</b><span>60 seconds. Beat your best!</span></button>
  <button class="mode m-pra" data-mv="practice">${ICONS.pra}<b>Practice</b><span>Gets harder as you get better</span></button>
 </div>
 <button class="skillsb" data-mv="skills"><b>My skills</b><span>${(() => { const L = skillList(p), st = L.filter(s => s.st === 'star').length; return `${st} of ${L.length} super stars`; })()}</span></button>
 <div class="daily dup" id="treasure"><div class="row"><b>Today's treasure chest</b><span class="mute" style="margin-left:auto">${Math.min(d.n, GOAL)} of ${GOAL} questions</span></div><div class="bar"><span style="width:${Math.min(100, d.n / GOAL * 100)}%"></span></div>${d.open ? '<span class="mute">Opened today. Come back tomorrow for a new one!</span>' : ''}</div>`;
 setTimeout(maybeTrophy, 400);
}
$('view').addEventListener('click', e => {
 const b = e.target.closest('button'); if (!b) return;
 if (b.classList.contains('treasureLink')) return $('chestgo') ? openChest() : $('treasure').scrollIntoView({block:'center'});
 if (b.dataset.pick === 'math') return startRun({mode:'practice', daily:true});
 if (b.dataset.pick === 'read') return rdStart({mode:'practice', daily:true});
 if (b.dataset.pick === 'lesson') return startRun({mode:'lesson', level:P().level});
 if (b.dataset.mv) { const v = b.dataset.mv; if (v === 'practice') startRun({mode: 'practice'}); else { MV = v; renderMath(); } return; }
 if (b.dataset.menu !== undefined) { stopRun(); MV = 'menu'; drawScene(); renderMath(); return; }
 const p = P();
 if (b.dataset.next !== undefined) { const sg = nextStep(p).sg; if (!sg) return startRun({mode: 'practice'}); if (sg.kind === 'place') return placeIntro(); startRun(sg.kind === 'drill' ? {mode: 'lesson', level: sg.lv, drill: true} : {mode: 'lesson', level: sg.lv}); return; }
 if (b.dataset.findnew !== undefined) return findNew();
 if (b.id === 'saynext') { const nx = nextStep(p); speak(`Your next step: ${nx.title}. ${nx.why}`); return; }
 if (b.dataset.sg !== undefined) { const lv = +b.dataset.sg; if (b.dataset.kind === 'place') return placeIntro(); startRun(b.dataset.kind === 'drill' ? {mode: 'lesson', level: lv, drill: true} : {mode: 'lesson', level: lv}); return; }
 if (b.dataset.sk !== undefined) { const lv = +b.dataset.sk; startRun(b.dataset.how === 'learn' ? {mode: 'lesson', level: lv} : {mode: 'lesson', level: lv, drill: true}); return; }
 if (b.id === 'qmode' && RUN) { const r = RUN; r.quick = !r.quick; tone(r.quick ? 880 : 520, .1, 'triangle'); sayIt(r.quick ? 'Quick mode! Just answer.' : 'Games on!');
  if (r.q && r.attempt === 1 && !r.lock && !r.hint && r.phase !== 'learn') { const m = mechFor(r, r.q); if (m !== r.mech) { r.mech = m; if (m) delete r.q.story; r.massist = null; r.assist = !!m && r.results.length > 0 && r.results[r.results.length - 1] < 2; } renderRun(); } else renderRun(); return; }
 if (b.id === 'sayq') { speak(RUN && RUN.q ? (RUN.phase === 'learn' ? lessonSpeech() : RUN.hint ? hintSpeech() : RUN.mech ? RUN.say : M.say(RUN.q)) : ''); return; }
});

/* ---------------- math: runs (one engine for all four modes) ---------------- */
let RUN = null, TIMER = 0;
const WORLDS = [
 {n: 'Apple Meadow', c: '#3f9a33', levels: [0, 1, 2, 3, 4, 5], bossLv: [2, 3, 4, 5], boss: {pet: 'bear', n: 'Grumpy Bear', gift: 'neck:medal'}},
 {n: 'Sunny Beach', c: '#1689c8', levels: [6, 7, 8, 9, 10, 11], bossLv: [6, 7, 8, 9, 10], boss: {pet: 'monkey', n: 'Cheeky Monkey', gift: 'head:crown'}},
 {n: 'Snowy Peaks', c: '#4f78b0', levels: [12, 13, 14, 15, 16, 17], bossLv: [13, 14, 15, 16, 17], boss: {pet: 'penguin', n: 'Ice Penguin King', gift: 'pet:penguin'}},
 {n: 'Star Space', c: '#4a2fa8', levels: [18, 19, 20, 21, 22, 23], bossLv: [18, 19, 20, 21, 22], boss: {pet: 'dragon', n: 'Star Dragon', gift: 'pet:dragon'}}
];
function startRun(cfg) {
 stopRun(); const p = P();
 RUN = Object.assign({i: 0, results: [], score: 0, missed: [], attempt: 1, coins: 0}, cfg);
 if (RUN.mode === 'practice') RUN.level = p.level;
 if (RUN.mode === 'lesson') { if (RUN.drill) { RUN.total = 8; RUN.phase = 'try'; } else { RUN.total = 5; RUN.phase = 'learn'; RUN.les = T.lesson(RUN.level); RUN.q = RUN.les.q; RUN.step = 0; } }
 if (RUN.mode === 'adv') { const W = WORLDS[RUN.w]; if (RUN.boss) { RUN.total = 10; RUN.need = 7; RUN.hp = 7; } else { RUN.total = 6; RUN.need = 4; RUN.level = W.levels[RUN.s]; }
  // Quick mode: a stage already won with 3 stars replays as quick answers. A miss brings the game back for the next one.
  RUN.canQuick = (p.adv[RUN.w + '-' + (RUN.boss ? 'b' : RUN.s)] || 0) >= 3 && (RUN.boss ? W.bossLv : [RUN.level]).some(lv => MECH[lv] && MECH[lv].some(k => k !== 'tap')); RUN.quick = RUN.canQuick; }
 if (RUN.mode === 'place') { RUN.tries = 0; RUN.good = 0; }
 MV = 'run';
 if (RUN.mode === 'trial') { RUN.ends = performance.now() + 60000; TIMER = setInterval(trialTick, 200); }
 if (RUN.phase !== 'learn') nextQ(); else renderRun();
 drawBuddy();
 if (p.auto && !S.mute && RUN.phase === 'learn') setTimeout(() => speak(lessonSpeech()), 300);
}
function stopRun() { clearInterval(TIMER); TIMER = 0; if (RUN) RUN.dead = true; RUN = null; try { speechSynthesis.cancel(); } catch (e) {} }
function nextQ() {
 const r = RUN, p = P(); if (!r) return;
 if (r.daily && r.results.length) return finishPick();
 let q = null;
 if (r.mode === 'practice') { r.level = p.level; r.since = (r.since || 0) + 1; const k = p.retry.findIndex(x => x.at <= r.since && x.q.level === p.level); if (k > -1) { q = p.retry.splice(k, 1)[0].q; q.again = 1; }
  // mixed review: every 5th question, bring back an older skill that is due a check-up or still shaky
  else if (r.since % 5 === 0 && p.level > 0) { const due = skillList(p).filter(s => s.lv < p.level && (p.weak[s.lv] || /check|help|close|slow|passed|fresh/.test(s.st))); if (due.length) { q = M.gen(pick(due).lv); q.review = 1; } } }
 if (!q) { let n = 0; do { const lv = r.mode === 'adv' && r.boss ? pick(WORLDS[r.w].bossLv) : r.level; q = M.gen(lv); } while (r.q && q.t === r.q.t && q.x === r.q.x && q.y === r.q.y && ++n < 25); }
 if (r.mode === 'trial' || r.mode === 'place') delete q.story;
 r.q = q; r.err = null; r.attempt = 1; r.helped = false; r.hint = false; r.lock = false; r.buf = ''; r.start = performance.now(); r.choices = M.L[q.level].k === 'c' ? M.choices(q) : null;
 r.mech = mechFor(r, q); if (r.mech) delete q.story; r.massist = null;
 r.assist = !!r.mech && r.results.length > 0 && r.results[r.results.length - 1] < 2;
 renderRun();
 if (p.auto && !S.mute && r.mode !== 'trial') speak(r.mech ? r.say : M.say(q));
}
function lessonSpeech() { const r = RUN, L = r.les, st = L.steps[r.step]; return (r.step === 0 ? L.goal + ' ' : '') + st.t.join(' ') + (r.step === L.steps.length - 1 && L.tip ? ' ' + L.tip : ''); }
function hintSpeech() { const h = M.hint(RUN.q); return h.lines.join(' ') + ` The answer is ${RUN.q.a}.`; }
/* ---------------- hands-on lesson steps ----------------
   The child does the step (taps blocks, counts tens, builds a number); Next appears when it's done.
   Tens are blue sticks and ones are orange blocks, and the written digits use the same colors. */
const sayIt = t => { if (!S.mute) speak(t); };
const rodH = (lit, lab, i) => `<button class="rod ${lit ? 'lit' : ''}" ${i !== undefined ? `data-i="${i}"` : 'tabindex="-1"'} aria-label="a ten">${lab !== undefined ? `<span class="lab">${lab}</span>` : ''}${'<i></i>'.repeat(10)}</button>`;
const oneH = (lit, lab, i) => `<button class="one ${lit ? 'lit' : ''}" ${i !== undefined ? `data-i="${i}"` : 'tabindex="-1"'} aria-label="a one">${lab !== undefined ? `<span class="lab">${lab}</span>` : ''}</button>`;
const pvNum = (x, y) => x ? `<span class="pv"><b class="tn">${x}</b><b class="on">${y}</b></span>` : `<span class="pv"><b class="on">${y}</b></span>`;
const pvLab = (x, y) => `<div class="pvl">${pvNum(x, y)}<div class="pvw">${x ? '<span class="tn">tens</span>' : ''}<span class="on">ones</span></div></div>`;
function drawAct(a, el, done) {
 const pl = M.pl;
 if (a.k === 'bundle') {
  const n = 10 + a.y, cells = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 10; c++) cells.push([c, r]);
  for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const home = cells.slice(0, n).map(([c, r]) => [4 + c * 9.4 + (Math.random() * 2 - 1), 50 + r * 24 + (Math.random() * 4 - 2)]);
  el.innerHTML = `<div class="bundle"><div class="tray"><span>Tray: 10</span></div>${home.map(([x, y], i) => `<button class="cube" data-i="${i}" style="left:${x}%;top:${y}%" aria-label="block"></button>`).join('')}</div><div class="count" id="acnt">Tap a block!</div>`;
  let put = 0;
  el.querySelectorAll('.cube').forEach(b => b.onclick = () => {
   if (b.dataset.in || put >= 10) { if (put >= 10 && !b.dataset.in) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); } return; }
   b.dataset.in = 1; b.style.left = (10 + put * 8) + '%'; b.style.top = '9%'; put++;
   tone(330 + put * 40, .12, 'triangle'); sayIt(String(put)); $('acnt').textContent = `${put} in the tray`;
   if (put === 10) setTimeout(() => {
    el.querySelector('.bundle').classList.add('made'); sfx.up(); fx('star', 158, 120, 6);
    $('acnt').innerHTML = `<b>10 ones make 1 ten!</b><br>1 ten and ${pl(a.y, 'one', 'ones')} left. That's ${pvNum(1, a.y)}`;
    sayIt(`10 ones make 1 ten! 1 ten and ${a.y} ${a.y === 1 ? 'one' : 'ones'}. That's ${10 + a.y}.`); done();
   }, 350);
  });
  return;
 }
 if (a.k === 'tens' || a.k === 'ones') {
  const tensMode = a.k === 'tens';
  el.innerHTML = `<div class="pvrow"><div class="rods">${Array.from({length: a.x}, (_, i) => tensMode ? rodH(false, undefined, i) : rodH(true, (i + 1) * 10)).join('')}</div>${tensMode ? '' : `<div class="ones">${Array.from({length: a.y}, (_, i) => oneH(false, undefined, i)).join('')}</div>`}</div><div class="count" id="acnt">${tensMode ? 'Tap a ten!' : `We have ${a.x * 10}. Tap a one!`}</div>`;
  let n = 0; const total = tensMode ? a.x : a.y;
  el.querySelectorAll(tensMode ? '.rod[data-i]' : '.one[data-i]').forEach(b => b.onclick = () => {
   if (b.classList.contains('lit')) return;
   n++; b.classList.add('lit'); b.insertAdjacentHTML('afterbegin', `<span class="lab">${tensMode ? n * 10 : a.x * 10 + n}</span>`); tone(tensMode ? 300 + n * 60 : 600 + n * 40, .12, 'triangle');
   if (tensMode) { $('acnt').textContent = `${pl(n, 'ten', 'tens')} = ${n * 10}`; sayIt(`${n} ${n === 1 ? 'ten' : 'tens'}. ${n * 10}!`); }
   else { $('acnt').textContent = String(a.x * 10 + n); sayIt(String(a.x * 10 + n)); }
   if (n === total) setTimeout(() => {
    if (tensMode) { $('acnt').innerHTML = `<b>${pl(a.x, 'ten', 'tens')} is ${a.x * 10}!</b>`; sayIt(`${a.x} tens is ${a.x * 10}!`); }
    else { $('acnt').innerHTML = `<b>${pl(a.x, 'ten', 'tens')} and ${pl(a.y, 'one', 'ones')} is</b> ${pvNum(a.x, a.y)}`; sayIt(`${a.x} tens and ${a.y} ${a.y === 1 ? 'one' : 'ones'} is ${a.x * 10 + a.y}!`); }
    sfx.ok(); done();
   }, 500);
  });
  return;
 }
 if (a.k === 'tapcount') {
  el.innerHTML = tapApples(a.n) + '<div class="count" id="acnt">Tap an apple!</div>'; setTimeout(() => cue(el.querySelector('.apl'), 'lesson'), 0);
  let fin = false;
  wireTap(el, {count: n => { $('acnt').textContent = String(n); if (n === a.n && !fin) { fin = true; setTimeout(() => { $('acnt').innerHTML = `<b>${a.n}!</b> You counted every apple, one time each.`; sfx.ok(); done(); }, 450); } }, dup: () => { $('acnt').textContent = 'You already counted that one!'; }});
  return;
 }
 if (a.k === 'howmany') {
  const opts = [...new Set([a.n - 1, a.n, a.n + 1].filter(v => v > 0))].sort(() => Math.random() - .5);
  el.innerHTML = tapApples(a.n, {num: 1}) + `<div class="choices" id="hm">${opts.map(v => `<button data-v="${v}">${v}</button>`).join('')}</div><div class="count" id="acnt">How many apples?</div>`;
  $('hm').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return;
   if (+b.dataset.v === a.n) { b.classList.add('right'); el.querySelectorAll('#hm button').forEach(z => { z.disabled = true; }); $('acnt').innerHTML = `<b>Yes! The last number is ${a.n}, so there ${a.n === 1 ? 'is 1 apple' : `are ${a.n} apples`}.</b>`; sayIt(`Yes! The last number is ${a.n}.`); sfx.ok(); done(); }
   else { b.classList.add('x'); b.disabled = true; sfx.no(); const all = el.querySelectorAll('.apl'); all[all.length - 1].classList.add('glow'); $('acnt').textContent = 'Look at the last apple. What number is on it?'; }
  };
  return;
 }
 if (a.k === 'fill') { // the child decides when to stop, then checks: stopping at the right number is the skill
  let fin = false;
  mBasket(el, a.n, a.n <= 5 ? 8 : 12, {assist: true, frozen: () => fin, check: v => { if (fin) return;
   if (v === a.n) { fin = true; $('bcnt').innerHTML = `<b>Yes! ${M.pl(a.n, 'apple', 'apples')} in the basket.</b>`; sayIt(`Yes! ${a.n} in the basket!`); sfx.ok(); fx('star', 158, 120, 6); $('mdone').disabled = true; done(); }
   else { sfx.no(); $('bcnt').textContent = v > a.n ? `That's too many! Tap an apple in the basket to take it out.` : `Not enough yet. We need ${a.n}.`; sayIt(v > a.n ? 'Too many!' : 'Not enough yet!'); }
  }});
  return;
 }
 if (a.k === 'show') {
  el.innerHTML = `<div class="pvrow"><div class="rods">${Array.from({length: a.x}, () => rodH(true)).join('')}</div><div class="ones">${Array.from({length: a.y}, () => oneH(true)).join('')}</div></div>${pvLab(a.x, a.y)}`;
  done(); return;
 }
 if (a.k === 'build') {
  const T0 = a.target; let x = 0, y = 0, moves = 0, won = false;
  el.innerHTML = `<div class="target">Build <b>${T0}</b></div><div class="pvrow" id="bset"></div><div id="bnum"></div><div class="bbtns"><button class="addt" data-b="t+">+ ten</button><button class="addo" data-b="o+">+ one</button><button class="sub" data-b="t-">\u2212 ten</button><button class="sub" data-b="o-">\u2212 one</button></div><div class="count" id="acnt"></div>`;
  const draw = () => { $('bset').innerHTML = `<div class="rods">${Array.from({length: x}, () => rodH(true)).join('')}</div><div class="ones">${Array.from({length: y}, () => oneH(true)).join('')}</div>`; $('bnum').innerHTML = pvLab(x, y); };
  draw();
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
   if (won) return; const k = b.dataset.b; moves++;
   if (k === 't+') { if (x >= 9) return; x++; } if (k === 't-') { if (!x) return; x--; } if (k === 'o-') { if (!y) return; y--; }
   if (k === 'o+') { y++; if (y === 10) { y = 0; x++; draw(); $('acnt').innerHTML = '<b>10 ones make a ten!</b>'; sayIt('10 ones make a ten!'); tone(880, .15, 'triangle'); } }
   draw(); tone(k[1] === '+' ? 660 : 440, .08, 'triangle');
   const v = x * 10 + y;
   if (v === T0) { won = true; sfx.win(); fx('star', 158, 120, 10); kidAct('jump'); $('acnt').innerHTML = `<b>Yes! ${T0} is ${pl(x, 'ten', 'tens')} and ${pl(y, 'one', 'ones')}.</b>`; sayIt(`Yes! ${T0} is ${x} ${x === 1 ? 'ten' : 'tens'} and ${y} ${y === 1 ? 'one' : 'ones'}!`); el.querySelectorAll('[data-b]').forEach(z => { z.disabled = true; }); done(); return; }
   if (y !== 0 || k !== 'o+') sayIt(String(v));
   if (moves >= 5) $('acnt').innerHTML = `Hint: ${T0} is <b class="tn">${Math.floor(T0 / 10)} tens</b> and <b class="on">${T0 % 10} ones</b>.`;
  });
  return;
 }
 done();
}
/* ---------------- hands-on tasks ----------------
   Early skills are done with things kids can touch instead of picking an answer: fill a basket,
   hop a number path, feed the birds, pack tens and ones on a boat. They run in Adventure and in a
   lesson's "Let me try!" part, so kids practise the same way the lesson taught. Practice and Timed
   Trial stay quick-answer, for speed. Every task still ends in submit(value), so coins, second tries,
   hints and skill tracking work the same. After a miss, the next task (and the second try) turns on
   a helper: numbers on the basket, a hop counter, the number built so far. */
const MECH = {0: ['tap', 'basket'], 1: ['tap', 'basket'], 2: ['hop'], 3: ['feed'], 4: ['hop'], 5: ['hop'], 6: ['tray'], 7: ['twins'], 8: ['crab'], 9: ['crab'], 10: ['tray'], 11: ['build'], 12: ['chart'], 13: ['chart'], 14: ['slide'], 15: ['fort'], 16: ['fort'], 17: ['fort'], 18: ['cargo'], 19: ['ufo'], 20: ['ufo'], 21: ['ufo'], 22: ['share'], 23: ['mixed']};
const MECH_N = {basket: ['Apple Basket', '\u{1F9FA}'], hop: ['Bunny Hop', '\u{1F430}'], feed: ['Hungry Birds', '\u{1F426}'], build: ['Pack the Boat', '\u26F5'], tray: ['Shell Tray', '\u{1F41A}'], twins: ['Twin Pools', '\u2B50'], crab: ['Crab Walk', '\u{1F980}'], chart: ['Penguin Jumps', '\u{1F427}'], slide: ['Sled Ride', '\u{1F6F7}'], fort: ['Ice Fort', '\u{1F9CA}'], cargo: ['Rocket Cargo', '\u{1F4E6}'], ufo: ['UFO Rows', '\u{1F6F8}'], share: ['Share the Stars', '\u{1F680}'], mixed: ['Space Mix', '\u{1F30C}']};
const stageMech = lv => (MECH[lv] || []).filter(k => MECH_N[k]).pop();
function mechFor(r, q) {
 if (!(r.mode === 'adv' || r.mode === 'lesson') || q.again || q.review) return null;
 const m = MECH[q.level]; if (!m) return null;
 if (r.mode === 'adv' && r.quick && !(r.results.length && r.results[r.results.length - 1] < 2)) return null; // quick mode, unless the last one was missed
 if (q.level === 23) return {mul: 'ufo', div: 'share', add: 'cargo', sub: 'cargo'}[q.t] || null; // mixed: the game that matches the question
 const k = m[r.results.length % m.length];
 return k === 'tap' ? null : k;
}
const APL = c => `<svg viewBox="0 -5 40 46" aria-hidden="true">${M.pics.apple(20,22,c)}</svg>`;
const aplH = (i, cls = '', c = '#e8413c', num = '') => `<button class="apl ${cls}" data-a="${i}" aria-label="apple">${APL(c)}<span class="n">${num}</span></button>`;
const BIRD = '<svg viewBox="0 0 64 54" aria-hidden="true"><ellipse cx="30" cy="34" rx="21" ry="16" fill="#5aa9e6"/><circle cx="40" cy="22" r="12" fill="#5aa9e6"/><circle cx="44" cy="19" r="3" fill="#1b2440"/><path d="M51 21 L62 25 L51 29Z" fill="#ffb02e" class="beak"/><path d="M14 32 Q2 20 22 24Z" fill="#3b86c6"/><path d="M24 49 v4 M34 49 v4" stroke="#ffb02e" stroke-width="3"/></svg>';
const shake = b => { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); };
/* A row of big apples. Tap one and it gets the next number (and says it), so counting has feedback. */
function tapApples(n, o = {}) {
 const a = Array.from({length: n}, (_, i) => aplH(i, o.cross && i >= n - o.cross ? 'x' : '', o.split !== undefined && i >= o.split ? '#2fb36b' : '#e8413c', o.num ? i + 1 : ''));
 return `<div class="apples" ${o.num ? '' : 'data-tap'}>${a.join('')}</div>`;
}
function wireTap(root, cb = {}) {
 root.querySelectorAll('.apples[data-tap]').forEach(g => {
  let n = 0;
  g.onclick = e => {
   const b = e.target.closest('.apl'); if (!b || b.classList.contains('x') || b.classList.contains('gone')) return;
   if (b.classList.contains('counted')) { shake(b); tone(220, .1, 'triangle'); if (cb.dup) cb.dup(); return; }
   n++; b.classList.add('counted'); b.querySelector('.n').textContent = n; tone(420 + n * 40, .1, 'triangle'); sayIt(String(n)); if (cb.count) cb.count(n, b);
  };
  const rb = g.parentNode.querySelector('.recount');
  if (rb) rb.onclick = () => { n = 0; g.querySelectorAll('.apl.counted').forEach(b => { b.classList.remove('counted'); b.querySelector('.n').textContent = ''; }); sfx.pop(); };
 });
}
/* Apple pictures in questions become tappable (counting, adding and taking away up to 10). */
function tapVis(q) {
 let h = null;
 if (q.t === 'count') h = tapApples(q.x);
 else if (q.t === 'add' && q.level <= 4 && q.a <= 10) h = tapApples(q.a, {split: q.x});
 else if (q.t === 'sub' && q.level <= 5 && q.x <= 10) h = tapApples(q.x, {cross: q.y});
 return h && `<div class="vis tapv">${h}<div class="taprow"><span class="mute">Tap the apples to count</span><button class="recount">Count again</button></div></div>`;
}
/* Fill the basket (a ten frame) with N apples. Tap an apple in the basket to take it back out. */
function mBasket(el, N, total, o) {
 const inB = [], frozen = () => (RUN && RUN.lock) || (o.frozen && o.frozen());
 el.innerHTML = `<div class="tree">${Array.from({length: total}, (_, i) => aplH(i)).join('')}</div><div class="basket ${o.assist ? 'assist' : ''}" id="bsk"></div><div class="count" id="bcnt"></div>${o.check ? '<div class="btns"><button class="big go" id="mdone" disabled>Done!</button></div>' : ''}`;
 const draw = () => {
  $('bsk').innerHTML = Array.from({length: 10}, (_, s) => `<span class="slot"><i>${s + 1}</i>${s < inB.length ? `<button class="apl in" data-b="${s}" aria-label="apple in the basket">${APL('#e8413c')}</button>` : ''}</span>`).join('');
  el.querySelectorAll('.tree .apl').forEach(b => b.classList.toggle('gone', inB.includes(+b.dataset.a)));
  if (o.assist) $('bcnt').textContent = inB.length ? `${M.pl(inB.length, 'apple', 'apples')} in the basket` : 'Tap an apple!';
  if ($('mdone')) $('mdone').disabled = !inB.length;
 };
 el.querySelector('.tree').onclick = e => { const b = e.target.closest('.apl'); if (!b || frozen() || b.classList.contains('gone')) return; if (inB.length >= 10) return shake(b); inB.push(+b.dataset.a); tone(380 + inB.length * 40, .1, 'triangle'); if (o.assist) sayIt(String(inB.length)); draw(); };
 $('bsk').onclick = e => { const b = e.target.closest('.apl'); if (!b || frozen()) return; inB.splice(+b.dataset.b, 1); tone(300, .08, 'triangle'); draw(); };
 if ($('mdone')) $('mdone').onclick = () => o.check(inB.length);
 draw();
 return {assist: () => { o.assist = true; $('bsk').classList.add('assist'); draw(); }};
}
/* Bunny on a number path 0-10: start on x, hop y forward (adding) or back (taking away). */
function mHop(el, q, assist, skin) {
 const crab = skin === 'crab', sled = skin === 'sled';
 const back = q.t === 'sub', r = RUN; let pos = q.x, hops = 0;
 // The path always shows 11 stones. Past 10 it shows the stretch the question needs, so numbers stay big.
 const lo = Math.max(q.x, q.a) <= 10 ? 0 : Math.min(Math.max(q.x, q.a) <= 20 ? 10 : 89, Math.max(0, Math.min(q.x, q.a) - Math.floor((10 - q.y) / 2)));
 const hw = crab ? ['step', 'steps'] : sled ? ['slide', 'slides'] : ['hop', 'hops'];
 el.innerHTML = `<div class="hpath${crab ? ' sand' : sled ? ' ice' : ''}" id="path">${Array.from({length: 11}, (_, i) => `<span class="stone ${lo + i === q.x ? 'start' : ''}" data-v="${lo + i}"><b>${lo + i}</b></span>`).join('')}<div class="bun${crab ? ' crab' : sled ? ' sled' : ''}" id="bun">${crab ? CRAB : sled ? SLED() : `<svg viewBox="-60 -112 120 116">${A.pet('bunny')}</svg>`}</div></div><div class="count" id="hopn"></div><div class="mbtns"><button class="big alt" id="hundo">Undo</button><button class="big hopb" id="hgo">${crab ? (back ? '\u25C0 Step back' : 'Step \u25B6') : sled ? 'Slide \u25B6' : back ? '\u25C0 Hop back' : 'Hop \u25B6'}</button><button class="big go" id="mdone">Here!</button></div>`;
 const draw = () => {
  $('bun').style.left = ((pos - lo + .5) / 11 * 100) + '%';
  el.querySelectorAll('.stone').forEach(s => { const v = +s.dataset.v, k = back ? q.x - v : v - q.x; s.classList.toggle('hopped', k > 0 && k <= hops); s.dataset.h = k > 0 && k <= hops ? k : ''; });
  $('hopn').textContent = assist ? `${M.pl(hops, hw[0], hw[1])} of ${q.y}` : hops ? '\u2022 '.repeat(hops).trim() : `Start on ${q.x}`;
  $('path').classList.toggle('assist', !!assist);
 };
 $('hgo').onclick = () => { if (r.lock) return; const to = pos + (back ? -1 : 1); if (to < lo || to > lo + 10) return shake($('bun')); pos = to; hops++; const b = $('bun'); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); tone(back ? 520 - hops * 30 : 400 + hops * 40, .1, 'triangle'); sayIt(String(pos)); draw(); };
 $('hundo').onclick = () => { if (r.lock || !hops) return; hops--; pos += back ? 1 : -1; tone(300, .08, 'triangle'); draw(); };
 $('mdone').onclick = () => mcheck(pos);
 draw();
 return {assist: () => { assist = true; draw(); }};
}
/* Feed the birds: tap y apples to feed them, then say how many apples are left. */
function mFeed(el, q, assist) {
 const r = RUN; let fed = 0;
 el.innerHTML = `<div class="birds">${Array.from({length: q.y}, () => `<span class="bird">${BIRD}</span>`).join('')}</div><div class="apples feed">${Array.from({length: q.x}, (_, i) => aplH(i)).join('')}</div><div class="count" id="bcnt"></div><div id="fch"></div>`;
 const g = el.querySelector('.feed');
 const ask = () => {
  if (RUN !== r || r.hint) return;
  r.say = 'How many apples are left?'; $('qq').innerHTML = '<div class="q sm mq">How many apples are <b>left</b>?</div>'; sayIt(r.say);
  g.onclick = null; g.setAttribute('data-tap', ''); wireTap(el);
  if (assist) num();
  $('fch').innerHTML = `<div class="choices" id="ch">${M.choices(q).map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>`;
  $('ch').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) mcheck(+b.dataset.v, b); };
 };
 const num = () => { let n = 0; g.querySelectorAll('.apl:not(.gone)').forEach(b => { b.classList.add('counted'); b.querySelector('.n').textContent = ++n; }); };
 g.onclick = e => {
  const b = e.target.closest('.apl'); if (!b || r.lock || b.classList.contains('gone')) return;
  if (fed >= q.y) { shake(b); $('bcnt').textContent = 'The birds are full!'; return; }
  b.classList.add('gone'); el.querySelectorAll('.bird')[fed].classList.add('fed'); fed++; tone(500 + fed * 50, .1, 'triangle'); sayIt(String(fed));
  $('bcnt').textContent = fed < q.y ? `${M.pl(fed, 'bird', 'birds')} fed` : 'The birds are full! Count what’s left.';
  if (fed === q.y) setTimeout(ask, 600);
 };
 if (!q.y) setTimeout(ask, 50);
 return {assist: () => { assist = true; if (fed === q.y) num(); }};
}
/* Pack a number on the boat with tens (blue sticks) and ones (orange blocks), then check. */
function mBuild(el, q, assist) {
 const r = RUN; let x = 0, y = 0;
 el.innerHTML = `<div class="sea"><div class="boat"><div class="pvrow" id="bset"></div></div></div><div id="bnum"></div><div class="bbtns"><button class="addt" data-b="t+">+ ten</button><button class="addo" data-b="o+">+ one</button><button class="sub" data-b="t-">\u2212 ten</button><button class="sub" data-b="o-">\u2212 one</button></div><div class="count" id="acnt"></div><div class="btns"><button class="big go" id="mdone">Check!</button></div>`;
 const draw = () => {
  $('bset').innerHTML = `<div class="rods">${Array.from({length: x}, () => rodH(true)).join('')}</div><div class="ones">${Array.from({length: y}, () => oneH(true)).join('')}</div>`;
  $('bnum').innerHTML = assist ? pvLab(x, y) : '';
  if (assist) $('acnt').innerHTML = `${q.a} is <b class="tn">${M.pl(Math.floor(q.a / 10), 'ten', 'tens')}</b> and <b class="on">${M.pl(q.a % 10, 'one', 'ones')}</b>.`;
 };
 el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
  if (r.lock) return; const k = b.dataset.b;
  if (k === 't+') { if (x >= 9) return; x++; } if (k === 't-') { if (!x) return; x--; } if (k === 'o-') { if (!y) return; y--; }
  if (k === 'o+') { if (x >= 9 && y >= 9) return; y++; if (y === 10) { y = 0; x++; sayIt('10 ones make a ten!'); tone(880, .15, 'triangle'); } }
  tone(k[1] === '+' ? 660 : 440, .08, 'triangle'); draw();
 });
 $('mdone').onclick = () => mcheck(x * 10 + y);
 draw();
 return {assist: () => { assist = true; draw(); }};
}
/* ---------------- Sunny Beach hands-on games ---------------- */
const SHELL = c => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 C9 8 3 18 6 31 Q20 38 34 31 C37 18 31 8 20 5Z" fill="${c}"/><path d="M20 7 V34 M13 9 L10 32 M27 9 L30 32 M8 17 L7 29 M32 17 L33 29" stroke="rgba(0,0,0,.18)" stroke-width="2" fill="none"/><rect x="15" y="31" width="10" height="5" rx="2" fill="${c}"/></svg>`;
const STAR = c => `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L25 15 L38 16 L28 25 L31 38 L20 31 L9 38 L12 25 L2 16 L15 15Z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="1.5" stroke-linejoin="round"/><circle cx="17" cy="19" r="1.6" fill="#1b2440"/><circle cx="23" cy="19" r="1.6" fill="#1b2440"/><path d="M17 24 Q20 26.5 23 24" stroke="#1b2440" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
const CRAB = '<svg viewBox="0 0 120 100" aria-hidden="true"><g stroke="#c2321f" stroke-width="5" stroke-linecap="round" fill="none"><path d="M30 62 L14 72 M32 70 L18 84 M90 62 L106 72 M88 70 L102 84"/><path d="M38 50 L24 34 M82 50 L96 34"/><path d="M48 44 V30 M72 44 V30"/></g><ellipse cx="60" cy="62" rx="34" ry="24" fill="#ef5a3c"/><ellipse cx="52" cy="54" rx="10" ry="6" fill="#fff" opacity=".3"/><circle cx="48" cy="26" r="8" fill="#fff"/><circle cx="72" cy="26" r="8" fill="#fff"/><circle cx="49" cy="27" r="4" fill="#1b2440"/><circle cx="73" cy="27" r="4" fill="#1b2440"/><path d="M50 70 Q60 78 70 70" stroke="#7a1d10" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#ef5a3c"><path d="M14 30 a12 12 0 1 1 18 -6 l-8 2 l6 -8 z"/><path d="M106 30 a12 12 0 1 0 -18 -6 l8 2 l-6 -8 z"/></g></svg>';
/* Shell tray: x shells are already in the ten frame(s). Add shells until there are y. Answer: how many were added. */
function mTray(el, q, assist) {
 const r = RUN, cap = q.y > 10 ? 20 : 10; let add = 0;
 el.innerHTML = `<div class="shtrays${assist ? ' assist' : ''}" id="shtray"></div><div class="count" id="tcnt"></div><div class="mbtns"><button class="big alt" id="tundo">Take one out</button><button class="big shb" id="tadd">+ Shell</button><button class="big go" id="mdone">Done!</button></div>`;
 const draw = () => {
  let h = '';
  for (let f = 0; f < cap / 10; f++) {
   h += '<div class="shtray">';
   for (let s = f * 10; s < f * 10 + 10; s++) {
    const st = s < q.x ? 'have' : s < q.x + add ? 'new' : (assist && s < q.y ? 'want' : '');
    h += `<span class="tslot ${st}${st === 'new' && s === q.x + add - 1 ? ' last' : ''}" data-s="${s}">${st === 'have' ? SHELL('#f6a6b8') : st === 'new' ? SHELL('#ffb02e') + `<i>${s - q.x + 1}</i>` : ''}</span>`;
   }
   h += '</div>';
  }
  $('shtray').innerHTML = h;
  $('tcnt').innerHTML = assist ? `${q.x} + <b>${add}</b> = ${q.x + add}${q.x + add < q.y ? `. We need ${q.y}.` : q.x + add === q.y ? '. That makes ' + q.y + '!' : `. That is more than ${q.y}.`}` : add ? `${M.pl(add, 'shell', 'shells')} added` : `${M.pl(q.x, 'shell', 'shells')} in the tray`;
  $('shtray').classList.toggle('assist', !!assist);
 };
 const more = () => { if (r.lock) return; if (q.x + add >= cap) return shake($('shtray')); add++; tone(400 + add * 40, .1, 'triangle'); sayIt(String(add)); draw(); };
 $('tadd').onclick = more;
 $('tundo').onclick = () => { if (r.lock || !add) return; add--; tone(300, .08, 'triangle'); draw(); };
 $('shtray').onclick = e => { const s = e.target.closest('.tslot'); if (!s || r.lock) return; if (s.classList.contains('new')) { add--; tone(300, .08, 'triangle'); draw(); } else if (!s.classList.contains('have')) more(); };
 $('mdone').onclick = () => mcheck(add);
 draw();
 return {assist: () => { assist = true; draw(); }};
}
/* Twin pools (doubles): x starfish in one pool. Put the same number in the other pool, then say how many in all. */
function mTwins(el, q, assist) {
 const r = RUN; let n = 0, asked = false;
 el.innerHTML = `<div class="pools"><div class="pool" id="pl"></div><div class="pool mine" id="pr"></div></div><div class="count" id="wcnt"></div><div class="mbtns" id="wb"><button class="big alt" id="wundo">Take one out</button><button class="big shb" id="wadd">+ Starfish</button></div><div id="fch"></div>`;
 const stars = (k, c, from, num) => Array.from({length: k}, (_, i) => `<span class="sf${from && i === k - 1 && !num ? ' last' : ''}">${STAR(c)}${num ? `<i>${from + i + 1}</i>` : ''}</span>`).join('');
 const draw = () => {
  const num = assist && asked;
  $('pl').innerHTML = stars(q.x, '#ff8a3d', 0, num);
  $('pr').innerHTML = stars(n, '#ffc93c', q.x, num) || '<span class="mute">Tap to add</span>';
  if (!asked) $('wcnt').textContent = n === 0 ? '' : n < q.x ? (assist ? `${n} here, ${q.x} there. Add more!` : M.pl(n, 'starfish', 'starfish')) : n > q.x ? 'Too many! Make them the same.' : 'The same!';
 };
 const ask = () => {
  if (RUN !== r || r.hint) return; asked = true;
  r.say = `${q.x} and ${q.x}. How many starfish in all?`; $('qq').innerHTML = `<div class="q sm mq"><b>${q.x}</b> and <b>${q.x}</b>. How many starfish <b>in all</b>?</div>`; sayIt(r.say);
  $('wb').hidden = true; $('wcnt').textContent = ''; draw();
  $('fch').innerHTML = `<div class="choices" id="ch">${M.choices(q).map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>`;
  $('ch').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) mcheck(+b.dataset.v, b); };
 };
 const same = () => { if (n === q.x) setTimeout(() => { if (n === q.x && !asked) ask(); }, 650); };
 const add = () => { if (r.lock || asked) return; if (n >= 10) return shake($('pr')); n++; tone(420 + n * 35, .1, 'triangle'); sayIt(String(n)); draw(); same(); };
 $('wadd').onclick = add;
 $('pr').onclick = add;
 $('wundo').onclick = () => { if (r.lock || asked || !n) return; n--; tone(300, .08, 'triangle'); draw(); same(); };
 draw();
 return {assist: () => { assist = true; draw(); }};
}
/* ---------------- Snowy Peaks hands-on games ---------------- */
const PENG = () => `<svg viewBox="-60 -112 120 116" aria-hidden="true">${A.pet('penguin')}</svg>`;
const SLED = () => `<svg viewBox="-70 -112 140 136" aria-hidden="true">${A.pet('penguin')}<g><rect x="-58" y="0" width="116" height="12" rx="6" fill="#d8402b"/><path d="M-62 22 H52 Q66 22 66 8" stroke="#5b6b7f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-40 12 V22 M36 12 V22" stroke="#5b6b7f" stroke-width="5"/></g></svg>`;
/* Penguin jumps on a 0-99 chart. Skip counting: jump by 2, 5 or 10 from the last number.
   Tens: each jump is one row down (10 more) or up (10 less). */
function mChart(el, q, assist) {
 const r = RUN, skip = q.t === 'skip', step = skip ? q.s : q.t === 'sub' ? -10 : 10;
 const start = skip ? q.seq[q.seq.length - 1] : q.x, need = skip ? 1 : q.y / 10;
 const vals = skip ? [...q.seq, q.a] : [q.x, q.a];
 const lo = Math.floor(Math.min(...vals) / 10), hi = Math.floor(Math.max(...vals) / 10);
 const r0 = Math.max(0, lo - (step < 0 ? 1 : 0)), r1 = Math.min(9, hi + (step > 0 ? 1 : 0));
 let pos = start, jumps = 0;
 const label = skip ? `Jump +${q.s}` : step > 0 ? '10 more \u25BC' : '10 less \u25B2';
 el.innerHTML = `<div class="hchart" id="chart"></div><div class="count" id="ccnt"></div><div class="mbtns"><button class="big alt" id="cundo">Undo</button><button class="big hopb" id="cgo">${label}</button><button class="big go" id="mdone">Here!</button></div>`;
 const draw = () => {
  const trail = []; for (let j = 1; j <= jumps; j++) trail.push(start + j * step);
  let h = '';
  for (let row = r0; row <= r1; row++) {
   h += '<div class="hrow">';
   for (let c = 0; c < 10; c++) {
    const v = row * 10 + c, cls = [];
    if (skip && q.seq.includes(v)) cls.push('hseen');
    if (v === start) cls.push('hstart');
    const t = trail.indexOf(v); if (t >= 0) cls.push('htrail');
    if (v === pos) cls.push('hcur');
    h += `<span class="hc ${cls.join(' ')}" data-v="${v}">${v}${assist && t >= 0 ? `<i>${t + 1}</i>` : ''}${v === pos ? `<span class="peng">${PENG()}</span>` : ''}</span>`;
   }
   h += '</div>';
  }
  $('chart').innerHTML = h;
  $('ccnt').textContent = assist ? (skip ? `${q.seq.join(', ')}, then ${q.s} more` : `${jumps} of ${M.pl(need, 'jump', 'jumps')}`) : skip ? `Count by ${q.s}s` : jumps ? '\u2022 '.repeat(jumps).trim() : `Start on ${q.x}`;
 };
 $('cgo').onclick = () => { if (r.lock) return; const to = pos + step; if (to < r0 * 10 || to > r1 * 10 + 9) return shake($('chart')); pos = to; jumps++; tone(step > 0 ? 400 + jumps * 50 : 600 - jumps * 50, .1, 'triangle'); sayIt(String(pos)); draw(); };
 $('cundo').onclick = () => { if (r.lock || !jumps) return; jumps--; pos -= step; tone(300, .08, 'triangle'); draw(); };
 $('mdone').onclick = () => mcheck(pos);
 draw();
 return {assist: () => { assist = true; draw(); }};
}
/* Ice fort with tens bars and ones cubes. Adding: tap each block on the sled to build it in.
   Ten ones must be traded for a ten before counting. Taking away: tap blocks to melt them. Then say how many. */
function mFort(el, q, assist, space) {
 const W = space ? {box: 'fort space', pile: 'sledp space', empty: 'The shuttle is empty!', gone: 'sent', verb: 'Send', here: 'on the rocket'} : {box: 'fort', pile: 'sledp', empty: 'The sled is empty!', gone: 'melted', verb: 'Melt', here: 'in the fort'};
 const r = RUN, sub = q.t === 'sub', yt = Math.floor(q.y / 10), yo = q.y % 10;
 let ft = Math.floor(q.x / 10), fo = q.x % 10, pt = sub ? 0 : yt, po = sub ? 0 : yo, mt = 0, mo = 0, asked = false;
 el.innerHTML = `${space ? '<div class="moon" aria-hidden="true"></div>' : ''}<div class="${W.box}" id="fort"></div>${sub ? '' : `<div class="${W.pile}" id="sled"></div>`}<div class="count" id="fcnt"></div><div class="mbtns"><button class="big shb" id="ftrade" hidden>Trade 10 ones for a ten</button><button class="big shb" id="fbreak" hidden>Break a ten into 10 ones</button></div><div id="fch"></div>`;
 const rod = (k, i, cls, lab) => `<button class="rod lit ${cls}" data-k="${k}" data-i="${i}" aria-label="a ten">${lab ? `<span class="lab">${lab}</span>` : ''}${'<i></i>'.repeat(10)}</button>`;
 const one = (k, i, cls, lab) => `<button class="one lit ${cls}" data-k="${k}" data-i="${i}" aria-label="a one">${lab ? `<span class="lab">${lab}</span>` : ''}</button>`;
 const draw = () => {
  const num = assist && asked, nt = sub ? ft - mt : ft;
  let rods = '', ones = '', n = 0;
  for (let i = 0; i < ft; i++) { const gone = sub && i >= ft - mt; rods += rod('ft', i, gone ? 'melt' : '', num && !gone ? (++n) * 10 : ''); }
  for (let i = 0; i < fo; i++) { const gone = sub && i >= fo - mo; ones += one('fo', i, gone ? 'melt' : '', num && !gone ? nt * 10 + (i + 1) : ''); }
  $('fort').innerHTML = `<div class="pvrow"><div class="rods">${rods}</div><div class="ones">${ones}</div></div>`;
  if (!sub) $('sled').innerHTML = pt + po ? `<div class="pvrow"><div class="rods">${Array.from({length: pt}, (_, i) => rod('pt', i, '')).join('')}</div><div class="ones">${Array.from({length: po}, (_, i) => one('po', i, '')).join('')}</div></div>` : `<span class="mute">${W.empty}</span>`;
  const tradeNow = !sub && !pt && !po && fo >= 10;
  $('ftrade').hidden = !tradeNow || asked;
  const breakNow = sub && !asked && fo < yo && ft - mt > 0 && mt <= yt && mo <= yo;
  $('fbreak').hidden = !breakNow;
  if (asked) $('fcnt').textContent = assist ? `${M.pl(sub ? ft - mt : ft, 'ten', 'tens')} and ${M.pl(sub ? fo - mo : fo, 'one', 'ones')}` : '';
  else if (tradeNow) $('fcnt').textContent = `${fo} ones! Trade 10 of them for a ten.`;
  else if (sub) $('fcnt').textContent = mt > yt || mo > yo ? `Too many ${W.gone}! Tap one to bring it back.` : breakNow && fo - mo === 0 ? `Not enough ones! Break a ten into 10 ones.` : assist ? `${W.verb} ${M.pl(yt, 'ten', 'tens')} and ${M.pl(yo, 'one', 'ones')}: ${mt} and ${mo} so far${breakNow ? '. Not enough ones? Break a ten.' : ''}` : mt + mo ? `${mt + mo} ${W.gone}` : '';
  else $('fcnt').textContent = assist ? `${space ? 'Rocket' : 'Fort'}: ${M.pl(ft, 'ten', 'tens')} and ${M.pl(fo, 'one', 'ones')}` : '';
 };
 const ask = () => {
  if (RUN !== r || r.hint || asked) return; asked = true;
  r.say = sub ? 'How many blocks are left?' : `How many blocks are ${W.here} now?`;
  $('qq').innerHTML = `<div class="q sm mq">How many blocks are ${sub ? '<b>left</b>' : `${W.here} <b>now</b>`}?</div>`; sayIt(r.say);
  draw();
  let cs = M.choices(q);
  if (space && sub) { const flip = Math.abs(Math.floor(q.x / 10) - yt) * 10 + Math.abs(q.x % 10 - yo); // the "smaller digit from bigger" mistake, so the detector can catch it
   if (flip !== q.a && !cs.includes(flip)) { const i = cs.findIndex(v => v !== q.a); cs[i] = flip; } }
  $('fch').innerHTML = `<div class="choices" id="ch">${cs.map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>`;
  $('ch').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) mcheck(+b.dataset.v, b); };
 };
 const settle = () => { if (sub ? mt === yt && mo === yo : !pt && !po && fo < 10) setTimeout(() => { if (!asked && (sub ? mt === yt && mo === yo : !pt && !po && fo < 10)) ask(); }, 650); };
 el.onclick = e => {
  const b = e.target.closest('button[data-k]'); if (!b || r.lock || asked) return;
  const k = b.dataset.k, gone = b.classList.contains('melt');
  if (sub && k === 'fo' && !gone && fo - mo === 0) return;
  if (k === 'pt') { pt--; ft++; tone(660, .1, 'triangle'); sayIt('ten'); }
  else if (k === 'po') { po--; fo++; tone(500 + fo * 20, .08, 'triangle'); }
  else if (sub && k === 'ft') { if (gone) mt--; else mt++; tone(gone ? 520 : 360, .1, 'triangle'); }
  else if (sub && k === 'fo') { if (gone) mo--; else mo++; tone(gone ? 520 : 360, .08, 'triangle'); }
  else return;
  draw(); settle();
 };
 $('fbreak').onclick = () => { if (r.lock || asked || ft - mt <= 0) return; ft--; fo += 10; tone(880, .15, 'triangle'); sayIt('A ten makes 10 ones!'); draw(); settle(); };
 $('ftrade').onclick = () => { if (r.lock || asked || fo < 10) return; fo -= 10; ft++; tone(880, .15, 'triangle'); sayIt('10 ones make a ten!'); draw(); settle(); };
 draw();
 return {assist: () => { assist = true; draw(); }};
}
/* ---------------- Star Space hands-on games ---------------- */
const ALIEN = '<svg class="alien" viewBox="0 0 24 26" aria-hidden="true"><path d="M12 5 V1" stroke="#3fbf5f" stroke-width="2"/><circle cx="12" cy="1.8" r="1.8" fill="#ffd23f"/><ellipse cx="12" cy="15" rx="10" ry="10" fill="#5ad16f"/><circle cx="8" cy="13.5" r="2.6" fill="#fff"/><circle cx="16" cy="13.5" r="2.6" fill="#fff"/><circle cx="8.4" cy="14" r="1.3" fill="#1b2440"/><circle cx="16.4" cy="14" r="1.3" fill="#1b2440"/><path d="M8.5 19 Q12 21.5 15.5 19" stroke="#1b2440" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';
const SSTAR = '<svg class="sst" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L25 15 L38 16 L28 25 L31 38 L20 31 L9 38 L12 25 L2 16 L15 15Z" fill="#ffd23f" stroke="#e0a800" stroke-width="2" stroke-linejoin="round"/></svg>';
const ROCKET = '<svg class="rsv" viewBox="0 0 40 56" aria-hidden="true"><path d="M20 2 C31 12 32 30 28 42 H12 C8 30 9 12 20 2Z" fill="#eef2ff" stroke="#5b3fd8" stroke-width="2.5"/><circle cx="20" cy="20" r="5.5" fill="#7fd0ff" stroke="#5b3fd8" stroke-width="2"/><path d="M12 32 L4 44 L12 42Z M28 32 L36 44 L28 42Z" fill="#e8413c"/><path d="M15 43 Q20 55 25 43Z" fill="#ffb02e"/></svg>';
/* UFO rows (times tables): x UFOs land, each carrying y aliens. Bring in the right number of UFOs, then say how many aliens in all.
   The helper labels each row with the running total (skip counting). */
function mUfo(el, q, assist) {
 const r = RUN; let n = 0, asked = false;
 el.innerHTML = `<div class="fleet" id="fleet"></div><div class="count" id="ucnt"></div><div class="mbtns" id="ub"><button class="big alt" id="uundo">Send one away</button><button class="big shb" id="uadd">+ UFO</button></div><div id="fch"></div>`;
 const draw = () => {
  $('fleet').innerHTML = n ? Array.from({length: n}, (_, i) => `<div class="ufo${i === n - 1 && !asked ? ' last' : ''}"><span class="aliens">${ALIEN.repeat(q.y)}</span>${assist ? `<b class="ut">${(i + 1) * q.y}</b>` : ''}</div>`).join('') : '<span class="mute">Tap + UFO to bring one in</span>';
  if (!asked) $('ucnt').textContent = n < q.x ? (assist ? `${n} of ${q.x} UFOs, ${q.y} aliens in each` : n ? M.pl(n, 'UFO', 'UFOs') : '') : n > q.x ? 'Too many UFOs! Send one away.' : `${M.pl(q.x, 'UFO', 'UFOs')}!`;
 };
 const ask = () => {
  if (RUN !== r || r.hint || asked) return; asked = true;
  r.say = `${q.x} UFOs with ${q.y} aliens each. How many aliens in all?`;
  $('qq').innerHTML = `<div class="q sm mq"><b>${q.x}</b> ${q.x === 1 ? 'UFO' : 'UFOs'} with <b>${q.y}</b> each. How many aliens <b>in all</b>?</div>`; sayIt(r.say);
  $('ub').hidden = true; $('ucnt').textContent = ''; draw();
  $('fch').innerHTML = `<div class="choices" id="ch">${M.choices(q).map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>`;
  $('ch').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) mcheck(+b.dataset.v, b); };
 };
 const same = () => { if (n === q.x) setTimeout(() => { if (n === q.x && !asked) ask(); }, 650); };
 $('uadd').onclick = () => { if (r.lock || asked) return; if (n >= 10) return shake($('fleet')); n++; tone(380 + n * 40, .12, 'triangle'); if (assist) sayIt(String(n * q.y)); draw(); same(); };
 $('uundo').onclick = () => { if (r.lock || asked || !n) return; n--; tone(300, .08, 'triangle'); draw(); same(); };
 draw();
 return {assist: () => { assist = true; draw(); }};
}
/* Share the stars (dividing): x stars shared fairly between y rockets. Each tap gives one star to every rocket.
   When the pile is empty, say how many each rocket got. */
function mShare(el, q, assist) {
 const r = RUN; let rounds = 0, asked = false;
 el.innerHTML = `<div class="spile" id="spile"></div><div class="rkts" id="rkts"></div><div class="count" id="scnt"></div><div class="mbtns" id="sb"><button class="big alt" id="sundo">Take back</button><button class="big shb" id="sdeal">Give one to each</button></div><div id="fch"></div>`;
 const draw = () => {
  const left = q.x - rounds * q.y;
  $('spile').innerHTML = left ? SSTAR.repeat(left) : '<span class="mute">All shared!</span>';
  $('rkts').innerHTML = Array.from({length: q.y}, () => `<div class="rkt">${ROCKET}<span class="rks">${SSTAR.repeat(rounds)}</span>${assist ? `<b>${rounds}</b>` : ''}</div>`).join('');
  if (!asked) $('scnt').textContent = assist ? `${rounds} each so far, ${left} left to share` : left ? `${left} left` : '';
 };
 const ask = () => {
  if (RUN !== r || r.hint || asked) return; asked = true;
  r.say = 'How many stars does each rocket get?';
  $('qq').innerHTML = `<div class="q sm mq">How many stars does <b>each</b> rocket get?</div>`; sayIt(r.say);
  $('sb').hidden = true; draw();
  $('fch').innerHTML = `<div class="choices" id="ch">${M.choices(q).map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>`;
  $('ch').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) mcheck(+b.dataset.v, b); };
 };
 $('sdeal').onclick = () => { if (r.lock || asked) return; if (q.x - rounds * q.y < q.y) return shake($('spile')); rounds++; tone(420 + rounds * 45, .12, 'triangle'); sayIt(String(rounds)); draw(); if (rounds * q.y === q.x) setTimeout(() => { if (rounds * q.y === q.x && !asked) ask(); }, 650); };
 $('sundo').onclick = () => { if (r.lock || asked || !rounds) return; rounds--; tone(300, .08, 'triangle'); draw(); };
 draw();
 return {assist: () => { assist = true; draw(); }};
}
function mcheck(v, btn) {
 const r = RUN; if (!r || r.lock) return;
 submit(v, btn);
 if (RUN === r && !r.lock && !r.hint && r.attempt === 2 && !r.assist) { r.assist = true; if (r.massist) r.massist(); }
}
const CUES = {};
function cue(el, kind) {
 if (!el || (CUES[kind] = (CUES[kind] || 0) + 1) > 3) return;
 const h = document.createElement('span'); h.className = 'cue'; h.setAttribute('aria-hidden', 'true'); h.textContent = '\ud83d\udc46';
 el.style.position = el.style.position || (getComputedStyle(el).position === 'static' ? 'relative' : ''); el.appendChild(h);
 const box = el.closest('.mech, .act, .vis, .hintbox') || document;
 const off = () => { h.remove(); box.removeEventListener('pointerdown', off, true); box.removeEventListener('click', off, true); };
 box.addEventListener('pointerdown', off, true); box.addEventListener('click', off, true);
}
function renderMech() {
 const r = RUN, q = r.q, k = r.mech, pl = M.pl;
 const t = {
  basket: [`Put <b>${q.a}</b> ${q.a === 1 ? 'apple' : 'apples'} in the basket.`, `Put ${pl(q.a, 'apple', 'apples')} in the basket.`],
  hop: q.t === 'sub' ? [`Bunny is on <b>${q.x}</b>. Hop back <b>${q.y}</b>. Where does Bunny land?`, `Bunny is on ${q.x}. Hop back ${q.y}. Where does Bunny land?`]
   : [`Bunny is on <b>${q.x}</b>. Hop <b>${q.y}</b> more. Where does Bunny land?`, `Bunny is on ${q.x}. Hop ${q.y} more. Where does Bunny land?`],
  feed: q.y === 1 ? [`There are <b>${q.x}</b> apples. The bird wants <b>1</b>. Tap an apple to feed it.`, `There are ${q.x} apples. The bird wants 1. Feed it!`]
   : [`There are <b>${q.x}</b> apples. The birds want <b>${q.y}</b>. Tap ${q.y} apples to feed them.`, `There are ${q.x} apples. The birds want ${q.y}. Feed them!`],
  build: [`Pack <b>${q.a}</b> on the boat with tens and ones.`, `Pack ${q.a} on the boat with tens and ones.`],
  tray: q.y === 10 ? [`The tray holds <b>10</b> shells. It has <b>${q.x}</b>. Fill it up! How many did you add?`, `The tray holds 10 shells. It has ${q.x}. Fill it up! How many did you add?`]
   : [`The tray has <b>${q.x}</b> shells. Add shells until there are <b>${q.y}</b>. How many did you add?`, `The tray has ${q.x} shells. Add shells until there are ${q.y}. How many did you add?`],
  twins: [`This pool has <b>${q.x}</b> starfish. Put the <b>same number</b> in the other pool!`, `This pool has ${q.x} starfish. Put the same number in the other pool!`],
  crab: q.t === 'sub' ? [`Crab is on <b>${q.x}</b>. Walk back <b>${q.y}</b>. Where does Crab stop?`, `Crab is on ${q.x}. Walk back ${q.y}. Where does Crab stop?`]
   : [`Crab is on <b>${q.x}</b>. Walk <b>${q.y}</b> more. Where does Crab stop?`, `Crab is on ${q.x}. Walk ${q.y} more. Where does Crab stop?`],
  chart: q.t === 'skip' ? [`Count by <b>${q.s}s</b>: ${q.seq.join(', ')}, <b>?</b> Help Penguin jump to the next number.`, `Count by ${q.s}s. ${q.seq.join(', ')}. What comes next? Help Penguin jump.`]
   : q.t === 'sub' ? [`Penguin is on <b>${q.x}</b>. Jump back <b>${q.y}</b>. Each jump up is 10 less.`, `Penguin is on ${q.x}. Jump back ${q.y}. Each jump up is 10 less.`]
   : [`Penguin is on <b>${q.x}</b>. Jump <b>${q.y}</b> more. Each jump down is 10 more.`, `Penguin is on ${q.x}. Jump ${q.y} more. Each jump down is 10 more.`],
  slide: [`Sled is on <b>${q.x}</b>. Slide <b>${q.y}</b> more. Where does it stop?`, `Sled is on ${q.x}. Slide ${q.y} more. Where does it stop?`],
  fort: q.t === 'sub' ? [`The fort has <b>${q.x}</b> ice blocks. The sun melts <b>${q.y}</b>. Tap blocks to melt them!`, `The fort has ${q.x} ice blocks. The sun melts ${q.y}. Tap blocks to melt them!`]
   : [`The fort has <b>${q.x}</b> ice blocks. The sled brings <b>${q.y}</b> more. Tap each block to build!`, `The fort has ${q.x} ice blocks. The sled brings ${q.y} more. Tap each block to build!`],
  cargo: q.t === 'sub' ? [`The rocket has <b>${q.x}</b> star blocks. <b>${q.y}</b> fly to the Moon. Tap blocks to send them!`, `The rocket has ${q.x} star blocks. ${q.y} fly to the Moon. Tap blocks to send them!`]
   : [`The rocket has <b>${q.x}</b> star blocks. A shuttle brings <b>${q.y}</b> more. Tap each block to load it!`, `The rocket has ${q.x} star blocks. A shuttle brings ${q.y} more. Tap each block to load it!`],
  ufo: [`<b>${q.x}</b> ${q.x === 1 ? 'UFO lands' : 'UFOs land'}. Each one carries <b>${q.y}</b> ${q.y === 1 ? 'alien' : 'aliens'}. Bring in the UFOs!`, `${q.x} UFOs land. Each one carries ${q.y} aliens. Bring in the UFOs!`],
  share: [`Share <b>${q.x}</b> stars fairly between <b>${q.y}</b> rockets. Give one to each rocket at a time!`, `Share ${q.x} stars fairly between ${q.y} rockets. Give one to each rocket at a time!`]
 }[k];
 r.say = t[1];
 $('view').innerHTML = runHeader() + `<div id="qq"><div class="q sm mq">${t[0]}</div></div><div class="mech m-${k}" id="mech"></div><div class="fb" id="fb" aria-live="polite"></div>` + (r.mode === 'lesson' ? '<button class="helpb" id="showme">Show me how</button>' : '');
 const el = $('mech');
 const ctl = k === 'basket' ? mBasket(el, q.a, q.a <= 5 ? 8 : 12, {assist: r.assist, check: v => mcheck(v)}) : k === 'hop' ? mHop(el, q, r.assist) : k === 'feed' ? mFeed(el, q, r.assist) : k === 'tray' ? mTray(el, q, r.assist) : k === 'twins' ? mTwins(el, q, r.assist) : k === 'crab' ? mHop(el, q, r.assist, 'crab') : k === 'slide' ? mHop(el, q, r.assist, 'sled') : k === 'chart' ? mChart(el, q, r.assist) : k === 'fort' ? mFort(el, q, r.assist) : k === 'cargo' ? mFort(el, q, r.assist, true) : k === 'ufo' ? mUfo(el, q, r.assist) : k === 'share' ? mShare(el, q, r.assist) : mBuild(el, q, r.assist);
 r.massist = ctl.assist;
 cue(el.querySelector(k === 'hop' || k === 'crab' || k === 'slide' ? '#hgo' : k === 'chart' ? '#cgo' : k === 'fort' || k === 'cargo' ? (q.t === 'sub' ? '.fort .rod' : '#sled button') : k === 'ufo' ? '#uadd' : k === 'share' ? '#sdeal' : k === 'build' ? '[data-b="t+"]' : k === 'tray' ? '#tadd' : k === 'twins' ? '#wadd' : '.apl'), k);
 const sm = $('showme'); if (sm) sm.onclick = () => { r.helped = true; r.hint = true; r.hintOnly = true; renderRun(); };
}
function runHeader() {
 const r = RUN, p = P();
 const back = `<button class="back" data-menu>Menu</button>`;
 const sayb = (r.mode === 'adv' && r.canQuick ? `<button class="qmode${r.quick ? ' on' : ''}" id="qmode" aria-pressed="${!!r.quick}">${r.quick ? '\u26A1 Quick' : '\u{1F9E9} Games'}</button>` : '') + `<button class="say" id="sayq" aria-label="Read it to me">${SPK}</button>`;
 if (r.mode === 'practice') { const got = Math.max(0, p.rec.filter(x => x === 2).length - p.rec.filter(x => x === 0).length); return `<div class="row">${back}<span class="tag">Level ${p.level + 1}</span><b>${esc(M.L[p.level].n)}</b>${sayb}</div><div class="row"><span class="mute">Stars to next level</span>${starsHTML(Math.min(5, got), 5)}</div>`; }
 const dots = r.results.map(x => `<i class="${x === 2 ? 'ok' : x === 1 ? 'half' : 'no'}"></i>`).join('') + Array.from({length: Math.max(0, r.total - r.results.length)}, (_, i) => `<i class="${i === 0 ? 'now' : ''}"></i>`).join('');
 if (r.mode === 'place') { const n = M.L.length - 1; return `<div class="row">${back}<b>Level check</b>${sayb}</div><div class="row"><span class="mute">${esc(M.L[r.level].n)}</span><div class="climb"><span style="width:${Math.round(r.level / n * 100)}%"></span></div></div>`; }
 if (r.mode === 'lesson') return `<div class="row">${back}<b>${r.drill ? 'Practice' : r.re ? 'Learn it again' : 'Lesson'}: ${esc(M.L[r.level].n)}</b>${sayb}</div>${r.phase === 'learn' ? '' : `<div class="dots">${dots}</div>`}`;
 if (r.mode === 'trial') { const left = Math.max(0, r.ends - performance.now()); return `<div class="row">${back}<div class="timer ${left < 10000 ? 'low' : ''}" id="tbar"><span style="width:${left / 600}%"></span></div><div class="score" id="tscore">${r.score}</div></div><div class="row"><b>${esc(M.L[r.level].n)}</b><span class="mute">Best: ${p.trial[r.level] || 0}</span></div>`; }
 if (r.mode === 'adv') {
  const W = WORLDS[r.w];
  if (r.boss) return `<div class="row">${back}<b>${esc(W.n)}: boss battle</b>${sayb}</div><div class="boss"><svg id="bossart" viewBox="-60 -112 120 116">${A.pet(W.boss.pet)}</svg><div><b>${esc(W.boss.n)}</b><div class="hp">${Array.from({length: r.need}, (_, i) => `<i class="${i < r.need - r.hp ? 'gone' : ''}"></i>`).join('')}</div><span class="mute">${r.total - r.results.length} questions left</span></div></div>`;
  const sm = r.quick && !r.mech ? null : stageMech(r.level); // quick round: no game name in the title
  return `<div class="row">${back}<b>${sm ? `${MECH_N[sm][1]} ${MECH_N[sm][0]}` : `${esc(W.n)}, stage ${r.s + 1}`}</b>${sayb}</div><div class="row"><span class="mute">${sm ? `${esc(W.n)}, stage ${r.s + 1}: ` : ''}${esc(M.L[r.level].n)}. Get ${r.need} of ${r.total} right!</span></div><div class="dots">${dots}</div>`;
 }
 return back;
}
function renderRun() {
 const r = RUN; if (!r) return;
 const q = r.q;
 if (r.phase === 'learn') {
  const L = r.les, st = L.steps[r.step], n = L.steps.length, last = r.step === n - 1;
  $('view').innerHTML = runHeader() + `<div class="hintbox lesson">
   <div class="lessonIntro">${mentor()}<div><div class="goal">${esc(L.goal)}</div>
   ${r.step === 0 ? `<div class="words">${L.words.map(([w, m]) => `<span><b>${esc(w)}</b>: ${esc(m)}</span>`).join('')}</div>` : ''}
   <span class="mute">Step ${r.step + 1} of ${n}</span></div></div>
   ${st.t.map(l => `<p class="${st.act ? 'do' : ''}">${esc(l)}</p>`).join('')}${st.act ? '<div class="act" id="act"></div>' : st.pic ? `<div class="vis">${st.pic}</div>` : ''}
   ${last && L.tip ? `<div class="tip"><b>Tip:</b> ${esc(L.tip)}</div>` : ''}
   <div class="steps">${L.steps.map((_, i) => `<i class="${i === r.step ? 'now' : i < r.step ? 'ok' : ''}"></i>`).join('')}</div></div>
   <div class="btns" id="lbtns"></div>`;
  const go = k => { r.step = k; renderRun(); sfx.pop(); if (P().auto && !S.mute) speak(lessonSpeech()); };
  r.done = r.done || {};
  const btns = () => {
   const need = st.act && !r.done[r.step];
   $('lbtns').innerHTML = (r.step > 0 ? '<button class="big alt" id="lback">Back</button>' : '') + (need ? '' : last ? '<button class="big alt" id="another">Another example</button><button class="big go" id="trynow">Let me try!</button>' : '<button class="big go" id="lnext">Next</button>');
   if ($('lnext')) $('lnext').onclick = () => go(r.step + 1);
   if ($('lback')) $('lback').onclick = () => go(r.step - 1);
   if ($('another')) $('another').onclick = () => { r.les = T.lesson(r.level); r.q = r.les.q; r.done = {}; go(0); };
   if ($('trynow')) $('trynow').onclick = () => { r.phase = 'try'; r.q = null; nextQ(); };
  };
  btns();
  if (st.act) { const idx = r.step; drawAct(st.act, $('act'), () => { if (RUN !== r || r.step !== idx) return; r.done[idx] = true; kidAct('wow'); petAct(); btns(); const b = $('lnext') || $('trynow'); if (b) b.classList.add('ready'); }); }
  return;
 }
 if (r.hint) {
  const h = M.hint(q);
  $('view').innerHTML = runHeader() + `<div class="hintbox"><div class="lessonIntro">${mentor()}<h3>Let's work it out</h3></div><div class="q sm">${esc(M.text(q))}</div>${h.svg ? `<div class="vis">${h.svg}</div>` : ''}${h.lines.map(l => `<p>${esc(l)}</p>`).join('')}<div class="big-a">The answer is ${q.a}</div>${!r.hintOnly && r.err && M.MISTAKES[r.err] && M.MISTAKES[r.err].k ? `<div class="tip"><b>Remember:</b> ${esc(M.MISTAKES[r.err].k)}</div>` : ''}<div class="btns">${r.mode === 'practice' && !r.hintOnly && skillInfo(P(), q.sk).st === 'help' ? '<button class="big alt" id="takeles">Show me a lesson</button>' : ''}<button class="big go" id="gotit">${r.hintOnly ? 'Now I try!' : 'Got it!'}</button></div></div>`;
  $('gotit').onclick = () => { if (r.hintOnly) { r.hint = false; r.hintOnly = false; renderRun(); } else after(); };
  if ($('takeles')) $('takeles').onclick = () => startRun({mode: 'lesson', level: q.sk});
  if (P().auto && !S.mute) speak(hintSpeech());
  return;
 }
 if (r.mech) return renderMech();
 const lvk = M.L[q.level].k, vis = M.visual(q), tv = r.mode === 'trial' ? null : tapVis(q);
 const qhtml = q.story ? `<div class="story">${esc(q.story)}</div>` : q.t === 'count' ? `<div class="q sm">How many apples?</div>` : `<div class="q ${q.t === 'place' || q.t === 'skip' ? 'sm' : ''}">${esc(M.text(q))}</div>`;
 $('view').innerHTML = runHeader() + (q.again ? '<span class="mute" style="text-align:center">This one came back. You can do it!</span>' : q.review ? `<span class="mute" style="text-align:center">Quick review: ${esc(M.L[q.sk].n)}</span>` : '') + `<div id="qq">${qhtml}</div>${tv || (vis ? `<div class="vis">${vis}</div>` : '')}
 ${lvk === 'c' ? `<div class="choices" id="ch">${r.choices.map(v => `<button data-v="${v}">${v}</button>`).join('')}</div>` : `<div class="ans" id="buf">${r.buf || '?'}</div><div class="pad" id="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-k="${n}">${n}</button>`).join('')}<button data-k="del" aria-label="Delete">Del</button><button data-k="0">0</button><button data-k="go" class="go">Go</button></div>`}
 <div class="fb" id="fb" aria-live="polite"></div>${r.mode === 'lesson' ? '<button class="helpb" id="showme">Show me how</button>' : ''}`;
 if (innerWidth < 700) { const qq = $('qq'); if (qq && qq.scrollIntoView) qq.scrollIntoView({block: 'start', behavior: 'smooth'}); }
 if (tv) { wireTap($('view')); cue($('view').querySelector('.apples[data-tap] .apl:not(.x)'), 'tap'); }
 const ch = $('ch'); if (ch) ch.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) submit(+b.dataset.v, b); };
 const pad = $('pad'); if (pad) pad.onclick = e => { const b = e.target.closest('button'); if (b) padKey(b.dataset.k); };
 const sm = $('showme'); if (sm) sm.onclick = () => { r.helped = true; r.hint = true; r.hintOnly = true; renderRun(); };
}
function padKey(k) {
 const r = RUN; if (!r || r.lock) return;
 if (k === 'del') r.buf = r.buf.slice(0, -1); else if (k === 'go') { if (r.buf !== '') submit(+r.buf); return; } else if (r.buf.length < 3) r.buf += k;
 const b = $('buf'); if (b) b.textContent = r.buf || '?';
}
addEventListener('keydown', e => {
 if (!RUN || MV !== 'run' || TAB !== 'math' || !$('ov').hidden || RUN.hint || RUN.phase === 'learn' || !RUN.q || RUN.mech) return;
 if (/^(\d|Enter|Backspace)$/.test(e.key)) e.preventDefault();
 if (M.L[RUN.q.level].k === 'p') { if (/^\d$/.test(e.key)) padKey(e.key); else if (e.key === 'Backspace') padKey('del'); else if (e.key === 'Enter') padKey('go'); }
 else if (/^[1-4]$/.test(e.key)) { const b = document.querySelectorAll('#ch button')[+e.key - 1]; if (b && !b.disabled) submit(+b.dataset.v, b); }
});
const CHEER = ['Awesome!', 'You got it!', 'Super!', 'Nice one!', 'Math star!', 'Yes!', 'Brilliant!', 'Way to go!'];
function submit(v, btn) {
 const r = RUN, p = P(); if (!r || r.lock) return;
 if (r.mode === 'place') return placeAnswer(v, btn, (performance.now() - r.start) / 1000);
 const q = r.q, ok = v === q.a, secs = (performance.now() - r.start) / 1000, fb = $('fb');
 if (ok) {
  r.lock = true;
  const first = r.attempt === 1 && !r.helped, aided = first && !!r.assist;
  const fastLim = (M.L[q.level].k === 'c' ? 5 : 8) + (q.story ? 6 : 0);
  const fast = first && !aided && secs < fastLim;
  const quickQ = r.mode === 'adv' && r.quick && !r.mech; // quick replay of a 3-star stage: fewer coins, so replaying easy stages isn't a coin farm
  let gain = r.mode === 'trial' ? (r.level >= p.level - 2 ? 1 : 0) : r.helped ? 0 : quickQ ? 1 : first ? 2 + (fast ? 1 : 0) : 1;
  if (quickQ) r.qn = (r.qn || 0) + 1;
  if (aided) {} // a helped answer neither grows nor breaks the streak
  else if (first) { p.streak++; p.best = Math.max(p.best, p.streak); if (p.streak % 5 === 0 && r.mode !== 'trial' && !quickQ) gain += 5; } else p.streak = 0;
  p.coins += gain; r.coins += gain;
  record(first ? 2 : r.helped ? 0 : 1, secs, aided);
  if (r.mode === 'practice' && !q.review) p.fast = fast && !q.again ? p.fast + 1 : 0;
  if (btn) btn.classList.add('right');
  if (fb) { fb.className = 'fb ok'; fb.textContent = r.mode === 'trial' ? 'Yes!' : aided ? `${pick(['You did it!', 'Great teamwork!', 'You got it!'])} +${gain} ${gain === 1 ? "coin" : "coins"}. Next one on your own!` : `${pick(CHEER)}${gain ? ` +${gain} ${gain === 1 ? "coin" : "coins"}` : ''}${fast ? ' Speedy!' : ''}${p.streak >= 3 ? ` ${p.streak} in a row!` : ''}`; }
  sfx.ok(); if (gain) setTimeout(sfx.coin, 200);
  if (r.mode !== 'trial') { celebrate(p.streak > 0 && p.streak % 5 === 0); if (gain) floatText(`+${gain}`, 158, 96); if (p.streak > 0 && p.streak % 5 === 0) kidSay(`${p.streak} in a row!`); }
  else { fx('coin', 158, 120, 2); }
  if (r.mode === 'adv' && r.boss) bossHit();
  save(); drawTop();
  setTimeout(after, r.mode === 'trial' ? 250 : 950);
 } else {
  sfx.no();
  if (!r.err) r.err = M.why(q, v);
  if (r.mode !== 'trial' && r.attempt === 1) {
   r.attempt = 2;
   if (btn) { btn.classList.add('x'); btn.disabled = true; }
   r.buf = ''; const b = $('buf'); if (b) b.textContent = '?';
   if (fb) { fb.className = 'fb no'; fb.textContent = 'Not quite. Try again!'; }
   const qq = $('qq'); if (qq) { qq.classList.remove('shake'); void qq.offsetWidth; qq.classList.add('shake'); }
   kidAct('hmm'); kidSay(pick(['Hmm, try again!', 'So close!', 'Think it over!']));
   return;
  }
  r.lock = true; p.streak = 0; if (r.mode === 'practice') p.fast = 0;
  record(0, secs);
  if (r.mode === 'practice' && !q.review) p.retry.push({q: Object.assign({}, q, {again: 0}), at: (r.since || 0) + 3});
  save(); drawTop();
  if (r.mode === 'trial') { r.missed.push(`${M.text(q)} = ${q.a}`); if (fb) { fb.className = 'fb no'; fb.textContent = `It was ${q.a}`; } setTimeout(after, 900); }
  else { r.hint = true; renderRun(); kidAct('hmm'); kidSay("Let's figure it out!"); }
 }
}
function record(res, secs, aided) {
 const r = RUN, p = P(), q = r.q;
 p.total++; if (res === 2) p.right++;
 p.log.push({l: q.level, s: q.sk !== undefined ? q.sk : q.level, ok: res === 2, t: Math.round(secs * 10) / 10, d: Date.now(), m: r.mode === 'place' ? 'c' : r.mode[0], e: r.err || undefined, h: aided ? 1 : undefined}); if (p.log.length > 1500) p.log.splice(0, p.log.length - 1500);
 const d = dayInfo(p); d.n++;
 r.results.push(res); if (r.mode === 'trial' && res) r.score++;
 if (r.mode === 'practice' && !q.review) { p.rec.push(res); if (p.rec.length > 8) p.rec.shift(); }
 if (r.mode !== 'place') syncSkill(p, q.sk !== undefined ? q.sk : q.level);
 const sec = SEC_OF[r.mode];
 if (aided) r.aided = (r.aided || 0) + 1;
 if (sec && (r.mode === 'practice' || counts(p, q.level))) { if (res === 2) { p.cnt[sec]++; if (!aided) { p.tst++; p.tbest = Math.max(p.tbest, p.tst); } } else p.tst = 0; }
}
function bossHit() {
 const r = RUN; r.hp = Math.max(0, r.hp - 1);
 const art = $('bossart'); if (art) { art.classList.remove('hit'); void art.getBoundingClientRect(); art.classList.add('hit'); }
 sfx.hit(); fx('star', 300, 150, 6);
}
function after() {
 const r = RUN, p = P(); if (!r || r.dead) return;
 if (r.mode !== 'trial' && r.mode !== 'place' && (checkTrophies(p) || p.troQ.length)) return showTrophy(() => { if (RUN === r && !r.dead) afterCore(); });
 afterCore();
}
function afterCore() {
 const r = RUN, p = P(); if (!r || r.dead) return;
 if (r.mode === 'practice') {
  const res = adapt(p); save(); drawTop();
  if (res === 'up') return levelUp();
  // Struggling? Step back and teach it again: replay the lesson, then come back to practice.
  const lv = res === 'down' ? p.level + 1 : p.needTeach; delete p.needTeach;
  if (lv !== undefined && lv < M.L.length - 1 && !(Date.now() - (p.taught[lv] || 0) < 20 * 6e4)) return reteach(lv, res === 'down');
  if (res === 'down') { show(`<h2>Let's warm up</h2><p style="font-size:20px">We'll practise <b>${esc(M.L[p.level].n)}</b> a bit more. Every math star practises!</p><div class="btns"><button class="big go" id="okb">Okay!</button></div>`); $('okb').onclick = () => { hide(); nextQ(); }; return; }
  return nextQ();
 }
 if (r.mode === 'trial') return nextQ();
 if (r.mode === 'lesson') { if (r.results.length >= r.total) return finishLesson(); return nextQ(); }
 if (r.mode === 'adv') {
  const right = r.results.filter(x => x > 0).length, left = r.total - r.results.length;
  if (r.boss ? r.hp <= 0 : right >= r.need && left === 0) return finishAdv(true);
  if (r.boss ? r.hp > left : right + left < r.need) return finishAdv(false);
  if (left === 0) return finishAdv(right >= r.need);
  return nextQ();
 }
}
function reteach(lv, down) {
 const p = P(); p.taught[lv] = Date.now(); save(); kidAct('hmm');
 show(`<h2>Let's learn it again!</h2><div class="bigchar">${companion()}</div><p style="font-size:20px"><b>${esc(M.L[lv].n)}</b> is tricky. That's okay! Let me show you how, step by step.${down ? ` Then we'll warm up with <b>${esc(M.L[p.level].n)}</b>.` : ''}</p><div class="btns"><button class="big go" id="okb">Show me!</button></div>`);
 $('okb').onclick = () => { hide(); startRun({mode: 'lesson', level: lv, back: 'practice', re: true}); };
}
/* adaptive: aim for about 80% right */
function adapt(p) {
 const r = p.rec, right = r.filter(x => x === 2).length, last5 = r.slice(-5), miss5 = last5.filter(x => !x).length;
 if (p.level < M.L.length - 1 && (right - r.filter(x => x === 0).length >= 5 || (p.fast >= 5 && r.length >= 6))) { p.level++; p.ups++; p.rec = []; p.fast = 0; p.coins += 10; p.retry = []; return 'up'; }
 if (p.level > 0 && last5.length >= 4 && miss5 >= 3) { p.level--; p.rec = []; p.fast = 0; p.retry = []; note(p, 'down', p.level, `Practice stepped ${p.name} back to ${M.L[p.level].n} after several misses in ${M.L[p.level + 1].n}. This is normal; it's how the app keeps things at about 80% right.`); return 'down'; }
 return null;
}
function levelUp() {
 const p = P(); sfx.up(); confetti(); celebrate(true);
 show(`<h2>Level up!</h2><div class="bigchar">${companion()}</div><p style="font-size:22px">Now playing <b>${esc(M.L[p.level].n)}</b>.<br>Bonus: +10 coins!</p><div class="btns"><button class="big go" id="okb">Keep going</button></div>`);
 $('okb').onclick = () => { hide(); nextQ(); };
}
function finishLesson() {
 didRepeat(P(), 'l' + RUN.level, RUN.level);
 if (RUN.drill) return finishDrill();
 const r = RUN, p = P(), first = r.results.filter(x => x === 2).length, stars = first >= 5 ? 3 : first >= 3 ? 2 : 1, bonus = stars > (p.lessons[r.level] || 0) ? 5 : 0, good = first >= 2;
 p.coins += bonus; p.lessons[r.level] = Math.max(p.lessons[r.level] || 0, stars);
 let msg = '';
 if (first - (r.aided || 0) >= 4 && r.level > p.level) { p.ups += r.level - p.level; p.level = r.level; p.rec = []; p.retry = []; msg = `<p>Your practice level moved up to <b>${esc(M.L[p.level].n)}</b>!</p>`; }
 save(); drawTop(); sfx.win(); confetti(); celebrate(true);
 let nxt = r.level + 1 < M.L.length - 1 ? r.level + 1 : null;
 if (nxt !== null && !(nxt <= p.level + 1 || p.lessons[nxt]) || !good) nxt = null;
 show(`<h2>${good ? 'Lesson complete!' : "Let's try that again!"}</h2><div class="bigchar">${companion()}</div><div style="display:flex;justify-content:center">${starsHTML(stars).replace(/<i /g, '<i style="width:44px;height:44px" ')}</div><p style="font-size:20px">${first} of 5 right on the first try. +${r.coins + bonus} coins</p>${msg}<div class="btns"><button class="big alt" id="m1">Lessons</button>${!good ? '<button class="big go" id="m4">Try again</button>' : ''}${nxt !== null ? `<button class="big go" id="m2">Next lesson</button>` : ''}</div>`);
 if (r.back === 'practice') {
  if (!good) note(p, 'together', r.level, `${p.name} had a re-teach lesson on ${M.L[r.level].n} and it's still tricky (${first} of 5 on the first try). This is a good one to practise together.`);
  $('box').querySelector('.btns').innerHTML = '<button class="big go" id="m7">Back to practice</button>';
  $('m7').onclick = () => { hide(); startRun({mode: 'practice'}); };
  return;
 }
 $('m1').onclick = () => { hide(); stopRun(); MV = 'lessons'; renderMath(); };
 if ($('m2')) $('m2').onclick = () => { hide(); startRun({mode: 'lesson', level: nxt}); };
 if ($('m4')) $('m4').onclick = () => { hide(); startRun({mode: 'lesson', level: r.level}); };
}
/* ---------------- level check ----------------
   Starts at the easiest skill and climbs. One quick, right answer passes a skill. Otherwise up to
   3 questions: 2 right passes, 2 wrong stops the climb. Practice then starts at the first skill
   that wasn't passed. One try per question and no hints: it's a check, not a lesson. */
function placeIntro() {
 const p = P(), monthly = !!p.placed, from = checkStart(p);
 show(`<h2>${monthly ? 'Monthly level check!' : "Let's find your level!"}</h2><div class="bigchar">${companion()}</div><p style="font-size:20px">${monthly ? `It's been a month. Let's see how much you've grown! We'll start with <b>${esc(M.L[from].n)}</b> and go up.` : "I'll start with easy questions, then they get harder. Just do your best. It's fine to not know some!"}</p><div class="btns"><button class="big alt" id="pskip">${monthly ? 'Not now' : 'Start from the beginning'}</button><button class="big go" id="pgo">Let's go!</button></div>`);
 $('pgo').onclick = () => monthly ? (hide(), startRun({mode: 'place', level: from, from, monthly, was: p.level})) : pickGrade();
 $('pskip').onclick = () => { if (monthly) p.snooze = Date.now() + 3 * 864e5; else p.placed = Date.now(); save(); hide(); render(); };
}
function pickGrade() {
 show(`<h2>What grade are you in?</h2><p class="mute">Grown-ups: pick the grade they're in now. We start a little below it and step down if needed.</p><div class="grades">${['Pre-K or Kindergarten', '1st grade', '2nd grade', '3rd grade or up'].map((g, i) => `<button class="big ${i ? 'alt' : 'go'}" data-gr="${i}">${g}</button>`).join('')}</div>`);
 $('box').onclick = e => { const b = e.target.closest('[data-gr]'); if (!b) return; const from = GRADE_START[+b.dataset.gr]; hide(); startRun({mode: 'place', level: from, from, first: from}); };
}
function placeAnswer(v, btn, secs) {
 const r = RUN, p = P(), q = r.q, ok = v === q.a;
 r.lock = true; if (!ok) r.err = M.why(q, v);
 record(ok ? 2 : 0, secs); if (ok) { p.coins += 1; r.coins += 1; }
 const fb = $('fb'); if (fb) { fb.className = 'fb ' + (ok ? 'ok' : 'mid'); fb.textContent = ok ? pick(['Yes!', 'Got it!', 'Nice!']) : "Okay, let's keep going!"; }
 if (btn) btn.classList.add(ok ? 'right' : 'x');
 if (ok) { sfx.ok(); celebrate(false); } else tone(440, .12, 'triangle');
 r.tries++; if (ok) r.good++;
 const quick = ok && secs < QUICK[r.level] * 1.5;
 let verdict = null;
 if (r.tries === 1 && quick) verdict = 'pass';
 else if (r.good >= 2) verdict = 'pass';
 else if (r.tries - r.good >= 2) verdict = 'stop';
 save(); drawTop();
 setTimeout(() => {
  if (!RUN || RUN !== r) return;
  if (verdict === 'pass') { p.known[r.level] = 1; r.passed = r.level; if (r.level >= M.L.length - 2) return finishPlace(true); r.level++; r.tries = 0; r.good = 0;
   if (r.ceiling !== undefined && r.level >= r.ceiling) return finishPlace(false); } // already missed this one earlier
  if (verdict === 'stop') {
   if (!r.monthly && r.level === r.from && r.from > 0) { // missed the very first skill: step down a grade and climb from there
    r.ceiling = r.level; r.from = Math.max(...GRADE_START.filter(g => g < r.from)); r.level = r.from; r.tries = 0; r.good = 0;
    const fb2 = $('fb'); if (fb2) fb2.textContent = "Let's try some a little easier!";
   } else return finishPlace(false);
  }
  nextQ();
 }, 750);
}
function finishPlace(top) {
 const r = RUN, p = P(), found = top ? M.L.length - 1 : r.level, known = r.passed === undefined ? r.from || 0 : r.passed + 1;
 let start = found;
 if (r.monthly) {
  // A monthly check can raise the level, but one off day shouldn't drop it. A miss below the
  // current level is flagged for review instead, and the grown-ups are told.
  if (found < r.was) { start = r.was; p.weak[found] = 1; note(p, 'place', found, `Monthly check: ${p.name} missed ${M.L[found].n}, which is below their level (${M.L[r.was].n}). Level kept; Practice will review ${M.L[found].n} until it's solid. If it keeps happening, use Level down.`); }
  else note(p, 'place', found, found > r.was ? `Monthly check: ${p.name} moved up from ${M.L[r.was].n} to ${M.L[found].n}. They've been learning!` : `Monthly check: ${p.name} is right where the app had them, at ${M.L[found].n}.`);
 }
 p.level = start; p.placed = Date.now(); p.snooze = 0; p.rec = []; p.fast = 0; p.retry = [];
 for (let i = 0; i < known; i++) syncSkill(p, i);
 if (!r.monthly) note(p, 'place', start, known ? `Level check: ${p.name} already knows ${known} skill${known === 1 ? '' : 's'} (up to ${M.L[known - 1].n}). Practice starts at ${M.L[start].n}.` : `Level check: ${p.name} starts at the very beginning, ${M.L[0].n}.`);
 save(); drawTop(); sfx.win(); confetti(); celebrate(true);
 show(`<h2>Level check done!</h2><div class="bigchar">${companion()}</div><p style="font-size:20px">${r.monthly ? (found > r.was ? `You've grown! You moved up <b>${found - r.was} skill${found - r.was === 1 ? '' : 's'}</b>!` : found < r.was ? "Good work! We'll practise a few older ones too." : 'Great job! You remembered everything.') : known ? `You already know <b>${known} skill${known === 1 ? '' : 's'}</b>!` : "We'll start with the basics. You'll be climbing fast!"}</p><p style="font-size:20px">Your level: <b>${esc(M.L[start].n)}</b></p><div class="btns"><button class="big alt" id="m1">Menu</button><button class="big go" id="m6">Start practice</button></div>`);
 $('m1').onclick = () => { hide(); stopRun(); MV = 'menu'; render(); };
 $('m6').onclick = () => { hide(); startRun({mode: 'practice'}); };
}
function finishDrill() {
 const r = RUN, p = P(), first = r.results.filter(x => x === 2).length, si = skillInfo(p, r.level), S2 = STAT[si.st];
 const good = first >= 6; save(); drawTop(); if (good) { sfx.win(); confetti(); celebrate(true); } else kidAct('hmm');
 show(`<h2>${good ? 'Great practice!' : 'Good effort!'}</h2><p style="font-size:20px">${first} of ${r.total} right on the first try. +${r.coins} coins</p><p style="font-size:20px">${esc(M.L[r.level].n)}: <b style="color:${S2.c}">${S2.k}</b></p><div class="btns"><button class="big alt" id="m1">My skills</button>${good ? '' : '<button class="big go" id="m5">Show me how</button>'}</div>`);
 $('m1').onclick = () => { hide(); stopRun(); MV = 'skills'; renderMath(); };
 if ($('m5')) $('m5').onclick = () => { hide(); startRun({mode: 'lesson', level: r.level}); };
}
function finishAdv(win) {
 const r = RUN, p = P(), W = WORLDS[r.w], key = r.w + '-' + (r.boss ? 'b' : r.s);
 const first = r.results.filter(x => x === 2).length;
 let stars = 0, gift = '', bonus = 0;
 if (win) {
  stars = r.boss ? 3 : first >= r.total ? 3 : first >= r.need ? 2 : 1;
  didRepeat(p, 'a' + key, r.boss ? Math.max(...W.bossLv) : r.level);
  const firstWin = !p.adv[key];
  p.adv[key] = Math.max(p.adv[key] || 0, stars);
  bonus = firstWin ? (r.boss ? 30 : 5) : r.quick ? 1 : 2;
  if (r.boss) { const it = A.IT[W.boss.gift]; if (it && !p.owned.includes(it.key)) { p.owned.push(it.key); p.fresh.push(it.key); gift = `<p style="font-size:20px">You won the <b>${esc(it.n)}</b>! Find it in the ${it.s === 'pet' ? 'Pets' : 'Closet'}.</p><div style="display:flex;justify-content:center">${A.icon(it, look(p)).replace('<svg', '<svg width="120" height="110"')}</div>`; } else if (firstWin) { bonus += 60; gift = '<p>You already have the prize, so here are 60 extra coins!</p>'; } }
  if (!r.boss && first - (r.aided || 0) >= r.need && r.level > p.level) { p.ups += r.level - p.level; p.level = r.level; p.rec = []; p.retry = []; }
  p.coins += bonus; sfx.win(); confetti(); celebrate(true);
 } else { sfx.no(); kidAct('hmm'); }
 save(); drawTop();
 const nextS = !r.boss ? (r.s + 1 < W.levels.length ? {w: r.w, s: r.s + 1} : {w: r.w, boss: true}) : (r.w + 1 < WORLDS.length ? {w: r.w + 1, s: 0} : null);
 show(win ? `<h2>${r.boss ? `You beat ${esc(W.boss.n)}!` : 'Stage cleared!'}</h2><div style="display:flex;justify-content:center">${starsHTML(stars).replace(/<i /g, '<i style="width:44px;height:44px" ')}</div><p style="font-size:20px">+${r.coins + bonus} coins</p>${r.qn ? '<p class="mute">Quick round: 1 coin each. Play with Games on for more!</p>' : ''}${gift}<div class="btns"><button class="big alt" id="m1">Map</button>${nextS ? '<button class="big go" id="m2">Next</button>' : ''}</div>`
  : `<h2>So close!</h2><p style="font-size:20px">${r.boss ? `${esc(W.boss.n)} got away this time.` : `You needed ${r.need} right.`} Try a lesson or some practice, then come back!</p><div class="btns"><button class="big alt" id="m1">Map</button><button class="big go" id="m3">Try again</button></div>`);
 $('m1').onclick = () => { hide(); stopRun(); MV = 'adv'; renderMath(); };
 if ($('m2')) $('m2').onclick = () => { hide(); advStart(nextS.w, nextS.boss ? 'b' : nextS.s); };
 if ($('m3')) $('m3').onclick = () => { hide(); startRun({mode: 'adv', w: r.w, s: r.s, boss: r.boss}); };
}

/* ---------------- lessons list ---------------- */
function renderSkills() {
 const p = P(), L = skillList(p);
 $('view').innerHTML = `<div class="row"><button class="back" data-menu>Menu</button><b>My skills</b></div><p class="mute">Every skill you've reached. Tap "Learn how" for a lesson, or "Practice" for 8 questions.</p>
 <div class="skills">${L.map(s => { const st = STAT[s.st]; return `<div class="skill" style="--c:${st.c}"><div class="sk-top"><span class="badge">${st.i}</span><div><b>${esc(M.L[s.lv].n)}</b><span class="mute">${st.k}${s.n ? ` · ${Math.round(s.acc * 100)}% first try` : ''}</span></div></div><div class="bar"><span style="width:${s.n ? Math.round(s.acc * 100) : 0}%;background:${st.c}"></span></div><div class="sk-btns"><button data-sk="${s.lv}" data-how="learn">Learn how</button><button data-sk="${s.lv}" data-how="drill">Practice</button></div></div>`; }).join('')}</div>`;
}
function renderLessons() {
 const p = P();
 $('view').innerHTML = `<div class="row"><button class="back" data-menu>Menu</button><b>Lessons</b></div><p class="mute">Each lesson shows how it works, then you try 5. Tap "Show me how" any time.</p>
 <div class="lessons">${M.L.slice(0, -1).map((l, i) => { const open = i <= p.level + 1 || p.lessons[i]; return `<button class="lcard ${open ? '' : 'lock'} ${i === p.level ? 'cur' : ''}" data-l="${i}" ${open ? '' : 'disabled'}><span class="lmeta"><span class="ln">${i + 1}</span><span class="gr">${l.gr === 'K' ? 'Kinder' : l.gr + ' grade'}</span>${i === p.level ? '<span class="here">You are here</span>' : ''}</span><b>${esc(l.n)}</b>${open ? starsHTML(p.lessons[i] || 0) : `<span class="lk">${LOCK}<span>Locked</span></span>`}</button>`; }).join('')}</div>`;
 $('view').querySelectorAll('[data-l]').forEach(b => b.onclick = () => startRun({mode: 'lesson', level: +b.dataset.l}));
}
/* ---------------- timed trial picker ---------------- */
function renderTrialPick() {
 const p = P(), top = Math.max(0, p.level);
 $('view').innerHTML = `<div class="row"><button class="back" data-menu>Menu</button><b>Timed Trial</b></div><p class="mute">Answer as many as you can in 60 seconds. Try to beat your own best score!</p>
 <div class="lessons">${M.L.slice(0, top + 1).map((l, i) => `<button class="lcard ${i === p.level ? 'cur' : ''}" data-t="${i}"><span class="mute">Best score: ${p.trial[i] || 0}</span><b>${esc(l.n)}</b></button>`).reverse().join('')}</div>`;
 $('view').querySelectorAll('[data-t]').forEach(b => b.onclick = () => countdown(+b.dataset.t));
}
function countdown(level) {
 let n = 3; show(`<h2 id="cd" style="font-size:96px">3</h2><p style="font-size:20px">Get ready!</p>`); sfx.tick();
 const iv = setInterval(() => { n--; if (n > 0) { $('cd').textContent = n; sfx.tick(); } else { clearInterval(iv); $('cd').textContent = 'Go!'; sfx.pop(); setTimeout(() => { hide(); startRun({mode: 'trial', level}); }, 450); } }, 700);
}
function trialTick() {
 const r = RUN; if (!r || r.mode !== 'trial') return clearInterval(TIMER);
 const left = r.ends - performance.now(), bar = $('tbar');
 if (bar) { bar.firstElementChild.style.width = Math.max(0, left / 600) + '%'; bar.classList.toggle('low', left < 10000); }
 const sc = $('tscore'); if (sc) sc.textContent = r.score;
 if (left < 10000 && left > 0 && Math.floor(left / 1000) !== r.lastTick) { r.lastTick = Math.floor(left / 1000); sfx.tick(); }
 if (left <= 0) { clearInterval(TIMER); r.lock = true; finishTrial(); }
}
function finishTrial() {
 const r = RUN, p = P(), best = p.trial[r.level] || 0, isBest = r.score > best && r.score > 0;
 if (isBest) { p.trial[r.level] = r.score; p.coins += 5; r.coins += 5; }
 if (r.score >= 5) didRepeat(p, 't' + r.level, r.level);
 const tries = r.results.length, acc = tries ? Math.round(r.results.filter(x => x).length / tries * 100) : 0;
 save(); drawTop(); sfx.win(); if (isBest) { confetti(); celebrate(true); }
 show(`<h2>Time's up!</h2><div class="big-score">${r.score}</div><p style="font-size:20px">${isBest ? 'New best score! +5 bonus coins' : `Your best is ${best}`}</p><p>${acc}% right · +${r.coins} coins</p>${r.missed.length ? `<p class="mute">Practise these:</p><div class="missed">${r.missed.slice(0, 12).map(m => `<span>${esc(m)}</span>`).join('')}</div>` : ''}<div class="btns"><button class="big alt" id="m1">Menu</button><button class="big go" id="m2">Play again</button></div>`);
 const lv = r.level;
 $('m1').onclick = () => { hide(); stopRun(); MV = 'trial'; renderMath(); };
 $('m2').onclick = () => { hide(); countdown(lv); };
}
/* ---------------- adventure map ---------------- */
const worldOpen = (p, w) => w === 0 || !!p.adv[(w - 1) + '-b'] || WORLDS[w].levels[0] <= p.level;
const stageOpen = (p, w, s) => worldOpen(p, w) && (s === 0 || !!p.adv[w + '-' + (s - 1)] || WORLDS[w].levels[s] <= p.level);
const bossOpen = (p, w) => worldOpen(p, w) && (WORLDS[w].levels.every((_, s) => p.adv[w + '-' + s]) || WORLDS[w].levels[WORLDS[w].levels.length - 1] < p.level);
/* Each open world is a winding trail through a small, original landmark scene. One "Continue" button
   up top starts the next stage, and the next stage on the trail has the kid's head and a tap ripple.
   Two layouts: two rows on wide panels, three on narrow ones (CSS picks with a container query). */
const WDECO = ['\ud83c\udf4e', '\ud83d\udc1a', '\u2744\ufe0f', '\u2728'];
const TRAIL = {wide: [[11, 30], [36, 30], [61, 30], [87, 30], [79, 74], [53, 74], [22, 72]], narrow: [[17, 16], [50, 16], [83, 16], [83, 49], [50, 49], [17, 49], [50, 83]]};
const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="0" width="4" height="12" rx="1" fill="#8a5a2b"/><circle r="10" cy="-4" fill="#4fae3e"/><circle r="7" cx="-6" cy="-1" fill="#5cbf48"/><circle r="2" cx="-4" cy="-6" fill="#e8413c"/><circle r="2" cx="4" cy="-2" fill="#e8413c"/><circle r="2" cx="1" cy="-10" fill="#e8413c"/></g>`;
const palm = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0 Q3 -12 1 -24" stroke="#9a6a3a" stroke-width="3" fill="none"/><path d="M1 -24 q-12 -4 -18 4 M1 -24 q12 -4 18 4 M1 -24 q-6 -10 -16 -10 M1 -24 q6 -10 16 -10" stroke="#3fa34d" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
const pine = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -16 L8 0 H-8Z M0 -24 L6 -10 H-6Z" fill="#2f7d5b"/><path d="M0 -24 L3 -17 H-3Z" fill="#fff"/><rect x="-1.5" y="0" width="3" height="4" fill="#6b4a2b"/></g>`;
const SCENE = [
 /* Apple Meadow: rolling hills, apple trees, a little bear cave at the end */
 `<rect width="200" height="100" fill="#e7f6d9"/><path d="M0 70 Q50 55 100 68 T200 62 V100 H0Z" fill="#cdebb6"/><path d="M0 88 Q60 76 120 86 T200 84 V100 H0Z" fill="#bde3a1"/>${tree(8, 52, .9)}${tree(70, 46, .8)}${tree(190, 50)}${tree(130, 92, .7)}<path d="M4 98 a14 12 0 0 1 28 0Z" fill="#8a6a4a"/><path d="M11 98 a7 7 0 0 1 14 0Z" fill="#3b2a1a"/>`,
 /* Sunny Beach: sea and sand, palms, a dock */
 `<rect width="200" height="100" fill="#f7e7b9"/><path d="M0 0 H200 V40 Q150 48 100 40 T0 42Z" fill="#9fd8f5"/><path d="M0 34 Q25 30 50 34 T100 34 T150 34 T200 34" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>${palm(10, 60)}${palm(188, 58)}${palm(118, 96)}<rect x="160" y="84" width="34" height="4" fill="#a8743f"/><rect x="164" y="88" width="3" height="8" fill="#8a5a2b"/><rect x="186" y="88" width="3" height="8" fill="#8a5a2b"/>`,
 /* Snowy Peaks: mountains and pines */
 `<rect width="200" height="100" fill="#eaf3fb"/><path d="M0 60 L30 24 L52 50 L80 14 L112 52 L140 26 L170 54 L200 30 V100 H0Z" fill="#cfe0f1"/><path d="M30 24 L36 32 L24 32Z M80 14 L88 24 L72 24Z M140 26 L146 34 L134 34Z" fill="#fff"/>${pine(8, 66)}${pine(192, 64, 1.2)}${pine(124, 98, .9)}${pine(40, 98, .8)}`,
 /* Star Space: night sky, planets, stars */
 `<rect width="200" height="100" fill="#2b2160"/>${Array.from({length: 40}, (_, i) => `<circle cx="${(i * 47) % 200}" cy="${(i * 29) % 100}" r="${i % 3 ? .6 : 1.1}" fill="#fff" opacity=".8"/>`).join('')}<circle cx="182" cy="18" r="10" fill="#f6b24a"/><ellipse cx="182" cy="18" rx="16" ry="3.5" fill="none" stroke="#ffd98a" stroke-width="1.5"/><circle cx="14" cy="90" r="7" fill="#7ad0c8"/>`
];
function nextStage(p) {
 for (let w = 0; w < WORLDS.length; w++) {
  if (!worldOpen(p, w)) continue;
  for (let s = 0; s < WORLDS[w].levels.length; s++) if (stageOpen(p, w, s) && !p.adv[w + '-' + s]) return {w, s};
  if (bossOpen(p, w) && !p.adv[w + '-b']) return {w, s: 'b'};
 }
 return null;
}
function renderMap() {
 const p = P(), nx = nextStage(p);
 const head = `<svg class="me" viewBox="30 30 140 140" aria-hidden="true">${A.char(Object.assign(look(p), {eq: Object.assign({}, p.eq, {back: null, hand: null})}))}</svg>`;
 const nxName = nx && (nx.s === 'b' ? `${WORLDS[nx.w].boss.n}` : `${WORLDS[nx.w].n}, stage ${nx.s + 1}${stageMech(WORLDS[nx.w].levels[nx.s]) ? ': ' + MECH_N[stageMech(WORLDS[nx.w].levels[nx.s])][0] : ''}`);
 const hero = nx ? `<button class="hero" id="advgo"><span class="play" aria-hidden="true"></span><span class="ht"><span>${nx.s === 'b' ? 'Boss battle!' : 'Continue your adventure'}</span><b>${esc(nxName)}</b></span></button>`
  : '<div class="hero done"><span class="ht"><b>You cleared every stage!</b><span>Play any stage again to win more stars.</span></span></div>';
 $('view').innerHTML = `<div class="row"><button class="back" data-menu>Menu</button><b>Adventure</b></div>${hero}` + WORLDS.map((W, w) => {
  const hd = right => `<h3><span><span class="wd" aria-hidden="true">${WDECO[w]}</span>${esc(W.n)}</span><small>${right}</small></h3>`;
  if (!worldOpen(p, w)) return `<div class="world locked" style="--wc:${W.c}">${hd('Locked')}<div class="wlock"><svg viewBox="-60 -112 120 116" aria-hidden="true">${A.pet(W.boss.pet)}</svg><div><b>${W.levels.length} stages and ${esc(W.boss.n)}</b><span>Opens when you beat ${esc(WORLDS[w - 1].boss.n)} or reach Level ${W.levels[0] + 1}.</span></div><span class="lk">${LOCK}</span></div></div>`;
  const pos = i => `--x1:${TRAIL.wide[i][0]}%;--y1:${TRAIL.wide[i][1]}%;--x2:${TRAIL.narrow[i][0]}%;--y2:${TRAIL.narrow[i][1]}%`;
  const done = W.levels.map((_, s) => !!p.adv[w + '-' + s]); let reach = 0; while (reach < done.length && done[reach]) reach++; // cleared stages in a row from the start
  const line = (pts, cls) => `<svg class="tline ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.map(q => q.join(',')).join(' ')}" class="todo" vector-effect="non-scaling-stroke"/>${reach ? `<polyline points="${pts.slice(0, reach + 1).map(q => q.join(',')).join(' ')}" class="did" vector-effect="non-scaling-stroke"/>` : ''}</svg>`;
  const nodes = W.levels.map((lv, s) => { const open = stageOpen(p, w, s), st = p.adv[w + '-' + s] || 0, isNx = nx && nx.w === w && nx.s === s, sm = stageMech(lv);
   return `<button class="node ${open ? '' : 'lock'} ${isNx ? 'nxt' : ''}" style="${pos(s)}" data-w="${w}" data-s="${s}" ${open ? '' : 'disabled'} aria-label="Stage ${s + 1}: ${esc(M.L[lv].n)}${sm ? ', ' + MECH_N[sm][0] : ''}${open ? '' : ', locked'}${isNx ? ', next' : ''}">${isNx ? head : ''}<span class="c">${s + 1}</span>${open ? '' : `<span class="lkb">${LOCK}</span>`}${sm ? `<span class="mk" aria-hidden="true">${MECH_N[sm][1]}</span>` : ''}${starsHTML(st)}</button>`; }).join('');
  const bo = bossOpen(p, w), bst = p.adv[w + '-b'], bNx = nx && nx.w === w && nx.s === 'b';
  return `<div class="world" style="--wc:${W.c}">${hd(`${done.filter(Boolean).length} of ${W.levels.length} stages`)}<div class="trail">${SCENE[w] ? `<svg class="tscene" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${SCENE[w]}</svg>` : ''}${line(TRAIL.wide, 'lw')}${line(TRAIL.narrow, 'ln')}${nodes}<button class="node bossn ${bo ? '' : 'lock'} ${bNx ? 'nxt' : ''}" style="${pos(6)}" data-w="${w}" data-s="b" ${bo ? '' : 'disabled'} aria-label="Boss: ${esc(W.boss.n)}${bo ? '' : ', locked'}${bNx ? ', next' : ''}">${bNx ? head : ''}<span class="c"><svg viewBox="-60 -112 120 116">${A.pet(W.boss.pet)}</svg></span><span class="bl">${bst ? 'Beaten!' : 'Boss'}</span></button></div></div>`;
 }).join('');
 $('view').querySelectorAll('[data-w]').forEach(b => b.onclick = () => advStart(+b.dataset.w, b.dataset.s === 'b' ? 'b' : +b.dataset.s));
 if ($('advgo')) $('advgo').onclick = () => advStart(nx.w, nx.s);
}
function advStart(w, s) {
 const W = WORLDS[w], p = P();
 if (s === 'b') {
  const it = A.IT[W.boss.gift];
  show(`<h2>${esc(W.boss.n)}!</h2><div style="display:flex;justify-content:center"><svg viewBox="-60 -112 120 116" width="160" height="150">${A.pet(W.boss.pet)}</svg></div><p style="font-size:20px">Answer <b>7</b> questions right to win${it ? ` the <b>${esc(it.n)}</b>` : ''}! You have 10 tries.</p><div class="btns"><button class="big alt" id="m1">Not yet</button><button class="big" id="m2">Battle!</button></div>`);
  $('m1').onclick = () => { hide(); MV = 'adv'; renderMath(); };
  $('m2').onclick = () => { hide(); startRun({mode: 'adv', w, s: null, boss: true}); };
  return;
 }
 startRun({mode: 'adv', w, s});
}

/* ---------------- closet and home ---------------- */
const SHOP_CATS = {closet: [['look', 'My look'], ['top', 'Tops'], ['dress', 'Dresses'], ['bottom', 'Pants and skirts'], ['shoes', 'Shoes'], ['head', 'Hats'], ['face', 'Glasses'], ['neck', 'Necklaces'], ['back', 'Wings and capes'], ['hand', 'Hold'], ['pet', 'Pets']], home: [['bg', 'Places'], ['house', 'Homes'], ['deco', 'Garden']]};
function isOn(p, it) { const st = {eq: p.eq, deco: p.deco}; if (it.s === 'deco') return st.deco.includes(it.id); if (it.s === 'top' || it.s === 'bottom') return !p.eq.dress && p.eq[it.s] === it.id; return p.eq[it.s] === it.id; }
function renderShop(closet) {
 const p = P(); if (!p) return;
 const cats = SHOP_CATS[closet ? 'closet' : 'home'];
 let cur = closet ? CAT : HCAT; if (!cats.some(c => c[0] === cur)) cur = cats[0][0];
 let h = `<div class="cats" role="group" aria-label="Sections">${cats.map(([k, n]) => { const nn = freshOf(p).filter(x => A.IT[x].s === k).length; return `<button class="chip" data-c="${k}" aria-pressed="${k === cur}"${nn ? ` data-n="${nn}"` : ''}><span class="ci">${CAT_ICON[k] || ''}</span>${n}</button>`; }).join('')}</div>`;
 if (PREV && PREV.earn) h += `<div class="tryon"><span>Trying on: ${esc(PREV.n)}</span><span>Trophy prize! ${esc(earnHow(PREV))} to win it.</span><button id="nobuy">Okay</button></div>`;
 else if (PREV) { const need = PREV.p - p.coins; h += `<div class="tryon"><span>Trying on: ${esc(PREV.n)}</span>${need <= 0 ? `<button class="buy" id="buy">Buy for ${PREV.p} coins</button>` : `<span>You need ${need} more coins. Play some math!</span>`}<button id="nobuy">${need <= 0 ? 'Not now' : 'Okay'}</button></div>`; }
 if (cur === 'look') h += `<div class="lbl">My name</div><div class="row namer"><input type="text" id="rn" maxlength="14" autocomplete="off" value="${esc(p.name)}" aria-label="My name"><button class="chip" id="rnok">Save name</button></div>` + `<div class="lbl">My victory dance</div><div class="cheers">${CHEERS.map(([k, n, e]) => `<button class="chip" data-cheer="${k}" aria-pressed="${(p.cheer || 'mix') === k}"><span class="ci" aria-hidden="true">${e}</span>${n}</button>`).join('')}</div>` + lookEditor(p, false);
 else {
  const L = look(p);
  h += `<div class="grid">${A.I.filter(i => i.s === cur).map(it => { const own = p.owned.includes(it.key), on = isOn(p, it), poor = !own && p.coins < it.p, lockd = !own && it.earn, nw = own && p.fresh.includes(it.key); return `<button class="item ${on ? 'on' : ''} ${poor ? 'poor' : ''} ${lockd ? 'earn' : ''} ${nw ? 'new' : ''}" data-k="${it.key}">${nw ? '<span class="newtag">NEW!</span>' : ''}${A.icon(it, L)}<span class="nm">${esc(it.n)}</span><span class="pr">${on ? (/top|bottom|dress|shoes|head|face|neck|back|hand/.test(it.s) ? 'Wearing' : it.s === 'pet' ? 'With you' : 'In use') : own ? 'Yours' : lockd ? `${LOCK} Trophy` : COIN + it.p}</span></button>`; }).join('')}</div>`;
  if (cur === 'dress') h += '<p class="mute">Tap the dress you are wearing to switch back to a top and pants.</p>';
 }
 $('view').innerHTML = h;
 { const ac = $('view').querySelector('.cats .chip[aria-pressed=true]'); if (ac) ac.scrollIntoView({block: 'nearest', inline: 'center'}); }
 if (FINDING) { FINDING = false; const nw = $('view').querySelector('.item.new'); if (nw) setTimeout(() => nw.scrollIntoView({block: 'center', behavior: RM.matches ? 'auto' : 'smooth'}), 60); }
}
$('view').addEventListener('click', e => {
 if (TAB === 'math' || TAB === 'read') return;
 const p = P(), b = e.target.closest('button'); if (!b) return;
 if (b.dataset.cheer) { p.cheer = b.dataset.cheer; save(); render(); kidAct(p.cheer === 'mix' ? pick(['jump', 'twirl', 'dance', 'flip']) : p.cheer); fx('star', 158, 120, 5); return; }
 if (b.dataset.c) { if (TAB === 'closet') CAT = b.dataset.c; else HCAT = b.dataset.c; PREV = null; drawScene(); return render(); }
 if (b.id === 'buy' && PREV && !PREV.earn) { if (p.coins >= PREV.p) { p.coins -= PREV.p; p.owned.push(PREV.key); const st = applyItem({eq: p.eq, deco: p.deco}, PREV); p.eq = st.eq; p.deco = st.deco; PREV = null; save(); sfx.coin(); confetti(); drawTop(); drawScene(); render(); setTimeout(() => { kidAct('dance'); kidSay('I love it!'); fx('star', 158, 120, 8); }, 60); } return; }
 if (b.id === 'nobuy') { PREV = null; drawScene(); return render(); }
 if (b.id === 'rnok') { const n = $('rn').value.trim().slice(0, 14); if (!n) { const i = $('rn'); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); return; } p.name = n; save(); drawTop(); sfx.pop(); kidAct('wave'); kidSay(`I'm ${n.slice(0, 10)}!`); return; }
 if (b.dataset.k) {
  const it = A.IT[b.dataset.k]; if (!it) return;
  if (!p.owned.includes(it.key)) { PREV = it; drawScene(); render(); setTimeout(() => { kidAct(it.s === 'pet' ? 'wow' : 'twirl'); if (it.s === 'pet') petAct('hop'); }, 40); tone(700, .08, 'triangle'); return; }
  PREV = null; p.fresh = p.fresh.filter(k => k !== it.key);
  if (it.s === 'dress' && p.eq.dress === it.id) { p.eq.dress = null; }
  else if (isOn(p, it) && /top|bottom|shoes|bg/.test(it.s)) { /* already wearing; keep */ }
  else { const st = applyItem({eq: p.eq, deco: p.deco}, it); p.eq = st.eq; p.deco = st.deco; }
  save(); sfx.pop(); drawScene(); render(); drawTop();
  setTimeout(() => { if (it.s === 'pet' && p.eq.pet) { petAct('hop'); petSay(it.say); } else if (it.s === 'house' || it.s === 'deco' || it.s === 'bg') fx('spark', 380, 170, 6); else { kidAct('twirl'); kidSay(pick(['Looking good!', 'So stylish!', 'I like it!'])); } }, 40);
 }
 if (b.dataset.gender || b.dataset.skin || b.dataset.hc || b.dataset.eye || b.dataset.hair) {
  editLook(p, b); save(); drawScene(); drawTop(); render(); setTimeout(() => kidAct('giggle'), 30);
 }
});
function editLook(o, b) { if (b.dataset.gender) o.g = b.dataset.gender; if (b.dataset.skin) o.skin = +b.dataset.skin; if (b.dataset.hc) o.hc = +b.dataset.hc; if (b.dataset.eye) o.eye = +b.dataset.eye; if (b.dataset.hair) o.hair = +b.dataset.hair; }
function lookEditor(o, withGender) {
 const L = {g: o.g, skin: o.skin, hair: o.hair, hc: o.hc, eye: o.eye, eq: o.eq || {}};
 return `<div class="opts">
 <div class="lbl">Boy or girl</div><div class="row">${['boy', 'girl'].map(g => `<button class="chip" data-gender="${g}" aria-pressed="${o.g === g}">${g === 'boy' ? 'Boy' : 'Girl'}</button>`).join('')}</div>
 <div class="lbl">Skin</div><div class="sw">${A.SKIN.map((c, i) => `<button style="background:${c}" data-skin="${i}" aria-pressed="${o.skin === i}" aria-label="Skin tone ${i + 1}"></button>`).join('')}</div>
 <div class="lbl">Hair color</div><div class="sw">${A.HAIRC.map((c, i) => `<button style="background:${c}" data-hc="${i}" aria-pressed="${o.hc === i}" aria-label="${A.HAIRN[i]} hair"></button>`).join('')}</div>
 <div class="lbl">Eyes</div><div class="sw">${A.EYES.map((c, i) => `<button style="background:${c}" data-eye="${i}" aria-pressed="${o.eye === i}" aria-label="Eye color ${i + 1}"></button>`).join('')}</div>
 <div class="lbl">Hair style (all free!)</div><div class="hairs">${A.HAIR.map((h, i) => `<button data-hair="${i}" aria-pressed="${o.hair === i}">${A.hairIcon(L, i)}${esc(h.n)}</button>`).join('')}</div></div>`;
}

/* ---------------- overlays ---------------- */
function show(h, wide) { $('box').className = 'box' + (wide ? ' wide' : ''); $('box').innerHTML = h; $('ov').hidden = false;
 if ($('box').querySelector('.bigchar, .uberstage')) {
  kidAct(P()?.cheer && P().cheer !== 'mix' ? P().cheer : 'wave');
  if ($('box').querySelector('.petMove')) petAct();
 }
}
function hide() {
 $('ov').hidden = true; $('box').onclick = null;
 // A trophy earned at the end of a run pops up as soon as the results screen closes (never mid-trial or mid-check).
 setTimeout(() => { const p = P(), r = RUN; if (!p || !$('ov').hidden || (r && !r.lock && (r.mode === 'trial' || r.mode === 'place'))) return; if (checkTrophies(p) || p.troQ.length) showTrophy(); }, 60);
}
function players() {
 show(`<h2>Who's playing?</h2><div class="players">${S.ps.map(p => `<button data-p="${p.id}">${playerFace(p)}${esc(p.name)}<span class="mute">Level ${p.level + 1}</span></button>`).join('')}${S.ps.length < 6 ? `<button data-p="new"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="var(--line)"/><path d="M50 30 V70 M30 50 H70" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/></svg>New player</button>` : ''}</div>${P() ? '<button class="big alt" id="pbk">Back</button>' : ''}`);
 $('box').onclick = e => { if (e.target.id === 'pbk') { hide(); return; } const b = e.target.closest('[data-p]'); if (!b) return; if (b.dataset.p === 'new') return creator(); if (b.dataset.p === S.cur) { hide(); return; } stopRun(); S.cur = b.dataset.p; save(); start(); };
}
function creator() {
 const o = {g: null, skin: 1, hair: 0, hc: 1, eye: 0, name: ''};
 const pv = () => { const t = newP('x', o.g || 'boy'); return Object.assign({}, o, {eq: t.eq}); };
 const step1 = () => {
  const portrait = (g,hair) => `<svg class="portrait" viewBox="-12 -16 224 330" aria-hidden="true">${A.char(newP('Buddy',g,1,hair,1,0))}</svg>`;
  show(`<h2>Make your buddy!</h2><p>Choose a buddy to get started.</p><div class="gb"><button data-g="boy">${portrait('boy',0)}Boy</button><button data-g="girl">${portrait('girl',9)}Girl</button></div>${P() || S.ps.length ? '<button class="big alt" id="bk">Back</button>' : ''}`);
  $('box').querySelectorAll('.portrait').forEach(el => kidAct('wave',el));
  $('box').onclick = e => { const t = e.target.closest('[data-g]'); if (t) { o.g = t.dataset.g; o.hair = o.g === 'girl' ? 9 : 0; step2(); } if (e.target.id === 'bk') players(); };
 };
 const step2 = () => {
  const draw = () => {
   $('pv').innerHTML = `<svg viewBox="-10 -20 220 320">${A.char(pv(), 'happy')}</svg>`;
   $('opts').innerHTML = lookEditor(pv(), true);
  };
  show(`<h2>Make your buddy!</h2><div class="builder"><div class="pv" id="pv"></div><div class="opts"><div class="lbl">Your name</div><input type="text" id="nm" maxlength="14" autocomplete="off" placeholder="Type your name" value="${esc(o.name)}"><div id="opts"></div></div></div><div class="btns mkbar"><button class="big alt" id="bk2">Back</button><button class="big go" id="mk">Let's play!</button></div>`, true);
  draw();
  $('nm').oninput = e => { o.name = e.target.value; };
  $('box').onclick = e => {
   const b = e.target.closest('button'); if (!b) return;
   if (b.id === 'bk2') return step1();
   if (b.id === 'mk') { const n = $('nm').value.trim(); if (!n) { const i = $('nm'); i.focus(); i.classList.remove('shake'); void i.offsetWidth; i.classList.add('shake'); return; } const p = newP(n.slice(0, 14), o.g, o.skin, o.hair, o.hc, o.eye); S.ps.push(p); S.cur = p.id; save(); start(); setTimeout(() => { kidAct('dance'); kidSay(`Hi ${n.slice(0, 10)}!`); placeIntro(); }, 400); return; }
   if (b.dataset.gender || b.dataset.skin || b.dataset.hc || b.dataset.eye || b.dataset.hair) { editLook(o, b); draw(); sfx.pop(); }
  };
 };
 step1();
}
function openChest() {
 const p = P(), d = dayInfo(p); if (d.open || d.n < GOAL || (RUN && RUN.mode === 'trial')) return;
 const lid = '<path class="lid" d="M20 60 Q20 30 60 30 Q100 30 100 60Z" fill="#c98a3a" stroke="#8a5a2b" stroke-width="4"/>';
 show(`<h2>Treasure chest!</h2><p style="font-size:20px">You answered ${GOAL} questions today. Tap the chest!</p><button id="cst" style="align-self:center"><svg viewBox="0 0 120 110" width="200" height="180"><g id="lidg">${lid}<rect x="54" y="48" width="12" height="14" rx="2" fill="#ffc83d"/></g><rect x="20" y="58" width="80" height="44" rx="6" fill="#a86d35" stroke="#8a5a2b" stroke-width="4"/><rect x="20" y="70" width="80" height="6" fill="#ffc83d"/></svg></button><div id="cres"></div>`);
 $('cst').onclick = () => {
  if (d.open) return; d.open = true; const n = R(15, 30); p.coins += n; save(); drawTop(); sfx.chest(); confetti(); celebrate(true);
  const g = $('lidg'); tw(500, t => g.setAttribute('transform', `rotate(${(-60 * t).toFixed(0)} 20 60)`));
  $('cres').innerHTML = `<p style="font-size:28px;font-weight:800">+${n} coins!</p><div class="btns"><button class="big go" id="okb">Yay!</button></div>`;
  $('okb').onclick = () => { hide(); render(); };
 };
}
document.addEventListener('click', e => { if (e.target.closest('#chestgo')) openChest(); });
/* grown-ups: hold the button for a moment so kids don't wander in */
let holdT = 0;
$('par').addEventListener('pointerdown', () => { holdT = setTimeout(gate, 1200); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(x => $('par').addEventListener(x, () => clearTimeout(holdT)));
$('par').addEventListener('keydown', e => { if (e.key === 'Enter') gate(); });
/* a question an 8-year-old can't answer yet, so the coin button stays a grown-up thing */
function gate() {
 if (RUN && RUN.mode === 'trial') { stopRun(); MV = 'menu'; }
 const x = R(13, 29), y = R(6, 9), a = x * y;
 show(`<h2>Grown-ups only</h2><p style="font-size:20px">What is ${x} ${'\u00d7'} ${y}?</p><input type="text" id="gk" inputmode="numeric" maxlength="4" autocomplete="off" style="font-size:28px;text-align:center"><div class="btns"><button class="big alt" id="gx">Cancel</button><button class="big go" id="gok">Open</button></div>`);
 const go = () => { if (+$('gk').value.trim() === a) parents(); else { hide(); render(); } };
 $('gok').onclick = go; $('gk').onkeydown = e => { if (e.key === 'Enter') go(); };
 $('gx').onclick = () => { hide(); render(); };
 setTimeout(() => $('gk') && $('gk').focus(), 50);
}
function report(p) {
 const L = skillList(p), nm = s => esc(M.L[s.lv].n), when = d => { if (!d) return '-'; const days = Math.floor((Date.now() - d) / 864e5); return days < 1 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`; };
 const grp = k => L.filter(s => k.includes(s.st));
 const known = grp(['passed']), strong = grp(['star']), slow = grp(['slow']), close = grp(['close']), help = grp(['help']), check = grp(['check']);
 const errs = {}; p.log.slice(-150).forEach(x => { if (x.e && x.e !== 'other') errs[x.e] = (errs[x.e] || 0) + 1; });
 const pats = Object.keys(errs).filter(k => errs[k] >= 2).sort((a, b) => errs[b] - errs[a]).slice(0, 3);
 const list = (a, f) => a.length ? a.map(f).join('') : '<li class="mute">None yet</li>';
 return `<div class="rep">
  <div class="rg"><h4 style="color:#b58500">Strong</h4><ul>${list(strong, s => `<li>${nm(s)}</li>`)}</ul></div>
  ${known.length ? `<div class="rg"><h4 style="color:#13a3a0">Already knows (passed the level check)</h4><ul>${list(known, s => `<li>${nm(s)}</li>`)}</ul><p class="mute" style="font-size:13px">Checked with 1 to 3 questions each. These come back in Practice now and then to confirm.</p></div>` : ''}
  <div class="rg"><h4 style="color:#e8642c">Needs help</h4><ul>${list(help, s => `<li><b>${nm(s)}</b>: ${Math.round(s.acc * 100)}% first try${s.top ? `. Most common mistake: ${esc(M.MISTAKES[s.top].n.toLowerCase())}` : ''}. The app will suggest its lesson.</li>`)}</ul></div>
  <div class="rg"><h4 style="color:#2a9d5c">Getting there</h4><ul>${list(close.concat(slow), s => `<li>${nm(s)}: ${s.st === 'slow' ? `accurate, but ${s.med.toFixed(1)}s per answer (aim: about ${QUICK[s.lv]}s)` : `${Math.round(s.acc * 100)}% first try`}</li>`)}</ul></div>
  ${check.length ? `<div class="rg"><h4 style="color:#7b61ff">Check-up due</h4><ul>${list(check, s => `<li>${nm(s)} (last practiced ${when(s.last)})</li>`)}</ul></div>` : ''}
  ${pats.length ? `<div class="rg wide"><h4>Mistake patterns (last 150 answers)</h4><ul>${pats.map(k => `<li><b>${esc(M.MISTAKES[k].n)}</b> (${errs[k]} times). ${esc(M.MISTAKES[k].g)}</li>`).join('')}</ul></div>` : ''}
 </div>
 <details><summary style="font-weight:800;min-height:44px;display:flex;align-items:center">Skill by skill</summary><table class="sktab"><tr><th>Skill</th><th>Status</th><th>First try</th><th>With helper</th><th>Speed</th><th>Last</th></tr>${L.map(s => `<tr><td>${nm(s)}</td><td style="color:${STAT[s.st].c};font-weight:800">${STAT[s.st].g}</td><td>${s.n ? Math.round(s.acc * 100) + '%' : '-'}</td><td>${s.aided || '-'}</td><td>${s.med ? s.med.toFixed(1) + 's' : '-'}</td><td>${when(s.last)}</td></tr>`).join('')}</table><p class="mute">Status uses each skill's last 12 answers done without help. "With helper" counts right answers given while a hands-on helper was showing (after a miss); they earn coins and stars but don't count toward Strong or move the level up. Strong means 85% or more right on the first try at a quick pace. Strong skills come back for a check-up after a week away, and older shaky skills are mixed into Practice every 5th question.</p></details>`;
}
/* ---------------- reading ----------------
   Its own level ladder (read.js), separate from math, sharing the buddy, coins and daily chest.
   Reading check: starts from the grade a grown-up picks and climbs. 2 right passes a level, 2 wrong
   stops; missing the very first level steps down a grade once. Practice: rounds of 8 at the reading level,
   with an easier review now and then. 8 of the last 10 right on the first try moves up; 1 or fewer of the last 6 (or 3 of
   the last 8) steps back one level and tells the grown-ups. A miss gets a hint and one more try. */
const RL = MBRead.L, RD_GOAL = 8, RD_ROUND = 8;
let RD = null, RDV = 'menu'; // RDV: which reading screen shows when no round is running (menu or lessons)
function rdOf(p) { return p.rd; }
function rdCheckDue(p) { return p.rd.placed && Date.now() - p.rd.placed > MONTH; }
function rdHist(p, lv, why) { p.rd.hist.push({d: Date.now(), lv, why}); if (p.rd.hist.length > 80) p.rd.hist.splice(0, p.rd.hist.length - 80); }
function rdGrade(lv) { const g = RL[lv].g; return /^K$|Pre-K/.test(g) ? g.replace('K', 'Kindergarten').replace('Pre-Kindergarten', 'Pre-K') : g + ' grade'; }
function rdProgress(p) { const r = p.rd.rec.slice(-10); return {got: r.filter(x => x === 2).length, n: r.length}; }
function renderRead() {
 const p = P(); if (!p) return;
 enter('read:' + (RD ? 'run' : 'menu'));
 if (RD) return RD.phase === 'learn' ? renderReadLearn() : renderReadQ();
 if (RDV === 'lessons' && p.rd.placed) return renderReadLessons();
 const rd = p.rd, lv = rd.level, pr = rdProgress(p), due = rdCheckDue(p);
 if (!rd.placed) {
  $('view').innerHTML = `<div class="next rd-start"><div class="row"><span class="tag">Reading</span><b>Let's find your reading level!</b></div>
   <p style="margin:0;font-size:19px">A few quick questions. They start easy and get harder, so it's okay to miss some.</p>
   <button class="go-next" id="rdplace"><span class="play" aria-hidden="true"></span><span class="gt"><span>Start here</span><b>Reading check</b><span>About 5 minutes</span></span><span class="gic" aria-hidden="true">\ud83d\udcd6</span></button></div>`;
  $('rdplace').onclick = () => rdPickGrade();
  return;
 }
 const top = lv >= RL.length - 1, needLes = !rd.les[lv];
 $('view').innerHTML = `<div class="next"><div class="row"><span class="tag">Reading level ${lv + 1}</span><b>${esc(RL[lv].n)}</b></div>
  ${top ? '<p style="margin:0">Top reading level! Keep reading to stay sharp.</p>' : `<div class="rd-prog" aria-label="${pr.got} of ${RD_GOAL} right to move up"><div class="bar"><span style="width:${Math.min(100, pr.got / RD_GOAL * 100)}%"></span></div><span>${pr.got} of ${RD_GOAL} right to reach level ${lv + 2}</span></div>`}
  ${needLes ? `<button class="go-next" id="rdles"><span class="play" aria-hidden="true"></span><span class="gt"><span>Your next step</span><b>Lesson: ${esc(RL[lv].n)}</b><span>Learn it, then pass the check for a star</span></span><span class="gic" aria-hidden="true">\ud83c\udf93</span></button>` : `<button class="go-next" id="rdgo"><span class="play" aria-hidden="true"></span><span class="gt"><span>Your next step</span><b>Read now</b><span>${RD_ROUND} questions at your level</span></span><span class="gic" aria-hidden="true">\ud83d\udcd6</span></button>`}</div>
  ${needLes ? `<button class="skillsb" id="rdgo"><b>Read now</b><span>${RD_ROUND} questions at your level</span></button>` : ''}
  <button class="skillsb" id="rdlist"><b>Reading lessons</b><span>${Object.keys(rd.les).length} of ${RL.length} done</span></button>
  ${due ? '<button class="skillsb" id="rdcheck"><b>Monthly reading check</b><span>See how much you have grown!</span></button>' : ''}
  <div class="rd-stats"><span><b>${rd.log.length}</b> reading answers</span><span><b>${rd.stories}</b> stories read</span><span>\ud83d\udd75\ufe0f <b>${rd.proofs}</b> proofs found</span><span>Best streak: <b>${rd.best}</b></span></div>`;
 $('rdgo').onclick = () => rdStart({mode: 'practice'});
 if ($('rdles')) $('rdles').onclick = () => rdStart({mode: 'lesson', level: lv});
 $('rdlist').onclick = () => { RDV = 'lessons'; render(); };
 if ($('rdcheck')) $('rdcheck').onclick = () => { const from = Math.max(0, lv - 1); rdStart({mode: 'place', level: from, from, monthly: true, was: lv}); };
}
function rdPickGrade() {
 show(`<h2>What grade are you in?</h2><p class="mute">Grown-ups: pick the grade they're in now. The reading check starts a little below it and steps down if needed.</p><div class="grades">${['Pre-K or Kindergarten', '1st grade', '2nd grade', '3rd grade or up'].map((g, i) => `<button class="big ${i ? 'alt' : 'go'}" data-rg="${i}">${g}</button>`).join('')}</div><div class="btns"><button class="big alt" id="rgx">Not now</button></div>`);
 $('box').onclick = e => {
  if (e.target.closest('#rgx')) { hide(); return; }
  const b = e.target.closest('[data-rg]'); if (!b) return; const from = MBRead.GRADE_START[+b.dataset.rg]; hide(); rdStart({mode: 'place', level: from, from, first: from});
 };
}
function rdStart(o) {
 RD = Object.assign({level: P().rd.level, n: 0, results: [], coins: 0, tries: 0, good: 0, asked: 0, streak: 0}, o);
 if (RD.mode === 'lesson') { Object.assign(RD, {phase: 'learn', step: 0, seen: 0}); TAB = 'read'; render(); rdLearnSay(); return; }
 TAB = 'read'; render(); rdNext();
}
function rdNext() {
 const r = RD, p = P(); if (!r) return;
 let lv = r.level, review = false;
 // an easier warm-up first, then a review now and then
 if (r.mode === 'practice' && lv > 0 && (r.n === 0 || r.n % 4 === 3)) { lv = R(Math.max(0, lv - 3), lv - 1); review = true; }
 let q, tries = 0;
 do { q = MBRead.gen(lv); tries++; } while (q.title && p.rd.titles.includes(q.title) && tries < 12);
 if (q.title) { p.rd.titles.push(q.title); if (p.rd.titles.length > 4) p.rd.titles.shift(); }
 q.review = review;
 r.q = q; r.attempt = 1; r.lock = false; r.hl = null; r.wrong = []; r.done = false; r.prove = false; r.pf = null; r.start = performance.now(); r.n++;
 renderReadQ();
 if (q.tag && r.mode === 'practice' && !p.rd.tags[q.tag]) { p.rd.tags[q.tag] = 1; save(); return rdHow(q.tag, true); }
 if (q.hear) setTimeout(() => speak(q.say), 250); // these questions are about hearing a word, so they always talk
 else if (!S.mute && (p.auto || q.level < MBRead.PHON)) setTimeout(() => speak(q.say), 250);
}
/* A strategy card (adapted from the idea of teaching a strategy before the quiz): what this kind of
   question asks, and a tiny worked example. Shows the first time, and any time the badge is tapped. */
function rdHow(tag, first) {
 const T = MBRead.TAGS[tag], [st, qq, a, why] = T.ex;
 show(`<h2>${T.i} ${esc(T.n)} questions</h2><p style="font-size:21px">${esc(T.how)}</p>
  <div class="howex"><p class="passage" style="margin:0">${esc(st)}</p><p><b>${esc(qq)}</b></p><p class="howa">\u2705 ${esc(a)}</p><p>${esc(why)}</p></div>
  <div class="btns"><button class="big go" id="howok">${first ? 'Got it, let\u2019s read!' : 'Got it!'}</button></div>`);
 $('howok').onclick = () => { hide(); if (RD) RD.start = performance.now(); };
 if (!S.mute) speak(`${T.how} ${why}`);
}
function renderReadQ() {
 const r = RD, q = r.q; if (!q) return;
 const place = r.mode === 'place', long = q.kind === 'story' || q.kind === 'sentence';
 const head = r.daily ? 'Today’s reading question' : place ? `Reading check · Level ${q.level + 1}` : r.mode === 'lesson' ? (r.phase === 'try' ? `Lesson: ${esc(RL[r.level].n)} · Try one` : `Lesson check · ${Math.min(r.n, 5)} of 5`) : `Reading level ${r.level + 1} · Question ${Math.min(r.n, RD_ROUND)} of ${RD_ROUND}${q.review ? (r.n === 1 ? ' · Warm-up' : ' · Review') : ''}`;
 const T = q.tag && MBRead.TAGS[q.tag];
 const sent = (s, i) => r.prove ? `<button class="ps pv" data-pi="${i}">${esc(s)}</button>` : `<span class="ps${r.hl === i ? ' hl' : ''}${r.pf === i ? ' pf' : ''}">${esc(s)}</span>`;
 const passage = q.passage ? `${r.prove ? `<div class="pvhint" id="pvhint">\ud83d\udd75\ufe0f Bonus coin: ${esc(T.prove.toLowerCase())}</div>` : ''}<div class="passage${r.prove ? ' proving' : ''}" id="rpass">${q.title ? `<h3>${esc(q.title)}</h3>` : ''}${q.passage.map(sent).join(' ')}</div>` : '';
 const pic = q.pic ? `<div class="rpic" aria-hidden="true">${lessonPicture(q.pic)}</div>` : '';
 const word = q.word ? `<b class="rword${q.kind === 'ending' ? ' rsent' : ''}">${esc(q.word)}</b>` : '';
 const ch = q.choices.map((c, i) => `<button data-ri="${i}" class="${r.wrong.includes(i) ? 'x' : ''}${r.done && c.v === q.a ? ' right' : ''}" ${r.wrong.includes(i) || r.done ? 'disabled' : ''}>${c.e ? `<span class="re" aria-hidden="true">${lessonPicture(c.e)}</span>` : ''}<span>${esc(c.v)}</span></button>`).join('');
 $('view').innerHTML = `<div class="rd-run"><div class="row rd-head"><button class="back" id="rdback">Menu</button><span class="mute">${head}</span><span style="margin-left:auto" class="rcoins">+${r.coins}</span></div>
  ${passage}
  <div class="rq${long ? ' left' : ''}">${pic}<div class="rqt">${T ? `<button class="rtag" id="rtag" aria-label="How to answer ${esc(T.n)} questions">${T.i} ${esc(T.n)} <span aria-hidden="true">?</span></button>` : ''}<span>${esc(q.ask)}</span>${word}</div><button class="say" id="rsay" aria-label="Read it to me">${SPK}</button></div>
  <div class="choices rch ${long ? 'long' : ''} k-${q.kind}" id="rch">${ch}</div>
  <div class="fb" id="rfb" aria-live="polite">${r.fbt || ''}</div>
  ${r.done ? '<div class="btns"><button class="big go" id="rdnext">Next</button></div>' : r.prove ? '<div class="btns"><button class="big alt" id="rdskip">Skip</button></div>' : ''}</div>`;
 $('rdback').onclick = () => rdQuit();
 $('rsay').onclick = () => speak(q.say);
 if ($('rtag')) $('rtag').onclick = () => rdHow(q.tag);
 $('rch').onclick = e => { const b = e.target.closest('[data-ri]'); if (b && !b.disabled) rdAnswer(+b.dataset.ri); };
 if ($('rdnext')) $('rdnext').onclick = () => rdAfter();
 if ($('rdskip')) $('rdskip').onclick = () => { r.prove = false; rdAfter(); };
 if (r.prove) { $('rpass').onclick = e => { const b = e.target.closest('[data-pi]'); if (b) rdProve(+b.dataset.pi); }; const pp = $('pvhint'); if (pp && pp.scrollIntoView) pp.scrollIntoView({block: 'start', behavior: RM.matches ? 'auto' : 'smooth'}); }
}
/* Prove it: after a right answer, tap the sentence that shows it. Only ever adds a coin; a different
   sentence is never called wrong, it just gets shown the strongest proof. */
function rdProve(i) {
 const r = RD, p = P(), q = r.q; if (!r || !r.prove) return;
 r.prove = false; r.pf = q.hint; const best = i === q.hint, last = p.rd.log[p.rd.log.length - 1];
 if (last) last.pf = best ? 1 : 0;
 if (best) { p.coins += 1; r.coins += 1; p.rd.proofs++; r.proofs = (r.proofs || 0) + 1; sfx.ok(); kidAct(pick(['jump', 'twirl'])); r.fbt = pick(['You proved it! +1 coin', 'Detective work! +1 coin', 'That\u2019s the proof! +1 coin']); }
 else r.fbt = q.tag === 'word' || q.tag === 'infer' ? 'Good thinking! The green sentence is the strongest clue.' : 'Close! The proof is in the green sentence.';
 save(); drawTop(); renderReadQ(); $('rfb').className = 'fb ok';
 setTimeout(() => { if (RD === r) rdAfter(); }, best ? 1100 : 2200);
}
function rdLog(p, q, res, secs) {
 p.rd.log.push({l: q.level, k: q.kind, g: q.tag || undefined, ok: res === 2, h: res === 1 ? 1 : undefined, t: Math.round(secs), d: Date.now(), m: RD.mode === 'place' ? 'c' : RD.mode === 'lesson' ? 'l' : 'p'});
 if (p.rd.log.length > 800) p.rd.log.splice(0, p.rd.log.length - 800);
 dayInfo(p).n++;
}
function rdAnswer(i) {
 const r = RD, p = P(), q = r.q; if (!r || r.lock || r.done) return;
 const ok = q.choices[i].v === q.a, secs = (performance.now() - r.start) / 1000;
 if (ok) {
  r.lock = true; const res = r.attempt === 1 ? 2 : 1;
  rdLog(p, q, res, secs); r.results.push(res);
  const gain = r.mode === 'place' ? 1 : res === 2 ? 2 : 1; p.coins += gain; r.coins += gain;
  if (res === 2) { r.streak++; p.rd.best = Math.max(p.rd.best, r.streak); } else r.streak = 0;
  if (q.kind === 'story' && r.attempt <= 2) p.rd.stories++;
  const T = q.tag && MBRead.TAGS[q.tag], canProve = r.mode === 'practice' && res === 2 && T && T.prove && typeof q.hint === 'number';
  r.fbt = `${res === 1 ? 'You looked back and found it! That\u2019s what strong readers do.' : pick(['Yes!', 'Great reading!', 'You got it!', 'Super reader!', 'Nice!'])} +${gain} ${gain === 1 ? 'coin' : 'coins'}${canProve ? `. Bonus: ${T.prove}` : ''}`;
  sfx.ok(); celebrate(false); save(); drawTop();
  if (r.mode === 'place') { r.tries++; r.good++; }
  else if (!q.review && r.mode === 'practice') rdRec(p, res);
  r.done = false; r.right = i; r.prove = canProve; renderReadQ();
  const b = document.querySelector(`#rch [data-ri="${i}"]`); if (b) b.classList.add('right');
  $('rfb').className = 'fb ok';
  if (canProve) { if (!S.mute) speak(T.prove); return; }
  setTimeout(() => { if (RD === r) rdAfter(); }, q.kind === 'story' ? 1300 : 900);
  return;
 }
 tone(440, .12, 'triangle'); r.wrong.push(i);
 if (r.mode === 'place' || r.attempt >= 2) { // a check gets one try; practice gets two
  r.lock = true; rdLog(p, q, 0, secs); r.results.push(0); r.streak = 0;
  if (r.mode === 'place') { r.tries++; r.fbt = "Okay, let's keep going!"; save(); renderReadQ(); $('rfb').className = 'fb mid'; setTimeout(() => { if (RD === r) rdAfter(); }, 900); return; }
  if (!q.review && r.mode === 'practice') rdRec(p, 0);
  r.done = true; r.hl = typeof q.hint === 'number' ? q.hint : null;
  r.fbt = q.passage ? 'The answer is in the yellow sentence. Tap Next when you are ready.' : `It's the one with the star around it. Tap Next when you are ready.`;
  save(); renderReadQ(); $('rfb').className = 'fb mid'; kidAct('hmm'); return;
 }
 r.attempt = 2;
 const T = q.tag && MBRead.TAGS[q.tag];
 if (T) { r.hl = q.tag === 'big' ? null : q.hint; r.fbt = `Almost! ${T.i} ${T.n}: ${T.tip}${r.hl !== null ? ' The yellow sentence will help.' : ''}`; }
 else if (typeof q.hint === 'number') { r.hl = q.hint; r.fbt = 'Almost! Read the yellow sentence again, then try once more.'; }
 else r.fbt = `Almost! ${q.hint || 'Try once more.'}`;
 renderReadQ(); $('rfb').className = 'fb mid'; kidAct('hmm');
 if (!S.mute) speak(T ? T.tip : typeof q.hint !== 'number' ? q.hint : '');
}
function rdRec(p, res) {
 const rd = p.rd; rd.rec.push(res); if (rd.rec.length > 10) rd.rec.shift();
 const first = rd.rec.filter(x => x === 2).length, last8 = rd.rec.slice(-8);
 if (rd.rec.length >= RD_GOAL && first >= RD_GOAL && rd.level < RL.length - 1) {
  rd.level++; rd.rec = []; rdHist(p, rd.level, 'up'); RD.up = rd.level;
  note(p, 'up', 'r' + rd.level, `Reading: ${p.name} moved up to level ${rd.level + 1}, ${RL[rd.level].n}.`);
 } else if (rd.level > 0 && ((last8.length >= 8 && last8.filter(x => x === 2).length <= 3) || (rd.rec.length >= 6 && rd.rec.slice(-6).filter(x => x === 2).length <= 1))) {
  rd.level--; rd.rec = []; rdHist(p, rd.level, 'down'); RD.down = rd.level;
  note(p, 'down', 'r' + rd.level, `Reading: ${p.name} found ${RL[rd.level + 1].n} hard (most of their recent answers there were wrong on the first try). The app stepped back to ${RL[rd.level].n} to build it up. Reading together helps a lot here.`);
 }
}
function rdAfter() {
 const r = RD, p = P(); if (!r) return; r.fbt = '';
 if (r.mode === 'place') return rdPlaceStep();
 if (r.mode === 'lesson') return rdLessonAfter();
 if (r.up !== undefined) { const lv = r.up; r.up = undefined; r.level = lv; p.coins += 10; r.coins += 10; save(); drawTop(); sfx.up(); confetti(); celebrate(true);
  show(`<h2>You moved up!</h2><div class="bigchar">${companion()}</div><p style="font-size:22px">Reading level ${lv + 1}: <b>${esc(RL[lv].n)}</b></p><p>+10 coins</p><div class="btns"><button class="big go" id="rup">Keep reading</button></div>`);
  $('rup').onclick = () => { hide(); rdMore(); }; return; }
 if (r.down !== undefined) { r.level = r.down; r.down = undefined; }
 rdMore();
}
function rdMore() {
 const r = RD; if (!r) return;
 if (r.daily) return finishPick();
 if (r.n < RD_ROUND) return rdNext();
 const got = r.results.filter(x => x === 2).length;
 show(`<h2>${got >= 6 ? 'Great reading!' : got >= 4 ? 'Nice work!' : 'Good practice!'}</h2><div class="bigchar">${companion()}</div><p style="font-size:22px">${got} of ${r.results.length} right on the first try</p>${r.proofs ? `<p>\ud83d\udd75\ufe0f You proved ${r.proofs} ${r.proofs === 1 ? 'answer' : 'answers'}!</p>` : ''}<p>+${r.coins} coins</p><div class="btns"><button class="big alt" id="rdone">Done</button><button class="big go" id="ragain">Keep reading</button></div>`);
 $('rdone').onclick = () => { hide(); RD = null; render(); };
 $('ragain').onclick = () => { hide(); rdStart({mode: 'practice'}); };
}
function rdQuit() { if (RD && RD.mode === 'lesson') RDV = 'lessons'; RD = null; try { speechSynthesis.cancel(); } catch (e) {} render(); }
function rdPlaceStep() {
 const r = RD, p = P();
 r.asked++;
 let verdict = null;
 if (r.good >= 2) verdict = 'pass'; else if (r.tries - r.good >= 2) verdict = 'stop';
 if (verdict === 'pass') {
  r.passed = r.level;
  if (r.level >= RL.length - 1) return rdPlaceEnd(RL.length - 1);
  r.level++; r.tries = 0; r.good = 0;
  if (r.ceiling !== undefined && r.level >= r.ceiling) return rdPlaceEnd(r.level);
 } else if (verdict === 'stop') {
  if (!r.monthly && r.level === r.from && r.from > 0 && r.passed === undefined) {
   r.ceiling = r.level; r.from = Math.max(...MBRead.GRADE_START.filter(g => g < r.from)); r.level = r.from; r.tries = 0; r.good = 0;
  } else return rdPlaceEnd(r.level);
 }
 if (r.asked >= 30) return rdPlaceEnd(r.level);
 r.n = 0; rdNext();
}
function rdPlaceEnd(found) {
 const r = RD, p = P(), rd = p.rd;
 let lv = found;
 if (r.monthly) {
  if (found < r.was) { lv = r.was; note(p, 'place', 'r' + found, `Monthly reading check: ${p.name} missed ${RL[found].n}, below their reading level (${RL[r.was].n}). Level kept. If it keeps happening, use Reading level down.`); }
  else note(p, 'place', 'r' + found, found > r.was ? `Monthly reading check: ${p.name} moved up from ${RL[r.was].n} to ${RL[found].n}.` : `Monthly reading check: ${p.name} is right where the app had them, at ${RL[found].n}.`);
 } else note(p, 'place', 'r' + found, `Reading check: ${p.name} starts at reading level ${lv + 1}, ${RL[lv].n} (about ${rdGrade(lv)}).`);
 const moved = lv !== rd.level || !rd.placed;
 rd.level = lv; rd.placed = Date.now(); if (moved) rd.rec = []; rdHist(p, lv, r.monthly ? 'monthly' : 'check');
 if (!rd.start) rd.start = {d: Date.now(), lv};
 save(); drawBadge();
 const coins = r.coins; RD = null; sfx.win(); celebrate(true);
 show(`<h2>All done!</h2><div class="bigchar">${companion()}</div><p style="font-size:22px">Your reading level: <b>${lv + 1}. ${esc(RL[lv].n)}</b></p><p>+${coins} coins</p><div class="btns"><button class="big go" id="rpgo">Start reading</button></div>`);
 $('rpgo').onclick = () => { hide(); rdStart({mode: 'practice'}); };
 render();
}

/* ---------------- reading lessons ----------------
   Teach (4 steps with examples) -> try one with help -> a 5-question check. 4 of 5 right (a second try
   counts) earns the lesson; stars come from first tries. A full miss in the check brings back the
   lesson's example before the next question. Not passing keeps nothing from the kid: "Learn it again". */
const RD_CHECK = 5;
const picturePets = {'🐱':'cat','🐶':'dog','🐰':'bunny','🐹':'hamster','🐸':'frog','🐢':'turtle','🐷':'pig','🦊':'fox','🐻':'bear','🐼':'panda','🐨':'koala','🦁':'lion','🐧':'penguin','🦉':'owl','🐵':'monkey','🦆':'duck','🦄':'unicorn'};
function lessonPicture(e) {
 if (e === '🐶🐶') return lessonPicture('🐶').repeat(2);
 const id = picturePets[e];
 return id ? `<svg class="petPic" viewBox="-52 -110 104 114">${A.pet(id)}</svg>` : e;
}
function rdShowHTML(sh) {
 let h = '';
 if (sh.pics) h += `<div class="lpics">${sh.pics.map(([e, w]) => `<span class="lpic"><span class="re" aria-hidden="true">${lessonPicture(e)}</span><b>${esc(w)}</b></span>`).join('')}</div>`;
 if (sh.tiles) h += `<div class="ltiles">${sh.tiles.map(([ls, hi]) => `<span class="ltw">${ls.map((l, i) => `<span class="lt${i === hi ? ' hi' : ''}">${esc(l)}</span>`).join('')}</span>`).join('')}</div>`;
 if (sh.words) h += `<div class="lwords">${sh.words.map((w, i) => `<span class="lw${(sh.hl || []).includes(i) ? ' hi' : ''}">${esc(w)}</span>`).join('')}</div>`;
 if (sh.story) h += `<div class="howex"><p class="passage" style="margin:0">${sh.story.s.map((x, i) => `<span class="ps${i === sh.story.hl ? ' hl' : ''}">${esc(x)}</span>`).join(' ')}</p><p><b>${esc(sh.story.q)}</b></p><p class="howa">\u2705 ${esc(sh.story.a)}</p></div>`;
 return `<div class="lshow">${h}</div>`;
}
function rdLearnText() { const r = RD, L = MBRead.LESSONS[r.level], st = L.steps[r.step]; return (r.step === 0 ? L.goal + ' ' : '') + st.t.join(' ') + (r.step === L.steps.length - 1 ? ' Remember: ' + L.tip : ''); }
function rdLearnSay() { const p = P(); if (RD && RD.phase === 'learn' && !S.mute && (RD.level < MBRead.PHON || p.auto)) setTimeout(() => speak(rdLearnText()), 250); }
function renderReadLearn() {
 const r = RD, L = MBRead.LESSONS[r.level], st = L.steps[r.step], last = r.step === L.steps.length - 1;
 const dots = L.steps.map((_, i) => `<i class="${i < r.step || i <= r.seen && i !== r.step ? 'ok' : i === r.step ? 'now' : ''}"></i>`).join('') + '<i class="chk" title="Check"></i>';
 $('view').innerHTML = `<div class="rd-run lesson"><div class="row rd-head"><button class="back" id="rdback">Menu</button><b>Lesson: ${esc(RL[r.level].n)}</b><button class="say" id="lsay" style="margin-left:auto" aria-label="Read it to me">${SPK}</button></div>
  <div class="row lprog"><div class="dots" aria-label="Step ${r.step + 1} of ${L.steps.length}, then the check">${dots}</div><span class="mute">Step ${r.step + 1} of ${L.steps.length}</span></div>
  <div class="lessonIntro">${mentor()}<div class="lgoal">${esc(L.goal)}</div></div>
  <div class="lstep">${st.t.map(x => `<p>${esc(x)}</p>`).join('')}</div>${rdShowHTML(st.show)}
  ${last ? `<div class="ltip">\u2b50 Remember: ${esc(L.tip)}</div>` : ''}
  <div class="btns">${r.step ? '<button class="big alt" id="lprev">Back</button>' : ''}<button class="big go" id="lnext">${last ? 'Try one!' : 'Next'}</button></div></div>`;
 $('rdback').onclick = () => rdQuit();
 $('lsay').onclick = () => speak(rdLearnText());
 if ($('lprev')) $('lprev').onclick = () => { r.step--; renderReadLearn(); rdLearnSay(); };
 $('lnext').onclick = () => {
  if (!last) { r.step++; r.seen = Math.max(r.seen, r.step); renderReadLearn(); rdLearnSay(); return; }
  r.phase = 'try'; r.n = 0; r.results = []; rdNext();
 };
}
function rdLessonAfter() {
 const r = RD, p = P(), L = MBRead.LESSONS[r.level];
 if (r.phase === 'try') {
  r.phase = 'check'; r.n = 0; r.results = [];
  show(`<h2>Nice! Now the check.</h2><p style="font-size:21px">${RD_CHECK} questions. Get 4 right to finish the lesson and earn your star.</p><p class="mute">You get two tries on each one.</p><div class="btns"><button class="big go" id="lcgo">Start the check</button></div>`);
  $('lcgo').onclick = () => { hide(); rdNext(); };
  return;
 }
 const go = () => { if (RD !== r) return; if (r.n < RD_CHECK) rdNext(); else rdLessonEnd(); };
 if (r.results[r.results.length - 1] === 0 && r.n < RD_CHECK) { // a miss: look at the example again before going on
  const ex = L.steps.find(s => s.show.story) || L.steps[1];
  show(`<h2>Remember</h2><p style="font-size:21px">\u2b50 ${esc(L.tip)}</p>${rdShowHTML(ex.show)}<div class="btns"><button class="big go" id="lrem">Keep going</button></div>`);
  if (!S.mute) speak('Remember. ' + L.tip);
  $('lrem').onclick = () => { hide(); go(); };
  return;
 }
 go();
}
function rdLessonEnd() {
 const r = RD, p = P(), rd = p.rd, lv = r.level, name = RL[lv].n;
 const right = r.results.filter(x => x > 0).length, first = r.results.filter(x => x === 2).length, pass = right >= 4;
 const stars = !pass ? 0 : first === RD_CHECK ? 3 : first >= 4 ? 2 : 1, prev = rd.les[lv] || 0;
 let bonus = 0;
 if (pass) {
  if (!prev) { bonus = 10; note(p, 'star', 'rl' + lv, `Reading: ${p.name} finished the lesson "${name}" with ${stars} ${stars === 1 ? 'star' : 'stars'}.`); }
  if (stars > prev) rd.les[lv] = stars;
  p.coins += bonus;
 }
 const coins = r.coins + bonus; RD = null; RDV = 'lessons'; save(); drawTop();
 const done = Object.keys(rd.les).length, secDone = pass && !prev && (() => { const [a, b] = lv < MBRead.PHON ? [0, MBRead.PHON] : [MBRead.PHON, RL.length]; for (let i = a; i < b; i++) if (!rd.les[i]) return false; return true; })();
 if (pass) { sfx.win(); confetti(); celebrate(true); } else tone(440, .12, 'triangle');
 show(pass ? `<h2>Lesson complete!</h2><div class="bigchar">${companion()}</div><p class="lbig">${'\u2605'.repeat(stars)}<span>${'\u2605'.repeat(3 - stars)}</span></p><p style="font-size:22px"><b>${esc(name)}</b>: ${right} of ${RD_CHECK} right${first < right ? ` (${first} on the first try)` : ''}</p>${prev && stars <= prev ? `<p class="mute">Your best is still ${prev} ${prev === 1 ? 'star' : 'stars'}.</p>` : ''}<p>+${coins} coins${bonus ? ' (includes +10 for finishing)' : ''}</p>
   <div class="ldone"><div class="bar"><span style="width:${done / RL.length * 100}%"></span></div><span>${done} of ${RL.length} reading lessons done</span></div>${secDone ? `<p class="lribbon">\ud83c\udf80 You finished every ${lv < MBRead.PHON ? 'Sounds and words' : 'Understanding stories'} lesson!</p>` : ''}
   <div class="btns"><button class="big alt" id="lend">Lessons</button><button class="big go" id="lread">Read now</button></div>`
  : `<h2>Almost there!</h2><div class="bigchar">${companion()}</div><p style="font-size:22px">${right} of ${RD_CHECK} right. You need 4 to finish the lesson.</p><p>Let's look at the examples again, then try the check. You've got this!</p><p>+${coins} coins</p>
   <div class="btns"><button class="big alt" id="lend">Not now</button><button class="big go" id="lagain">Learn it again</button></div>`);
 $('lend').onclick = () => { hide(); render(); };
 if ($('lread')) $('lread').onclick = () => { hide(); RDV = 'menu'; rdStart({mode: 'practice'}); };
 if ($('lagain')) $('lagain').onclick = () => { hide(); rdStart({mode: 'lesson', level: lv}); };
 render();
}
function renderReadLessons() {
 const p = P(), rd = p.rd, done = Object.keys(rd.les).length;
 const card = i => { const L = RL[i], st = rd.les[i] || 0, open = i <= rd.level + 1 || st; return `<button class="lcard${open ? '' : ' lock'}${i === rd.level ? ' cur' : ''}${st ? ' done' : ''}" data-rl="${i}" ${open ? '' : 'disabled'}><span class="lmeta"><span class="ln">${i + 1}</span>${i === rd.level ? '<span class="here">You are here</span>' : ''}${st ? `<span class="lstars" aria-label="${st} stars">${'\u2605'.repeat(st)}<span>${'\u2605'.repeat(3 - st)}</span></span>` : ''}</span><b>${st ? '\u2705 ' : ''}${esc(L.n)}</b><span class="gr">${esc(L.g)}</span></button>`; };
 const sec = (title, a, b) => { let n = 0; for (let i = a; i < b; i++) if (rd.les[i]) n++; return `<div class="lbl">${title} <span class="mute">\u00b7 ${n} of ${b - a} done${n === b - a ? ' \ud83c\udf80' : ''}</span></div><div class="lessons">${Array.from({length: b - a}, (_, k) => card(a + k)).join('')}</div>`; };
 $('view').innerHTML = `<div class="row"><button class="back" id="rlback">Menu</button><b>Reading lessons</b><span class="mute" style="margin-left:auto">${done} of ${RL.length} done</span></div>
  <div class="bar"><span style="width:${done / RL.length * 100}%"></span></div>
  <p class="mute">Each lesson shows how it works with examples, then you try one with help. Pass the 5-question check to finish it and earn stars.</p>
  ${sec('Sounds and words', 0, MBRead.PHON)}${sec('Understanding stories', MBRead.PHON, RL.length)}`;
 $('rlback').onclick = () => { RDV = 'menu'; render(); };
 $('view').querySelectorAll('[data-rl]').forEach(b => b.onclick = () => rdStart({mode: 'lesson', level: +b.dataset.rl}));
}
/* For the grown-ups screen. */
function readReport(p) {
 const rd = p.rd, lv = rd.level;
 if (!rd.placed) return `<div class="rg wide rdrep"><h4>\ud83d\udcd6 Reading</h4><p>Reading check not done yet. It runs the first time ${esc(p.name)} opens the Reading tab.</p></div>`;
 const l = rd.log.slice(-30), acc = l.length ? Math.round(l.filter(x => x.ok).length / l.length * 100) : 0, hl = l.filter(x => x.h).length;
 const by = {}; rd.log.forEach(x => { const b = by[x.l] || (by[x.l] = {n: 0, ok: 0, h: 0}); b.n++; if (x.ok) b.ok++; if (x.h) b.h++; });
 const date = d => new Date(d).toLocaleDateString();
 const hist = rd.hist.slice(-8).map(h => `<li>${date(h.d)}: ${({check: 'Reading check placed them at', monthly: 'Monthly check: level', up: 'Moved up to', down: 'Stepped back to', grown: 'A grown-up set it to'})[h.why] || 'Level'} ${h.lv + 1}, ${esc(RL[h.lv].n)}</li>`).join('');
 const HOME = {there: 'Ask "Where does it say that?" and have them point to the sentence.', order: 'After a chapter, ask them to retell it with first, then, last.', word: 'At a new word, ask what the sentences around it suggest before you tell them.', big: 'After a chapter, ask "What was that mostly about?" in one sentence.', infer: 'Ask "How do you know?" about feelings and reasons the book doesn\u2019t say outright.'};
 const sg = {}; rd.log.slice(-150).forEach(x => { if (!x.g) return; const b = sg[x.g] || (sg[x.g] = {n: 0, ok: 0, pn: 0, pf: 0}); b.n++; if (x.ok) b.ok++; if (x.pf !== undefined) { b.pn++; b.pf += x.pf; } });
 const sk = Object.keys(sg).filter(k => sg[k].n >= 3), weak = sk.filter(k => sg[k].ok / sg[k].n < .7).sort((a, b) => sg[a].ok / sg[a].n - sg[b].ok / sg[b].n)[0];
 const strat = sk.length ? `<p style="margin-top:8px"><b>By question type</b> (last 150 story answers, first try):</p><ul>${sk.map(k => { const T = MBRead.TAGS[k], b = sg[k]; return `<li>${T.i} ${esc(T.n)}: <b>${Math.round(b.ok / b.n * 100)}%</b> of ${b.n}${b.pn ? ` · proved ${b.pf} of ${b.pn}` : ''}</li>`; }).join('')}</ul>${weak ? `<p><b>Work on: ${esc(MBRead.TAGS[weak].n)}.</b> At home: ${esc(HOME[weak])}</p>` : sk.length ? '<p>No weak question type right now.</p>' : ''}` : '';
 const nextCheck = rdCheckDue(p) ? '<b>due now</b>' : `in ${Math.ceil((rd.placed + MONTH - Date.now()) / 864e5)} days`;
 return `<div class="rg wide rdrep"><h4>\ud83d\udcd6 Reading</h4>
  <p><b>Reading level ${lv + 1} of ${RL.length}: ${esc(RL[lv].n)}</b> (about ${rdGrade(lv)}). ${esc(RL[lv].tip)}</p>
  <p>Started at level ${rd.start ? rd.start.lv + 1 : lv + 1}${rd.start ? ` on ${date(rd.start.d)}` : ''}. Last 30 reading answers: <b>${acc}%</b> right on the first try${hl ? ` (+${hl} after a hint)` : ''}. Stories read: ${rd.stories}. Proofs found: ${rd.proofs}. Next reading check ${nextCheck}.</p>
  <p>Reading lessons finished: <b>${Object.keys(rd.les).length} of ${RL.length}</b>${Object.keys(rd.les).length ? ': ' + Object.keys(rd.les).sort((a, b) => a - b).map(i => `${esc(RL[i].n)} ${'\u2605'.repeat(rd.les[i])}`).join(', ') : ''}. ${rd.les[lv] ? '' : `The lesson for their level (${esc(RL[lv].n)}) is not done yet; the app suggests it first.`}</p>
  ${strat}
  ${hist ? `<ul>${hist}</ul>` : ''}
  <details><summary style="font-weight:800;min-height:44px;display:flex;align-items:center">Reading level by level</summary><table class="sktab"><tr><th>Level</th><th>Grade</th><th>Answers</th><th>First try</th></tr>${RL.map((L, i) => by[i] ? `<tr><td>${i + 1}. ${esc(L.n)}</td><td>${esc(L.g)}</td><td>${by[i].n}</td><td>${Math.round(by[i].ok / by[i].n * 100)}%</td></tr>` : '').join('')}</table></details>
 </div>`;
}
function readLibrary() {
 return `<details class="rdlib"><summary style="font-weight:800;min-height:44px;display:flex;align-items:center">\ud83d\udcd6 Read every story the app uses</summary><p class="mute">All stories and questions are written for Math Buddies and stored in the app. Levels 1 to 11 build their questions from word lists and short story patterns.</p>${MBRead.library().map(g => `<h4>Level ${g.lv + 1}: ${esc(g.n)}</h4>${g.items.map(it => `<p><b>${esc(it.t)}.</b> ${esc(it.s.join(' '))}<br><span class="mute">${it.qs.map(q => `${esc(q[0])} (${esc(q[1])})`).join(' · ')}</span></p>`).join('')}`).join('')}</details>`;
}
function parents() {
 stopRun(); RD = null; if (TAB === 'math') { MV = 'menu'; }
 const row = p => {
  const l = p.log.slice(-30), hl = l.filter(x => x.h).length, acc = l.length ? Math.round(l.filter(x => x.ok && !x.h).length / l.length * 100) : 0, okT = l.filter(x => x.ok), avg = okT.length ? (okT.reduce((s, x) => s + x.t, 0) / okT.length).toFixed(1) : '-';
  const advStars = Object.values(p.adv).reduce((s, x) => s + x, 0), les = Object.keys(p.lessons).length;
  const fresh = p.alerts.filter(a => !a.seen).reverse(), old = p.alerts.filter(a => a.seen).slice(-6).reverse(), ago = d => { const m = Math.floor((Date.now() - d) / 6e4); return m < 60 ? `${m || 1} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`; }, icon = {backup: '\ud83d\udcbe', trophy: '\ud83c\udfc6', help: '\u26a0\ufe0f', star: '\u2b50', check: '\u21bb', up: '\u2b06\ufe0f', down: '\u2b07\ufe0f', place: '\ud83c\udfaf'};
  const alertsHTML = (fresh.length ? `<div class="alerts"><h4>New since you last looked</h4>${fresh.map(a => `<div class="al al-${a.type}"><span>${icon[a.type] || ''}</span><span>${esc(a.txt)}</span><span class="mute">${ago(a.d)}</span></div>`).join('')}</div>` : '<p class="mute">Nothing new since you last looked.</p>') + (old.length ? `<details><summary style="font-weight:700;min-height:40px;display:flex;align-items:center">Earlier notes</summary>${old.map(a => `<div class="al"><span>${icon[a.type] || ''}</span><span>${esc(a.txt)}</span><span class="mute">${ago(a.d)}</span></div>`).join('')}</details>` : '');
  return `<div class="prow"><div class="top"><span>${esc(p.name)}</span><span>Level ${p.level + 1}: ${esc(M.L[p.level].n)} (${M.L[p.level].gr === 'K' ? 'Kindergarten' : M.L[p.level].gr + ' grade'})</span></div>
  ${alertsHTML}<div class="bar" aria-label="Recent accuracy"><span style="width:${acc}%"></span></div>
  <span>Last 30 answers: <b>${acc}%</b> right on the first try on their own${hl ? ` (+${hl} with a helper)` : ''} · ${avg}s per correct answer</span>
  <span>Level check: ${p.placed ? (checkDue(p) ? '<b>due now</b>' : `next in ${Math.ceil((p.placed + MONTH - Date.now()) / 864e5)} days`) : 'not done yet'}</span>
  <span>Today: <b>${dayInfo(p).n}</b> questions · All time: ${p.total} · Best streak: ${p.best} · Lessons done: ${les} · Adventure stars: ${advStars} · Trophies: ${TROPHIES.filter(t => p.tro[t.id]).length} of ${TROPHIES.length}${p.tro.uber ? ' + Galaxy Champion' : ''}</span>
  ${report(p)}
  ${readReport(p)}
  <label><input type="checkbox" data-auto="${p.id}" ${p.auto ? 'checked' : ''}> Read questions out loud automatically</label>
  <div class="acts"><button data-a="place" data-id="${p.id}">Run level check</button><button data-a="dn" data-id="${p.id}">Level down</button><button data-a="up" data-id="${p.id}">Level up</button><button data-a="rplace" data-id="${p.id}">Run reading check</button><button data-a="rdn" data-id="${p.id}">Reading level down</button><button data-a="rup" data-id="${p.id}">Reading level up</button><button data-a="c" data-id="${p.id}">+20 coins</button><button data-a="del" data-id="${p.id}">Delete player</button></div></div>`;
 };
 show(`<h2>Grown-ups</h2><div class="stats">${S.ps.map(row).join('') || '<p>No players yet.</p>'}
 ${readLibrary()}
 <p class="mute">How it works: Practice aims for about 80% right. Right-on-the-first-try answers earn stars and outright misses take one away (over the last 8 questions); 5 stars move a child up a level, and 5 quick right answers in a row (after at least 6 questions) skip ahead. 3 outright misses out of the last 5 step back down; fixing an answer on the second try doesn't count as a miss. A miss gets a second try, then a picture explanation, and the missed fact comes back 3 questions later. Lessons and Adventure stages can also raise the level when a child shows they know it. Progress is saved on this device only.</p>${backupPanel()}</div><div class="btns"><button class="big go" id="okb">Done</button></div>`, true);
 $('bkfile').onchange = () => { const file = $('bkfile').files[0]; if (file) file.text().then(t => restoreBackup(t)); };
 $('box').onclick = e => {
  if (e.target.closest('#bksave')) { saveBackup().then(m => { if ($('bkmsg')) { $('bkmsg').className = 'mute'; $('bkmsg').textContent = m; } }); return; }
  const sn = e.target.closest('[data-snap]'); if (sn) { const x = snaps()[+sn.dataset.snap]; let data = null; try { data = JSON.parse(x.raw); } catch (er) {} if (!data) { $('bkmsg').className = 'warn'; $('bkmsg').textContent = "That copy can't be read. It's kept in case it can be repaired."; return; } restoreBackup(JSON.stringify({app: BK_APP, saved: new Date(x.d).toISOString(), data})); return; }
  if (e.target.closest('#bkload')) { const f = $('bkfile'); f.value = ''; f.click(); return; }
  const c = e.target.closest('[data-auto]'); if (c) { const p = S.ps.find(x => x.id === c.dataset.auto); p.auto = c.checked; save(); return; }
  const b = e.target.closest('[data-a]'); if (!b) return; const p = S.ps.find(x => x.id === b.dataset.id); const a = b.dataset.a;
  if (a === 'up' && p.level < M.L.length - 1) { p.level++; p.rec = []; p.retry = []; }
  if (a === 'dn' && p.level > 0) { p.level--; p.rec = []; p.retry = []; }
  if (a === 'c') p.coins += 20;
  if ((a === 'rup' && p.rd.level < MBRead.L.length - 1) || (a === 'rdn' && p.rd.level > 0)) { p.rd.level += a === 'rup' ? 1 : -1; p.rd.rec = []; if (!p.rd.placed) { p.rd.placed = Date.now(); p.rd.start = {d: Date.now(), lv: p.rd.level}; } rdHist(p, p.rd.level, 'grown'); }
  if (a === 'rplace') { seenAll(); S.cur = p.id; save(); start(); TAB = 'read'; render(); rdPickGrade(); return; }
  if (a === 'place') { seenAll(); S.cur = p.id; save(); start(); placeIntro(); return; }
  if (a === 'del') { if (b.dataset.sure) { allowShrink(); S.ps = S.ps.filter(x => x !== p); if (S.cur === p.id) S.cur = null; } else { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; return; } }
  save(); parents();
 };
 $('okb').onclick = () => { seenAll(); hide(); start(); };
}
/* ---------------- backup ----------------
   Progress lives only on this device. A backup is a small file the grown-up keeps (Files, AirDrop, email).
   Nothing is uploaded anywhere by the app. */
const BK_APP = 'math-buddies';
function backupPanel() {
 const last = S.backup ? Math.floor((Date.now() - S.backup) / 864e5) : null, has = S.ps.some(p => p.total > 0);
 const stale = has && (last === null || last > 30);
 return `<div class="bk"><h4>Backup</h4><p>Progress lives only on this iPad. If it's lost, reset or the icon is deleted, the progress is gone. A backup is a small file you keep (in Files, AirDrop or email). The app never uploads it anywhere.</p>
 <p class="${stale ? 'warn' : 'mute'}">${last === null ? 'No backup saved yet.' : `Last backup: ${last < 1 ? 'today' : last === 1 ? 'yesterday' : last + ' days ago'}.`}${stale ? ' We suggest saving one about once a month.' : ''}</p>
 ${(() => { const l = snaps(); return l.length ? `<details><summary style="font-weight:800;min-height:44px;display:flex;align-items:center">Automatic copies on this iPad (${l.length})</summary><p class="mute">Made by the app before each update and once a week, in case an update ever goes wrong. They're stored on this iPad, so they don't replace a backup file.</p>${l.map((x, i) => `<div class="snap"><span>${new Date(x.d).toLocaleDateString()} · ${x.why === 'update' ? 'before an update' : x.why === 'weekly' ? 'weekly copy' : x.why === 'damaged' ? 'damaged data (kept just in case)' : 'before a restore'}</span><button data-snap="${i}">Restore this</button></div>`).join('')}</details>` : ''; })()}
 <div class="acts"><button id="bksave\" class="big go">Save a backup</button><button id="bkload" class="big alt">Restore a backup</button><input type="file" id="bkfile" accept=".json,application/json" hidden></div><p id="bkmsg" class="mute" role="status"></p></div>`;
}
async function saveBackup() {
 const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
 const name = `math-buddies-backup-${stamp}.json`, txt = JSON.stringify({app: BK_APP, v: 1, saved: d.toISOString(), data: S});
 const file = new File([txt], name, {type: 'application/json'});
 let ok = false;
 try { if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], title: 'Math Buddies backup'}); ok = true; } } catch (e) { if (e && e.name === 'AbortError') return 'Backup not saved (cancelled).'; }
 if (!ok) { const a = document.createElement('a'), u = URL.createObjectURL(file); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
 S.backup = Date.now(); save();
 return `Backup saved: ${name}. Keep it somewhere safe, like the Files app.`;
}
/* Check a backup file before trusting it: right app, sane shape, players only. */
function readBackup(txt) {
 if (txt.length > 5e6) throw new Error('That file is too big to be a Math Buddies backup.');
 let o; try { o = JSON.parse(txt); } catch (e) { throw new Error("That file isn't a Math Buddies backup."); }
 if (!o || o.app !== BK_APP || !o.data || !Array.isArray(o.data.ps)) throw new Error("That file isn't a Math Buddies backup.");
 const ps = o.data.ps.filter(p => p && typeof p === 'object' && typeof p.name === 'string' && typeof p.id === 'string').slice(0, 12);
 if (!ps.length) throw new Error('That backup has no players in it.');
 ps.forEach(p => { p.name = p.name.slice(0, 14); ['level', 'coins', 'total', 'right'].forEach(k => { p[k] = Math.max(0, +p[k] | 0); }); ['owned', 'log', 'deco', 'alerts', 'rec', 'retry', 'troQ'].forEach(k => { if (!Array.isArray(p[k])) delete p[k]; }); ['eq', 'lessons', 'trial', 'adv', 'mast', 'known', 'tro', 'cnt', 'reps', 'taught', 'weak', 'day', 'rd'].forEach(k => { if (!p[k] || typeof p[k] !== 'object' || Array.isArray(p[k])) delete p[k]; }); fix(p); });
 return {saved: o.saved, ps, mute: !!o.data.mute, lv: o.data.lv, appv: o.data.appv || 0};
}
function restoreBackup(txt, btn) {
 let b; try { b = readBackup(txt); } catch (e) { $('bkmsg').textContent = e.message; $('bkmsg').className = 'warn'; return; }
 const when = b.saved ? new Date(b.saved).toLocaleDateString() : 'an unknown date', names = b.ps.map(p => p.name).join(', ');
 $('bkmsg').className = 'warn';
 $('bkmsg').innerHTML = `Backup from <b>${esc(when)}</b> with: <b>${esc(names)}</b>. This replaces everything on this iPad. <button id="bkyes" class="big go">Replace with backup</button>`;
 $('bkyes').onclick = () => {
  stopRun(); snapshot(JSON.stringify(S), 'before restore', APPV);
  try { localStorage.setItem(KEY, JSON.stringify({ps: b.ps, cur: b.ps[0].id, mute: b.mute, lv: b.lv, appv: b.appv, backup: Date.now()})); } catch (e) { $('bkmsg').textContent = "Couldn't restore: this iPad's storage is full."; return; }
  location.reload();
 };
}
function seenAll() { S.ps.forEach(p => p.alerts.forEach(a => { a.seen = true; })); save(); drawBadge(); }
$('who').onclick = () => { if (RUN && RUN.mode === 'trial') return; players(); };
$('snd').onclick = () => { S.mute = !S.mute; save(); drawTop(); };

/* ---------------- boot ---------------- */
function start() {
 const p = P(); if (!p) { $('scene').innerHTML = ''; $('view').innerHTML = ''; return S.ps.length ? players() : creator(); }
 hide(); PREV = null; MV = 'menu'; TAB = 'math';
 S.ps.forEach(q => skillList(q).forEach(si => syncSkill(q, si.lv)));
 // Ask the browser to keep this app's storage (it won't clear it to free up space).
 try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
 // Remind the grown-up to save a backup about once a month, once there's progress worth keeping.
 const busiest = S.ps.slice().sort((a, b) => b.total - a.total)[0];
 if (busiest && busiest.total >= 30 && Date.now() - (S.backup || 0) > MONTH && Date.now() - (S.bkNag || 0) > MONTH) { S.bkNag = Date.now(); note(busiest, 'backup', 'bk', `Time to save a backup. Progress lives only on this iPad, so if it's reset or the app icon is deleted, ${S.ps.length > 1 ? 'everyone' : busiest.name}'s levels, coins and trophies would be gone. Tap "Save a backup" below and keep the file in Files.`); }
 save();
 drawTop(); drawBadge(); drawScene(); render();
 const p0 = P(); if (p0 && checkDue(p0) && !(p0.snooze > Date.now())) setTimeout(() => { if ($('ov').hidden && !RUN) placeIntro(); }, 700);
}
/* Focus mode: while a lesson, game, check or reading round is on screen, the scene, tabs and extra
   header buttons step aside so only the question is left. Menu brings everything back. */
function setFocus() {
 const on = !!P() && ((TAB === 'read' && !!RD) || (TAB === 'math' && MV === 'run' && !!RUN));
 if (document.body.classList.contains('focus') === on) return;
 $('coach').innerHTML = on ? companion() : '';
 document.body.classList.toggle('focus', on); window.scrollTo(0, 0);
}
$('coach').onclick = () => { kidAct('wave'); petAct(); };
$('view').addEventListener('click',e => { if (e.target.closest('.mentor')) $('coach').onclick(); });
new MutationObserver(() => {setFocus(); positionHome();}).observe($('view'), {childList: true});
window.MBDebug = {get run() { return RUN; }, get read() { return RD; }, get state() { return S; }, get lastAct() { return LAST_ACT; }, celebrate, TROPHIES, UBER, checkTrophies, skillInfo};
start();
function refreshPick() {
 const el = document.querySelector('.pickDay');
 if (el && P() && !document.hidden) el.outerHTML = dailyPick(P());
}
document.addEventListener('visibilitychange', refreshPick);
function midnightRefresh() {
 const next = new Date(); next.setHours(24,0,0,0);
 setTimeout(() => { refreshPick(); midnightRefresh(); }, next - Date.now() + 100);
}
midnightRefresh();
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) {
 // A resumed iPad can keep a page running for days. Never reload during play.
 const workers = navigator.serviceWorker;
 const askVersion = () => workers.controller?.postMessage('version');
 workers.addEventListener('controllerchange', askVersion);
 workers.addEventListener('message', e => {
  if (e.source === workers.controller && e.data?.appVersion > APPV) $('update').classList.add('ready');
 });
 $('update').onclick = () => {
  if ($('ov').hidden && $('view').querySelector('[data-next]')) location.reload();
 };
 workers.register('sw.js', {updateViaCache:'none'}).then(reg => {
  askVersion();
  const refresh = () => {
   if (!document.hidden && navigator.onLine) reg.update().catch(() => {});
  };
  document.addEventListener('visibilitychange', refresh);
  window.addEventListener('online', refresh);
  setInterval(refresh, 300000);
 }).catch(() => {});
}
})();
