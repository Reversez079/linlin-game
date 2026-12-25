/* เสียงทั้งเกม สังเคราะห์ด้วย Web Audio ไม่มีไฟล์เสียงและไม่ใช้เพลงของใคร
   Sound.play(ชื่อ) = เสียงเอฟเฟกต์, Sound.music(ชื่อ) = เปลี่ยนเพลง
   เบราว์เซอร์ให้เริ่มเสียงได้หลังคลิก ยกนิ้วจากจอ หรือกดปุ่มเท่านั้น */
const Sound = (() => {
  const semi = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };
  const hz = n => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (semi[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };
  const chord = c => { const m = /^([A-G][#b]?)(m?)(7?)$/.exec(c), r = semi[m[1]], q = [0, m[2] ? 3 : 4, 7]; if (m[3]) q.push(m[2] ? 10 : 11); return q.map(s => r + s); };
  const mid = m => 440 * Math.pow(2, (m - 69) / 12);

  // ── เครื่องดนตรีและเสียงพื้นฐาน ใช้ได้ทั้งตอนเล่นจริงและตอนทดสอบแบบออฟไลน์ ──
  function bank(ac, out) {
    const nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = nb.getChannelData(0); let seed = 7; for (let i = 0; i < d.length; i++) { seed = (seed * 16807) % 2147483647; d[i] = seed / 1073741823 - 1; }
    const env = (t, v, a, d, to) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); g.connect(to || out); return g; };
    // โทนเสียง: f เริ่ม, to จบ, d ยาว, v ดัง, w รูปคลื่น, a เวลาขึ้น, vib สั่น
    const tone = (t, { f, to, d = .2, v = .3, w = 'sine', a = .006, vib = 0, dt = 0, out: o2 }) => { t += dt; const o = ac.createOscillator(), g = env(t, v, a, d, o2); o.type = w; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + a + d); if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = f * .02; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + a + d + .02); } o.connect(g); o.start(t); o.stop(t + a + d + .02); };
    const noise = (t, { f, to, d = .2, v = .3, q = 1, w = 'bandpass', a = .005, dt = 0, out: o2 }) => { t += dt; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = env(t, v, a, d, o2); s.buffer = nb; s.loop = true; b.type = w; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + a + d); s.connect(b).connect(g); s.start(t, (t * 7.3) % .9); s.stop(t + a + d + .02); };
    const bell = (t, f, v = .2, d = .5, dt = 0) => { tone(t, { f, d, v, dt }); tone(t, { f: f * 2, d: d * .5, v: v * .35, dt }); tone(t, { f: f * 4.02, d: d * .18, v: v * .22, dt }); };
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
    slam: (b, t) => { b.tone(t, { f: 170, to: 45, d: .3, v: .5 }); b.noise(t, { f: 420, to: 120, d: .22, v: .3, w: 'lowpass' }); b.bell(t, hz('G5'), .1, .3, .03); },
    charge: (b, t, k) => b.tone(t, { f: 320 + Math.min(k, 14) * 42, to: 360 + Math.min(k, 14) * 46, d: .1, v: .06, w: 'triangle' }),
    ready: (b, t) => b.run(t, ['C6', 'G6'], .06, .16, .35),
    shoot: (b, t) => { b.tone(t, { f: 1100, to: 300, d: .24, v: .16, w: 'triangle' }); b.noise(t, { f: 3000, to: 900, d: .2, v: .16 }); b.bell(t, hz('C6'), .1, .4, .02); },
    roll: (b, t) => { b.noise(t, { f: 500, to: 1700, d: .24, v: .22, q: 1.4, a: .06 }); b.tone(t, { f: 260, to: 480, d: .2, v: .08, w: 'triangle' }); },
    perfect: (b, t) => { b.run(t, ['E6', 'G6', 'C7'], .06, .14, .6); b.tone(t, { f: 900, to: 220, d: .5, v: .1 }); },
    hurt: (b, t) => { b.tone(t, { f: 420, to: 130, d: .26, v: .28, w: 'triangle' }); b.tone(t, { f: 300, to: 100, d: .26, v: .1, w: 'square' }); b.noise(t, { f: 700, d: .09, v: .2 }); },
    faint: (b, t) => ['G4', 'E4', 'C4'].forEach((n, i) => b.tone(t, { f: hz(n), to: hz(n) * .94, d: .32, v: .18, w: 'triangle', dt: i * .2 })),
    splash: (b, t) => { b.noise(t, { f: 1500, to: 380, d: .42, v: .34, q: .7 }); [0, 1, 2].forEach(i => b.tone(t, { f: 320 + i * 130, to: 720 + i * 180, d: .09, v: .1, dt: .12 + i * .08 })); },
    spawn: (b, t) => b.run(t, ['C5', 'E5', 'G5', 'C6'], .07, .13, .4),
    // ของและฉาก
    hit: (b, t) => { b.tone(t, { f: 260, to: 110, d: .09, v: .3, w: 'triangle' }); b.noise(t, { f: 1700, d: .07, v: .26 }); },
    star: (b, t, k) => { const n = ['C6', 'D6', 'E6', 'G6', 'A6'][k % 5]; b.bell(t, hz(n), .15, .3); b.bell(t, hz(n) * 1.5, .08, .3, .05); },
    gem: (b, t) => b.run(t, ['G5', 'B5', 'D6', 'G6'], .06, .16, .5),
    heal: (b, t) => b.run(t, ['F5', 'A5', 'C6'], .09, .17, .45),
    bounce: (b, t) => { b.tone(t, { f: 180, to: 760, d: .3, v: .28, w: 'triangle', vib: 18 }); },
    checkpoint: (b, t) => b.run(t, ['C5', 'G5', 'E5', 'C6', 'E6'], .09, .15, .7),
    wind: (b, t) => b.noise(t, { f: 500, to: 1500, d: .5, v: .09, q: .7, a: .18 }),
    spike: (b, t) => { b.tone(t, { f: 900, to: 1700, d: .09, v: .07, w: 'triangle' }); b.noise(t, { f: 4200, d: .06, v: .07 }); },
    gate: (b, t) => { b.noise(t, { f: 300, to: 1800, d: .6, v: .12, a: .2 }); b.run(t, ['D5', 'A5', 'D6'], .11, .13, .7); },
    bridge: (b, t) => ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'].forEach((n, i) => { b.bell(t, hz(n), .13, .35, i * .11); b.tone(t, { f: 190, to: 110, d: .07, v: .12, dt: i * .11 }); }),
    quest: (b, t) => b.run(t, ['E5', 'A5'], .08, .13, .35),
    // ศัตรู
    warn: (b, t) => [0, .28, .56].forEach(d => b.tone(t, { f: 620, to: 560, d: .1, v: .13, w: 'square', dt: d })),
    horn: (b, t) => { b.tone(t, { f: 233, d: .34, v: .14, w: 'sawtooth', a: .04, vib: 9 }); b.tone(t, { f: 311, d: .34, v: .08, w: 'square', a: .04 }); },
    buzz: (b, t) => b.tone(t, { f: 190, to: 260, d: .5, v: .1, w: 'sawtooth', a: .06, vib: 28 }),
    purify: (b, t) => { b.run(t, ['C5', 'E5', 'G5', 'B5', 'E6'], .07, .15, .7); b.tone(t, { f: 523, d: .7, v: .06, a: .2 }); },
    // บทเรียนและบอส
    press: (b, t) => { b.tone(t, { f: 210, to: 90, d: .08, v: .34, w: 'triangle' }); b.noise(t, { f: 2200, d: .03, v: .2 }); },
    stamp: (b, t) => { b.tone(t, { f: 130, to: 55, d: .16, v: .5 }); b.noise(t, { f: 900, to: 300, d: .1, v: .34 }); },
    crumple: (b, t) => [0, .05, .11, .16, .24].forEach((d, i) => b.noise(t, { f: 2600 - i * 260, d: .05, v: .18, q: 2, dt: d })),
    right: (b, t) => b.run(t, ['G5', 'C6', 'E6', 'G6'], .09, .19, .6),
    wrong: (b, t) => { b.tone(t, { f: hz('E4'), d: .26, v: .2, w: 'triangle' }); b.tone(t, { f: hz('C4'), d: .42, v: .2, w: 'triangle', dt: .2 }); },
    spread: (b, t) => { b.tone(t, { f: 210, to: 420, d: .8, v: .13, w: 'triangle', a: .2, vib: 7 }); b.noise(t, { f: 400, to: 1100, d: .8, v: .12, a: .3 }); },
    curse: (b, t) => { b.tone(t, { f: 340, to: 150, d: .4, v: .18, w: 'triangle', vib: 12 }); b.tone(t, { f: 360, to: 160, d: .4, v: .1, w: 'sine', vib: 9 }); },
    bars: (b, t) => { ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => b.tone(t, { f: hz(n), d: .22, v: .13, w: 'triangle', dt: i * .26 })); b.run(t + 1.15, ['E6', 'G6', 'C7'], .07, .15, .6); },
    wave: (b, t) => { b.tone(t, { f: 196, to: 233, d: .5, v: .16, w: 'sawtooth', a: .05, vib: 11 }); b.tone(t, { f: 294, to: 349, d: .5, v: .08, w: 'square', a: .05 }); },
    drop: (b, t) => b.tone(t, { f: 1250, to: 260, d: 1.1, v: .1, a: .05 }),
    thud: (b, t) => { b.tone(t, { f: 140, to: 55, d: .2, v: .34 }); b.noise(t, { f: 500, to: 200, d: .14, v: .2 }); },
    block: (b, t) => { b.tone(t, { f: 1500, d: .2, v: .09 }); b.tone(t, { f: 2110, d: .16, v: .07 }); b.noise(t, { f: 3500, d: .05, v: .12 }); },
    shatter: (b, t) => { b.noise(t, { f: 4200, to: 1500, d: .45, v: .3, q: .7 }); ['E7', 'C7', 'G6', 'B6', 'E6'].forEach((n, i) => b.bell(t, hz(n), .1, .35, i * .055)); b.tone(t, { f: 200, to: 60, d: .2, v: .3 }); },
    stun: (b, t) => [0, 1, 2, 3].forEach(i => b.tone(t, { f: 880 + (i % 2) * 220, to: 990 - (i % 2) * 220, d: .16, v: .12, vib: 14, dt: i * .15 })),
    laugh: (b, t) => [0, 1, 2, 3].forEach(i => b.tone(t, { f: 250 - i * 14, to: 175 - i * 8, d: .12, v: .18, w: 'sawtooth', dt: i * .16 })),
    king: (b, t) => b.tone(t, { f: 300, to: 190, d: .14, v: .16, w: 'triangle' }),
    // หน้าจอ
    click: (b, t) => b.tone(t, { f: 620, to: 880, d: .06, v: .14, w: 'triangle' }),
    talk: (b, t, k) => [0, 1, 2].forEach(i => b.tone(t, { f: [520, 610, 570, 660][(k + i) % 4], d: .045, v: .09, w: 'triangle', dt: i * .065 })),
    page: (b, t) => { b.noise(t, { f: 1400, to: 3200, d: .16, v: .16, a: .05, q: .8 }); b.noise(t, { f: 2400, d: .04, v: .1, dt: .15 }); },
    locked: (b, t) => { b.tone(t, { f: 230, d: .07, v: .16, w: 'triangle' }); b.tone(t, { f: 190, d: .1, v: .16, w: 'triangle', dt: .09 }); },
    unlock: (b, t) => { b.noise(t, { f: 2600, d: .04, v: .2 }); b.run(t + .1, ['C5', 'F5', 'A5', 'C6', 'F6'], .08, .17, .8); },
    fanfare: (b, t) => { [['C5', 0], ['C5', .16], ['C5', .32], ['G5', .48], ['E5', .8], ['G5', .96], ['C6', 1.12]].forEach(([n, d]) => { b.tone(t, { f: hz(n), d: .3, v: .16, w: 'triangle', dt: d }); b.bell(t, hz(n) * 2, .08, .4, d); }); }
  };
  const GAP = { step: .1, glide: .24, wind: .32, spike: .1, charge: .1, star: .03, land: .08, talk: .1, warn: .5, king: .08, hit: .04 };

  /* ── เพลง: 1 ช่อง = โน้ตเขบ็ตหนึ่งชั้น 8 ช่องต่อห้อง; "-" ลากเสียง "." เงียบ ── */
  const SONGS = {
    title: { bpm: 92, lead: 'bell', drum: 0, bass: 'slow', ch: 'F C Dm Bb F C Bb C', mel: `A5 - - C6 - - A5 - | G5 - - E5 - - G5 - | F5 - - A5 - - F5 - | D5 - F5 - Bb5 - - . | C6 - - A5 - - F5 - | E5 - G5 - C6 - - . | D6 - C6 Bb5 - - F5 - | G5 - - - E5 - - .` },
    field: { bpm: 124, lead: 'pluck', drum: 2, bass: 'bounce', ch: 'C Am F G C Em F G F G Em Am Dm G C G', mel: `E5 - G5 E5 C5 - D5 E5 | C5 - E5 C5 A4 - - . | A4 - C5 A4 F5 - E5 D5 | D5 - B4 D5 G5 - - . | E5 - G5 E5 C6 - B5 G5 | E5 - G5 B5 G5 - - . | A5 G5 F5 E5 F5 - A5 - | G5 - D5 E5 D5 - - .
      | F5 - F5 A5 C6 - A5 - | G5 - G5 B5 D6 - B5 - | B5 - G5 E5 G5 - - . | A5 - E5 C5 E5 - - . | F5 - D5 F5 A5 - F5 - | G5 F5 E5 D5 B4 - D5 - | E5 - D5 C5 G5 - E5 - | D5 - - . . . G4 B4` },
    village: { bpm: 102, lead: 'flute', drum: 1, bass: 'bounce', ch: 'G Em C D G Em Am D', mel: `D5 - B4 D5 G5 - F#5 E5 | E5 - - B4 E5 - - . | E5 - G5 E5 C5 - D5 E5 | D5 - - A4 D5 - - . | B5 - A5 G5 D5 - E5 G5 | G5 - F#5 E5 B4 - - . | C5 - E5 A5 G5 - E5 - | F#5 - E5 D5 - - - .` },
    candy: { bpm: 112, lead: 'pluck', drum: 1, bass: 'bounce', ch: 'F Dm Bb C F Am Bb C', mel: `C5 F5 A5 F5 C6 - A5 - | F5 - A5 D6 A5 - - . | D6 - Bb5 F5 D5 - F5 Bb5 | G5 - E5 G5 C5 - - . | A5 C6 A5 F5 C5 - F5 A5 | C6 - B5 A5 E5 - - . | Bb5 - D6 Bb5 F5 - G5 A5 | G5 - C5 E5 C6 - - .` },
    news: { bpm: 74, lead: 'bell', drum: 0, bass: 'slow', soft: .6, ch: 'C7 F7 Am7 G', mel: `E5 - - - . . B4 - | A4 - - - . . C5 - | E5 - - - . . G5 - | D5 - - - - . . .` },
    boss: { bpm: 142, lead: 'brass', drum: 3, bass: 'drive', ch: 'Am Am F G Am C Dm E', mel: `A5 . A5 G5 E5 . C5 D5 | E5 - - . A4 C5 D5 E5 | F5 . F5 E5 C5 . A4 C5 | D5 - - . B4 D5 G5 F5 | A5 . A5 G5 E5 . G5 A5 | C6 - B5 A5 G5 - E5 - | F5 - A5 - D6 - C6 A5 | B5 - G#5 - E5 - - .` },
    win: { bpm: 118, lead: 'bell', drum: 2, bass: 'bounce', ch: 'C F G C Am F G C', mel: `C5 E5 G5 C6 - G5 C6 - | A5 - C6 - F5 - A5 - | B5 - D6 - G5 - B5 D6 | C6 - - - G5 - - . | C6 - A5 E5 A5 - - . | A5 - F5 A5 C6 - A5 - | G5 - B5 - D6 - B5 G5 | C6 - - - - - . .` }
  };
  for (const s of Object.values(SONGS)) { s.steps = s.mel.trim().split(/[\s|]+/); s.bars = s.ch.split(' ').map(chord); s.len = s.steps.length; s.dt = 30 / s.bpm; }
  function songStep(b, s, i, t, out) {
    const k = i % s.len, e = k % 8, c = s.bars[Math.floor(k / 8) % s.bars.length], n = s.steps[k], v = s.soft || 1, T = s.dt;
    if (n !== '.' && n !== '-') { let L = 1; while (s.steps[(k + L) % s.len] === '-') L++; const f = hz(n), d = L * T;
      if (s.lead === 'bell') { b.tone(t, { f, d: Math.max(.5, d * 1.3), v: .15 * v, out }); b.tone(t, { f: f * 3, d: .16, v: .03 * v, out }); }
      if (s.lead === 'pluck') { b.tone(t, { f, d: Math.max(.24, d * .9), v: .15, w: 'triangle', out }); b.tone(t, { f: f * 2, d: .12, v: .05, out }); }
      if (s.lead === 'flute') { b.tone(t, { f, d: d * .95 + .08, v: .13, a: .04, vib: 5, out }); b.tone(t, { f: f * 2, d: d * .6, v: .025, a: .04, out }); }
      if (s.lead === 'brass') { b.tone(t, { f, d: d * .8 + .08, v: .06, w: 'square', a: .012, out }); b.tone(t, { f: f / 2, d: d * .8 + .08, v: .1, w: 'triangle', a: .012, out }); } }
    // เสียงประสาน
    if (s.bass === 'slow') { if (e === 0) c.forEach(m => b.tone(t, { f: mid(60 + m), d: T * 7.5, v: .035 * v, a: .4, w: 'triangle', out })); b.tone(t, { f: mid(60 + c[[0, 1, 2, 1, 0, 2, 1, 2][e]] + (e > 3 ? 12 : 0)), d: .5, v: .035 * v, out }); if (e === 0 || e === 4) b.tone(t, { f: mid(36 + c[e ? 2 : 0]), d: T * 3.6, v: .15 * v, a: .02, w: 'triangle', out }); }
    if (s.bass === 'bounce') { if (e % 4 === 0) b.tone(t, { f: mid(36 + c[e ? 2 : 0]), d: .3, v: .22, w: 'triangle', out }); if (e % 2 === 1) c.forEach(m => b.tone(t, { f: mid(60 + m), d: .13, v: .032, w: 'triangle', out })); }
    if (s.bass === 'drive') { b.tone(t, { f: mid(33 + c[0] % 12 + (c[0] >= 9 ? 0 : 12) - 9 + (e % 4 === 3 ? 12 : 0)), d: .15, v: .2, w: 'triangle', out }); if (e === 0 || e === 3 || e === 6) c.forEach(m => b.tone(t, { f: mid(60 + m), d: .16, v: .028, w: 'square', out })); }
    // จังหวะ
    if (s.drum >= 2 && e % 4 === 0) b.tone(t, { f: 120, to: 45, d: .13, v: .26, out }); if (s.drum === 3 && e === 3) b.tone(t, { f: 120, to: 45, d: .12, v: .2, out });
    if (s.drum >= 2 && e % 4 === 2) b.noise(t, { f: 1800, d: .09, v: s.drum === 3 ? .13 : .07, q: .8, out }); if (s.drum) b.noise(t, { f: 7500, d: .03, v: e % 2 ? .035 : .018, w: 'highpass', out });
  }

  // ── เล่นจริง ──
  const KEY = 'linlin-sound', set = { music: .6, sfx: .8, mute: false }; try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) for (const k of ['music', 'sfx']) if (s[k] >= 0 && s[k] <= 1) set[k] = +s[k]; if (s) set.mute = !!s.mute; } catch (e) { }
  let ac = null, b, main, sfx, mus, want = null, cur = null, duck = 1; const last = {}, count = {}, api = { set, FX, SONGS, log: count };
  const apply = () => { if (!ac) return; const t = ac.currentTime; main.gain.setTargetAtTime(set.mute ? 0 : 1, t, .02); sfx.gain.setTargetAtTime(set.sfx, t, .02); mus.gain.setTargetAtTime(set.music * duck, t, .1); };
  const swap = () => { if (!ac || (cur && cur.name) === want) return; const t = ac.currentTime; if (cur) { const o = cur.out; o.gain.cancelScheduledValues(t); o.gain.setTargetAtTime(0, t, .25); setTimeout(() => o.disconnect(), 2500); } cur = null; if (want) { const out = ac.createGain(); out.gain.setValueAtTime(0, t); out.gain.setTargetAtTime(1, t + .1, .25); out.connect(mus); cur = { name: want, s: SONGS[want], i: 0, at: t + .25, out }; } };
  const pump = () => { if (!cur || ac.state !== 'running') return; if (cur.at < ac.currentTime) cur.at = ac.currentTime + .05; while (cur.at < ac.currentTime + .4) { songStep(b, cur.s, cur.i++, cur.at, cur.out); cur.at += cur.s.dt; } };
  /* เปิดเสียงบนโทรศัพท์และ iPad: เบราว์เซอร์ให้สิทธิ์ตอนยกนิ้ว ไม่ใช่ตอนเริ่มแตะ จึงฟังหลายเหตุการณ์และลองใหม่ทุกครั้งที่แตะจนกว่าเสียงจะเดิน */
  const nav = navigator, ios = /iP(hone|ad|od)/.test(nav.userAgent) || nav.platform === 'MacIntel' && nav.maxTouchPoints > 1; let clock = 0, still = 0, since = 0, quiet = null;
  // โหมดเงียบของ iPhone/iPad: iOS 16.4 ขึ้นไปตั้งเป็นแบบเดียวกับวิดีโอ รุ่นเก่ากว่าเล่นไฟล์เงียบวนไว้; ปิดเสียงในเกมแล้วคืนเสียงให้แอปอื่น
  const loud = tap => { try { if (nav.audioSession) { nav.audioSession.type = set.mute ? 'ambient' : 'playback'; return; } } catch (e) { return; }
    if (!ios) return; if (set.mute || document.hidden) { if (quiet) quiet.pause(); return; } if (!quiet) { const n = 4000, d = new DataView(new ArrayBuffer(44 + n)), w = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))); w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true); for (let i = 0; i < n; i++) d.setUint8(44 + i, 128); quiet = document.createElement('audio'); quiet.setAttribute('playsinline', ''); quiet.setAttribute('x-webkit-airplay', 'deny'); quiet.disableRemotePlayback = true; quiet.loop = true; quiet.src = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...new Uint8Array(d.buffer))); }
    if (tap && quiet.paused) { const r = quiet.play(); if (r) r.catch(() => 0); } };
  const build = () => { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; if (ac) { const old = ac; ac = null; try { old.close().catch(() => 0); } catch (e) { } } cur = null; for (const k in last) delete last[k]; try { ac = new C(); } catch (e) { ac = null; return false; } const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; main = ac.createGain(); sfx = ac.createGain(); mus = ac.createGain(); sfx.connect(main); mus.connect(main); main.connect(cp); cp.connect(ac.destination); b = bank(ac, sfx); still = since = 0; clock = -1; apply(); swap(); return true; };
  const wake = () => { if (!ac || ac.state === 'running' || document.hidden) return; try { const r = ac.resume(); if (r) r.catch(() => 0); } catch (e) { } };
  // เรียกจากการแตะหรือกดปุ่มเท่านั้น; ถ้าเสียงค้าง (สถานะบอกว่าเดินแต่เวลาไม่ขยับ หรือปลุกแล้วเกิน 2 วินาทีไม่ขึ้น) สร้างระบบเสียงใหม่
  const start = () => { loud(true); if (!ac || still > 8 || ac.state !== 'running' && since && performance.now() - since > 2000) { if (!build()) return; } if (ac.state === 'running') return; since = since || performance.now(); wake(); try { const n = ac.createBufferSource(); n.buffer = ac.createBuffer(1, 1, 22050); n.connect(ac.destination); n.start(0); } catch (e) { } };
  setInterval(() => { if (!ac) return; const t = ac.currentTime; still = ac.state === 'running' && t === clock && !document.hidden ? still + 1 : 0; clock = t; if (ac.state === 'running') since = 0; pump(); }, 100);
  for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, start, true); addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') start(); }, true);
  document.addEventListener('visibilitychange', () => { loud(false); if (!ac) return; if (document.hidden) { try { const r = ac.suspend(); if (r) r.catch(() => 0); } catch (e) { } } else { since = 0; wake(); } });
  // ปุ่ม "ทดสอบเสียง": เล่นเสียงแล้วบอกว่าระบบเสียงของเครื่องเดินจริงหรือไม่
  api.test = () => new Promise(done => { api.change({ mute: false }); let n = 0; const go = () => { if (ac && ac.state === 'running') { const t = ac.currentTime; FX.right(b, t + .05); setTimeout(() => done(!!ac && ac.state === 'running' && ac.currentTime > t), 400); } else if (++n < 12) setTimeout(go, 100); else done(false); }; go(); });
  api.play = name => { const k = count[name] = (count[name] || 0) + 1; if (!ac || ac.state !== 'running' || set.mute || !FX[name]) return; const t = ac.currentTime; if (t - (last[name] || -9) < (GAP[name] || .02)) return; if (name === 'charge') { api.ck = t - (last.charge || -9) > .25 ? 0 : (api.ck || 0) + 1; } last[name] = t; FX[name](b, t + .005, name === 'charge' ? api.ck : k); };
  api.music = name => { if (want !== name) { want = name; swap(); } };
  api.duck = on => { const d = on ? .35 : 1; if (d !== duck) { duck = d; apply(); } };
  api.change = o => { Object.assign(set, o); apply(); loud('mute' in o && !o.mute); try { localStorage.setItem(KEY, JSON.stringify(set)); } catch (e) { } if (api.onchange) api.onchange(); };
  Object.defineProperty(api, 'song', { get: () => want }); Object.defineProperty(api, 'state', { get: () => ac ? ac.state : 'none' });
  /* ใส่เสียงให้เอฟเฟกต์ของการเล่น โดยไม่แตะตัว VFX เดิม */
  api.wrap = fx => { const w = Object.create(fx), map = { step: 'step', jump: 'jump', djump: 'djump', land: 'land', rollStart: 'roll', slam: 'slam', charge: 'charge', ready: 'ready', shoot: 'shoot', hit: 'hit', purify: 'purify', star: 'star', gem: 'gem', bounce: 'bounce', splash: 'splash', hurt: 'hurt', warn: 'warn', spawn: 'spawn', perfect: 'perfect', glide: 'glide' }; for (const [k, s] of Object.entries(map)) w[k] = (...a) => { api.play(s); return fx[k](...a); }; w.slash = (n, ...a) => { api.play('slash' + n); return fx.slash(n, ...a); }; return w; };
  /* สำหรับทดสอบ: เรนเดอร์แบบออฟไลน์ แล้ววัดความดัง */
  api.render = async (kind, name) => { const s = kind === 'music' && SONGS[name], sec = s ? s.len * s.dt + 1 : 2.4, oc = new OfflineAudioContext(1, Math.ceil(sec * 22050), 22050), k = bank(oc, oc.destination); if (s) for (let i = 0; i < s.len; i++) songStep(k, s, i, .05 + i * s.dt, oc.destination); else FX[name](k, .02, 1); const d = (await oc.startRendering()).getChannelData(0); let peak = 0, sum = 0, end = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (!(a <= peak)) peak = a; sum += a * a; if (a > .002) end = i; } return { peak: +peak.toFixed(3), rms: +Math.sqrt(sum / d.length).toFixed(4), sec: +(end / 22050).toFixed(2), data: api.keep ? Array.from(d) : 0 }; };
  return api;
})();
