// Run: node tests/math.test.js  — checks every level's questions, answers, choices and hints.
require('../math.js');
const M = globalThis.MBMath;
let fails = 0; const bad = (lv, msg, q) => { if (fails++ < 40) console.log(`FAIL level ${lv} (${M.L[lv].n}): ${msg}`, JSON.stringify(q)); };
const N = 4000, digits = n => [Math.floor(n / 10), n % 10];
const summary = [];
for (let lv = 0; lv < M.L.length; lv++) {
  let min = Infinity, max = -Infinity, stories = 0, mids = 0, taps = 0, ansZero = 0;
  for (let i = 0; i < N; i++) {
    const q = M.gen(lv);
    const a = M.solve(q);
    if (!Number.isInteger(q.a) || q.a < 0) bad(lv, 'answer not a whole number >= 0', q);
    if (a !== q.a) bad(lv, `generator answer ${q.a} != solved ${a}`, q);
    if (q.t === 'count' && q.a < 1) bad(lv, 'count of zero', q);
    if (q.t === 'div' && q.x % q.y) bad(lv, 'division has remainder', q);
    if (q.t === 'mul' && (q.x > 10 || q.y > 10)) bad(lv, 'times beyond 10', q);
    if ((q.t === 'add' || q.t === 'sub') && q.x >= 10 && q.y >= 10) {
      const [xt, xo] = digits(q.x), [yt, yo] = digits(q.y);
      if (q.x > 99 || q.y > 99 || q.a > 99) bad(lv, 'more than two digits', q);
      const name = M.L[q.level].n;
      if (name === 'Adding big numbers' && xo + yo >= 10) bad(lv, 'carry in no-carry level', q);
      if (name === 'Adding with regrouping' && xo + yo < 10) bad(lv, 'no carry in carry level', q);
      if (name === 'Subtracting big numbers' && xo < yo) bad(lv, 'borrow in no-borrow level', q);
      if (name === 'Subtracting with regrouping' && xo >= yo) bad(lv, 'no borrow in borrow level', q);
    }
    // level-specific ranges
    const n = M.L[lv].n;
    if (n === 'Counting to 5' && q.a > 5) bad(lv, 'over 5', q);
    if (n === 'Counting to 10' && q.a > 10) bad(lv, 'over 10', q);
    if (n === 'Adding up to 5' && q.a > 5) bad(lv, 'sum over 5', q);
    if (n === 'Taking away up to 5' && (q.x > 5 || q.a < 1)) bad(lv, 'range', q);
    if (n === 'Adding up to 10' && q.a > 10) bad(lv, 'sum over 10', q);
    if (n === 'Taking away up to 10' && q.x > 10) bad(lv, 'start over 10', q);
    if (n === 'Make 10' && q.x + q.a !== 10) bad(lv, 'does not make 10', q);
    if (n === 'Doubles' && q.x !== q.y) bad(lv, 'not a double', q);
    if (n === 'Adding up to 20' && (q.a < 11 || q.a > 20)) bad(lv, 'sum outside 11-20', q);
    if (n === 'Taking away up to 20' && (q.x > 20 || q.x < 11)) bad(lv, 'start outside 11-20', q);
    if (n === 'Missing numbers' && (q.y > 20 || q.a < 1)) bad(lv, 'range', q);
    if (n === 'Skip counting' && (q.seq[1] - q.seq[0] !== q.s || q.seq[2] - q.seq[1] !== q.s)) bad(lv, 'sequence step', q);
    if (n === 'Tens and ones' && (q.y > 9 || q.x > 9)) bad(lv, 'place range', q);
    if (n === 'Times 2, 5 and 10' && ![2, 5, 10].includes(q.x) && ![2, 5, 10].includes(q.y)) bad(lv, 'no 2/5/10 factor', q);
    if (n === 'Times 3 and 4' && ![3, 4].includes(q.x) && ![3, 4].includes(q.y)) bad(lv, 'no 3/4 factor', q);
    if (q.a === 0) ansZero++;
    if (q.story && /\b1 [a-z]+s\b/.test(q.story)) bad(lv, 'story plural with 1', q);
    if (/\b1 (tens|ones)\b/.test(M.text(q))) bad(lv, 'plural with 1', q);
    if (n === 'Tens and 10 more' && (q.a > 99 || (q.t === 'add' && q.y !== 10 && (q.x % 10 || q.y % 10)) || (q.t === 'sub' && q.y !== 10))) bad(lv, 'tens level shape', q);
    if (n === 'Big number plus small' && (q.x < 10 || q.y > 9 || q.a > 99)) bad(lv, 'big+small shape', q);
    if (q.story) { stories++; if (!q.story.includes(String(q.x)) || !q.story.includes(String(q.y))) bad(lv, 'story missing numbers', q); }
    // texts
    if (!M.text(q) || !M.say(q)) bad(lv, 'missing text', q);
    // choices (tap levels)
    if (M.L[q.level].k === 'c') {
      const c = M.choices(q);
      if (c.length !== 4) bad(lv, `choices length ${c.length}`, q);
      if (new Set(c).size !== c.length) bad(lv, 'duplicate choices', q);
      if (!c.includes(q.a)) bad(lv, 'answer missing from choices', q);
      if (c.some(v => v < 0 || !Number.isInteger(v))) bad(lv, 'bad choice value', q);
      if (q.t === 'count' && c.some(v => v < 1)) bad(lv, 'zero in count choices', q);
      taps++; if (c.includes(q.a - 1) && c.includes(q.a + 1)) mids++;
    }
    // hints
    const h = M.hint(q);
    if (!h.lines.length || !h.lines.join(' ').includes(String(q.a))) bad(lv, 'hint does not show the answer', q);
    if (h.svg && !/^<svg/.test(h.svg)) bad(lv, 'hint picture broken', q);
    min = Math.min(min, q.a); max = Math.max(max, q.a);
  }
  if (taps && mids / taps > .3) bad(lv, `answer is the middle of a run too often (${(mids / taps * 100).toFixed(0)}%)`, {});
  if (ansZero / N > .1) bad(lv, `too many zero answers (${(ansZero / N * 100).toFixed(0)}%)`, {});
  summary.push(`${String(lv + 1).padStart(2)} ${M.L[lv].n.padEnd(28)} answers ${min}-${max}  stories ${(stories / N * 100).toFixed(0)}%${taps ? `  answer-in-middle ${(mids / taps * 100).toFixed(0)}%` : ''}`);
}
console.log(summary.join('\n'));
console.log(fails ? `\n${fails} problems found` : `\nAll ${N * M.L.length} questions passed.`);
process.exit(fails ? 1 : 0);
