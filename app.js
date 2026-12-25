{
/* ---------- things you may want to tune ---------- */
const ROUND = 10;                    // exercises per round
const SNACK_ROUNDS = 3;              // rounds per day that earn snacks; after that the pet is full
const GAPS = [1, 1, 3, 7, 16, 35];   // days until an exercise returns, by box 0-5
const levelXp = n => 25 * (n - 1) * (n + 2);   // XP needed for level n: 0, 100, 250, 450, 700 ...

/* ---------- saved state ---------- */
const KEY = 'lotl1';
const fresh = () => ({ v:1, pet:'', placed:false, place:{}, items:{}, xp:0, snacks:0, fed:0, outfit:'', streak:0, best:0, last:0, shield:1, days:{}, right:0, total:0, mute:false, move:0, combo:0, poked:false, words:[] });
let S = fresh(), view = 'home', R = null, sel = null, mood = '', msg = '', arm = false, noStore = false;
let asking = false, hatched = true, lock = 0, lastDay = 0, barFrom = 0, timers = [], taps = 0, lastTap = 0, pokeAt = 0;
// Only accepts what a real save looks like, so a damaged or tampered backup code can't break the app.
function clean(j) {
  if (!j || j.v !== 1 || !j.items || typeof j.items !== 'object') return null;
  const f = fresh(), num = v => Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0;
  for (const k of ['xp','snacks','fed','streak','best','last','shield','right','total','move','combo']) f[k] = num(j[k]);
  f.pet = String(j.pet || '').slice(0, 14); f.placed = !!j.placed; f.mute = !!j.mute; f.poked = !!j.poked;
  f.outfit = OUTFITS.some(o => o.id === j.outfit) ? j.outfit : '';
  for (const t of TOPICS) if (['low','mid','ok'].includes(j.place?.[t.id])) f.place[t.id] = j.place[t.id];
  if (Array.isArray(j.words)) f.words = j.words.slice(0, 500).map(w => Array.isArray(w) && w[0] && w[1] ? [String(w[0]).slice(0, 40), String(w[1]).slice(0, 60), '', ''] : null);
  for (const [id, x] of Object.entries(j.items)) if ((id.startsWith('my-') ? f.words[+id.slice(3)] : !id.includes(':') && known(id)) && x) f.items[id] = { b: Math.min(num(x.b), 5), d: num(x.d) };
  for (const [d, n] of Object.entries(j.days || {})) if (num(d) && num(n)) f.days[num(d)] = num(n);
  return f;
}
const load = () => {
  let raw = null;
  try { raw = localStorage.getItem(KEY); } catch { noStore = true; }
  try { S = clean(JSON.parse(raw)) || S; } catch {}
};
const store = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { noStore = true; } };
const save = () => store(KEY, S);
// The round in progress is saved too, so nothing is lost when the phone closes the app.
const saveRound = () => store(KEY + 'r', view === 'quiz' && R ? { R, sel, day: today() } : null);
const loadRound = () => {
  try {
    const j = JSON.parse(localStorage.getItem(KEY + 'r'));
    if (!j?.R?.q?.length || !j.R.q.every(known) || !(j.R.i < j.R.q.length) || (j.R.test ? S.placed : !S.placed || j.day !== today())) return;
    R = j.R; sel = j.sel; view = 'quiz';
    // The app was closed in the moment between the last move and the result.
    const k = R.state === 'ask' && itemOf(R.q[R.i])[0];
    if (k === 'p' && sel.got.length === R.opts.length / 2 || k === 'b' && sel.hit.length === R.opts.filter(o => o[1]).length) later(500, () => { if (view === 'quiz' && R.state === 'ask') check(); });
  } catch {}
};

/* ---------- helpers ---------- */
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.toLowerCase().replace(/[\u2018\u2019\u00b4`]/g, "'").replace(/\s+/g, ' ').replace(/[\s.!?,]+$/, '').trim();
// Vocabulary themes work like topics. MY holds the words she adds herself.
const MY = { id:'my', name:'Meine Wörter', get items() { return S.words; } };
const THEMES = [...VOCAB, MY];
const topicOf = id => [...TOPICS, ...THEMES].find(t => t.id === id.split('-')[0]);
const wordAt = id => topicOf(id)?.items[+id.split('-')[1]];
const isWord = id => THEMES.some(t => t.id === id.split('-')[0]);
/* A question is either the id of an exercise (sp-3) or made from vocabulary: a letter, then the words.
   k:va-1 flashcard · v:va-1 choose the meaning · w:va-1 write the word · m:va-1,va-2,... connect · p:... pairs */
const wordsIn = q => q.includes(':') ? q.split(':')[1].split(',') : [];
const known = q => (q.includes(':') ? wordsIn(q) : [q]).every(id => !!wordAt(id));
const clear = en => en.split(' / ')[0];
function itemOf(q) {
  if (!q.includes(':')) return wordAt(q);
  const k = q[0], ids = wordsIn(q), [en, de, why, ex] = wordAt(ids[0]);
  if (k === 'm' || k === 'p') return [k, k === 'm' ? 'Was heißt das?' : 'Finde Wort und Bedeutung.', ids.map(id => [clear(wordAt(id)[0]), wordAt(id)[1]]), ''];
  if (k === 'v') {
    const t = topicOf(ids[0]), n = +ids[0].split('-')[1], pool = [...idsOf(t).filter(id => id !== ids[0]), ...idsOf(VOCAB[0])].map(id => wordAt(id)[1]).filter(d => d !== de);
    const far = t === MY ? [0, 1] : [n % (t.items.length - 1), (n + 5) % (t.items.length - 1)];
    return [k, clear(en), de, [...new Set([...far.map(i => pool[i]), ...pool])].slice(0, 2), ex, why];
  }
  return k === 'w' ? [k, de, en.split(/ ?\/ ?/), clear(en), ex, why] : [k, clear(en), de, ex, why];
}
const idsOf = t => t.items.map((x, i) => x && t.id + '-' + i).filter(Boolean);
const level = () => { let n = 1; while (S.xp >= levelXp(n + 1)) n++; return n; };
const stage = () => { let k = 0; STAGES.forEach((s, i) => { if (S.fed >= s[1]) k = i; }); return k; };
const mastery = t => Math.round(100 * idsOf(t).reduce((a, id) => a + Math.min(S.items[id]?.b || 0, 3), 0) / (3 * (idsOf(t).length || 1)));
const due = () => Object.keys(S.items).filter(id => S.items[id].d <= today() && known(id));
const streakNow = () => { const g = today() - S.last; return g <= 1 + S.shield ? S.streak : 0; };
const rounds = () => S.days[today()] || 0;
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const later = (ms, f) => timers.push(setTimeout(f, ms));
const calm = () => { timers.forEach(clearTimeout); timers = []; SND.hush(); };   // stop a running dance
// The English sentence of an exercise, exactly as it was recorded for voice.js.
const spoken = it => { const k = it[0];
  return 'mspb'.includes(k) || /Welches|heißt/.test(it[1]) ? '' : k === 'k' ? (sel && it[3]) || it[1] : k === 'v' ? it[1] : k === 'w' ? it[3] : full(it).replace(/^\w+ \(.*?\): /, '').replace(/ \([^)]*\)$/, ''); };
// Only for sentences without a recording, for example new ones added to data.js: the phone's own voice.
const phoneVoice = t => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = .9; speechSynthesis.speak(u); } catch {} };
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, pen = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${d}</svg>`;
const starIcon = c => ico(`<path d="M12 2l3 6.500 7 .800-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`);
const I = {
  day:ico('<rect x="2" y="4" width="20" height="18" rx="5" fill="#fff"/><path d="M2 10V9a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v1z" fill="#ff6f8f"/><path d="M7 2v4M17 2v4" stroke="#0b2f40" stroke-width="2.500" stroke-linecap="round"/><path d="M8 15.500l3 3 5-5.500" stroke="#22995c" stroke-width="2.800" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  star:starIcon('#ffcf33'),
  shrimp:ico('<path d="M20 6C12 2 4 7 4 14c0 4 3 7 7 7l1-4c-2 0-3-1-3-3 0-4 4-6 11-4z" fill="#ff9b6b" stroke="#fff" stroke-width="1.200" stroke-linejoin="round"/><path d="M11 21l5 1-4-5z" fill="#e8683a"/><circle cx="16" cy="7" r="1.300" fill="#0c2c3a"/>'),
  tick:pen('<path d="M5 13l5 5L19 7"/>'),
  lock:ico('<path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#0b2f40" stroke-width="2.500"/><rect x="4" y="10" width="16" height="12" rx="4" fill="#0b2f40"/>'),
  home:pen('<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'),
  book:pen('<path d="M12 6C9 4 6 4 3 4v15c3 0 6 0 9 2 3-2 6-2 9-2V4c-3 0-6 0-9 2zv15"/>'),
  cards:pen('<rect x="3" y="7" width="12" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4"/>'),
  me:pen('<circle cx="12" cy="8" r="5"/><path d="M3 22c1-6 5-8 9-8s8 2 9 8"/>'),
  on:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.500 9q2 3 0 6M19 6.500q4 5.500 0 11"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9.500l5 5M22 9.500l-5 5"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'
};
const nav = () => `<nav>${[['home','Start','home'],['topics','Themen','book'],['me','Ich','me']].map(([v,n,i]) => `<button data-go="${v}" ${view === v || (/^(t:|words)/.test(view) && v === 'topics') ? 'aria-current="page"' : ''}>${I[i]}${n}</button>`).join('')}</nav>`;

/* The combo flame: one step hotter and bigger with every right answer in a row. */
function flame(c) {
  const [out, mid, core] = c >= 8 ? ['#3b7bff','#5fd0ff','#ffffff'] : c >= 5 ? ['#e02f8f','#ff7a45','#ffe45c'] : c >= 3 ? ['#f0402f','#ff8a2b','#ffe45c'] : ['#ff7a2f','#ffb02e','#fff0a0'];
  return `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M25 1c3 10 18 16 18 33a19 20 0 0 1-38 0c0-9 5-13 7-20 4 2 6 5 7 9 5-6 7-13 6-22z" fill="${out}"/><path d="M25 16c2 7 11 11 11 21a12 14 0 0 1-24 0c0-6 3-8 4-12 3 1 4 3 5 5 3-4 4-8 4-14z" fill="${mid}"/><path d="M24 32c2 4 6 5 6 11a6 8 0 0 1-12 0c0-5 4-7 6-11z" fill="${core}"/></svg>`;
}
const size = c => 34 + Math.min(c, 8) * 3;
const PRAISE = ['','Super!','Stark!','Heiß!','Weiter so!','Feuer!','Wow!','Mega!','Blaues Feuer!','Wahnsinn!','Unglaublich!'];

/* ---------- choosing what to practise ---------- */
const PLAYFUL = 'mspbhqz';
const playful = q => PLAYFUL.includes(itemOf(q)[0]);
// Playful exercises take turns with the ordinary ones.
const mixed = ids => { const a = ids.filter(id => !playful(id)), b = ids.filter(playful), out = []; while (a.length || b.length) { if (a.length) out.push(a.shift()); if (b.length) out.push(b.shift()); } return out; };
// Avoids two exercises of the same kind in a row where possible.
const spread = ids => { const left = [...ids], out = []; while (left.length) { const last = out.length && itemOf(out[out.length - 1])[0], i = left.findIndex(q => itemOf(q)[0] !== last); out.push(...left.splice(Math.max(i, 0), 1)); } return out; };
const isNew = id => !S.items[id];
const askWord = (id, i) => (S.items[id]?.b >= 1 || i % 2 ? 'w:' : 'v:') + id;      // first recognise it, later write it
function pick(topicId) {
  const now = today(), head = { low:0, mid:.25, ok:.5 };
  if (topicId) {
    const ids = mixed(idsOf(TOPICS.find(t => t.id === topicId)));
    const rank = id => isNew(id) ? 1 : S.items[id].d <= now ? 0 : 2 + S.items[id].b;
    return spread(ids.map((id, i) => [rank(id), i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, ROUND).map(x => x[2]));
  }
  const back = shuffle(due()).sort((a, b) => S.items[a].b - S.items[b].b);
  const words = back.filter(isWord).slice(0, 3), out = [...words, ...back.filter(id => !isWord(id)).slice(0, 6 - words.length)];
  // New exercises come from the two topics that need them most: weak ones first, but topics take
  // turns as she works through them, and the year 7 topics join once the basics are well under way.
  const turn = t => idsOf(t).filter(id => !isNew(id)).length / t.items.length + head[S.place[t.id] || 'low'] + (t.soon ? 0 : (t.part - 1) * .5);
  const open = TOPICS.filter(t => idsOf(t).some(isNew)).sort((a, b) => turn(a) - turn(b));
  const pools = open.map(t => mixed(idsOf(t).filter(isNew)));
  if (pools[1]?.length > 1 && !playful(pools[1][0])) pools[1].unshift(pools[1].splice(1, 1)[0]);      // so the two topics don't bring the same kind together
  for (let k = 0; k < pools.length && out.length < ROUND; k += 2)
    while (out.length < ROUND && (pools[k].length || pools[k + 1]?.length))
      for (const p of [pools[k], pools[k + 1]]) if (p?.length && out.length < ROUND) out.push(p.shift());
  if (out.length < ROUND) {
    const rest = Object.keys(S.items).filter(id => !out.includes(id) && known(id)).sort((a, b) => S.items[a].b - S.items[b].b);
    out.push(...rest.slice(0, ROUND - out.length));
  }
  // Every round gets at least three playful exercises, if need be ones she has done before.
  const fun = Object.keys(S.items).filter(id => known(id) && !isWord(id) && playful(id) && !out.includes(id)).sort((a, b) => S.items[a].d - S.items[b].d);
  const plain = id => isWord(id) || !playful(id);
  while (fun.length && out.length - out.filter(plain).length < 3) {
    let i = out.length - 1; while (i >= 0 && !(plain(out[i]) && isNew(out[i]))) i--;
    if (i < 0) i = out.map(plain).lastIndexOf(true);
    out.splice(i, 1, fun.shift());
  }
  return spread(shuffle(out).map((id, i) => isWord(id) ? askWord(id, i) : id));
}
/* A vocabulary round: up to four new words as flashcards, then connect them, then one question for each,
   with older words mixed in. Without new words: find the pairs, then questions. */
function pickWords(themeId) {
  const ids = idsOf(topicOf(themeId + '-0')), fresh = ids.filter(isNew).slice(0, 4);
  const old = ids.filter(id => !isNew(id)).sort((a, b) => S.items[a].d - S.items[b].d || S.items[a].b - S.items[b].b);
  const again = fresh.length ? old.filter(id => S.items[id].d <= today()).slice(0, 4) : old.slice(0, 8);
  const group = [...fresh, ...old].slice(0, 4), other = new Set(group.flatMap(id => [clear(wordAt(id)[0]), wordAt(id)[1]])).size === group.length * 2;
  const game = group.length > 2 && other ? [(fresh.length ? 'm:' : 'p:') + group.join()] : [];
  return [...fresh.map(id => 'k:' + id), ...game, ...spread(shuffle([...again, ...fresh]).map(askWord))];
}
function start(ids, test, topic) {
  R = { q: ids, i: 0, n: ids.length, test, topic, retry: [], ok: 0, gain: 0, done: 0, state: 'ask', before: level(), bstage: stage() };
  calm(); asking = false; barFrom = 0; prepare(); view = 'quiz'; draw();
}
function prepare() {
  const it = itemOf(R.q[R.i]); sel = null; R.state = 'ask';
  const k = it[0]; R.fix = null;
  R.opts = 'cqzv'.includes(k) ? shuffle([it[2], ...it[3]]) : k === 'o' ? shuffle(it[2].split(' ')) : k === 'h' ? shuffle([...it[1].split(' '), ...it[2]])
    : k === 'm' ? shuffle(it[2].map(p => p[1])) : k === 's' ? shuffle(it[2].flatMap(([, w], n) => w.map(w => [w, n])))
    : k === 'p' ? shuffle(it[2].flatMap((p, n) => p.map(w => [w, n]))) : k === 'b' ? shuffle([...it[2].map(w => [w, 1]), ...it[3].map(w => [w, 0])]) : null;
  if (k === 'h') sel = [];
  if (k === 'm') sel = { to: it[2].map(() => null), a: null, b: null };       // to: the box each left box is connected with; a, b: chosen box
  if (k === 's') sel = { at: R.opts.map(() => null), cur: 0 };
  if (k === 'p') sel = { open: [], got: [] };
  if (k === 'b') sel = { hit: [], miss: [], last: -1 };
  if (it[0] === 'o') { while (R.opts.join(' ') === it[2]) R.opts = shuffle(R.opts); sel = []; }
}
const xParts = s => s.split(' ').map(w => { const m = w.match(/^(.*)\*(.+?)\*(.*)$/); return m ? { w: m[1] + m[2] + m[3], bad: m[2] } : { w }; });
const full = it => it[0] === 'o' || it[0] === 'q' ? it[2] : it[0] === 'h' ? it[1] : it[0] === 'z' ? it[1].replace('___', it[2]) : it[0] === 'x' ? it[1].replace(/\*.+?\*/, it[2]) : it[1].includes('___') ? it[1].replace('___', it[0] === 'c' ? it[2] : it[2][0]).replace(" '", "'") : it[2];

function check(skip) {
  if (R.state !== 'ask') return;
  const id = R.q[R.i], it = itemOf(id);
  let ok = false;
  if (!skip) {
    const k = it[0];
    if ('cqzv'.includes(k)) ok = sel === it[2];
    if (k === 'w') { const box = document.getElementById('answer'), bare = w => norm(w).replace(/^(to|the|an?) /, ''); if (!norm(box.value)) return nudge(); sel = box.value; ok = it[2].map(bare).includes(bare(sel)); }
    if (k === 'h') ok = sel.map(i => R.opts[i]).join(' ') === it[1];
    if (k === 'm') { R.fix = it[2].filter((p, i) => R.opts[sel.to[i]] !== p[1]).map(p => p.join(' – ')); ok = !R.fix.length; }
    if (k === 's') { R.fix = R.opts.filter(([, n], i) => sel.at[i] !== n).map(([w, n]) => `${w} – ${it[2][n][0]}`); ok = !R.fix.length; }
    if (k === 'p') ok = true;
    if (k === 'b') ok = !sel.miss.length;
    if (it[0] === 't') { const v = norm(document.getElementById('answer').value); if (!v) return nudge(); sel = document.getElementById('answer').value; ok = it[2].map(norm).includes(v); }
    if (it[0] === 'o') ok = sel.map(i => R.opts[i]).join(' ') === it[2];
    if (it[0] === 'x') ok = !!xParts(it[1])[sel]?.bad;
  }
  const first = !R.retry.includes(id), now = today(), own = !id.includes(':') ? id : 'vw'.includes(id[0]) ? id.slice(2) : '', old = S.items[own];   // own: what the result is saved under
  if (first && !own) { S.total++; if (ok) { S.right++; R.ok++; } }
  if (first && own) {
    if (!R.test) { S.total++; if (ok) S.right++; }
    if (ok) R.ok++;
    const b = R.test ? (ok ? 2 : 0) : !ok ? 0 : !old ? 1 : old.d <= now ? Math.min(old.b + 1, 5) : old.b;
    const early = ok && old && old.d > now && !R.test;     // practised before it was due: keep the schedule
    if (!R.test || ok) S.items[own] = { b, d: early ? old.d : now + GAPS[b] };
    else delete S.items[own];
  }
  if (R.test) {
    (R.res ||= {})[id] = ok; save(); SND.play('tap'); next(); return;
  }
  R.lost = ok ? 0 : R.combo || 0; R.combo = ok ? (R.combo || 0) + 1 : 0;
  R.top = Math.max(R.top || 0, R.combo); S.combo = Math.max(S.combo, R.combo);
  R.gain += ok ? (first ? 10 : 5) + Math.min(R.combo - 1, 5) : 0;       // a combo earns up to 5 extra XP
  if (ok) R.done++; else { if (first) R.retry.push(id); R.q.push(id); }
  R.state = ok ? 'ok' : 'no'; R.first = first;
  save(); SND.play(ok ? 'good' : 'bad', R.combo); draw();
}
function nudge() { const a = document.getElementById('answer'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); a.focus({ preventScroll: true }); }
function next() {
  SND.hush();
  R.i++;
  if (R.i < R.q.length) { prepare(); draw(); return; }
  R.test ? finishTest() : finish();
}
function finishTest() {
  for (const t of TOPICS) {
    const n = t.test.length, k = t.test.filter(i => R.res[t.id + '-' + i]).length;
    S.place[t.id] = k === n ? 'ok' : k ? 'mid' : 'low';
  }
  S.placed = true; S.snacks++; save(); view = 'hatch'; hatched = false; draw();
  SND.play('knock');
  later(1700, () => { hatched = true; SND.play('hatch'); draw(); });
}
function finish() {
  const d = today(), gap = d - S.last;
  if (!rounds()) {
    if (gap <= 1 && S.streak) S.streak++;          // gap can be below 1 after travelling west
    else if (S.streak && gap - 1 <= S.shield) { S.shield -= gap - 1; S.streak++; R.shielded = gap - 1; }   // one protection per missed day
    else S.streak = 1;
    if (S.streak % 5 === 0) S.shield = Math.min(S.shield + 1, 2);
    S.last = d; S.best = Math.max(S.best, S.streak); R.newDay = true;
  }
  S.days[d] = rounds() + 1;
  if (R.ok === R.n) R.gain += 20;
  S.xp += R.gain;
  R.snack = S.days[d] <= SNACK_ROUNDS ? 1 + (R.ok === R.n ? 1 : 0) : 0;
  S.snacks += R.snack;
  save(); view = 'done'; const up = level() > R.before;
  mood = R.ok === R.n ? 'dance' : 'happy'; if (mood === 'dance') S.move = S.move % 3 + 1;
  save(); draw();
  if (mood === 'dance') { SND.play('tune', S.move); later(4100, () => paint('happy')); if (up) later(4100, () => SND.play('level')); }
  else { SND.play('done'); if (up) later(1000, () => SND.play('level')); }
}

/* ---------- screens ---------- */
const head = t => `<div class="head-bar"><h1>${t}</h1></div>`;
const stars = t => { const m = mastery(t), n = m >= 95 ? 3 : m >= 60 ? 2 : m >= 25 ? 1 : 0; return `<span class="stars" role="img" aria-label="${n} von 3 Sternen">${[1,2,3].map(i => starIcon(i <= n ? '#fff6c2' : '#0b2f4038')).join('')}</span>`; };
const COLORS = [['#ffcf33','#d08f00'],['#ff9db3','#c94768'],['#7be6ac','#22995c'],['#b9a5ff','#7a5fd6'],['#ffab73','#cf6a28'],['#7fd0ff','#2f8cc4']];
const confetti = () => `<div class="confetti" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${COLORS[i % 6][0]};animation-delay:${(i * 7 % 12) / 10}s"></i>`).join('')}</div>`;
// Puts the speech bubble just above the pet's head, whatever its size.
const bubbleAt = () => { const s = SIZE[stage()], top = 252 - (S.outfit ? 226 : 190) * s; return `--s:calc(min(100vw, 520px) * var(--z) * ${((285 - top) / 360).toFixed(3)} - 4px)`; };
const VEIL = () => `<div class="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="q"><h2 id="q">Schon aufhören?</h2><p>${R.test ? 'Dann startet das Quiz wieder von vorn.' : 'Dann gibt es keinen Snack für diese Runde.'}</p><button class="big" data-do="stay">Weitermachen</button><button class="quiet" data-do="leave">Aufhören</button></div></div>`;

// The length of the longest word, so long words get smaller letters instead of breaking (see --c in style.css).
const longest = ws => `--c:${Math.min(13, Math.max(...ws.join(' ').split(/[ \u00ad-]/).map(w => w.length)))}`;
/* The playful exercises. ask: still open, otherwise the result is shown. */
const GAME = {
  m(it, ask) {
    const box = (side, i, w, cls) => `<button class="end ${side} ${cls}" data-end="${side}${i}" aria-pressed="${sel[side === 'l' ? 'a' : 'b'] === i}" ${ask ? '' : 'disabled'}>${esc(w)}</button>`;
    const good = i => R.opts[sel.to[i]] === it[2][i][1];
    return `<div class="link" style="${longest([...it[2].map(p => p[0]), ...R.opts])}"><svg aria-hidden="true"></svg><div>${it[2].map((p, i) => box('l', i, p[0], ask ? (sel.to[i] !== null ? 'on' : '') : good(i) ? 'ok' : 'no')).join('')}</div>
      <div>${R.opts.map((w, i) => { const l = sel.to.indexOf(i); return box('r', i, w, ask ? (l >= 0 ? 'on' : '') : good(l) ? 'ok' : 'no'); }).join('')}</div></div>`;
  },
  s(it, ask) {
    const chip = (i, cls = '') => `<button class="tile ${cls}" data-chip="${i}" aria-pressed="${ask && sel.cur === i}" ${ask ? '' : 'disabled'}>${esc(R.opts[i][0])}</button>`, all = R.opts.map((_, i) => i);
    const left = all.filter(i => sel.at[i] === null);
    return `${ask ? `<div class="tiles">${left.map(i => chip(i)).join('')}</div>` : ''}
      <div class="nets n${it[2].length}">${it[2].map(([name], n) => `<div class="net" data-net="${n}"><button data-net="${n}" ${ask && left.length ? '' : 'disabled'}>${esc(name)}</button>${all.filter(i => sel.at[i] === n).map(i => chip(i, ask ? '' : R.opts[i][1] === n ? 'ok' : 'no')).join('')}</div>`).join('')}</div>`;
  },
  p(it, ask) {
    return `<div class="pairs" style="${longest(it[2].flat())}">${R.opts.map(([w, n], i) => { const got = sel.got.includes(n), up = got || sel.open.includes(i); return `<button class="flip ${got ? 'ok' : up ? 'up' : ''} ${sel.open[sel.open.length - 1] === i || (got && sel.just === n) ? 'new' : ''}" data-pair="${i}" ${got || !ask ? 'disabled' : ''} ${up ? '' : `aria-label="Karte ${i + 1}"`}>${up ? esc(w) : '?'}</button>`; }).join('')}</div>`;
  },
  b(it, ask) {
    return `<div class="bubbles" style="${longest([...it[2], ...it[3]])}">${R.opts.map(([w, y], i) => { const hit = sel.hit.includes(i), miss = sel.miss.includes(i); return `<button class="bubble ${hit ? (ask ? 'gone' : 'ok') : miss ? 'no' : ''} ${sel.last === i ? 'last' : ''}" style="--w:${i}" data-bub="${i}" ${hit || miss || !ask ? 'disabled' : ''}>${esc(w)}</button>`; }).join('')}</div>`;
  }
};
// since: from a point until today. for: how long. ago: back from today to a point.
function timeline(it) {
  const k = it[2], w = `<text x="${k === 'since' ? 46 : 170}" y="${k === 'since' ? 84 : 26}" text-anchor="middle">${esc(it[4])}</text>`;
  const mark = { since:'<path d="M46 46H276" class="hot"/><circle cx="46" cy="46" r="13" class="pin"/>', for:'<path d="M46 46H294" class="hot"/><path d="M46 32v28M294 32v28" class="end"/>', ago:'<path d="M286 34Q170 6 56 32" class="arc"/><path d="M70 18L54 33l21 5" class="arc"/><circle cx="46" cy="46" r="13" class="pin"/>' }[k];
  return `<svg class="time" viewBox="0 ${k === 'since' ? 22 : k === 'ago' ? -22 : 0} 340 ${k === 'since' ? 74 : k === 'ago' ? 114 : 92}" role="img" aria-label="Zeitstrahl: ${esc(it[4])}"><path d="M14 46H326" class="axis"/>${mark}<circle cx="294" cy="46" r="13" class="now"/><text x="294" y="84" text-anchor="middle">heute</text>${k === 'ago' ? w.replace('y="26"', 'y="2"') : w}</svg>`;
}
// A flashcard: English in front; German, explanation and example on the back.
function card([, en, de, ex, why]) {
  return `<div class="quiz"><div class="top"><button data-do="quit" aria-label="Runde beenden">${I.x}</button><div class="bar"><i style="width:${100 * R.done / R.n}%"></i></div></div>
    <h2>Neues Wort!</h2><button class="flash ${sel ? 'back' : ''} ${R.turned ? 'turn' : ''}" data-do="turn">${sel ? `<b>${esc(de)}</b>${why ? `<span>${esc(why)}</span>` : ''}${ex ? `<i lang="en">${esc(ex)}</i>` : ''}` : `<b lang="en">${esc(en)}</b>`}</button>
    <button class="listen" data-do="say">${I.on}Anhören</button>
    <div class="foot"><button class="big" data-do="${sel ? 'got' : 'turn'}">${sel ? 'Weiter' : 'Umdrehen'}</button></div>${asking ? VEIL() : ''}</div>`;
}
const V = {
  hello() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), own = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    const hosted = !/claude/.test(location.hostname);
    return `<div class="scene">${scene(-1)}</div><div class="pad">
      <h1>Wer steckt im Ei?</h1>
      ${ios && !own && hosted ? `<div class="rule"><h3>Zuerst installieren!</h3><p>Tippe auf <b>Teilen</b>, dann auf <b>Zum Home-Bildschirm</b>. Öffne Lotl danach von dort.</p></div>` : '<p>Mach das Quiz, dann schlüpft es!</p>'}
      <input id="petname" aria-label="Name für dein Axolotl" maxlength="14" autocomplete="off" placeholder="Gib ihm einen Namen" value="${esc(S.pet)}">
      <button class="big" data-do="test">Los!</button>
      <p class="soft" style="text-align:center">${TOPICS.reduce((a, t) => a + t.test.length, 0)} Fragen. Keine Note!</p></div>`;
  },
  hatch() {
    if (!hatched) return `<div class="scene">${scene(-1, '', 'crack')}</div><div class="pad" role="status"><h1 style="text-align:center">Es bewegt sich!</h1></div>`;
    const g = (...k) => k.flatMap(k => TOPICS.filter(t => S.place[t.id] === k)).map(t => `<span>${t.name}</span>`);
    const row = (h, a, c) => a.length ? `<div><h3>${h}</h3><div class="chips ${c}">${a.slice(0, 4).join('')}</div></div>` : '';
    return `<div class="scene">${confetti()}${scene(0, '', 'happy')}</div><div class="pad"><h1>Hallo, ${esc(S.pet)}!</h1>
      ${row('Kannst du schon', g('ok'), 'ok')}${row('Üben wir zuerst', g('low', 'mid'), '')}
      <button class="big stick" data-go="home">Weiter</button></div>`;
  },
  home() {
    const l = level(), st = stage(), nx = STAGES[st + 1], str = streakNow(), d = today(), wd = (new Date().getDay() + 6) % 7, full = rounds() >= SNACK_ROUNDS && !S.snacks;
    const growing = mood === 'eat' && S.fed === STAGES[st][1] && st > 0;
    const days = ['Mo','Di','Mi','Do','Fr','Sa','So'].map((w, i) => { const on = S.days[d - wd + i]; return `<div class="${on ? 'on' : ''} ${i === wd ? 'now' : ''}"><b>${on ? I.tick : ''}</b>${w}</div>`; }).join('');
    const hint = !msg && !mood ? (!S.poked ? 'Tipp mich an!' : full ? 'Satt! Bis morgen!' : '') : msg;
    return `<div class="home" style="flex:1;display:flex;flex-direction:column"><div class="scene"><div class="stats"><span role="img" aria-label="${many(str, 'Tag', 'Tage')} in Folge">${I.day}${str}</span><span role="img" aria-label="Level ${l}">${I.star}${l}</span></div>
      <button class="snd" data-do="mute" aria-label="${S.mute ? 'Ton einschalten' : 'Ton ausschalten'}">${S.mute ? I.off : I.on}</button>
      <div class="name"><h1>${esc(S.pet)}</h1>${nx ? `<div class="grow" role="img" aria-label="Noch ${many(nx[1] - S.fed, 'Snack', 'Snacks')} bis zum Wachsen"><span class="bar"><i style="width:${100 * (S.fed - STAGES[st][1]) / (nx[1] - STAGES[st][1])}%"></i></span>${nx[1] - S.fed}${I.shrimp}</div>` : ''}</div>
      ${scene(growing ? st - 1 : st, S.outfit, mood, S.move)}<div class="say" role="status" style="${bubbleAt()}">${hint ? `<span>${esc(hint)}</span>` : ''}</div></div>
      <div class="sand"><div class="play">${S.snacks ? `<button class="feed" data-do="feed" aria-label="Füttern, ${many(S.snacks, 'Snack', 'Snacks')}">${I.shrimp}<b>${S.snacks}</b></button>` : ''}<button class="big" data-do="round">${rounds() ? 'Weiter!' : 'Los!'}</button><button class="feed deck" data-go="words" aria-label="Wörter lernen">${I.cards}</button></div>
      <div class="week">${days}</div>
      ${noStore ? '<p>Achtung: Dieser Browser speichert nichts.</p>' : ''}</div></div>${nav()}`;
  },
  topics() {
    const list = p => `<div class="cards">${TOPICS.filter(t => t.part === p).map((t, i) => `<button class="card" data-go="t:${t.id}" style="--c:${COLORS[i % 6][0]};--d:${COLORS[i % 6][1]}"><h3>${t.name}</h3>${stars(t)}</button>`).join('')}</div>`;
    return `${head('Themen')}<div class="pad"><button class="card own" data-go="words" style="--c:#ffcf33;--d:#d08f00"><h3>Wörter lernen</h3>${I.cards}</button><h2>Wörter für die Schule</h2><div class="cards">${VOCAB.map((t, i) => t.school ? `<button class="card" data-go="t:${t.id}" style="--c:${COLORS[(i + 1) % 6][0]};--d:${COLORS[(i + 1) % 6][1]}"><h3>${t.name}</h3>${stars(t)}</button>` : '').join('')}</div><h2>Grundlagen</h2>${list(1)}<h2>Klasse 7</h2>${list(2)}</div>${nav()}`;
  },
  topic(id) {
    const t = TOPICS.find(t => t.id === id);
    return `${head(t.name)}<div class="pad"><button class="big" data-do="round" data-topic="${id}">Üben!</button><div class="rule">${t.rule}</div><button class="quiet line" data-go="topics">Zurück</button></div>${nav()}`;
  },
  me() {
    const l = level(), a = levelXp(l), z = levelXp(l + 1), weak = TOPICS.map((t, i) => [t, i, idsOf(t).filter(id => S.items[id]?.b === 0).length]).filter(x => x[2]).sort((a, b) => b[2] - a[2]).slice(0, 2);
    return `${head('Ich')}<div class="pad">
      <div class="nums"><div>${I.day}<b>${S.best}</b>Tage am Stück</div><div>${flame(S.combo)}<b>${S.combo}</b>beste Flamme</div><div>${I.star}<b>${l}</b>Level</div></div>
      <div role="img" aria-label="Noch ${z - S.xp} XP bis Level ${l + 1}"><div class="bar"><i style="width:${100 * (S.xp - a) / (z - a)}%"></i></div><p class="soft" style="text-align:center;margin-top:4px">Noch ${z - S.xp} XP bis Level ${l + 1}</p></div>
      <h2>Outfits</h2><div class="fit">${OUTFITS.map(o => `<button data-fit="${o.id}" aria-label="${o.name}${o.lvl > l ? ', ab Level ' + o.lvl : ''}" aria-pressed="${S.outfit === o.id}" ${o.lvl > l ? 'disabled' : ''}>${portrait(Math.max(stage(), 1), o.id, S.outfit === o.id ? 'happy' : 'rest')}${o.lvl > l ? `Level ${o.lvl}` : o.name}</button>`).join('')}</div>
      ${weak.length ? `<h2>Übe das nochmal</h2><div class="cards">${weak.map(([t, i]) => `<button class="card" data-go="t:${t.id}" style="--c:${COLORS[i % 6][0]};--d:${COLORS[i % 6][1]}"><h3>${t.name}</h3>${stars(t)}</button>`).join('')}</div>` : ''}
      <h2>Name</h2><div class="row"><input id="rename" aria-label="Name" maxlength="14" autocomplete="off" value="${esc(S.pet)}"><button class="quiet line" data-do="rename">OK</button></div>
      <details ${msg ? 'open' : ''}><summary>Für Eltern: sichern und löschen</summary><div>
        <p class="soft">Der Fortschritt liegt nur auf diesem Gerät. Der Code bringt ihn auf ein anderes Handy. Verpasst sie einen Tag, rettet ein Serienschutz die Tage am Stück. Übrig: ${S.shield}. Alle fünf Tage kommt einer dazu, höchstens zwei.</p>
        <button class="quiet line" data-do="copy">Code kopieren</button>
        <label for="code" class="soft">Code von einem anderen Gerät</label><textarea id="code" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
        <button class="quiet line" data-do="paste">Code laden</button>
        ${msg ? `<p role="status"><b>${esc(msg)}</b></p>` : ''}
        <button class="quiet line" data-do="wipe">${arm ? 'Wirklich alles löschen?' : 'Von vorn anfangen'}</button></div></details></div>${nav()}`;
  },
  quiz() {
    const id = R.q[R.i], it = itemOf(id), k = it[0], ask = R.state === 'ask', ok = R.state === 'ok', c = R.combo || 0;
    const gap = `<span class="gap">${ask ? '&nbsp;' : esc(k === 'c' || k === 'z' ? it[2] : k === 't' ? it[2][0] : '')}</span>`;
    if (k === 'k') return card(it);
    const task = { c:'Was passt?', t:'Schreib es richtig!', o:'Bau den Satz!', x:'Finde den Fehler!', m:'Verbinde!', s:'Sortiere!', p:'Finde die Paare!', b:'Lass sie platzen!', h:'Hör genau hin!', q:'Was antwortest du?', z:'Was passt?', v:'Was heißt das?', w:'Schreib es auf Englisch!' }[k];
    const german = 'mspbw'.includes(k) || /\b(das|Welches)\b/.test(it[1]), noVoice = !spoken(it), word = k === 'v' || k === 'w', game = 'mspb'.includes(k);
    let body = '';
    if ('cqzv'.includes(k)) body = `<div class="opts">${R.opts.map((o, i) => `<button class="opt ${ask ? '' : o === it[2] ? 'ok' : o === sel ? 'no' : ''}" data-opt="${i}" aria-pressed="${o === sel}" ${ask ? '' : 'disabled'}>${esc(o)}</button>`).join('')}</div>`;
    if (k === 't' || k === 'w') body = `<div class="opts"><span class="hint" lang="en">${esc(k === 't' ? it[3] : ask ? it[3].replace(/^to /, '').split(' ').map(w => w[0] + ' _'.repeat(w.length - 1)).join('   ') : it[3])}</span><input id="answer" aria-label="Deine Antwort" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${ask ? '' : `disabled value="${esc(sel || '')}"`}></div>`;
    if (k === 'o' || k === 'h') body = `<div class="tiles to" aria-label="Dein Satz">${sel.map(i => `<button class="tile ${ask ? '' : ok ? 'ok' : 'no'}" data-back="${i}" ${ask ? '' : 'disabled'}>${esc(R.opts[i])}</button>`).join('')}</div>${ask ? `<div class="tiles">${R.opts.map((w, i) => `<button class="tile ${sel.includes(i) ? 'gone' : ''}" data-tile="${i}">${esc(w)}</button>`).join('')}</div>` : ''}`;
    if (k === 'x') body = `<div class="tiles">${xParts(it[1]).map((p, i) => `<button class="tile ${ask ? '' : p.bad ? 'ok' : sel === i ? 'no' : ''}" data-word="${i}" aria-pressed="${sel === i}" ${ask ? '' : 'disabled'}>${esc(p.w)}</button>`).join('')}</div>`;
    if (GAME[k]) body = GAME[k](it, ask);
    const sentence = k === 'x' ? '' : k === 'h' ? `<button class="listen" data-do="say">${I.on}Anhören</button>` : k === 'q' ? `<div class="chat"><div class="face">${portrait(stage(), S.outfit, 'rest')}</div><p lang="en">${esc(it[1])}</p></div>${ask ? '' : `<p class="me" lang="en">${esc(it[2])}</p>`}`
      : `${k === 'z' ? timeline(it) : ''}<p class="ask ${game ? 'mini' : ''}" ${k === 'o' || german ? '' : 'lang="en"'}>${esc(it[1]).replace('___', gap)}</p>`;
    const ready = k === 't' || k === 'w' || (k === 'o' ? sel.length === R.opts.length : k === 'h' ? sel.length > 0 : k === 'm' ? !sel.to.includes(null) : k === 's' ? !sel.at.includes(null) : sel !== null);
    // The flame: grows while she is on a roll, puffs out after a mistake.
    const burn = c || (R.state === 'no' && R.lost) || 0;
    const fire = R.test ? '' : `<div class="fire ${!burn ? 'none' : R.state === 'ok' ? 'pop' : R.state === 'no' ? 'out' : ''}" style="--f:${size(burn)}px" role="img" aria-label="${c} richtig in Folge">${flame(burn)}${c ? `<b>${c}</b>` : ''}</div>`;
    const why = esc(it[it.length - 1]), more = ok && why;
    return `<div class="quiz ${k === 't' || k === 'w' ? 'typing' : ''}"><div class="top"><button data-do="quit" aria-label="Runde beenden">${I.x}</button><div class="bar"><i style="width:${100 * (R.test ? R.i : R.done) / R.n}%"></i></div>${fire}</div>
      <h2>${task}</h2>${sentence}${body}
      ${ask ? `<div class="foot wait">${k === 'h' ? '<button class="quiet" data-do="deaf">Ich kann gerade nicht hören</button>' : ''}${k === 'p' || k === 'b' ? `<p class="left" role="status">Noch ${k === 'p' ? it[2].length - sel.got.length : it[2].length - sel.hit.length}</p>` : `<button class="big" data-do="check" ${ready ? '' : 'disabled'}>${R.test ? 'Weiter' : 'Prüfen'}</button>`}${R.test ? '<button class="quiet" data-do="skip">Weiß ich nicht</button>' : ''}</div>`
      : `<div class="fb foot ${ok ? '' : 'bad'}" role="status"><div class="peek">${portrait(stage(), S.outfit, ok ? 'happy' : 'oops')}</div><h2>${ok ? `<span class="blaze" style="--f:${40 + Math.min(c, 10) * 5}px" aria-hidden="true">${flame(c)}<b>${c}</b></span>${PRAISE[Math.min(c, 10)]}` : 'Fast!'}</h2>
        ${word ? `<p style="font-size:22px"><b>${esc(k === 'v' ? it[1] : it[3])} = ${esc(k === 'v' ? it[2] : it[1])}</b></p>${it[4] ? `<p lang="en">${esc(it[4])}</p>` : ''}` : R.fix?.length ? `<div class="chips">${R.fix.map(f => `<span>${esc(f)}</span>`).join('')}</div>` : game || (ok && k !== 'x') ? '' : `<p ${noVoice ? '' : 'lang="en"'} style="font-size:22px"><b>${esc(full(it))}</b></p>`}<p id="why" ${ok ? 'hidden' : ''}>${why}</p>
        <div>${more ? '<button class="quiet line" data-do="why">Warum?</button>' : ''}${!noVoice ? '<button class="quiet line" data-do="say">Anhören</button>' : ''}</div><button class="big" data-do="next">Weiter</button></div>`}</div>
      ${asking ? VEIL() : ''}</div>`;
  },
  words() {
    const c = i => `--c:${COLORS[i % 6][0]};--d:${COLORS[i % 6][1]}`;
    return `${head('Wörter')}<div class="pad"><button class="card own" data-go="t:my" style="${c(0)}"><h3>Meine Wörter</h3><span>${many(idsOf(MY).length, 'Wort', 'Wörter')}</span></button>
      <div class="cards">${VOCAB.map((t, i) => `<button class="card" data-go="t:${t.id}" style="${c(i + 1)}"><h3>${t.name}</h3>${stars(t)}</button>`).join('')}</div></div>${nav()}`;
  },
  theme(id) {
    const t = topicOf(id + '-0'), ids = idsOf(t), mine = t === MY;
    return `${head(t.name)}<div class="pad">${ids.length ? `<button class="big" data-do="learn" data-topic="${id}">${ids.some(isNew) ? 'Karten lernen!' : 'Üben!'}</button>` : '<p>Schreib hier Wörter aus deinem Buch auf. Lotl fragt sie dich dann ab.</p>'}
      ${mine ? `<div class="add"><input id="en" aria-label="Englisch" placeholder="Englisch" lang="en" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next"><input id="de" aria-label="Deutsch" placeholder="Deutsch" maxlength="60" autocomplete="off" autocapitalize="off" enterkeyhint="done"><button class="quiet line" data-do="add">Dazu!</button>${msg ? `<p role="status"><b>${esc(msg)}</b></p>` : ''}</div>` : ''}
      <ul class="list">${(mine ? [...ids].reverse() : ids).map(w => { const [en, de] = wordAt(w); return `<li class="${S.items[w]?.b >= 3 ? 'got' : ''}"><b lang="en">${esc(clear(en))}</b><span>${esc(de)}</span>${mine ? `<button data-do="drop" data-word-id="${w}" aria-label="${esc(en)} löschen">${I.x}</button>` : ''}</li>`; }).join('')}</ul>
      <button class="quiet line" data-go="${from}">Zurück</button></div>${nav()}`;
  },
  done() {
    const l = level(), up = l > R.before, fit = OUTFITS.filter(o => o.lvl > R.before && o.lvl <= l), top = R.top || 0;
    return `<div class="scene">${up || R.ok === R.n ? confetti() : ''}${scene(stage(), S.outfit, mood, S.move)}</div><div class="pad"><h1 style="text-align:center">${up ? `Level ${l}!` : R.ok === R.n ? 'Perfekt!' : 'Geschafft!'}</h1>
      ${fit.length ? `<p style="text-align:center;font-size:22px">Neu: <b>${fit.map(o => o.name).join(' und ')}</b></p>` : ''}
      <div class="nums"><div>${flame(top)}<b>${top}</b>am Stück</div><div>${I.star}<b>+${R.gain}</b>XP</div><div>${I.shrimp}<b>+${R.snack}</b>${R.snack === 1 ? 'Snack' : 'Snacks'}</div></div>
      ${R.shielded ? '<p style="text-align:center">Dein Serienschutz hat deine Tage gerettet!</p>' : ''}
      ${R.snack ? '' : `<p style="text-align:center">${esc(S.pet)} ist satt. Bis morgen!</p>`}
      <button class="big stick" data-go="home">Weiter</button></div>`;
  }
};
/* Transitions. Neighbouring screens and questions push each other aside; otherwise the old one fades out.
   The old screen is kept exactly as it was, and can't be tapped, so quick fingers never have to wait. */
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const place = v => v === 'home' ? 0 : v === 'topics' ? 1 : v === 'words' ? 1.1 : v.startsWith('t:') ? 1.2 : v === 'me' ? 2 : 9;
let ghost = null, seen = '', wasAsking = false;
function leave(kind) {
  ghost?.remove(); ghost = null;
  if (!app.firstChild || still()) return;
  const g = ghost = document.createElement('div'), box = document.createElement('div'), y = window.scrollY;
  const running = app.getAnimations?.({ subtree: true }).map(a => [a.effect.target, a.animationName, a.currentTime]) || [];
  g.className = 'ghost ' + kind; g.inert = true; g.setAttribute('aria-hidden', 'true'); g.dataset.page = document.documentElement.dataset.page || '';
  box.style.minHeight = app.offsetHeight + 'px';
  app.style.setProperty('--was', getComputedStyle(document.documentElement).getPropertyValue('--page'));
  // The menu only turns invisible: without its space the axolotl would drop down.
  box.append(...app.childNodes); box.querySelectorAll('[id]').forEach(e => { if (!e.closest('svg')) e.removeAttribute('id'); });
  g.append(box); document.body.append(g); g.scrollTop = y;
  // Moving elements restarts their animations, so freeze each one where it was.
  for (const a of g.getAnimations?.({ subtree: true }) || []) {
    const at = a.effect.target; if (at === g || at === box) continue;
    const was = running.find(r => r[0] === at && r[1] === a.animationName);
    if (was) { a.pause(); a.currentTime = was[2]; } else a.cancel();
  }
  app.classList.toggle('moving', kind === 'fwd' || kind === 'back');
  setTimeout(() => { if (ghost !== g) return; g.remove(); ghost = null; app.classList.remove('moving'); }, 400);
}
function draw() {
  if (!S.placed && view !== 'quiz' && view !== 'hatch') view = 'hello';
  // Redrawing replaces everything, so keep what was typed and which button had the focus.
  const typed = ['answer','petname','code','rename','en','de'].map(i => [i, document.getElementById(i)?.value]), f = document.activeElement?.closest?.('#app button')?.dataset, k = f && Object.keys(f)[0];
  const spot = k && `[data-${k}="${f[k]}"]`, same = draw.at === view + (R?.i ?? '');
  draw.at = view + (R?.i ?? ''); lastDay = today();
  const key = draw.at + (view === 'hatch' ? hatched : ''), old = seen.replace(/(quiz|hatch|done|home|hello|topics|words|me).*/, '$1'), moved = seen && key !== seen;
  const kind = !moved ? '' : view === 'quiz' && old === 'quiz' ? 'next' : place(view) > 8 || place(old) > 8 ? 'fade' : place(view) >= place(old) ? 'fwd' : 'back';
  if (moved || (wasAsking && !asking)) leave(kind || 'fade');
  seen = key; wasAsking = asking; app.dataset.in = kind;
  document.documentElement.dataset.page = view === 'quiz' ? { ok:'ok', no:'no' }[R.state] || '' : view;
  const at = view.startsWith('t:') && view.slice(2);
  app.innerHTML = at ? (isWord(at + '-0') ? V.theme(at) : V.topic(at)) : V[view]();
  if (same) { for (const [i, v] of typed) { const e = document.getElementById(i); if (e && v !== undefined && !e.disabled) e.value = v; } if (spot) app.querySelector(spot)?.focus({ preventScroll: true }); }
  if (view === 'quiz') {
    const a = document.getElementById('answer'), bar = app.querySelector('.top i'), to = bar.style.width;
    bar.style.width = barFrom + '%'; void bar.offsetWidth; bar.style.width = to; barFrom = parseFloat(to);
    if (asking) app.querySelector('[data-do=stay]').focus();
    else if (R.state === 'ask' && a) a.focus({ preventScroll: true });
    else if (R.state === 'ask') ;
    else { app.querySelector('[data-do=next]').focus({ preventScroll: true }); window.scrollTo?.({ top: app.offsetTop + app.offsetHeight - window.innerHeight, behavior: still() ? 'auto' : 'smooth' }); }
  }
  wires(); saveRound();
}
// Draws the lines between connected boxes.
function wires(from, x, y) {
  const box = app.querySelector('.link'); if (!box) return;
  const o = box.getBoundingClientRect(), svg = box.querySelector('svg'), pin = k => { const e = box.querySelector(`[data-end=${k}]`).getBoundingClientRect(); return [(k[0] === 'l' ? e.right : e.left) - o.left, e.top + e.height / 2 - o.top]; };
  const line = ([a, b], [c, d], col, dash = '') => `<path d="M${a} ${b}C${(a + c) / 2} ${b} ${(a + c) / 2} ${d} ${c} ${d}" stroke="${col}" ${dash}/><circle cx="${a}" cy="${b}" r="9" fill="${col}"/><circle cx="${c}" cy="${d}" r="9" fill="${col}"/>`;
  const it = itemOf(R.q[R.i]), ask = R.state === 'ask';
  svg.innerHTML = sel.to.map((r, l) => r === null ? '' : line(pin('l' + l), pin('r' + r), ask ? COLORS[l + 1][1] : R.opts[r] === it[2][l][1] ? '#22995c' : '#c94768', !ask && R.opts[r] !== it[2][l][1] ? 'stroke-dasharray="4 12"' : '')).join('') + (from ? line(pin(from), [x - o.left, y - o.top], '#d08f00') : '');
}

// Changes only the pet and its speech bubble, so nothing else on the screen jumps.
function paint(m, text) {
  mood = m; if (text !== undefined) msg = text;
  const svg = app.querySelector('.scene>svg'), say = app.querySelector('.say'); if (!svg) return;
  svg.outerHTML = scene(stage(), S.outfit, mood, S.move);
  if (say) say.innerHTML = msg ? `<span>${esc(msg)}</span>` : '';
}
let from = 'words';      // where Zurück leads on a word theme: it can be opened from two pages
const go = v => { calm(); if (v.startsWith('t:') && (view === 'topics' || view === 'words')) from = view; view = v; mood = msg = ''; arm = asking = false; draw(); scrollTo(0, 0); };

/* ---------- taps ---------- */
const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))), dec = s => JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
const DO = {
  test() { S.pet = document.getElementById('petname').value.trim() || 'Lotti'; save(); try { navigator.storage?.persist?.(); } catch {} start(TOPICS.flatMap(t => t.test.map(i => t.id + '-' + i)), true); scrollTo(0, 0); },
  round(b) { start(pick(b.dataset.topic), false, b.dataset.topic); scrollTo(0, 0); },
  feed() {
    if (!S.snacks) return;
    calm(); const was = stage(); S.snacks--; S.fed++; S.move = S.move % 3 + 1; save();
    const grew = stage() > was;
    mood = 'eat'; msg = ''; draw(); scrollTo({ top: 0, behavior: 'smooth' });
    SND.play('gulp');
    later(750, () => { SND.play('crunch'); if (!grew) paint('chew', 'Yummy!'); else mood = 'chew'; });
    later(1550, () => { SND.play('tune', S.move); paint('dance', grew ? `${S.pet} ist gewachsen!` : ''); });
    later(5650, () => { if (grew) SND.play('level'); paint('happy'); });
    later(7600, () => paint('', ''));
  },
  poke() {
    if (view !== 'home' || ['eat','chew','dance'].includes(mood)) return;
    calm(); const now = Date.now();
    taps = now - lastTap < 900 ? taps + 1 : 1; lastTap = now;
    let [m, text, snd] = POKES[pokeAt++ % POKES.length];
    if (S.snacks && pokeAt % 3 === 0) text = 'I am hungry!';
    if (taps >= 6) { [m, text, snd] = ['p-dizzy', 'I am dizzy!', 'dizzy']; taps = 0; lastTap = now + 1500; }   // lots of quick taps
    if (!S.poked) { S.poked = true; save(); }
    SND.play(snd); paint(m, text);
    later(m === 'p-dizzy' ? 2400 : 1400, () => paint('happy')); later(m === 'p-dizzy' ? 3200 : 2200, () => paint('', ''));
  },
  why() { document.getElementById('why').hidden = false; app.querySelector('[data-do=why]').remove(); app.querySelector('.fb').scrollIntoView({ block: 'end' }); },
  mute() { S.mute = !S.mute; SND.set(!S.mute); save(); app.querySelector('.snd').innerHTML = S.mute ? I.off : I.on; app.querySelector('.snd').setAttribute('aria-label', S.mute ? 'Ton einschalten' : 'Ton ausschalten'); SND.play('good'); },
  rename() { const n = document.getElementById('rename').value.trim(); if (n) S.pet = n; save(); SND.play('good'); draw.at = ''; draw(); },
  check() { check(); }, skip() { check(true); }, next() { next(); scrollTo(0, 0); },
  async say(b) {
    const t = spoken(itemOf(R.q[R.i])), quiet = () => app.querySelectorAll('.talk').forEach(e => e.classList.remove('talk'));
    quiet(); b.classList.add('talk');
    if (!await SND.speak(t, quiet)) phoneVoice(t);
  },
  turn() { sel = !sel; R.turned = true; SND.hush(); SND.play('flip'); draw(); },
  got() { R.ok++; R.done++; R.turned = false; SND.play('tap'); next(); scrollTo(0, 0); },
  // No sound right now (on the bus, in class): leave out the listening exercises of this round.
  deaf() {
    const rest = R.q.slice(R.i).filter(q => itemOf(q)[0] !== 'h'), cut = new Set(R.q.slice(R.i).filter(q => itemOf(q)[0] === 'h'));
    R.q = [...R.q.slice(0, R.i), ...rest]; R.n -= cut.size; SND.hush();
    if (R.i < R.q.length) { prepare(); draw(); } else if (R.done) finish(); else go('home');
  },
  learn(b) { start(pickWords(b.dataset.topic), false, b.dataset.topic); scrollTo(0, 0); },
  add() {
    const [en, de] = ['en','de'].map(i => document.getElementById(i)), a = en.value.trim(), b = de.value.trim();
    if (!a || !b) { const e = a ? de : en; e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); return e.focus(); }
    if (idsOf(MY).some(id => norm(wordAt(id)[0]) === norm(a))) { msg = `${a} hast du schon.`; return draw(); }
    if (S.words.length >= 500) { msg = 'Die Liste ist voll.'; return draw(); }
    S.words.push([a, b, '', '']); save(); SND.play('pair'); msg = `${a} ist drin!`; en.value = de.value = ''; draw(); document.getElementById('en').focus({ preventScroll: true });
  },
  drop(b) { const id = b.dataset.wordId; msg = `${wordAt(id)[0]} ist weg.`; S.words[+id.slice(3)] = null; delete S.items[id]; save(); draw(); },
  quit() { if (!R.i && R.state === 'ask') return go('home'); asking = true; draw(); },
  stay() { asking = false; draw(); }, leave() { go('home'); },
  async copy() { const c = enc(S); try { await navigator.clipboard.writeText(c); msg = 'Code kopiert.'; draw(); } catch { msg = 'Markiere den Code und kopiere ihn.'; draw(); document.getElementById('code').value = c; } },
  paste() { try { const j = dec(document.getElementById('code').value); const c = clean(j); if (!c) throw 0; S = c; SND.set(!S.mute); save(); go('home'); } catch { msg = 'Dieser Code passt nicht. Kopiere ihn noch mal ganz.'; draw(); } },
  wipe() { if (!arm) { arm = true; msg = 'Tippe noch einmal, um alles zu löschen.'; draw(); } else { S = fresh(); R = null; SND.set(true); save(); go('home'); } }
};
/* The playful exercises: every move works by tapping, connecting and sorting also by dragging. */
function link(l, r) { sel.to = sel.to.map((x, i) => i === l ? r : x === r ? null : x); sel.a = sel.b = null; SND.play('pair', l); draw(); }
function tapEnd(k) {
  const i = +k.slice(1);
  if (k[0] === 'l') sel.a = sel.a === i ? null : i; else sel.b = sel.b === i ? null : i;
  if (sel.a !== null && sel.b !== null) return link(sel.a, sel.b);
  SND.play('tap'); draw();
}
function put(i, n) {
  sel.at[i] = n; const free = sel.at.findIndex(x => x === null); sel.cur = free < 0 ? null : free;
  SND.play('pop'); draw();
}
function tapPair(i) {
  if (sel.open.length === 2) sel.open = [];
  if (sel.open.includes(i)) return;
  sel.open.push(i); SND.play('flip');
  if (sel.open.length === 2) {
    const [a, b] = sel.open.map(j => R.opts[j][1]), mine = sel;
    if (a === b) {
      sel.got.push(a); sel.just = a; sel.open = []; SND.play('pair', sel.got.length);
      if (sel.got.length === R.opts.length / 2) { draw(); return later(650, () => { if (sel === mine && R.state === 'ask') check(); }); }
    } else later(1100, () => { if (sel === mine && sel.open.length === 2) { sel.open = []; draw(); } });
  }
  draw();
}
function tapBubble(i) {
  const yes = R.opts[i][1]; sel.last = i; (yes ? sel.hit : sel.miss).push(i); SND.play(yes ? 'pop' : 'nope');
  const mine = sel; draw();
  if (sel.hit.length === R.opts.filter(o => o[1]).length) later(450, () => { if (sel === mine && R.state === 'ask') check(); });
}
// A tap on a box to connect, a word or a net.
function tapPlay(at) {
  const end = at.closest('[data-end]'), chip = at.closest('[data-chip]'), net = at.closest('.net');
  if (!(end || chip || net) || view !== 'quiz' || R.state !== 'ask' || asking) return false;
  // As long as words are left, a tap anywhere in a net drops the chosen one there. After that, a tap on a word takes it out again.
  if (end) tapEnd(end.dataset.end);
  else if (net && sel.cur !== null) put(sel.cur, +net.dataset.net);
  else if (chip) { const i = +chip.dataset.chip; sel.at[i] = null; sel.cur = i; SND.play('tap'); draw(); }
  return true;
}
let drag = null, dragged = false;
app.addEventListener('pointerdown', e => {
  dragged = false;
  const b = e.target.closest('[data-end],[data-chip],.net'); if (!b || b.disabled || !e.isPrimary) return;
  drag = { b, id: e.pointerId, end: b.dataset.end, chip: b.dataset.chip, x: e.clientX, y: e.clientY, on: false };
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.end && !drag.chip) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on && Math.hypot(dx, dy) < 9) return;
  if (!drag.b.isConnected) { drag = null; return; }
  drag.on = true;
  if (drag.end) wires(drag.end, e.clientX, e.clientY); else { drag.b.classList.add('drag'); drag.b.style.transform = `translate(${dx}px,${dy}px)`; }
});
const drop = e => {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null; if (view !== 'quiz' || R.state !== 'ask') return;
  // Right after a drag the browser may swallow the click of the next tap, so taps count when the finger lifts.
  if (!d.on) { if (e.type === 'pointerup' && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9 && d.b.isConnected) { dragged = true; tapPlay(e.target); } return; }
  dragged = true; const under = e.type === 'pointercancel' ? [] : document.elementsFromPoint(e.clientX, e.clientY);
  if (d.end) {
    const to = under.map(x => x.closest?.('[data-end]')?.dataset.end).find(k => k && k[0] !== d.end[0]);
    if (!to) return draw();
    const [l, r] = d.end[0] === 'l' ? [d.end, to] : [to, d.end]; link(+l.slice(1), +r.slice(1));
  } else {
    const net = under.map(x => x.closest?.('[data-net]')?.dataset.net).find(n => n !== undefined);
    if (net === undefined) draw(); else put(+d.chip, +net);
  }
};
addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
addEventListener('resize', () => wires()); document.fonts?.ready?.then(() => wires());

app.addEventListener('click', e => {
  if (dragged) { dragged = false; return; }                 // the end of a drag is not a tap
  if (e.target.closest('[data-poke]')) return DO.poke();
  if (tapPlay(e.target)) return;
  const b = e.target.closest('button');
  if (!b || b.disabled) return; const d = b.dataset;
  // A quick double tap must not press the button that appears in the same place.
  if (d.go || d.do) {
    if (Date.now() < lock) return;
    if ((view === 'quiz' && !['why','say','turn'].includes(d.do)) || d.do === 'round' || d.do === 'learn' || d.do === 'test' || d.go) lock = Date.now() + 350;
  }
  if (d.go) { SND.play('tap'); return go(d.go); }
  if (d.do) { if (['test','round','learn','next','quit','stay','leave','copy','paste','wipe'].includes(d.do)) SND.play('tap'); return DO[d.do](b); }
  if (d.pair) return tapPair(+d.pair);
  if (d.bub) return tapBubble(+d.bub);
  SND.play('tap');
  if ('fit' in d) { S.outfit = d.fit; msg = ''; arm = false; save(); return draw(); }
  if (d.opt) sel = R.opts[+d.opt];
  else if (d.word) sel = +d.word;
  else if (d.tile) sel.push(+d.tile);
  else if (d.back) sel = sel.filter(i => i !== +d.back);
  else return;
  draw();
});
app.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'en' || e.target.id === 'de')) { e.preventDefault(); return e.target.id === 'en' && !document.getElementById('de').value ? document.getElementById('de').focus() : DO.add(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-poke]')) { e.preventDefault(); return DO.poke(); } if (e.key === 'Enter' && e.target.id === 'answer') { e.preventDefault(); if (!e.repeat && Date.now() >= lock) { lock = Date.now() + 350; check(); } } else if (e.key === 'Enter' && e.target.id === 'petname') { e.preventDefault(); e.target.blur(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && asking) { asking = false; draw(); } });
document.addEventListener('touchstart', () => {}, { passive: true });   // lets buttons show their pressed state on iPhone
// The app often stays open overnight: refresh streak, week and reviews when she comes back.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (view === 'home' || view === 'done') { calm(); if (mood) paint(view === 'home' ? '' : 'happy', ''); } SND.sleep();
  } else if (lastDay !== today() && view !== 'quiz' && view !== 'done') draw();
});

/* ---------- start ---------- */
load(); loadRound(); SND.set(!S.mute);
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, R, sel, view }));
const boot = d => { if (d?.S) { d = JSON.parse(JSON.stringify(d)); S = clean(d.S) || S; if (d.R) ({ R, sel, view } = d); } draw(); };
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
// Prepares the sound and the other pages while she looks at the start screen, so the first change is as smooth as the rest.
const warm = steps => steps.length && setTimeout(() => {
  const v = steps.shift();
  if (view !== 'home' || mood || ghost) steps.unshift(v);
  else if (v === 'sound') SND.warm();
  else {
    const d = document.createElement('div'); d.className = 'ghost'; d.style.cssText = 'transform:translateX(200vw)'; d.inert = true; d.innerHTML = `<div>${V[v]().replace(/ id="[^"]*"/g, '')}</div>`;
    document.body.append(d); setTimeout(() => d.remove(), 120);
  }
  warm(steps);
}, 350);
warm(['sound', 'topics', 'me', 'words']);
if ('serviceWorker' in navigator && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
