/* เพลงทั้งเกม แนว "กล่องดนตรีในฝัน" (ผู้ใช้เลือก) แต่งและสังเคราะห์เองทั้งหมด ไม่ได้ใช้เพลงของใคร
   ไฟล์นี้ไม่ได้โหลดในเกม: แก้โน้ตที่นี่แล้วรัน `node tools/make-music.js` เพื่ออัดเป็น js/tunes/*.js
   ทุกเพลงใช้ทำนองประจำตัวลิ่นลิ่นชุดเดียวกัน (มี เร มี ซอล โด)
   เขียนโน้ตในคีย์ C เสมอ แล้ว key เลื่อนเสียงเอง; 1 ช่อง = เขบ็ตหนึ่งชั้น, bar = จำนวนช่องต่อห้อง (6 = วอลทซ์), "-" ลากเสียง "." เงียบ, "C:G" = เปลี่ยนคอร์ดกลางห้อง
   form = ลำดับท่อน แต่ละท่อนถัดไปมีเครื่องดนตรีเพิ่ม; hard = เพลงบอส, calm = เพลงช่วงอ่านข้อความ (ไม่มีเครื่องเคาะ) */
const Music = (() => {
  const S = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 },
    Q = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus4: [0, 5, 7] };
  const midi = n => { const m = /^([A-G]#?)(\d)$/.exec(n); return S[m[1]] + 12 * (+m[2] + 1); }, hz = m => 440 * Math.pow(2, (m - 69) / 12),
    chord = c => { const m = /^([A-G]#?)(.*)$/.exec(c); return Q[m[2]].map(x => S[m[1]] + x); };
  const A = 'E5 - D5 E5 G5 - C5 - | D5 - C5 D5 A4 - - - | C5 - B4 C5 F5 - E5 C5 | D5 - - - G4 - A4 B4 | E5 - D5 E5 G5 - C6 - | B5 - A5 G5 E5 - - - | F5 - E5 D5 A4 - C5 - | D5 - C5 B4 C5 - - .';
  const SONGS = {
    title: { name: 'หน้าแรก', bpm: 90, bar: 8, key: 0, form: 'aba', a: [A, 'C Am7 Fmaj7 Gsus4:G C Em7 Dm7 G:C'],
      b: ['A5 - G5 A5 C6 - A5 - | G5 - E5 G5 E5 - C5 - | F5 - E5 F5 A5 - F5 - | G5 - - - D5 - G5 - | A5 - G5 A5 C6 - D6 - | C6 - B5 A5 G5 - E5 - | F5 - A5 - G5 - D5 - | E5 - - - - - . .',
        'F C Dm7 G F C:Am7 Dm7:G C'] },
    field: { name: 'ด่าน 1 ทุ่งดอกไม้ลำโพง', bpm: 120, bar: 8, key: 0, form: 'aba',
      a: ['E5 - D5 E5 G5 - C5 . | E5 - D5 E5 A5 - - . | G5 - E5 C5 D5 - E5 D5 | C5 - A4 - G4 - - . | E5 - D5 E5 G5 - C6 . | B5 - G5 B5 A5 - - . | F5 - A5 G5 E5 - D5 C5 | D5 - - . C5 - - .',
        'C Am7 C:G F:C C G:F F:C G:C'],
      b: ['A5 . A5 G5 F5 - A5 - | G5 . G5 F5 E5 - G5 - | F5 . F5 E5 D5 - F5 A5 | G5 - - - B5 - D6 - | A5 . A5 B5 C6 - A5 - | G5 . E5 G5 C6 - - . | D6 - C6 A5 G5 - E5 D5 | C5 - - . G4 A4 B4 .',
        'F C Dm7 G F C Dm7:G C:G'] },
    candy: { name: 'ด่าน 2 เมืองขนมหวาน (จังหวะวอลทซ์)', bpm: 158, bar: 6, key: 2, form: 'abab',
      a: ['E5 - D5 E5 G5 - | C5 - - - . . | D5 - C5 D5 A5 - | G5 - - - . . | E5 - D5 E5 G5 - | C6 - - B5 A5 - | G5 - E5 - D5 - | C5 - - - . .',
        'C Am7 Dm7 G C Am7 G C'],
      b: ['A5 - C6 - A5 - | G5 - E5 - C5 - | F5 - A5 - F5 - | E5 - - - G5 - | A5 - C6 - D6 - | C6 - B5 A5 G5 - | F5 E5 D5 - B4 - | C5 - - - . .',
        'F C Dm7 C F Am7 G C'] },
    lake: { name: 'ด่าน 3 ทะเลสาบฟองสบู่', bpm: 108, bar: 8, key: -3, form: 'aba',
      a: ['E5 - G5 - C6 - G5 - | E5 - D5 E5 G5 - - . | A5 - G5 - E5 - C5 - | D5 - - E5 G4 - - . | E5 - G5 - C6 - D6 - | B5 - A5 G5 E5 - - . | F5 - A5 - G5 E5 D5 - | C5 - - - . . . .',
        'C Em7 Am7 G C Em7:Am7 Dm7:G C'],
      b: ['F5 G5 A5 - C6 - - . | E5 G5 C6 - B5 - - . | D5 E5 F5 - A5 - G5 - | E5 - - - C5 - - . | F5 G5 A5 - C6 - D6 - | E6 - D6 C6 G5 - - . | A5 - F5 - D5 E5 F5 - | G5 - - - G4 A4 B4 .',
        'Fmaj7 Em7 Dm7 C Fmaj7 C Dm7 G'] },
    cave: { name: 'ด่าน 4 ถ้ำผลึกสายรุ้ง', bpm: 98, bar: 8, key: -2, form: 'aba',
      a: ['E5 - . D5 E5 - G5 - | C6 - - - G5 - - . | A5 - . G5 A5 - C6 - | B5 - - - G5 - - . | F5 - . E5 F5 - A5 - | G5 - E5 - C5 - - . | D5 - E5 F5 A5 - G5 - | C5 - - - . . . .',
        'Am7 C Fmaj7 Em7 Dm7 C Dm7:G C'],
      b: ['A5 C6 E6 - C6 - A5 - | G5 B5 D6 - B5 - G5 - | F5 A5 C6 - A5 - F5 - | E5 G5 B5 - G5 - - . | A5 C6 E6 - D6 - C6 - | B5 - G5 - D6 - - . | C6 - A5 - F5 E5 D5 - | G5 - - - G4 A4 B4 .',
        'Am7 Em7 Dm7 Em7 Am7 G Fmaj7:Dm7 G'] },
    sky: { name: 'ด่าน 5 ปราสาทเหนือเมฆ', bpm: 112, bar: 8, key: 2, form: 'aba',
      a: ['C5 D5 E5 G5 C6 - - . | B5 - G5 - E5 - - . | A5 B5 C6 - A5 - F5 - | G5 - - - D5 - - . | C5 D5 E5 G5 C6 - - . | E6 - D6 - C6 - A5 - | F5 - A5 - G5 - B5 - | C6 - - - . . . .',
        'C Em7 Fmaj7 G C Am7 Dm7:G C'],
      b: ['A5 - C6 - E6 - D6 C6 | B5 - G5 - E5 - - . | F5 G5 A5 - C6 - A5 - | G5 - E5 - C5 - - . | A5 - C6 - E6 - D6 C6 | D6 - B5 - G5 - - . | F5 - A5 - C6 - D6 - | G5 - - - A4 B4 . .',
        'Am7 Em7 Fmaj7 C Am7 G Fmaj7:Dm7 G'] },
    village: { name: 'หมู่บ้านเห็ด', bpm: 104, bar: 8, key: 5, form: 'aba',
      a: ['E5 - - D5 E5 - G5 - | C5 - - D5 E5 - - . | A5 - - G5 F5 - C5 - | D5 - - E5 D5 - - . | E5 - - D5 E5 - G5 - | C6 - - B5 A5 - - . | G5 - E5 - F5 - D5 - | C5 - - - C5 - . .',
        'C Am7 Fmaj7 G C Am7 C:G C'],
      b: ['F5 - A5 - C6 - A5 - | G5 - E5 - C5 - - . | F5 - E5 D5 F5 - A5 - | G5 - - - G4 - B4 - | A5 - C6 - A5 - F5 - | G5 - E5 - G5 - C6 - | A5 - F5 E5 D5 - B4 - | C5 - - - . . . .',
        'F C Dm7 G F C Dm7:G C'] },
    news: { name: 'ช่วงอ่านข้อความ', bpm: 76, bar: 8, key: 0, calm: 1, form: 'ab',
      a: ['E5 - - D5 E5 - - - | G5 - - - - - . . | C5 - - D5 E5 - - - | D5 - - - - - . . | E5 - - D5 E5 - - - | A5 - - - C6 - - - | F5 - - E5 D5 - - - | C5 - - - - - . .',
        'C Em7 Am7 G C Fmaj7 Dm7:G C'],
      b: ['A5 - - G5 F5 - - - | E5 - - - C5 - - - | D5 - - E5 F5 - - - | G5 - - - - - . . | A5 - - G5 F5 - - - | G5 - - E5 C5 - - - | D5 - - C5 B4 - - - | C5 - - - - - . .',
        'F Am7 Dm7 G F C G C'] },
    win: { name: 'จบด่าน', bpm: 126, bar: 8, key: 0, form: 'ab',
      a: ['E5 D5 E5 G5 C6 - - . | E5 D5 E5 G5 A5 - - . | F5 - A5 - C6 - A5 - | B5 - - - D6 - - . | E5 D5 E5 G5 C6 - - . | B5 - G5 - A5 - - . | F5 - A5 - G5 - B5 - | C6 - - - . . . .',
        'C Am7 F G C Em7:Am7 Dm7:G C'],
      b: ['A5 - - G5 F5 - A5 - | G5 - - E5 C5 - E5 - | D5 - - E5 F5 - D5 - | G5 - - - - - . . | A5 - - B5 C6 - A5 - | G5 - - A5 G5 - E5 - | D5 - F5 - B4 - D5 - | C5 - - - C6 - . .',
        'F C Dm7 G F C Dm7:G C'] },
    boss: { name: 'สู้บอส', bpm: 144, bar: 8, key: 0, hard: 1, form: 'abab',
      a: ['C5 . B4 C5 E5 - A4 - | B4 . A4 B4 F5 - E5 - | C5 . B4 C5 E5 - A5 - | G#5 - B5 - E5 - - . | A5 . G5 A5 C6 - A5 - | G5 . F5 G5 B5 - G5 - | F5 - E5 D5 C5 - D5 - | E5 - G#5 - B5 - - .',
        'Am E7 Am E7 F G Dm7 E7'],
      b: ['E5 E5 . E5 F5 - E5 - | D5 D5 . D5 E5 - D5 - | C5 - D5 E5 A5 - G5 F5 | E5 - - - . . E5 G#5 | A5 - - G5 F5 - E5 - | D5 - - E5 F5 - A5 - | G#5 - A5 B5 C6 - B5 - | A5 - - - . . . .',
        'Am G F E7 F Dm7 E7 Am'] }
  };
  // รวมท่อนตามลำดับ a b a: แต่ละรอบเพิ่มเครื่องดนตรี เพลงจึงไม่ซ้ำเดิมทุก 20 วินาทีแบบของเก่า
  for (const s of Object.values(SONGS)) { s.mel = []; s.ch = []; s.sec = [];
    [...s.form].forEach((f, n) => { const st = s[f][0].split(/[\s|]+/), c = s[f][1].split(' '); s.mel.push(...st);
      c.forEach(x => { const [p, q] = x.split(':'); for (let i = 0; i < s.bar; i++) { s.ch.push(chord(q && i >= s.bar / 2 ? q : p)); s.sec.push(n); } }); });
    s.len = s.mel.length; s.dt = 30 / s.bpm; if (s.len !== s.ch.length) throw Error('ห้องไม่ครบ ' + s.name); }

  function band(ac, out) {
    const sr = ac.sampleRate, lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 4; lim.attack.value = .004;
    lim.release.value = .18; const main = ac.createGain(); main.gain.value = .85; main.connect(lim).connect(out);
    // ห้องก้อง: ทำให้เสียงนุ่มและกว้าง
    let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 1073741823 - 1, ir = ac.createBuffer(2, sr * 1.7, sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0;
      for (let i = 0; i < d.length; i++) { const x = i / d.length; lp += (rnd() - lp) * (.5 - .38 * x); d[i] = lp * Math.pow(1 - x, 3.2); } }
    const rev = ac.createConvolver(), wet = ac.createGain(); rev.buffer = ir; wet.gain.value = .55; rev.connect(wet).connect(main);
    const nb = ac.createBuffer(1, sr, sr), nd = nb.getChannelData(0); for (let i = 0; i < sr; i++) nd[i] = rnd();
    const pans = {},
      bus = (p, r) => pans[p + '_' + r] || (
        pans[p + '_' +
          r] = (() => { const g = ac.createGain(), s = ac.createGain(); let e = g;
            if (ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = p; g.connect(e); } e.connect(main); s.gain.value = r; e.connect(s);
            s.connect(rev); return g; })());
    const env = (t, v, a, d, to, hold = 0) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
      if (hold) g.gain.setValueAtTime(v, t + a + hold); g.gain.setTargetAtTime(0, t + a + hold, d / 4); g.connect(to); return g; };
    const osc = (t, f, w, end, to, det = 0) => { const o = ac.createOscillator(); o.type = w; o.frequency.value = f; o.detune.value = det; o.connect(to);
      o.start(t); o.stop(end); return o; };
    const hit = (t, f, v, d, to, w = 'sine', a = .003) => osc(t, f, w, t + a + d * 1.6, env(t, v, a, d, to));
    const nz = (t, f, v, d, to, type = 'bandpass', q = 1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = nb; s.loop = true;
      b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(env(t, v, .002, d, to)); s.start(t, (t * 3.7) % .8); s.stop(t + d * 1.7); };
    // สายดีด (Karplus-Strong): เสียงคล้ายสายกีตาร์จริง เก็บไว้ใช้ซ้ำ
    const str = {},
      string = (m, soft, damp) => { const k = m + '_' + soft + '_' + damp; if (str[k]) return str[k];
        const N = Math.round(sr / hz(m)), L = Math.round(sr * 1.5), B = ac.createBuffer(1, L, sr), d = B.getChannelData(0), r = new Float32Array(N);
        let lp = 0, dc = 0; for (let i = 0; i < N; i++) { lp += (rnd() - lp) * soft; r[i] = lp; dc += lp / N; } let pk = 0;
        for (let i = 0; i < N; i++) { r[i] -= dc; pk = Math.max(pk, Math.abs(r[i])); }
        for (let i = 0, p = 0; i < L; i++) { const q = (p + 1) % N; d[i] = r[p] / pk * Math.min(1, (L - i) / 2000); r[p] = damp * .5 * (r[p] + r[q]); p = q; }
        return str[k] = B; };
    const pluck = (t, m, v, to, soft = .45, damp = .996, d = 1.4) => { const s = ac.createBufferSource(); s.buffer = string(m, soft, damp);
      const g = ac.createGain(); g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d * .7, d * .12); s.connect(g).connect(to); s.start(t);
      s.stop(t + Math.min(1.5, d * 1.4)); };
    const I = {
      box: (t, m, d, v, to) => { const f = hz(m); hit(t, f, v, 1.5, to); hit(t, f * 2, v * .3, .8, to); hit(t, f * 5.4, v * .1, .16, to); },
      flute: (t, m, d, v, to) => { const f = hz(m), g = env(t, v * .7, .05, .16, to, Math.max(.02, d - .08)); osc(t, f, 'triangle', t + d + .35, g);
        osc(t, f * 2, 'sine', t + d + .35, env(t, v * .14, .06, .12, to, Math.max(.02, d - .1))); nz(t, f * 2, v * .1, .09, to, 'bandpass', 3); },
      strings: (t, m, d, v, to, cut = 1500) => { const lp = ac.createBiquadFilter(), f = hz(m); lp.type = 'lowpass'; lp.frequency.value = cut;
        lp.connect(env(t, v, Math.min(.22, d * .4), .35, to, Math.max(.02, d - .25))); [-7, 0, 7].forEach(x => osc(t, f, 'sawtooth', t + d + .6, lp, x)); },
      stab: (t, m, d, v, to) => { const lp = ac.createBiquadFilter(), f = hz(m); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t);
        lp.frequency.exponentialRampToValueAtTime(700, t + .2); lp.connect(env(t, v, .008, .16, to, d * .4));
        [-6, 6].forEach(x => osc(t, f, 'sawtooth', t + d + .4, lp, x)); },
      brass: (t, m, d, v, to) => { const lp = ac.createBiquadFilter(), f = hz(m); lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t);
        lp.frequency.exponentialRampToValueAtTime(2600, t + .06); lp.frequency.exponentialRampToValueAtTime(1300, t + .3);
        lp.connect(env(t, v * .55, .02, .14, to, Math.max(.03, d - .08))); [-5, 5].forEach(x => osc(t, f, 'sawtooth', t + d + .4, lp, x));
        osc(t, f / 2, 'triangle', t + d + .4, env(t, v * .4, .02, .14, to, Math.max(.03, d - .08))); },
      bass: (t, m, d, v, to) => { pluck(t, m, v * .9, to, .16, .994, d); hit(t, hz(m), v * .55, d * .8, to); },
      kick: (t, v, to) => { const o = hit(t, 110, v, .16, to); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + .09); },
      drum: (t, v, to, f = 95) => { const o = hit(t, f, v, .36, to); o.frequency.setValueAtTime(f * 1.5, t);
        o.frequency.exponentialRampToValueAtTime(f * .8, t + .12); nz(t, 400, v * .3, .06, to, 'lowpass'); },
      shaker: (t, v, to) => nz(t, 6800, v, .05, to, 'highpass', .6),
      snare: (t, v, to) => { nz(t, 2200, v, .12, to, 'bandpass', .6); hit(t, 190, v * .5, .07, to); },
        ting: (t, v, to) => { hit(t, 5200, v, .5, to); hit(t, 7900, v * .5, .3, to); }
    };
    return { I, bus, pluck };
  }

  // เล่น 1 ช่อง (โน้ตเขบ็ตหนึ่งชั้น)
  function step({ I, bus, pluck }, s, i, t) {
    const k = i % s.len, e = k % s.bar, T = s.dt, sec = s.sec[k], c = s.ch[k], K = s.key, n = s.mel[k], full = sec > 0, last = sec === s.form.length - 1,
      waltz = s.bar === 6;
    const near = (pc, low) => low + ((pc + K - low) % 12 + 12) % 12, half = e === 0 || (!waltz && e === 4),
      fresh = e === 0 || e === s.bar / 2 && String(s.ch[k]) !== String(s.ch[k - 1]);
    if (n !== '.' && n !== '-') { let L = 1; while (L < 8 && s.mel[(k + L) % s.len] === '-') L++;
      const m = midi(n) + K, d = L * T, B = s.form[sec] === 'b', ld = bus(0, .35);
      if (s.hard) { I.brass(t, m, d, .2, ld); if (full) I.box(t, m + 12, d, .035, bus(.3, .5)); }
      else if (B) { I.flute(t, m, d, .2, ld); I.box(t, m + 12, d, .035, bus(.3, .6)); } else { I.box(t, m, d, .21, ld);
        if (last) I.flute(t, m - 12, d, .1, bus(-.25, .4)); }
      // เสียงประสาน: โน้ตในคอร์ดที่ต่ำลงมา
      if (last && L > 1) { let h = m - 3; while (!c.some(p => ((h - K - p) % 12 + 12) % 12 === 0)) h--; I.flute(t, h, d, .07, bus(.35, .4)); } }
    // คอร์ด
    const V = c.map(p => near(p, 57)).sort((a, z) => a - z), arp = [...V, V[0] + 12, V[1] + 12], D = bus(0, .12);
    if (s.hard) { if (fresh) V.forEach((m, j) => I.strings(t, m, T * (s.bar / 2), .02, bus(j % 2 ? .4 : -.4, .4), 1700));
      if ([0, 3, 6].includes(e)) V.forEach(m => I.stab(t, m, T, .026, bus(-.3, .25))); const r = near(c[0], 33);
      I.bass(t, r + (e % 4 === 3 ? 12 : 0), T * 1.1, .24, bus(0, 0)); }
    else { if (fresh) V.forEach((m, j) => I.strings(t, m, T * (s.bar / 2) * 1.05, full ? .021 : .014, bus(j % 2 ? .5 : -.5, .6), 1200));
      if (full && !s.calm ||
        e % 2 === 0) pluck(t, arp[(waltz ? [0, 1, 2, 3, 2, 1] : [0, 1, 2, 3, 4, 3, 2, 1])[e] % arp.length] + 12, .06, bus(e % 2 ? .45 : -.45, .55), .6, .997,
          1.2);
      if (half) I.bass(t, near(c[e && !waltz && c[2] ? 2 : 0], 36), T * 3, .19, bus(0, .08));
      if (waltz && (e === 2 || e === 4)) V.slice(-3).forEach(m => pluck(t, m, .05, bus(.2, .3), .5, .985, .3)); }
    // เครื่องเคาะ
    if (s.calm) return;
    if (s.hard) { if (e % 4 === 0) I.kick(t, .36, D); if (e % 4 === 2) I.snare(t, .13, D); I.shaker(t, e % 2 ? .05 : .03, bus(.3, .1));
      if (e === 0 || e === 6 || e === 7 && full) I.drum(t, .22, D, 78);
      if (k % (s.bar * 8) >= s.bar * 8 - 4) I.drum(t, .2 + (e % 4) * .03, D, 150 - (e % 4) * 18); return; }
    if (full && !waltz) { I.shaker(t, e % 2 ? .022 : .012, bus(.35, .2)); if (half) I.kick(t, .16, D); } if (waltz && e === 0) I.kick(t, .18, D);
    if (waltz && full && e % 2 === 0 && e) I.ting(t, .008, bus(.4, .5)); if (k % (s.bar * 4) === 0) I.ting(t, .018, bus(.3, .8));
  }

  // อัดหนึ่งรอบเพลง แล้วพับหางเสียงก้องกลับไปต้นเพลง จึงวนได้เนียนไม่มีรอยต่อ
  const render = async (name, sr) => {
    const s = SONGS[name], N = Math.round(s.len * s.dt * sr), oc = new OfflineAudioContext(2, N + sr * 2, sr), b = band(oc, oc.destination);
    for (let i = 0; i < s.len; i++) step(b, s, i, i * s.dt + .02); const B = await oc.startRendering(), o = new Float32Array(N * 2);
    for (let c = 0; c < 2; c++) { const d = B.getChannelData(c); for (let i = 0; i < d.length; i++) o[(i % N) * 2 + c] += d[i]; } return o; };
  return { SONGS, render };
})();
