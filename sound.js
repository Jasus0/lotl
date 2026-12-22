/* Sound effects are made here in the browser. The spoken sentences come from the recordings in voice.js. */
const SND = (() => {
  let ac = null, out = null, tuneOut = null, on = true, talk = null, turn = 0;
  const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch {} };
  const ready = force => {
    if (!on && !force) return false;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createGain(); out.gain.value = .85; out.connect(ac.destination);
      }
      if (ac.state !== 'running') ac.resume().catch(() => {});
      return true;
    } catch { return false; }
  };
  const HZ = n => 440 * 2 ** ((n - 69) / 12);        // note number to pitch; 60 = middle C
  const tone = (n, at, len, vol = .3, type = 'triangle', to = n, dest = out) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + .02 + at;
    o.type = type; o.frequency.setValueAtTime(HZ(n), t);
    if (to !== n) o.frequency.exponentialRampToValueAtTime(HZ(to), t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g).connect(dest); o.start(t); o.stop(t + len + .03);
  };
  const hiss = (at, len, vol, freq, dest = out) => {
    const n = Math.ceil(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f).connect(g).connect(dest); s.start(ac.currentTime + .02 + at);
  };
  const B = .4;                                       // seconds per beat, same as the dance in style.css
  // three short tunes, one per dance: [note, beat, length in beats]
  const TUNES = [
    [[72,0,.5],[76,.5,.5],[79,1,.5],[76,1.5,.5],[81,2,.5],[79,2.5,.5],[76,3,1],[74,4,.5],[77,4.5,.5],[81,5,.5],[77,5.5,.5],[79,6,.5],[77,6.5,.5],[74,7,1],[72,8,.5],[76,8.5,.5],[79,9,.4],[84,9.5,.9]],
    [[79,0,.4],[79,.5,.4],[84,1,.8],[72,2,.4],[76,2.5,.4],[79,3,.4],[84,3.5,.4],[81,4,.5],[77,4.5,.5],[81,5,.5],[77,5.5,.5],[79,6,.5],[76,6.5,.5],[79,7,.5],[76,7.5,.5],[74,8,.4],[79,8.5,.4],[84,9,1]],
    [[72,0,.8],[75,1,.3],[76,1.25,.7],[79,2,.8],[81,3,.3],[79,3.25,.7],[84,4,.5],[79,4.5,.5],[84,5,.5],[79,5.5,.5],[77,6,.8],[76,7,.3],[74,7.25,.7],[71,8,.5],[74,8.5,.5],[72,9,1]]
  ];
  const BASS = [48,55,48,55,53,60,55,50,55,48];
  const fx = {
    tap()   { tone(76, 0, .05, .08, 'sine'); },
    // right: a bright chime that climbs with every correct answer in a row
    good(c = 1) {
      const n = 72 + [0,2,4,5,7,9,11,12,14,16][Math.min(c, 10) - 1];
      [0, 4, 7, 12].forEach((k, i) => { tone(n + k, i * .06, .26, .26); tone(n + k + 12, i * .06, .16, .08, 'sine'); });
      if (c >= 3) { hiss(.02, .4, .5, 900); hiss(.12, .35, .35, 2600); }                 // the flame flares up
    },
    // wrong: a low cartoon "wah-waah", nothing like the chime
    bad() { tone(53, 0, .2, .3, 'sawtooth', 49); tone(50, .22, .5, .3, 'sawtooth', 41); tone(38, .22, .4, .3, 'sine', 33); },
    giggle() { [84,88,84,89,86].forEach((n, i) => tone(n, i * .085, .08, .2, 'sine', n + 4)); },
    boing()  { tone(52, 0, .32, .34, 'triangle', 76); tone(76, .34, .22, .16, 'triangle', 60); },
    whoosh() { hiss(0, .5, .8, 1200); tone(64, 0, .5, .14, 'sine', 88); },
    blub()   { [0,.12,.26,.36,.5,.62].forEach((t, i) => tone(58 + i * 3, t, .1, .26, 'sine', 72 + i * 3)); },
    dizzy()  { [0,.2,.4,.6].forEach((t, i) => tone(80 - i * 4, t, .2, .2, 'sine', 73 - i * 4)); },
    gulp()  { tone(84, 0, .6, .09, 'sine', 62); },
    crunch(){ [0,.24,.48].forEach(t => { hiss(t, .09, .8, 1700); tone(50, t, .07, .2, 'square', 44); }); },
    knock() { [0,.45,.9,1.12,1.34].forEach(t => { hiss(t, .06, .9, 1100); tone(57, t, .06, .25, 'square', 48); }); },
    hatch() { hiss(0, .2, .9, 2400); [72,76,79,84,88].forEach((n, i) => tone(n, .1 + i * .08, .3, .22)); },
    done()  { [72,76,79].forEach((n, i) => tone(n, i * .12, .18, .24)); tone(84, .36, .5, .26); tone(76, .36, .5, .14); },
    level() { [67,72,76,79,84,88].forEach((n, i) => tone(n, i * .09, .22, .2, 'square')); tone(91, .54, .6, .16, 'square'); },
    tune(k) {
      fx.hush(); tuneOut = ac.createGain(); tuneOut.connect(out);
      TUNES[(k || 1) - 1].forEach(([n, b, l]) => tone(n, b * B, l * B, .2, 'square', n, tuneOut));
      BASS.forEach((n, i) => { tone(n, i * B, .26, .34, 'triangle', n, tuneOut); hiss(i * B + B / 2, .05, .4, 7000, tuneOut); });
    },
    hush() { if (tuneOut) { tuneOut.gain.setTargetAtTime(0, ac.currentTime, .04); tuneOut = null; } }
  };
  const shush = () => { turn++; if (talk) { try { talk.stop(); } catch {} talk = null; } };
  session('ambient');                                 // don't stop her own music
  return {
    // Says a recorded sentence. Only ever called by the "Anhören" button, so it plays even when the effects are off.
    async speak(text) {
      shush(); const mine = turn;
      if (!ready(true)) return false;
      for (let i = 0; typeof VOICE === 'undefined' && i < 40; i++) await new Promise(r => setTimeout(r, 150));   // still loading
      const clip = typeof VOICE === 'undefined' ? null : VOICE[text];
      if (mine !== turn) return true;
      if (!clip) return false;
      try {
        const buf = await ac.decodeAudioData(Uint8Array.from(atob(clip), c => c.charCodeAt(0)).buffer);
        if (mine !== turn) return true;
        session('playback');               // so it can be heard in silent mode too
        const s = talk = ac.createBufferSource(); s.buffer = buf; s.connect(out);
        s.onended = () => { if (talk === s) talk = null; if (!talk) { session('ambient'); if (!on) ac.suspend().catch(() => {}); } };
        s.start(ac.currentTime + .02); return true;
      } catch { return false; }
    },
    play(name, arg) { if (ready()) try { fx[name](arg); } catch {} },
    hush() { shush(); if (ac) fx.hush(); },
    set(v) { on = v; if (ac && !v) { shush(); fx.hush(); ac.suspend().catch(() => {}); } }
  };
})();
