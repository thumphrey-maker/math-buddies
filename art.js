/* Math Buddies: all drawing. Character is drawn in a 200 x 300 box, feet at y=296. Scenes are 480 x 300. */
(function (G) {
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const dk = (c, t = .22) => mix(c, '#000000', t), lt = (c, t = .35) => mix(c, '#ffffff', t);
const MIR = s => `<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
const PM = s => s + `<g transform="scale(-1 1)">${s}</g>`;
let UID = 0;
const rnd = seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const star = (x, y, r, f, extra = '') => { let d = ''; for (let i = 0; i < 10; i++) { const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * rr).toFixed(1) + ' ' + (y + Math.sin(a) * rr).toFixed(1); } return `<path d="${d}Z" fill="${f}" ${extra}/>`; };
const heart = (x, y, s, f, extra = '') => `<path d="M${x} ${y + s}C${x - s * 1.7} ${y - s * .1} ${x - s * .7} ${y - s * 1.4} ${x} ${y - s * .35}C${x + s * .7} ${y - s * 1.4} ${x + s * 1.7} ${y - s * .1} ${x} ${y + s}Z" fill="${f}" ${extra}/>`;
const flower = (x, y, r, c, ctr = '#ffd84a') => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + Math.cos(a * Math.PI / 180) * r).toFixed(1)}" cy="${(y + Math.sin(a * Math.PI / 180) * r).toFixed(1)}" r="${r * .8}" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .7}" fill="${ctr}"/>`;
const RAINBOW = ['#ff5a5f', '#ff9f43', '#ffd84a', '#2fb36b', '#1ea6e8', '#7b61ff'];

const SKIN = ['#ffe0c7', '#f6c9a4', '#e3aa80', '#c68658', '#93603b', '#5e3b24'];
const HAIRC = ['#2a1d16', '#4e2e18', '#7c4a22', '#9c3d1e', '#d9742a', '#e8c065', '#efe6d6', '#3b6fe0', '#ff7fb5', '#8a5cf0', '#3cc4a0'];
const HAIRN = ['Black', 'Dark brown', 'Brown', 'Auburn', 'Ginger', 'Blonde', 'Silver', 'Blue', 'Pink', 'Purple', 'Mint'];
const EYES = ['#6b3e1f', '#2b2b3a', '#3c8ee0', '#3aa66a', '#9a7b3a', '#7d8aa0'];

/* ---------- patterns and prints for clothes ---------- */
function patt(k, c2, b) {
 const [x0, y0, x1, y1] = b; let s = '';
 const r = rnd(7);
 if (k === 'stripes') for (let y = y0; y < y1; y += 14) s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="7" fill="${c2}"/>`;
 if (k === 'dots') for (let y = y0 + 6, i = 0; y < y1; y += 16, i++) for (let x = x0 + (i % 2 ? 14 : 6); x < x1; x += 16) s += `<circle cx="${x}" cy="${y}" r="3.6" fill="${c2}"/>`;
 if (k === 'stars') for (let y = y0 + 10, i = 0; y < y1; y += 22, i++) for (let x = x0 + (i % 2 ? 18 : 6); x < x1; x += 24) s += star(x, y, 5.5, c2);
 if (k === 'hearts') for (let y = y0 + 10, i = 0; y < y1; y += 20, i++) for (let x = x0 + (i % 2 ? 16 : 6); x < x1; x += 22) s += heart(x, y, 4.5, c2);
 if (k === 'plaid') { for (let y = y0 + 4; y < y1; y += 18) s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="7" fill="${c2}" opacity=".45"/><rect x="${x0}" y="${y + 10}" width="${x1 - x0}" height="1.5" fill="#fff" opacity=".5"/>`; for (let x = x0 + 4; x < x1; x += 18) s += `<rect x="${x}" y="${y0}" width="7" height="${y1 - y0}" fill="${c2}" opacity=".45"/>`; }
 if (k === 'zigzag') for (let y = y0 + 10; y < y1; y += 16) { let d = `M${x0} ${y}`; for (let x = x0, i = 0; x < x1 + 8; x += 8, i++) d += ` L${x} ${y + (i % 2 ? -5 : 0)}`; s += `<path d="${d}" stroke="${c2}" stroke-width="3" fill="none"/>`; }
 if (k === 'rainbow') { const h = (y1 - y0) / 6; RAINBOW.forEach((c, i) => s += `<rect x="${x0}" y="${y0 + i * h}" width="${x1 - x0}" height="${h + .5}" fill="${c}"/>`); }
 if (k === 'flowers') for (let y = y0 + 10, i = 0; y < y1; y += 22, i++) for (let x = x0 + (i % 2 ? 18 : 6); x < x1; x += 24) s += flower(x, y, 3.2, c2);
 if (k === 'camo') for (let i = 0; i < 26; i++) s += `<ellipse cx="${(x0 + r() * (x1 - x0)).toFixed(0)}" cy="${(y0 + r() * (y1 - y0)).toFixed(0)}" rx="${8 + r() * 8}" ry="${5 + r() * 5}" fill="${['#4b5a32', '#8a9a5a', '#5e4a2e'][i % 3]}"/>`;
 if (k === 'galaxy') { for (let i = 0; i < 6; i++) s += `<ellipse cx="${(x0 + r() * (x1 - x0)).toFixed(0)}" cy="${(y0 + r() * (y1 - y0)).toFixed(0)}" rx="${14 + r() * 10}" ry="${8 + r() * 6}" fill="#6b3fc0" opacity=".55"/>`; for (let i = 0; i < 40; i++) s += `<circle cx="${(x0 + r() * (x1 - x0)).toFixed(1)}" cy="${(y0 + r() * (y1 - y0)).toFixed(1)}" r="${(.6 + r() * 1.3).toFixed(1)}" fill="#fff"/>`; s += star(x0 + (x1 - x0) * .7, y0 + 20, 4, '#ffd84a'); }
 if (k === 'sparkle') for (let i = 0; i < 18; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); s += `<path d="M${x.toFixed(0)} ${(y - 4).toFixed(0)} L${(x + 1.2).toFixed(1)} ${(y - 1.2).toFixed(1)} L${x + 4} ${y.toFixed(0)} L${(x + 1.2).toFixed(1)} ${(y + 1.2).toFixed(1)} L${x.toFixed(0)} ${(y + 4).toFixed(0)} L${(x - 1.2).toFixed(1)} ${(y + 1.2).toFixed(1)} L${x - 4} ${y.toFixed(0)} L${(x - 1.2).toFixed(1)} ${(y - 1.2).toFixed(1)}Z" fill="#fff" opacity=".9"/>`; }
 return s;
}
function print(k, c2, cx = 100, cy = 196) {
 switch (k) {
  case 'star': return star(cx, cy, 15, c2);
  case 'heart': return heart(cx, cy, 12, c2);
  case 'bolt': return `<path d="M${cx + 4} ${cy - 20} L${cx - 12} ${cy + 2} L${cx - 1} ${cy + 2} L${cx - 6} ${cy + 20} L${cx + 13} ${cy - 6} L${cx + 2} ${cy - 6} L${cx + 8} ${cy - 20}Z" fill="${c2}"/>`;
  case 'rocket': return `<path d="M${cx} ${cy - 22} Q${cx + 11} ${cy - 10} ${cx + 8} ${cy + 10} L${cx - 8} ${cy + 10} Q${cx - 11} ${cy - 10} ${cx} ${cy - 22}Z" fill="#fff"/><circle cx="${cx}" cy="${cy - 6}" r="4.5" fill="#1ea6e8"/><path d="M${cx - 8} ${cy + 2} L${cx - 15} ${cy + 12} L${cx - 8} ${cy + 10}Z M${cx + 8} ${cy + 2} L${cx + 15} ${cy + 12} L${cx + 8} ${cy + 10}Z" fill="#ff5a5f"/><path d="M${cx - 5} ${cy + 11} Q${cx} ${cy + 24} ${cx + 5} ${cy + 11}Z" fill="#ffc83d"/>`;
  case 'dino': return `<path d="M${cx - 22} ${cy + 6} Q${cx - 10} ${cy - 8} ${cx + 4} ${cy - 4} L${cx + 8} ${cy - 16} Q${cx + 20} ${cy - 20} ${cx + 20} ${cy - 10} L${cx + 12} ${cy - 6} L${cx + 12} ${cy + 8} L${cx + 6} ${cy + 8} L${cx + 6} ${cy + 14} L${cx + 1} ${cy + 14} L${cx + 1} ${cy + 8} L${cx - 8} ${cy + 8} L${cx - 8} ${cy + 14} L${cx - 13} ${cy + 14} L${cx - 13} ${cy + 8}Z" fill="${c2}"/><circle cx="${cx + 14}" cy="${cy - 13}" r="1.6" fill="#1b2440"/><path d="M${cx - 12} ${cy - 3} l3 -6 l3 5 l3 -6 l3 5" stroke="#ffd84a" stroke-width="2" fill="none"/>`;
  case 'rainbow': return [16, 12, 8].map((r, i) => `<path d="M${cx - r} ${cy + 8} A${r} ${r} 0 0 1 ${cx + r} ${cy + 8}" stroke="${['#ff5a5f', '#ffd84a', '#1ea6e8'][i]}" stroke-width="4" fill="none"/>`).join('') + `<ellipse cx="${cx - 15}" cy="${cy + 9}" rx="6" ry="3.5" fill="#fff"/><ellipse cx="${cx + 15}" cy="${cy + 9}" rx="6" ry="3.5" fill="#fff"/>`;
  case 'smile': return `<circle cx="${cx}" cy="${cy}" r="14" fill="#ffd84a"/><circle cx="${cx - 5}" cy="${cy - 3}" r="2" fill="#1b2440"/><circle cx="${cx + 5}" cy="${cy - 3}" r="2" fill="#1b2440"/><path d="M${cx - 7} ${cy + 4} Q${cx} ${cy + 10} ${cx + 7} ${cy + 4}" stroke="#1b2440" stroke-width="2" fill="none"/>`;
  case 'butterfly': return `<ellipse cx="${cx - 9}" cy="${cy - 6}" rx="9" ry="8" fill="${c2}"/><ellipse cx="${cx + 9}" cy="${cy - 6}" rx="9" ry="8" fill="${c2}"/><ellipse cx="${cx - 7}" cy="${cy + 7}" rx="6" ry="6" fill="${lt(c2, .3)}"/><ellipse cx="${cx + 7}" cy="${cy + 7}" rx="6" ry="6" fill="${lt(c2, .3)}"/><rect x="${cx - 1.5}" y="${cy - 12}" width="3" height="24" rx="1.5" fill="#1b2440"/>`;
  case 'num': return `<text x="${cx}" y="${cy + 12}" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="34" fill="${c2}">8</text>`;
  case 'sun': return `<circle cx="${cx}" cy="${cy}" r="9" fill="${c2}"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M${(cx + Math.cos(a * Math.PI / 180) * 12).toFixed(1)} ${(cy + Math.sin(a * Math.PI / 180) * 12).toFixed(1)} L${(cx + Math.cos(a * Math.PI / 180) * 17).toFixed(1)} ${(cy + Math.sin(a * Math.PI / 180) * 17).toFixed(1)}" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>`).join('');
 }
 return '';
}

/* ---------- hair: 21 styles, b = behind head, f = in front ---------- */
const CPART = 'M42 116 Q36 40 100 38 Q164 40 158 116 Q156 78 128 64 Q112 58 102 66 L100 60 L98 66 Q88 58 72 64 Q44 78 42 116Z';
const SMOOTH = 'M42 114 Q36 40 100 38 Q164 40 158 114 Q154 80 130 68 Q100 58 70 68 Q46 80 42 114Z';
const CURT = c => `<path d="M43 108 Q38 150 46 182 L58 180 Q50 146 54 104Z" fill="${c}"/>` + MIR(`<path d="M43 108 Q38 150 46 182 L58 180 Q50 146 54 104Z" fill="${c}"/>`);
const SHINE = c => `<path d="M66 58 Q100 44 134 58" stroke="${lt(c, .3)}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>`;
const circ = (pts, c) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const HAIR = [
 {n: 'Short', f: c => `<path d="M42 112 Q34 42 100 38 Q166 42 158 112 Q154 86 144 80 Q138 92 126 84 Q116 94 104 84 Q92 94 82 84 Q72 92 62 82 Q48 88 42 112Z" fill="${c}"/>` + SHINE(c)},
 {n: 'Spiky', f: c => `<path d="M42 112 Q36 70 48 56 L38 34 L62 46 L64 20 L84 40 L100 12 L116 40 L136 20 L138 46 L162 34 L152 56 Q164 70 158 112 Q152 84 136 80 L128 90 L118 78 L106 90 L96 78 L84 90 L74 78 Q50 82 42 112Z" fill="${c}"/>`},
 {n: 'Buzz', f: c => `<path d="M46 104 Q44 48 100 46 Q156 48 154 104 Q150 76 132 70 Q100 62 68 70 Q50 76 46 104Z" fill="${c}" opacity=".9"/>`},
 {n: 'Wavy short', f: c => `<path d="M42 112 Q34 42 100 38 Q166 42 158 112 Q150 82 136 84 Q130 70 116 78 Q104 66 92 78 Q78 68 66 82 Q50 80 42 112Z" fill="${c}"/>` + SHINE(c)},
 {n: 'Curly top', f: c => `<path d="${SMOOTH}" fill="${c}"/>` + circ([[50, 92, 14], [54, 70, 16], [70, 52, 17], [92, 42, 17], [114, 42, 17], [134, 52, 17], [148, 70, 16], [152, 92, 14], [72, 74, 12], [94, 68, 12], [114, 68, 12], [132, 76, 12]], c) + circ([[70, 50, 5], [112, 40, 5], [140, 62, 4]], lt(c, .2))},
 {n: 'Afro', b: c => circ([[100, 84, 66]], c) + Array.from({length: 16}, (_, i) => { const a = i / 16 * Math.PI * 2; return `<circle cx="${(100 + Math.cos(a) * 64).toFixed(1)}" cy="${(84 + Math.sin(a) * 60).toFixed(1)}" r="16" fill="${c}"/>`; }).join(''), f: c => circ([[56, 80, 15], [76, 68, 15], [100, 64, 15], [124, 68, 15], [144, 80, 15]], c)},
 {n: 'Side swoop', f: c => `<path d="M40 116 Q30 40 104 36 Q170 40 160 110 Q156 80 138 70 Q110 96 60 92 Q48 96 40 116Z" fill="${c}"/>` + SHINE(c)},
 {n: 'Mohawk', f: c => `<path d="M46 104 Q44 50 100 48 Q156 50 154 104 Q150 76 132 70 Q100 62 68 70 Q50 76 46 104Z" fill="${c}" opacity=".45"/><path d="M84 72 Q80 34 90 10 Q96 26 100 4 Q106 24 112 8 Q122 36 116 72Z" fill="${c}"/>`},
 {n: 'Bowl cut', f: c => `<path d="M38 116 Q34 36 100 34 Q166 36 162 116 L160 92 Q100 100 40 92Z" fill="${c}"/>` + SHINE(c)},
 {n: 'Long', b: c => `<path d="M40 106 Q36 38 100 36 Q164 38 160 106 L166 214 Q132 224 100 220 Q68 224 34 214Z" fill="${c}"/>`, f: c => `<path d="${CPART}" fill="${c}"/>` + CURT(c) + SHINE(c)},
 {n: 'Ponytail', b: c => `<path d="M128 56 Q190 44 184 122 Q180 172 156 200 Q168 140 144 84Z" fill="${c}"/><circle cx="142" cy="58" r="8" fill="#ff5a8a"/>`, f: c => `<path d="${SMOOTH}" fill="${c}"/>` + SHINE(c)},
 {n: 'Pigtails', b: c => PM(`<path d="M-48 92 Q-92 96 -88 160 Q-86 182 -70 194 Q-76 150 -50 118Z" fill="${c}"/><circle cx="-50" cy="100" r="7" fill="#ff5a8a"/>`).replace(/<g transform="scale\(-1 1\)">/, '<g transform="translate(200 0) scale(-1 1) translate(100 0)">').replace(/^/, '<g transform="translate(100 0)">') + '</g>', f: c => `<path d="${CPART}" fill="${c}"/>` + SHINE(c)},
 {n: 'Space buns', b: c => circ([[56, 48, 24], [144, 48, 24]], c) + `<path d="M44 44 Q56 34 68 46 M132 44 Q144 34 156 46" stroke="${dk(c, .25)}" stroke-width="3" fill="none"/>`, f: c => `<path d="${CPART}" fill="${c}"/>`},
 {n: 'Braids', b: c => [46, 154].map(x => Array.from({length: 6}, (_, i) => `<ellipse cx="${x}" cy="${118 + i * 15}" rx="11" ry="9" fill="${i % 2 ? dk(c, .12) : c}"/>`).join('') + `<circle cx="${x}" cy="${206}" r="5" fill="#ff5a8a"/><path d="M${x - 5} 210 L${x} 222 L${x + 5} 210Z" fill="${c}"/>`).join(''), f: c => `<path d="${CPART}" fill="${c}"/>` + SHINE(c)},
 {n: 'Bob', b: c => `<path d="M36 110 Q32 36 100 34 Q168 36 164 110 L166 150 Q150 160 132 150 L68 150 Q50 160 34 150Z" fill="${c}"/>`, f: c => `<path d="M42 110 Q38 40 100 38 Q162 40 158 110 L156 86 Q100 94 44 86Z" fill="${c}"/>` + SHINE(c)},
 {n: 'Wavy long', b: c => `<path d="M40 106 Q34 38 100 36 Q166 38 160 106 Q172 130 160 150 Q174 172 160 192 Q170 210 150 222 Q100 228 50 222 Q30 210 40 192 Q26 172 40 150 Q28 130 40 106Z" fill="${c}"/>`, f: c => `<path d="M40 116 Q30 40 104 36 Q170 40 160 110 Q156 80 138 70 Q110 96 60 92 Q48 96 40 116Z" fill="${c}"/>` + CURT(c)},
 {n: 'Curly long', b: c => circ([[100, 60, 58]], c) + [40, 160].map(x => circ([[x, 100, 18], [x + (x < 100 ? -4 : 4), 124, 18], [x, 148, 18], [x + (x < 100 ? -4 : 4), 172, 17], [x, 194, 15]], c)).join(''), f: c => `<path d="${SMOOTH}" fill="${c}"/>` + circ([[58, 76, 13], [78, 66, 13], [100, 62, 13], [122, 66, 13], [142, 76, 13]], c)},
 {n: 'Top bun', b: c => circ([[100, 30, 24]], c) + `<path d="M84 26 Q100 14 116 28" stroke="${dk(c, .25)}" stroke-width="3" fill="none"/>`, f: c => `<path d="${SMOOTH}" fill="${c}"/><rect x="84" y="48" width="32" height="8" rx="4" fill="#ff5a8a"/>`},
 {n: 'Side ponytail', b: c => `<path d="M60 64 Q12 70 18 140 Q20 174 40 192 Q34 140 62 100Z" fill="${c}"/><circle cx="58" cy="70" r="8" fill="#7b61ff"/>`, f: c => `<path d="M40 116 Q30 40 104 36 Q170 40 160 110 Q156 80 138 70 Q110 96 60 92 Q48 96 40 116Z" fill="${c}"/>` + SHINE(c)},
 {n: 'Pixie', f: c => `<path d="M42 108 Q36 40 100 36 Q166 40 158 108 Q156 74 140 70 Q132 84 118 74 Q100 96 70 82 Q60 92 42 108Z" fill="${c}"/><path d="M44 102 Q38 124 50 130 Q48 116 54 106Z" fill="${c}"/>` + SHINE(c)},
 {n: 'Half up', b: c => `<path d="M40 106 Q36 38 100 36 Q164 38 160 106 L166 206 Q132 216 100 212 Q68 216 34 206Z" fill="${c}"/>` + circ([[100, 34, 15]], c), f: c => `<path d="${SMOOTH}" fill="${c}"/>` + CURT(c) + SHINE(c)}
];
// Pigtails mirror trick above is fiddly; rebuild it plainly.
HAIR[11].b = c => { const one = x => `<path d="M${x} 92 Q${x + (x < 100 ? -44 : 44)} 96 ${x + (x < 100 ? -40 : 40)} 160 Q${x + (x < 100 ? -38 : 38)} 182 ${x + (x < 100 ? -22 : 22)} 194 Q${x + (x < 100 ? -28 : 28)} 150 ${x + (x < 100 ? -2 : 2)} 118Z" fill="${c}"/><circle cx="${x + (x < 100 ? -2 : 2)}" cy="100" r="7" fill="#ff5a8a"/>`; return one(52) + one(148); };

/* ---------- catalog ---------- */
const I = [];
const add = (slot, list) => list.forEach(o => I.push(Object.assign({s: slot}, o)));
add('top', [
 {id: 't-blue', n: 'Blue tee', p: 0, cut: 'tee', c: '#2f8fe8'},
 {id: 't-red', n: 'Red tee', p: 0, cut: 'tee', c: '#e8413c'},
 {id: 't-pink', n: 'Pink tee', p: 0, cut: 'tee', c: '#ff7fb5'},
 {id: 't-star', n: 'Star tee', p: 12, cut: 'tee', c: '#ffc83d', pr: 'star', c2: '#ff5a5f'},
 {id: 't-stripe', n: 'Stripy tee', p: 12, cut: 'tee', c: '#ffffff', pt: 'stripes', c2: '#2f8fe8'},
 {id: 't-bolt', n: 'Lightning tee', p: 15, cut: 'tee', c: '#7b61ff', pr: 'bolt', c2: '#ffd84a'},
 {id: 't-heart', n: 'Heart tee', p: 15, cut: 'tee', c: '#ffffff', pr: 'heart', c2: '#ff5a8a'},
 {id: 't-dots', n: 'Polka dot tee', p: 15, cut: 'tee', c: '#ff9f43', pt: 'dots', c2: '#ffffff'},
 {id: 't-dino', n: 'Dino tee', p: 20, cut: 'tee', c: '#3fae6a', pr: 'dino', c2: '#1d5e3a'},
 {id: 't-rainbow', n: 'Rainbow tee', p: 25, cut: 'tee', c: '#ffffff', pt: 'rainbow'},
 {id: 'tk-sun', n: 'Sunny tank top', p: 12, cut: 'tank', c: '#ffd84a', pr: 'smile'},
 {id: 'ls-rocket', n: 'Rocket shirt', p: 25, cut: 'long', c: '#1b2a5e', pr: 'rocket'},
 {id: 'ls-flower', n: 'Flower top', p: 20, cut: 'long', c: '#ffd6e8', pt: 'flowers', c2: '#ff7fb5'},
 {id: 'ls-galaxy', n: 'Galaxy shirt', p: 40, cut: 'long', c: '#24164f', pt: 'galaxy'},
 {id: 'h-gray', n: 'Cozy hoodie', p: 25, cut: 'hoodie', c: '#9aa5b8'},
 {id: 'h-purple', n: 'Rainbow hoodie', p: 35, cut: 'hoodie', c: '#b598ff', pr: 'rainbow'},
 {id: 'jersey', n: 'Team jersey', p: 25, cut: 'jersey', c: '#e8413c', c2: '#ffffff', pr: 'num'},
 {id: 'polo', n: 'Polo shirt', p: 18, cut: 'polo', c: '#2fb36b', c2: '#ffffff'},
 {id: 'plaid', n: 'Plaid shirt', p: 25, cut: 'button', c: '#c0392b', pt: 'plaid', c2: '#1b2440'},
 {id: 'sweater', n: 'Zigzag sweater', p: 30, cut: 'sweater', c: '#2fbfb0', pt: 'zigzag', c2: '#ffffff'},
 {id: 'jacket', n: 'Denim jacket', p: 40, cut: 'jacket', c: '#4a78b8', c2: '#ffffff'},
 {id: 'gold-jersey', n: 'Gold star jersey', p: 0, earn: 'st6', cut: 'jersey', c: '#ffc83d', c2: '#1b2440', pr: 'star'},
 {id: 'u-champ', n: 'Champion suit', p: 0, earn: 'uber', cut: 'champ', c: '#221a5c', pt: 'galaxy'}
]);
add('dress', [
 {id: 'd-sun', n: 'Sunny dress', p: 0, cut: 'aline', c: '#ffd84a', sash: '#ff7a59', sl: 'none'},
 {id: 'd-dots', n: 'Polka dot dress', p: 15, cut: 'aline', c: '#ff7fb5', pt: 'dots', c2: '#ffffff', sl: 'puff'},
 {id: 'd-flower', n: 'Flower dress', p: 20, cut: 'aline', c: '#bfe6ff', pt: 'flowers', c2: '#ff7fb5', sl: 'puff'},
 {id: 'd-mint', n: 'Mint party dress', p: 20, cut: 'aline', c: '#7fe0c0', sash: '#ffffff', sl: 'puff'},
 {id: 'd-lemon', n: 'Lemon dot dress', p: 20, cut: 'aline', c: '#fff3a8', pt: 'dots', c2: '#ffc83d', sl: 'short'},
 {id: 'd-heart', n: 'Heart dress', p: 25, cut: 'aline', c: '#ff5a5f', pt: 'hearts', c2: '#ffffff', sl: 'short'},
 {id: 'd-sailor', n: 'Sailor dress', p: 25, cut: 'sailor', c: '#ffffff', c2: '#2b4aa8', sl: 'short'},
 {id: 'd-pina', n: 'Denim pinafore', p: 25, cut: 'pina', c: '#4a78b8', c2: '#ffffff', sl: 'short'},
 {id: 'd-tutu', n: 'Ballet tutu dress', p: 30, cut: 'tutu', c: '#ffb3d1', sl: 'none'},
 {id: 'd-ruffle', n: 'Ruffle dress', p: 30, cut: 'ruffle', c: '#2fbfb0', sl: 'puff'},
 {id: 'd-butterfly', n: 'Butterfly dress', p: 35, cut: 'aline', c: '#ffe08a', pr: 'butterfly', c2: '#7b61ff', sl: 'short'},
 {id: 'd-hero', n: 'Hero dress', p: 35, cut: 'aline', c: '#7b61ff', pr: 'bolt', c2: '#ffd84a', sl: 'short'},
 {id: 'd-rainbow', n: 'Rainbow dress', p: 40, cut: 'aline', c: '#ffffff', pt: 'rainbow', sl: 'short'},
 {id: 'd-starry', n: 'Starry night gown', p: 45, cut: 'gown', c: '#1b2a5e', pt: 'stars', c2: '#ffd84a', sl: 'puff'},
 {id: 'd-princess', n: 'Princess gown', p: 60, cut: 'gown', c: '#c9a7ff', pt: 'sparkle', sl: 'puff'},
 {id: 'd-galaxy', n: 'Galaxy gown', p: 70, cut: 'gown', c: '#24164f', pt: 'galaxy', sl: 'puff'},
 {id: 'u-champ', n: 'Champion gown', p: 0, earn: 'uber', cut: 'gown', c: '#221a5c', pt: 'galaxy', sl: 'puff', trim: '#ffc83d'}
]);
add('bottom', [
 {id: 'b-jeans', n: 'Blue jeans', p: 0, cut: 'long', c: '#3e64a8'},
 {id: 'b-khaki', n: 'Khaki pants', p: 0, cut: 'long', c: '#c9a46a'},
 {id: 'b-shorts', n: 'Red shorts', p: 0, cut: 'shorts', c: '#e8413c'},
 {id: 'b-jshorts', n: 'Jean shorts', p: 10, cut: 'shorts', c: '#5b86c8'},
 {id: 'b-sport', n: 'Sporty shorts', p: 12, cut: 'shorts', c: '#1b2440', side: '#ffffff'},
 {id: 'b-jog', n: 'Comfy joggers', p: 15, cut: 'jog', c: '#6b7488'},
 {id: 'b-cargo', n: 'Cargo pants', p: 20, cut: 'long', c: '#6f7f4a', pockets: 1},
 {id: 'b-camo', n: 'Camo pants', p: 25, cut: 'long', c: '#6f7f4a', pt: 'camo'},
 {id: 'b-plaid', n: 'Plaid pants', p: 25, cut: 'long', c: '#2b4aa8', pt: 'plaid', c2: '#e8413c'},
 {id: 'b-pj', n: 'Cloud pajamas', p: 20, cut: 'long', c: '#9fd0ff', pt: 'dots', c2: '#ffffff'},
 {id: 'b-purple', n: 'Purple leggings', p: 10, cut: 'leg', c: '#8a5cf0'},
 {id: 'b-starleg', n: 'Star leggings', p: 20, cut: 'leg', c: '#1b2a5e', pt: 'stars', c2: '#ffd84a'},
 {id: 'b-rainleg', n: 'Rainbow leggings', p: 30, cut: 'leg', c: '#ffffff', pt: 'rainbow'},
 {id: 'b-skirt', n: 'Pink skirt', p: 10, cut: 'skirt', c: '#ff7fb5'},
 {id: 'b-dskirt', n: 'Denim skirt', p: 15, cut: 'skirt', c: '#4a78b8'},
 {id: 'b-pleat', n: 'Plaid skirt', p: 20, cut: 'skirt', c: '#c0392b', pt: 'plaid', c2: '#1b2440'},
 {id: 'b-tutu', n: 'Tutu skirt', p: 25, cut: 'tutu', c: '#ffd6e8'},
 {id: 'b-overalls', n: 'Overalls', p: 30, cut: 'long', c: '#3e64a8', bib: 1},
 {id: 'u-champ', n: 'Champion pants', p: 0, earn: 'uber', cut: 'long', c: '#221a5c', pt: 'galaxy', side: '#ffc83d'}
]);
add('shoes', [
 {id: 's-white', n: 'White sneakers', p: 0, k: 'sneak', c: '#f4f6fb'},
 {id: 's-red', n: 'Red sneakers', p: 10, k: 'sneak', c: '#e8413c'},
 {id: 's-light', n: 'Light-up sneakers', p: 35, k: 'light', c: '#7b61ff'},
 {id: 's-high', n: 'High tops', p: 15, k: 'high', c: '#1b2440'},
 {id: 's-boots', n: 'Hiking boots', p: 15, k: 'boot', c: '#8a5a2b'},
 {id: 's-rain', n: 'Rain boots', p: 15, k: 'rain', c: '#ffd84a'},
 {id: 's-sandal', n: 'Sandals', p: 10, k: 'sandal', c: '#c98a3a'},
 {id: 's-flats', n: 'Ballet flats', p: 12, k: 'flat', c: '#ff7fb5'},
 {id: 's-cowboy', n: 'Cowboy boots', p: 25, k: 'cowboy', c: '#a8692f'},
 {id: 's-bunny', n: 'Bunny slippers', p: 25, k: 'bunny', c: '#ffffff'},
 {id: 's-skates', n: 'Roller skates', p: 40, k: 'skate', c: '#2fbfb0'},
 {id: 's-flipper', n: 'Silly flippers', p: 30, k: 'flip', c: '#1ea6e8'},
 {id: 's-rocket', n: 'Rocket boots', p: 0, earn: 's20', k: 'rocket', c: '#e8413c'},
 {id: 'u-champ', n: 'Champion boots', p: 0, earn: 'uber', k: 'champ', c: '#ffc83d'}
]);
add('head', [
 {id: 'cap', n: 'Ball cap', p: 15, cover: 84, c: '#e8413c'},
 {id: 'beanie', n: 'Cozy beanie', p: 15, cover: 88, c: '#2fb36b'},
 {id: 'crown', n: 'Gold crown', p: 60},
 {id: 'tiara', n: 'Sparkly tiara', p: 45},
 {id: 'wizard', n: 'Wizard hat', p: 40, cover: 70, c: '#6b4ff0'},
 {id: 'cowboy', n: 'Cowboy hat', p: 30, cover: 68, c: '#a86d35'},
 {id: 'pirate', n: 'Pirate hat', p: 35, cover: 70},
 {id: 'party', n: 'Party hat', p: 15, c: '#1ea6e8'},
 {id: 'chef', n: 'Chef hat', p: 25, cover: 74},
 {id: 'flowers', n: 'Flower crown', p: 25},
 {id: 'bow', n: 'Big bow', p: 12, c: '#ff5a8a'},
 {id: 'catears', n: 'Cat ears', p: 18, c: '#3a3a4a'},
 {id: 'bunears', n: 'Bunny ears', p: 18},
 {id: 'phones', n: 'Headphones', p: 30, c: '#ff5a5f'},
 {id: 'prop', n: 'Propeller cap', p: 35, cover: 84},
 {id: 'viking', n: 'Viking helmet', p: 45, cover: 84},
 {id: 'grad', n: 'Math grad cap', p: 0, earn: 'u3', cover: 80},
 {id: 'u-crown', n: 'Champion crown', p: 0, earn: 'uber'}
]);
add('face', [
 {id: 'g-round', n: 'Round glasses', p: 12},
 {id: 'g-shades', n: 'Cool shades', p: 15},
 {id: 'g-star', n: 'Star glasses', p: 22},
 {id: 'g-heart', n: 'Heart glasses', p: 22},
 {id: 'g-nerd', n: 'Big black frames', p: 15},
 {id: 'g-goggle', n: 'Swim goggles', p: 18},
 {id: 'g-3d', n: '3D glasses', p: 20},
 {id: 'g-patch', n: 'Pirate patch', p: 15},
 {id: 'g-rainbow', n: 'Rainbow shades', p: 0, earn: 'r100'}
]);
add('neck', [
 {id: 'scarf', n: 'Stripy scarf', p: 15, c: '#e8413c', c2: '#ffffff'},
 {id: 'bowtie', n: 'Bow tie', p: 10, c: '#7b61ff'},
 {id: 'pearls', n: 'Pearl necklace', p: 25},
 {id: 'medal', n: 'Gold medal', p: 30},
 {id: 'bandana', n: 'Bandana', p: 12, c: '#e8413c', c2: '#ffffff'},
 {id: 'lei', n: 'Flower lei', p: 20},
 {id: 'scarf-gold', n: 'Lightning scarf', p: 0, earn: 's10', c: '#ffd84a', c2: '#7b61ff'}
]);
add('back', [
 {id: 'cape-red', n: 'Hero cape', p: 30, c: '#e8413c'},
 {id: 'cape-royal', n: 'Royal cape', p: 50, c: '#7b3fc0'},
 {id: 'w-fairy', n: 'Fairy wings', p: 45, c: '#bfe9ff'},
 {id: 'w-butter', n: 'Butterfly wings', p: 50, c: '#ff9f43'},
 {id: 'w-angel', n: 'Angel wings', p: 55},
 {id: 'w-dragon', n: 'Dragon wings', p: 60, c: '#3fae6a'},
 {id: 'backpack', n: 'Backpack', p: 20, c: '#ff9f43'},
 {id: 'jetpack', n: 'Jetpack', p: 80},
 {id: 'w-star', n: 'Starlight wings', p: 0, earn: 'rep5', c: '#fff3a8'},
 {id: 'cape-comet', n: 'Comet cape', p: 0, earn: 'r250', c: '#1b2a6e'},
 {id: 'u-cape', n: 'Aurora cape', p: 0, earn: 'uber', c: '#1b1550'}
]);
add('hand', [
 {id: 'balloon', n: 'Balloon', p: 10, c: '#ff5a5f'},
 {id: 'wand', n: 'Magic wand', p: 30},
 {id: 'icecream', n: 'Ice cream', p: 15},
 {id: 'teddy', n: 'Teddy bear', p: 25},
 {id: 'lolly', n: 'Lollipop', p: 12},
 {id: 'flag', n: 'Flag', p: 15, c: '#2fb36b'},
 {id: 'trophy', n: 'Trophy', p: 50},
 {id: 'bouquet', n: 'Flowers', p: 20},
 {id: 'pencil', n: 'Golden pencil', p: 0, earn: 'r25'},
 {id: 'abacus', n: 'Magic abacus', p: 0, earn: 'st3'}
]);
add('pet', [
 {id: 'cat', n: 'Kitty', p: 40, say: 'Meow!'}, {id: 'dog', n: 'Puppy', p: 40, say: 'Woof woof!'}, {id: 'bunny', n: 'Bunny', p: 40, say: 'Hop hop!'},
 {id: 'hamster', n: 'Hamster', p: 35, say: 'Squeak!'}, {id: 'duck', n: 'Duckling', p: 35, say: 'Quack!'}, {id: 'frog', n: 'Frog', p: 35, say: 'Ribbit!'},
 {id: 'pig', n: 'Piglet', p: 45, say: 'Oink oink!'}, {id: 'turtle', n: 'Turtle', p: 45, say: 'Slow and steady!'}, {id: 'bear', n: 'Bear cub', p: 55, say: 'Bear hug!'},
 {id: 'fox', n: 'Fox', p: 55, say: 'Yip yip!'}, {id: 'penguin', n: 'Penguin', p: 60, say: 'Squawk!'}, {id: 'owl', n: 'Owl', p: 60, say: 'Hoo hoo!'},
 {id: 'koala', n: 'Koala', p: 65, say: 'Sleepy...'}, {id: 'monkey', n: 'Monkey', p: 65, say: 'Ooh ooh ahh!'}, {id: 'panda', n: 'Panda', p: 80, say: 'Bamboo time!'},
 {id: 'lion', n: 'Lion cub', p: 90, say: 'Roar!'}, {id: 'dino', n: 'Dinosaur', p: 100, say: 'ROAR!'}, {id: 'unicorn', n: 'Unicorn', p: 120, say: 'Sparkle!'},
 {id: 'dragon', n: 'Baby dragon', p: 150, say: 'Rawr!'},
 {id: 'robot', n: 'Robo pup', p: 0, earn: 'r500', say: 'Beep boop! 2 + 2 = 4!'},
 {id: 'phoenix', n: 'Rainbow phoenix', p: 0, earn: 'uber', say: 'You are a CHAMPION!'}
]);
add('bg', [
 {id: 'meadow', n: 'Sunny meadow', p: 0}, {id: 'beach', n: 'Beach', p: 30}, {id: 'autumn', n: 'Autumn park', p: 30}, {id: 'snow', n: 'Snowy hills', p: 40},
 {id: 'jungle', n: 'Jungle', p: 45}, {id: 'candy', n: 'Candy land', p: 50}, {id: 'sea', n: 'Under the sea', p: 60}, {id: 'space', n: 'Outer space', p: 80},
 {id: 'numland', n: 'Number Land', p: 0, earn: 'u8'}
]);
add('house', [
 {id: 'tent', n: 'Tent', p: 20}, {id: 'igloo', n: 'Igloo', p: 40}, {id: 'cabin', n: 'Log cabin', p: 60},
 {id: 'home', n: 'Cozy house', p: 90}, {id: 'treehouse', n: 'Treehouse', p: 120}, {id: 'castle', n: 'Castle', p: 200}
]);
add('deco', [
 {id: 'flowers', n: 'Flower garden', p: 10}, {id: 'fence', n: 'Picket fence', p: 12}, {id: 'bushes', n: 'Bushes', p: 12},
 {id: 'tree', n: 'Apple tree', p: 20}, {id: 'mailbox', n: 'Mailbox', p: 15}, {id: 'lamp', n: 'Lamp post', p: 20},
 {id: 'snowman', n: 'Snowman', p: 20}, {id: 'birds', n: 'Birds', p: 15}, {id: 'kite', n: 'Kite', p: 20},
 {id: 'pool', n: 'Splash pool', p: 30}, {id: 'balloon', n: 'Hot air balloon', p: 40}, {id: 'rainbow', n: 'Rainbow', p: 45}
]);
// ids can repeat across slots (flowers head vs deco), so the key is slot:id
const IT = {};
I.forEach(i => { i.key = i.s + ':' + i.id; IT[i.key] = i; });
const get = (s, id) => id ? IT[s + ':' + id] : null;

/* ---------- character pieces ---------- */
const TORSO = 'M68 168 Q68 158 82 157 L90 157 Q100 167 110 157 L118 157 Q132 158 132 168 L136 228 Q100 234 64 228Z';
const TANK = 'M76 166 Q76 159 84 158 L90 158 Q100 170 110 158 L116 158 Q124 159 124 166 L134 228 Q100 234 66 228Z';
const BODICE = 'M68 168 Q68 158 82 157 L90 157 Q100 167 110 157 L118 157 Q132 158 132 168 L134 212 L66 212Z';
const BODICE_T = 'M76 166 Q76 159 84 158 L90 158 Q100 170 110 158 L116 158 Q124 159 124 166 L132 212 L68 212Z';
const SKIRT = {
 aline: 'M66 206 L134 206 L152 260 Q100 270 48 260Z',
 sailor: 'M66 206 L134 206 L152 260 Q100 270 48 260Z',
 pina: 'M66 206 L134 206 L150 258 Q100 268 50 258Z',
 tutu: 'M64 206 L136 206 Q162 220 154 240 Q142 252 126 244 Q114 254 100 246 Q86 254 74 244 Q58 252 46 240 Q38 220 64 206Z',
 ruffle: 'M66 206 L134 206 L146 248 Q154 256 146 262 Q136 268 126 262 Q114 270 100 264 Q86 270 74 262 Q64 268 54 262 Q46 256 54 248Z',
 gown: 'M66 206 L134 206 Q152 250 168 290 Q100 302 32 290 Q48 250 66 206Z'
};
const BOT = {
 long: 'M64 214 L136 214 L135 288 L104 288 L101 238 L99 238 L96 288 L65 288Z',
 jog: 'M64 214 L136 214 L132 282 L106 282 L101 238 L99 238 L94 282 L68 282Z',
 shorts: 'M64 214 L136 214 L138 252 L104 252 L101 236 L99 236 L96 252 L62 252Z',
 leg: 'M66 214 L134 214 L128 288 L106 288 L101 238 L99 238 L94 288 L72 288Z',
 skirt: 'M65 214 L135 214 L150 258 Q100 268 50 258Z',
 tutu: 'M64 214 L136 214 Q162 226 154 244 Q142 256 126 248 Q114 258 100 250 Q86 258 74 248 Q58 256 46 244 Q38 226 64 214Z'
};
function arm(sl, c, S) {
 let s = `<path d="M73 167 L56 213" stroke="${S}" stroke-width="15" stroke-linecap="round"/>`;
 if (sl === 'short') s += `<path d="M74 166 L66 189" stroke="${c}" stroke-width="21" stroke-linecap="round"/>`;
 if (sl === 'long') s += `<path d="M74 166 L57 210" stroke="${c}" stroke-width="19" stroke-linecap="round"/><path d="M59 205 L57 211" stroke="${dk(c, .15)}" stroke-width="19" stroke-linecap="round"/>`;
 if (sl === 'puff') s += `<circle cx="72" cy="171" r="13" fill="${c}"/><path d="M62 176 Q72 184 82 176" stroke="${dk(c, .12)}" stroke-width="2" fill="none"/>`;
 return s + `<circle cx="55" cy="219" r="9" fill="${S}"/>`;
}
function topSVG(t, u, S) {
 const c = t.c, cut = t.cut, base = cut === 'tank' ? TANK : TORSO;
 let s = `<path d="${base}" fill="${c}"/>`;
 if (t.pt) s += `<g clip-path="url(#${u}t)">${patt(t.pt, t.c2, [60, 150, 140, 236])}</g>`;
 s += `<path d="M66 222 Q100 230 134 222" stroke="${dk(c, .12)}" stroke-width="3" fill="none" opacity=".6"/>`;
 if (cut === 'hoodie') s += `<path d="M74 160 Q100 150 126 160 Q118 172 100 172 Q82 172 74 160Z" fill="${dk(c, .15)}"/><path d="M93 168 L91 190 M107 168 L109 190" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><circle cx="91" cy="191" r="2.5" fill="#fff"/><circle cx="109" cy="191" r="2.5" fill="#fff"/><path d="M78 204 Q100 198 122 204 L120 222 L80 222Z" fill="${dk(c, .08)}" stroke="${dk(c, .2)}" stroke-width="2"/>`;
 if (cut === 'polo' || cut === 'button') s += `<path d="M84 157 L100 170 L94 176 L80 162Z M116 157 L100 170 L106 176 L120 162Z" fill="${t.c2 || lt(c, .4)}"/>` + (cut === 'polo' ? `<circle cx="100" cy="180" r="2" fill="#fff"/><circle cx="100" cy="190" r="2" fill="#fff"/>` : `<path d="M100 170 V230" stroke="${dk(c, .3)}" stroke-width="2"/>` + [182, 198, 214].map(y => `<circle cx="104" cy="${y}" r="2" fill="#fff"/>`).join(''));
 if (cut === 'jacket') s += `<path d="M90 158 L100 166 L110 158 L106 230 L94 230Z" fill="${t.c2}"/><path d="M84 157 L96 182 L88 186 L78 164Z M116 157 L104 182 L112 186 L122 164Z" fill="${dk(c, .15)}"/><rect x="74" y="196" width="14" height="10" rx="2" fill="${dk(c, .15)}"/><rect x="112" y="196" width="14" height="10" rx="2" fill="${dk(c, .15)}"/>`;
 if (cut === 'sweater') s += `<path d="M65 220 Q100 228 135 220 L136 228 Q100 234 64 228Z" fill="${dk(c, .18)}"/>`;
 if (cut === 'jersey') s += `<path d="M68 172 L76 172 L78 228 L66 228Z M132 172 L124 172 L122 228 L134 228Z" fill="${t.c2}" opacity=".9"/>`;
 if (cut === 'champ') s += `<path d="M84 157 L100 182 L116 157" stroke="#ffc83d" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M66 168 Q70 158 84 157 L80 172 Q72 174 66 168Z M134 168 Q130 158 116 157 L120 172 Q128 174 134 168Z" fill="#ffc83d"/><path d="M68 166 L78 168 M122 168 L132 166" stroke="#e09b12" stroke-width="2"/><rect x="64" y="212" width="72" height="9" rx="3" fill="#ffc83d"/>` + star(100, 216, 9, '#fff6c2', 'stroke="#e09b12" stroke-width="2"') + star(100, 194, 11, '#ffc83d', 'stroke="#fff6c2" stroke-width="2"') + `<g class="twinkle"><circle cx="78" cy="188" r="1.8" fill="#fff"/><circle cx="122" cy="200" r="1.8" fill="#fff"/></g>`;
 if (t.pr) s += print(t.pr, t.c2 || '#fff');
 return s;
}
function dressSVG(d, u, S) {
 const c = d.c, sk = SKIRT[d.cut] || SKIRT.aline, bod = d.sl === 'none' ? BODICE_T : BODICE;
 let s = '';
 if (d.cut === 'tutu') s += `<path d="${sk}" fill="${lt(c, .3)}" transform="translate(0 8)"/>`;
 if (d.cut === 'pina') s += `<path d="${TORSO}" fill="${d.c2}"/>`;
 s += `<path d="${sk}" fill="${c}"/>`;
 if (d.pt) s += `<g clip-path="url(#${u}s)">${patt(d.pt, d.c2, [30, 200, 170, 300])}</g>`;
 if (d.cut === 'aline' || d.cut === 'sailor') s += `<path d="M84 212 L74 258 M100 214 L100 266 M116 212 L126 258" stroke="${dk(c, .1)}" stroke-width="2" opacity=".5"/>`;
 if (d.cut === 'ruffle') s += `<path d="M58 238 Q100 248 142 238" stroke="${lt(c, .4)}" stroke-width="4" fill="none"/>`;
 if (d.cut === 'gown') s += `<path d="M52 286 Q100 296 148 286" stroke="${lt(c, .4)}" stroke-width="4" fill="none"/>`;
 if (d.cut === 'pina') s += `<path d="M82 176 L118 176 L120 212 L80 212Z" fill="${c}"/><path d="M82 178 L78 158 M118 178 L122 158" stroke="${c}" stroke-width="6" stroke-linecap="round"/><rect x="92" y="186" width="16" height="12" rx="3" fill="${dk(c, .12)}"/><circle cx="84" cy="180" r="2.5" fill="#ffc83d"/><circle cx="116" cy="180" r="2.5" fill="#ffc83d"/>`;
 else {
  s += `<path d="${bod}" fill="${c}"/>`;
  if (d.pt) s += `<g clip-path="url(#${u}b)">${patt(d.pt, d.c2, [60, 150, 140, 216])}</g>`;
 }
 if (d.sash) s += `<rect x="66" y="204" width="68" height="10" rx="4" fill="${d.sash}"/><path d="M110 209 L124 200 L124 218Z M110 209 L96 200 L96 218Z" fill="${d.sash}"/><circle cx="110" cy="209" r="4" fill="${dk(d.sash, .15)}"/>`;
 if (d.cut === 'sailor') s += `<path d="M82 157 L100 186 L118 157 L132 168 L126 186 L100 196 L74 186 L68 168Z" fill="${d.c2}"/><path d="M100 186 L92 200 L100 196 L108 200Z" fill="#e8413c"/><path d="M74 182 L100 192 L126 182" stroke="#fff" stroke-width="2" fill="none"/>`;
 if (d.trim) s += `<path d="M50 284 Q100 296 150 284" stroke="${d.trim}" stroke-width="6" fill="none"/><rect x="66" y="206" width="68" height="8" rx="3" fill="${d.trim}"/><path d="M84 157 L100 178 L116 157" stroke="${d.trim}" stroke-width="4" fill="none"/>` + star(100, 210, 9, '#fff6c2', `stroke="${dk(d.trim, .2)}" stroke-width="2"`) + star(100, 190, 9, d.trim) + `<g class="twinkle">${[[70, 250], [128, 262], [96, 276], [112, 236]].map(([x, y]) => star(x, y, 4, '#fff6c2')).join('')}</g>`;
 if (d.pr) s += print(d.pr, d.c2 || '#fff', 100, 186);
 return s;
}
function botSVG(b, u) {
 const c = b.c; let s = `<path d="${BOT[b.cut]}" fill="${c}"/>`;
 if (b.pt) s += `<g clip-path="url(#${u}p)">${patt(b.pt, b.c2, [40, 208, 160, 292])}</g>`;
 if (b.cut === 'long' && !b.pt) s += `<path d="M82 222 L80 286 M118 222 L120 286" stroke="${dk(c, .15)}" stroke-width="2" opacity=".6"/>`;
 if (b.cut === 'long' || b.cut === 'jog') s += `<path d="M66 ${b.cut === 'jog' ? 276 : 282} H96 M104 ${b.cut === 'jog' ? 276 : 282} H134" stroke="${dk(c, .2)}" stroke-width="${b.cut === 'jog' ? 7 : 4}"/>`;
 if (b.pockets) s += `<rect x="66" y="244" width="14" height="16" rx="2" fill="${dk(c, .15)}"/><rect x="120" y="244" width="14" height="16" rx="2" fill="${dk(c, .15)}"/>`;
 if (b.side) s += `<path d="M64 216 L62 252 M136 216 L138 252" stroke="${b.side}" stroke-width="4"/>`;
 if (b.cut === 'skirt') s += `<path d="M80 216 L70 260 M100 216 L100 266 M120 216 L130 260" stroke="${dk(c, .15)}" stroke-width="2" opacity=".6"/>`;
 if (b.cut === 'tutu') s = `<path d="${BOT.tutu}" fill="${lt(c, .4)}" transform="translate(0 8)"/>` + s;
 s += `<rect x="64" y="212" width="72" height="8" rx="3" fill="${dk(c, .18)}"/>`;
 return s;
}
function bibSVG(b) { const c = b.c; return `<path d="M80 176 L120 176 L122 216 L78 216Z" fill="${c}"/><rect x="92" y="186" width="16" height="12" rx="3" fill="${dk(c, .15)}"/><path d="M82 178 L76 158 M118 178 L124 158" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle cx="83" cy="180" r="3" fill="#ffc83d"/><circle cx="117" cy="180" r="3" fill="#ffc83d"/>`; }
function shoe(k, c, S) {
 // left shoe, drawn around x 82; mirrored for right
 const sole = '#ffffff';
 switch (k) {
  case 'sneak': return `<path d="M66 297 Q63 283 76 281 L94 281 Q99 284 99 297Z" fill="${c}"/><rect x="62" y="292" width="38" height="6" rx="3" fill="${c === '#f4f6fb' ? '#cfd6e4' : sole}"/><path d="M80 284 L90 287 M78 288 L90 290" stroke="${c === '#f4f6fb' ? '#9aa5b8' : '#fff'}" stroke-width="2"/>`;
  case 'light': return shoe('sneak', c, S) + `<rect x="62" y="292" width="38" height="6" rx="3" fill="#7fffd4" class="lite"/>`;
  case 'high': return `<path d="M66 297 Q62 282 74 280 L76 268 L96 268 L98 297Z" fill="${c}"/><rect x="62" y="292" width="38" height="6" rx="3" fill="#fff"/><circle cx="90" cy="276" r="4" fill="#fff"/><circle cx="90" cy="276" r="2" fill="${c}"/>`;
  case 'boot': return `<path d="M64 297 Q62 282 74 280 L76 266 L97 266 L99 297Z" fill="${c}"/><rect x="61" y="291" width="40" height="7" rx="2" fill="${dk(c, .4)}"/><path d="M78 272 H95 M78 278 H95" stroke="#e8c065" stroke-width="2"/>`;
  case 'rain': return `<path d="M65 297 Q62 282 74 281 L75 258 L97 258 L98 297Z" fill="${c}"/><rect x="61" y="292" width="40" height="6" rx="3" fill="${dk(c, .3)}"/><path d="M79 262 V286" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`;
  case 'sandal': return `<ellipse cx="81" cy="293" rx="16" ry="5" fill="${S}"/><rect x="63" y="294" width="36" height="5" rx="2.5" fill="${c}"/><path d="M70 290 L92 286 M70 286 L84 292" stroke="${c}" stroke-width="3.5"/>`;
  case 'flat': return `<path d="M66 297 Q64 286 76 286 L94 286 Q98 288 98 297Z" fill="${c}"/><circle cx="76" cy="288" r="3" fill="${dk(c, .2)}"/>`;
  case 'cowboy': return `<path d="M60 296 Q62 284 74 282 L74 260 L98 260 L98 296Z" fill="${c}"/><rect x="74" y="258" width="24" height="5" fill="${dk(c, .2)}"/><path d="M80 266 Q86 274 92 266" stroke="#ffd84a" stroke-width="2" fill="none"/><rect x="88" y="294" width="10" height="4" fill="${dk(c, .4)}"/>`;
  case 'bunny': return `<ellipse cx="82" cy="290" rx="19" ry="9" fill="#fff" stroke="#dde3ee" stroke-width="2"/><ellipse cx="72" cy="278" rx="4" ry="9" fill="#fff" stroke="#dde3ee" stroke-width="1.5"/><ellipse cx="80" cy="277" rx="4" ry="9" fill="#fff" stroke="#dde3ee" stroke-width="1.5"/><circle cx="68" cy="288" r="1.8" fill="#1b2440"/><circle cx="64" cy="291" r="2" fill="#ff8fb1"/>`;
  case 'skate': return `<path d="M66 290 Q63 278 76 276 L76 264 L96 264 L98 290Z" fill="${c}"/><rect x="62" y="288" width="38" height="5" rx="2" fill="#fff"/><circle cx="68" cy="296" r="4" fill="#ffc83d"/><circle cx="94" cy="296" r="4" fill="#ffc83d"/><path d="M78 270 H94 M78 276 H94" stroke="#fff" stroke-width="2"/>`;
  case 'rocket': return `<g class="flame"><path d="M70 298 Q74 312 78 298 Q82 314 86 298 Q90 312 94 298Z" fill="#ffb43c"/><path d="M76 298 Q80 306 84 298 Q86 306 90 298Z" fill="#fff3a8"/></g><path d="M66 296 Q62 282 74 280 L76 262 L96 262 L98 296Z" fill="${c}"/><rect x="62" y="290" width="38" height="8" rx="2" fill="#c9cfe0"/><circle cx="86" cy="274" r="5" fill="#9fe0ff" stroke="#fff" stroke-width="2"/><path d="M76 266 H96" stroke="#fff" stroke-width="3"/>`;
  case 'champ': return `<path d="M65 297 Q62 282 74 280 L76 260 L97 260 L99 297Z" fill="${c}" stroke="#e09b12" stroke-width="2"/><rect x="61" y="291" width="40" height="7" rx="3" fill="#221a5c"/><path d="M76 262 Q62 256 58 244 Q66 250 70 248 Q68 256 76 258Z" fill="#fff" stroke="#dfe6f2" stroke-width="1.5"/>` + star(87, 276, 6, '#fff6c2');
  case 'flip': return `<path d="M96 286 L94 296 L54 298 Q44 294 52 286 Q70 280 96 286Z" fill="${c}"/><path d="M60 292 H90" stroke="${dk(c, .2)}" stroke-width="2"/>`;
 }
 return '';
}
function headAcc(h) {
 const c = h.c;
 switch (h.id) {
  case 'cap': return `<path d="M44 92 Q44 34 100 32 Q156 34 156 92Z" fill="${c}"/><path d="M100 34 Q84 60 80 90 M100 34 Q116 60 120 90" stroke="${dk(c)}" stroke-width="2" fill="none" opacity=".5"/><path d="M44 90 Q100 80 156 90 L156 96 Q100 86 44 96Z" fill="${dk(c, .15)}"/><path d="M118 90 Q168 82 192 96 Q170 104 122 98Z" fill="${dk(c, .1)}"/><circle cx="100" cy="34" r="5" fill="${dk(c)}"/>` + star(100, 62, 9, '#fff');
  case 'beanie': return `<path d="M42 96 Q40 26 100 26 Q160 26 158 96Z" fill="${c}"/>` + [64, 82, 100, 118, 136].map(x => `<path d="M${x} 34 Q${x + (x - 100) * .1} 60 ${x} 84" stroke="${dk(c, .12)}" stroke-width="3" fill="none"/>`).join('') + `<rect x="38" y="80" width="124" height="22" rx="11" fill="${dk(c, .15)}"/><circle cx="100" cy="22" r="13" fill="#fff"/>`;
  case 'crown': return `<path d="M64 60 L58 22 L80 40 L100 12 L120 40 L142 22 L136 60 Q100 66 64 60Z" fill="#ffc83d" stroke="#e09b12" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="46" r="6" fill="#e8413c"/><circle cx="78" cy="52" r="4" fill="#1ea6e8"/><circle cx="122" cy="52" r="4" fill="#2fb36b"/><path d="M70 30 L72 48" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/>`;
  case 'tiara': return `<path d="M66 60 Q100 44 134 60 L130 64 Q100 52 70 64Z" fill="#dfe6f2" stroke="#b7c2d6" stroke-width="1.5"/><path d="M90 52 L100 24 L110 52Z" fill="#dfe6f2" stroke="#b7c2d6" stroke-width="1.5"/><path d="M74 58 L78 42 L84 56Z M116 56 L122 42 L126 58Z" fill="#dfe6f2" stroke="#b7c2d6" stroke-width="1.5"/>` + heart(100, 42, 5, '#ff5a8a') + `<circle cx="79" cy="48" r="2.5" fill="#7fe0ff"/><circle cx="121" cy="48" r="2.5" fill="#7fe0ff"/>`;
  case 'wizard': return `<ellipse cx="100" cy="72" rx="70" ry="13" fill="${dk(c, .2)}"/><path d="M48 72 Q72 30 92 -14 Q104 -34 126 -28 Q108 -20 112 -4 Q128 30 152 72Z" fill="${c}"/><path d="M54 66 Q100 54 146 66 L148 74 Q100 62 52 74Z" fill="#ffc83d"/>` + star(96, 30, 7, '#ffd84a') + star(118, 50, 5, '#ffd84a') + `<circle cx="80" cy="46" r="3" fill="#ffd84a"/>`;
  case 'cowboy': return `<path d="M56 72 Q52 30 70 28 Q86 34 100 26 Q114 34 130 28 Q148 30 144 72Z" fill="${c}"/><path d="M56 60 Q100 52 144 60 L144 70 Q100 62 56 70Z" fill="${dk(c, .35)}"/><path d="M18 70 Q28 86 100 84 Q172 86 182 70 Q178 58 160 66 Q100 78 40 66 Q22 58 18 70Z" fill="${dk(c, .1)}"/>` + star(100, 64, 5, '#ffd84a');
  case 'pirate': return `<path d="M26 74 Q38 34 100 28 Q162 34 174 74 Q140 60 100 64 Q60 60 26 74Z" fill="#1e1e2a"/><path d="M26 74 Q60 60 100 64 Q140 60 174 74" stroke="#ffc83d" stroke-width="3" fill="none"/><circle cx="100" cy="46" r="9" fill="#fff"/><rect x="95" y="52" width="10" height="6" rx="2" fill="#fff"/><circle cx="96.5" cy="45" r="2.3" fill="#1e1e2a"/><circle cx="103.5" cy="45" r="2.3" fill="#1e1e2a"/><path d="M86 60 L114 50 M86 50 L114 60" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>`;
  case 'party': return `<path d="M84 56 L114 -4 L136 50Z" fill="${c}"/><path d="M92 40 L124 30 M100 24 L119 18 M88 50 L130 40" stroke="#ffd84a" stroke-width="4"/><circle cx="114" cy="-6" r="9" fill="#ff5a8a"/>`;
  case 'chef': return `<circle cx="70" cy="46" r="22" fill="#fff"/><circle cx="100" cy="32" r="26" fill="#fff"/><circle cx="130" cy="46" r="22" fill="#fff"/><rect x="58" y="40" width="84" height="30" fill="#fff"/><rect x="54" y="62" width="92" height="20" rx="4" fill="#fff" stroke="#e2e7f0" stroke-width="2"/><path d="M80 44 Q84 34 92 36 M110 30 Q118 26 122 34" stroke="#e2e7f0" stroke-width="2" fill="none"/>`;
  case 'flowers': { let s = `<path d="M50 80 Q100 30 150 80" stroke="#2f9a3a" stroke-width="4" fill="none"/>`; for (let i = 0; i <= 6; i++) { const t = i / 6, x = (1 - t) ** 2 * 50 + 2 * (1 - t) * t * 100 + t * t * 150, y = (1 - t) ** 2 * 80 + 2 * (1 - t) * t * 30 + t * t * 80; s += flower(x, y, 5, ['#ff7fb5', '#ffd84a', '#c9a7ff', '#ff9f43'][i % 4], '#fff'); } return s; }
  case 'bow': return `<path d="M128 56 Q100 26 96 50 Q100 74 128 56Z" fill="${c}"/><path d="M128 56 Q156 26 160 50 Q156 74 128 56Z" fill="${c}"/><path d="M110 46 Q104 50 108 58 M146 46 Q152 50 148 58" stroke="${dk(c, .2)}" stroke-width="2" fill="none"/><circle cx="128" cy="56" r="8" fill="${dk(c, .15)}"/>`;
  case 'catears': return `<path d="M48 88 Q50 40 100 38 Q150 40 152 88" stroke="${c}" stroke-width="6" fill="none"/>` + `<path d="M56 62 L60 22 L88 44Z" fill="${c}"/><path d="M63 56 L65 32 L82 46Z" fill="#ff9fc0"/>` + MIR(`<path d="M56 62 L60 22 L88 44Z" fill="${c}"/><path d="M63 56 L65 32 L82 46Z" fill="#ff9fc0"/>`);
  case 'bunears': return `<path d="M48 88 Q50 40 100 38 Q150 40 152 88" stroke="#ff9fc0" stroke-width="6" fill="none"/>` + `<ellipse cx="78" cy="10" rx="12" ry="34" transform="rotate(-12 78 10)" fill="#fff" stroke="#e2e7f0" stroke-width="2"/><ellipse cx="78" cy="12" rx="6" ry="24" transform="rotate(-12 78 12)" fill="#ffc1d6"/>` + MIR(`<ellipse cx="78" cy="10" rx="12" ry="34" transform="rotate(-12 78 10)" fill="#fff" stroke="#e2e7f0" stroke-width="2"/><ellipse cx="78" cy="12" rx="6" ry="24" transform="rotate(-12 78 12)" fill="#ffc1d6"/>`);
  case 'phones': return `<path d="M44 104 Q42 34 100 32 Q158 34 156 104" stroke="${dk(c, .25)}" stroke-width="9" fill="none" stroke-linecap="round"/>` + `<rect x="30" y="92" width="24" height="36" rx="11" fill="${c}"/><rect x="36" y="98" width="12" height="24" rx="6" fill="${dk(c, .25)}"/>` + MIR(`<rect x="30" y="92" width="24" height="36" rx="11" fill="${c}"/><rect x="36" y="98" width="12" height="24" rx="6" fill="${dk(c, .25)}"/>`);
  case 'prop': return `<path d="M44 92 Q44 34 100 32 Q156 34 156 92Z" fill="#e8413c"/><path d="M100 32 Q80 50 74 92 L100 92Z" fill="#ffd84a"/><path d="M100 32 Q120 50 126 92 L100 92Z" fill="#2f8fe8"/><path d="M44 90 Q100 82 156 90 L156 96 Q100 88 44 96Z" fill="#2fb36b"/><rect x="98" y="14" width="4" height="20" fill="#555"/><g class="prop"><ellipse cx="100" cy="14" rx="28" ry="5" fill="#2fb36b"/></g><circle cx="100" cy="14" r="4" fill="#ffd84a"/>`;
  case 'grad': return `<path d="M44 92 Q44 50 100 48 Q156 50 156 92Z" fill="#1b2440"/><path d="M30 44 L100 20 L170 44 L100 68Z" fill="#26325a" stroke="#1b2440" stroke-width="2" stroke-linejoin="round"/><circle cx="100" cy="44" r="4" fill="#ffc83d"/><g class="tail"><path d="M100 44 L148 56 L150 84" stroke="#ffc83d" stroke-width="3" fill="none"/><path d="M146 82 L154 82 L156 100 L144 100Z" fill="#ffc83d"/></g><text x="100" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#ffc83d" font-family="Baloo 2,Arial">+ − ×</text>`;
  case 'u-crown': return `<g class="twinkle"><circle cx="100" cy="2" r="30" fill="#fff6c2" opacity=".5"/></g><path d="M56 66 L50 18 L76 40 L86 6 L100 30 L114 6 L124 40 L150 18 L144 66 Q100 74 56 66Z" fill="#ffc83d" stroke="#e09b12" stroke-width="3" stroke-linejoin="round"/>` + star(100, 2, 13, '#fff6c2', 'stroke="#e09b12" stroke-width="2.5" stroke-linejoin="round"') + star(50, 14, 6, '#ff7fb5') + star(150, 14, 6, '#7fd6ff') + star(86, 4, 5, '#7fe0c0') + star(114, 4, 5, '#c9a7ff') + `<path d="M58 58 Q100 66 142 58" stroke="#e09b12" stroke-width="3" fill="none"/>` + RAINBOW.map((c, i) => `<circle cx="${66 + i * 13.6}" cy="${52 + (i === 0 || i === 5 ? -1 : 0)}" r="4.6" fill="${c}"/>`).join('') + `<g class="twinkle">${star(40, 40, 4, '#fff')}${star(160, 36, 4, '#fff')}${star(128, -14, 3.5, '#fff')}</g>`;
  case 'viking': return `<path d="M46 66 Q14 58 16 18 Q30 48 56 54Z" fill="#f3ead2" stroke="#c9b98f" stroke-width="2"/>` + MIR(`<path d="M46 66 Q14 58 16 18 Q30 48 56 54Z" fill="#f3ead2" stroke="#c9b98f" stroke-width="2"/>`) + `<path d="M42 96 Q42 30 100 30 Q158 30 158 96Z" fill="#a8b2c6"/><path d="M60 50 Q80 38 100 36" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/><rect x="40" y="80" width="120" height="18" rx="6" fill="#7d879c"/>` + [56, 78, 100, 122, 144].map(x => `<circle cx="${x}" cy="89" r="3" fill="#d8dee9"/>`).join('');
 }
 return '';
}
function faceAcc(f) {
 switch (f.id) {
  case 'g-round': return `<circle cx="78" cy="108" r="16" fill="#fff" opacity=".18" stroke="#6b3e1f" stroke-width="3.5"/><circle cx="122" cy="108" r="16" fill="#fff" opacity=".18" stroke="#6b3e1f" stroke-width="3.5"/><circle cx="78" cy="108" r="16" fill="none" stroke="#6b3e1f" stroke-width="3.5"/><circle cx="122" cy="108" r="16" fill="none" stroke="#6b3e1f" stroke-width="3.5"/><path d="M94 106 Q100 101 106 106 M62 104 L46 100 M138 104 L154 100" stroke="#6b3e1f" stroke-width="3" fill="none"/>`;
  case 'g-shades': return `<rect x="58" y="97" width="38" height="22" rx="9" fill="#1b2440"/><rect x="104" y="97" width="38" height="22" rx="9" fill="#1b2440"/><path d="M96 104 Q100 100 104 104 M58 102 L46 99 M142 102 L154 99" stroke="#1b2440" stroke-width="3.5" fill="none"/><path d="M64 112 L74 101 M110 112 L120 101" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
  case 'g-star': return star(78, 109, 19, '#ffd84a', 'stroke="#e09b12" stroke-width="2.5" stroke-linejoin="round"') + star(122, 109, 19, '#ffd84a', 'stroke="#e09b12" stroke-width="2.5" stroke-linejoin="round"') + `<path d="M94 106 Q100 102 106 106" stroke="#e09b12" stroke-width="3" fill="none"/><circle cx="78" cy="110" r="4" fill="#1b2440"/><circle cx="122" cy="110" r="4" fill="#1b2440"/>`;
  case 'g-heart': return heart(78, 108, 15, '#ff5a8a', 'stroke="#c2185b" stroke-width="2.5"') + heart(122, 108, 15, '#ff5a8a', 'stroke="#c2185b" stroke-width="2.5"') + `<path d="M93 104 Q100 100 107 104" stroke="#c2185b" stroke-width="3" fill="none"/><circle cx="78" cy="106" r="3.5" fill="#1b2440"/><circle cx="122" cy="106" r="3.5" fill="#1b2440"/>`;
  case 'g-nerd': return `<rect x="60" y="96" width="36" height="26" rx="4" fill="#fff" opacity=".2"/><rect x="104" y="96" width="36" height="26" rx="4" fill="#fff" opacity=".2"/><rect x="60" y="96" width="36" height="26" rx="4" fill="none" stroke="#1b1b22" stroke-width="5"/><rect x="104" y="96" width="36" height="26" rx="4" fill="none" stroke="#1b1b22" stroke-width="5"/><path d="M96 104 H104 M60 102 L46 100 M140 102 L154 100" stroke="#1b1b22" stroke-width="5"/>`;
  case 'g-goggle': return `<path d="M44 106 H156" stroke="#2f8fe8" stroke-width="6"/><circle cx="78" cy="108" r="16" fill="#9fe0ff" opacity=".55" stroke="#2f8fe8" stroke-width="5"/><circle cx="122" cy="108" r="16" fill="#9fe0ff" opacity=".55" stroke="#2f8fe8" stroke-width="5"/><path d="M70 100 L76 96 M114 100 L120 96" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
  case 'g-3d': return `<rect x="56" y="94" width="88" height="28" rx="6" fill="#fff" stroke="#e2e7f0" stroke-width="2"/><rect x="62" y="99" width="32" height="18" rx="4" fill="#ff4d4d" opacity=".85"/><rect x="106" y="99" width="32" height="18" rx="4" fill="#2ad1ff" opacity=".85"/><path d="M56 102 L46 100 M144 102 L154 100" stroke="#fff" stroke-width="4"/>`;
  case 'g-rainbow': { const lens = x => RAINBOW.map((c, i) => `<rect x="${x + 2}" y="${99 + i * 3.2}" width="34" height="3.4" fill="${c}"/>`).join(''); return lens(58) + lens(104) + `<rect x="58" y="97" width="38" height="22" rx="7" fill="none" stroke="#fff" stroke-width="4"/><rect x="104" y="97" width="38" height="22" rx="7" fill="none" stroke="#fff" stroke-width="4"/><rect x="58" y="97" width="38" height="22" rx="7" fill="none" stroke="#1b2440" stroke-width="2"/><rect x="104" y="97" width="38" height="22" rx="7" fill="none" stroke="#1b2440" stroke-width="2"/><path d="M96 104 Q100 100 104 104 M58 102 L46 99 M142 102 L154 99" stroke="#1b2440" stroke-width="3.5" fill="none"/><path d="M64 114 L72 102 M110 114 L118 102" stroke="#fff" stroke-width="2.5" opacity=".7"/>`; }
  case 'g-patch': return `<path d="M44 92 Q100 74 156 100" stroke="#1e1e2a" stroke-width="3" fill="none"/><ellipse cx="78" cy="109" rx="15" ry="13" fill="#1e1e2a"/>`;
 }
 return '';
}
function neckAcc(n) {
 const c = n.c;
 switch (n.id) {
  case 'scarf-gold': return neckAcc(Object.assign({}, n, {id: 'scarf'})) + `<path d="M104 186 L98 198 L105 198 L100 210 L112 194 L105 194 L110 186Z" fill="#fff"/>`;
  case 'scarf': return `<path d="M72 156 Q100 174 128 156 L130 168 Q100 188 70 168Z" fill="${c}"/><path d="M106 170 L114 210 L100 212 L96 172Z" fill="${c}"/><path d="M78 160 L80 172 M92 164 L92 178 M108 164 L108 178 M122 160 L120 172 M98 186 L110 184 M100 198 L112 196" stroke="${n.c2}" stroke-width="4"/><path d="M101 212 L100 218 M106 212 L106 218 M111 211 L112 217" stroke="${c}" stroke-width="2.5"/>`;
  case 'bowtie': return `<path d="M100 166 L82 155 L82 177Z M100 166 L118 155 L118 177Z" fill="${c}"/><circle cx="100" cy="166" r="5" fill="${dk(c, .2)}"/>`;
  case 'pearls': { let s = ''; for (let i = 0; i <= 10; i++) { const t = i / 10, x = (1 - t) ** 2 * 80 + 2 * (1 - t) * t * 100 + t * t * 120, y = (1 - t) ** 2 * 160 + 2 * (1 - t) * t * 190 + t * t * 160; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#fffdf6" stroke="#d9d2c0" stroke-width="1"/>`; } return s; }
  case 'medal': return `<path d="M86 158 L98 192 L104 192 L92 158Z M114 158 L102 192 L96 192 L108 158Z" fill="#2f8fe8"/><circle cx="100" cy="198" r="12" fill="#ffc83d" stroke="#e09b12" stroke-width="3"/>` + star(100, 198, 6, '#fff3b0');
  case 'bandana': return `<path d="M72 158 Q100 168 128 158 L100 196Z" fill="${c}"/>` + [[92, 170], [108, 170], [100, 182], [86, 164], [114, 164]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${n.c2}"/>`).join('');
  case 'lei': { let s = ''; for (let i = 0; i <= 8; i++) { const t = i / 8, x = (1 - t) ** 2 * 76 + 2 * (1 - t) * t * 100 + t * t * 124, y = (1 - t) ** 2 * 160 + 2 * (1 - t) * t * 196 + t * t * 160; s += flower(x, y, 3.6, ['#ff5a8a', '#ffd84a', '#ff9f43'][i % 3], '#fff'); } return s; }
 }
 return '';
}
function backAcc(b) {
 const c = b.c;
 const wing = (d, cl) => `<g class="wl">${d}</g><g class="wr"><g transform="translate(200 0) scale(-1 1)">${d}</g></g>`;
 switch (b.id) {
  case 'cape-red': case 'cape-royal': return {b: `<g class="cape"><path d="M74 162 Q100 170 126 162 L148 268 Q100 280 52 268Z" fill="${c}"/><path d="M90 180 L80 266 M110 180 L120 266" stroke="${dk(c, .2)}" stroke-width="3" opacity=".6"/>${b.id === 'cape-royal' ? `<path d="M52 266 Q100 280 148 266" stroke="#fff" stroke-width="7" fill="none"/>` + [62, 80, 100, 120, 138].map(x => `<circle cx="${x}" cy="${x === 100 ? 274 : 271}" r="1.8" fill="#1b1b22"/>`).join('') : ''}</g>`, f: b.id === 'cape-royal' ? `<path d="M76 160 Q100 172 124 160" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="100" cy="168" r="5" fill="#ffc83d"/>` : `<circle cx="78" cy="162" r="5" fill="#ffc83d"/><circle cx="122" cy="162" r="5" fill="#ffc83d"/>`};
  case 'w-fairy': return {b: wing(`<path d="M86 186 Q34 120 20 168 Q22 202 86 198Z" fill="${c}" stroke="${lt(c, .5)}" stroke-width="3"/><path d="M86 200 Q44 212 48 240 Q70 244 88 208Z" fill="${lt(c, .3)}" stroke="${lt(c, .6)}" stroke-width="3"/><circle cx="46" cy="166" r="5" fill="#fff" opacity=".8"/>`)};
  case 'w-butter': return {b: wing(`<path d="M86 186 Q30 110 16 166 Q18 206 86 198Z" fill="${c}" stroke="#3a2a2a" stroke-width="3"/><path d="M86 200 Q40 210 44 244 Q72 250 88 208Z" fill="#ffd84a" stroke="#3a2a2a" stroke-width="3"/><circle cx="44" cy="160" r="8" fill="#fff"/><circle cx="62" cy="182" r="5" fill="#3a2a2a"/><circle cx="58" cy="226" r="5" fill="#fff"/>`)};
  case 'w-angel': return {b: wing(`<path d="M86 184 Q40 140 18 160 Q30 170 26 180 Q40 184 36 194 Q52 196 50 206 Q66 206 86 202Z" fill="#fff" stroke="#dfe6f2" stroke-width="2.5"/><path d="M40 168 Q60 176 84 186 M44 186 Q64 190 84 194" stroke="#dfe6f2" stroke-width="2" fill="none"/>`)};
  case 'w-dragon': return {b: wing(`<path d="M86 180 L28 136 L34 158 L16 162 L30 176 L16 188 L40 190 L36 206 L86 204Z" fill="${c}" stroke="${dk(c, .3)}" stroke-width="2.5" stroke-linejoin="round"/><path d="M86 184 L34 158 M86 192 L30 176 M86 198 L40 190" stroke="${dk(c, .3)}" stroke-width="2"/>`)};
  case 'w-star': return {b: wing(`<path d="M86 184 Q46 112 14 134 Q8 172 40 188 Q20 204 30 226 Q60 236 88 206Z" fill="${c}" stroke="#ffc83d" stroke-width="3.5" stroke-linejoin="round"/><path d="M84 190 Q54 150 30 148 M84 198 Q56 206 40 218" stroke="#ffc83d" stroke-width="2" fill="none" opacity=".7"/>` + star(40, 156, 9, '#ffc83d') + star(60, 178, 6, '#ffd84a') + star(46, 212, 6, '#ffc83d') + `<g class="twinkle">${star(24, 140, 3.5, '#fff')}${star(66, 140, 3, '#fff')}</g>`)};
  case 'cape-comet': return {b: `<g class="cape"><path d="M74 162 Q100 170 126 162 L148 268 Q100 280 52 268Z" fill="${c}"/><path d="M128 178 L70 250" stroke="#ffd84a" stroke-width="7" stroke-linecap="round" opacity=".35"/><path d="M128 178 L82 236" stroke="#fff6c2" stroke-width="4" stroke-linecap="round" opacity=".6"/>${star(130, 176, 11, '#ffd84a')}<g class="twinkle">${[[66, 214], [104, 254], [126, 232], [86, 194]].map(([x, y]) => star(x, y, 4, '#fff')).join('')}</g><path d="M52 268 Q100 280 148 268" stroke="#ffd84a" stroke-width="4" fill="none"/></g>`};
  case 'u-cape': { const L = y => 74 - (y - 162) * 22 / 106, Rr = y => 126 + (y - 162) * 22 / 106; let bands = ''; RAINBOW.forEach((cl, i) => { const y0 = 196 + i * 11, y1 = y0 + 13, w = 6; bands += `<path d="M${L(y0)} ${y0} Q100 ${y0 - w} ${Rr(y0)} ${y0} L${Rr(y1)} ${y1} Q100 ${y1 - w} ${L(y1)} ${y1}Z" fill="${cl}" opacity=".85"/>`; }); return {b: `<g class="cape"><path d="M74 162 Q100 170 126 162 L150 270 Q100 284 50 270Z" fill="${c}"/>${bands}<path d="M50 270 Q100 284 150 270" stroke="#ffc83d" stroke-width="5" fill="none"/><path d="M74 162 L50 270 M126 162 L150 270" stroke="#ffc83d" stroke-width="4"/><g class="twinkle">${[[80, 180], [118, 184], [100, 172], [70, 252], [130, 258]].map(([x, y]) => star(x, y, 4.5, '#fff6c2')).join('')}</g></g>`}; }
  case 'backpack': return {b: `<rect x="58" y="166" width="84" height="66" rx="16" fill="${c}"/><rect x="54" y="190" width="10" height="30" rx="4" fill="${dk(c, .15)}"/><rect x="136" y="190" width="10" height="30" rx="4" fill="${dk(c, .15)}"/>`, f: `<path d="M80 160 L77 222 M120 160 L123 222" stroke="${dk(c, .2)}" stroke-width="6" stroke-linecap="round"/>`};
  case 'jetpack': { const t = x => `<rect x="${x}" y="158" width="24" height="68" rx="11" fill="#c9cfe0"/><rect x="${x}" y="158" width="24" height="14" rx="7" fill="#e8413c"/><path d="M${x + 4} 180 V214" stroke="#fff" stroke-width="3" opacity=".6"/><g class="flame"><path d="M${x + 3} 226 Q${x + 12} 258 ${x + 21} 226Z" fill="#ff9f43"/><path d="M${x + 7} 226 Q${x + 12} 246 ${x + 17} 226Z" fill="#ffd84a"/></g>`; return {b: t(50) + t(126), f: `<path d="M80 160 L78 200 M120 160 L122 200" stroke="#7d879c" stroke-width="6" stroke-linecap="round"/>`}; }
 }
 return {b: ''};
}
function handAcc(h, S) {
 // drawn in right-hand space; right hand at (145,219)
 const c = h.c;
 switch (h.id) {
  case 'balloon': return `<g class="bal"><path d="M145 219 Q150 180 164 142" stroke="#8a93a6" stroke-width="1.5" fill="none"/><ellipse cx="166" cy="118" rx="21" ry="25" fill="${c}"/><path d="M162 142 L170 142 L166 136Z" fill="${dk(c, .15)}"/><ellipse cx="158" cy="108" rx="5" ry="8" fill="#fff" opacity=".45"/></g>`;
  case 'wand': return `<path d="M146 222 L172 172" stroke="#3a2a5a" stroke-width="5" stroke-linecap="round"/>` + star(175, 166, 13, '#ffd84a', 'stroke="#e09b12" stroke-width="2"') + `<g class="twinkle"><circle cx="190" cy="152" r="2.5" fill="#fff"/><circle cx="160" cy="150" r="2" fill="#ffd84a"/><circle cx="188" cy="180" r="2" fill="#ffd84a"/></g>`;
  case 'icecream': return `<path d="M137 212 L153 212 L145 242Z" fill="#e0a35a"/><path d="M140 218 L150 230 M150 218 L141 230" stroke="#b97b35" stroke-width="1.5"/><circle cx="145" cy="204" r="11" fill="#ff9fc4"/><circle cx="145" cy="190" r="10" fill="#9fe8c8"/><circle cx="145" cy="179" r="4" fill="#e8413c"/>`;
  case 'teddy': return `<circle cx="140" cy="186" r="5" fill="#a8692f"/><circle cx="162" cy="186" r="5" fill="#a8692f"/><circle cx="151" cy="196" r="12" fill="#c98a4b"/><ellipse cx="151" cy="221" rx="13" ry="15" fill="#c98a4b"/><ellipse cx="151" cy="200" rx="5" ry="4" fill="#f0c9a0"/><circle cx="147" cy="193" r="1.6" fill="#1b2440"/><circle cx="155" cy="193" r="1.6" fill="#1b2440"/><circle cx="151" cy="199" r="1.6" fill="#1b2440"/><path d="M144 210 L151 214 L158 210" stroke="#e8413c" stroke-width="3" fill="none"/><circle cx="145" cy="219" r="9" fill="${S}"/>`;
  case 'lolly': return `<path d="M146 222 L150 180" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="151" cy="166" r="16" fill="#ff5a8a"/><path d="M151 166 m-11 0 a11 11 0 1 1 11 11 a7 7 0 1 1 -7 -7 a3.5 3.5 0 1 1 3.5 3.5" stroke="#fff" stroke-width="3" fill="none"/>`;
  case 'flag': return `<path d="M146 228 L148 146" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><g class="flagw"><path d="M148 148 L186 160 L148 174Z" fill="${c}"/>${star(160, 161, 5, '#fff')}</g>`;
  case 'trophy': return `<path d="M134 184 L166 184 Q166 210 150 214 Q134 210 134 184Z" fill="#ffc83d" stroke="#e09b12" stroke-width="2"/><path d="M134 190 Q124 190 126 200 Q128 206 136 204 M166 190 Q176 190 174 200 Q172 206 164 204" stroke="#e09b12" stroke-width="3" fill="none"/><rect x="146" y="212" width="8" height="8" fill="#e09b12"/><rect x="138" y="218" width="24" height="7" rx="2" fill="#8a5a2b"/>${star(150, 196, 6, '#fff3b0')}<circle cx="145" cy="222" r="9" fill="${S}"/>`;
  case 'pencil': return `<g transform="rotate(28 145 219)"><rect x="139" y="150" width="12" height="70" rx="2" fill="#ffc83d" stroke="#e09b12" stroke-width="1.5"/><path d="M139 220 L151 220 L145 236Z" fill="#f3d6a6"/><path d="M143 231 L147 231 L145 236Z" fill="#3a3a4a"/><rect x="139" y="144" width="12" height="9" fill="#c9cfe0"/><rect x="139" y="136" width="12" height="9" rx="3" fill="#ff8fa3"/><path d="M143 156 V214" stroke="#fff6c2" stroke-width="2"/></g>` + `<g class="twinkle">${star(118, 146, 5, '#ffd84a')}${star(176, 168, 4, '#ffd84a')}</g>`;
  case 'abacus': return `<rect x="122" y="176" width="52" height="46" rx="4" fill="none" stroke="#a86d35" stroke-width="5"/>` + [188, 199, 210].map((y, r) => `<path d="M124 ${y} H172" stroke="#8a5a2b" stroke-width="2"/>` + [0, 1, 2, 3].map(i => `<circle cx="${130 + i * 8 + (r === 1 ? 10 : r === 2 ? 4 : 0)}" cy="${y}" r="4" fill="${RAINBOW[(i + r * 2) % 6]}"/>`).join('')).join('') + `<g class="twinkle">${star(178, 170, 5, '#ffd84a')}</g>`;
  case 'bouquet': return `<path d="M140 176 L146 222 M152 172 L148 222 M162 180 L150 222" stroke="#2f9a3a" stroke-width="3"/>${flower(140, 174, 6, '#ff7fb5', '#fff')}${flower(153, 166, 6, '#ffd84a', '#ff9f43')}${flower(164, 178, 6, '#c9a7ff', '#fff')}<path d="M136 200 L164 200 L152 232 L148 232Z" fill="#fff" stroke="#e2e7f0" stroke-width="2"/><circle cx="145" cy="219" r="9" fill="${S}"/>`;
 }
 return '';
}

/* The whole buddy. o = {g, skin, hair, hc, eye, eq:{top,dress,bottom,shoes,head,face,neck,back,hand}} */
function char(o, mood = 'smile') {
 const u = 'u' + (++UID), e = o.eq || {};
 const S = SKIN[o.skin] || SKIN[0], Sd = dk(S, .12), HC = HAIRC[o.hc] || HAIRC[0], EY = EYES[o.eye] || EYES[0];
 const hs = HAIR[o.hair] || HAIR[0];
 const dress = get('dress', e.dress), top = dress ? null : get('top', e.top) || get('top', 't-blue'), bot = dress ? null : get('bottom', e.bottom) || get('bottom', 'b-jeans');
 const sh = get('shoes', e.shoes) || get('shoes', 's-white'), hat = get('head', e.head), face = get('face', e.face), neck = get('neck', e.neck), back = get('back', e.back), hand = get('hand', e.hand);
 const ba = back ? backAcc(back) : {b: ''};
 const cov = hat && hat.cover;
 const clip = cov ? ` clip-path="url(#${u}h)"` : '';
 const sleeve = dress ? (dress.cut === 'pina' ? 'short' : dress.sl) : top.cut === 'tank' ? 'none' : /long|hoodie|sweater|jacket|button|champ/.test(top.cut) ? 'long' : 'short';
 const slc = dress ? (dress.cut === 'pina' ? dress.c2 : dress.c) : top.c;
 const girl = o.g === 'girl';
 const eye = x => `<ellipse cx="${x}" cy="108" rx="8" ry="10" fill="${EY}"/><ellipse cx="${x}" cy="110" rx="5" ry="6.5" fill="#16161f"/><circle cx="${x - 2.5}" cy="104.5" r="3" fill="#fff"/><circle cx="${x + 3}" cy="112.5" r="1.5" fill="#fff"/>` + (girl ? `<path d="M${x + (x < 100 ? -6 : 6)} 100 l${x < 100 ? -5 : 5} -4 M${x + (x < 100 ? -8 : 8)} 104 l${x < 100 ? -6 : 6} -1" stroke="#16161f" stroke-width="2.5" stroke-linecap="round"/>` : '');
 const happyEye = x => `<path d="M${x - 8} 111 Q${x} 99 ${x + 8} 111" stroke="#16161f" stroke-width="4" fill="none" stroke-linecap="round"/>`;
 return `<g class="ch" data-m="${mood}"><defs>
 <clipPath id="${u}t"><path d="${top && top.cut === 'tank' ? TANK : TORSO}"/></clipPath>
 <clipPath id="${u}s"><path d="${dress ? SKIRT[dress.cut] || SKIRT.aline : ''}"/></clipPath>
 <clipPath id="${u}b"><path d="${dress && dress.sl === 'none' ? BODICE_T : BODICE}"/></clipPath>
 <clipPath id="${u}p"><path d="${bot ? BOT[bot.cut] : ''}"/></clipPath>
 <clipPath id="${u}h"><rect x="-60" y="${cov || 0}" width="320" height="400"/></clipPath>
 </defs><g class="act"><g class="idle">
 <ellipse cx="100" cy="297" rx="46" ry="6" fill="#000" opacity=".13"/>
 ${ba.b}
 <g${clip}>${hs.b ? hs.b(HC) : ''}</g>
 <path d="M74 230 L94 230 L93 290 L75 290Z M106 230 L126 230 L125 290 L107 290Z" fill="${S}"/>
 ${bot ? botSVG(bot, u) : ''}
 ${shoe(sh.k, sh.c, S)}${MIR(shoe(sh.k, sh.c, S))}
 <rect x="90" y="144" width="20" height="20" fill="${Sd}"/>
 ${dress ? dressSVG(dress, u, S) : topSVG(top, u, S)}
 ${bot && bot.bib ? bibSVG(bot) : ''}
 ${ba.f || ''}
 ${neck ? neckAcc(neck) : ''}
 <g class="armL">${arm(sleeve, slc, S)}</g>
 <g class="armR">${MIR(arm(sleeve, slc, S))}${hand ? handAcc(hand, S) : ''}</g>
 <g class="head">
  <circle cx="46" cy="112" r="10" fill="${S}"/><circle cx="154" cy="112" r="10" fill="${S}"/>
  <path d="M43 108 Q48 112 44 117 M157 108 Q152 112 156 117" stroke="${Sd}" stroke-width="2" fill="none"/>
  <ellipse cx="100" cy="104" rx="56" ry="52" fill="${S}"/>
  <ellipse cx="68" cy="127" rx="9" ry="6" fill="#ff8fa3" opacity="${girl ? .55 : .4}"/><ellipse cx="132" cy="127" rx="9" ry="6" fill="#ff8fa3" opacity="${girl ? .55 : .4}"/>
  <g class="en">${eye(78)}${eye(122)}</g><g class="eh">${happyEye(78)}${happyEye(122)}</g>
  <path d="M70 ${girl ? 89 : 88} Q78 ${girl ? 84 : 84} 86 89 M114 89 Q122 84 130 ${girl ? 89 : 88}" stroke="${dk(HC, .1)}" stroke-width="${girl ? 3 : 4}" fill="none" stroke-linecap="round"/>
  <path d="M97 120 Q100 123 103 120" stroke="${dk(S, .28)}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path class="mo smile" d="M88 130 Q100 142 112 130" stroke="#5a2a2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g class="mo happy"><path d="M85 128 Q100 152 115 128Z" fill="#7a2a33"/><path d="M92 141 Q100 136 108 141 Q100 148 92 141Z" fill="#ff8a9a"/></g>
  <ellipse class="mo wow" cx="100" cy="135" rx="6" ry="8" fill="#7a2a33"/>
  <path class="mo hmm" d="M89 135 Q94 130 100 135 Q106 140 111 134" stroke="#5a2a2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <g${clip}>${hs.f(HC)}</g>
  ${face ? faceAcc(face) : ''}
  ${hat ? headAcc(hat) : ''}
 </g></g></g></g>`;
}

/* ---------- pets (ground at y=0, centered x=0) ---------- */
function pet(id) {
 const E = (y = -60, d = 8) => `<g class="peye"><ellipse cx="${-d}" cy="${y}" rx="3.4" ry="4.2" fill="#16161f"/><ellipse cx="${d}" cy="${y}" rx="3.4" ry="4.2" fill="#16161f"/><circle cx="${-d + 1}" cy="${y - 1.6}" r="1.3" fill="#fff"/><circle cx="${d + 1}" cy="${y - 1.6}" r="1.3" fill="#fff"/></g>`;
 const CH = `<circle cx="-14" cy="-51" r="3.5" fill="#ff8fa3" opacity=".55"/><circle cx="14" cy="-51" r="3.5" fill="#ff8fa3" opacity=".55"/>`;
 const MO = `<path d="M-4 -48.5 Q-2 -46 0 -48.5 Q2 -46 4 -48.5" stroke="#16161f" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
 const body = (b, be, ol) => `<ellipse cx="0" cy="-24" rx="25" ry="22" fill="${b}"${ol ? ` stroke="${ol}" stroke-width="1.5"` : ''}/><ellipse cx="0" cy="-20" rx="15" ry="14" fill="${be}"/>`;
 const feet = c => `<ellipse cx="-12" cy="-3" rx="9" ry="5" fill="${c}"/><ellipse cx="12" cy="-3" rx="9" ry="5" fill="${c}"/>`;
 const paws = c => `<ellipse cx="-11" cy="-31" rx="6" ry="5" fill="${c}"/><ellipse cx="11" cy="-31" rx="6" ry="5" fill="${c}"/>`;
 const head = (c, ol, r = 22) => `<circle cx="0" cy="-58" r="${r}" fill="${c}"${ol ? ` stroke="${ol}" stroke-width="1.5"` : ''}/>`;
 const tail = (d, c, w = 7) => `<g class="tail"><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/></g>`;
 const snout = (c, ny = -54, nc = '#16161f') => `<ellipse cx="0" cy="-51" rx="9" ry="6.5" fill="${c}"/><ellipse cx="0" cy="${ny}" rx="3.2" ry="2.3" fill="${nc}"/>` + MO;
 const P = s => PM(s);
 let s = '';
 switch (id) {
  case 'cat': { const b = '#ff9f43'; s = tail('M20 -16 Q46 -16 42 -42 Q40 -52 31 -49', b) + body(b, '#ffe1c0') + feet('#f08a2a') + paws(b) + head(b) + P(`<path d="M-20 -68 L-17 -88 L-4 -77Z" fill="${b}"/><path d="M-17 -72 L-15 -82 L-9 -77Z" fill="#ffb3c1"/>`) + `<path d="M-4 -79 L-3 -71 M0 -81 L0 -72 M4 -79 L3 -71" stroke="#e0801f" stroke-width="2.5" stroke-linecap="round"/>` + snout('#ffe1c0', -54, '#ff7f9f') + E() + CH + P(`<path d="M-10 -52 L-24 -55 M-10 -49 L-24 -47" stroke="#b0703a" stroke-width="1.2"/>`); break; }
  case 'dog': { const b = '#d3a274'; s = tail('M20 -22 Q34 -30 36 -46', b) + body(b, '#f3e1cb') + feet('#b98757') + paws(b) + head(b) + `<ellipse cx="9" cy="-63" rx="8" ry="7" fill="#a8784a"/>` + snout('#f3e1cb') + `<path d="M-3 -46.5 Q0 -38 3 -46.5Z" fill="#ff7f9f"/>` + E() + CH + P(`<path d="M-17 -74 Q-34 -72 -29 -48 Q-25 -42 -18 -50 Q-15 -62 -11 -72Z" fill="#7a4e2a"/>`); break; }
  case 'bunny': { const b = '#f6f6fa', ol = '#d8dce8'; s = P(`<ellipse cx="-9" cy="-92" rx="6.5" ry="18" fill="${b}" stroke="${ol}" stroke-width="1.5"/><ellipse cx="-9" cy="-90" rx="3" ry="12" fill="#ffb3c1"/>`) + `<circle cx="23" cy="-14" r="8" fill="#fff" stroke="${ol}" stroke-width="1.5"/>` + body(b, '#fff', ol) + feet('#eceef5') + paws(b) + head(b, ol) + snout('#fff', -54, '#ff8fb1') + `<rect x="-2.5" y="-48" width="5" height="4.5" rx="1" fill="#fff" stroke="${ol}"/>` + E() + CH; break; }
  case 'hamster': { const b = '#e8b26a'; s = body(b, '#fff6e8') + feet('#f5c8a0') + head(b) + P(`<circle cx="-15" cy="-77" r="6.5" fill="${b}"/><circle cx="-15" cy="-77" r="3.5" fill="#ffb3c1"/>`) + `<circle cx="-12" cy="-51" r="8" fill="#fff6e8"/><circle cx="12" cy="-51" r="8" fill="#fff6e8"/><ellipse cx="0" cy="-55" rx="2.5" ry="1.8" fill="#ff8fb1"/>` + MO + E(-62, 8) + CH + `<ellipse cx="0" cy="-32" rx="3.5" ry="5.5" fill="#6b4a2a"/>` + paws('#f5c8a0'); break; }
  case 'duck': { const b = '#ffd84a'; s = body(b, '#fff0a0') + `<ellipse cx="-12" cy="-2" rx="10" ry="4" fill="#ff9f1c"/><ellipse cx="12" cy="-2" rx="10" ry="4" fill="#ff9f1c"/>` + P(`<path d="M-24 -32 Q-32 -16 -18 -8 Q-20 -22 -18 -34Z" fill="#f0c020"/>`) + head(b) + `<path d="M-2 -80 Q0 -94 8 -86 Q4 -88 0 -80Z" fill="${b}"/><ellipse cx="0" cy="-50" rx="11" ry="5.5" fill="#ff9f1c"/><path d="M-9 -50 H9" stroke="#d97a00" stroke-width="1.5"/>` + E() + CH; break; }
  case 'frog': { const b = '#5cc45a'; s = body(b, '#c9f0a6') + `<ellipse cx="-14" cy="-3" rx="11" ry="5" fill="#46a844"/><ellipse cx="14" cy="-3" rx="11" ry="5" fill="#46a844"/>` + paws('#46a844') + `<ellipse cx="0" cy="-56" rx="26" ry="18" fill="${b}"/>` + P(`<circle cx="-12" cy="-72" r="9.5" fill="${b}"/><circle cx="-12" cy="-72" r="6.5" fill="#fff"/><circle cx="-11" cy="-71" r="3.6" fill="#16161f"/><circle cx="-10" cy="-73" r="1.2" fill="#fff"/>`) + `<path d="M-15 -52 Q0 -40 15 -52" stroke="#2f7a2e" stroke-width="2.5" fill="none" stroke-linecap="round"/>` + `<circle cx="-18" cy="-52" r="4" fill="#ff8fa3" opacity=".5"/><circle cx="18" cy="-52" r="4" fill="#ff8fa3" opacity=".5"/>`; break; }
  case 'pig': { const b = '#ffa8c5'; s = `<g class="tail"><path d="M22 -20 q9 -2 7 -9 q-3 -5 -7 0 q-2 6 6 7" stroke="${b}" stroke-width="3" fill="none"/></g>` + body(b, '#ffd0e0') + feet('#f08fb0') + paws(b) + head(b) + P(`<path d="M-18 -72 L-26 -88 L-6 -79Z" fill="#f08fb0"/>`) + `<ellipse cx="0" cy="-52" rx="10" ry="7.5" fill="#ff8fb1"/><ellipse cx="-3.5" cy="-52" rx="2" ry="3" fill="#c2577a"/><ellipse cx="3.5" cy="-52" rx="2" ry="3" fill="#c2577a"/>` + E(-62) + CH; break; }
  case 'turtle': { const g = '#9ad66b'; s = `<ellipse cx="-20" cy="-4" rx="8" ry="5" fill="${g}"/><ellipse cx="20" cy="-4" rx="8" ry="5" fill="${g}"/><rect x="-7" y="-50" width="14" height="16" fill="${g}"/>` + head(g, null, 19) + `<path d="M-32 -8 Q-32 -50 0 -50 Q32 -50 32 -8Z" fill="#3e9b4f"/><path d="M-12 -40 L12 -40 L18 -26 L12 -12 L-12 -12 L-18 -26Z" fill="none" stroke="#6fc27a" stroke-width="2.5"/><path d="M-12 -40 L-22 -36 M12 -40 L22 -36 M-18 -26 L-30 -24 M18 -26 L30 -24" stroke="#6fc27a" stroke-width="2.5"/><rect x="-34" y="-12" width="68" height="8" rx="4" fill="#2f7a3c"/>` + E(-62, 7) + CH + MO; break; }
  case 'bear': { const b = '#9a6a3f'; s = body(b, '#d9b48a') + feet('#7d5330') + paws(b) + P(`<circle cx="-16" cy="-76" r="8.5" fill="${b}"/><circle cx="-16" cy="-76" r="4.5" fill="#d9b48a"/>`) + head(b) + snout('#d9b48a') + E() + CH; break; }
  case 'fox': { const b = '#f07a2a'; s = `<g class="tail"><path d="M18 -14 Q52 -8 54 -42 Q42 -30 22 -32Z" fill="${b}"/><path d="M50 -32 Q55 -38 54 -42 Q46 -38 43 -34Z" fill="#fff"/></g>` + body(b, '#fff') + feet('#3a2a2a') + paws(b) + head(b) + P(`<path d="M-20 -68 L-18 -90 L-4 -77Z" fill="${b}"/><path d="M-19.5 -82 L-18 -90 L-14 -84Z" fill="#3a2a2a"/>`) + `<path d="M-22 -56 Q-10 -46 0 -50 Q10 -46 22 -56 Q16 -38 0 -38 Q-16 -38 -22 -56Z" fill="#fff"/><ellipse cx="0" cy="-53" rx="3.2" ry="2.3" fill="#16161f"/>` + MO + E(-61) + CH; break; }
  case 'penguin': { const b = '#24324f'; s = P(`<path d="M-24 -34 Q-36 -22 -28 -10 Q-22 -20 -20 -32Z" fill="${b}"/>`) + `<ellipse cx="0" cy="-26" rx="25" ry="25" fill="${b}"/><ellipse cx="0" cy="-22" rx="18" ry="19" fill="#fff"/><ellipse cx="-11" cy="-2" rx="9" ry="4" fill="#ff9f1c"/><ellipse cx="11" cy="-2" rx="9" ry="4" fill="#ff9f1c"/>` + head(b) + `<path d="M-17 -56 Q-13 -76 0 -65 Q13 -76 17 -56 Q15 -40 0 -40 Q-15 -40 -17 -56Z" fill="#fff"/><path d="M-5 -54 L5 -54 L0 -47Z" fill="#ff9f1c"/>` + E(-60, 7) + CH; break; }
  case 'owl': { const b = '#8b5e3c'; s = body(b, '#e8d2b0') + `<path d="M-6 -28 l3 3 l3 -3 M0 -20 l3 3 l3 -3 M-8 -14 l3 3 l3 -3" stroke="#b08a60" stroke-width="1.5" fill="none"/>` + P(`<path d="M-24 -32 Q-32 -12 -16 -6 Q-20 -20 -18 -34Z" fill="#6e4a2e"/>`) + feet('#ff9f1c') + head(b) + P(`<path d="M-20 -70 L-24 -88 L-8 -77Z" fill="${b}"/>`) + `<circle cx="-9" cy="-60" r="9" fill="#fff3d6"/><circle cx="9" cy="-60" r="9" fill="#fff3d6"/>` + E(-60, 9) + `<path d="M-3.5 -53 L3.5 -53 L0 -46Z" fill="#ff9f1c"/>`; break; }
  case 'koala': { const b = '#a9adb8'; s = body(b, '#e6e8ee') + feet('#8e93a0') + paws(b) + P(`<circle cx="-22" cy="-70" r="12" fill="${b}"/><circle cx="-22" cy="-70" r="7" fill="#f2f2f7"/>`) + head(b) + `<ellipse cx="0" cy="-54" rx="6.5" ry="8" fill="#3a3a44"/><path d="M-3 -44 Q0 -42 3 -44" stroke="#3a3a44" stroke-width="1.5" fill="none"/>` + E(-62, 10) + CH; break; }
  case 'monkey': { const b = '#8a5a36'; s = tail('M20 -12 Q52 -10 48 -40 Q46 -54 36 -48', b, 4.5) + body(b, '#f0c9a0') + feet('#6e4426') + paws(b) + P(`<circle cx="-22" cy="-58" r="8.5" fill="${b}"/><circle cx="-22" cy="-58" r="5" fill="#f0c9a0"/>`) + head(b) + `<path d="M-15 -60 Q-15 -74 -6 -72 Q0 -67 6 -72 Q15 -74 15 -60 Q18 -42 0 -40 Q-18 -42 -15 -60Z" fill="#f0c9a0"/><ellipse cx="-2" cy="-52" rx="1.5" ry="1.2" fill="#16161f"/><ellipse cx="2" cy="-52" rx="1.5" ry="1.2" fill="#16161f"/>` + MO + E(-61, 6.5) + CH; break; }
  case 'panda': { s = body('#fafafa', '#ffffff', '#d8dce8') + feet('#2a2a33') + paws('#2a2a33') + P(`<circle cx="-16" cy="-77" r="8.5" fill="#2a2a33"/>`) + head('#fafafa', '#d8dce8') + P(`<ellipse cx="-9" cy="-59" rx="6.5" ry="8" transform="rotate(-20 -9 -59)" fill="#2a2a33"/><circle cx="-8" cy="-60" r="3.6" fill="#fff"/><circle cx="-8" cy="-60" r="2.3" fill="#16161f"/>`) + `<ellipse cx="0" cy="-51" rx="3.2" ry="2.3" fill="#16161f"/>` + MO + CH; break; }
  case 'lion': { const b = '#f2b441'; s = tail('M20 -16 Q44 -14 46 -34', b, 5) + `<circle cx="47" cy="-36" r="6" fill="#c8742a"/>` + `<circle cx="0" cy="-58" r="30" fill="#c8742a"/>` + Array.from({length: 12}, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 28).toFixed(1)}" cy="${(-58 + Math.sin(a) * 28).toFixed(1)}" r="8" fill="#c8742a"/>`; }).join('') + body(b, '#fbe3a5') + feet('#d99a2a') + paws(b) + P(`<circle cx="-15" cy="-76" r="6" fill="${b}"/>`) + head(b) + snout('#fbe3a5', -54, '#7a3e1e') + E() + CH; break; }
  case 'dino': { const b = '#45b7a8'; s = `<g class="tail"><path d="M18 -10 Q52 -6 60 -26 Q42 -20 20 -28Z" fill="${b}"/><path d="M32 -16 l4 -8 l3 7 M44 -18 l4 -7 l2 7" stroke="#ff9f43" stroke-width="3" fill="none"/></g>` + body(b, '#bdece4') + feet('#35968a') + paws(b) + head(b) + `<path d="M-14 -76 L-10 -86 L-6 -78 L0 -90 L6 -78 L10 -86 L14 -76Z" fill="#ff9f43"/><path d="M-14 -50 Q0 -40 14 -50" stroke="#1d6b62" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="-3" cy="-56" r="1.4" fill="#1d6b62"/><circle cx="3" cy="-56" r="1.4" fill="#1d6b62"/>` + E(-63) + CH; break; }
  case 'unicorn': { const b = '#fff6fb', ol = '#ecd6ea'; s = `<g class="tail">${RAINBOW.slice(0, 4).map((c, i) => `<path d="M20 ${-18 + i * 3} Q${44 + i * 2} ${-12 + i * 3} ${42 + i * 3} ${-40 + i * 4}" stroke="${c}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`).join('')}</g>` + body(b, '#fff', ol) + feet('#ffd84a') + paws(b) + head(b, ol) + P(`<path d="M-18 -70 L-16 -88 L-5 -78Z" fill="${b}" stroke="${ol}"/><path d="M-15.5 -74 L-15 -83 L-9 -78Z" fill="#ffc1d6"/>`) + [['#ff7fb5', -20, -72], ['#ffd84a', -24, -60], ['#7fe0c0', -23, -48], ['#c9a7ff', -8, -80], ['#7fc8ff', -14, -78]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`).join('') + `<path d="M-5 -78 L0 -106 L5 -78Z" fill="#ffd84a"/><path d="M-3.5 -86 L3.5 -88 M-2.5 -94 L2.5 -96" stroke="#e09b12" stroke-width="1.8"/>` + snout('#ffe4f0', -54, '#ff8fb1') + E() + CH; break; }
  case 'robot': { const b = '#c9d3e6', ol = '#8a97b2'; s = `<g class="tail"><path d="M20 -16 Q34 -20 36 -34" stroke="${ol}" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="36" cy="-36" r="4" fill="#ff5a5f"/></g><rect x="-24" y="-44" width="48" height="40" rx="12" fill="${b}" stroke="${ol}" stroke-width="2"/><rect x="-13" y="-36" width="26" height="20" rx="4" fill="#1b2440"/><text x="0" y="-21" text-anchor="middle" font-size="12" font-weight="800" fill="#7fffd4" font-family="Baloo 2,Arial" class="lite">2+2</text>` + `<rect x="-20" y="-8" width="12" height="8" rx="3" fill="${ol}"/><rect x="8" y="-8" width="12" height="8" rx="3" fill="${ol}"/>` + P(`<rect x="-30" y="-76" width="10" height="18" rx="4" fill="#7b61ff"/>`) + `<rect x="-22" y="-80" width="44" height="36" rx="12" fill="${b}" stroke="${ol}" stroke-width="2"/><rect x="-16" y="-72" width="32" height="18" rx="7" fill="#1b2440"/><g class="peye"><rect x="-11" y="-68" width="7" height="9" rx="3" fill="#7fffd4"/><rect x="4" y="-68" width="7" height="9" rx="3" fill="#7fffd4"/></g><path d="M-5 -51 Q0 -47 5 -51" stroke="${ol}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M0 -80 V-92" stroke="${ol}" stroke-width="3"/><circle cx="0" cy="-95" r="5" fill="#ffd84a" class="lite"/>`; break; }
  case 'phoenix': { const wing = `<path d="M-14 -40 C-30 -56 -44 -66 -58 -90 C-54 -76 -56 -70 -64 -64 C-54 -62 -52 -58 -62 -48 C-50 -50 -46 -46 -52 -36 C-40 -38 -30 -30 -16 -24Z" fill="#ff5a3c"/><path d="M-16 -38 C-28 -50 -38 -58 -46 -74 C-44 -64 -46 -60 -52 -54 C-44 -53 -42 -49 -48 -42 C-38 -42 -28 -34 -16 -28Z" fill="#ffb43c"/><path d="M-18 -36 C-26 -44 -32 -50 -36 -60 C-34 -52 -36 -48 -38 -44 C-30 -42 -24 -36 -18 -32Z" fill="#fff3a8"/>`;
   s = `<g class="twinkle"><circle cx="0" cy="-46" r="46" fill="#ffd84a" opacity=".16"/></g><g class="wl">${wing}</g><g class="wr"><g transform="scale(-1 1)">${wing}</g></g>` + `<g class="tail">${[['#7b61ff', 50, -6], ['#1ea6e8', 54, -20], ['#2fb36b', 52, -34], ['#ffd84a', 46, -46], ['#ff5a3c', 38, -56]].map(([c, x, y]) => `<path d="M14 -16 Q${x - 10} ${y + 16} ${x} ${y}" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="${x}" cy="${y}" rx="5" ry="7" fill="${c}" transform="rotate(40 ${x} ${y})"/>`).join('')}</g>` + body('#ff6a3d', '#ffd84a') + `<path d="M-8 -26 Q0 -20 8 -26 M-8 -18 Q0 -12 8 -18" stroke="#ff9f43" stroke-width="2" fill="none"/>` + feet('#ffb43c') + head('#ff6a3d') + `<g class="twinkle"><path d="M-8 -78 Q-14 -96 -4 -104 Q-6 -92 0 -88 Q2 -100 10 -106 Q8 -94 12 -84 Q18 -94 22 -92 Q14 -84 10 -76Z" fill="#ffd84a"/></g><path d="M-6 -80 Q-8 -92 -2 -98 Q0 -88 4 -84 Q8 -92 12 -94 Q10 -84 6 -78Z" fill="#ff3d5a"/>` + `<ellipse cx="0" cy="-58" rx="15" ry="12" fill="#ffd84a" opacity=".35"/><path d="M-5 -52 L0 -44 L5 -52Z" fill="#ffc83d" stroke="#e09b12" stroke-width="1.2" stroke-linejoin="round"/>` + E(-60) + CH + `<g class="twinkle">${[[-34, -18], [30, -76], [-28, -96], [40, -30]].map(([x, y]) => star(x, y, 4, '#fff6c2')).join('')}</g>`; break; }
  case 'dragon': { const b = '#5ec26a'; s = `<g class="wl">${`<path d="M-18 -40 L-50 -66 L-46 -50 L-58 -46 L-46 -38 L-52 -28 L-20 -26Z" fill="#9a7bff" stroke="#6b4fd0" stroke-width="1.5" stroke-linejoin="round"/>`}</g><g class="wr"><g transform="scale(-1 1)"><path d="M-18 -40 L-50 -66 L-46 -50 L-58 -46 L-46 -38 L-52 -28 L-20 -26Z" fill="#9a7bff" stroke="#6b4fd0" stroke-width="1.5" stroke-linejoin="round"/></g></g>` + `<g class="tail"><path d="M20 -14 Q46 -8 48 -32" stroke="${b}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M42 -32 L56 -42 L54 -24Z" fill="#9a7bff"/></g>` + body(b, '#ffe58a') + `<path d="M-12 -30 H12 M-14 -22 H14 M-12 -14 H12" stroke="#e6c64a" stroke-width="1.5"/>` + feet('#48a654') + paws(b) + P(`<path d="M-12 -76 L-18 -94 L-5 -79Z" fill="#ffd84a"/>`) + head(b) + `<ellipse cx="0" cy="-51" rx="10" ry="7" fill="#8fdc96"/><circle cx="-3" cy="-53" r="1.4" fill="#2d6b33"/><circle cx="3" cy="-53" r="1.4" fill="#2d6b33"/>` + MO + E(-62) + CH; break; }
 }
 return `<g class="pidle">${s}</g>`;
}

/* ---------- places (480 x 300) ---------- */
const sky = (u, a, b) => `<defs><linearGradient id="${u}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="480" height="300" fill="url(#${u}g)"/>`;
const cloud = (x, y, s = 1, c = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="34" ry="13" fill="${c}"/><ellipse cx="-12" cy="-9" rx="16" ry="12" fill="${c}"/><ellipse cx="10" cy="-12" rx="19" ry="15" fill="${c}"/></g>`;
const sun = (x, y, c = '#ffd84a') => `<circle cx="${x}" cy="${y}" r="46" fill="#fff6c2" opacity=".45"/><circle cx="${x}" cy="${y}" r="30" fill="${c}"/>`;
const pine = (x, y, s, c = '#2f7a5a') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-10" width="8" height="12" fill="#6b4a2a"/><path d="M-22 -8 L0 -40 L22 -8Z M-18 -26 L0 -56 L18 -26Z M-13 -42 L0 -68 L13 -42Z" fill="${c}"/></g>`;
// Scenery stays behind every earned house, pet and decoration.
function wildflowers() {
 return [16,48,82,220,305,390,440,468].map((x,i) =>
  `<g transform="translate(${x} ${248+i*19%40}) scale(${.6+i%3*.15})">
   <path d="M0 10 Q-12 10 -13 2 Q-3 1 0 10 Q2 3 10 4 Q10 12 0 12" fill="#399446"/>
   <path d="M0 12V0" stroke="#399446" stroke-width="3"/>
   <path d="M0 0h.1M-5 0h.1M5 0h.1M0 -5h.1M0 5h.1" stroke="${i%2?'#fffdf4':'#ff8da4'}" stroke-width="9" stroke-linecap="round"/>
   <circle r="4" fill="#ffbf29"/></g>`).join('');
}
const PLACE = {
 meadow: u => sky(u, '#52c8ff', '#e7fbff') + sun(412, 56) + `<g class="drift">${cloud(90, 60)}${cloud(250, 40, .8)}${cloud(330, 84, .6)}</g><path d="M0 202 Q90 150 190 192 Q290 140 380 184 Q430 162 480 176 V300 H0Z" fill="#bfe8a0"/><path d="M0 226 Q120 196 240 222 Q360 198 480 218 V300 H0Z" fill="#94d66e"/><path d="M0 226 Q125 250 270 224 T480 231 V300 H0Z" fill="#74cb54"/>
 <path d="M366 193 Q290 209 365 226 T312 300 H402 Q459 247 378 223 T371 193" fill="#ffe3a3"/>
 <g fill="#469e58"><circle cx="3" cy="213" r="42"/><circle cx="43" cy="218" r="25"/><circle cx="469" cy="208" r="35"/><circle cx="435" cy="220" r="19"/></g>
 <path fill="#67bd50" d="M0 214 Q42 211 95 248 L0 266 M480 221 Q443 218 410 250 L480 261"/>
 ${wildflowers()}` + [30, 120, 210, 330, 420, 460, 180, 260].map((x, i) => `<path d="M${x} ${256 + (i % 3) * 14} l3 -8 l3 8 l3 -6" stroke="#4fa838" stroke-width="2" fill="none"/>`).join(''),
 beach: u => sky(u, '#5fc6f5', '#c9f0ff') + sun(410, 54) + `<g class="drift">${cloud(120, 56, .9)}${cloud(300, 40, .7)}</g><rect y="168" width="480" height="70" fill="#1ea6e8"/><rect y="168" width="480" height="18" fill="#5fd0f0"/><g class="wave"><path d="M0 192 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#bdeaff" stroke-width="3" fill="none"/><path d="M-20 212 q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#bdeaff" stroke-width="2.5" fill="none" opacity=".7"/></g><path d="M0 232 Q240 218 480 232 V300 H0Z" fill="#f3d48b"/><path d="M0 236 Q240 224 480 236 L480 242 Q240 230 0 242Z" fill="#e2bd6d"/><path d="M60 280 l6 -6 l6 6Z" fill="#ff9fb0"/><circle cx="420" cy="284" r="4" fill="#fff"/><path d="M200 290 q6 -8 12 0" stroke="#e08a4a" stroke-width="3" fill="none"/>`,
 autumn: u => sky(u, '#ffc993', '#fff0dc') + sun(400, 70, '#ff9f43') + `<path d="M0 206 Q100 160 220 200 Q330 166 480 196 V300 H0Z" fill="#f3c08a"/>` + [[150, 196, '#e8613c'], [210, 200, '#ffb43c'], [440, 198, '#d9452a']].map(([x, y, c]) => `<rect x="${x - 4}" y="${y - 10}" width="8" height="30" fill="#7a4a2a"/><circle cx="${x}" cy="${y - 20}" r="22" fill="${c}"/>`).join('') + `<rect y="232" width="480" height="68" fill="#b8a24a"/><path d="M0 232 H480" stroke="#cdb85c" stroke-width="3"/>` + [[40, 262, '#e8613c'], [140, 280, '#ffb43c'], [250, 268, '#d9452a'], [330, 288, '#ffb43c'], [460, 270, '#e8613c']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="${c}" transform="rotate(30 ${x} ${y})"/>`).join('') + `<g class="leaf"><ellipse cx="120" cy="80" rx="5" ry="3" fill="#e8613c"/><ellipse cx="260" cy="120" rx="5" ry="3" fill="#ffb43c"/><ellipse cx="360" cy="60" rx="5" ry="3" fill="#d9452a"/></g>`,
 snow: u => sky(u, '#a3d4ff', '#eef8ff') + `<path d="M-20 222 L90 104 L200 222Z" fill="#d3e4f4"/><path d="M68 128 L90 104 L112 128 L101 124 L90 136 L79 124Z" fill="#fff"/><path d="M160 222 L300 84 L440 222Z" fill="#bcd3ea"/><path d="M274 110 L300 84 L326 110 L313 106 L300 120 L287 106Z" fill="#fff"/>` + pine(30, 236, 1) + pine(200, 236, .8) + pine(250, 236, 1.1, '#2a6b4f') + `<rect y="232" width="480" height="68" fill="#f7fbff"/><path d="M0 232 Q240 222 480 232" stroke="#dbe9f6" stroke-width="4" fill="none"/><g class="flurry">${[[30, 30], [120, 60], [210, 24], [300, 70], [370, 34], [60, 150], [350, 140], [440, 100], [160, 120], [260, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('')}</g>`,
 jungle: u => sky(u, '#bfeac0', '#effbe3') + circ([[40, 150, 50], [130, 130, 56], [240, 140, 54], [350, 126, 60], [450, 148, 50]], '#94d48a') + `<rect y="226" width="480" height="74" fill="#3f8f3a"/><path d="M0 226 Q240 214 480 226" stroke="#5aa84c" stroke-width="5" fill="none"/>` + [[0, 0], [480, 1]].map(([x, f]) => `<g transform="translate(${x} 0) scale(${f ? -1 : 1} 1)"><path d="M0 40 Q60 60 70 120 Q30 90 0 100Z" fill="#2f8a3a"/><path d="M0 150 Q50 150 72 200 Q30 186 0 196Z" fill="#3fae49"/></g>`).join('') + `<g class="sway"><path d="M190 0 Q186 50 200 96" stroke="#2f7a3a" stroke-width="4" fill="none"/><ellipse cx="196" cy="60" rx="9" ry="5" fill="#3fae49"/><ellipse cx="190" cy="84" rx="9" ry="5" fill="#3fae49"/></g>` + flower(120, 250, 5, '#ff5a8a') + flower(420, 260, 5, '#ff9f43') + `<path d="M40 280 Q50 250 60 280 M54 280 Q66 256 72 280" stroke="#2f7a3a" stroke-width="4" fill="none"/>`,
 candy: u => sky(u, '#ffbfe1', '#fff0f8') + `<g class="drift">${cloud(90, 56, 1, '#ffe0f0')}${cloud(260, 40, .8, '#d6f0ff')}${cloud(360, 80, .7, '#fff6c2')}</g><path d="M0 214 Q110 176 220 206 Q330 180 480 202 V300 H0Z" fill="#ffd2ea"/><rect y="232" width="480" height="68" fill="#ff9fcf"/><path d="M0 232 Q20 240 40 232 T80 232 T120 232 T160 232 T200 232 T240 232 T280 232 T320 232 T360 232 T400 232 T440 232 T480 232" stroke="#fff" stroke-width="5" fill="none"/>` + [[30, '#7b61ff'], [455, '#2fb36b'], [200, '#ff9f43']].map(([x, c]) => `<rect x="${x - 2.5}" y="168" width="5" height="66" fill="#fff"/><circle cx="${x}" cy="164" r="20" fill="${c}"/><path d="M${x} 164 m-11 0 a11 11 0 1 1 11 11 a7 7 0 1 1 -7 -7" stroke="#fff" stroke-width="3" fill="none"/>`).join('') + Array.from({length: 18}, (_, i) => `<rect x="${(i * 53) % 470}" y="${246 + (i * 17) % 48}" width="8" height="3" rx="1.5" fill="${RAINBOW[i % 6]}" transform="rotate(${(i * 40) % 180} ${(i * 53) % 470} ${246 + (i * 17) % 48})"/>`).join(''),
 sea: u => sky(u, '#7fd6ff', '#1660b0') + `<path d="M60 0 L110 0 L60 230 L20 230Z M240 0 L280 0 L250 230 L210 230Z" fill="#fff" opacity=".12"/><g class="swim"><path d="M60 100 q14 -10 28 0 q-14 10 -28 0Z M88 100 l10 -7 v14Z" fill="#ff9f43"/><path d="M300 70 q12 -8 24 0 q-12 8 -24 0Z M324 70 l8 -6 v12Z" fill="#ffd84a"/></g><path d="M0 240 Q240 226 480 240 V300 H0Z" fill="#f0d690"/>` + [20, 150, 230, 460].map(x => `<g class="sway"><path d="M${x} 244 Q${x - 12} 210 ${x} 180 Q${x + 12} 150 ${x} 120" stroke="#2fb36b" stroke-width="7" fill="none" stroke-linecap="round"/></g>`).join('') + `<path d="M180 250 Q176 226 186 214 M186 230 Q196 220 198 206 M182 236 Q170 226 168 214" stroke="#ff7a9a" stroke-width="7" fill="none" stroke-linecap="round"/><g class="bub">${[[100, 200], [110, 170], [340, 190], [352, 150], [420, 120]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4 + i % 3}" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`).join('')}</g>`,
 numland: u => sky(u, '#8fd3ff', '#f4ecff') + `<path d="M40 150 Q240 -30 440 150" stroke="#fff" stroke-width="40" fill="none" opacity=".25"/>` + RAINBOW.map((c, i) => `<path d="M${60 + i * 10} 170 Q240 ${10 + i * 12} ${420 - i * 10} 170" stroke="${c}" stroke-width="10" fill="none" opacity=".75"/>`).join('') + `<g class="drift">${cloud(70, 60, .8)}${cloud(400, 44, .7)}</g><g class="floaty">${[['1', 40, 110, '#ff5a5f'], ['+', 130, 80, '#7b61ff'], ['7', 350, 96, '#2fb36b'], ['=', 440, 120, '#ff9f43'], ['3', 220, 40, '#1ea6e8'], ['×', 300, 40, '#ff7fb5']].map(([t, x, y, c]) => `<text x="${x}" y="${y}" font-size="30" font-weight="800" fill="${c}" stroke="#fff" stroke-width="3" paint-order="stroke" font-family="Baloo 2,Arial" text-anchor="middle">${t}</text>`).join('')}</g><path d="M0 214 Q120 180 240 210 Q360 182 480 206 V300 H0Z" fill="#b9f0c2"/><rect y="236" width="480" height="64" fill="#7fd98a"/>` + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<rect x="${i * 40}" y="${i % 2 ? 248 : 244}" width="40" height="${i % 2 ? 14 : 18}" fill="${RAINBOW[i % 6]}" opacity=".9"/><text x="${i * 40 + 20}" y="${i % 2 ? 259 : 258}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="Baloo 2,Arial">${i}</text>`).join('') + `<path d="M0 262 H480" stroke="#fff" stroke-width="2" opacity=".6"/>` + [[60, 284], [200, 290], [330, 282], [440, 292]].map(([x, y]) => flower(x, y, 4, '#ff7fb5')).join(''),
 space: u => sky(u, '#0b1035', '#3a2378') + `<g class="tw">${Array.from({length: 50}, (_, i) => `<circle cx="${(i * 97) % 480}" cy="${(i * 53) % 220}" r="${i % 4 ? 1 : 2}" fill="#fff"/>`).join('')}</g><circle cx="90" cy="70" r="30" fill="#ff9f43"/><path d="M70 56 Q90 62 110 54 M66 78 Q90 84 114 76" stroke="#e07a20" stroke-width="4" fill="none"/><ellipse cx="90" cy="70" rx="50" ry="10" fill="none" stroke="#ffd84a" stroke-width="4"/><circle cx="400" cy="50" r="18" fill="#1ea6e8"/><path d="M390 42 Q396 50 392 58 M404 40 Q410 48 408 58" stroke="#2fb36b" stroke-width="6" fill="none"/><path d="M0 236 Q120 224 240 236 Q360 224 480 236 V300 H0Z" fill="#b9b4c9"/>` + [[60, 262, 22], [200, 284, 16], [330, 270, 26], [450, 290, 12]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .3}" fill="#9a94ad"/>`).join('')
};
const circ2 = circ;

/* ---------- homes (x 300..470, ground 240) ---------- */
const HOME = {
 tent: () => `<path d="M300 240 L385 128 L470 240Z" fill="#ff7a59"/><path d="M385 128 L470 240 L432 240Z" fill="#d95b3d"/><path d="M385 128 L385 118" stroke="#6b3e1f" stroke-width="4"/><path d="M385 118 L404 124 L385 130" fill="#ffd84a"/><path d="M362 240 L385 176 L408 240Z" fill="#5b2a1a"/><path class="door" data-x="385" d="M385 176 L408 240 L392 240Z" fill="#ff9f7f"/><path d="M300 240 L290 246 M470 240 L480 246" stroke="#6b3e1f" stroke-width="3"/>`,
 igloo: () => `<path d="M302 240 Q302 140 385 140 Q468 140 468 240Z" fill="#f4fbff" stroke="#cfe2f3" stroke-width="3"/>` + [170, 200].map(y => `<path d="M${y === 170 ? 318 : 306} ${y} Q385 ${y - 10} ${y === 170 ? 452 : 464} ${y}" stroke="#cfe2f3" stroke-width="3" fill="none"/>`).join('') + `<path d="M350 140 L346 170 M420 142 L424 170 M330 172 L326 200 M385 170 L385 200 M440 172 L444 200" stroke="#cfe2f3" stroke-width="3"/><path d="M360 240 L360 206 Q385 184 410 206 L410 240Z" fill="#e6f2fb" stroke="#cfe2f3" stroke-width="3"/><path class="door" data-x="372" d="M372 240 V214 Q385 202 398 214 V240Z" fill="#2b4a6e"/><circle class="win" cx="430" cy="186" r="9" fill="#bde7ff" stroke="#cfe2f3" stroke-width="3"/>`,
 cabin: () => `<rect x="426" y="112" width="18" height="44" fill="#7a7a86"/><g class="smoke" opacity="0"><circle cx="436" cy="98" r="8" fill="#fff"/><circle cx="446" cy="82" r="10" fill="#fff"/></g><rect x="312" y="170" width="146" height="70" fill="#a86d35"/>` + [182, 196, 210, 224].map(y => `<path d="M312 ${y} H458" stroke="#8a5a2b" stroke-width="2.5"/>`).join('') + `<path d="M296 176 L385 112 L474 176Z" fill="#6b3e1f"/><path d="M385 112 L474 176 L450 176Z" fill="#5a3318"/><rect class="door" data-x="370" x="370" y="196" width="30" height="44" fill="#5b2a1a"/><circle cx="394" cy="220" r="2.5" fill="#ffc83d"/><rect class="win" x="326" y="188" width="28" height="22" fill="#bde7ff" stroke="#5b2a1a" stroke-width="3"/><rect class="win" x="416" y="188" width="28" height="22" fill="#bde7ff" stroke="#5b2a1a" stroke-width="3"/><path d="M340 188 V210 M326 199 H354 M430 188 V210 M416 199 H444" stroke="#5b2a1a" stroke-width="2"/>`,
 home: () => `<rect x="426" y="102" width="18" height="44" fill="#b23a3a"/><g class="smoke" opacity="0"><circle cx="436" cy="88" r="8" fill="#fff"/><circle cx="446" cy="72" r="10" fill="#fff"/></g><rect x="312" y="158" width="146" height="82" fill="#fff4dc" stroke="#e8d3a8" stroke-width="2"/><path d="M298 166 L385 98 L472 166Z" fill="#e8413c"/><path d="M385 98 L472 166 L446 166Z" fill="#b92e2a"/><rect class="door" data-x="370" x="370" y="190" width="30" height="50" rx="4" fill="#2f8fe8"/><circle cx="394" cy="216" r="2.5" fill="#ffc83d"/><rect class="win" x="324" y="176" width="32" height="28" fill="#bde7ff" stroke="#fff" stroke-width="3"/><rect class="win" x="414" y="176" width="32" height="28" fill="#bde7ff" stroke="#fff" stroke-width="3"/><circle class="win" cx="385" cy="136" r="11" fill="#bde7ff" stroke="#fff" stroke-width="3"/><rect x="322" y="204" width="36" height="8" rx="2" fill="#a86d35"/><rect x="412" y="204" width="36" height="8" rx="2" fill="#a86d35"/>` + [328, 340, 352, 418, 430, 442].map((x, i) => `<circle cx="${x}" cy="203" r="4" fill="${['#ff5a8a', '#ffd84a', '#ff9f43'][i % 3]}"/>`).join(''),
 treehouse: () => circ([[340, 96, 44], [386, 70, 50], [434, 98, 44]], '#3fae49') + circ([[360, 60, 20], [416, 60, 20]], '#4fc45a') + `<path d="M370 240 Q362 190 372 150 L398 150 Q408 190 400 240Z" fill="#8a5a2b"/><path d="M370 240 Q356 238 350 244 M400 240 Q414 238 420 244" stroke="#8a5a2b" stroke-width="6"/><rect x="318" y="146" width="134" height="10" rx="3" fill="#6b3e1f"/><rect x="336" y="104" width="98" height="44" fill="#e0a35a"/><path d="M326 108 L385 74 L444 108Z" fill="#c0392b"/><rect class="door" data-x="376" x="376" y="116" width="22" height="32" fill="#6b3e1f"/><rect class="win" x="348" y="116" width="18" height="16" fill="#bde7ff" stroke="#6b3e1f" stroke-width="2.5"/><rect class="win" x="408" y="116" width="18" height="16" fill="#bde7ff" stroke="#6b3e1f" stroke-width="2.5"/><path d="M432 156 V240 M450 156 V240" stroke="#a86d35" stroke-width="4"/>` + [170, 190, 210, 230].map(y => `<path d="M432 ${y} H450" stroke="#a86d35" stroke-width="4"/>`).join(''),
 castle: () => `<rect x="318" y="150" width="134" height="90" fill="#c9cfe0"/><rect x="300" y="110" width="40" height="130" fill="#b3bad0"/><rect x="430" y="110" width="40" height="130" fill="#b3bad0"/>` + [300, 316, 332, 430, 446, 462].map(x => `<rect x="${x}" y="102" width="8" height="10" fill="#b3bad0"/>`).join('') + [340, 356, 372, 388, 404, 420].map(x => `<rect x="${x}" y="142" width="9" height="10" fill="#c9cfe0"/>`).join('') + `<path d="M296 112 L320 74 L344 112Z M426 112 L450 74 L474 112Z" fill="#7b61ff"/><g class="flagw"><path d="M320 74 V54 L340 60 L320 66" fill="#ff5a5f" stroke="#555" stroke-width="2"/></g><g class="flagw"><path d="M450 74 V54 L470 60 L450 66" fill="#ffd84a" stroke="#555" stroke-width="2"/></g><path d="M364 240 V198 Q385 176 406 198 V240Z" fill="#4a3020"/><path class="door" data-x="364" d="M364 240 V198 Q385 176 406 198 V240Z" fill="#7a4e2a"/><path d="M372 192 V240 M385 184 V240 M398 192 V240" stroke="#5a3a20" stroke-width="2.5"/><path class="win" d="M314 150 V138 Q320 128 326 138 V150Z" fill="#bde7ff"/><path class="win" d="M444 150 V138 Q450 128 456 138 V150Z" fill="#bde7ff"/><path class="win" d="M379 172 V160 Q385 150 391 160 V172Z" fill="#bde7ff"/>` + [[330, 170], [420, 200], [350, 220]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="7" rx="1" fill="#b3bad0"/>`).join('')
};

/* ---------- decorations (480 x 300); layer b = behind house, m = beside, f = in front ---------- */
const DECO = {
 rainbow: {l: 'b', vb: '110 64 260 110', d: () => `<g opacity=".85">${RAINBOW.map((c, i) => `<path d="M${120 + i * 8} 170 A ${120 - i * 8} ${100 - i * 8} 0 0 1 ${360 - i * 8} 170" stroke="${c}" stroke-width="8" fill="none"/>`).join('')}</g>`},
 balloon: {l: 'b', vb: '400 6 80 130', d: () => `<g class="floaty"><path d="M440 14 Q412 16 412 52 Q414 80 432 92 L448 92 Q466 80 468 52 Q468 16 440 14Z" fill="#ff5a5f"/><path d="M440 14 Q428 30 428 52 Q430 80 436 92 M440 14 Q452 30 452 52 Q450 80 444 92" stroke="#ffd84a" stroke-width="5" fill="none"/><path d="M434 92 L432 110 M446 92 L448 110" stroke="#6b3e1f" stroke-width="1.5"/><rect x="428" y="108" width="24" height="16" rx="3" fill="#a86d35"/></g>`},
 kite: {l: 'b', vb: '100 10 100 210', d: () => `<g class="kite"><path d="M150 24 L170 50 L150 84 L130 50Z" fill="#ff5a5f"/><path d="M150 24 L170 50 L150 50Z" fill="#ffd84a"/><path d="M130 50 L150 84 L150 50Z" fill="#1ea6e8"/><path d="M150 84 Q140 110 158 130 Q140 150 150 170" stroke="#7a7a86" stroke-width="1.5" fill="none"/><path d="M150 100 l-6 4 l6 4 M154 140 l6 -4 l-6 -4" stroke="#7b61ff" stroke-width="3" fill="none"/></g><path d="M150 84 Q120 160 74 236" stroke="#9aa5b8" stroke-width="1" fill="none"/>`},
 birds: {l: 'b', vb: '170 20 120 60', d: () => `<g class="flyby">${[[190, 40], [216, 30], [240, 50], [262, 36]].map(([x, y]) => `<path d="M${x - 8} ${y} Q${x - 4} ${y - 6} ${x} ${y} Q${x + 4} ${y - 6} ${x + 8} ${y}" stroke="#1b2440" stroke-width="2.5" fill="none" stroke-linecap="round"/>`).join('')}</g>`},
 tree: {l: 'm', vb: '-10 100 96 144', d: () => `<rect x="22" y="168" width="16" height="72" fill="#8a5a2b"/><path d="M22 238 L14 244 M38 238 L46 244" stroke="#8a5a2b" stroke-width="5"/>` + circ([[30, 146, 36], [10, 166, 22], [52, 164, 24]], '#3fae49') + circ([[22, 136, 14], [44, 146, 12]], '#56c45e') + `<g class="apples">${[[16, 150], [38, 138], [28, 170], [50, 162], [8, 172]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#e8413c"/>`).join('')}</g>`},
 fence: {l: 'm', vb: '-4 196 168 48', d: () => `<rect x="0" y="212" width="160" height="6" fill="#fff"/><rect x="0" y="226" width="160" height="6" fill="#fff"/>` + Array.from({length: 9}, (_, i) => `<path d="M${4 + i * 18} 240 V208 L${10 + i * 18} 201 L${16 + i * 18} 208 V240Z" fill="#fff" stroke="#d6e0ee" stroke-width="1.5"/>`).join('')},
 lamp: {l: 'm', vb: '274 130 44 112', d: () => `<g transform="translate(22 0)"><rect x="270" y="152" width="6" height="88" fill="#3a3f55"/><rect x="264" y="236" width="18" height="6" rx="2" fill="#3a3f55"/><path d="M262 140 L284 140 L280 156 L266 156Z" fill="#3a3f55"/><circle class="bulb" cx="273" cy="149" r="6" fill="#fff3b0"/><circle class="glow" cx="273" cy="150" r="22" fill="#ffe680" opacity="0"/></g>`},
 bushes: {l: 'm', vb: '284 206 196 40', d: () => circ([[300, 236, 16], [318, 232, 18], [336, 238, 13], [444, 234, 17], [464, 232, 18], [480, 238, 14]], '#3fae49') + circ([[312, 226, 7], [458, 224, 7]], '#56c45e') + flower(306, 232, 2.4, '#ff5a8a') + flower(470, 228, 2.4, '#ffd84a')},
 snowman: {l: 'f', vb: '4 220 72 80', d: () => `<g class="sm"><circle cx="40" cy="282" r="17" fill="#fff" stroke="#dbe6f2" stroke-width="2"/><circle cx="40" cy="254" r="13" fill="#fff" stroke="#dbe6f2" stroke-width="2"/><circle cx="36" cy="251" r="1.8" fill="#1b2440"/><circle cx="44" cy="251" r="1.8" fill="#1b2440"/><path d="M40 255 L50 258 L40 259Z" fill="#ff9f43"/><path d="M28 264 Q40 270 52 264" stroke="#e8413c" stroke-width="5" fill="none"/><circle cx="40" cy="278" r="2" fill="#1b2440"/><circle cx="40" cy="287" r="2" fill="#1b2440"/><g class="smhat"><rect x="30" y="238" width="20" height="4" fill="#1b2440"/><rect x="33" y="226" width="14" height="13" fill="#1b2440"/></g></g>`},
 mailbox: {l: 'f', vb: '70 236 46 64', d: () => `<g transform="translate(-196 0)"><rect x="284" y="262" width="6" height="36" fill="#8a5a2b"/><path d="M272 264 V250 Q272 240 286 240 Q300 240 300 250 V264Z" fill="#2f8fe8"/><rect x="272" y="258" width="28" height="6" fill="#1f6fc0"/><g class="mflag"><rect x="300" y="248" width="3" height="14" fill="#e8413c"/><rect x="300" y="248" width="9" height="6" fill="#e8413c"/></g></g>`},
 flowers: {l: 'f', vb: '296 262 94 38', d: () => `<g class="fl">${[306, 322, 338, 354, 370, 384].map((x, i) => `<path d="M${x} 296 V${280 - (i % 2) * 6}" stroke="#2f9a3a" stroke-width="3"/><ellipse cx="${x + 4}" cy="${290}" rx="5" ry="2.5" fill="#3fae49"/>` + flower(x, 278 - (i % 2) * 6, 4, ['#ff5a8a', '#ffd84a', '#c9a7ff', '#ff9f43', '#1ea6e8', '#ff7fb5'][i])).join('')}</g>`},
 pool: {l: 'f', vb: '388 264 92 36', d: () => `<ellipse cx="434" cy="286" rx="44" ry="13" fill="#ff7a59"/><ellipse cx="434" cy="283" rx="36" ry="8" fill="#4fc3f7"/><ellipse cx="422" cy="281" rx="10" ry="2" fill="#fff" opacity=".7"/><circle cx="446" cy="283" r="5" fill="#ffd84a"/><circle cx="446" cy="283" r="2" fill="#ff5a5f"/>`}
};

/* ---------- small icons for the shop ---------- */
const CROP = {hair: '24 0 152 176', top: '36 146 128 96', dress: '26 146 148 156', bottom: '40 206 120 96', shoes: '50 254 100 46', head: '10 -36 180 160', face: '40 84 120 56', neck: '62 140 76 84', back: '-2 100 204 184', hand: '112 90 88 160'};
function icon(it, look) {
 const s = it.s;
 if (CROP[s]) { const eq = Object.assign({}, look.eq, {[s]: it.id}); if (s === 'top' || s === 'bottom') eq.dress = null; if (s === 'back') return `<svg viewBox="${CROP[s]}">${char(Object.assign({}, look, {eq: {top: eq.top, bottom: eq.bottom, dress: eq.dress, back: it.id, shoes: eq.shoes}}))}</svg>`; return `<svg viewBox="${CROP[s]}">${char(Object.assign({}, look, {eq}))}</svg>`; }
 if (s === 'pet') return `<svg viewBox="${it.id === 'phoenix' ? '-68 -112 136 116' : '-46 -110 100 112'}">${pet(it.id)}</svg>`;
 if (s === 'bg') return `<svg viewBox="0 0 480 300" preserveAspectRatio="xMidYMid slice">${PLACE[it.id]('i' + (++UID))}</svg>`;
 if (s === 'house') return `<svg viewBox="${it.id === 'treehouse' ? '290 20 190 224' : '288 50 192 194'}">${HOME[it.id]()}</svg>`;
 if (s === 'deco') return `<svg viewBox="${DECO[it.id].vb}">${DECO[it.id].d()}</svg>`;
 return '';
}
function hairIcon(look, idx) { return `<svg viewBox="24 0 152 176">${char(Object.assign({}, look, {hair: idx, eq: Object.assign({}, look.eq, {head: null, face: null})}))}</svg>`; }

/* Full scene. p = player, eq = what to show */
function scene(p, eq, decoList) {
 const u = 's' + (++UID), dl = decoList || [];
 const D = l => dl.filter(d => DECO[d] && DECO[d].l === l).map(d => `<g class="deco" data-tap="deco" data-d="${d}">${DECO[d].d()}</g>`).join('');
 return `<svg viewBox="0 0 480 300" role="img" aria-label="${(p.name || '').replace(/[&<>"']/g, '')}'s world">${(PLACE[eq.bg] || PLACE.meadow)(u)}${D('b')}
 <g data-tap="house" id="house">${eq.house && HOME[eq.house] ? HOME[eq.house]() : ''}</g>${D('m')}
 <g data-tap="kid" id="kid" transform="translate(96 98) scale(.62)">${char(Object.assign({}, p, {eq}))}</g>
 ${eq.pet ? `<g data-tap="pet" id="pet" transform="translate(262 284) scale(.92)"><g class="pact">${pet(eq.pet)}</g></g>` : ''}
 ${D('f')}<g id="fx"></g>
 <g id="bub" opacity="0" style="pointer-events:none"><rect id="bubr" x="0" y="0" width="120" height="38" rx="16" fill="#fff" stroke="#1b2440" stroke-width="2"/><path id="bubp" d="M18 36 L10 52 L32 37Z" fill="#fff" stroke="#1b2440" stroke-width="2"/><rect id="bubc" x="12" y="32" width="24" height="6" fill="#fff"/><text id="bubt" x="60" y="26" text-anchor="middle" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="18" fill="#1b2440"></text></g>
 </svg>`;
}

G.MBArt = {SKIN, HAIRC, HAIRN, EYES, HAIR, I, IT, get, char, pet, scene, icon, hairIcon, star, heart, PLACE, HOME, DECO, dk, lt};
})(typeof window !== 'undefined' ? window : globalThis);
