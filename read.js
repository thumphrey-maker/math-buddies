/* Math Buddies: reading.
   A 16-step ladder from letter names (Pre-K/K) to longer stories (3rd-4th grade). Same idea as math.js:
   gen(level) makes a question, and the game decides levels, rewards and reports.
   Question: {level, kind, say, ask, pic?, word?, passage?, choices: [{v, e?}], a, hint?}
   - say: what the voice reads. ask: the question text on screen. a: the right choice's v.
   - hint: index of the passage sentence that holds the answer (shown after a miss), or a short tip.
   The voice reads whole words and sentences only, never single letter sounds (the iPad says those wrong).
   All words, sentences and stories here are original. */
(function () {
 const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
 const pick = a => a[Math.floor(Math.random() * a.length)];
 const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
 const others = (pool, not, n) => shuffle(pool.filter(x => !not.includes(x))).slice(0, n);

 /* ---------- levels ---------- */
 const L = [
  {k: 'letters', n: 'Letter names', g: 'Pre-K / K', tip: 'Knowing letter names makes learning their sounds easier.'},
  {k: 'first', n: 'First sounds', g: 'K', tip: 'Hearing the first sound of a word is the first step to sounding words out.'},
  {k: 'rhyme', n: 'Rhyming words', g: 'K', tip: 'Rhyming builds the ear for word endings, like cat, hat, bat.'},
  {k: 'sight1', n: 'Sight words 1', g: 'K', tip: 'Very common words kids learn to know on sight: the, and, is, to.'},
  {k: 'cvc', n: 'Short words', g: 'K / 1st', tip: 'Three-letter words like cat, dog, pig: one sound per letter.'},
  {k: 'sight2', n: 'Sight words 2', g: '1st', tip: 'More common words: was, have, they, what, there.'},
  {k: 'digraph', n: 'Sh, ch, th words', g: '1st', tip: 'Two letters that make one sound: ship, chick, three.'},
  {k: 'sentence', n: 'Read a sentence', g: '1st', tip: 'Reading a whole sentence and checking it matches the picture.'},
  {k: 'magic', n: 'Magic e words', g: '1st / 2nd', tip: 'An e at the end makes the vowel say its name: kit becomes kite.'},
  {k: 'blend', n: 'Blends: fr, st, cl', g: '1st', tip: 'Two consonants side by side, each still heard: frog, star, clock.'},
  {k: 'team', n: 'Vowel teams: ee, ai, oa', g: '1st / 2nd', tip: 'Two vowels that work together: bee, rain, boat.'},
  {k: 'rctrl', n: 'Bossy r: ar, or, ir', g: '1st / 2nd', tip: 'An r after a vowel changes its sound: car, fork, bird.'},
  {k: 'ending', n: 'Word endings: -s, -ing, -ed', g: '1st / 2nd', tip: 'Endings change meaning: more than one (-s), happening now (-ing), already happened (-ed).'},
  {k: 'who', n: 'Who, what, where', g: '1st / 2nd', tip: 'Short stories with questions answered right in the text.'},
  {k: 'order', n: 'What happened first', g: '2nd', tip: 'Putting the events of a story in order.'},
  {k: 'why', n: 'Why and how', g: '2nd', tip: 'Questions about reasons and how things happen.'},
  {k: 'word', n: 'Word meaning', g: '2nd / 3rd', tip: 'Working out a new word from the sentences around it.'},
  {k: 'main', n: 'Main idea', g: '3rd', tip: 'Telling what a passage is mostly about, not just one detail.'},
  {k: 'infer', n: 'Reading between the lines', g: '3rd', tip: 'Figuring out what the story shows but does not say.'},
  {k: 'long', n: 'Longer stories', g: '3rd / 4th', tip: 'Longer passages with a mix of question types.'}
 ];
 // Where the reading check starts for each grade (Pre-K/K, 1st, 2nd, 3rd+).
 const GRADE_START = [0, 4, 8, 15];
 const IDX = k => L.findIndex(x => x.k === k), PHON = IDX('who'); // levels before PHON are phonics (sounds and words)

 /* ---------- 0: letter names ---------- */
 const LOOKALIKE = ['bdpq', 'mnwu', 'aoec', 'hnr', 'iljt', 'vwy', 'fte', 'gqy', 'kxz', 'sz', 'ce', 'mw'];
 const ABC = 'abcdefghijklmnopqrstuvwxyz';
 function gLetters(level) {
  const ch = pick(ABC.split('')), group = LOOKALIKE.find(g => g.includes(ch)) || '';
  const near = group.split('').filter(x => x !== ch), fill = others(ABC.split(''), [ch, ...near], 4);
  const wrong = shuffle(near).concat(fill).slice(0, 3);
  if (Math.random() < .5) { // hear it, find it
   const U = ch.toUpperCase();
   return {level, kind: 'letter', say: `Find the letter ${U}.`, ask: 'Listen, then tap the letter.', hear: `${U}.`,
    choices: shuffle([U, ...wrong.map(x => x.toUpperCase())]).map(v => ({v})), a: U, hint: 'Tap the speaker to hear it again.'};
  }
  return {level, kind: 'match', say: `Find the small letter that matches big ${ch.toUpperCase()}.`, ask: 'Find the small letter that matches:', word: ch.toUpperCase(),
   choices: shuffle([ch, ...wrong]).map(v => ({v})), a: ch, hint: `Big ${ch.toUpperCase()} and small ${ch} are the same letter.`};
 }

 /* ---------- 1: first sounds (pictures) ---------- */
 const FIRST = {
  b: [['ball', '\u26BD'], ['bee', '\u{1F41D}'], ['bus', '\u{1F68C}'], ['banana', '\u{1F34C}'], ['bed', '\u{1F6CF}\uFE0F'], ['book', '\u{1F4D6}'], ['bear', '\u{1F43B}']],
  k: [['cat', '\u{1F431}'], ['car', '\u{1F697}'], ['cake', '\u{1F382}'], ['cow', '\u{1F42E}'], ['key', '\u{1F511}'], ['kite', '\u{1FA81}']],
  d: [['dog', '\u{1F436}'], ['duck', '\u{1F986}'], ['door', '\u{1F6AA}'], ['drum', '\u{1F941}'], ['deer', '\u{1F98C}']],
  f: [['fish', '\u{1F41F}'], ['fox', '\u{1F98A}'], ['frog', '\u{1F438}'], ['fire', '\u{1F525}'], ['foot', '\u{1F9B6}']],
  g: [['goat', '\u{1F410}'], ['gift', '\u{1F381}'], ['grapes', '\u{1F347}'], ['guitar', '\u{1F3B8}']],
  h: [['hat', '\u{1F3A9}'], ['horse', '\u{1F434}'], ['house', '\u{1F3E0}'], ['heart', '\u2764\uFE0F'], ['hand', '\u270B']],
  l: [['lion', '\u{1F981}'], ['leaf', '\u{1F343}'], ['lemon', '\u{1F34B}'], ['lock', '\u{1F512}']],
  m: [['moon', '\u{1F319}'], ['mouse', '\u{1F42D}'], ['milk', '\u{1F95B}'], ['monkey', '\u{1F435}'], ['map', '\u{1F5FA}\uFE0F']],
  p: [['pig', '\u{1F437}'], ['pizza', '\u{1F355}'], ['pear', '\u{1F350}'], ['pie', '\u{1F967}'], ['pen', '\u{1F58A}\uFE0F']],
  r: [['rabbit', '\u{1F430}'], ['rain', '\u{1F327}\uFE0F'], ['ring', '\u{1F48D}'], ['rocket', '\u{1F680}'], ['robot', '\u{1F916}']],
  s: [['sun', '\u2600\uFE0F'], ['sock', '\u{1F9E6}'], ['snake', '\u{1F40D}'], ['star', '\u2B50'], ['spoon', '\u{1F944}']],
  t: [['tiger', '\u{1F42F}'], ['tree', '\u{1F333}'], ['turtle', '\u{1F422}'], ['tent', '\u26FA'], ['tooth', '\u{1F9B7}']],
  w: [['watch', '\u231A'], ['wolf', '\u{1F43A}'], ['web', '\u{1F578}\uFE0F'], ['wave', '\u{1F30A}']]
 };
 function gFirst(level) {
  const keys = Object.keys(FIRST), k = pick(keys), [target, right] = shuffle(FIRST[k]).slice(0, 2);
  const wrong = others(keys, [k], 2).map(x => pick(FIRST[x]));
  return {level, kind: 'sound', say: `Which one starts with the same sound as ${target[0]}?`, ask: 'Which one starts with the same sound as', pic: target[1], word: target[0],
   choices: shuffle([right, ...wrong]).map(([v, e]) => ({v, e})), a: right[0], hint: `Say it slowly: ${target[0]}. Listen to the very first sound.`};
 }

 /* ---------- 2: rhymes (pictures) ---------- */
 const RHYME = [
  [['cat', '\u{1F431}'], ['hat', '\u{1F3A9}'], ['bat', '\u{1F987}'], ['rat', '\u{1F400}']],
  [['dog', '\u{1F436}'], ['frog', '\u{1F438}']],
  [['bee', '\u{1F41D}'], ['tree', '\u{1F333}'], ['key', '\u{1F511}']],
  [['car', '\u{1F697}'], ['star', '\u2B50']],
  [['cake', '\u{1F382}'], ['snake', '\u{1F40D}']],
  [['moon', '\u{1F319}'], ['spoon', '\u{1F944}'], ['balloon', '\u{1F388}']],
  [['ring', '\u{1F48D}'], ['king', '\u{1F934}']],
  [['sock', '\u{1F9E6}'], ['clock', '\u{1F570}\uFE0F'], ['lock', '\u{1F512}']],
  [['fox', '\u{1F98A}'], ['box', '\u{1F4E6}']],
  [['snail', '\u{1F40C}'], ['mail', '\u{1F4EC}']],
  [['bear', '\u{1F43B}'], ['pear', '\u{1F350}'], ['chair', '\u{1FA91}']],
  [['house', '\u{1F3E0}'], ['mouse', '\u{1F42D}']],
  [['rain', '\u{1F327}\uFE0F'], ['train', '\u{1F686}']],
  [['bell', '\u{1F514}'], ['shell', '\u{1F41A}']],
  [['pie', '\u{1F967}'], ['tie', '\u{1F454}']],
  [['goat', '\u{1F410}'], ['boat', '\u26F5'], ['coat', '\u{1F9E5}']]
 ];
 function gRhyme(level) {
  const fam = pick(RHYME), [target, right] = shuffle(fam).slice(0, 2);
  const wrong = others(RHYME, [fam], 2).map(f => pick(f));
  return {level, kind: 'rhyme', say: `Which one rhymes with ${target[0]}?`, ask: 'Which one rhymes with', pic: target[1], word: target[0],
   choices: shuffle([right, ...wrong]).map(([v, e]) => ({v, e})), a: right[0], hint: `Rhyming words sound the same at the end, like ${fam.map(x => x[0]).slice(0, 2).join(' and ')}.`};
 }

 /* ---------- 3, 5: sight words (hear it, tap it) ---------- */
 const SIGHT1 = ['the', 'and', 'a', 'to', 'is', 'I', 'you', 'it', 'in', 'can', 'see', 'we', 'my', 'go', 'up', 'me', 'look', 'said', 'here', 'play', 'big', 'run', 'come', 'not', 'red', 'blue', 'one', 'two', 'yes', 'no', 'for', 'at'];
 const SIGHT2 = ['was', 'have', 'they', 'what', 'with', 'there', 'all', 'are', 'do', 'this', 'he', 'she', 'went', 'out', 'saw', 'into', 'good', 'want', 'came', 'ride', 'under', 'please', 'new', 'our', 'who', 'eat', 'now', 'like', 'that', 'did', 'too', 'four', 'black', 'white', 'where', 'then', 'them', 'when', 'were', 'from'];
 const near = (w, pool) => { const s = pool.filter(x => x !== w && (x[0].toLowerCase() === w[0].toLowerCase() || Math.abs(x.length - w.length) === 0)); return shuffle(s.length >= 3 ? s : pool.filter(x => x !== w)); };
 function gSight(level, pool) {
  const w = pick(pool), wrong = near(w, pool).slice(0, 3);
  return {level, kind: 'sight', say: `Tap the word: ${w}.`, ask: 'Listen, then tap the word.', hear: w,
   choices: shuffle([w, ...wrong]).map(v => ({v})), a: w, hint: 'Tap the speaker to hear the word again. Look at the first letter.'};
 }

 /* ---------- 4, 6, 8: picture -> word ---------- */
 const CVC = [
  ['cat', '\u{1F431}', ['cot', 'cut', 'cap']], ['dog', '\u{1F436}', ['dig', 'dot', 'log']], ['pig', '\u{1F437}', ['peg', 'big', 'pin']],
  ['bus', '\u{1F68C}', ['bug', 'bun', 'bud']], ['sun', '\u2600\uFE0F', ['sin', 'run', 'sum']], ['hat', '\u{1F3A9}', ['hit', 'hot', 'ham']],
  ['bed', '\u{1F6CF}\uFE0F', ['bad', 'bud', 'bet']], ['box', '\u{1F4E6}', ['fox', 'bat', 'bog']], ['fox', '\u{1F98A}', ['box', 'fix', 'fog']],
  ['bug', '\u{1F41B}', ['big', 'bag', 'rug']], ['map', '\u{1F5FA}\uFE0F', ['mop', 'cap', 'man']], ['pen', '\u{1F58A}\uFE0F', ['pin', 'pan', 'ten']],
  ['web', '\u{1F578}\uFE0F', ['wet', 'wig', 'bed']], ['bat', '\u{1F987}', ['bit', 'but', 'cat']], ['six', '6\uFE0F\u20E3', ['sit', 'mix', 'fix']],
  ['ten', '\u{1F51F}', ['tin', 'tan', 'pen']], ['leg', '\u{1F9B5}', ['log', 'lag', 'peg']], ['rat', '\u{1F400}', ['rot', 'ram', 'mat']],
  ['van', '\u{1F690}', ['vet', 'fan', 'man']], ['nut', '\u{1F95C}', ['net', 'not', 'hut']], ['cup', '\u{1F964}', ['cap', 'pup', 'cut']]
 ];
 const DIGRAPH = [
  ['ship', '\u{1F6A2}', ['chip', 'sip', 'hip']], ['fish', '\u{1F41F}', ['fist', 'fit', 'dish']], ['sheep', '\u{1F411}', ['cheep', 'jeep', 'seep']],
  ['shark', '\u{1F988}', ['park', 'chart', 'stark']], ['shirt', '\u{1F455}', ['skirt', 'chirp', 'short']], ['chick', '\u{1F424}', ['thick', 'sick', 'kick']],
  ['cheese', '\u{1F9C0}', ['these', 'sees', 'chess']], ['peach', '\u{1F351}', ['beach', 'peak', 'pitch']], ['watch', '\u231A', ['wash', 'catch', 'what']],
  ['three', '3\uFE0F\u20E3', ['tree', 'free', 'thee']], ['bath', '\u{1F6C1}', ['bat', 'path', 'bash']], ['thumb', '\u{1F44D}', ['drum', 'plum', 'thump']],
  ['whale', '\u{1F433}', ['wall', 'tale', 'while']], ['shell', '\u{1F41A}', ['sell', 'chill', 'shall']], ['chair', '\u{1FA91}', ['hair', 'cheer', 'share']]
 ];
 const MAGIC = [
  ['kite', '\u{1FA81}', ['kit', 'bite', 'kitten']], ['cake', '\u{1F382}', ['lake', 'cane', 'back']], ['bike', '\u{1F6B2}', ['bake', 'like', 'bit']],
  ['bone', '\u{1F9B4}', ['cone', 'bun', 'bond']], ['nose', '\u{1F443}', ['note', 'rose', 'nod']], ['rose', '\u{1F339}', ['rope', 'nose', 'rod']],
  ['cube', '\u{1F9CA}', ['cub', 'tube', 'cute']], ['five', '5\uFE0F\u20E3', ['fit', 'dive', 'hive']], ['plane', '\u2708\uFE0F', ['plan', 'plate', 'lane']],
  ['dice', '\u{1F3B2}', ['rice', 'nice', 'dim']], ['smile', '\u{1F60A}', ['mile', 'smell', 'small']], ['snake', '\u{1F40D}', ['snack', 'shake', 'sneak']],
  ['globe', '\u{1F30D}', ['glob', 'glove', 'lobe']], ['skate', '\u26F8\uFE0F', ['state', 'skit', 'slate']]
 ];
 /* ---------- blends, vowel teams, bossy r (picture -> word) ---------- */
 const BLEND = [
  ['frog', '\u{1F438}', ['fog', 'from', 'grow']], ['crab', '\u{1F980}', ['cab', 'grab', 'crib']], ['star', '\u2B50', ['tar', 'stir', 'scar']],
  ['flag', '\u{1F6A9}', ['lag', 'flat', 'flap']], ['drum', '\u{1F941}', ['dug', 'drip', 'drop']], ['snail', '\u{1F40C}', ['nail', 'sail', 'snake']],
  ['sled', '\u{1F6F7}', ['led', 'slid', 'sped']], ['spoon', '\u{1F944}', ['soon', 'spin', 'moon']], ['tree', '\u{1F333}', ['tee', 'free', 'true']],
  ['clock', '\u{1F570}\uFE0F', ['lock', 'click', 'cloak']], ['brick', '\u{1F9F1}', ['rick', 'brisk', 'trick']], ['plane', '\u2708\uFE0F', ['pane', 'plan', 'plant']],
  ['glove', '\u{1F9E4}', ['love', 'globe', 'grove']], ['grapes', '\u{1F347}', ['gapes', 'drapes', 'grass']], ['crown', '\u{1F451}', ['clown', 'crow', 'brown']]
 ];
 const TEAM = [
  ['bee', '\u{1F41D}', ['be', 'bay', 'boo']], ['rain', '\u{1F327}\uFE0F', ['ran', 'rail', 'ruin']], ['train', '\u{1F686}', ['trail', 'ten', 'tray']],
  ['mail', '\u{1F4EC}', ['mall', 'meal', 'mole']], ['boat', '\u26F5', ['bat', 'beat', 'boot']], ['goat', '\u{1F410}', ['got', 'gate', 'coat']],
  ['soap', '\u{1F9FC}', ['sop', 'soup', 'sap']], ['seal', '\u{1F9AD}', ['sell', 'sail', 'soul']], ['leaf', '\u{1F343}', ['loaf', 'left', 'life']],
  ['boot', '\u{1F462}', ['bat', 'beet', 'bot']], ['wheel', '\u{1F6DE}', ['whale', 'well', 'while']], ['road', '\u{1F6E3}\uFE0F', ['rod', 'read', 'raid']],
  ['feet', '\u{1F463}', ['fat', 'fit', 'feed']], ['moon', '\u{1F319}', ['mon', 'mean', 'main']]
 ];
 const RCTRL = [
  ['car', '\u{1F697}', ['cat', 'cur', 'core']], ['jar', '\u{1FAD9}', ['jam', 'jaw', 'jeer']], ['corn', '\u{1F33D}', ['con', 'coin', 'cone']],
  ['fork', '\u{1F374}', ['folk', 'fox', 'fort']], ['horse', '\u{1F434}', ['house', 'hose', 'nurse']], ['bird', '\u{1F426}', ['bed', 'bad', 'bard']],
  ['girl', '\u{1F467}', ['gill', 'goal', 'curl']], ['purse', '\u{1F45B}', ['pause', 'purr', 'nurse']], ['yarn', '\u{1F9F6}', ['yawn', 'yard', 'barn']],
  ['storm', '\u26C8\uFE0F', ['stem', 'star', 'store']], ['shark', '\u{1F988}', ['shake', 'sharp', 'shirk']], ['turtle', '\u{1F422}', ['title', 'turkey', 'tumble']]
 ];
 /* ---------- word endings: pick the word that fits the sentence ---------- */
 const ENDING = [
  ['\u{1F3CA}', 'Sam is ___ in the pool.', 'swimming', ['swim', 'swims']], ['\u{1F436}\u{1F436}', 'I see two ___.', 'dogs', ['dog', 'dogging']],
  ['\u26BD', 'Yesterday, Ben ___ the ball.', 'kicked', ['kick', 'kicking']], ['\u{1F382}', 'We ___ a cake last night.', 'baked', ['bake', 'baking']],
  ['\u{1F431}\u{1F431}\u{1F431}', 'Three ___ sleep on the bed.', 'cats', ['cat', 'catting']], ['\u{1F634}', 'The baby is ___ now.', 'sleeping', ['sleep', 'sleeps']],
  ['\u{1F998}', 'The kangaroo ___ high every day.', 'jumps', ['jump', 'jumping']], ['\u{1F3A8}', 'Last week, Ava ___ a picture.', 'painted', ['paint', 'painting']],
  ['\u{1F4DA}', 'He is ___ a book.', 'reading', ['read', 'reads']], ['\u{1F34E}\u{1F34E}', 'She has two ___.', 'apples', ['apple', 'appled']],
  ['\u{1F327}\uFE0F', 'Right now, it is ___.', 'raining', ['rain', 'rained']], ['\u{1F9F9}', 'Dad ___ the floor yesterday.', 'cleaned', ['clean', 'cleaning']],
  ['\u{1F6B2}', 'Look! Zoe is ___ her bike.', 'riding', ['ride', 'rided']], ['\u{1F41F}\u{1F41F}', 'The two ___ swim in the bowl.', 'fish', ['fishes', 'fishing']]
 ];
 function gEnding(level) {
  const [e, sent, a, wrong] = pick(ENDING);
  return {level, kind: 'ending', say: sent.replace('___', 'blank') + ' Which word fits?', ask: 'Which word fits the sentence?', pic: e, word: sent,
   choices: shuffle([a, ...wrong]).map(v => ({v})), a,
   hint: /now|is ___|Look!/.test(sent) ? 'It is happening right now. Look for the word ending in -ing.' : /Yesterday|last|Last/.test(sent) ? 'It already happened. Look for the word ending in -ed.' : 'Read the sentence with each word. Which one sounds right?'};
 }

 function gWord(level, list, how) {
  const [w, e, wrong] = pick(list);
  return {level, kind: 'word', say: 'Which word matches the picture?', ask: 'Which word matches the picture?', pic: e,
   choices: shuffle([w, ...wrong]).map(v => ({v})), a: w, hint: how(w)};
 }
 const sounds = w => `Point to each letter and say its sound. Which word says ${w}?`;

 /* ---------- 7: sentence matches the picture ---------- */
 const WHO = [['dog', '\u{1F436}'], ['cat', '\u{1F431}'], ['pig', '\u{1F437}'], ['frog', '\u{1F438}'], ['duck', '\u{1F986}'], ['bear', '\u{1F43B}'], ['fox', '\u{1F98A}']];
 const HAS = [['a ball', '\u26BD'], ['a hat', '\u{1F3A9}'], ['a cake', '\u{1F382}'], ['a box', '\u{1F4E6}'], ['a book', '\u{1F4D6}'], ['a fish', '\u{1F41F}'], ['a drum', '\u{1F941}']];
 function gSentence(level) {
  const [w, wo] = shuffle(WHO), [h, ho] = shuffle(HAS);
  const s = (a, b) => `The ${a[0]} has ${b[0]}.`;
  const right = s(w, h), c = [right, s(wo, h), s(w, ho)];
  return {level, kind: 'sentence', say: 'Read each sentence. Which one matches the picture?', ask: 'Which sentence matches the picture?', pic: w[1] + ' ' + h[1],
   choices: shuffle(c).map(v => ({v})), a: right, hint: 'Check two things: who is it, and what do they have?'};
 }

 /* ---------- 9: who / what / where (story builder) ---------- */
 const NAMES = ['Mia', 'Leo', 'Sam', 'Ava', 'Ben', 'Zoe', 'Max', 'Lily', 'Omar', 'Rosa', 'Jack', 'Nina'];
 const PETS = [['dog', 'Rex'], ['cat', 'Luna'], ['bunny', 'Hops'], ['puppy', 'Biscuit'], ['kitten', 'Pip']];
 const THINGS = [['ball', 'red'], ['kite', 'blue'], ['hat', 'green'], ['book', 'yellow'], ['bike', 'purple'], ['boat', 'orange']];
 const PLACES = ['the park', 'the beach', 'the lake', 'the farm', 'the yard', 'the zoo'];
 function gWho(level) {
  const [n, n2, n3] = shuffle(NAMES), [pet, pn] = pick(PETS), [th, col] = pick(THINGS), pl = pick(PLACES);
  const passage = [`${n} has a ${col} ${th}.`, `${n} takes the ${th} to ${pl}.`, `${pn} the ${pet} comes too.`, `They play until the sun goes down.`];
  const cols = THINGS.map(x => x[1]).filter(x => x !== col), pls = PLACES.filter(x => x !== pl);
  const Q = pick([
   {ask: `Who has the ${th}?`, a: n, wrong: [n2, n3], hint: 0},
   {ask: `What color is the ${th}?`, a: col, wrong: shuffle(cols).slice(0, 2), hint: 0},
   {ask: `Where does ${n} go?`, a: `to ${pl}`, wrong: shuffle(pls).slice(0, 2).map(x => `to ${x}`), hint: 1},
   {ask: `Who comes too?`, a: `${pn} the ${pet}`, wrong: shuffle(PETS.filter(x => x[1] !== pn)).slice(0, 2).map(x => `${x[1]} the ${x[0]}`), hint: 2}
  ]);
  return story(level, passage, Q);
 }

 /* ---------- 10: what happened first (story builder) ---------- */
 const ROUTINES = [
  ['woke up', 'washed up', 'ate pancakes', 'got on the bus'],
  ['got a big bowl', 'mixed the batter', 'baked the cake', 'ate a slice'],
  ['dug a little hole', 'dropped in a seed', 'watered the dirt', 'saw a green sprout'],
  ['put on sunscreen', 'built a sandcastle', 'swam in the waves', 'dried off with a towel'],
  ['found the leash', 'walked the dog', 'filled the water bowl', 'gave the dog a treat'],
  ['put on a coat', 'rolled a big snowball', 'made a snowman', 'drank hot cocoa']
 ];
 function gOrder(level) {
  const n = pick(NAMES), steps = pick(ROUTINES), words = pick([['First', 'Next', 'Then', 'Last'], ['', 'After that', 'Then', 'At the end']]);
  const passage = steps.map((s, i) => (words[i] ? `${words[i]}, ${n}` : n) + ` ${s}.`);
  const k = R(0, 2), Q = pick([
   {ask: `What did ${n} do first?`, a: steps[0], wrong: shuffle(steps.slice(1)).slice(0, 2), hint: 0},
   {ask: `What did ${n} do last?`, a: steps[3], wrong: shuffle(steps.slice(0, 3)).slice(0, 2), hint: 3},
   {ask: `What did ${n} do right after they ${steps[k]}?`, a: steps[k + 1], wrong: shuffle(steps.filter((_, i) => i !== k + 1 && i !== k)).slice(0, 2), hint: k + 1}
  ]);
  return story(level, passage, Q);
 }

 /* ---------- 11-15: written passages ---------- */
 // Each: [title, sentences, questions]. Question: [ask, right, wrong1, wrong2, hint sentence index].
 const P = {
  why: [
   ['The Lost Mitten', ['Ella lost her red mitten at recess.', 'Her hand got cold, so she put it in her pocket.', 'After lunch, she checked the lost and found box.', 'Her mitten was on top!', 'Ella was so happy that she did a little dance.'],
    [['Why did Ella put her hand in her pocket?', 'Her hand was cold.', 'She was hiding a rock.', 'She wanted to dance.', 1], ['How did Ella find her mitten?', 'She checked the lost and found box.', 'Her teacher gave it back.', 'Her dog found it.', 2]]],
   ['Rain Day', ['Dark clouds filled the sky.', 'Jamal could not play soccer outside.', 'He built a fort out of pillows instead.', 'His little sister crawled in with a flashlight.', 'They told stories until the rain stopped.'],
    [['Why could Jamal not play soccer?', 'It was raining.', 'He lost his ball.', 'He was sick.', 0], ['How did Jamal make his fort?', 'He used pillows.', 'He used snow.', 'He used boxes and tape.', 2]]],
   ['The Bird Feeder', ['Grandpa and Lucy made a bird feeder from a milk jug.', 'They cut a big hole in the side.', 'Then they filled it with seeds.', 'They hung it on a tree near the window.', 'The next morning, three birds came to eat.'],
    [['Why did they fill the jug with seeds?', 'To feed the birds.', 'To plant a garden.', 'To make it heavy.', 2], ['How did they make the bird feeder?', 'They cut a hole in a milk jug.', 'They bought it at a store.', 'They used a paper plate.', 1]]],
   ['Max and the Big Hill', ['Max wanted to ride his bike up the big hill.', 'The first time, he had to stop and walk.', 'Every day after school, he tried again.', 'He got a little farther each time.', 'On Friday, he made it all the way to the top!'],
    [['How did Max get better at riding up the hill?', 'He tried again every day.', 'He got a new bike.', 'His dad pushed him.', 2], ['Why did Max have to walk the first time?', 'The hill was too hard.', 'His tire was flat.', 'It started to snow.', 1]]],
   ['Sticky Fingers', ['Nora made a peanut butter sandwich.', 'Some peanut butter got on her fingers.', 'She tried to turn a page in her book.', 'The page stuck to her hand!', 'Now Nora washes her hands before she reads.'],
    [['Why did the page stick to her hand?', 'She had peanut butter on her fingers.', 'The book was wet.', 'The page was torn.', 3], ['What does Nora do now before she reads?', 'She washes her hands.', 'She eats a snack.', 'She turns off the light.', 4]]],
   ['The Class Plant', ['Room 5 has a bean plant by the window.', 'Each day, one student gives it water.', 'The plant leans toward the sunny glass.', 'Plants grow toward the light they need.', 'Now it is almost as tall as the window!'],
    [['Why does the plant lean toward the window?', 'Plants grow toward light.', 'The wind pushes it.', 'Students bend it.', 3], ['How does the class take care of the plant?', 'One student waters it each day.', 'They sing to it.', 'They keep it in the dark.', 1]]],
   ['The Squeaky Door', ['Every night, the back door squeaked loudly.', 'It woke up baby Rosa every time.', 'Dad put a few drops of oil on the hinges.', 'After that, the door opened without a sound.', 'Rosa slept all night long.'],
    [['Why did baby Rosa keep waking up?', 'The door squeaked.', 'She was hungry.', 'The dog barked.', 1], ['How did Dad fix the door?', 'He put oil on the hinges.', 'He painted it.', 'He took it off.', 2]]],
   ['Sand in the Shoes', ['Eli and his mom walked home from the beach.', 'Soon his feet started to hurt.', 'He sat on a bench and took off his shoes.', 'Lots of sand poured out!', 'He shook them out and walked the rest of the way happily.'],
    [['Why did Eli\u2019s feet hurt?', 'His shoes were full of sand.', 'He stepped on a shell.', 'His shoes were too big.', 3], ['How did Eli fix the problem?', 'He shook the sand out.', 'He bought new shoes.', 'He walked home barefoot.', 4]]]
  ],
  word: [
   ['The Gigantic Pumpkin', ['Aunt Ruth grew a pumpkin in her garden.', 'It got bigger and bigger every week.', 'By fall, it was gigantic.', 'It was so big that four people had to lift it.'],
    [['What does gigantic mean?', 'very big', 'very small', 'very orange', 3]]],
   ['A Timid Kitten', ['The new kitten was timid.', 'She hid under the bed when anyone came near.', 'She only came out when the room was quiet.', 'After a week, she let Owen pet her.'],
    [['What does timid mean?', 'shy and a little scared', 'loud and silly', 'hungry', 1]]],
   ['Soggy Shoes', ['Kai stepped right into a deep puddle.', 'Water ran over the top of his shoes.', 'His socks were soggy all the way home.', 'He hung them by the heater to dry.'],
    [['What does soggy mean?', 'very wet', 'very warm', 'very new', 1]]],
   ['The Exhausted Runner', ['Pria ran in the long race at field day.', 'She kept going even when her legs hurt.', 'At the finish line, she was exhausted.', 'She sat down and drank a whole bottle of water.'],
    [['What does exhausted mean?', 'very tired', 'very fast', 'very cold', 3]]],
   ['A Fragile Gift', ['Mom wrapped the glass vase in lots of paper.', 'She wrote fragile on the box in big letters.', '"Carry it slowly," she said.', '"It could break if you drop it."'],
    [['What does fragile mean?', 'easy to break', 'very heavy', 'a surprise', 3]]],
   ['The Ancient Tree', ['The oak tree in the park is ancient.', 'It was already big when Grandma was a girl.', 'Some people say it is three hundred years old.', 'Its trunk is wider than a car.'],
    [['What does ancient mean?', 'very old', 'very green', 'very short', 2]]],
   ['Delicious Soup', ['Dad made vegetable soup on a cold night.', 'Everyone asked for a second bowl.', 'Little Teo even licked his spoon.', '"This is delicious!" he said.'],
    [['What does delicious mean?', 'tastes very good', 'too hot to eat', 'very salty', 2]]],
   ['A Drowsy Puppy', ['After a long walk, the puppy was drowsy.', 'His eyes kept closing.', 'He yawned a big yawn.', 'Soon he curled up on his bed and fell asleep.'],
    [['What does drowsy mean?', 'sleepy', 'hungry', 'excited', 3]]],
   ['A Furious Goose', ['Kim walked too close to the goose\u2019s nest.', 'The goose was furious.', 'It flapped its wings and honked at her.', 'Kim backed away fast.'],
    [['What does furious mean?', 'very angry', 'very sleepy', 'very happy', 2]]]
  ],
  main: [
   ['Busy Beavers', ['Beavers are great builders.', 'They cut down small trees with their strong front teeth.', 'They stack sticks and mud across a stream to make a dam.', 'The dam makes a pond where the beavers build their home.', 'Their home, called a lodge, keeps them safe and warm.'],
    [['What is this mostly about?', 'How beavers build', 'Why trees are tall', 'How fish swim', 0], ['What do beavers use to cut trees?', 'their front teeth', 'their tails', 'their paws', 1]]],
   ['Why We Need Sleep', ['Sleep helps your body grow.', 'It also helps your brain remember what you learned.', 'Kids who sleep well can pay attention better at school.', 'Most kids need about ten hours of sleep each night.'],
    [['What is this mostly about?', 'Why sleep is important', 'How to make a bed', 'What to eat for dinner', 0], ['How much sleep do most kids need?', 'about ten hours', 'about two hours', 'about one day', 3]]],
   ['Penguins Stay Warm', ['Penguins live in some of the coldest places on Earth.', 'They have thick feathers that keep out the wind.', 'Under their skin is a layer of fat.', 'In storms, they huddle close together to share warmth.'],
    [['What is this mostly about?', 'How penguins stay warm', 'How penguins catch fish', 'Where penguins lay eggs', 0], ['What do penguins do in storms?', 'huddle together', 'fly south', 'dig holes', 3]]],
   ['The School Garden', ['Our school has a garden behind the gym.', 'Each class plants something in the spring.', 'The first graders grow sunflowers.', 'The third graders grow tomatoes and beans.', 'In the fall, we pick the vegetables and share them at lunch.'],
    [['What is this mostly about?', 'The school garden', 'The school bus', 'Lunch rules', 0], ['What do the first graders grow?', 'sunflowers', 'tomatoes', 'pumpkins', 2]]],
   ['Bees Help Plants', ['Bees fly from flower to flower to drink nectar.', 'While they drink, yellow pollen sticks to their fuzzy bodies.', 'When they visit the next flower, some pollen falls off.', 'This helps the plants make seeds and fruit.'],
    [['What is this mostly about?', 'How bees help plants', 'How to make honey', 'Why flowers are yellow', 0], ['What sticks to a bee\u2019s body?', 'pollen', 'mud', 'water', 1]]],
   ['Safe on a Bike', ['Riding a bike is fun, but you need to be safe.', 'Always wear a helmet that fits snugly.', 'Ride on the right side of the road.', 'Use hand signals to show which way you will turn.'],
    [['What is this mostly about?', 'Bike safety', 'How to fix a flat tire', 'Bike races', 0], ['Which side of the road should you ride on?', 'the right side', 'the left side', 'the middle', 2]]],
   ['Octopus Tricks', ['Octopuses have clever ways to stay safe.', 'They can change color to match the rocks around them.', 'They can squirt dark ink to hide from enemies.', 'They can even squeeze into tiny cracks.'],
    [['What is this mostly about?', 'How octopuses stay safe', 'What octopuses eat', 'How big octopuses grow', 0], ['What do octopuses squirt to hide?', 'dark ink', 'water', 'sand', 2]]],
   ['Kids Can Recycle', ['There are many ways kids can help recycle.', 'They can rinse cans and bottles and put them in the blue bin.', 'They can use both sides of a sheet of paper.', 'They can turn old boxes into toys and forts.'],
    [['What is this mostly about?', 'Ways kids can recycle', 'How to build a fort', 'Why paper is white', 0], ['Where should rinsed cans go?', 'in the blue bin', 'in the trash', 'in the yard', 1]]]
  ],
  infer: [
   ['The Muddy Paw Prints', ['Mom walked into the kitchen and stopped.', 'There were muddy paw prints across the clean floor.', 'They led straight to the couch.', 'Buster was curled up there, wagging his tail.'],
    [['Who made the paw prints?', 'Buster the dog', 'Mom', 'a bird', 3], ['How does Mom probably feel when she sees the floor?', 'upset', 'sleepy', 'excited', 1]]],
   ['The Empty Plate', ['Grandma set a plate of cookies on the table to cool.', 'She went to answer the phone.', 'When she came back, the plate was empty.', 'Liam had chocolate on his chin.'],
    [['What happened to the cookies?', 'Liam ate them.', 'Grandma threw them away.', 'The dog took them.', 3], ['Why did Grandma leave the cookies?', 'She went to answer the phone.', 'She went to sleep.', 'She went to the store.', 1, 'there']]],
   ['Big Game Day', ['Ruby put on her jersey and laced her cleats.', 'She grabbed her ball and her water bottle.', 'Her stomach felt full of butterflies.', 'Today was the championship.'],
    [['What is Ruby about to do?', 'play in a big soccer game', 'go to the beach', 'take a nap', 0], ['How does Ruby feel?', 'nervous', 'bored', 'angry', 2]]],
   ['The Wet Umbrella', ['Dad came in the front door and shook his umbrella.', 'Water dripped onto the mat.', 'His shoes squeaked as he walked.', 'He hung his coat by the heater.'],
    [['What is the weather like outside?', 'rainy', 'sunny', 'snowy and dry', 0], ['Why did Dad hang his coat by the heater?', 'to dry it', 'to hide it', 'to make it smell nice', 3]]],
   ['A New Kid', ['Amir stood by the classroom door holding his backpack tight.', 'He did not know anyone yet.', 'Nadia walked over and smiled.', '"Want to sit with us at lunch?" she asked.', 'Amir\u2019s shoulders relaxed.'],
    [['Why was Amir holding his backpack tight?', 'He was nervous in a new class.', 'It was very heavy.', 'He was cold.', 1], ['How did Amir feel after Nadia talked to him?', 'better and calmer', 'more scared', 'angry', 4]]],
   ['Quiet Mornings', ['Every morning, the house was very quiet until seven.', 'Then the alarm rang down the hall.', 'Feet thumped down the stairs.', 'The smell of toast drifted up from the kitchen.'],
    [['What happens at seven?', 'The family wakes up.', 'The family goes to bed.', 'School ends.', 1], ['What is someone probably making?', 'breakfast', 'dinner', 'a sandcastle', 3]]],
   ['The Bandage', ['Sofia came inside holding her knee.', 'There was a hole in her jeans.', 'Her bike lay on its side in the driveway.', 'Mom got the bandages from the cabinet.'],
    [['What probably happened to Sofia?', 'She fell off her bike.', 'She got a new bike.', 'She tore her jeans on purpose.', 2], ['Why did Mom get the bandages?', 'Sofia hurt her knee.', 'Mom cut her finger.', 'To put them away.', 0]]],
   ['Packing Up', ['Grandpa rolled up his sleeping bag.', 'He put a flashlight and a bag of marshmallows in his pack.', 'He checked that the tent poles were in the car.', 'Then he called, "Ready for the woods?"'],
    [['Where is Grandpa probably going?', 'camping', 'to the store', 'to school', 3], ['What will they probably eat?', 'marshmallows', 'pizza', 'soup', 1]]]
  ],
  long: [
   ['The Science Fair', ['Hana wanted to know which melts faster: ice in the sun or ice in the shade.', 'She put one ice cube on the sunny porch and one under a tree.', 'She checked them every five minutes and wrote down what she saw.', 'After fifteen minutes, the sunny ice cube was gone.', 'The ice cube in the shade was still half there.', 'Hana made a poster with her notes and a chart.', 'At the science fair, she explained that heat from the sun melts ice faster.', 'Her teacher gave her a blue ribbon.'],
    [['What did Hana want to find out?', 'which ice cube melts faster', 'how tall the tree was', 'how to make ice', 0], ['Which ice cube melted first?', 'the one in the sun', 'the one in the shade', 'They melted at the same time.', 3], ['What does this story show about Hana?', 'She is careful and curious.', 'She does not like school.', 'She is afraid of ice.', 2]]],
   ['Lighthouse Keeper', ['Long ago, a lighthouse stood on a rocky island.', 'A keeper named Mr. Bell lived there all year.', 'Every evening, he climbed 120 steps to light the lamp.', 'The bright light warned ships to stay away from the rocks.', 'One stormy night, the lamp went out.', 'Mr. Bell fixed it with his tools, even though the wind howled.', 'A fishing boat passed safely by, and the captain waved his hat.'],
    [['Why was the lighthouse important?', 'It warned ships about the rocks.', 'It was a hotel.', 'It caught fish.', 3], ['What problem happened on the stormy night?', 'The lamp went out.', 'The steps broke.', 'Mr. Bell got lost.', 4], ['Why did the captain wave his hat?', 'to say thank you', 'because he was cold', 'to call for help', 6]]],
   ['The Lemonade Stand', ['Theo and Grace wanted to buy a new soccer ball.', 'It cost twelve dollars.', 'They set up a lemonade stand on a hot Saturday.', 'At first, nobody stopped.', 'Grace made a big, bright sign that said COLD LEMONADE.', 'Soon, people lined up to buy cups.', 'By the end of the day, they had fourteen dollars.', 'They bought the ball and had money left for ice pops.'],
    [['Why did they start a lemonade stand?', 'to buy a soccer ball', 'to meet new friends', 'because they were thirsty', 0], ['What changed after Grace made the sign?', 'People started buying lemonade.', 'It started to rain.', 'They ran out of cups.', 5], ['How much money was left after they bought the ball?', 'two dollars', 'twelve dollars', 'no money', 7]]],
   ['Night Sky', ['On a camping trip, Dev looked up at the dark sky.', 'He had never seen so many stars.', 'In the city, bright lights make most stars hard to see.', 'Out here, there were no streetlights at all.', 'His mom pointed to a group of stars shaped like a big spoon.', '"That is the Big Dipper," she said.', 'Dev decided he wanted a telescope for his birthday.'],
    [['Why could Dev see so many stars?', 'There were no city lights.', 'The stars were closer.', 'He had a telescope.', 3], ['What shape did the Big Dipper look like?', 'a big spoon', 'a star', 'a bear', 4], ['What can you tell about Dev at the end?', 'He wants to learn more about stars.', 'He wants to go home.', 'He is scared of the dark.', 6]]],
   ['The Garden Thief', ['Every morning, more of Mrs. Lopez\u2019s lettuce was missing.', 'The leaves had small bite marks around the edges.', 'One night, she hid by the window with a flashlight.', 'Around midnight, she heard a soft rustle.', 'Her light caught a fluffy rabbit, munching away.', 'The next day, she built a little fence around the garden.', 'She also planted a patch of clover just for the rabbit.'],
    [['What was eating the lettuce?', 'a rabbit', 'a deer', 'a bird', 4], ['Why did Mrs. Lopez hide by the window?', 'to see who was eating the lettuce', 'to look at the stars', 'to wait for a friend', 2], ['What does the clover patch show about Mrs. Lopez?', 'She is kind to animals.', 'She hates rabbits.', 'She does not like gardening.', 6]]],
   ['The Class Pet', ['Room 12 got a hamster named Peanut.', 'Every Friday, one student took Peanut home for the weekend.', 'When it was Zara\u2019s turn, she was worried.', 'She had never taken care of a pet before.', 'Her teacher gave her a list: fresh water, food every morning, and a clean cage.', 'Zara checked off every job, and Peanut ran happily on his wheel.', 'On Monday, she brought Peanut back with a drawing of him.', 'Her teacher hung it on the wall.'],
    [['Why was Zara worried?', 'She had never taken care of a pet.', 'Peanut was sick.', 'She was scared of hamsters.', 3], ['What helped Zara take care of Peanut?', 'a list from her teacher', 'a video', 'her big brother', 4], ['How did Zara probably feel on Monday?', 'proud', 'scared', 'bored', 6]]],
   ['The Kite Contest', ['The town held a kite contest at the park.', 'Omar built his kite from sticks, paper and string.', 'On the first try, it crashed into the grass.', 'His sister noticed that the tail was too short.', 'They added a long tail made of ribbons.', 'This time, the kite climbed high and stayed steady.', 'Omar did not win, but he got a ribbon for the best homemade kite.'],
    [['Why did the kite crash at first?', 'The tail was too short.', 'It was too windy.', 'The string broke.', 3], ['What did they add to fix the kite?', 'a longer tail', 'more paper', 'a heavier stick', 4], ['What lesson does this story show?', 'Fixing mistakes can help you do better.', 'You should never fly kites.', 'Winning is the only thing that matters.', 5]]]
  ]
 };
 /* Reading strategies: every story question says what kind of question it is, so kids learn how to find
    the answer (look back for one sentence, put clues together, use word clues...), not just whether they got it. */
 const TAGS = {
  there: {n: 'Right there', i: '\ud83d\udd0e', tip: 'The answer is right there in one sentence. Look back and find it.', prove: 'Tap the sentence that tells you.',
   how: 'The answer is written in the story. Strong readers look back to find it. They don\u2019t guess!', ex: ['Tom hung his red hat on the hook by the door.', 'What color is Tom\u2019s hat?', 'red', 'The sentence says "his red hat." Point to the words that tell you.']},
  order: {n: 'First, next, last', i: '\ud83d\udd22', tip: 'Look for time words like first, then, after that and last.', prove: 'Tap the sentence that tells you.',
   how: 'Some questions ask when things happened. Time words are your map.', ex: ['First, Mia got a bowl. Then she poured the cereal. Last, she added milk.', 'What did Mia do last?', 'She added milk.', 'Find the time word "last." The answer comes right after it.']},
  word: {n: 'Word clues', i: '\ud83d\udd24', tip: 'Read the sentences around the word. They give clues to what it means.', prove: 'Tap the sentence with the best clue.',
   how: 'New word? Don\u2019t panic. The sentences around it leave clues.', ex: ['The puppy was ravenous. He gobbled his food in two seconds and begged for more.', 'What does ravenous mean?', 'very hungry', 'Clues: "gobbled" and "begged for more." A puppy like that is very hungry.']},
  big: {n: 'Big idea', i: '\ud83c\udf33', tip: 'What are most of the sentences about? Not just one part.', prove: '',
   how: 'The big idea is what the whole story is mostly about, not one small part.', ex: ['Owls hunt at night. Their big eyes see in the dark. Their soft feathers let them fly without a sound.', 'What is this mostly about?', 'How owls hunt at night', '"Owls have big eyes" is just one part. Most sentences are about hunting at night.']},
  infer: {n: 'Detective', i: '\ud83d\udd75\ufe0f', tip: 'The story doesn\u2019t say it. Use a clue from the story plus what you already know.', prove: 'Tap the clue that helped you.',
   how: 'Sometimes the story doesn\u2019t say the answer. Detectives use a clue from the story plus what they already know.', ex: ['Leo\u2019s ice cream dripped down his arm. He had to lick it super fast.', 'Is it hot outside?', 'Yes', 'The story never says "hot." Clue: the ice cream melts fast. What you know: heat melts ice cream. Clue + what you know = hot!']}
 };
 function tagOf(level, ask, forced) {
  if (forced) return forced;
  const k = L[level] && L[level].k;
  if (k === 'order') return 'order';
  if (k === 'infer') return /mostly about/.test(ask) ? 'big' : 'infer'; // the reading-between-the-lines level
  if (/mostly about/.test(ask)) return 'big';
  if (/^What does \w+ mean/.test(ask)) return 'word';
  if (/probably|show|tell about|feel|lesson|Who made|What happened to|about to|weather/.test(ask)) return 'infer';
  return 'there';
 }
 function story(level, passage, Q) {
  return {level, kind: 'story', tag: tagOf(level, Q.ask, Q.tag), say: passage.join(' ') + ' ' + Q.ask, ask: Q.ask, passage,
   choices: shuffle([Q.a, ...Q.wrong]).map(v => ({v})), a: Q.a, hint: Q.hint};
 }
 function gPassage(level) {
  const [title, passage, qs] = pick(P[L[level].k]), [ask, a, w1, w2, hint, tag] = pick(qs);
  const q = story(level, passage, {ask, a, wrong: [w1, w2], hint, tag}); q.title = title; return q;
 }

 /* ---------- lessons: one per level ----------
   Each: goal (what you'll learn), steps (teach with a picture or example), tip (the one thing to remember).
   show kinds: pics [[emoji, word]], words [list, highlight indexes], tiles [[letters], highlight indexes], story {s, hl, q, a}.
   Phonics lessons teach with pictures and whole words, never single letter sounds (the iPad voice says those wrong). */
 const LESSONS = [
  {goal: 'Every letter has a big shape and a small shape.', tip: 'Big A and small a are the same letter.', steps: [
   {t: ['Every letter comes in two sizes: big and small.', 'They have the same name.'], show: {words: ['A a', 'B b', 'M m', 'T t']}},
   {t: ['Some big and small letters look a lot alike.'], show: {words: ['C c', 'O o', 'S s', 'W w']}},
   {t: ['Some look very different. Learn these pairs by heart.'], show: {words: ['G g', 'R r', 'E e', 'Q q']}},
   {t: ['Watch out for b and d!', 'b: the tall line comes first. d: the round part comes first.'], show: {words: ['b', 'd'], hl: [0]}}]},
  {goal: 'Words start with a sound. Listen for the very first one.', tip: 'Say the word slowly and listen to the start.', steps: [
   {t: ['Say this word slowly: sun.', 'Listen to the very start of it.'], show: {pics: [['\u2600\uFE0F', 'sun']]}},
   {t: ['These all start with the same sound as sun.'], show: {pics: [['\u2600\uFE0F', 'sun'], ['\u{1F9E6}', 'sock'], ['\u{1F40D}', 'snake']]}},
   {t: ['These start with a different sound. Sun and moon do not start the same.'], show: {pics: [['\u2600\uFE0F', 'sun'], ['\u{1F319}', 'moon']]}},
   {t: ['Tip: only listen to the start. The rest of the word does not matter.'], show: {pics: [['\u{1F41F}', 'fish'], ['\u{1F98A}', 'fox']]}}]},
  {goal: 'Rhyming words sound the same at the end.', tip: 'Listen to the end of the words, not the start.', steps: [
   {t: ['Cat, hat, bat. Hear how they end the same?', 'They rhyme!'], show: {pics: [['\u{1F431}', 'cat'], ['\u{1F3A9}', 'hat'], ['\u{1F987}', 'bat']]}},
   {t: ['Only the first part changes. The end stays the same.'], show: {tiles: [[['c', 'at'], 1], [['h', 'at'], 1], [['b', 'at'], 1]]}},
   {t: ['Cat and dog do not rhyme. Their ends sound different.'], show: {pics: [['\u{1F431}', 'cat'], ['\u{1F436}', 'dog']]}},
   {t: ['More rhymes: moon and spoon, bee and tree.'], show: {pics: [['\u{1F319}', 'moon'], ['\u{1F944}', 'spoon'], ['\u{1F41D}', 'bee'], ['\u{1F333}', 'tree']]}}]},
  {goal: 'Some words are everywhere. We learn them by sight.', tip: 'Look at the first letter, then check the whole word.', steps: [
   {t: ['These words show up in almost every book.', 'Readers know them right away, like a friend\u2019s face.'], show: {words: ['the', 'and', 'is', 'to', 'see']}},
   {t: ['Find the word "the" in this sentence.'], show: {words: ['The', 'dog', 'is', 'in', 'the', 'car.'], hl: [0, 4]}},
   {t: ['Careful! Some sight words look alike. Check every letter.'], show: {words: ['it', 'is', 'in', 'I']}},
   {t: ['Tap the speaker, listen, then find the word that matches.'], show: {words: ['can', 'see', 'go', 'up']}}]},
  {goal: 'Read short words by blending each letter.', tip: 'Check every letter, not just the first one.', steps: [
   {t: ['Short words have three letters.', 'Say each part, then push them together: c, a, t makes cat.'], show: {tiles: [[['c', 'a', 't'], -1]], pics: [['\u{1F431}', 'cat']]}},
   {t: ['Change the middle letter, and you get a new word!'], show: {tiles: [[['c', 'a', 't'], 1], [['c', 'o', 't'], 1], [['c', 'u', 't'], 1]]}},
   {t: ['Change the last letter: cap, cat, can.'], show: {tiles: [[['c', 'a', 'p'], 2], [['c', 'a', 't'], 2], [['c', 'a', 'n'], 2]]}},
   {t: ['So never guess from the first letter. Read all three!'], show: {pics: [['\u{1F436}', 'dog']], words: ['dig', 'dog', 'dot'], hl: [1]}}]},
  {goal: 'Learn more sight words, including tricky ones.', tip: 'Tricky words don\u2019t sound like they look. Remember them!', steps: [
   {t: ['These words are tricky: you can\u2019t sound them out.', 'We just remember them.'], show: {words: ['was', 'they', 'have', 'said', 'what']}},
   {t: ['"was" looks like it should rhyme with "has", but it doesn\u2019t.'], show: {words: ['was'], hl: [0]}},
   {t: ['Some look alike: where and were, then and them. Check the end!'], show: {words: ['where', 'were', 'then', 'them']}},
   {t: ['Find the tricky words in this sentence.'], show: {words: ['They', 'said', 'it', 'was', 'fun.'], hl: [0, 1, 3]}}]},
  {goal: 'Two letters can team up to make one new sound.', tip: 'sh, ch, th and wh are teams. Read them together.', steps: [
   {t: ['s and h team up to make a new sound: sh, like in ship.'], show: {tiles: [[['sh', 'i', 'p'], 0]], pics: [['\u{1F6A2}', 'ship']]}},
   {t: ['c and h make ch, like in chick.'], show: {tiles: [[['ch', 'i', 'ck'], 0]], pics: [['\u{1F424}', 'chick']]}},
   {t: ['t and h make th, like in three. w and h make wh, like in whale.'], show: {pics: [['3\uFE0F\u20E3', 'three'], ['\u{1F433}', 'whale']]}},
   {t: ['The team can be at the end too: fish, bath, peach.'], show: {tiles: [[['fi', 'sh'], 1], [['ba', 'th'], 1], [['pea', 'ch'], 1]]}}]},
  {goal: 'Read a whole sentence and check it makes sense.', tip: 'Check who it is AND what they have.', steps: [
   {t: ['A sentence tells a whole idea.', 'It starts with a big letter and ends with a dot.'], show: {words: ['The', 'cat', 'has', 'a', 'hat.'], hl: [0, 4]}},
   {t: ['Who is it? The cat.', 'What does it have? A hat.'], show: {pics: [['\u{1F431}', 'the cat'], ['\u{1F3A9}', 'a hat']]}},
   {t: ['If one part is wrong, the whole sentence is wrong.', 'This picture shows a dog, not a cat.'], show: {pics: [['\u{1F436}', 'dog'], ['\u{1F3A9}', 'hat']], words: ['The cat has a hat.', 'The dog has a hat.'], hl: [1]}},
   {t: ['Read every word before you choose.'], show: {words: ['The', 'frog', 'has', 'a', 'drum.']}}]},
  {goal: 'A silent e at the end changes the word.', tip: 'See an e at the end? The vowel says its name.', steps: [
   {t: ['Add an e to the end of kit. Now it says kite!', 'The e is silent. It doesn\u2019t make a sound.'], show: {tiles: [[['k', 'i', 't'], -1], [['k', 'i', 't', 'e'], 3]], pics: [['\u{1FA81}', 'kite']]}},
   {t: ['The silent e makes the vowel say its own name.'], show: {words: ['cub \u2192 cube', 'cap \u2192 cape', 'not \u2192 note']}},
   {t: ['So look at the end of the word before you read it.'], show: {pics: [['\u{1F6B2}', 'bike']], words: ['bik', 'bike'], hl: [1]}},
   {t: ['More magic e words: cake, bone, five, smile.'], show: {pics: [['\u{1F382}', 'cake'], ['\u{1F9B4}', 'bone'], ['5\uFE0F\u20E3', 'five'], ['\u{1F60A}', 'smile']]}}]},
  {goal: 'Two letters at the start can blend together. You hear both!', tip: 'Read both letters at the start. Don\u2019t skip one!', steps: [
   {t: ['In frog, f and r sit side by side.', 'You hear both of them, blended fast: fr.'], show: {tiles: [[['f', 'r', 'o', 'g'], -1]], pics: [['\u{1F438}', 'frog']]}},
   {t: ['If you skip the r, frog turns into fog. That\u2019s a different word!'], show: {words: ['frog', 'fog'], hl: [0]}},
   {t: ['Lots of words start with a blend.'], show: {pics: [['\u2B50', 'star'], ['\u{1F570}\uFE0F', 'clock'], ['\u{1F980}', 'crab'], ['\u{1F6F7}', 'sled']]}},
   {t: ['Common blends: st, sp, sn, fr, cr, tr, cl, fl, pl, gr, br, dr.', 'Look at the first two letters every time.'], show: {words: ['st', 'sp', 'sn', 'fr', 'cr', 'tr', 'cl', 'fl', 'pl', 'gr', 'br', 'dr']}}]},
  {goal: 'Two vowels can team up. Usually the first one says its name.', tip: 'When two vowels go walking, the first one does the talking.', steps: [
   {t: ['ee makes the sound you hear in bee and tree.'], show: {tiles: [[['b', 'ee'], 1], [['t', 'r', 'ee'], 2]], pics: [['\u{1F41D}', 'bee'], ['\u{1F333}', 'tree']]}},
   {t: ['ai says the name of a, like in rain and train.'], show: {tiles: [[['r', 'ai', 'n'], 1], [['t', 'r', 'ai', 'n'], 2]], pics: [['\u{1F327}\uFE0F', 'rain'], ['\u{1F686}', 'train']]}},
   {t: ['oa says the name of o, like in boat and goat.'], show: {tiles: [[['b', 'oa', 't'], 1], [['g', 'oa', 't'], 1]], pics: [['\u26F5', 'boat'], ['\u{1F410}', 'goat']]}},
   {t: ['A team is not two sounds. Boat is not bo-at.', 'Some teams make new sounds, like oo in moon.'], show: {pics: [['\u{1F319}', 'moon'], ['\u{1F462}', 'boot']]}}]},
  {goal: 'When r comes after a vowel, it bosses the vowel into a new sound.', tip: 'Spot the vowel + r. Read them together as one sound.', steps: [
   {t: ['a + r makes ar, like in car and star.'], show: {tiles: [[['c', 'ar'], 1], [['s', 't', 'ar'], 2]], pics: [['\u{1F697}', 'car'], ['\u2B50', 'star']]}},
   {t: ['o + r makes or, like in fork and corn.'], show: {tiles: [[['f', 'or', 'k'], 1], [['c', 'or', 'n'], 1]], pics: [['\u{1F374}', 'fork'], ['\u{1F33D}', 'corn']]}},
   {t: ['ir, er and ur all make the same sound, like in bird, her and turtle.'], show: {tiles: [[['b', 'ir', 'd'], 1], [['h', 'er'], 1], [['t', 'ur', 't', 'le'], 1]], pics: [['\u{1F426}', 'bird'], ['\u{1F422}', 'turtle']]}},
   {t: ['Without the r, the word changes: car and cat, fork and fox.'], show: {words: ['car', 'cat', 'fork', 'fox'], hl: [0, 2]}}]},
  {goal: 'Endings change what a word means: -s, -ing and -ed.', tip: '-s: more than one. -ing: happening now. -ed: already happened.', steps: [
   {t: ['Add -s when there is more than one.'], show: {pics: [['\u{1F436}', 'dog'], ['\u{1F436}\u{1F436}', 'dogs']], words: ['dog', 'dogs'], hl: [1]}},
   {t: ['-ing means it is happening right now.', 'Clue words: is, are, now.'], show: {words: ['The dog is', 'jumping', 'now.'], hl: [1]}},
   {t: ['-ed means it already happened.', 'Clue words: yesterday, last night, last week.'], show: {words: ['Yesterday', 'Ben', 'kicked', 'the ball.'], hl: [0, 2]}},
   {t: ['Read the whole sentence with your word. Does it sound right?'], show: {words: ['Sam is swimming. \u2705', 'Sam is swim. \u274C'], hl: [0]}}]},
  {goal: 'Answer who, what and where questions about a story.', tip: 'Look back in the story. Don\u2019t guess!', steps: [
   {t: ['Question words tell you what to look for.'], show: {words: ['Who = a person or animal', 'What = a thing', 'Where = a place']}},
   {t: ['Read the story. Then look back to find the answer.'], show: {story: {s: ['Ana has a green kite.', 'She flies it at the beach.'], hl: 1, q: 'Where does Ana fly the kite?', a: 'at the beach'}}},
   {t: ['A who question: find the name.'], show: {story: {s: ['Ana has a green kite.', 'She flies it at the beach.'], hl: 0, q: 'Who has a kite?', a: 'Ana'}}},
   {t: ['If you aren\u2019t sure, read the story again. Strong readers do that all the time.'], show: {words: ['\ud83d\udd0e Look back', '\u270B Point to it', '\u2705 Then answer']}}]},
  {goal: 'Tell what happened first, next and last.', tip: 'Time words are your map: first, then, after that, last.', steps: [
   {t: ['Stories happen in order, like steps.', 'Time words tell you the order.'], show: {words: ['First', 'Next', 'Then', 'After that', 'Last']}},
   {t: ['Find the time words in this story.'], show: {story: {s: ['First, Jo got a cup.', 'Then she poured the juice.', 'Last, she drank it all.'], hl: 2, q: 'What did Jo do last?', a: 'She drank it all.'}}},
   {t: ['"Right after" means the very next step.'], show: {story: {s: ['First, Jo got a cup.', 'Then she poured the juice.', 'Last, she drank it all.'], hl: 1, q: 'What did Jo do right after she got a cup?', a: 'She poured the juice.'}}},
   {t: ['Some stories have no time words. Then the order of the sentences is the order things happened.'], show: {words: ['1st sentence', '2nd sentence', '3rd sentence']}}]},
  {goal: 'Answer why and how questions.', tip: 'Why asks for a reason. How asks the way it happened.', steps: [
   {t: ['A why question asks for a reason.', 'Look for clue words like because and so.'], show: {story: {s: ['It was cold, so Ben put on his coat.'], hl: 0, q: 'Why did Ben put on his coat?', a: 'It was cold.'}}},
   {t: ['A how question asks the way something was done.'], show: {story: {s: ['Mila\u2019s tower kept falling.', 'She put the big blocks on the bottom.', 'Then it stood up tall.'], hl: 1, q: 'How did Mila fix her tower?', a: 'She put the big blocks on the bottom.'}}},
   {t: ['The reason can be in a different sentence than the thing that happened. Look before and after.'], show: {words: ['What happened?', '\u2192', 'Why? Look nearby.']}},
   {t: ['Check your answer: does it really answer why or how?'], show: {words: ['\u2705 because it was cold', '\u274C a blue coat'], hl: [0]}}]},
  {goal: 'Figure out a new word from the words around it.', tip: 'Use the clues, then try your answer in the sentence.', steps: [
   {t: ['Meeting a new word is normal. Don\u2019t skip it!', 'The sentences around it leave clues.'], show: {story: {s: ['The puppy was ravenous.', 'He gobbled his food in two seconds and begged for more.'], hl: 1, q: 'What does ravenous mean?', a: 'very hungry'}}},
   {t: ['Find the clue words: gobbled, begged for more.', 'A puppy like that is very hungry.'], show: {words: ['gobbled', 'begged for more'], hl: [0, 1]}},
   {t: ['Now test it: put your answer in place of the word.', '"The puppy was very hungry." That makes sense!'], show: {words: ['The puppy was very hungry. \u2705', 'The puppy was very sleepy. \u274C'], hl: [0]}},
   {t: ['Clues can come before or after the new word.'], show: {words: ['\u2190 clues', 'new word', 'clues \u2192'], hl: [1]}}]},
  {goal: 'Find the big idea: what a story is mostly about.', tip: 'The big idea fits most of the sentences, not just one.', steps: [
   {t: ['Every story has small details and one big idea.'], show: {story: {s: ['Owls hunt at night.', 'Their big eyes see in the dark.', 'Their soft feathers let them fly without a sound.'], hl: 0, q: 'What is this mostly about?', a: 'How owls hunt at night'}}},
   {t: ['"Owls have big eyes" is only one detail. It\u2019s too small.', '"Birds" is too big. The story is only about owls.'], show: {words: ['Too small: owls have big eyes', 'Just right: how owls hunt at night', 'Too big: birds'], hl: [1]}},
   {t: ['Hint: the title and the first sentence often tell the big idea.'], show: {words: ['Title', 'First sentence'], hl: [0, 1]}},
   {t: ['Check: does your answer fit most of the sentences?', 'If it only fits one, keep looking.'], show: {words: ['\u2705 fits most sentences', '\u274C fits only one']}}]},
  {goal: 'Be a reading detective: figure out what the story doesn\u2019t say.', tip: 'A clue from the story + what you know = the answer.', steps: [
   {t: ['Sometimes the story doesn\u2019t tell you everything.', 'You figure it out from clues.'], show: {story: {s: ['Leo\u2019s ice cream dripped down his arm.', 'He had to lick it super fast.'], hl: 0, q: 'Is it hot outside?', a: 'Yes'}}},
   {t: ['Clue: the ice cream melts fast.', 'What you know: heat melts ice cream.', 'Clue + what you know = it\u2019s hot!'], show: {words: ['\ud83d\udd0d Clue', '+', '\ud83e\udde0 What I know', '=', '\ud83d\udca1 Answer']}},
   {t: ['To figure out feelings, look at what people do and say.'], show: {story: {s: ['Kai slammed the door.', 'He crossed his arms and would not talk.'], hl: 0, q: 'How does Kai feel?', a: 'angry'}}},
   {t: ['Always ask yourself: how do I know?', 'If you can point to a clue, you\u2019re doing detective work.'], show: {words: ['How do I know?'], hl: [0]}}]},
  {goal: 'Use all your reading tools on longer stories.', tip: 'Read the question first, then find the part of the story that matches.', steps: [
   {t: ['Longer stories have more details. That\u2019s okay!', 'Read the question first so you know what to look for.'], show: {words: ['1. Read the question', '2. Read the story', '3. Find the part that matches']}},
   {t: ['Then decide what kind of question it is.'], show: {words: ['\ud83d\udd0e Right there', '\ud83d\udd75\ufe0f Detective', '\ud83d\udd24 Word clues', '\ud83c\udf33 Big idea']}},
   {t: ['Right there? Find the sentence.', 'Detective? Find a clue and add what you know.', 'Big idea? Think about the whole story.'], show: {words: ['\ud83d\udd0e find it', '\ud83d\udd75\ufe0f clue + me', '\ud83c\udf33 whole story']}},
   {t: ['Stories often show a problem, then how it gets solved.', 'Finding the problem and the fix helps you understand it.'], show: {words: ['Problem', '\u2192', 'What they try', '\u2192', 'How it ends']}}]}
 ];

 function gen(level) {
  level = Math.max(0, Math.min(L.length - 1, level | 0));
  switch (L[level].k) {
   case 'letters': return gLetters(level);
   case 'first': return gFirst(level);
   case 'rhyme': return gRhyme(level);
   case 'sight1': return gSight(level, SIGHT1);
   case 'cvc': return gWord(level, CVC, sounds);
   case 'sight2': return gSight(level, SIGHT2);
   case 'digraph': return gWord(level, DIGRAPH, w => `Look for the two letters that work together, like sh, ch, th or wh. Which word says ${w}?`);
   case 'sentence': return gSentence(level);
   case 'magic': return gWord(level, MAGIC, w => `The e at the end is silent and makes the other vowel say its name. Which word says ${w}?`);
   case 'blend': return gWord(level, BLEND, w => `Both letters at the start make a sound: ${w.slice(0, 2)}. Check that the word has both. Which word says ${w}?`);
   case 'team': return gWord(level, TEAM, w => `Look for the two vowels working as a team in the middle. Which word says ${w}?`);
   case 'rctrl': return gWord(level, RCTRL, w => `Find the vowel with an r after it. The r is bossy and changes the sound. Which word says ${w}?`);
   case 'ending': return gEnding(level);
   case 'who': return gWho(level);
   case 'order': return gOrder(level);
   default: return gPassage(level);
  }
 }
 // For grown-ups: everything the passages say, so they can review it.
 const library = () => L.map((x, lv) => ({lv, x})).filter(o => P[o.x.k]).map(({lv, x}) => ({lv, n: x.n, items: P[x.k].map(([t, s, qs]) => ({t, s, qs}))}));
 window.MBRead = {L, gen, GRADE_START, PHON, IDX, library, TAGS, tagOf, LESSONS, _lists: {FIRST, RHYME, SIGHT1, SIGHT2, CVC, DIGRAPH, MAGIC, BLEND, TEAM, RCTRL, ENDING, P}};
})();
