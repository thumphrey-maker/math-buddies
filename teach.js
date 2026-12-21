/* Math Buddies: step-by-step lessons, one per skill.
   Strategies and words follow what US schools teach (Common Core K-3):
   counting one-to-one, counting on, make a ten, doubles, "=" means "is the same as",
   tens and ones, regroup / trade a ten (not carry / borrow), equal groups, arrays, sharing.
   Each lesson is built from a live example, so the numbers in the words always match the pictures. */
(function (G) {
const M = G.MBMath, P = M.pics, pl = M.pl, {MI, TI, DV} = M.sym;
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const nums = (from, n, step = 1) => Array.from({length: n}, (_, i) => from + (i + 1) * step);

/* Two ten frames: `a` red dots, then `b` green dots, filling the first frame before the second. */
function frames(a, b) {
 let s = '';
 for (let f = 0; f < 2; f++) for (let i = 0; i < 10; i++) {
  const k = f * 10 + i, x = 6 + f * 236 + (i % 5) * 44, y = 6 + Math.floor(i / 5) * 44;
  s += `<rect x="${x}" y="${y}" width="40" height="40" rx="6" fill="#fff" stroke="#9fb3d1" stroke-width="2"/>`;
  if (k < a) s += `<circle cx="${x + 20}" cy="${y + 20}" r="14" fill="#e8413c"/>`;
  else if (k < a + b) s += `<circle cx="${x + 20}" cy="${y + 20}" r="14" fill="#2fb36b"/>`;
 }
 return `<svg viewBox="0 0 464 100" class="pic">${s}</svg>`;
}
/* A big sign card, for teaching what a symbol means. */
/* Two pictures side by side at the SAME scale, so bigger numbers never look smaller. */
const pair = (a, op, b) => { const w = v => +v.match(/viewBox="0 0 ([\d.]+)/)[1], t = w(a) + w(b), fit = v => v.replace(/ style="[^"]*"/, '').replace('class="pic"', `class="pic" style="width:${(w(v) / t * 88).toFixed(1)}%;max-width:none"`);
 return `<div class="pair">${fit(a)}<b>${op}</b>${fit(b)}</div>`; };
const sign = (txt, sub) => `<svg viewBox="0 0 300 110" class="pic" style="max-width:300px"><rect x="4" y="4" width="292" height="102" rx="20" fill="#fff3d6" stroke="#ffc83d" stroke-width="4"/><text x="150" y="${sub ? 62 : 72}" text-anchor="middle" font-size="${txt.length > 10 ? 30 : 46}" font-weight="800" fill="#1b2440">${txt}</text>${sub ? `<text x="150" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#6b7280">${sub}</text>` : ''}</svg>`;
/* A balance: both sides "weigh" the same. */
const balance = (l, r) => `<svg viewBox="0 0 320 130" class="pic" style="max-width:320px"><path d="M160 40 L150 120 H170Z" fill="#9fb3d1"/><rect x="30" y="34" width="260" height="8" rx="4" fill="#1b2440"/><rect x="20" y="0" width="110" height="34" rx="10" fill="#e6f4ff" stroke="#1ea6e8" stroke-width="3"/><text x="75" y="25" text-anchor="middle" font-size="20" font-weight="800" fill="#1b2440">${l}</text><rect x="190" y="0" width="110" height="34" rx="10" fill="#e6f4ff" stroke="#1ea6e8" stroke-width="3"/><text x="245" y="25" text-anchor="middle" font-size="20" font-weight="800" fill="#1b2440">${r}</text></svg>`;

/* Pick a good teaching example for each skill (some examples teach better than others). */
const EX = {
 4: q => q.x !== q.y && Math.max(q.x, q.y) >= 4 && Math.min(q.x, q.y) >= 2 && Math.min(q.x, q.y) <= 4,
 5: q => q.y >= 2 && q.y <= 4 && q.a >= 2,
 8: q => Math.max(q.x, q.y) < 10 && Math.max(q.x, q.y) >= 6,
 9: q => q.x % 10 > 0 && q.x % 10 < q.y,
 10: q => q.a >= 3 && q.a <= 8,
 11: q => q.x >= 2 && q.x <= 4 && q.y >= 2 && q.y <= 7 && q.x !== q.y, // small numbers for a first look at place value
 14: q => q.x % 10 + q.y > 10,
 15: q => q.x % 10 > 0 && q.y % 10 > 0,
 16: q => q.a >= 10 && q.y % 10 > 0,
 17: q => q.x % 10 + q.y % 10 > 10,
 18: q => q.a >= 10,
 19: q => q.x !== q.y && q.x >= 2 && q.y >= 2 && q.x <= 5 && q.y <= 6,
 20: q => q.x !== q.y && Math.min(q.x, q.y) >= 2 && Math.max(q.x, q.y) <= 8 && Math.max(q.x, q.y) >= 4,
 21: q => q.x >= 6 && q.y >= 6 && q.x !== q.y && q.x !== 10 && q.y !== 10,
 22: q => q.a >= 3 && q.a <= 6 && q.y >= 3 && q.y <= 6,
 23: q => !EX[q.sk] || EX[q.sk](q)
};
function example(level) {
 const f = EX[level];
 let q;
 for (let i = 0; i < 200; i++) { q = M.gen(level); delete q.story; if (!f || f(q)) break; }
 return q;
}

/* Steps for each kind of skill. Each step: {pic, t: [sentences]}. */
const B = {};
/* Counting is done, not read: tap each apple (each tap says the next number), learn that the last
   number tells how many, then make a number in a basket. Touch, say, and stop at the right number. */
B[0] = B[1] = q => { let m; do { m = q.x <= 5 ? R(2, 5) : R(5, 10); } while (m === q.x);
 return {
 goal: 'I can count to find how many.',
 words: [['Count', 'say the numbers in order, one number for each thing'], ['How many', 'the last number you say']],
 steps: [
  {act: {k: 'tapcount', n: q.x}, t: ['Touch each apple one time.', 'Each touch says the next number.']},
  {act: {k: 'howmany', n: q.x}, t: ['How many apples are there?', 'The last number you said tells how many!']},
  {act: {k: 'fill', n: m}, t: [`You counted ${q.x}! Now you make ${m}.`, `Put ${pl(m, 'apple', 'apples')} in the basket. Stop at ${m}!`]}
 ],
 tip: q.x > 5 ? 'Count across each row, left to right, like reading a book.' : 'If you move the apples around, there are still the same number.'
}; };
B[2] = q => ({
 goal: 'I can add by putting groups together.',
 words: [['+ (plus)', 'put together'], ['= (equals)', 'is the same as']],
 steps: [
  {pic: P.apples(q.x), t: [`Start with ${pl(q.x, 'red apple', 'red apples')}.`]},
  {pic: P.apples(q.a, {split: q.x, color2: '#2fb36b'}), t: [`Put ${pl(q.y, 'green apple', 'green apples')} with them.`]},
  {pic: P.apples(q.a, {split: q.x, color2: '#2fb36b', num: 1}), t: [`Count them all: ${nums(0, q.a).join(', ')}.`, `${q.x} + ${q.y} = ${q.a}`]}
 ],
 tip: 'Plus means put together. The answer is the total.'
});
B[3] = q => ({
 goal: 'I can take away and find what is left.',
 words: [[`${MI} (minus)`, 'take away'], ['Left', 'what you still have']],
 steps: [
  {pic: P.apples(q.x), t: [`Start with ${pl(q.x, 'apple', 'apples')}.`]},
  {pic: P.apples(q.x, {cross: q.y}), t: [`Take away ${q.y}. Cross ${q.y === 1 ? 'it' : 'them'} out.`]},
  {pic: P.apples(q.x, {cross: q.y}), t: [`Count the apples that are left: ${q.a}.`, `${q.x} ${MI} ${q.y} = ${q.a}`]}
 ],
 tip: 'Take away means the number gets smaller.'
});
B[4] = q => { const big = Math.max(q.x, q.y), sm = Math.min(q.x, q.y); return {
 goal: 'I can add by counting on.',
 words: [['Count on', 'start at a number and count up'], ['Turn-around fact', `${q.x} + ${q.y} is the same as ${q.y} + ${q.x}`]],
 steps: [
  {pic: P.apples(q.a, {split: q.x, color2: '#2fb36b'}), t: [`${q.x} + ${q.y}. You could count every apple, but there's a faster way!`]},
  {pic: P.numberLine(big, 0, 1, Math.max(0, big - 1), q.a + 1), t: [`Start with the bigger number, ${big}, in your head.`, 'Don\'t count it again. You already have it!']},
  {pic: P.numberLine(big, sm, 1, Math.max(0, big - 1), q.a + 1), t: [`Now count on ${sm} more: ${nums(big, sm).join(', ')}.`, `${q.x} + ${q.y} = ${q.a}`]}
 ],
 tip: 'Start with the bigger number so you have less to count.'
}; };
B[5] = q => ({
 goal: 'I can subtract and check with adding.',
 words: [['Subtract', 'take away'], ['Count back', 'start at a number and count down']],
 steps: [
  {pic: P.apples(q.x, {cross: q.y}), t: [`${q.x} ${MI} ${q.y}: start with ${q.x} and take away ${q.y}.`]},
  {pic: P.numberLine(q.x, q.y, -1, Math.max(0, q.a - 1), q.x + 1), t: [`Or start at ${q.x} and count back ${q.y}: ${nums(q.x, q.y, -1).join(', ')}.`, `You land on ${q.a}.`]},
  {pic: P.apples(q.x, {split: q.a, color2: '#2fb36b'}), t: [`Check with adding: ${q.a} + ${q.y} = ${q.x}. Yes!`, `So ${q.x} ${MI} ${q.y} = ${q.a}.`]}
 ],
 tip: 'Adding and subtracting are a team. Use one to check the other.'
});
B[6] = q => ({
 goal: 'I can find the number that makes 10.',
 words: [['Ten frame', 'a box with 10 spots'], ['Ten friends', 'two numbers that make 10']],
 steps: [
  {pic: P.tenFrame(0, false), t: ['A ten frame has 10 spots: 2 rows of 5.']},
  {pic: P.tenFrame(q.x, false), t: [`${pl(q.x, 'spot is', 'spots are')} full.`, 'How many spots are empty?']},
  {pic: P.tenFrame(q.x, true), t: [`Count the empty spots: ${q.a}.`, `${q.x} + ${q.a} = 10. They are ten friends!`]},
  {pic: '', t: ['All the ten friends: 1 + 9, 2 + 8, 3 + 7, 4 + 6, 5 + 5.', 'Knowing these helps with bigger math later!']}
 ],
 tip: 'If you know one ten friend, you know its turn-around too: 3 + 7 and 7 + 3.'
});
B[7] = q => ({
 goal: 'I know my doubles.',
 words: [['Double', 'the same number added twice']],
 steps: [
  {pic: P.apples(q.a, {split: q.x, color2: '#2fb36b'}), t: [`A double is the same number two times: ${q.x} and ${q.x}.`]},
  {pic: P.apples(q.a, {split: q.x, color2: '#2fb36b', num: 1}), t: [`${q.x} + ${q.x} = ${q.a}.`]},
  {pic: '', t: [q.x < 10 ? `Near double: ${q.x} + ${q.x + 1} is just 1 more than ${q.x} + ${q.x}, so it is ${q.a + 1}.` : `Near double: ${q.x - 1} + ${q.x} is just 1 less than ${q.x} + ${q.x}, so it is ${q.a - 1}.`]}
 ],
 tip: 'Doubles are like mirrors: both sides match. Your hands show 5 + 5 = 10!'
});
B[8] = q => { const big = Math.max(q.x, q.y), sm = Math.min(q.x, q.y), need = 10 - big, rest = sm - need;
 if (big >= 10) return {goal: 'I can add within 20.', words: [['Ten', 'a group of 10']], steps: [
  {pic: P.blocks(1, big - 10), t: [`${big} is 10 and ${big - 10}.`]},
  {pic: '', t: [`Add the ones: ${big - 10} + ${sm} = ${big - 10 + sm}.`, `10 + ${big - 10 + sm} = ${q.a}.`]}], tip: 'Ten plus a number is easy: 10 + 4 = 14.'};
 return {
 goal: 'I can add by making a ten.',
 words: [['Make a ten', 'fill up 10 first, then add the rest'], ['Break apart', `split a number into two parts, like ${sm} = ${need} + ${rest}`]],
 steps: [
  {pic: frames(big, 0), t: [`${q.x} + ${q.y}. Start with ${big}.`, `${big} needs ${need} more to make 10.`]},
  {pic: frames(big, need), t: [`Break ${sm} apart into ${need} and ${rest}.`, `${big} + ${need} = 10.`]},
  {pic: frames(big, sm), t: [`Now add the rest: 10 + ${rest} = ${q.a}.`, `So ${q.x} + ${q.y} = ${q.a}.`]}
 ],
 tip: 'Ten plus a number is easy: 10 + 4 = 14. That\'s why we make a ten first.'
}; };
B[9] = q => { const xo = q.x % 10, back = q.y - xo; const easy = xo >= q.y; return easy ? {
 goal: 'I can subtract within 20.',
 words: [['Ones', 'the single things, not in a ten']],
 steps: [
  {pic: P.blocks(1, xo), t: [`${q.x} is 1 ten and ${pl(xo, 'one', 'ones')}.`]},
  {pic: P.numberLine(q.x, q.y, -1, q.a - 1, q.x + 1), t: [`Take ${q.y} away from the ones: ${xo} ${MI} ${q.y} = ${xo - q.y}.`, `10 and ${xo - q.y} is ${q.a}.`]}
 ],
 tip: `Check with adding: ${q.a} + ${q.y} = ${q.x}.`
} : {
 goal: 'I can subtract by going back to 10.',
 words: [['Back to ten', 'take away just enough to land on 10 first']],
 steps: [
  {pic: P.numberLine(q.x, 0, -1, q.a - 1, q.x + 1), t: [`${q.x} ${MI} ${q.y}. Start at ${q.x}.`]},
  {pic: P.numberLine(q.x, xo, -1, q.a - 1, q.x + 1), t: [`Break ${q.y} apart: ${xo} and ${back}.`, `${q.x} ${MI} ${xo} = 10. You're at 10!`]},
  {pic: P.numberLine(q.x, q.y, -1, q.a - 1, q.x + 1), t: [`Now take away the other ${back}: 10 ${MI} ${back} = ${q.a}.`, `So ${q.x} ${MI} ${q.y} = ${q.a}.`]}
 ],
 tip: `Check with adding: ${q.a} + ${q.y} = ${q.x}.`
}; };
B[10] = q => { const done = M.text(q).replace('?', q.a), sides = q.pos === 2 ? [String(q.y), `${q.x} + ?`] : [q.pos === 1 ? `? + ${q.x}` : `${q.x} + ?`, String(q.y)];
 const means = q.pos === 2 ? `${q.y} is the same as ${q.x} plus something` : q.pos === 1 ? `something plus ${q.x} is the same as ${q.y}` : `${q.x} plus something is the same as ${q.y}`, wrong = q.x + q.y;
 return {
 goal: 'I can find a missing number.',
 words: [['= (equals)', 'is the same as. Both sides are worth the same!']],
 steps: [
  {pic: sign('=', 'is the same as'), t: ['The = sign does NOT mean "the answer comes next".', 'It means both sides are the same amount. The = can be at the end or at the start!']},
  {pic: balance(sides[0], sides[1]), t: [`${M.text(q)} means: ${means}.`]},
  {pic: P.numberLine(q.x, q.a, 1, Math.max(0, q.x - 1), q.y + 1), t: [`Start at ${q.x}. Count up to ${q.y}: ${nums(q.x, q.a).join(', ')}.`, `That's ${pl(q.a, 'hop', 'hops')}.`]},
  {pic: balance(sides[0].replace('?', q.a), sides[1].replace('?', q.a)), t: [`${done}. Both sides match!`, `The missing number is ${q.a}.`]}
 ],
 tip: `Don't just add the numbers you see. If you put ${wrong} in the box, ${q.x} + ${wrong} is ${q.x + wrong}, not ${q.y}. The sides don't match.`
}; };
/* Tens and ones: hands-on. The child makes a ten, counts the tens, counts on with the ones, then builds a number.
   'act' steps are interactive (game.js draws them); Next appears once the child has done it.
   Colors are the whole vocabulary: tens are blue sticks, ones are orange blocks, and the digits match. */
B[11] = q => {
 let t; do { t = (1 + Math.floor(Math.random() * 4)) * 10 + 1 + Math.floor(Math.random() * 8); } while (t === q.a || t % 10 === Math.floor(t / 10));
 return {
  goal: 'I can see the tens and ones in a number.',
  words: [['Ones', 'single blocks (orange)'], ['Ten', '10 ones stuck together (blue)']],
  steps: [
   {act: {k: 'bundle', y: q.y}, t: ['Tap the blocks to put 10 in the tray.']},
   {act: {k: 'tens', x: q.x}, t: ['Here are some tens. Tap each one to count them.']},
   {act: {k: 'ones', x: q.x, y: q.y}, t: [`Now tap the ones to count on from ${q.x * 10}.`]},
   {act: {k: 'show', x: q.x, y: q.y}, t: [`${pl(q.x, 'ten', 'tens')} and ${pl(q.y, 'one', 'ones')} make ${q.a}.`, `The blue ${q.x} is the tens. The orange ${q.y} is the ones.`]},
   {act: {k: 'build', target: t}, t: [`Your turn! Build ${t}.`]}
  ],
  tip: 'Tens go first, ones go last.'
 };
};
B[12] = q => ({
 goal: 'I can skip count.',
 words: [['Skip count', `count by jumps that are all the same size, like by ${M.SKN[q.s]}`]],
 steps: [
  {pic: P.numberLine(q.seq[0], 2, q.s, q.seq[0], q.seq[2], q.seq), t: [`Look: ${q.seq.join(', ')}.`, `Each jump adds ${q.s}.`]},
  {pic: P.numberLine(q.seq[0], 3, q.s, q.seq[0], q.a, q.seq.concat(q.a)), t: [`So the next one is ${q.seq[2]} + ${q.s} = ${q.a}.`]},
  {pic: '', t: [q.s === 2 ? 'Counting by twos: 2, 4, 6, 8, 10. Always even!' : q.s === 5 ? 'Counting by fives: 5, 10, 15, 20. The ones digit is always 5 or 0.' : 'Counting by tens: 10, 20, 30, 40. The ones digit is always 0.']}
 ],
 tip: 'Find the jump size first: how much does it grow each time?'
});
B[13] = q => {
 if (q.t === 'add' && q.y !== 10) { const xt = q.x / 10, yt = q.y / 10; return {
  goal: 'I can add tens.',
  words: [['Tens', 'groups of 10']],
  steps: [
   {pic: P.blocks(xt + yt, 0), t: [`${q.x} is ${pl(xt, 'ten', 'tens')}. ${q.y} is ${pl(yt, 'ten', 'tens')}.`]},
   {pic: '', t: [`${pl(xt, 'ten', 'tens')} + ${pl(yt, 'ten', 'tens')} = ${xt + yt} tens.`, `${xt + yt} tens is ${q.a}.`]}
  ],
  tip: `It's just like ${xt} + ${yt} = ${xt + yt}, but with tens!`}; }
 const up = q.t === 'add', t = Math.floor(q.x / 10), o = q.x % 10;
 return {
  goal: 'I can find 10 more and 10 less.',
  words: [[up ? '10 more' : '10 less', up ? 'add one ten' : 'take away one ten']],
  steps: [
   {pic: P.blocks(t, o), t: [`${q.x} is ${pl(t, 'ten', 'tens')} and ${pl(o, 'one', 'ones')}.`]},
   {pic: P.blocks(up ? t + 1 : t - 1, o), t: [up ? 'Add one more ten.' : 'Take away one ten.', `Now there ${up ? (t + 1 === 1 ? 'is 1 ten' : `are ${t + 1} tens`) : (t - 1 === 1 ? 'is 1 ten' : `are ${t - 1} tens`)} and still ${pl(o, 'one', 'ones')}.`]},
   {pic: '', t: [`${q.x} ${up ? '+' : MI} 10 = ${q.a}.`, `The tens digit went ${up ? 'up' : 'down'} by 1. The ones digit stayed ${o}.`]}
  ],
  tip: 'Adding or taking away 10 only changes the tens digit.'
 };
};
B[14] = q => { const o = q.x % 10, up = 10 - o, ten = q.x + up, rest = q.y - up;
 if (rest <= 0) return {goal: 'I can add a small number to a big number.', words: [['Ones', 'the right digit']], steps: [
  {pic: P.blocks(Math.floor(q.x / 10), o), t: [`${q.x} is ${pl(Math.floor(q.x / 10), 'ten', 'tens')} and ${pl(o, 'one', 'ones')}.`]},
  {pic: '', t: [`Add the ones: ${o} + ${q.y} = ${o + q.y}.`, `The tens stay the same. ${q.x} + ${q.y} = ${q.a}.`]}], tip: 'Only the ones change when they stay under 10.'};
 return {
 goal: 'I can add a small number to a big number.',
 words: [['Next ten', `the next number that ends in 0 (after ${q.x} it's ${ten})`]],
 steps: [
  {pic: P.numberLine(q.x, 0, 1, q.x - 1, q.a + 1), t: [`${q.x} + ${q.y}. Start at ${q.x}.`]},
  {pic: P.numberLine(q.x, up, 1, q.x - 1, q.a + 1), t: [`${q.x} needs ${up} more to reach ${ten}.`, `Break ${q.y} apart into ${up} and ${rest}.`]},
  {pic: P.numberLine(q.x, q.y, 1, q.x - 1, q.a + 1), t: [`${ten} + ${rest} = ${q.a}.`, `So ${q.x} + ${q.y} = ${q.a}.`]}
 ],
 tip: `It's the same "make a ten" trick from adding up to 20!`
}; };
const colLesson = (add, regroup) => q => {
 const xt = Math.floor(q.x / 10), xo = q.x % 10, yt = Math.floor(q.y / 10), yo = q.y % 10;
 const S = add ? '+' : MI;
 const steps = [{pic: pair(P.blocks(xt, xo), S, P.blocks(yt, yo)), t: [`${q.x} ${S} ${q.y}. Line them up: tens under tens, ones under ones.`, `${q.x} is ${pl(xt, 'ten', 'tens')} and ${pl(xo, 'one', 'ones')}. ${q.y} is ${pl(yt, 'ten', 'tens')} and ${pl(yo, 'one', 'ones')}.`]}];
 if (add && !regroup) steps.push({pic: '', t: [`Ones first: ${xo} + ${yo} = ${xo + yo}.`]}, {pic: P.columns(q), t: [`Then tens: ${xt} + ${yt} = ${xt + yt}.`, `${q.x} + ${q.y} = ${q.a}.`]});
 if (!add && !regroup) steps.push({pic: '', t: [`Ones first: ${xo} ${MI} ${yo} = ${xo - yo}.`]}, {pic: P.columns(q), t: [`Then tens: ${xt} ${MI} ${yt} = ${xt - yt}.`, `${q.x} ${MI} ${q.y} = ${q.a}.`]});
 if (add && regroup) { const s = xo + yo; steps.push(
  {pic: P.blocks(0, Math.min(s, 18)), t: [`Ones first: ${xo} + ${yo} = ${s}.`, `${s} ones is too many for the ones place!`]},
  {pic: P.blocks(1, s - 10), t: [`10 ones make 1 ten. So ${s} is 1 ten and ${pl(s - 10, 'one', 'ones')}.`, `Regroup: write ${s - 10} in the ones, and move the new ten to the tens.`]},
  {pic: P.columns(q), t: [`Tens: ${xt} + ${yt} + 1 new ten = ${xt + yt + 1}.`, `${q.x} + ${q.y} = ${q.a}.`]}); }
 if (!add && regroup) steps.push(
  {pic: '', t: [`Ones first: ${xo} ${MI} ${yo}? There are not enough ones!`, `Don't flip it to ${yo} ${MI} ${xo}. It's always top minus bottom.`]},
  {pic: P.blocks(xt - 1, xo + 10), t: [`Trade 1 ten for 10 ones. Now there ${xt - 1 === 1 ? 'is' : 'are'} ${pl(xt - 1, 'ten', 'tens')} and ${xo + 10} ones.`, `${xo + 10} ${MI} ${yo} = ${xo + 10 - yo}.`]},
  {pic: P.columns(q), t: [`Tens: ${xt - 1} ${MI} ${yt} = ${xt - 1 - yt}.`, `${q.x} ${MI} ${q.y} = ${q.a}.`]});
 return {
  goal: add ? (regroup ? 'I can add when the ones make a new ten.' : 'I can add two-digit numbers.') : (regroup ? 'I can subtract when I need to trade a ten.' : 'I can subtract two-digit numbers.'),
  words: regroup ? (add ? [['Regroup', 'make 10 ones into 1 ten'], ['Some grown-ups say', '"carry the one". It means the same thing!']] : [['Regroup', 'trade 1 ten for 10 ones'], ['Some grown-ups say', '"borrow". It means the same thing!']]) : [['Tens place', 'the left digit'], ['Ones place', 'the right digit']],
  steps,
  tip: add ? (regroup ? 'When you need to regroup, start with the ones.' : 'Starting with the ones works every time. Some classes add the tens first, and that works too!') : 'Check with adding: answer + bottom number = top number.'
 };
};
B[15] = colLesson(true, false); B[16] = colLesson(false, false); B[17] = colLesson(true, true); B[18] = colLesson(false, true);
const mulLesson = level => q => {
 const f = [10, 5, 2].find(v => v === q.x || v === q.y) || Math.min(q.x, q.y), turn = f !== q.y && q.x !== q.y, cnt = (k, by) => `Skip count by ${M.SKN[by] || by + 's'}: ${nums(0, k, by).join(', ')}.`;
 const steps = [
  {pic: P.groups(q.x * q.y, q.x), t: [`${q.x} ${TI} ${q.y} means ${pl(q.x, 'group', 'groups')} of ${q.y}.`]},
  {pic: P.array(q.x, q.y), t: [`Put each group in a row: ${pl(q.x, 'row', 'rows')} of ${q.y}. That's called an array.`, turn ? `You could count by ${M.SKN[q.y] || q.y + 's'}... but there's an easier way!` : cnt(q.x, q.y)]}
 ];
 if (turn) steps.push({pic: P.array(q.y, q.x), t: [`Turn it around: ${q.y} ${TI} ${q.x} is the same amount, ${pl(q.y, 'row', 'rows')} of ${q.x}.`, cnt(q.y, q.x)]});
 if (level === 20) { const k = q.x === 3 || q.x === 4 ? q.x : q.y, big = k === q.x ? q.y : q.x;
  steps.push(k === 4 ? {pic: '', t: [`Times 4 trick: double, then double again.`, `Double ${big} is ${big * 2}. Double ${big * 2} is ${big * 4}.`]}
   : {pic: '', t: [`Times 3 trick: double it, then add one more group.`, `Double ${big} is ${big * 2}. ${big * 2} + ${big} = ${big * 3}.`]}); }
 if (level === 21) { const big = Math.max(q.x, q.y), sm = Math.min(q.x, q.y);
  if (big === 9) steps.push({pic: '', t: [`Times 9 trick: do times 10, then take one group away.`, `10 ${TI} ${sm} = ${10 * sm}. ${10 * sm} ${MI} ${sm} = ${9 * sm}.`]});
  else if (big >= 6 && big <= 8) steps.push({pic: P.array(sm, big), t: [`Break it apart: ${big} is 5 + ${big - 5}.`, `5 ${TI} ${sm} = ${5 * sm}, and ${big - 5} ${TI} ${sm} = ${(big - 5) * sm}. Together: ${5 * sm} + ${(big - 5) * sm} = ${q.a}.`]}); }
 steps.push({pic: '', t: [`${q.x} ${TI} ${q.y} = ${q.a}.`].concat(q.x !== q.y && !turn ? [`Turn-around: ${q.y} ${TI} ${q.x} = ${q.a} too!`] : [])});
 return {goal: 'I can multiply using equal groups.', words: [[`${TI} (times)`, 'groups of'], ['Array', 'things in equal rows']], steps, tip: level === 19 ? 'Times 10: skip count by tens. Times 5: count by fives. Times 2: it\'s a double!' : 'If you know one fact, you know its turn-around.'};
};
B[19] = mulLesson(19); B[20] = mulLesson(20); B[21] = mulLesson(21);
B[22] = q => ({
 goal: 'I can divide by sharing into equal groups.',
 words: [[`${DV} (divided by)`, 'share into equal groups'], ['Equal', 'the same amount in each']],
 steps: [
  {pic: P.groups(q.x, q.y), t: [`${q.x} ${DV} ${q.y}: share ${q.x} into ${q.y} equal groups.`, `Each group gets ${q.a}.`]},
  {pic: P.array(q.a, q.y), t: [`Another way: how many groups of ${q.y} fit in ${q.x}?`, `Count by ${M.SKN[q.y] || q.y + "s"}: ${nums(0, q.a, q.y).join(', ')}. That's ${pl(q.a, 'group', 'groups')}.`]},
  {pic: '', t: [`Think multiplication: ${q.y} groups of what make ${q.x}? ${q.y} ${TI} ? = ${q.x}.`, `${q.y} ${TI} ${q.a} = ${q.x}, so ${q.x} ${DV} ${q.y} = ${q.a}.`]}
 ],
 tip: 'Division and multiplication are a team. Use times facts to divide.'
});
B[23] = q => { const inner = (B[q.sk] || B[19])(q); return {
 goal: 'I can mix it up and pick the right way to solve.',
 words: [['Read the sign!', `+ add, ${MI} subtract, ${TI} groups of, ${DV} share`]],
 steps: [{pic: sign(M.text(q)), t: ['First, read the sign. What kind of problem is it?']}].concat(inner.steps),
 tip: 'Every problem in the mix is one you have learned before.'
}; };

function lesson(level, q) {
 q = q || example(level);
 const b = B[level] || B[23];
 return Object.assign({q}, b(q));
}
G.MBTeach = {lesson, example};
})(typeof window !== 'undefined' ? window : globalThis);
