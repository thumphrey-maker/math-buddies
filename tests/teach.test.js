/* Lessons: every skill has a lesson, numbers in it are right, and no old words that confuse kids. */
require('../math.js'); require('../teach.js');
const M = globalThis.MBMath, T = globalThis.MBTeach;
let fails = 0; const bad = (lv, m, x) => { if (fails++ < 30) console.log(`FAIL ${lv} ${M.L[lv].n}: ${m}`, x || ''); };
for (let lv = 0; lv < M.L.length; lv++) {
  for (let i = 0; i < 400; i++) {
    const L = T.lesson(lv), q = L.q, all = L.steps.flatMap(s => s.t).join(' ');
    if (!L.goal || !L.steps.length || !L.words.length) bad(lv, 'missing parts');
    if (L.steps.some(s => !s.t.length || s.t.some(t => !t || /undefined|NaN|null/.test(t)))) bad(lv, 'bad text', all);
    if (L.steps.some(s => s.pic && (!/^<(svg|div)/.test(s.pic) || /NaN|undefined/.test(s.pic)))) bad(lv, 'bad picture', all);
    if (!all.includes(String(q.a))) bad(lv, 'lesson never shows the answer', all);
    if (/-\d/.test(all.replace(/\d+ \u2212 \d+/g,''))) bad(lv, 'negative number', all);
    if (L.steps.some(s => /\b1 (tens|ones)\b/.test(s.pic || ''))) bad(lv, 'plural in picture', all);
    if (/\bborrow|\bcarry\b/i.test(all)) bad(lv, 'old word in steps', all);
    if (/\b1 (apples|tens|ones|hops|groups|rows|spots are)\b/.test(all)) bad(lv, 'plural with 1', all);
    if (/\b(\d+) (apple|ten|one|hop|group|row)\b/.test(all.replace(/\b1 (apple|ten|one|hop|group|row)\b/g, '')) && !/\d+ (ten|one)\b(?=[^s])/.test('')) {
      const m = all.match(/\b([02-9]|\d\d+) (apple|hop|group|row)\b/); if (m) bad(lv, 'singular with many: ' + m[0], all);
    }
    // every equation written in the lesson must be true
    for (const m of all.matchAll(/(\d+) ([+\u2212\u00d7\u00f7]) (\d+)(?: \+ (\d+))? = (\d+)/g)) {
      const [x, op, y, z, r] = [+m[1], m[2], +m[3], m[4] ? +m[4] : null, +m[5]];
      let v = op === '+' ? x + y : op === '\u2212' ? x - y : op === '\u00d7' ? x * y : x / y; if (z !== null) v += z;
      if (v !== r) bad(lv, `wrong equation "${m[0]}"`, all);
    }
  }
}
// mistake detector agrees with known kid errors
const W = [[{t:'sub',x:52,y:38,a:14},26,'flip'],[{t:'add',x:38,y:45,a:83},73,'regadd'],[{t:'miss',x:7,y:10,a:3},17,'equal'],[{t:'mul',x:4,y:6,a:24},10,'muladd'],[{t:'sub',x:42,y:17,a:25},35,'flip'],[{t:'sub',x:42,y:17,a:25},35,'flip'],[{t:'sub',x:42,y:17,a:25},35,'flip'],[{t:'sub',x:42,y:17,a:25},35,'flip'],[{t:'place',x:3,y:4,a:34},43,'pvswap'],[{t:'add',x:47,y:10,a:57},48,'tens'],[{t:'sub',x:42,y:17,a:25},35,'flip'],[{t:'sub',x:52,y:38,a:14},24,'regsub']];
for (const [q, v, want] of W) { const got = M.why(q, v); if (got !== want) { fails++; console.log(`FAIL why(${q.x} ${q.t} ${q.y}, ${v}) = ${got}, want ${want}`); } }
for (const k in M.MISTAKES) if (!M.MISTAKES[k].n || !M.MISTAKES[k].g) { fails++; console.log('FAIL mistake text', k); }
console.log(fails ? `${fails} lesson problems` : `All ${M.L.length * 400} lessons passed.`);
process.exit(fails ? 1 : 0);
