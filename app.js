{
/* ---------- things you may want to tune ---------- */
const ROUND = 10;                    // exercises per round
const SNACK_ROUNDS = 3;              // rounds per day that earn snacks; after that the pet is full
const GAPS = [1, 1, 3, 7, 16, 35];   // days until an exercise returns, by box 0-5
const levelXp = n => 25 * (n - 1) * (n + 2);   // XP needed for level n: 0, 100, 250, 450, 700 ...

/* ---------- saved state ---------- */
const KEY = 'lotl1';
const fresh = () => ({ v:1, pet:'', placed:false, place:{}, items:{}, xp:0, snacks:0, fed:0, outfit:'', streak:0, best:0, last:0, shield:1, days:{}, right:0, total:0, mute:false, move:0, combo:0, poked:false });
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
  for (const [id, x] of Object.entries(j.items)) if (known(id) && x) f.items[id] = { b: Math.min(num(x.b), 5), d: num(x.d) };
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
  } catch {}
};

/* ---------- helpers ---------- */
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.toLowerCase().replace(/[\u2018\u2019\u00b4`]/g, "'").replace(/\s+/g, ' ').replace(/[\s.!?,]+$/, '').trim();
const topicOf = id => TOPICS.find(t => t.id === id.split('-')[0]);
const itemOf = id => topicOf(id).items[+id.split('-')[1]];
const known = id => !!topicOf(id)?.items[+id.split('-')[1]];
const idsOf = t => t.items.map((_, i) => t.id + '-' + i);
const level = () => { let n = 1; while (S.xp >= levelXp(n + 1)) n++; return n; };
const stage = () => { let k = 0; STAGES.forEach((s, i) => { if (S.fed >= s[1]) k = i; }); return k; };
const mastery = t => Math.round(100 * idsOf(t).reduce((a, id) => a + Math.min(S.items[id]?.b || 0, 3), 0) / (3 * t.items.length));
const due = () => Object.keys(S.items).filter(id => S.items[id].d <= today() && known(id));
const streakNow = () => { const g = today() - S.last; return g <= 1 + S.shield ? S.streak : 0; };
const rounds = () => S.days[today()] || 0;
const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
const later = (ms, f) => timers.push(setTimeout(f, ms));
const calm = () => { timers.forEach(clearTimeout); timers = []; SND.hush(); };   // stop a running dance
// The English sentence of an exercise, exactly as it was recorded for voice.js.
const spoken = it => full(it).replace(/^\w+ \(.*?\): /, '').replace(/ \([^)]*\)$/, '');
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
  me:pen('<circle cx="12" cy="8" r="5"/><path d="M3 22c1-6 5-8 9-8s8 2 9 8"/>'),
  on:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.500 9q2 3 0 6M19 6.500q4 5.500 0 11"/></svg>',
  off:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9.500l5 5M22 9.500l-5 5"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'
};
const nav = () => `<nav>${[['home','Start','home'],['topics','Themen','book'],['me','Ich','me']].map(([v,n,i]) => `<button data-go="${v}" ${view === v || (view.startsWith('t:') && v === 'topics') ? 'aria-current="page"' : ''}>${I[i]}${n}</button>`).join('')}</nav>`;

/* The combo flame: one step hotter and bigger with every right answer in a row. */
function flame(c) {
  const [out, mid, core] = c >= 8 ? ['#3b7bff','#5fd0ff','#ffffff'] : c >= 5 ? ['#e02f8f','#ff7a45','#ffe45c'] : c >= 3 ? ['#f0402f','#ff8a2b','#ffe45c'] : ['#ff7a2f','#ffb02e','#fff0a0'];
  return `<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M25 1c3 10 18 16 18 33a19 20 0 0 1-38 0c0-9 5-13 7-20 4 2 6 5 7 9 5-6 7-13 6-22z" fill="${out}"/><path d="M25 16c2 7 11 11 11 21a12 14 0 0 1-24 0c0-6 3-8 4-12 3 1 4 3 5 5 3-4 4-8 4-14z" fill="${mid}"/><path d="M24 32c2 4 6 5 6 11a6 8 0 0 1-12 0c0-5 4-7 6-11z" fill="${core}"/></svg>`;
}
const size = c => 34 + Math.min(c, 8) * 3;
const PRAISE = ['','Super!','Stark!','Heiß!','Weiter so!','Feuer!','Wow!','Mega!','Blaues Feuer!','Wahnsinn!','Unglaublich!'];

/* ---------- choosing what to practise ---------- */
function pick(topicId) {
  const now = today(), head = { low:0, mid:.25, ok:.5 };
  const isNew = id => !S.items[id];
  if (topicId) {
    const ids = idsOf(TOPICS.find(t => t.id === topicId));
    const rank = id => isNew(id) ? 1 : S.items[id].d <= now ? 0 : 2 + S.items[id].b;
    return ids.map((id, i) => [rank(id), i, id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, ROUND).map(x => x[2]);
  }
  const out = shuffle(due()).sort((a, b) => S.items[a].b - S.items[b].b).slice(0, 6);
  // New exercises come from the two topics that need them most: weak ones first, but topics take
  // turns as she works through them, and the year 7 topics join once the basics are well under way.
  const turn = t => idsOf(t).filter(id => !isNew(id)).length / t.items.length + head[S.place[t.id] || 'low'] + (t.part - 1) * .5;
  const open = TOPICS.filter(t => idsOf(t).some(isNew)).sort((a, b) => turn(a) - turn(b));
  const pools = open.map(t => idsOf(t).filter(isNew));
  for (let k = 0; k < pools.length && out.length < ROUND; k += 2)
    while (out.length < ROUND && (pools[k].length || pools[k + 1]?.length))
      for (const p of [pools[k], pools[k + 1]]) if (p?.length && out.length < ROUND) out.push(p.shift());
  if (out.length < ROUND) {
    const rest = Object.keys(S.items).filter(id => !out.includes(id) && known(id)).sort((a, b) => S.items[a].b - S.items[b].b);
    out.push(...rest.slice(0, ROUND - out.length));
  }
  return out;
}
function start(ids, test, topic) {
  R = { q: ids, i: 0, n: ids.length, test, topic, retry: [], ok: 0, gain: 0, done: 0, state: 'ask', before: level(), bstage: stage() };
  calm(); asking = false; barFrom = 0; prepare(); view = 'quiz'; draw();
}
function prepare() {
  const it = itemOf(R.q[R.i]); sel = null; R.state = 'ask';
  R.opts = it[0] === 'c' ? shuffle([it[2], ...it[3]]) : it[0] === 'o' ? shuffle(it[2].split(' ')) : null;
  if (it[0] === 'o') { while (R.opts.join(' ') === it[2]) R.opts = shuffle(R.opts); sel = []; }
}
const xParts = s => s.split(' ').map(w => { const m = w.match(/^(.*)\*(.+?)\*(.*)$/); return m ? { w: m[1] + m[2] + m[3], bad: m[2] } : { w }; });
const full = it => it[0] === 'o' ? it[2] : it[0] === 'x' ? it[1].replace(/\*.+?\*/, it[2]) : it[1].includes('___') ? it[1].replace('___', it[0] === 'c' ? it[2] : it[2][0]).replace(" '", "'") : it[2];

function check(skip) {
  if (R.state !== 'ask') return;
  const id = R.q[R.i], it = itemOf(id);
  let ok = false;
  if (!skip) {
    if (it[0] === 'c') ok = sel === it[2];
    if (it[0] === 't') { const v = norm(document.getElementById('answer').value); if (!v) return nudge(); sel = document.getElementById('answer').value; ok = it[2].map(norm).includes(v); }
    if (it[0] === 'o') ok = sel.map(i => R.opts[i]).join(' ') === it[2];
    if (it[0] === 'x') ok = !!xParts(it[1])[sel]?.bad;
  }
  const first = !R.retry.includes(id), now = today(), old = S.items[id];
  if (first) {
    if (!R.test) { S.total++; if (ok) S.right++; }
    if (ok) R.ok++;
    const b = R.test ? (ok ? 2 : 0) : !ok ? 0 : !old ? 1 : old.d <= now ? Math.min(old.b + 1, 5) : old.b;
    const early = ok && old && old.d > now && !R.test;     // practised before it was due: keep the schedule
    if (!R.test || ok) S.items[id] = { b, d: early ? old.d : now + GAPS[b] };
    else delete S.items[id];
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
      <div class="sand"><div class="play">${S.snacks ? `<button class="feed" data-do="feed" aria-label="Füttern, ${many(S.snacks, 'Snack', 'Snacks')}">${I.shrimp}<b>${S.snacks}</b></button>` : ''}<button class="big" data-do="round">${rounds() ? 'Weiter!' : 'Los!'}</button></div>
      <div class="week">${days}</div>
      ${noStore ? '<p>Achtung: Dieser Browser speichert nichts.</p>' : ''}</div></div>${nav()}`;
  },
  topics() {
    const list = p => `<div class="cards">${TOPICS.filter(t => t.part === p).map((t, i) => `<button class="card" data-go="t:${t.id}" style="--c:${COLORS[i % 6][0]};--d:${COLORS[i % 6][1]}"><h3>${t.name}</h3>${stars(t)}</button>`).join('')}</div>`;
    return `${head('Themen')}<div class="pad"><h2>Grundlagen</h2>${list(1)}<h2>Klasse 7</h2>${list(2)}</div>${nav()}`;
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
    const gap = `<span class="gap">${ask ? '&nbsp;' : esc(k === 'c' ? it[2] : k === 't' ? it[2][0] : '')}</span>`;
    const task = { c:'Was passt?', t:'Schreib es richtig!', o:'Bau den Satz!', x:'Finde den Fehler!' }[k];
    const german = /\b(das|Welches)\b/.test(it[1]), noVoice = /Welches|heißt/.test(it[1]);
    let body = '';
    if (k === 'c') body = `<div class="opts">${R.opts.map((o, i) => `<button class="opt ${ask ? '' : o === it[2] ? 'ok' : o === sel ? 'no' : ''}" data-opt="${i}" aria-pressed="${o === sel}" ${ask ? '' : 'disabled'}>${esc(o)}</button>`).join('')}</div>`;
    if (k === 't') body = `<div class="opts"><span class="hint" lang="en">${esc(it[3])}</span><input id="answer" aria-label="Deine Antwort" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${ask ? '' : `disabled value="${esc(sel || '')}"`}></div>`;
    if (k === 'o') body = `<div class="tiles to" aria-label="Dein Satz">${sel.map(i => `<button class="tile ${ask ? '' : ok ? 'ok' : 'no'}" data-back="${i}" ${ask ? '' : 'disabled'}>${esc(R.opts[i])}</button>`).join('')}</div>${ask ? `<div class="tiles">${R.opts.map((w, i) => `<button class="tile ${sel.includes(i) ? 'gone' : ''}" data-tile="${i}">${esc(w)}</button>`).join('')}</div>` : ''}`;
    if (k === 'x') body = `<div class="tiles">${xParts(it[1]).map((p, i) => `<button class="tile ${ask ? '' : p.bad ? 'ok' : sel === i ? 'no' : ''}" data-word="${i}" aria-pressed="${sel === i}" ${ask ? '' : 'disabled'}>${esc(p.w)}</button>`).join('')}</div>`;
    const sentence = k === 'x' ? '' : `<p class="ask" ${k === 'o' || german ? '' : 'lang="en"'}>${esc(it[1]).replace('___', gap)}</p>`;
    const ready = k === 't' || (k === 'o' ? sel.length === R.opts.length : sel !== null);
    // The flame: grows while she is on a roll, puffs out after a mistake.
    const burn = c || (R.state === 'no' && R.lost) || 0;
    const fire = R.test ? '' : `<div class="fire ${!burn ? 'none' : R.state === 'ok' ? 'pop' : R.state === 'no' ? 'out' : ''}" style="--f:${size(burn)}px" role="img" aria-label="${c} richtig in Folge">${flame(burn)}${c ? `<b>${c}</b>` : ''}</div>`;
    const why = esc(k === 't' || k === 'c' ? it[4] : it[3]);
    return `<div class="quiz ${k === 't' ? 'typing' : ''}"><div class="top"><button data-do="quit" aria-label="Runde beenden">${I.x}</button><div class="bar"><i style="width:${100 * (R.test ? R.i : R.done) / R.n}%"></i></div>${fire}</div>
      <h2>${task}</h2>${sentence}${body}
      ${ask ? `<div class="foot wait"><button class="big" data-do="check" ${ready ? '' : 'disabled'}>${R.test ? 'Weiter' : 'Prüfen'}</button>${R.test ? '<button class="quiet" data-do="skip">Weiß ich nicht</button>' : ''}</div>`
      : `<div class="fb foot ${ok ? '' : 'bad'}" role="status"><div class="peek">${portrait(stage(), S.outfit, ok ? 'happy' : 'oops')}</div><h2>${ok ? `<span class="blaze" style="--f:${40 + Math.min(c, 10) * 5}px" aria-hidden="true">${flame(c)}<b>${c}</b></span>${PRAISE[Math.min(c, 10)]}` : 'Fast!'}</h2>
        ${ok && k !== 'x' ? '' : `<p ${noVoice ? '' : 'lang="en"'} style="font-size:22px"><b>${esc(full(it))}</b></p>`}<p id="why" ${ok ? 'hidden' : ''}>${why}</p>
        <div>${ok ? '<button class="quiet line" data-do="why">Warum?</button>' : ''}${!noVoice ? '<button class="quiet line" data-do="say">Anhören</button>' : ''}</div><button class="big" data-do="next">Weiter</button></div>`}</div>
      ${asking ? `<div class="veil"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="q"><h2 id="q">Schon aufhören?</h2><p>${R.test ? 'Dann startet das Quiz wieder von vorn.' : 'Dann gibt es keinen Snack für diese Runde.'}</p><button class="big" data-do="stay">Weitermachen</button><button class="quiet" data-do="leave">Aufhören</button></div></div>` : ''}`;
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
function draw() {
  if (!S.placed && view !== 'quiz' && view !== 'hatch') view = 'hello';
  // Redrawing replaces everything, so keep what was typed and which button had the focus.
  const typed = ['answer','petname','code','rename'].map(i => [i, document.getElementById(i)?.value]), f = document.activeElement?.closest?.('#app button')?.dataset, k = f && Object.keys(f)[0];
  const spot = k && `[data-${k}="${f[k]}"]`, same = draw.at === view + (R?.i ?? '');
  draw.at = view + (R?.i ?? ''); lastDay = today();
  document.documentElement.dataset.page = view === 'quiz' ? { ok:'ok', no:'no' }[R.state] || '' : view;
  app.innerHTML = view.startsWith('t:') ? V.topic(view.slice(2)) : V[view]();
  if (same) { for (const [i, v] of typed) { const e = document.getElementById(i); if (e && v !== undefined && !e.disabled) e.value = v; } if (spot) app.querySelector(spot)?.focus({ preventScroll: true }); }
  if (view === 'quiz') {
    const a = document.getElementById('answer'), bar = app.querySelector('.top i'), to = bar.style.width;
    bar.style.width = barFrom + '%'; void bar.offsetWidth; bar.style.width = to; barFrom = parseFloat(to);
    if (asking) app.querySelector('[data-do=stay]').focus();
    else if (R.state === 'ask') a?.focus({ preventScroll: true });
    else { app.querySelector('[data-do=next]').focus({ preventScroll: true }); app.querySelector('.fb').scrollIntoView({ block: 'nearest' }); }
  }
  saveRound();
}
// Changes only the pet and its speech bubble, so nothing else on the screen jumps.
function paint(m, text) {
  mood = m; if (text !== undefined) msg = text;
  const svg = app.querySelector('.scene>svg'), say = app.querySelector('.say'); if (!svg) return;
  svg.outerHTML = scene(stage(), S.outfit, mood, S.move);
  if (say) say.innerHTML = msg ? `<span>${esc(msg)}</span>` : '';
}
const go = v => { calm(); view = v; mood = msg = ''; arm = asking = false; draw(); scrollTo(0, 0); };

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
  async say() { const t = spoken(itemOf(R.q[R.i])); if (!await SND.speak(t)) phoneVoice(t); },
  quit() { if (!R.i && R.state === 'ask') return go('home'); asking = true; draw(); },
  stay() { asking = false; draw(); }, leave() { go('home'); },
  async copy() { const c = enc(S); try { await navigator.clipboard.writeText(c); msg = 'Code kopiert.'; draw(); } catch { msg = 'Markiere den Code und kopiere ihn.'; draw(); document.getElementById('code').value = c; } },
  paste() { try { const j = dec(document.getElementById('code').value); const c = clean(j); if (!c) throw 0; S = c; SND.set(!S.mute); save(); go('home'); } catch { msg = 'Dieser Code passt nicht. Kopiere ihn noch mal ganz.'; draw(); } },
  wipe() { if (!arm) { arm = true; msg = 'Tippe noch einmal, um alles zu löschen.'; draw(); } else { S = fresh(); R = null; SND.set(true); save(); go('home'); } }
};
app.addEventListener('click', e => {
  if (e.target.closest('[data-poke]')) return DO.poke();
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  // A quick double tap must not press the button that appears in the same place.
  if (d.go || d.do) {
    if (Date.now() < lock) return;
    if ((view === 'quiz' && !['why','say'].includes(d.do)) || d.do === 'round' || d.do === 'test' || d.go) lock = Date.now() + 350;
  }
  if (d.go) { SND.play('tap'); return go(d.go); }
  if (d.do) { if (['test','round','next','quit','stay','leave','copy','paste','wipe'].includes(d.do)) SND.play('tap'); return DO[d.do](b); }
  SND.play('tap');
  if ('fit' in d) { S.outfit = d.fit; msg = ''; arm = false; save(); return draw(); }
  if (d.opt) sel = R.opts[+d.opt];
  else if (d.word) sel = +d.word;
  else if (d.tile) sel.push(+d.tile);
  else if (d.back) sel = sel.filter(i => i !== +d.back);
  else return;
  draw();
});
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-poke]')) { e.preventDefault(); return DO.poke(); } if (e.key === 'Enter' && e.target.id === 'answer') { e.preventDefault(); if (!e.repeat && Date.now() >= lock) { lock = Date.now() + 350; check(); } } else if (e.key === 'Enter' && e.target.id === 'petname') { e.preventDefault(); e.target.blur(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && asking) { asking = false; draw(); } });
document.addEventListener('touchstart', () => {}, { passive: true });   // lets buttons show their pressed state on iPhone
// The app often stays open overnight: refresh streak, week and reviews when she comes back.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (view === 'home' || view === 'done') { calm(); if (mood) paint(view === 'home' ? '' : 'happy', ''); } else SND.hush();
  } else if (lastDay !== today() && view !== 'quiz' && view !== 'done') draw();
});

/* ---------- start ---------- */
load(); loadRound(); SND.set(!S.mute);
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, R, sel, view }));
const boot = d => { if (d?.S) { d = JSON.parse(JSON.stringify(d)); S = clean(d.S) || S; if (d.R) ({ R, sel, view } = d); } draw(); };
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
if ('serviceWorker' in navigator && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
