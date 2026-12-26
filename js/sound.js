/* เสียงทั้งเกม: เอฟเฟกต์สังเคราะห์สดด้วย Web Audio ส่วนเพลงอัดไว้ล่วงหน้าใน js/tunes/ (แต่งเองใน tools/music.js) ไม่ใช้เพลงของใคร
   Sound.play(ชื่อ) = เสียงเอฟเฟกต์, Sound.music(ชื่อ) = เปลี่ยนเพลง
   เบราว์เซอร์ให้เริ่มเสียงได้หลังคลิก ยกนิ้วจากจอ หรือกดปุ่มเท่านั้น */
window.Tunes = window.Tunes || {}; // js/tunes/*.js เติมข้อมูลเพลงลงที่นี่
const Sound = (() => {
  const semi = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
  const hz = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (semi[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };
  const chord = c => { const m = /^([A-G][#b]?)(m?)(7?)$/.exec(c), r = semi[m[1]], q = [0, m[2] ? 3 : 4, 7]; if (m[3]) q.push(m[2] ? 10 : 11);
    return q.map(s => r + s); };
  const mid = m => 440 * Math.pow(2, (m - 69) / 12);

  // ── เครื่องดนตรีและเสียงพื้นฐาน ใช้ได้ทั้งตอนเล่นจริงและตอนทดสอบแบบออฟไลน์ ──
  function bank(ac, out) {
    const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0); let seed = 7;
    for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = seed / 1073741823 - 1; }
    const env = (t, v, a, d, to) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(to || out); return g; };
    // โทนเสียง: f เริ่ม, to จบ, d ยาว, v ดัง, w รูปคลื่น, a เวลาขึ้น, vib สั่น
    const tone = (t, { f, to, d = .2, v = .3, w = 'sine', a = .006, vib = 0, dt = 0, out: o2 }) => { t += dt;
      const o = ac.createOscillator(), g = env(t, v, a, d, o2); o.type = w; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
      if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = f * .02; l.connect(lg).connect(o.frequency);
        l.start(t); l.stop(t + a + d + .02); }
      o.connect(g); o.start(t); o.stop(t + a + d + .02); };
    const noise = (t, { f, to, d = .2, v = .3, q = 1, w = 'bandpass', a = .005, dt = 0, out: o2 }) => { t += dt;
      const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = env(t, v, a, d, o2); s.buffer = nb; s.loop = true; b.type = w; b.Q.value = q;
      b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + a + d); s.connect(b).connect(g); s.start(t, (t * 7.3) % .9);
      s.stop(t + a + d + .02); };
    const bell = (t, f, v = .2, d = .5, dt = 0) => { tone(t, { f, d, v, dt }); tone(t, { f: f * 2, d: d * .5, v: v * .35, dt });
      tone(t, { f: f * 4.02, d: d * .18, v: v * .22, dt }); };
    const run = (t, notes, gap, v, d) => notes.forEach((n, i) => bell(t, hz(n), v, d, i * gap));
    return { tone, noise, bell, run, ac };
  }

  // ── เสียงเอฟเฟกต์ ──
  const FX = {
    // ลิ่นลิ่น
    step: (b, t, k) => { b.noise(t, { f: 900 + (k % 2) * 250, d: .05, v: .07, q: 1.5 }); b.tone(t, { f: 170 + (k % 2) * 25, to: 95, d: .05, v: .07 }); },
    jump: (b, t) => b.tone(t, { f: 300, to: 640, d: .17, v: .2, w: 'triangle' }),
    djump: (b, t) => { b.tone(t, { f: 420, to: 900, d: .16, v: .18, w: 'triangle' }); b.bell(t, hz('E6'), .09, .3, .05); b.bell(t, hz('B6'), .07, .3, .1); },
    glide: (b, t) => b.noise(t, { f: 700, to: 1100, d: .3, v: .06, q: .8, a: .12 }),
    land: (b, t) => { b.tone(t, { f: 150, to: 70, d: .09, v: .24 }); b.noise(t, { f: 500, d: .07, v: .1 }); },
    slash1: (b, t) => { b.noise(t, { f: 700, to: 2600, d: .14, v: .55, q: 1.2, a: .03 }); b.tone(t, { f: 380, to: 620, d: .1, v: .07, w: 'triangle' }); },
    slash2: (b, t) => { b.noise(t, { f: 900, to: 3400, d: .15, v: .55, q: 1.2, a: .03 }); b.tone(t, { f: 460, to: 820, d: .12, v: .08, w: 'triangle' }); },
    slash3: (b, t) => { b.noise(t, { f: 2600, to: 500, d: .26, v: .3, q: 1, a: .04 }); b.tone(t, { f: 700, to: 260, d: .24, v: .1, w: 'triangle' }); },
    slam: (b, t) => { b.tone(t, { f: 170, to: 45, d: .3, v: .5 }); b.noise(t, { f: 420, to: 120, d: .22, v: .3, w: 'lowpass' });
      b.bell(t, hz('G5'), .1, .3, .03); },
    charge: (b, t, k) => b.tone(t, { f: 320 + Math.min(k, 14) * 42, to: 360 + Math.min(k, 14) * 46, d: .1, v: .06, w: 'triangle' }),
    ready: (b, t) => b.run(t, ['C6', 'G6'], .06, .16, .35),
    shoot: (b, t) => { b.tone(t, { f: 1100, to: 300, d: .24, v: .16, w: 'triangle' }); b.noise(t, { f: 3000, to: 900, d: .2, v: .16 });
      b.bell(t, hz('C6'), .1, .4, .02); },
    roll: (b, t) => { b.noise(t, { f: 500, to: 1700, d: .24, v: .22, q: 1.4, a: .06 }); b.tone(t, { f: 260, to: 480, d: .2, v: .08, w: 'triangle' }); },
    perfect: (b, t) => { b.run(t, ['E6', 'G6', 'C7'], .06, .14, .6); b.tone(t, { f: 900, to: 220, d: .5, v: .1 }); },
    hurt: (b, t) => { b.tone(t, { f: 420, to: 130, d: .26, v: .28, w: 'triangle' }); b.tone(t, { f: 300, to: 100, d: .26, v: .1, w: 'square' });
      b.noise(t, { f: 700, d: .09, v: .2 }); },
    faint: (b, t) => ['G4', 'E4', 'C4'].forEach((n, i) => b.tone(t, { f: hz(n), to: hz(n) * .94, d: .32, v: .18, w: 'triangle', dt: i * .2 })),
    splash: (b, t) => { b.noise(t, { f: 1500, to: 380, d: .42, v: .34, q: .7 });
      [0, 1, 2].forEach(i => b.tone(t, { f: 320 + i * 130, to: 720 + i * 180, d: .09, v: .1, dt: .12 + i * .08 })); },
    spawn: (b, t) => b.run(t, ['C5', 'E5', 'G5', 'C6'], .07, .13, .4),
    // ของและฉาก
    hit: (b, t) => { b.tone(t, { f: 260, to: 110, d: .09, v: .3, w: 'triangle' }); b.noise(t, { f: 1700, d: .07, v: .26 }); },
    star: (b, t, k) => { const n = ['C6', 'D6', 'E6', 'G6', 'A6'][k % 5]; b.bell(t, hz(n), .15, .3); b.bell(t, hz(n) * 1.5, .08, .3, .05); },
    gem: (b, t) => b.run(t, ['G5', 'B5', 'D6', 'G6'], .06, .16, .5),
    heal: (b, t) => b.run(t, ['F5', 'A5', 'C6'], .09, .17, .45),
    bounce: (b, t) => { b.tone(t, { f: 180, to: 760, d: .3, v: .28, w: 'triangle', vib: 18 }); },
    checkpoint: (b, t) => b.run(t, ['C5', 'G5', 'E5', 'C6', 'E6'], .09, .15, .7),
    wind: (b, t) => b.noise(t, { f: 500, to: 1500, d: .5, v: .09, q: .7, a: .18 }),
    zap: (b, t) => { b.noise(t, { f: 5200, to: 700, d: .26, v: .3 }); b.tone(t, { f: 1500, to: 180, d: .22, v: .16, w: 'triangle' }); },
    spike: (b, t) => { b.tone(t, { f: 900, to: 1700, d: .09, v: .07, w: 'triangle' }); b.noise(t, { f: 4200, d: .06, v: .07 }); },
    gate: (b, t) => { b.noise(t, { f: 300, to: 1800, d: .6, v: .12, a: .2 }); b.run(t, ['D5', 'A5', 'D6'], .11, .13, .7); },
    bridge: (b, t) => ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'].forEach((n, i) => { b.bell(t, hz(n), .13, .35, i * .11);
      b.tone(t, { f: 190, to: 110, d: .07, v: .12, dt: i * .11 }); }),
    quest: (b, t) => b.run(t, ['E5', 'A5'], .08, .13, .35),
    // ศัตรู
    warn: (b, t) => [0, .28, .56].forEach(d => b.tone(t, { f: 620, to: 560, d: .1, v: .13, w: 'square', dt: d })),
    horn: (b, t) => { b.tone(t, { f: 233, d: .34, v: .14, w: 'sawtooth', a: .04, vib: 9 }); b.tone(t, { f: 311, d: .34, v: .08, w: 'square', a: .04 }); },
    buzz: (b, t) => b.tone(t, { f: 190, to: 260, d: .5, v: .1, w: 'sawtooth', a: .06, vib: 28 }),
    purify: (b, t) => { b.run(t, ['C5', 'E5', 'G5', 'B5', 'E6'], .07, .15, .7); b.tone(t, { f: 523, d: .7, v: .06, a: .2 }); },
    swing: (b, t) => { b.noise(t, { f: 600, to: 2200, d: .3, v: .3, q: 1.3, a: .08 }); b.tone(t, { f: 260, to: 520, d: .24, v: .08, w: 'triangle' }); },
    pop: (b, t, k) => { b.tone(t, { f: 420 + (k % 3) * 90, to: 1250, d: .07, v: .26, w: 'triangle' });
      b.noise(t + .05, { f: 3000, to: 5200, d: .06, v: .14 }); },
    geyser: (b, t) => { b.noise(t, { f: 420, to: 1900, d: .6, v: .3, q: .7, a: .05 }); b.tone(t, { f: 120, to: 260, d: .3, v: .2 }); },
    // บทเรียนและบอส
    press: (b, t) => { b.tone(t, { f: 210, to: 90, d: .08, v: .34, w: 'triangle' }); b.noise(t, { f: 2200, d: .03, v: .2 }); },
    stamp: (b, t) => { b.tone(t, { f: 130, to: 55, d: .16, v: .5 }); b.noise(t, { f: 900, to: 300, d: .1, v: .34 }); },
    crumple: (b, t) => [0, .05, .11, .16, .24].forEach((d, i) => b.noise(t, { f: 2600 - i * 260, d: .05, v: .18, q: 2, dt: d })),
    ...Object.fromEntries(['C5', 'D5', 'E5', 'G5', 'A5', 'C6'].map((n, i) => ['turn' + (i + 1), (b, t) => b.run(t, [n], 0, .3, .7)])),
    right: (b, t) => b.run(t, ['G5', 'C6', 'E6', 'G6'], .09, .19, .6),
    wrong: (b, t) => { b.tone(t, { f: hz('E4'), d: .26, v: .2, w: 'triangle' }); b.tone(t, { f: hz('C4'), d: .42, v: .2, w: 'triangle', dt: .2 }); },
    spread: (b, t) => { b.tone(t, { f: 210, to: 420, d: .8, v: .13, w: 'triangle', a: .2, vib: 7 }); b.noise(t, { f: 400, to: 1100, d: .8, v: .12, a: .3 }); },
    curse: (b, t) => { b.tone(t, { f: 340, to: 150, d: .4, v: .18, w: 'triangle', vib: 12 });
      b.tone(t, { f: 360, to: 160, d: .4, v: .1, w: 'sine', vib: 9 }); },
    bars: (b, t) => { ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => b.tone(t, { f: hz(n), d: .22, v: .13, w: 'triangle', dt: i * .26 }));
      b.run(t + 1.15, ['E6', 'G6', 'C7'], .07, .15, .6); },
    wave: (b, t) => { b.tone(t, { f: 196, to: 233, d: .5, v: .16, w: 'sawtooth', a: .05, vib: 11 });
      b.tone(t, { f: 294, to: 349, d: .5, v: .08, w: 'square', a: .05 }); },
    drop: (b, t) => b.tone(t, { f: 1250, to: 260, d: 1.1, v: .1, a: .05 }),
    thud: (b, t) => { b.tone(t, { f: 140, to: 55, d: .2, v: .34 }); b.noise(t, { f: 500, to: 200, d: .14, v: .2 }); },
    block: (b, t) => { b.tone(t, { f: 1500, d: .2, v: .09 }); b.tone(t, { f: 2110, d: .16, v: .07 }); b.noise(t, { f: 3500, d: .05, v: .12 }); },
    shatter: (b, t) => { b.noise(t, { f: 4200, to: 1500, d: .45, v: .3, q: .7 });
      ['E7', 'C7', 'G6', 'B6', 'E6'].forEach((n, i) => b.bell(t, hz(n), .1, .35, i * .055)); b.tone(t, { f: 200, to: 60, d: .2, v: .3 }); },
    stun: (b, t) => [0, 1, 2, 3].forEach(i => b.tone(t, { f: 880 + (i % 2) * 220, to: 990 - (i % 2) * 220, d: .16, v: .12, vib: 14, dt: i * .15 })),
    laugh: (b, t) => [0, 1, 2, 3].forEach(i => b.tone(t, { f: 250 - i * 14, to: 175 - i * 8, d: .12, v: .18, w: 'sawtooth', dt: i * .16 })),
    king: (b, t) => b.tone(t, { f: 300, to: 190, d: .14, v: .16, w: 'triangle' }),
    // หน้าจอ
    click: (b, t) => b.tone(t, { f: 620, to: 880, d: .06, v: .14, w: 'triangle' }),
    talk: (b, t, k) => [0, 1, 2].forEach(i => b.tone(t, { f: [520, 610, 570, 660][(k + i) % 4], d: .045, v: .09, w: 'triangle', dt: i * .065 })),
    page: (b, t) => { b.noise(t, { f: 1400, to: 3200, d: .16, v: .16, a: .05, q: .8 }); b.noise(t, { f: 2400, d: .04, v: .1, dt: .15 }); },
    locked: (b, t) => { b.tone(t, { f: 230, d: .07, v: .16, w: 'triangle' }); b.tone(t, { f: 190, d: .1, v: .16, w: 'triangle', dt: .09 }); },
    unlock: (b, t) => { b.noise(t, { f: 2600, d: .04, v: .2 }); b.run(t + .1, ['C5', 'F5', 'A5', 'C6', 'F6'], .08, .17, .8); },
    fanfare: (b, t) => {
      [['C5', 0], ['C5', .16], ['C5', .32], ['G5', .48], ['E5', .8], ['G5', .96], ['C6', 1.12]].forEach(([n, d]) => {
        b.tone(t, { f: hz(n), d: .3, v: .16, w: 'triangle', dt: d }); b.bell(t, hz(n) * 2, .08, .4, d); }); }
  };
  const GAP = { step: .1, glide: .24, wind: .32, spike: .1, charge: .1, star: .03, land: .08, talk: .1, warn: .5, king: .08, hit: .04 };

  /* ── เพลง ──
     โหลดทีละเพลงเมื่อต้องใช้ (รวมไฟล์เดียวแล้วเพลงอยู่ท้ายหน้า จึงรอให้หน้าโหลดจบก่อน) แปลงเป็นเสียงแล้วจำไว้ 2 เพลงล่าสุด ไม่ให้กินหน่วยความจำมือถือ */
  const TUNES = { title: 'หน้าแรก', field: 'ด่าน 1 ทุ่งดอกไม้ลำโพง', village: 'หมู่บ้านเห็ด', candy: 'ด่าน 2 เมืองขนมหวาน', lake: 'ด่าน 3 ทะเลสาบฟองสบู่',
    cave: 'ด่าน 4 ถ้ำผลึกสายรุ้ง',
    sky: 'ด่าน 5 ปราสาทเหนือเมฆ', news: 'ช่วงอ่านข้อความ',
    boss: 'สู้บอส', win: 'จบด่าน' },
    HEAD = .1,
    NEXT = { title: 1, field: 'village', village: 'news', candy: 'news', lake: 'news', cave: 'news', sky: 'news', news: 'boss',
      boss: 'win' }; // HEAD = เสียงเผื่อหัวไฟล์, NEXT = เพลงที่โหลดรอไว้ (1 = เพลงแรกของด่าน)
  const files = {}, ready = {}, fetchTune = name => files[name] || (files[name] = new Promise((ok, no) => {
    const get = () => { if (Tunes[name]) return ok(Tunes[name]); const s = document.createElement('script'); s.src = `js/tunes/${name}.js`;
      s.onload = () => Tunes[name] ? ok(Tunes[name]) : no(); s.onerror = no; document.head.append(s); };
    if (!Tunes[name] && document.readyState === 'loading') document.addEventListener('DOMContentLoaded', get); else get(); }).catch(() => {
      setTimeout(() => delete files[name], 8000); throw Error('โหลดเพลงไม่ได้ ' + name); }));
  const tune = (ctx, name) => ready[name] || (
    ready[name] = fetchTune(name).then(f => new Promise((ok, no) => { const t = atob(f.data), u = new Uint8Array(t.length);
      for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); ctx.decodeAudioData(u.buffer, buf => ok({ buf, sec: f.sec }), no); })).then(r => {
      const old = Object.keys(ready).filter(k => k !== name && k !== want); if (old.length > 1) delete ready[old[0]]; return r; },
      e => { delete ready[name]; throw e; }));

  // ── เล่นจริง ──
  const KEY = 'linlin-sound', set = { music: .6, sfx: .8, mute: false };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) for (const k of ['music', 'sfx']) if (s[k] >= 0 && s[k] <= 1) set[k] = +s[k];
    if (s) set.mute = !!s.mute; } catch (e) { }
  let ac = null, b, main, sfx, mus, want = null, cur = null, duck = 1; const last = {}, count = {}, api = { set, FX, TUNES, log: count };
  const apply = () => { if (!ac) return; const t = ac.currentTime; main.gain.setTargetAtTime(set.mute ? 0 : 1, t, .02);
    sfx.gain.setTargetAtTime(set.sfx, t, .02); mus.gain.setTargetAtTime(set.music * .65 * duck, t, .1); };
  const stopTune = () => { if (!cur) return; const { out, src } = cur, t = ac.currentTime; cur = null; if (!src) return; out.gain.cancelScheduledValues(t);
    out.gain.setTargetAtTime(0, t, .25); setTimeout(() => { try { src.stop(); } catch (e) { } out.disconnect(); }, 2000); };
  const swap = () => { if (!ac || (cur && cur.name) === want) return; stopTune(); if (!want) return; const me = cur = { name: want }, ctx = ac;
    tune(ctx, want).then(({ buf, sec }) => { if (cur !== me || ac !== ctx) return;
      const src = ctx.createBufferSource(), out = ctx.createGain(), t = ctx.currentTime; src.buffer = buf; src.loop = true; src.loopStart = HEAD;
      src.loopEnd = HEAD + sec; out.gain.setValueAtTime(0, t); out.gain.setTargetAtTime(1, t + .05, .2); src.connect(out); out.connect(mus);
      src.start(t + .05, HEAD); Object.assign(me, { src, out }); const nx = NEXT[want];
      if (nx) fetchTune(nx === 1 ? ['field', 'candy', 'lake', 'cave', 'sky'][LEVEL - 1] : nx).catch(() => 0); },
      () => { setTimeout(() => { if (cur === me) { cur = null; swap(); } }, 9000); }); };
  /* เปิดเสียงบนโทรศัพท์และ iPad: เบราว์เซอร์ให้สิทธิ์ตอนยกนิ้ว ไม่ใช่ตอนเริ่มแตะ จึงฟังหลายเหตุการณ์และลองใหม่ทุกครั้งที่แตะจนกว่าเสียงจะเดิน */
  const nav = navigator, ios = /iP(hone|ad|od)/.test(nav.userAgent) || nav.platform === 'MacIntel' && nav.maxTouchPoints > 1;
  let clock = 0, still = 0, since = 0, quiet = null;
  // โหมดเงียบของ iPhone/iPad: iOS 16.4 ขึ้นไปตั้งเป็นแบบเดียวกับวิดีโอ รุ่นเก่ากว่าเล่นไฟล์เงียบวนไว้; ปิดเสียงในเกมแล้วคืนเสียงให้แอปอื่น
  const loud = tap => { try { if (nav.audioSession) { nav.audioSession.type = set.mute ? 'ambient' : 'playback'; return; } } catch (e) { return; }
    if (!ios) return; if (set.mute || document.hidden) { if (quiet) quiet.pause(); return; }
    if (!quiet) { const n = 4000, d = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
      d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true);
      for (let i = 0; i < n; i++) d.setUint8(44 + i, 128); quiet = document.createElement('audio'); quiet.setAttribute('playsinline', '');
      quiet.setAttribute('x-webkit-airplay', 'deny'); quiet.disableRemotePlayback = true; quiet.loop = true;
      quiet.src = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...new Uint8Array(d.buffer))); }
    if (tap && quiet.paused) { const r = quiet.play(); if (r) r.catch(() => 0); } };
  const build = () => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
    if (ac) { const old = ac; ac = null; try { old.close().catch(() => 0); } catch (e) { } } cur = null; for (const k in last) delete last[k];
    try { ac = new C(); } catch (e) { ac = null; return false; } const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5;
    main = ac.createGain(); sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(main); mus.connect(main); main.connect(cp); cp.connect(ac.destination);
    b = bank(ac, sfx); still = since = 0; clock = -1; apply(); swap(); return true; };
  const wake = () => { if (!ac || ac.state === 'running' || document.hidden) return; try { const r = ac.resume(); if (r) r.catch(() => 0); } catch (e) { } };
  // เรียกจากการแตะหรือกดปุ่มเท่านั้น; ถ้าเสียงค้าง (สถานะบอกว่าเดินแต่เวลาไม่ขยับ หรือปลุกแล้วเกิน 2 วินาทีไม่ขึ้น) สร้างระบบเสียงใหม่
  const start = () => { loud(true); if (!ac || still > 8 || ac.state !== 'running' && since && performance.now() - since > 2000) { if (!build()) return; }
    if (ac.state === 'running') return; since = since || performance.now(); wake();
    try { const n = ac.createBufferSource(); n.buffer = ac.createBuffer(1, 1, 22050); n.connect(ac.destination); n.start(0); } catch (e) { } };
  setInterval(() => { if (!ac) return; const t = ac.currentTime; still = ac.state === 'running' && t === clock && !document.hidden ? still + 1 : 0; clock = t;
    if (ac.state === 'running') since = 0; },
    100);
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, start, true);
  addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') start(); }, true);
  document.addEventListener('visibilitychange',
    () => { loud(false); if (!ac) return;
      if (document.hidden) { try { const r = ac.suspend(); if (r) r.catch(() => 0); } catch (e) { } } else { since = 0; wake(); } });
  // ปุ่ม "ทดสอบเสียง": เล่นเสียงแล้วบอกว่าระบบเสียงของเครื่องเดินจริงหรือไม่
  api.test = () => new Promise(done => { api.change({ mute: false }); let n = 0;
    const go = () => {
      if (ac && ac.state === 'running') { const t = ac.currentTime; FX.right(b, t + .05);
        setTimeout(() => done(!!ac && ac.state === 'running' && ac.currentTime > t), 400); } else if (++n < 12) setTimeout(go, 100); else done(false); };
    go(); });
  api.play = name => { const k = count[name] = (count[name] || 0) + 1; if (!ac || ac.state !== 'running' || set.mute || !FX[name]) return;
    const t = ac.currentTime; if (t - (last[name] || -9) < (GAP[name] || .02)) return;
    if (name === 'charge') { api.ck = t - (last.charge || -9) > .25 ? 0 : (api.ck || 0) + 1; } last[name] = t;
    FX[name](b, t + .005, name === 'charge' ? api.ck : k); };
  api.music = name => { if (want !== name) { want = name; swap(); } };
  api.duck = on => { const d = on ? .35 : 1; if (d !== duck) { duck = d; apply(); } };
  api.change = o => { Object.assign(set, o); apply(); loud('mute' in o && !o.mute); try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { }
    if (api.onchange) api.onchange(); };
  Object.defineProperty(api, 'song', { get: () => want }); Object.defineProperty(api, 'state', { get: () => ac ? ac.state : 'none' });
  /* ใส่เสียงให้เอฟเฟกต์ของการเล่น โดยไม่แตะตัว VFX เดิม */
  api.wrap = fx => {
    const w = Object.create(fx),
      map = { step: 'step', jump: 'jump', djump: 'djump', land: 'land', rollStart: 'roll', slam: 'slam', charge: 'charge', ready: 'ready', shoot: 'shoot',
        hit: 'hit', purify: 'purify', star: 'star', gem: 'gem', bounce: 'bounce', splash: 'splash', hurt: 'hurt', warn: 'warn', spawn: 'spawn',
        perfect: 'perfect', glide: 'glide' };
    for (const [k, s] of Object.entries(map)) w[k] = (...a) => { api.play(s); return fx[k](...a); };
    w.slash = (n, ...a) => { api.play('slash' + n); return fx.slash(n, ...a); }; return w; };
  /* สำหรับทดสอบ: วัดความดังแบบออฟไลน์; เพลงวัดรอยต่อตอนวนด้วย (seam ใกล้ 1 = เนียน) */
  const level = d => { let peak = 0, sum = 0, end = 0;
    for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a <= peak)) peak = a; sum += a * a; if (a > .002) end = i; }
    return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), end }; };
  api.render = async (kind, name) => { const oc = new OfflineAudioContext(1, 2.4 * 22050, 22050);
    if (kind === 'fx') { FX[name](bank(oc, oc.destination), .02, 1); const r = level((await oc.startRendering()).getChannelData(0));
      return { ...r, sec: +(r.end / 22050).toFixed(2) }; }
    const { buf, sec } = await tune(oc, name), d = buf.getChannelData(0), a = Math.round(HEAD * 22050), b2 = Math.round((HEAD + sec) * 22050);
    let xy = 0, xx = 0, yy = 0; for (let i = 0; i < 1500; i++) { const x = d[a + i], y = d[b2 + i] || 0; xy += x * y; xx += x * x; yy += y * y; }
    return { ...level(d), sec, seam: +(xy / Math.sqrt(xx * yy)).toFixed(3) }; };
  return api;
})();
