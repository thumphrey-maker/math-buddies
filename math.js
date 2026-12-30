/* Math Buddies: question engine, answer choices, hints. Pure functions (also runs in Node for tests). */
(function (G) {
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Levels, easiest first. k: 'c' = tap a choice, 'p' = type on a number pad. gr: rough US grade. */
const L = [
 {n:'Counting to 5', gr:'K', k:'c', g:()=>{const a=R(1,5);return{t:'count',x:a,a}}},
 {n:'Counting to 10', gr:'K', k:'c', g:()=>{const a=R(4,10);return{t:'count',x:a,a}}},
 {n:'Adding up to 5', gr:'K', k:'c', g:()=>{const x=R(1,4),y=R(1,5-x);return{t:'add',x,y,a:x+y}}},
 {n:'Taking away up to 5', gr:'K', k:'c', g:()=>{const x=R(2,5),y=R(1,x-1);return{t:'sub',x,y,a:x-y}}},
 {n:'Adding up to 10', gr:'1st', k:'c', g:()=>{const x=R(1,9),y=R(1,10-x);return{t:'add',x,y,a:x+y}}},
 {n:'Taking away up to 10', gr:'1st', k:'c', g:()=>{const x=R(4,10),r=Math.random(),y=r<.04?x:r<.08?0:R(1,x-1);return{t:'sub',x,y,a:x-y}}},
 {n:'Make 10', gr:'1st', k:'c', g:()=>{const x=R(1,9);return{t:'make',x,y:10,a:10-x,pos:Math.random()<.25?2:0}}},
 {n:'Doubles', gr:'1st', k:'c', g:()=>{const x=R(1,10);return{t:'add',x,y:x,a:2*x,dbl:1}}},
 {n:'Adding up to 20', gr:'1st', k:'c', g:()=>{const x=R(5,15),y=R(Math.max(2,11-x),Math.min(9,20-x));return{t:'add',x,y,a:x+y}}},
 {n:'Taking away up to 20', gr:'1st', k:'c', g:()=>{const x=R(11,20),y=R(2,9);return{t:'sub',x,y,a:x-y}}},
 {n:'Missing numbers', gr:'1st', k:'c', g:()=>{const z=R(8,20),x=R(1,z-1);return{t:'miss',x,y:z,a:z-x,pos:pick([0,0,1,2])}}},
 {n:'Tens and ones', gr:'1st', k:'p', g:()=>{const x=R(1,9),y=R(0,9);return{t:'place',x,y,a:10*x+y}}},
 {n:'Skip counting', gr:'2nd', k:'c', g:()=>{const s=pick([2,5,10]),st=R(0,4)*s,seq=[1,2,3,4].map(i=>st+s*i);return{t:'skip',s,seq:seq.slice(0,3),a:seq[3]}}},
 {n:'Tens and 10 more', gr:'1st', k:'p', g:()=>{const r=Math.random();if(r<.4){const x=R(1,8),y=R(1,9-x);return{t:'add',x:10*x,y:10*y,a:10*(x+y)}}if(r<.7){const x=R(10,89);return{t:'add',x,y:10,a:x+10}}const x=R(20,99);return{t:'sub',x,y:10,a:x-10}}},
 {n:'Big number plus small', gr:'1st', k:'p', g:()=>{const t=R(1,8),o=R(1,9),y=Math.random()<.6?R(Math.max(1,10-o),9):R(1,Math.max(1,9-o));return{t:'add',x:10*t+o,y,a:10*t+o+y}}},
 {n:'Adding big numbers', gr:'2nd', k:'p', g:()=>{const xt=R(1,7),yt=R(1,8-xt),xo=R(0,8),yo=R(0,9-xo),x=xt*10+xo,y=yt*10+yo;return{t:'add',x,y,a:x+y}}},
 {n:'Subtracting big numbers', gr:'2nd', k:'p', g:()=>{const xt=R(2,9),yt=R(1,xt-1),xo=R(1,9),yo=R(0,xo),x=xt*10+xo,y=yt*10+yo;return{t:'sub',x,y,a:x-y}}},
 {n:'Adding with regrouping', gr:'2nd', k:'p', g:()=>{const xo=R(2,9),yo=R(10-xo,9),xt=R(1,7),yt=R(1,8-xt),x=xt*10+xo,y=yt*10+yo;return{t:'add',x,y,a:x+y}}},
 {n:'Subtracting with regrouping', gr:'2nd', k:'p', g:()=>{const xo=R(0,8),yo=R(xo+1,9),xt=R(2,9),yt=R(1,xt-1),x=xt*10+xo,y=yt*10+yo;return{t:'sub',x,y,a:x-y}}},
 {n:'Times 2, 5 and 10', gr:'3rd', k:'p', g:()=>{const s=pick([2,5,10]),b=R(1,10);return Math.random()<.5?{t:'mul',x:s,y:b,a:s*b}:{t:'mul',x:b,y:s,a:s*b}}},
 {n:'Times 3 and 4', gr:'3rd', k:'p', g:()=>{const s=pick([3,4]),b=R(1,10);return Math.random()<.5?{t:'mul',x:s,y:b,a:s*b}:{t:'mul',x:b,y:s,a:s*b}}},
 {n:'Times tables to 10', gr:'3rd', k:'p', g:()=>{const x=R(2,10),y=R(2,10);return{t:'mul',x,y,a:x*y}}},
 {n:'Sharing (dividing)', gr:'3rd', k:'p', g:()=>{const d=R(2,10),q=R(1,10);return{t:'div',x:d*q,y:d,a:q}}},
 {n:'Mixed challenge', gr:'3rd', k:'p', g:()=>{const k=pick([15,16,17,18,19,20,21,22]),q=L[k].g();q.sk=k;return q}}
];

/* Story problems: the same numbers, told as a little story. */
const WHO = ['Max the puppy','Luna the kitty','Pip the penguin','Bo the bear','Ruby the fox','Ziggy the dragon','Coco the monkey','Hops the bunny'];
const THING = ['apples','stickers','shells','cookies','balloons','fish','stars','blocks','acorns','crayons'];
function story(q) {
 const w = pick(WHO), name = w.split(' ')[0], o = pick(THING);
 if (q.t === 'add') return `${w} has ${q.x} ${o}. ${name} finds ${q.y} more. How many ${o} now?`;
 if (q.t === 'sub') return `${w} has ${q.x} ${o}. ${name} gives away ${q.y}. How many are left?`;
 if (q.t === 'mul') return `${w} has ${q.x} bags. Each bag has ${q.y} ${o}. How many ${o} in all?`;
 if (q.t === 'div') return `${w} puts ${q.x} ${o} into ${q.y} bags, the same number in each bag. How many ${o} go in each bag?`;
 return '';
}

function gen(level) {
 const lv = L[Math.max(0, Math.min(L.length - 1, level))];
 const q = lv.g();
 q.level = level;
 if (q.sk === undefined) q.sk = level;
 if (level >= 8 && /^(add|sub|mul|div)$/.test(q.t) && !q.dbl && q.x >= 2 && q.y >= 2 && Math.random() < .2) q.story = story(q);
 return q;
}

const SKN = {2: 'twos', 3: 'threes', 4: 'fours', 5: 'fives', 6: 'sixes', 7: 'sevens', 8: 'eights', 9: 'nines', 10: 'tens'};
const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const MI = '\u2212', TI = '\u00d7', DV = '\u00f7';
/* What the big question line shows. */
function text(q) {
 switch (q.t) {
  case 'count': return 'How many?';
  case 'add': return `${q.x} + ${q.y}`;
  case 'sub': return `${q.x} ${MI} ${q.y}`;
  case 'make': return q.pos === 2 ? `10 = ${q.x} + ?` : `${q.x} + ? = 10`;
  case 'miss': return q.pos === 1 ? `? + ${q.x} = ${q.y}` : q.pos === 2 ? `${q.y} = ${q.x} + ?` : `${q.x} + ? = ${q.y}`;
  case 'skip': return `${q.seq.join(', ')}, ?`;
  case 'place': return `${pl(q.x, 'ten', 'tens')} and ${pl(q.y, 'one', 'ones')}`;
  case 'mul': return `${q.x} ${TI} ${q.y}`;
  case 'div': return `${q.x} ${DV} ${q.y}`;
 }
 return '';
}
/* What the read-aloud voice says. */
function say(q) {
 if (q.story) return q.story;
 switch (q.t) {
  case 'count': return 'How many apples?';
  case 'add': return `What is ${q.x} plus ${q.y}?`;
  case 'sub': return `What is ${q.x} take away ${q.y}?`;
  case 'make': return q.pos === 2 ? `10 is the same as ${q.x} plus what?` : `${q.x} plus what makes 10?`;
  case 'miss': return q.pos === 1 ? `What plus ${q.x} makes ${q.y}?` : q.pos === 2 ? `${q.y} is the same as ${q.x} plus what?` : `${q.x} plus what makes ${q.y}?`;
  case 'skip': return `Count by ${SKN[q.s]}. ${q.seq.join(', ')}. What comes next?`;
  case 'place': return `${pl(q.x, 'ten', 'tens')} and ${pl(q.y, 'one', 'ones')}. What number is that?`;
  case 'mul': return `What is ${q.x} times ${q.y}?`;
  case 'div': return `What is ${q.x} divided by ${q.y}?`;
 }
 return '';
}
/* Recompute the answer from the numbers, independent of the generator (used by tests). */
function solve(q) {
 switch (q.t) {
  case 'count': return q.x;
  case 'add': return q.x + q.y;
  case 'sub': return q.x - q.y;
  case 'make': return 10 - q.x;
  case 'miss': return q.y - q.x;
  case 'skip': return q.seq[2] + q.s;
  case 'place': return q.x * 10 + q.y;
  case 'mul': return q.x * q.y;
  case 'div': return q.x / q.y;
 }
 return NaN;
}

/* Four answer buttons: the answer plus believable wrong answers (common mistakes first). */
function choices(q) {
 const a = q.a, min = q.t === 'count' ? 1 : 0, out = [a];
 const ok = v => Number.isInteger(v) && v >= min && v !== a && !out.includes(v) && (q.t !== 'count' || v <= 12);
 const add = v => { if (out.length < 4 && ok(v)) out.push(v); };
 // Mistakes kids really make, for this kind of question.
 const mist = q.t === 'add' ? (q.dbl ? [q.x, a + 2, a - 2, q.x + 1] : [q.x > q.y ? q.x - q.y : q.y - q.x, a + 2, a - 2, a + 10]) :
  q.t === 'sub' ? [q.x + q.y, a + 2, a - 2, q.y > a ? q.y : a + 3] :
  q.t === 'make' || q.t === 'miss' ? [q.y + q.x <= 30 ? q.y + q.x : a + 3, q.x, a + 2, a - 2] :
  q.t === 'skip' ? [a + q.s, a + 2 * q.s, q.seq[2], a + 10] :
  q.t === 'count' ? [a + 2, a - 2, a + 3] : [a + 2, a - 2, a + 10];
 // At most ONE of the next-door numbers, so "the one in the middle" never gives the answer away.
 const near = pick([a + 1, a - 1]);
 shuffle(mist).slice(0, 2).forEach(add);
 add(near);
 shuffle([a + 2, a - 2, a + 3, a - 3, a + 4, a - 4, a + 5, a + 6, a + 7, a + 8]).forEach(add);
 return shuffle(out);
}

/* ---------- picture helpers for questions and hints (SVG strings) ---------- */
let fruitId = 0;
function apple(x,y,c) {
 const id = 'fruit' + (++fruitId);
 return `<g transform="translate(${x} ${y})">
 <radialGradient id="${id}" cx=".3" cy=".26" r=".8"><stop stop-color="#fff"/><stop offset=".32" stop-color="#fff" stop-opacity=".18"/><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-color="#421213" stop-opacity=".43"/></radialGradient>
 <path d="M0 -10Q-2 -19 4 -22" fill="none" stroke="#6d3919" stroke-width="3" stroke-linecap="round"/>
 <path d="M1 -17Q6 -24 14 -18Q9 -12 1 -17" fill="#4aa33d"/>
 <path d="M0 -12C-17 -21 -21 1 -11 12Q-7 16 0 14Q8 17 12 11C20 -2 16 -20 0 -12" fill="${c}"/>
 <path d="M0 -12C-17 -21 -21 1 -11 12Q-7 16 0 14Q8 17 12 11C20 -2 16 -20 0 -12" fill="url(#${id})"/>
 <ellipse cx="-9" cy="-7" rx="2" ry="3.4" fill="#fff" opacity=".8" transform="rotate(22 -9 -7)"/></g>`;
}
const AP = (x, y, f, crossed, num) => `<g opacity="${crossed ? .35 : 1}">${apple(x,y,f)}${crossed ? `<path d="M${x - 13} ${y - 13} L${x + 13} ${y + 13}" stroke="#1b2440" stroke-width="4" stroke-linecap="round"/>` : ''}${num ? `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${num}</text>` : ''}</g>`;
function apples(n, o = {}) {
 const per = 5, rows = Math.ceil(n / per) || 1, w = per * 40 + 4;
 let s = '';
 for (let i = 0; i < n; i++) s += AP(22 + (i % per) * 40, 22 + Math.floor(i / per) * 40, o.color2 && i >= o.split ? o.color2 : '#e8413c', o.cross && i >= n - o.cross, o.num ? i + 1 : 0);
 return `<svg viewBox="0 0 ${w} ${rows * 40 + 6}" class="pic">${s}</svg>`;
}
function tenFrame(filled, label) {
 let s = '';
 for (let i = 0; i < 10; i++) {
  const x = 6 + (i % 5) * 44, y = 6 + Math.floor(i / 5) * 44;
  s += `<rect x="${x}" y="${y}" width="40" height="40" rx="6" fill="#fff" stroke="#9fb3d1" stroke-width="2"/>`;
  if (i < filled) s += `<circle cx="${x + 20}" cy="${y + 20}" r="14" fill="#e8413c"/>`;
  else if (label) s += `<circle cx="${x + 20}" cy="${y + 20}" r="14" fill="none" stroke="#2fb36b" stroke-width="3" stroke-dasharray="4 4"/><text x="${x + 20}" y="${y + 26}" text-anchor="middle" font-size="16" font-weight="800" fill="#2fb36b">${i - filled + 1}</text>`;
 }
 return `<svg viewBox="0 0 228 100" class="pic">${s}</svg>`;
}
/* Number line with hops from `from`, `n` hops of size `step` (negative = backwards). */
function numberLine(from, n, step, lo, hi, marks) {
 const W = 440, pad = 22, span = hi - lo, X = v => pad + (v - lo) / span * (W - 2 * pad);
 const every = marks ? 0 : span <= 22 ? 1 : span <= 40 ? 2 : 5;
 let s = `<path d="M${pad - 8} 70 H${W - pad + 8}" stroke="#1b2440" stroke-width="3"/>`;
 const ticks = marks || Array.from({length: span + 1}, (_, i) => lo + i).filter(v => v % every === 0 || v === from || v === from + n * step);
 for (const v of ticks) s += `<path d="M${X(v)} 62 V78" stroke="#1b2440" stroke-width="2"/><text x="${X(v)}" y="96" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor">${v}</text>`;
 for (let i = 0; i < n; i++) {
  const a = X(from + i * step), b = X(from + (i + 1) * step), h = Math.min(40, Math.abs(b - a) * .7 + 10);
  s += `<path d="M${a} 62 Q${(a + b) / 2} ${62 - h} ${b} 62" stroke="${step > 0 ? '#2fb36b' : '#ff5a5f'}" stroke-width="3" fill="none"/>`;
 }
 s += `<circle cx="${X(from)}" cy="70" r="7" fill="#1ea6e8"/><circle cx="${X(from + n * step)}" cy="70" r="8" fill="#ffc83d" stroke="#1b2440" stroke-width="2"/>`;
 return `<svg viewBox="0 0 ${W} 104" class="pic">${s}</svg>`;
}
function columns(q) {
 const add = q.t === 'add', xt = Math.floor(q.x / 10), xo = q.x % 10, yt = Math.floor(q.y / 10), yo = q.y % 10;
 const carry = add && xo + yo >= 10, borrow = !add && xo < yo;
 const D = (x, y, v, c = 'currentColor', sz = 40) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" font-weight="800" fill="${c}">${v}</text>`;
 let s = D(70, 20, 'tens', '#7b61ff', 15) + D(130, 20, 'ones', '#1ea6e8', 15);
 if (carry) s += D(70, 46, '1', '#ff5a5f', 22);
 if (borrow) s += `<path d="M52 82 L88 56" stroke="#ff5a5f" stroke-width="4"/>` + D(92, 46, xt - 1, '#ff5a5f', 22) + D(112, 46, '1', '#ff5a5f', 22);
 s += D(70, 86, xt) + D(130, 86, xo) + D(24, 134, add ? '+' : MI) + D(70, 134, yt) + D(130, 134, yo);
 s += `<path d="M14 148 H160" stroke="currentColor" stroke-width="4"/>`;
 s += D(70, 192, Math.floor(q.a / 10) || '', '#2fb36b') + D(130, 192, q.a % 10, '#2fb36b');
 return `<svg viewBox="0 0 176 204" class="pic" style="max-width:180px">${s}</svg>`;
}
function array(r, c) {
 const g = 26, W = c * g + 10, H = r * g + 10;
 let s = '';
 for (let i = 0; i < r; i++) { s += `<rect x="2" y="${4 + i * g}" width="${W - 4}" height="${g - 4}" rx="10" fill="${i % 2 ? '#e6f4ff' : '#fff3d6'}"/>`; for (let j = 0; j < c; j++) s += `<circle cx="${5 + j * g + g / 2}" cy="${2 + i * g + g / 2}" r="9" fill="${i % 2 ? '#1ea6e8' : '#ff9f43'}"/>`; }
 return `<svg viewBox="0 0 ${W} ${H}" class="pic" style="max-width:${Math.min(360, W * 1.4)}px">${s}</svg>`;
}
function groups(total, n) {
 const each = total / n, per = Math.min(5, each), cols = Math.min(5, n), gw = per * 16 + 14, gh = Math.ceil(each / per) * 16 + 14;
 const W = cols * (gw + 8), H = Math.ceil(n / cols) * (gh + 8);
 let s = '';
 for (let k = 0; k < n; k++) {
  const ox = (k % cols) * (gw + 8), oy = Math.floor(k / cols) * (gh + 8);
  s += `<rect x="${ox + 2}" y="${oy + 2}" width="${gw}" height="${gh}" rx="12" fill="none" stroke="#7b61ff" stroke-width="2.5"/>`;
  for (let i = 0; i < each; i++) s += `<circle cx="${ox + 16 + (i % per) * 16}" cy="${oy + 16 + Math.floor(i / per) * 16}" r="6" fill="#ff9f43"/>`;
 }
 return `<svg viewBox="0 0 ${W} ${H}" class="pic" style="max-width:${Math.min(380, W * 1.3)}px">${s}</svg>`;
}
function blocks(t, o) {
 let s = '';
 for (let i = 0; i < t; i++) { s += `<rect x="${6 + i * 22}" y="6" width="16" height="150" rx="3" fill="#7b61ff"/>`; for (let k = 1; k < 10; k++) s += `<path d="M${6 + i * 22} ${6 + k * 15} h16" stroke="#fff" stroke-width="1.5" opacity=".6"/>`; }
 for (let i = 0; i < o; i++) s += `<rect x="${t * 22 + 16 + (i % 3) * 18}" y="${110 - Math.floor(i / 3) * 18}" width="14" height="14" rx="2" fill="#1ea6e8"/>`;
 const W = t * 22 + 16 + (o ? 60 : 0);
 return `<svg viewBox="0 0 ${W} 162" class="pic" style="max-width:${Math.min(340, W * 1.3)}px">${s}</svg>`;
}

/* Picture shown with the question itself (young levels only, so the picture fades out as they grow). */
function visual(q) {
 if (q.story) return '';
 if (q.t === 'count') return apples(q.x);
 if (q.t === 'add' && q.level <= 4) return apples(q.a, {split: q.x, color2: '#2fb36b'});
 if (q.t === 'sub' && q.level <= 5) return apples(q.x, {cross: q.y});
 if (q.t === 'make') return tenFrame(q.x, false);
 return '';
}

/* Step-by-step help after two misses. */
function hint(q) {
 const a = q.a;
 switch (q.t) {
  case 'count': return {svg: apples(q.x, {num: 1}), lines: [`Touch each apple and count: ${Array.from({length: q.x}, (_, i) => i + 1).join(', ')}.`, a === 1 ? 'There is 1!' : `There are ${a}!`]};
  case 'make': return {svg: tenFrame(q.x, true), lines: [`${pl(q.x, 'spot is', 'spots are')} full. Count the empty spots.`, `${q.x} and ${a} make 10.`]};
  case 'miss': return {svg: numberLine(q.x, a, 1, Math.max(0, q.x - 1), q.y + 1), lines: [`The = sign means "is the same as". Start at ${q.x} and hop up to ${q.y}.`, `That's ${pl(a, 'hop', 'hops')}, so ${text(q).replace('?', a)}.`]};
  case 'skip': { const all = q.seq.concat(a); return {svg: numberLine(q.seq[0], 3, q.s, q.seq[0], a, all), lines: [`Each jump adds ${q.s}.`, `${q.seq[2]} + ${q.s} = ${a}`]}; }
  case 'place': return {svg: blocks(q.x, q.y), lines: [`${pl(q.x, 'ten is', 'tens is')} ${q.x * 10}.`, `${q.x * 10} and ${pl(q.y, 'one', 'ones')} makes ${a}.`]};
  case 'mul': { const f = [10, 5, 2].find(v => v === q.x || v === q.y) || Math.min(q.x, q.y), n = f === q.y ? q.x : q.y, sk = Array.from({length: n}, (_, i) => (i + 1) * f), turn = f !== q.y; return {svg: array(n, f), lines: [`${q.x} ${TI} ${q.y} means ${pl(q.x, 'group', 'groups')} of ${q.y}.${turn ? ` Turn it around: ${q.y} ${TI} ${q.x} is the same, so think ${pl(n, 'row', 'rows')} of ${f}.` : ''}`, `Count by ${SKN[f] || f + 's'}: ${sk.join(', ')}.`]}; }
  case 'div': return {svg: groups(q.x, q.y), lines: [`Share ${q.x} into ${q.y} equal groups.`, `Each group gets ${a}, because ${q.y} groups of ${a} is ${q.x} (${q.y} ${TI} ${a} = ${q.x}).`]};
  case 'add':
   if (q.dbl) return {svg: apples(q.a, {split: q.x, color2: '#2fb36b'}), lines: [`${q.x} and ${q.x} again.`, `Double ${q.x} is ${a}.`]};
   if (q.x >= 10 && q.y >= 10) { const xo = q.x % 10, yo = q.y % 10, c = xo + yo >= 10; return {svg: columns(q), lines: [`Ones first: ${xo} + ${yo} = ${xo + yo}.${c ? ` That's 1 ten and ${pl((xo + yo) % 10, 'one', 'ones')}. Regroup: write ${(xo + yo) % 10} and move the new ten over to the tens.` : ''}`, `Tens: ${Math.floor(q.x / 10)} + ${Math.floor(q.y / 10)}${c ? ' + 1' : ''} = ${Math.floor(a / 10)}. Answer: ${a}.`]}; }
   if (q.x >= 10 && q.y < 10 && q.x % 10 + q.y > 10) { const up = 10 - q.x % 10, ten = q.x + up; return {svg: numberLine(q.x, q.y, 1, q.x - 1, a + 1), lines: [`Hop ${up} to get to ${ten}. That makes a ten!`, `${q.y} ${MI} ${up} = ${q.y - up} more hops. You land on ${a}.`]}; }
   if (q.x < 10 && q.y < 10 && a > 10 && !q.dbl) { const big = Math.max(q.x, q.y), sm = Math.min(q.x, q.y), need = 10 - big; return {svg: numberLine(big, sm, 1, big - 1, a + 1), lines: [`Make a ten! ${big} + ${need} = 10.`, `${sm} is ${need} and ${sm - need}. 10 + ${sm - need} = ${a}.`]}; }
   if (a <= 10) return {svg: apples(a, {split: q.x, color2: '#2fb36b'}), lines: [`${q.x} red and ${q.y} green.`, `Count them all: ${a}.`]};
   { const big = Math.max(q.x, q.y), small = Math.min(q.x, q.y); return {svg: numberLine(big, small, 1, big - 1, a + 1), lines: [`Start at the bigger number, ${big}.`, `Hop ${small} more and you land on ${a}.`]}; }
  case 'sub':
   if (q.x >= 10 && q.y >= 10) { const xo = q.x % 10, yo = q.y % 10, b = xo < yo, xt = Math.floor(q.x / 10), yt = Math.floor(q.y / 10); return {svg: columns(q), lines: [b ? `Ones: ${xo} take away ${yo}? Not enough ones! Trade 1 ten for 10 ones. ${xo + 10} ${MI} ${yo} = ${xo + 10 - yo}.` : `Ones first: ${xo} ${MI} ${yo} = ${xo - yo}.`, `Tens: ${b ? xt - 1 : xt} ${MI} ${yt} = ${b ? xt - 1 - yt : xt - yt}. Answer: ${a}.`]}; }
   if (q.x > 10 && q.x < 20 && q.y < 10 && q.x % 10 > 0 && q.x % 10 < q.y) { const xo = q.x % 10; return {svg: numberLine(q.x, q.y, -1, a - 1, q.x + 1), lines: [`Back to ten! ${q.x} ${MI} ${xo} = 10.`, `${q.y} is ${xo} and ${q.y - xo}. 10 ${MI} ${q.y - xo} = ${a}.`]}; }
   if (q.x <= 10) return {svg: apples(q.x, {cross: q.y}), lines: [`Start with ${q.x}. Cross out ${q.y}.`, a === 1 ? '1 is left.' : `${a} are left.`]};
   return {svg: numberLine(q.x, q.y, -1, a - 1, q.x + 1), lines: [`Start at ${q.x}. Hop back ${q.y}.`, `You land on ${a}.`]};
 }
 return {svg: '', lines: [`The answer is ${a}.`]};
}

/* Why was this wrong answer wrong? Returns a mistake code (see MISTAKES) or 'other'. */
function why(q, v) {
 const a = q.a, x = q.x, y = q.y, d = v - a, xt = Math.floor(x / 10), xo = x % 10, yt = Math.floor(y / 10), yo = y % 10;
 if (v === a) return null;
 if (q.t === 'count') return Math.abs(d) <= 2 ? 'count' : 'other';
 if (q.t === 'make' || q.t === 'miss') { if (v === x + y) return 'equal'; if (v === y) return 'copy'; if (Math.abs(d) === 1) return 'off1'; return 'other'; }
 if (q.t === 'skip') { if (v === q.seq[2] + 1) return 'skip1'; if (Math.abs(d) === q.s) return 'skipoff'; return 'other'; }
 if (q.t === 'place') { if (v === x + y || v === x) return 'pvadd'; if (v === y * 10 + x) return 'pvswap'; return 'other'; }
 if (q.t === 'add') {
  if (x >= 10 && y >= 10) { if (xo + yo >= 10 && d === -10) return 'regadd'; if (xo + yo >= 10 && v === (xt + yt) * 100 + xo + yo) return 'regadd'; }
  if (x >= 10 && y === 10 && d === -9) return 'tens';
  if (q.dbl && v === x) return 'half';
  if (x >= 10 && y < 10 && d === -10 && xo + y >= 10) return 'regadd';
  if (v === Math.abs(x - y)) return 'op';
  if (Math.abs(d) === 1) return 'off1';
  return 'other';
 }
 if (q.t === 'sub') {
  if (x >= 10 && y >= 10 && xo < yo) { if (v === Math.abs(xt - yt) * 10 + Math.abs(xo - yo)) return 'flip'; if (d === 10) return 'regsub'; }
  if (y === 10 && d === 9) return 'tens';
  if (v === x + y) return 'op';
  if (Math.abs(d) === 1) return 'off1';
  return 'other';
 }
 if (q.t === 'mul') { if (v === x + y) return 'muladd'; if (Math.abs(d) === x || Math.abs(d) === y) return 'group'; return 'other'; }
 if (q.t === 'div') { if (v === x * y || v === x - y) return 'divop'; return 'other'; }
 return 'other';
}
/* What each mistake means, for grown-ups (g) and kids (k). */
const MISTAKES = {
 count: {n: 'Counting slips', g: 'Skips an object or counts one twice. Have them touch each object once and say one number per touch. The last number said is how many.', k: 'Touch each one and count it just once.'},
 equal: {n: 'Reading = as "the answer goes here"', g: 'Adds all the numbers they see (for 7 + ? = 10 they answer 17). This is a very common equal-sign mix-up. Read = out loud as "is the same as", and show both sides balance.', k: '= means "is the same as". Both sides must match.'},
 copy: {n: 'Copying the total as the answer', g: 'For 7 + ? = 10 they answer 10. Ask: what do I add to 7 to get to 10? Count up from 7.', k: 'What do you add to get there? Count up!'},
 half: {n: 'Counting only one half of a double', g: 'For 6 + 6 they answer 6. A double means the number twice: show it with two hands.', k: 'A double means the same number two times.'},
 off1: {n: 'Off by one', g: 'Answers are one away. Often they count the starting number as the first hop. When counting on, say the start number, then count each new jump.', k: 'Start on the first number, then count each hop.'},
 skip1: {n: 'Counting by ones instead of skip counting', g: 'Adds 1 instead of the skip amount. Point at the jumps: each jump is the same size.', k: 'Each jump is the same size. Check how much it grows.'},
 skipoff: {n: 'Skip counting slips', g: 'Jumps one step too many or too few. Practise saying the count-by list out loud.', k: 'Say the counting list out loud slowly.'},
 pvswap: {n: 'Mixing up tens and ones', g: 'Puts the tens digit and ones digit in the wrong places. Use the words "tens" and "ones" with bundles of 10 (or base-ten blocks).', k: 'Tens go first, then ones.'},
 pvadd: {n: 'Adding the digits', g: 'Adds tens and ones together (3 tens and 4 ones gives 7). Show that each ten is worth 10.', k: 'Each ten is worth 10, not 1.'},
 regadd: {n: 'Forgetting to regroup when adding', g: 'Answer is 10 too small, or writes the whole ones total (like 13) in the ones place. When the ones make 10 or more, make a new ten and move it to the tens.', k: '10 ones make a new ten. Move it to the tens!'},
 flip: {n: 'Subtracting the smaller digit from the bigger one', g: 'For 52 − 38 they do 8 − 2 instead of trading a ten, giving 26. Always "top minus bottom". If the top ones digit is too small, trade 1 ten for 10 ones.', k: 'Always top minus bottom. Not enough? Trade a ten!'},
 regsub: {n: 'Trading a ten but not taking it away', g: 'Answer is 10 too big. After trading 1 ten for 10 ones, the tens digit goes down by one.', k: 'After a trade, the tens go down by 1.'},
 tens: {n: 'Adding 1 instead of 10', g: 'Changes the ones digit instead of the tens. 10 more means the tens digit goes up by 1 and the ones stay the same.', k: '10 more: the tens go up, the ones stay.'},
 op: {n: 'Using the wrong operation', g: 'Subtracts when it says add, or adds when it says subtract. Have them read the sign out loud before solving.', k: 'Read the sign first: + or −?'},
 muladd: {n: 'Adding instead of multiplying', g: 'For 4 × 6 answers 10. Read × as "groups of": 4 groups of 6.', k: '× means "groups of".'},
 group: {n: 'One group too many or too few', g: 'Skip counts one step too far or short. Count the groups on fingers while skip counting.', k: 'Count the groups on your fingers as you skip count.'},
 divop: {n: 'Using the wrong operation in division', g: 'Multiplies or subtracts instead of sharing. Read ÷ as "shared into equal groups" and check with multiplication.', k: '÷ means share into equal groups.'},
 other: {n: 'Other slips', g: 'No single pattern. Watch them solve one out loud to see the thinking.', k: ''}
};

G.MBMath = {L, gen, text, say, solve, choices, visual, hint, story, why, MISTAKES, pl, SKN, sym: {MI, TI, DV}, pics: {apple, apples, tenFrame, numberLine, columns, array, groups, blocks}};
})(typeof window !== 'undefined' ? window : globalThis);
