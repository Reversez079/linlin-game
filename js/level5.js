/* ด่าน 5 ปราสาทเหนือเมฆ: ลำลม ไปรษณีย์จดหมายท่วม หอภาพ หอข่าวลือ บอสราชาเมฆดำ 3 ช่วง (กำปั้น / ขี่วาฬ / ดันพลัง) และฉากจบทั้งเกม
   โครงเดียวกับ level2.js: quests เรียงตามลำดับ, apply(now) คือผลที่ค้างอยู่ในฉาก ใช้ซ้ำตอนโหลดเกม */
function makeLevel5({ scene, W, P, fx, mons, ui, topAt, keys, project, epic }) {
  const { T, G, B, cap, tor, lathe, puff, star, mat, glow, rrect } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI, TX = Content5, say = TX.say,
    KEY = 'linlin-level5',
    snd = Sound.play, { AT, Y, PEAK, zoneAt, path, npcX, sky, SKY } = World5, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const near = (x, r) => Math.abs(P.x - x) < r, friends = mons.filter(m => !m.extra), crowd = mons.filter(m => m.extra), rumors = friends.slice(-3),
    timers = [], later = (s, f) => timers.push({ s, f }), plain = s => s.replace(/\*/g, '').replace(/\|/g, ' '),
    marked = (s, on) => s.replace(/\*([^*]+)\*/g, on ? '<u>$1</u>' : '$1'),
    shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const targets = [], L = { targets, cp: 0, q: 0, score: Array(6).fill(null), down: 0, over: false },
    aid = makeAid({ scene, P, fx, ui, project }, TX.aidTips);

  // ── บันทึกเกม ──
  let passed = false;
  const read = () => { try { const s = JSON.parse(Boot.get(KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } };
  const save = () => { if (L.hunt || passed) return;
    Boot.set(KEY, JSON.stringify({ v: 1, cp: L.cp, q: L.q, round: boss.round, score: L.score, used: W.cps.map(c => c.used ? 1 : 0),
      pure: friends.map(m => m.st === 'pure' ? 1 : 0), done: false })); };
  L.saved = read; L.erase = () => Save.erase(5);

  // ── ตัวละคร ──
  const GL = TX.goal, XP = TX.explain, puy = W.puy(); puy.root.position.set(npcX.puy, 0, -.95); puy.root.scale.setScalar(1.15); scene.add(puy.root);
  const owl = Cast.make('owl'); owl.root.position.set(npcX.owl, PEAK, -.95); owl.root.scale.setScalar(1.15); scene.add(owl.root);
  const heal = n => { if (P.hp < 5) { P.hp = Math.min(5, P.hp + n); ui.hp(P.hp, P.arm); } };
  // ตอบผิดไม่ทำให้หัวใจดวงสุดท้ายหาย
  const loseHeart = () => { if (P.arm || P.hp > 1) { if (P.arm) P.arm = 0; else P.hp--; ui.hp(P.hp, P.arm); fx.hurt(P.x, P.y); snd('hurt'); } };
  // เขียนหลายบรรทัด (|) ให้พอดีกล่อง และขีดเส้นใต้คำใน *...* เมื่อ hint
  const lines = (c, s, x, y, w, px, col, hint) => { const ls = s.split('|'); c.font = `500 ${px}px Mitr, sans-serif`;
    for (const l of ls) px = Math.min(px, px * w / Math.max(1, c.measureText(plain(l)).width));
    ls.forEach((l, i) => { const yy = y + (i - (ls.length - 1) / 2) * px * 1.26; c.textAlign = 'center'; W.txt(c, plain(l), x, yy, px, col); if (!hint) return;
      let q = x - c.measureText(plain(l)).width / 2;
      l.split('*').forEach((v, n) => { const tw = c.measureText(v).width; if (n % 2) { c.fillStyle = '#ff8a00'; c.fillRect(q, yy + px * .5, tw, 8); }
        q += tw; }); }); };
  let wave = null, wrongN = 0, spread = 0;

  /* ── ช่วงไปรษณีย์ (ม.11): ฟาดจดหมายแล้วแตกเป็น 2 ฉบับ จึงต้องไล่ฟาดปุ่มเลิกรับที่วิ่งหนีให้ครบ 3 ครั้ง ── */
  const C1 = AT.post, RUN = [C1 - 5.4, C1 + 3.6], MAX = 46,
    post = { on: false, n: 0, hits: 0, t: 0, x: C1, st: 'run', tm: 2.4, dir: 1, told: false, spit: 1.5, y: 0, oops: 0 };
  const mailTex = Clay.canvas(160, 110,
    c => { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, 160, 110); c.fillStyle = '#ffd3e2'; c.beginPath(); c.moveTo(0, 0); c.lineTo(80, 66); c.lineTo(160, 0);
      c.fill();
    c.strokeStyle = '#e69ab8'; c.lineWidth = 6; c.strokeRect(3, 3, 154, 104); c.beginPath(); c.moveTo(0, 0); c.lineTo(80, 66); c.lineTo(160, 0); c.stroke();
    c.fillStyle = '#ff4f7d'; c.beginPath();
    c.arc(80, 62, 13, 0, 7); c.fill(); });
  const heap = new T.InstancedMesh(new T.BoxGeometry(.78, .53, .07), new T.MeshStandardMaterial({ map: mailTex, roughness: .8 }), MAX), hd = new T.Object3D();
  heap.frustumCulled = false; heap.castShadow = true;
  scene.add(heap); const mails = Array.from({ length: MAX }, (_, i) => ({ i, k: 0, on: false, x: 0, y: 0, vx: 0, vy: 0 }));
  const addMail = (x, y, vx, vy) => { const m = mails.find(m => !m.on && m.k < .05); if (!m) return;
    Object.assign(m, { on: true, x, y, vx, vy, k: .06, hx: C1 + ((m.i * 7.3) % 12.4) - 7.6, hy: .8 + (m.i * 1.37) % 3.7 }); post.n++; };
  const runner = G(scene, 0, 0, .1), rb = G(runner, 0, .62, 0); puff(rb, rrect(2.2, .92, .42), .4, .1, '#ff3f6a', 0, .5, -.2, 0, 0, 0, false);
  W.board(rb, 2, .78, 0, .5, .16, (c, w, h) => W.txt(c, TX.post.stop, w / 2, h / 2 + 4, 96, '#ffffff'));
  const legs = [-.5, .5].map(d => { const q = G(rb, d, 0, 0); cap(q, .1, .35, '#5a3a8c', 0, -.22, 0); B(q, .17, '#5a3a8c', .06, -.5, .1, 1.4, .8, 1);
    return q; }),
    sweat = [0, 1].map(i => B(rb, .1, '#6fd0ff', i ? .9 : -.9, 1.3, .2, .8, 1.3, .8));
  const decoy = G(scene, C1 + 6.1, Y[2], -.3); puff(decoy, rrect(1.9, 2.1, .3), .8, .08, '#c9b6ff', 0, 1.05, -.8, 0, 0, 0, false);
  const decoyB = W.button(decoy, 2.3, 1.1, TX.post.send); decoyB.g.position.z = .15;
  const askMail = () => post.on && !ui.talking;
  targets.push({ solo: true, get x() { return post.x; }, y: Y[2] + 1, r: 1.75, ball: 1, on: () => askMail() && post.st !== 'leap',
    hit() { post.hits++; fx.hit(post.x, Y[2] + 1.1, P.face, true); snd('press'); snd('right');
    if (post.hits >= 3) { post.on = false; post.st = 'done'; fx.win(post.x, Y[2] + 1); if (L.score[0] === null) L.score[0] = 1; P.cheer = 1.4;
      later(1.1, () => ui.explain({ ok: true, head: XP.right, by: TX.post.by, text: TX.post.text, why: TX.post.right }, () => { L.talked = 'post'; }));
      return; }
    ui.toast(TX.post.hit[post.hits - 1], 2.6); leap(); } });
  targets.push({ solo: true, x: C1 + 6.1, y: Y[2] + 1, r: 1.5, ball: .9, on: askMail,
    hit() { decoyB.press(); snd('press'); snd('wrong'); L.score[0] = 0; post.oops++; ui.toast(TX.post.wrong, 4);
    for (let i = 0; i < 8; i++) addMail(C1 + 6.5, 1.8, -3 - i * .7, 2 + i % 4); P.vx = -7; } });
  // ฟาดจดหมาย: ฉบับที่ใกล้ที่สุดแตกเป็นสองฉบับ
  targets.push({ get x() { return P.x; }, get y() { return P.y; }, r: 1,
    on: () => askMail() && Math.abs(post.x - P.x) > 1.75 && mails.some(m => m.on && Math.hypot(m.x - P.x, m.y - (P.y - Y[2]) - .9) < 1.7), hit() {
    const m = mails.filter(m => m.on).sort((a, b) => Math.hypot(a.x - P.x, a.y - 1) - Math.hypot(b.x - P.x, b.y - 1))[0]; fx.hit(m.x, Y[2] + m.y, P.face);
    snd('pop'); m.vx = -3; m.vy = 3; addMail(m.x, m.y, 3, 3.4);
    if (!post.told) { post.told = true; ui.toast(TX.post.split, 4.5); } } });
  const leap = () => { const to = post.x > C1 - .9 ? RUN[0] + .8 : RUN[1] - .8; Object.assign(post, { st: 'leap', a: post.x, b: to, tm: 0 }); snd('jump'); };
  function postStep(dt, t) { const p = post, shown = P.x > C1 - 19 && P.x < C1 + 19 && P.y > 4;
    runner.visible = shown && !L.hunt && L.q < 4; decoy.visible = shown; heap.visible = shown && mails.some(m => m.k > .02);
    if (p.on) { p.t += dt; p.tm -= p.st === 'leap' ? 0 : dt; const d = p.x - P.x, far = Math.abs(d), tired = p.t > 24 || p.oops ? 2.8 : 1.7;
      if (p.st === 'leap') { const k = p.tm = Math.min(1, p.tm + dt / .75); p.x = p.a + (p.b - p.a) * k; p.y = 3 * 4 * k * (1 - k);
        if (k === 1) { p.y = 0; p.st = 'run'; p.tm = 2.6; fx.land(p.x, Y[2]); } }
      else if (p.st === 'run') { if (far < 5.2) { p.dir = Math.sign(d) || 1; p.x += p.dir * 4.5 * dt; } else p.dir = -Math.sign(d);
        const end = p.x < RUN[0] ? RUN[0] : p.x > RUN[1] ? RUN[1] : null; if (end !== null) { p.x = end; if (far < 1.9 && p.t < 40) leap(); }
        if (p.tm <= 0 && p.st === 'run') { p.st = 'tired'; p.tm = tired; if (!p.saw) { p.saw = true; ui.toast(TX.post.tired, 3); } } }
      else if (p.tm <= 0) { p.st = 'run'; p.tm = 2.8; }
      if ((p.spit -= dt) <= 0) { p.spit = p.n > 30 ? 3 : 1.4; addMail(C1 + 6.6, 1.9, -5 - Math.random() * 4, 3 + Math.random() * 2);
        W.mach.scale.set(1.08, .92, 1); snd('pop'); } }
    if (!shown) return; W.mach.scale.lerp({ x: 1, y: 1, z: 1 }, Math.min(1, dt * 8)); W.mach.lamp.material.color.set(p.on ? '#ff4f6f' : '#5fdc8a');
    decoyB.set(p.on && near(decoy.position.x, 1.5)); decoyB.tick(dt);
    runner.position.set(p.x, Y[2] + p.y + (p.st === 'done' ? 0 : Math.abs(S(t * 14)) * (p.st === 'run' ? .12 : 0)), .1);
    rb.rotation.z = p.st === 'tired' ? S(t * 9) * .05 : p.st === 'run' && p.on ? -p.dir * .14 : 0;
    rb.scale.y = p.st === 'tired' ? .86 + S(t * 9) * .06 : 1; legs.forEach((q, i) => q.rotation.z = p.on && p.st === 'run' ? S(t * 22 + i * PI) * .8 : 0);
    sweat.forEach((q, i) => { q.visible = p.st === 'tired'; q.position.y = 1.25 - (t * 1.4 + i * .5) % 1 * .7; });
    mails.forEach((m, i) => {
      if (m.on) { m.k = Math.min(1, m.k + dt * 3); m.vx += ((m.hx - m.x) * 1.6 - m.vx) * Math.min(1, dt * 1.8);
        m.vy += ((m.hy + S(t * 1.3 + i) * .25 - m.y) * 2.2 - m.vy) * Math.min(1, dt * 2.2);
      if (!p.on && p.st === 'done') { m.vx = (C1 + 7.6 - m.x) * 3; m.vy = (2.2 - m.y) * 3; if (Math.abs(m.x - C1 - 7.6) < 1) { m.on = false; p.n--; } }
      m.x += m.vx * dt; m.y += m.vy * dt; } else m.k = Math.max(0, m.k - dt * 5);
      hd.position.set(m.x, Y[2] + m.y, -.55 + (i % 5) * .13 - (Math.abs(m.x - P.x) < 1.3 ? .5 : 0));
      hd.rotation.set(0, S(t + i) * .4, S(t * .9 + i * 2) * .5); hd.scale.setScalar(m.k * .82 + .0001); hd.updateMatrix(); heap.setMatrixAt(i, hd.matrix); });
        heap.instanceMatrix.needsUpdate = true; }

  /* ── หอภาพ (ม.16): กรอบรูปมีปีกบินไปกระดานข่าว ฟาดเฉพาะรูปที่ถูกแต่งให้น่าอาย ── */
  const PH = TX.photo,
    KID = [['#8a5a34', '#ffe0c4', '#cfeaff', 0], ['#4a3428', '#ffd9b8', '#ffe3ef', 1], ['#c98440', '#ffe6cf', '#dff7e2', 1],
      ['#2f2a4a', '#f3c7a0', '#fff0c9', 0]],
    FC = ['#ffd23f', '#ff8fbd', '#8fd8a8', '#7fc4ff'];
  const ell = (c, x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
  function drawPic(c, w, h, q) { const [hair, skin, bg, long] = KID[q.who], x = w / 2, y = 168, k = q.st === 'fixed' ? 'plain' : q.k; c.save(); c.beginPath();
    c.roundRect(0, 0, w, h, 26); c.clip(); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    if (k === 'cat') { c.fillStyle = '#3b3a8c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) ell(c, (i * 97) % w, (i * 61) % 290, 4, 4, '#fff6c4');
      ell(c, 66, 70, 34, 34, '#ffd27a'); for (const d of [-1, 1]) { c.fillStyle = '#ff9f5a'; c.beginPath();
      c.moveTo(x + d * 30, y - 66); c.lineTo(x + d * 80, y - 116); c.lineTo(x + d * 86, y - 20); c.fill(); } ell(c, x, y, 88, 78, '#ffb06a');
        for (const d of [-1, 1]) { ell(c, x + d * 34, y - 10, 13, 17, '#2f2a4a'); ell(c, x + d * 30, y - 16, 5, 5, '#ffffff'); c.strokeStyle = '#ffffff';
          c.lineWidth = 5;
      for (const e of [-10, 10]) { c.beginPath(); c.moveTo(x + d * 50, y + 24); c.lineTo(x + d * 96, y + 24 + e); c.stroke(); } }
        ell(c, x, y + 16, 9, 7, '#ff6f8f'); c.strokeStyle = '#ffffff'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, 112, 0, 7); c.stroke(); }
    else {
      if (k === 'sea') { c.fillStyle = '#8fdcff'; c.fillRect(0, 0, w, 200); c.fillStyle = '#4fb8f0'; c.fillRect(0, 170, w, 60); c.fillStyle = '#ffe6a8';
        c.fillRect(0, 226, w, 100); ell(c, 64, 60, 32, 32, '#ffd23f'); }
      ell(c, x, y + 146, 92, 70, ['#5fa8ff', '#ff7fa8', '#5fcf8a', '#a98cf5'][q.who]); ell(c, x, y - 22, 98, 92, hair);
      if (long) for (const d of [-1, 1]) ell(c, x + d * 84, y + 42, 26, 62, hair); ell(c, x, y, 84, 82, skin); c.fillStyle = hair; c.beginPath();
      c.ellipse(x, y - 52, 78, 34, 0, PI, 0); c.fill();
      for (const d of [-1, 1]) { ell(c, x + d * 32, y - 6, 11, 14, '#3a2465'); ell(c, x + d * 29, y - 11, 4, 4, '#fff');
        ell(c, x + d * 52, y + 24, 15, 9, '#ff9fb4'); }
      c.lineCap = 'round'; c.lineWidth = 8; c.strokeStyle = '#d8466c'; const sad = !PH.list[q.i].ok && q.st !== 'fixed';
      c.beginPath(); if (sad) c.arc(x, y + 66, 24, PI + .4, -.4); else c.arc(x, y + 20, 28, .3, 2.84); c.stroke();
      if (k === 'cake') { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 60, 268, 120, 50, 12); c.fill(); c.fillStyle = '#ff8fbd';
        c.fillRect(x - 60, 268, 120, 18); c.fillStyle = '#7fc4ff'; c.fillRect(x - 5, 236, 10, 32); ell(c, x, 230, 8, 11, '#ffb400'); }
      if (k === 'medal') { c.fillStyle = '#e8337a'; c.beginPath(); c.moveTo(x - 34, 246); c.lineTo(x, 290); c.lineTo(x + 34, 246); c.lineTo(x + 18, 246);
        c.lineTo(x, 270); c.lineTo(x - 18, 246); c.fill(); ell(c, x, 296, 25, 25, '#ffc21c'); ell(c, x, 296, 15, 15, '#fff2a8'); }
      if (k === 'pig') { ell(c, x, y + 20, 36, 26, '#ff7fa8');
        for (const d of [-1, 1]) { ell(c, x + d * 13, y + 20, 7, 10, '#a83a62'); c.fillStyle = '#ff9fbd'; c.beginPath(); c.moveTo(x + d * 26, y - 78);
          c.lineTo(x + d * 88, y - 122); c.lineTo(x + d * 88, y - 40); c.fill(); } }
      if (k === 'horn') {
        for (const d of [-1, 1]) { c.fillStyle = '#5a4a90'; c.beginPath(); c.moveTo(x + d * 34, y - 82); c.lineTo(x + d * 104, y - 146);
          c.lineTo(x + d * 86, y - 42); c.fill(); }
        for (const d of [-1, 1]) { c.strokeStyle = '#d3214a'; c.lineWidth = 12; c.beginPath(); c.moveTo(x + d * 60, y - 46); c.lineTo(x + d * 16, y - 28);
          c.stroke(); }
        c.fillStyle = '#fff';
        for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 10, y + 44); c.lineTo(x + d * 26, y + 44); c.lineTo(x + d * 18, y + 70); c.fill(); } }
      if (k === 'ai') {
        for (const d of [-1, 1]) { ell(c, x + d * 72, y - 92, 22, 62, '#9c8f86', d * .35); ell(c, x + d * 72, y - 92, 11, 44, '#ffc2cf', d * .35); }
        ell(c, x, y + 40, 46, 34, '#b9aca2'); for (const d of [-1, 1]) ell(c, x + d * 17, y + 36, 7, 9, '#5a4a48'); c.fillStyle = '#ffffff';
        c.fillRect(x - 18, y + 58, 36, 18); }
      if (k === 'ink') { c.strokeStyle = '#2a2450'; c.lineWidth = 10;
        for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 34, y - 4, 27, 0, 7); c.stroke(); c.beginPath();
          c.arc(x + d * 24, y + 26, 22, d > 0 ? .1 : PI - 1.4, d > 0 ? 1.4 : PI - .1); c.stroke(); }
        c.beginPath(); c.moveTo(x - 60, y - 66); c.lineTo(x + 50, y - 80); c.stroke();
        c.beginPath(); c.moveTo(x - 8, y - 6); c.lineTo(x + 8, y - 6); c.stroke(); }
      if (q.st === 'shame') for (const d of [-1, 1]) { ell(c, x + d * 34, y + 4, 36, 46, '#ffd2ac', d * .3); c.strokeStyle = '#d99a74'; c.lineWidth = 5;
        for (const e of [-14, 0, 14]) { c.beginPath(); c.moveTo(x + d * 34 + e, y - 34); c.lineTo(x + d * 32 + e, y); c.stroke(); } } }
    if (k === 'cat' || k === 'ai') { c.fillStyle = '#7a3fd0'; c.beginPath(); c.roundRect(12, 12, 84, 54, 16); c.fill(); W.txt(c, 'AI', 54, 41, 42, '#ffffff'); }
    const bad = !PH.list[q.i].ok && q.st !== 'fixed'; c.fillStyle = bad ? '#d3214a' : '#ffffff'; c.fillRect(0, 326, w, h - 326);
    if (q.st === 'fixed') W.txt(c, '♥', w / 2, 378, 90, '#ff4f7d'); else lines(c, PH.list[q.i].cap, w / 2, 378, w - 24, 46, bad ? '#ffffff' : '#3d2360');
    c.restore(); }
  const pics = PH.list.map((o, i) => { const g = G(scene), q = { i, g, k: o.k, who: o.who, ok: !!o.ok, st: 'wait', x: 0, t: 0, y: 0 };
    puff(g, rrect(1.98, 2.36, .2), .16, .06, FC[i % 4], 0, 0, -.14, 0, 0, 0, false);
    q.wing = [-1, 1].map(d => { const w = G(g, d * 1.02, .4, -.12);
      puff(w, [[0, .2], [d * .8, .55], [d * .72, .05], [d * .5, -.22], [0, -.25]], .06, .05, W.WHITE, 0, 0, 0, 0, 0, 0, false); return w; });
    q.m = W.board(g, 1.74, 2.14, 0, 0, .06, (c, w, h) => drawPic(c, w, h, q)); q.red = tor(g, 1.52, .06, mat('#ff3f6a', { glow: .6 }), 0, 0, .1);
    q.red.castShadow = false; q.red.visible = false; g.visible = false; return q; });
  const C2 = AT.photo, shots2 = { on: false, line: [], t: 0, miss: 0, slip: 0, got: 0, told: 0 }, pin = [];
  pics.forEach(q => targets.push({ solo: true, get x() { return q.x; }, y: Y[3] + 1.2, r: 1.55, ball: 1, on: () => shots2.on && q.st === 'fly' && !ui.talking,
    hit() { fx.hit(q.x, Y[3] + 1.7, P.face, !q.ok);
    if (q.ok) { shots2.slip++; q.t = .5; snd('locked'); ui.toast(PH.okay, 3.4); return; } q.st = 'fixed'; q.t = 0; q.m.draw(); fx.purify(q.x, Y[3]);
    snd('right'); shots2.got++; if (shots2.got < 4) ui.toast(PH.fixed, 2.6); } }));
  const donePics = () => { shots2.on = false; if (L.score[1] === null) L.score[1] = shots2.miss + shots2.slip < 2 ? 1 : 0; P.cheer = 1.6; snd('fanfare');
    fx.win(P.x, P.y + 1);
    later(1.3, () => ui.explain({ ok: true, head: XP.right, by: PH.n, text: plain(PH.ask), why: PH.right }, () => { L.talked = 'photo'; })); };
  function photoStep(dt, t) { const p = shots2, shown = P.x > C2 - 20 && P.x < C2 + 22 && P.y > Y[3] - 3;
    if (p.on) { p.t -= dt; const live = pics.filter(q => q.st === 'fly').length;
      if (p.t <= 0 && live < 2 && p.line.length) { const q = p.line.shift(); Object.assign(q, { st: 'fly', x: C2 - 9.6, t: 0 });
        q.red.visible = !q.ok && p.miss + p.slip > 1; snd('spawn'); p.t = 3.3; }
      if (p.got === 4) donePics(); }
    pics.forEach(q => { q.g.visible = shown && !['wait'].includes(q.st); if (!q.g.visible) return; const v = p.miss > 1 ? 1.45 : 1.9;
      let s = 1, y = Y[3] + 1.72 + S(t * 2.4 + q.i) * .16, z = -.35;
      if (q.st === 'fly') { q.t = Math.max(0, q.t - dt); if (!ui.talking && p.on) q.x += (q.t > 0 ? -2.5 : v) * dt;
        if (q.x > AT.board - 1.4) { q.t = 0; q.a = q.x; if (q.ok) { q.st = 'pin'; pin.push(q); snd('stamp'); }
          else { q.st = 'shame'; p.miss++; q.m.draw(); snd('wrong'); ui.toast(PH.miss, 4); } } }
      else if (q.st === 'pin') { const n = pin.indexOf(q), k = q.t = Math.min(1, q.t + dt * 1.6); q.x = q.a + (AT.board - .72 + n % 2 * 1.44 - q.a) * k;
        y = Y[3] + 1.72 + ((n > 1 ? 1.32 : 2.72) - 1.72) * k; z = -.35 - 1.1 * k; s = 1 - .5 * k; }
      else if (q.st === 'shame') { q.t += dt; const k = Math.min(1, q.t * 2); q.x = q.a + (AT.board - q.a) * k; y = Y[3] + 1.72 + .3 * k;
        z = -.35 - .9 * k + (q.t > 2.2 ? .9 : 0); if (q.t > 2.6) { q.st = 'wait'; q.m.draw(); p.line.push(q); } }
      else if (q.st === 'fixed') { q.t += dt; y += q.t * q.t * 2.2; s = 1 + S(Math.min(1, q.t * 2) * PI) * .15; if (q.t > 2.2) q.st = 'gone'; }
      if (q.st === 'gone') { q.g.visible = false; return; }
      q.g.position.set(q.x, y, z); q.g.scale.setScalar(s); q.g.rotation.z = q.st === 'fly' ? S(t * 2 + q.i) * .06 : 0;
      q.wing.forEach((w, i) => { w.visible = q.st !== 'pin'; w.rotation.y = (i ? 1 : -1) * S(t * 10) * .5; }); }); }

  /* ── หอข่าวลือ (ม.14): ป้ายข่าวลือเหนือเมฆ 3 ก้อน เช็กแล้วลมแรงขึ้นอีกชั้น ── */
  const lies = rumors.map((m, i) => { const g = G(scene), q = { g, m, told: false, k: 1 }, [px, py, pw] = World5.pads[i];
    q.x = px + (px > AT.tower ? .2 : -.2); g.position.set(q.x, py + 3, -.2);
    q.b = W.board(g, 4, 1.02, 0, 0, .1,
      (c, w, h) => { W.panel(c, w, h, '#ffffff', q.told ? '#2fbf66' : TX.rumor[i].col);
        lines(c, q.told ? TX.checked : TX.rumor[i].lie, w / 2, h / 2 + 5, w - 80, 78, q.told ? '#1b7a44' : '#3d2360'); });
    return q; });
  const nRumor = () => rumors.filter(m => m.st === 'pure').length;
  function rumorStep(dt, t) { const shown = P.x > 98 && P.x < 126;
    lies.forEach((q, i) => { q.g.visible = shown && !L.hunt && q.k > .02;
      if (q.m.st === 'pure' && !q.told && (at('tower') || L.hunt) && !ui.talking && L.down <= 0) { q.told = true; q.b.draw(); if (L.hunt) return;
      later(.7, () => ui.talk(TX.rumor[i].talk, () => { W.lift(nRumor()); snd('wind'); snd('gate'); if (i < 2) ui.toast(TX.lift, 3.6); })); }
    q.k += ((q.told && at('truth') ? 0 : 1) - q.k) * Math.min(1, dt * 6); q.g.scale.setScalar(q.k);
    q.g.position.y = World5.pads[i][1] + 2.9 + S(t * 2 + i) * .07; }); }

  // ── การ์ดข่าว 3 ใบบนยอดหอ ──
  const EDGE = { '': '#cdbcf0', near: '#ffb400', ok: '#2fbf66', bad: '#ff3b4e' }, C3 = AT.truth,
    bubbles = [0, 1, 2].map(i => { const g = G(scene, C3 + (i - 1) * 3.7, PEAK, -.6), b = { i, g, on: false, st: '', pop: 0 }; g.visible = false;
    for (const d of [-1.1, 1.1]) cap(g, .08, 2, '#ffffff', d, 1, -.14); W.cloud(g, 0, .1, -.3, .5, '#ffffff', 1.3);
    b.btns = null; b.btn = W.button(g, 1.8, 1.25, TX.truth.btn);
    b.m = W.board(g, 3.5, 2, 0, 3.05, .05,
      (c, w, h) => { W.panel(c, w, h, b.st === 'ok' ? '#edfff3' : '#ffffff', EDGE[b.st]); W.txt(c, b.by || '', w / 2, 72, 56, '#7a4fd0');
      c.fillStyle = '#e6dcf5'; c.fillRect(60, 112, w - 120, 5); lines(c, b.text || '', w / 2, 112 + (h - 112) / 2 - 4, w - 70, 72, '#3d2360', b.hint);
      if (b.cut) aid.cutDraw(c, w, h); });
    b.set = s => { if (b.st !== s) { b.st = s; b.m.draw(); } b.btn.set(s === 'near'); };
    targets.push({ solo: true, x: g.position.x, y: PEAK + 1.2, r: 1.85, ball: .8, on: () => b.on && !b.cut && wave && !wave.lock && !ui.talking,
      hit: () => judge(b) });
    return b; });
  let truthN = Math.random() * 2 | 0;
  function askTruth() { const q = TX.truth.sets[truthN = 1 - truthN]; wave = { truth: true, lock: false };
    const l = shuffle([{ by: q.a[0], text: q.a[1], bad: true },
      ...q.no.map(([by, text, why]) => ({ by, text, why }))]); // bad = ใบที่ต้องฟาด (ชื่อเดียวกับด่าน 2)
    bubbles.forEach((b, i) => { Object.assign(b, { why: '', bad: false, cut: false, on: true, st: '', pop: 0, hint: wrongN >= 2 }, l[i]);
      b.g.visible = b.btn.g.visible = true; b.m.draw(); });
    if (wrongN >= 3) aid.cut(bubbles.find(b => !b.bad)); snd('page'); }
  const clearWave = () => { bubbles.forEach(b => { b.on = b.g.visible = false; }); picks.forEach(c => { c.on = false; if (c.card) c.card.visible = false; });
    wave = null; };
  function judge(b) { const quote = { by: b.by, text: plain(b.text) }; wave.lock = true; b.btn.press(); snd('press');
    fx.hit(b.g.position.x, PEAK + 1.8, P.face);
    if (b.bad) { if (L.score[2] === null) L.score[2] = 1; b.set('ok'); later(.4, () => snd('right')); fx.gem(b.g.position.x, PEAK + 3, '#5fdc8a');
      later(1, () => ui.explain({ ok: true, head: XP.right, ...quote, why: TX.truth.right }, () => { clearWave(); wrongN = 0; L.talked = 'truth'; })); return; }
    L.score[2] = 0; wrongN++; const heart = wrongN >= 2 && (P.arm || P.hp > 1), notes = [XP.spread]; if (heart) notes.push(XP.heart);
    notes.push(...aid.notes(wrongN)); b.set('bad');
    later(.7,
      () => { snd('wrong');
        ui.explain({ ok: false, head: XP.wrong, ...quote, why: b.why, notes },
          () => { if (heart) loseHeart(); clearWave(); spread = 1; ui.toast(TX.spreadToast, 3); snd('spread');
      crowd.slice(0, Math.min(2, wrongN)).forEach(m => shadows.push({ m, k: 0, x0: b.g.position.x, g: shadowBall() })); save(); }); }); }
  const shadows = [],
    shadowBall = () => { const g = G(scene); B(g, .3, mat('#8a4fe0', { glow: .3 }), 0, 0, 0); glow(g, 2, '#a45cf0', 0, 0, -.1, .8); return g; };
  function spreadStep(dt, t) {
    for (let i = shadows.length - 1; i >= 0; i--) { const s = shadows[i], k = s.k = Math.min(1, s.k + dt / 1.1), left = s.m.home < C3;
      s.g.position.set(s.x0 + (s.m.x - s.x0) * k, PEAK + 3.3 + S(k * PI) * 1.1 - k * 2.4, .3); s.g.scale.setScalar(1 + S(t * 14) * .15);
      if (k === 1) { scene.remove(s.g); shadows.splice(i, 1);
        Object.assign(s.m,
          { st: 'idle', hp: 3, tm: 1.4, spot: s.m.spot || s.m.home, home: C3 + (left ? -3.8 : 3.8), lo: C3 + (left ? -6 : 1.4), hi: C3 + (left ? -1.6 : 6) });
        fx.djump(s.m.x, PEAK + .4); snd('curse'); } }
    if (spread === 1 && !shadows.length) spread = 2;
    if (spread === 2 && !wave && crowd.every(m => m.st === 'pure')) { spread = 3; later(.9, () => { spread = 0; askTruth(); }); }
    for (const m of crowd) { m.z += ((m.st === 'pure' ? -1.7 : 0) - m.z) * Math.min(1, dt * 4); if (m.st === 'pure' && m.spot) m.home = m.spot;
      if (m.st === 'pure') m.x += (m.home - m.x) * Math.min(1, dt * 1.5); } }

  /* ══ บอสราชาเมฆดำ ══ แต่ละรอบ: หลบ (dodge) > เรียกเพื่อน (ask) > สู้ (fight) ที่เล่นไม่เหมือนกันเลย
     รอบ 1 กำปั้น 2 ข้างติดพื้นเหนียวให้รุมตี + กำปั้นทองสวนได้ > ราชาร่วง (stun) / รอบ 2 ขี่วาฬยิงดาว (sky) / รอบ 3 ดันลำแสง (beam) > ฟาดปิดฉาก (last) */
  const BX = AT.brim - 2.4, LX = AT.arena + .8, RX = AT.brim, MID = AT.mid, XS = [LX + 2.4, LX + 6, LX + 9.6], ROUNDS = 3, king = Cast.make('storm'),
    HOME = [BX, 1.5, -2.9];
  scene.add(king.root);
  const boss = { m: king, phase: 'wait', round: 0, hp: 1, t: 0, stun: 0, st: 'idle', plan: [], next: null, shots: [], flash: 0, x: BX, y: 1.5, z: -2.9,
    jump: null, turn: 0 };
  /* slam = กำปั้นทุบจากบนหัว, sweep = กำปั้นกวาดพื้น, bolt = เมฆดำปล่อยสายฟ้า, gold = กำปั้นทองให้สวน, zap = สายฟ้าแนวนอนกลางฟ้า */
  const PLAN = [['slam', 'sweep', 'slam'], ['bolt', 'sweep', 'bolt'], [['bolt', 'sweep'], 'slam', ['sweep', 'bolt']]],
    PACE = [{ warn: .75, gap: 1.35, v: 7 }, { warn: .7, gap: 1.25, v: 7.4 }, { warn: .7, gap: 1.6, v: 7.6 }],
    pace = () => aid.pace(PACE[Math.min(2, boss.round)]);
  const fists = [0, 1].map(i => ({ i, hp: 4, g: W.fist(scene), busy: false, gone: 0 }));
  fists.forEach(f => f.g.visible = false);
  const ringOf = (g, r) => { tor(g, r, .07, mat('#ff3f6a', { glow: .6 }), 0, .05, 0, PI / 2).castShadow = false;
    const d = Clay.put(g, new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ color: '#ff3f6a', transparent: true, opacity: .35, depthWrite: false }), 0,
      .04, 0, -PI / 2);
    d.castShadow = false; return d; };
  // พื้นเหนียวของมาดามคัสตาร์ด
  const goo = G(scene, MID, PEAK + .02, .5);
  for (let i = 0; i < 16; i++) B(goo, .75, mat('#ffcf6a', { rough: .12 }), -6.6 + i * .86, 0, S(i * 3) * .5, 1.25, .1, 1).castShadow = false;
  goo.visible = false; let gooK = 0;
  const berry = (() => { const g = W.heals[0].clone(); scene.add(g); g.visible = false; W.heals.push(g);
    return { g, set(x, y = .95) { g.position.set(x, PEAK + y, 0); g.visible = true; fx.star(x, PEAK + y + .2); } }; })();
  // ── เพื่อน 3 ตัวบนแท่นพร้อมป้าย ──
  const RIM = { ok: '#2fbf66', bad: '#ff3b4e' },
    picks = TX.pals.map((a, i) => {
      const m = Cast.make(a.id), k = [.5, .42, .43][i], x = XS[i],
        c = { i, id: i, on: false, st: '', pop: 0, bad: false, a, pal: m, k, home: [x, PEAK + .28, -1.5] };
      m.root.scale.setScalar(k); scene.add(m.root); m.root.visible = false; c.seat = Ally.seat(m.root);
    const g = c.g = c.card = G(scene, x, PEAK, -1.5); lathe(g, [[0, 0], [1.4, 0], [1.25, .28], [0, .28]], mat('#fff3d6'));
    glow(g, 4.6, '#fff2b0', 0, 1.5, -1.4, .5); g.visible = false;
    c.m = W.board(g, 2.9, .86, 0, 3.1, .9,
      (q, w, h) => { W.panel(q, w, h, c.st === 'ok' ? '#e6ffef' : '#ffffff', c.st === 'near' ? '#ffb400' : RIM[c.st] || '#c9b6e8');
        lines(q, a.name, w / 2, h / 2 + 5, w - 60, 84, '#33285c'); if (c.cut) aid.cutDraw(q, w, h); });
    c.btn = W.button(g, 1.5, .72, TX.call); c.btn.g.position.z = 1.35; c.set = s => { if (c.st !== s) { c.st = s; c.m.draw(); } c.btn.set(s === 'near'); };
    targets.push({ solo: true, x, y: PEAK + 1.2, r: 1.8, ball: .8, on: () => c.on && wave && !wave.lock && !ui.talking,
      hit() { c.btn.press(); snd('press'); fx.hit(x, PEAK + 1.6, P.face); called(c); } });
    return c; });
  const pals = picks.map(c => c.pal), next = {};
  function askPal() { const n = boss.round, set = next[n] === undefined ? Math.random() * 2 | 0 : next[n]; next[n] = 1 - set; boss.phase = 'ask';
    boss.st = 'idle'; wave = { boss: true, type: n, text: TX.asks[n][set].text, lock: true };
    ui.ask({ n: `${TX.event} ${n + 1} จาก 3`, text: plain(wave.text) + `<br>${TX.askPal}`, how: GL.bossPick },
      () => { if (!wave) return; wave.lock = false; P.face = 1;
        picks.forEach(c => { Object.assign(c, { on: true, cut: false, st: '', pop: 0 }); c.card.visible = c.btn.g.visible = true; c.m.draw(); });
        team.up = true;
      if (wrongN >= 3) { const c = picks.find(c => c.id !== wave.type); aid.cut(c); c.on = false; } snd('page'); }); }
  function called(c) { const w = wave, a = TX.pals[w.type], ok = c.id === w.type, id = 3 + w.type, quote = { by: TX.event, text: plain(w.text) };
    w.lock = true; c.set(ok ? 'ok' : 'bad'); picks.forEach(q => { q.on = false; q.btn.g.visible = false; });
    if (ok) { if (L.score[id] === null) L.score[id] = 1; snd('right'); fx.gem(c.g.position.x, PEAK + 2.6, '#ffd23f');
      later(.8,
        () => ui.explain({ ok: true, head: XP.right, ...quote, why: `เรียกว่า <b>${a.name}</b> คือ${a.what}<br>${a.come}` },
          () => { clearWave(); wrongN = 0; fight(); }));
      return; }
    L.score[id] = 0; wrongN++; const heart = wrongN >= 2 && (P.arm || P.hp > 1), notes = [XP.king]; if (heart) notes.push(XP.heart);
    notes.push(...aid.notes(wrongN));
    later(.7,
      () => { snd('wrong');
        ui.explain({ ok: false, head: XP.wrong, ...quote, why: `<b>${c.a.name}</b> คือ${c.a.what}`, notes },
          () => { if (heart) loseHeart(); clearWave(); team.up = false;
            Object.assign(boss, { phase: 'dodge', st: 'attack', t: 1.4, next: null, plan: aid.plan(PLAN[boss.round]) }); snd('laugh'); }); }); }
  const pal = i => pals[i].root;

  // ── รอบ 2: เมฆข่าวลือบังราชา ──
  let red = 0; boss.size = 1;
  const veil = [0, 1, 2].map(i => { const m = Cast.make('cloud'); scene.add(m.root); m.root.scale.setScalar(1.2); m.root.visible = false;
    return { i, m, hp: 0, x: 0, y: 0, hurt: 0 }; }),
    KY = () => PEAK + 4.2;
  veil.forEach(v => targets.push({ get x() { return v.x; }, get y() { return v.y + .75; }, r: 0, ball: .85, band: 1.05,
    on: () => boss.phase === 'sky' && v.hp > 0, hit() { v.hp--; v.hurt = .3; boss.flash = .1; fx.hit(v.x - .5, v.y + .8, 1); snd('hit');
    if (v.hp <= 0) { fx.purify(v.x, v.y); snd('purify'); if (veil.every(q => q.hp <= 0)) { ui.toast(TX.open, 3); snd('unlock'); } } } }));
  const kingOpen = () => boss.phase === 'sky' && veil.every(q => q.hp <= 0), KHP = 6;
  targets.push({ get x() { return boss.x; }, get y() { return PEAK + boss.y + 1.6; }, r: 0, ball: 1.6, band: 1.9, on: kingOpen,
    hit() { boss.hp -= 1 / KHP; boss.flash = .15; fx.hit(boss.x - 1.2, PEAK + boss.y + 1.6, 1, true); snd('hit'); snd('king');
      if (boss.hp <= .01) combo(); } });
  // ราชาลอยอยู่ / ร่วงลงมาแล้ว / ฟาดปิดฉาก
  const KH1 = 6;
  targets.push({ get x() { return boss.x; }, y: PEAK + 1, r: 2.5, ball: 1.5, on: () => ['dodge', 'fists', 'stun', 'last'].includes(boss.phase) && !ui.talking,
    hit(n, big) {
    if (boss.phase === 'stun') { boss.hp -= n * .5 / KH1; boss.flash = .15; fx.hit(boss.x - .9, PEAK + 1.5, P.face, big); snd('hit'); snd('king');
      if (boss.hp <= .01) combo(); return; }
    if (boss.phase === 'last') { fx.slam(boss.x - 1, PEAK); fx.hit(boss.x - 1, PEAK + 1.5, P.face, true); snd('shatter'); boss.hp = 0; endRound(); return; }
    if (boss.x - P.x < 2 && L.guardT <= 0) { L.guardT = 3; snd('block'); ui.toast(say.guard); } } }); L.guardT = 0;

  // ── ลำแสงของรอบ 3 ──
  const ray = (cols, r) => {
    const g = G(scene),
      ms = cols.map(([k, c, o]) => {
        const m = Clay.put(g, new T.CylinderGeometry(r * k, r * k, 1, 20, 1, true),
          new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false }), 0, 0, 0);
        m.castShadow = m.receiveShadow = false; m.renderOrder = 3; return m; });
    g.visible = false; const up = new T.Vector3(0, 1, 0);
    return { g,
      set(x0, y0, x1, y1, w) { const d = new T.Vector3(x1 - x0, y1 - y0, 0), l = Math.max(.01, d.length()); g.position.set((x0 + x1) / 2, (y0 + y1) / 2, .3);
        g.quaternion.setFromUnitVectors(up, d.normalize()); g.scale.set(w, l, w); } }; };
  const mine = ray([[1.9, '#5fe4ff', .3], [1, '#5fe4ff', .85], [.5, '#ffffff', 1]], .26),
    his2 = ray([[1.9, '#ff9ede', .3], [1, '#ff9ede', .8], [.45, '#ffffff', 1]], .17),
    foe = ray([[1.9, '#ffd21c', .3], [1, '#ffb81c', .9], [.45, '#ffffff', 1]], .3),
    core = G(scene, 0, 0, .5); B(core, .45, mat('#ffffff', { glow: 1 }), 0, 0, 0).castShadow = false; glow(core, 4.6, '#ffffff', 0, 0, .1, .85);
      const rays = Array.from({ length: 8 }, (_, i) => star(core, .16, mat('#ffe07a', { glow: .5 }), 0, 0, .3)); core.visible = false;
  const beam = { k: 0, t: 0, push: 0, shout: 0 }, flower = Cast.make('flower'); flower.root.scale.setScalar(.8); flower.root.position.set(LX + .4, PEAK, -3);
  flower.root.rotation.y = .6; scene.add(flower.root); flower.root.visible = false; flower.seat = Ally.seat(flower.root);
  // วงทองบอกจังหวะสวน: หดเข้าหาดาวกลางลำแสง
  const hoop = G(scene, 0, 0, .6);
  Clay.tor(hoop, 1, .085, new T.MeshBasicMaterial({ color: '#ffd23f', fog: false, depthTest: false, transparent: true }), 0, 0, 0).castShadow = false;
  hoop.visible = false;
  hoop.children[0].renderOrder = 7; const hoopM = hoop.children[0].material;
  /* ── เมฆกองเชียร์ ── เพื่อนอยู่บนเมฆหลังลานเสมอ ลงมาเมื่อถูกเรียก ช่วยเสร็จแล้วกลับขึ้นไป ไม่มีใครหายวับ
     up = ยืนบนแท่นให้เลือก, on = เลขของตัวที่กำลังช่วย, bye = ตัวที่กำลังลา, k = เมฆลอยเข้ามาแค่ไหน, back = ถอยไกลตอนสู้กลางฟ้า */
  const team = { up: false, on: -1, bye: -1, byeT: 0, k: 0, wait: 0, cut: true }, deck = team.deck = G(scene), KS = [.6, .5, .56, .66],
    SEAT = [-2.5, -.85, .95, 2.65], ROUND = [[-10.6, 0, -2.5], [-6.6, 2.5, -3.2], [-12.6, 0, -2.3], [-8.8, 0, -2.8]];
  [[-3.4, .5], [-2.5, .78], [-1.3, .85], [0, .9], [1.3, .85], [2.5, .8], [3.5, .5]].forEach(([x, r], i) => W.cloud(deck, x, -.5 + i % 2 * .05, 0, r,
    '#ffffff', 1.1));
  // ตัวเบา: ตอนนั่งบนเมฆใช้โมเดลที่รวมชิ้นแล้ว (วาดราว 3 ครั้งต่อตัวแทน 45) พอกระโดดลงมาจึงเป็นตัวเต็ม
  const lite = root => { const g = new T.Group(); Herd.bake(root, .06).forEach(p => g.add(new T.Mesh(p.geo, p.mat))); g.visible = false; scene.add(g);
    return g; };
  team.cast = [...pals, flower]; team.cast.forEach(m => { m.root.visible = true; m.tick(0, 'pure'); m.lite = lite(m.root); m.root.visible = false; });
  { const g = lite(deck); deck.clear(); deck.add(g); g.visible = true; g.position.set(0, 0, 0); } team.all = team.cast.flatMap(m => [m.root, m.lite]);
  deck.visible = false; deck.traverse(m => m.castShadow = false);
  const leave = () => { if (team.on < 0) return; team.bye = team.on; team.byeT = 0; };
  function teamStep(dt, t, show) {
    const b = boss, T5 = team, here = show && !['wait', 'intro'].includes(b.phase), sky5 = b.phase === 'sky' || b.phase === 'combo' && cb.r === 1;
    if (!here) { team.all.forEach(o => o.visible = false); deck.visible = goo.visible = false;
      Object.assign(T5, { cut: true, k: 0, wait: 0 }); gooK = 0; return; }
    let big5 = null; const done = ['done', 'end'].includes(b.phase); T5.byeT += dt;
    // วาฬส่งลิ่นลิ่นถึงพื้นก่อน แล้วค่อยลา; รอบสุดท้ายอยู่ฉลองต่อ
    if (T5.bye === 1 && !P.ground) T5.byeT = 0; if (T5.bye >= 0 && T5.byeT > (done ? 2 : 1.1)) T5.on = T5.bye = -1;
    // เมฆมาเฉพาะตอนให้เลือกเพื่อน เลือกแล้วรอตัวที่เหลือขึ้นเมฆก่อน แล้วลอยออกนอกจอ ระหว่างสู้ลานต้องโล่ง (ผู้ใช้กำหนด)
    T5.wait = T5.up ? .85 : Math.max(0, T5.wait - dt); T5.k = cl(T5.k + (T5.wait > 0 ? dt / 1.1 : -dt / .9), 0, 1); const here2 = T5.k > 0,
      e = 1 - (1 - T5.k) ** 2, cx = MID - 1.6 - (1 - e) * 20, cy = PEAK + 3 + (1 - e) * 1.5 + S(t * .9) * .1, cz = -5.2; deck.position.set(cx, cy, cz);
    deck.visible = here2;
    team.cast.forEach((m, i) => { const seat = i < 3 ? picks[i].seat : flower.seat, on = T5.on === i, r = ROUND[i], rest = !seat.moving;
      let key = here2 ? 'deck' : 'away', q = here2 ? [cx + SEAT[i], cy - .06 + Math.abs(S(t * 2.4 + i * 1.7)) * .07, cz + .3, KS[i], .4] :
        [MID - 21.6 + SEAT[i], PEAK, -3, KS[i], .4];
      if (done) { key = 'round'; q = [BX + r[0], PEAK + r[1] + (r[1] ? S(t * 1.6) * .15 : Math.abs(S(t * 3 + i)) * .1), r[2], KS[i], i === 1 ? -.2 : .5]; }
      else if (i === 3) { if (b.phase === 'beam' && beam.shout || ['last', 'end'].includes(b.phase)) { key = 'shout'; q = [LX + 2.6, PEAK, -2.9, .8, .6]; } }
      else if (T5.up) { if (T5.k > .7) { key = 'pick'; q = [...picks[i].home, picks[i].k, .1]; } }
      else if (on && i === 1 && !sky5 && P.ground && b.phase !== 'dodge') { key = 'land'; q = [P.x + 1.9, PEAK, -1.1, .5, .3]; }
      else if (on && i === 1 && !sky5 && seat.key === 'land') { key = 'land'; q = [seat.now[0], PEAK, -1.1, .5, .3]; }
      else if (on && i === 1) { key = 'ride'; const a = L.act && L.act.rz || 0, W5 = b.phase === 'combo' && cb.t && cb.w5;
        q = [P.x - .1 + 1.62 * S(a), Math.max(PEAK, P.y - 1.62 * C(a)), sky5 ? P.y < PEAK + 1.6 ? -1.1 * ez((PEAK + 1.6 - P.y) / 1.5) : 0 : -1.1, .5, 1];
        if (W5) { q = [W5.X, W5.Y, 0, W5.s, 1]; big5 = W5; } }
      else if (on) { key = 'help'; q = [LX + (i ? 1.1 : -.2), PEAK + Math.abs(S(t * 3)) * .08, i ? -1.4 : -2.2, i ? .62 : .55, .7]; }
      // เมฆกับจุดรอนอกจอ สลับกันได้ทันทีเพราะทั้งคู่อยู่นอกจอ
      seat.put(key, q, dt, T5.cut || rest && (key === 'away' && seat.key === 'deck' || key === 'deck' && seat.key === 'away'));
      const sit = key === 'deck' && !seat.moving; m.lite.visible = sit; m.root.visible = !sit && !(key === 'away' && !seat.moving);
      if (i === 1 && big5) { m.root.position.set(big5.X, big5.Y, -.3); m.root.scale.setScalar(big5.s); m.root.rotation.z = big5.a; }
      else if (i === 1 && on && L.act && L.act.rz) m.root.rotation.z = L.act.rz;
      if (T5.bye === i) m.root.rotation.z = S(t * 13) * .14;
      if (sit) { m.lite.position.copy(m.root.position); m.lite.rotation.copy(m.root.rotation);
        m.lite.scale.copy(m.root.scale); } else if (m.root.visible) m.tick(t + i, 'pure'); });
    T5.cut = false;
    // พื้นเหนียวไหลออกจากมาดาม และหดกลับไปหามาดามก่อนลา
    gooK += ((T5.on === 0 && T5.bye !== 0 ? 1 : 0) - gooK) * Math.min(1, dt * 5); goo.visible = gooK > .1; goo.scale.set(gooK, 1, Math.min(1, gooK * 1.5));
    goo.position.x = MID - 7.2 * (1 - gooK); }
  const shoutM = W.board(scene, 4.4, 1.1, LX + 3, PEAK + 4.7, .4,
    (c, w, h) => { W.panel(c, w, h, '#ffffff', '#ff4f8a'); W.txt(c, TX.shout, w / 2, h / 2 + 5, 96, '#c4175a'); });
  shoutM.visible = false;
  const PX = LX + 3.6, noRay = () => { mine.g.visible = his2.g.visible = foe.g.visible = core.visible = hoop.visible = false; L.mash = null; };
  /* ดันแสง: กดค้างหรือกดซ้ำก็ดันได้เท่ากัน; ทุก GAP วินาทีราชาสวน วงทองหดเข้าหาดาวใน RD วินาที แตะดาวแล้วกดอีกครั้ง = พุ่งไปข้างหน้า
     กดค้างอย่างเดียวชนะในราว 15 วินาที สวนได้ทุกครั้งราว 7 วินาที; ไม่กดเลยแสงถอยจนเสียหัวใจ */
  const GAP = 2.2, RD = 1, mash = (tap, held) => { if (tap) { beam.tap = true; beam.go = Math.max(beam.go, .36); } if (held) beam.go = Math.max(beam.go, .1); };

  const clearShots = () => { boss.shots.forEach(s => scene.remove(s.g)); boss.shots = []; fists.forEach(f => { f.busy = false; }); };
  const calmDown = () => { L.act = null; giant.t = giant.m = 0; flash.forEach(q => { q.visible = false; }); clearShots(); noRay();
    Object.assign(team, { up: false, on: -1, bye: -1 }); sky.on = false; sky.lo = PEAK;
    veil.forEach(v => { v.hp = 0; v.m.root.visible = false; });
    shoutM.visible = false;
    fists.forEach(f => { f.hp = 4; f.gone = 0; f.g.visible = false; });
    Object.assign(boss, { jump: null, next: null, stun: 0, x: HOME[0], y: HOME[1], z: HOME[2], st: 'idle', turn: 0 }); };
  function startRound() { const { on, bye } = team; calmDown(); if (bye >= 0) Object.assign(team, { on, bye }); // ยังพูดลาไม่จบ ให้พูดต่อ
    clearWave(); Object.assign(boss, { phase: 'dodge', hp: 1, t: 1.2, plan: aid.plan(PLAN[boss.round]) });
    if (boss.round || aid.falls > 2) berry.set(LX + 3 + Math.random() * 4); }
  function fight() { const r = boss.round; clearShots(); P.inv = Math.max(P.inv, 1); ui.toast(TX.pals[r].come, 3.4); snd('fanfare');
    Object.assign(team, { up: false, on: r, bye: -1 }); fx.win(pal(r).position.x, PEAK + 1); Object.assign(boss, { t: 1.6, next: null, hp: 1, turn: 0 });
    if (r === 0) { boss.phase = 'fists'; fists.forEach(f => { f.hp = 4; f.gone = 0; }); }
    if (r === 1) { boss.phase = 'sky'; sky.on = true; sky.lo = PEAK; W.setMood(1);
      veil.forEach((v, i) => Object.assign(v, { hp: 2, x: BX - 4.4, y: PEAK + 1.6 + i * 1.75, hurt: 0 })); veil.forEach(v => v.m.root.visible = true);
      boss.t = 3; }
    if (r === 2) { boss.phase = 'beam';
      Object.assign(beam,
        { ready: false, k: .3, v: .3, w: 1, fw: 1, out: 0, nice: 0, t: 0, u: 0, open: false, next: GAP + .6, shout: 0, pop: 0, go: 0, tap: false, hit: 0,
          miss: 0 });
      L.mash = mash; } }
  /* ══ ฉากอลังการขั้น 5 (มากที่สุดในเกม) ══ เปิดตัวร่างยักษ์ / ท่าคู่หูปิดท้ายแต่ละรอบ / ชนะแล้วแสงทะลุเมฆ
     ท่าคู่หู: กด J ครั้งเดียว ไม่จับเวลา (กดค้างอยู่แล้วก็นับ ไม่กดเลย 6 วินาทีท่าออกเอง เด็กจึงไม่ติดอยู่ตรงนี้); L.act = ล็อกปุ่มให้ด่านขยับตัวเอง */
  const STARS = ['#ffd23f', '#ffffff', '#5fe4ff', '#ff8ad0', '#b79bf5'], cb = { r: 0, t: 0, w: 0, x: 0, y: 0, hit: false, bx: 0, by: 0 },
    giant = { t: 0, m: 0, seen: false },
    aura = glow(scene, 22, '#ff4fb0', MID + 2, PEAK + 4.5, -14, 0), flash = [-1, 1].map(i => W.bolt(scene, MID + 1.2 + i * 6, PEAK + 5, -9, .001)),
    ez = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k; aura.material.fog = false; epic.prep(aura, ...flash);
  function combo() { const b = boss; clearShots(); Object.assign(cb, { r: b.round, t: 0, w: 0, x: P.x, y: P.y, hit: false, bx: b.x, by: b.y });
    b.phase = 'combo'; b.st = 'hurt'; b.hp = .02;
    L.act = { st: 'idle' }; snd('unlock'); }
  const pressed = dt => { cb.w += dt; const a = L.act; return a && a.tap || a && a.held && cb.w > 1 || cb.w > 6; };
  const blast = (x, y, w, o) => { boss.lean = 1.3; boss.flash = .25; epic.rays(x, y, w, { z: .6, d: 1.1, ...o }); epic.slow(.45, .3); fx.hit(x, y, 1, true);
    fx.slam(x, PEAK); snd('shatter'); snd('king');
    fx.spray('star', 26, { x, y, z: .6, g: 5, drag: 1, size: .21, life: 1.2 }, [4, 9], STARS); };
  function comboStep(dt, t) { const b = boss, c = cb, A = L.act; if (!A) return; b.st = 'hurt';
    if (!c.t) { // รอกด
      if (c.r) { P.x = c.x; P.y = c.y + S(t * 2.4) * .12; b.x += (BX - 1.4 - b.x) * Math.min(1, dt * 3); b.y += (1.5 - b.y) * Math.min(1, dt * 2.5);
        c.bx = b.x; c.by = b.y; }
      if (Math.floor(t * 9) !== Math.floor((t - dt) * 9)) fx.charge(P.x, P.y + .8, 1);
      if (pressed(dt)) { c.t = .001; c.x = P.x; c.y = P.y; epic.title(TX.combo[c.r], 2.5, true);
        epic.look(MID + .4, c.r ? PEAK + 2.2 : PEAK + .5, c.r ? 1.04 : .86, 2.6);
        snd('fanfare'); }
      return; }
    const q = c.t += dt, was = q - dt, at = s => was < s && q >= s; if (at(c.r ? 3 : 2.7)) { L.act = null; endRound(); return; }
    if (c.r === 0) { const x0 = c.bx - 5.4, x1 = c.bx - 1.2; // มาดาม: กระโดดลงพื้นเหนียว ดีดตัวขึ้นไปหมุนฟาดหาง
      if (at(.36)) { snd('land'); fx.bounce(x0, PEAK); } if (at(.62)) { snd('jump'); fx.djump(x0, PEAK); }
      if (q < .36) { const k = q / .36; P.x = lerp(c.x, x0, ez(k)); P.y = PEAK + S(k * PI) * 1;
        Object.assign(A, { st: 'jump', face: x0 < c.x - .3 ? -1 : 1 }); }
      else if (q < .62) { P.x = x0; P.y = PEAK - .14 * S((q - .36) / .26 * PI); Object.assign(A, { st: 'charge', face: 1 }); }
      else if (q < 1.3) { const k = (q - .62) / .68; P.x = lerp(x0, x1, k); P.y = PEAK + 1.3 * k + S(k * PI) * 3.1; A.st = 'dodge'; }
      else hitAndLand(q - 1.3, x1, 1.3, c.bx - 3.8); if (at(1.3)) blast(x1 + .5, PEAK + 1.6, 9, { c: '#ffe08a' }); }
    /* วาฬ (ผู้ใช้เลือกแบบ ก รุ่น 7.6): พองตัวเป็น 2 เท่า > ถอยเงื้อ > พุ่งลงชนจนราชาแบนกระเด็น > หดกลับ; w5 = ท่าของวาฬ ลิ่นลิ่นยืนบนหัว */
    else { const SZ = 1.05, X0 = MID - 5, Y0 = PEAK + 1.6, X1 = c.bx - 1.2 - 1.55 * SZ, Y1 = PEAK + .15, w = cb.w5 = cb.w5 || {};
      if (was < .002) Object.assign(w, { x: P.x, y: P.y - 1.62 });
      b.y += (.1 - b.y) * Math.min(1, dt * 4); if (at(.1)) snd('charge'); if (at(.9)) snd('spread'); if (at(1.2)) epic.title('', 1.9, true);
      if (q < .75) { const k = ez(q / .75), z = 1 - (1 - Math.min(1, q / .75)) ** 3; w.s = lerp(.5, SZ, z) + S(cl(q / .75, 0, 1) * PI * 3) * .07 * (1 - k);
        w.X = lerp(w.x, X0, k); w.Y = lerp(w.y, Y0, k); w.a = .1 * S(k * PI);
        if (Math.floor(q * 24) !== Math.floor(was * 24)) fx.spray('star', 2, { x: w.X, y: w.Y + w.s * 1.4, z: .8, g: -1, drag: 2, size: .2, life: .7 },
          [3, 6], STARS); }
      else if (q < .98) { const k = ez((q - .75) / .23); w.s = SZ; w.X = X0 - .7 * k; w.Y = Y0 + .5 * k; w.a = .22 * k; }
      else if (q < 1.45) { const k = (q - .98) / .47, e = k * k; w.s = SZ; w.X = lerp(X0 - .7, X1, e); w.Y = lerp(Y0 + .5, Y1, e);
        w.a = lerp(.22, -.42, ez(k * 2.2)); const a = Math.atan2(Y1 - Y0, X1 - X0) - .05;
        epic.tail(w.X + 1.2 * SZ, w.Y + 1.1 * SZ, a, 12 * ez(k * 1.8), 4.2 * SZ, { z: -1.2 });
        fx.spray('star', 2, { x: w.X - SZ, y: w.Y + SZ * (1 + S(q * 60)), z: .6, g: 2, drag: 1, size: .22, life: .7 }, [.5, 2], STARS); }
      else { const k = cl((q - 1.45) / .35, 0, 1), m = ez((q - 1.95) / .7); w.s = lerp(SZ, .5, m); w.X = lerp(X1 - .9 * S(k * PI * .5), c.bx - 6.2, m);
        w.Y = Y1 + S(k * PI) * .7 * SZ * .6 + S(m * PI) * 1.2; w.a = lerp(-.42 * (1 - k), 0, m); }
      const h = 3.24 * w.s, sx = w.X + .1 - h * S(w.a), sy = w.Y + h * C(w.a);
      if (q < 1.75) { P.x = sx; P.y = sy; A.rz = w.a; A.st = q > .98 ? 'win' : 'idle'; w.px = sx; w.py = sy; }
      else { const k = cl((q - 1.75) / .7, 0, 1); P.x = lerp(w.px, c.bx - 4.6, ez(k)); P.y = lerp(w.py, PEAK, k * k) + S(k * PI) * 1.1; A.rz = 0;
        A.st = k < 1 ? 'dodge' : 'win'; }
      if (q > 1.45) { const v = q - 1.45; b.x = lerp(c.bx, BX + .4, ez(v / .45)); b.y = .1 + S(cl(v / .8, 0, 1) * PI) * 1.5; b.sq = Math.max(0, 1 - v / .5); }
      if (at(1.45)) { const x = X1 + 1.5 * SZ, y = PEAK + 1.7; blast(x, y, 9 + 3 * SZ, { c: '#c4f4ff' }); fx.splash(x, PEAK); fx.slam(x - 1.4, PEAK);
        fx.spray('drop', 34, { x, y: PEAK + .6, z: .9, g: 9, drag: .5, size: .26, life: 1.3 }, [5, 12], ['#ffffff', '#bff0ff', '#7fd8ff'], .5, 2.64); }
          if (at(2.5)) sky.on = false; } }
  // หลังชน: ลิ่นลิ่นเด้งกลับลงพื้นแล้วดีใจ ราชากระเด็นถอยไปขวา
  function hitAndLand(q, x1, h, x2) { const b = boss, k = cl((q - .12) / .62, 0, 1), A = L.act; P.x = lerp(x1, x2, ez(k));
    P.y = PEAK + h * (1 - k * k) + S(k * PI) * .9;
    A.rz = (A.rz || 0) * (1 - Math.min(1, k * 2)); A.st = q < .3 ? 'hit3' : k < 1 ? 'fall' : 'win'; A.k = Math.min(1, .35 + q * 2);
    b.x = lerp(cb.bx, BX - .8, ez(q / .5)); b.y = (cb.r ? .1 : cb.by) + S(cl(q / .6, 0, 1) * PI) * 1; }
  // เปิดตัว: ราชาลอยถอยไปหลังปราสาทแล้วพองเป็นร่างยักษ์ ฟ้าผ่าสองข้าง แล้วหดกลับมาสู้; กดปุ่มใดก็ข้ามได้
  function reveal() { giant.seen = true; giant.t = .001; L.act = { st: 'idle' }; epic.title('', 3, true); epic.look(MID, PEAK + 1.2, 1, 2.7); snd('curse'); }
  function giantStep(dt, t) { const g = giant; if (!g.t) return; const was = g.t; g.t += dt; if (L.act && L.act.any && g.t > .8 && g.t < 2.2) g.t = 2.2;
    if (was < .95 && g.t >= .95) { snd('zap'); snd('laugh'); epic.rays(MID + 1, PEAK + 4.6, 30, { c: '#ff9ad8', n: 11, d: 1.6, z: -13.6, glow: 0 }); }
    g.m = ez(g.t / .9) * (1 - ez((g.t - 2.2) / .8)); boss.st = g.t > .8 && g.t < 2.2 ? 'attack' : 'idle';
    const f = ez((g.t - .95) / .15) * (1 - ez((g.t - 1.7) / .5));
    flash.forEach((q, i) => { q.visible = f > .01; q.scale.setScalar(2.5 * f + .001); q.rotation.z = (i ? -1 : 1) * .12; });
    if (g.t >= 3.05) { g.t = g.m = 0; L.act = null; epic.title('', 0); boss.st = 'idle'; ui.talk(say.boss, startRound); } }
  function endRound() { const r = boss.round; clearShots(); noRay(); sky.on = false; leave(); boss.round++; boss.stun = 0; boss.hp = 1;
    snd('gem');
    if (boss.round < ROUNDS) { ui.toast(say.weak.replace('{n}', ROUNDS - boss.round)); Object.assign(boss, { phase: 'rest', st: 'hurt', t: 1.4 });
      veil.forEach(v => v.m.root.visible = false); save(); return; }
    boss.hp = 0; Object.assign(boss, { phase: 'end', st: 'pure', t: 3 }); W.setMood(0); shoutM.visible = false; fx.purify(boss.x, PEAK);
    epic.title('', 2.9, true); epic.look(MID + 1, PEAK + .5, .92, 2.8); epic.slow(.6, .3);
    epic.rays(MID + .8, PEAK + 7, 44, { c: '#fff3bd', n: 14, d: 3, z: -11 });
    fx.fall(MID, PEAK + 8, 20, 90, 1.9, STARS, ['star', 'petal', 'star']); snd('purify'); snd('fanfare'); P.cheer = 3; }
  /* ยิงท่าหนึ่งท่า; ทุกชิ้นมี g (ลบทีเดียวหมด) h (ตัวที่เห็น) และ x; stick = กำปั้นติดพื้น */
  function fire(kind, f) { const g = G(scene), s = { kind, g, t: 0, x: cl(P.x, LX + .6, RX - 3) };
    if (kind === 'slam') { s.f = f; s.ring = G(g, s.x, PEAK, 0); s.disc = ringOf(s.ring, 1.4); s.h = G(g, s.x, 0, .2); W.fist(s.h).rotation.z = PI / 2;
      s.y0 = aid.sky(s.x, PEAK, 1); s.d = 1.15 * aid.slow(); if (f) f.busy = true; snd('curse'); }
    if (kind === 'sweep') { s.h = G(g); W.fist(s.h); s.x = BX + .4; s.v = pace().v; s.d = .5; snd('charge'); }
    if (kind === 'bolt') { s.ring = G(g, s.x, PEAK, 0); s.disc = ringOf(s.ring, 1.15); s.h = G(g, s.x, 0, 0); W.cloud(s.h, 0, 0, 0, .62, '#6a58c8', 1.1);
      glow(s.h, 3, '#ffe27a', 0, -.2, -.6, .5); s.y0 = aid.sky(s.x, PEAK, .8); s.d = 1.1 * aid.slow(); s.z = W.bolt(g, s.x, PEAK, .1, 1); s.z.visible = false;
      snd('curse'); }
    if (kind === 'gold') { s.h = G(g); W.fist(s.h, true); s.x = BX - .4; s.p0 = f ? f.g.position.toArray() : [BX - 1, PEAK + 2, -1.4]; if (f) f.busy = true;
      fx.gem(s.p0[0], s.p0[1], '#ffd23f'); // กำปั้นม่วงข้างนั้นกลายเป็นทองแล้วพุ่งออกมา ไม่ใช่มือที่สาม
      s.v = 8.5 / aid.slow(); s.d = 1 * aid.slow(); s.f = f; snd('charge'); }
    if (kind === 'zap') { s.y = P.y + .8 + (f || 0);
      s.h = Clay.put(g, new T.BoxGeometry(RX - LX + 6, .16, .05),
        new T.MeshBasicMaterial({ color: '#ff3f6a', transparent: true, opacity: .8, depthWrite: false, fog: false }), MID, s.y, 0);
      s.h.castShadow = false; s.d = 1.05 * aid.slow(); snd('warn');
      s.z = Array.from({ length: 6 }, (_, i) => { const q = W.bolt(g, LX + i * 2.9, s.y, .2, .95, PI / 2 + .15); q.visible = false; return q; }); }
    boss.shots.push(s); return s; }
  const struck = f => { f.hp = Math.max(0, f.hp); boss.hp = .5 + (fists[0].hp + fists[1].hp) / 16;
    if (f.hp <= 0) { fx.win(boss.shots.length ? boss.shots[0].x : P.x, PEAK + 1); snd('shatter'); if (fists.every(q => q.hp <= 0)) fall(); } };
  // ราชาร่วง: กำปั้นที่ยังอยู่ในฉากแตกเป็นดาวให้เห็น ห้ามลบทิ้งทันที (ผู้ใช้ติว่าหายไปเฉย ๆ)
  const crack = s => { if (s.crack) return; s.crack = .001; s.stick = 0; const p = s.h.position;
    fx.spray('star', 14, { x: p.x, y: p.y, z: .5, g: 6, drag: 1, size: .2, life: .9 }, [3, 7], ['#ffd23f', '#ffffff', '#b79bf5']);
    fx.spray('dot', 8, { x: p.x, y: p.y, drag: 3, size: .3, life: .6, grow: .4 }, [1.5, 4], ['#b7a6ff', '#8a78ea']); };
  const fall = () => { const keep = boss.shots.filter(s => s.f); boss.shots.filter(s => !s.f).forEach(s => scene.remove(s.g));
    boss.shots.splice(0, boss.shots.length, ...keep); keep.forEach(crack);
    Object.assign(boss, { phase: 'stun', st: 'hurt', stun: 7 * (aid.falls > 1 ? 1.4 : 1), hp: Math.min(boss.hp, .5) });
    snd('stun'); ui.toast(TX.kingDown, 3); };
  const stuck = () => boss.shots.find(s => s.stick > 0);
  targets.push({ get x() { const s = stuck(); return s ? s.x : 0; }, y: PEAK + 1, r: 2.1, ball: 1.2, on: () => !!stuck() && !ui.talking,
    hit(n, big) { const s = stuck(); s.f.hp -= n; s.shake = .2; fx.hit(s.x - .5 * P.face, PEAK + 1, P.face, big); snd('hit'); struck(s.f);
      if (s.f.hp <= 0) crack(s); } });

  /* สวนกำปั้นทอง: หมุนลอยกลับไปกระแทกราชาก่อน แล้วพลังค่อยลด กำปั้นจึงกลับเป็นสีม่วงหรือแตกเป็นดาว */
  const BACKT = .5;
  function flyBack(s, dt) { const b = boss; s.back += dt;
    const k = Math.min(1, s.back / BACKT), e = k * (.6 + .4 * k), p = s.p0, to = [b.x - 1.1, PEAK + b.y + 1.7, b.z + 1.2],
      x = p[0] + (to[0] - p[0]) * e, y = p[1] + (to[1] - p[1]) * e + S(k * PI) * 1.5;
    const a = Math.atan2(y - s.h.position.y, x - s.h.position.x); s.h.position.set(x, y, p[2] + (to[2] - p[2]) * e); s.h.rotation.z = -k * PI * 3;
    s.h.scale.setScalar(1.15 - .3 * k); epic.tail(x, y, a, 4 * Math.min(1, k * 4), 1.5, { c: '#ffd23f', z: s.h.position.z - .4 });
    if (k < 1) return false;
    b.lean = 1; b.flash = .2; epic.rays(x, y, 6.5, { d: .8, z: to[2] + .2 }); epic.slow(.3, .35); fx.hit(x, y, 1, true); snd('shatter'); snd('king');
    fx.spray('star', 12, { x, y, z: .5, g: 5, drag: 1, size: .19, life: .9 }, [3, 7], ['#ffd23f', '#ffffff', '#ff8ad0']);
    s.f.hp -= 2; struck(s.f); if (s.f.hp <= 0) crack(s); goldHome(s); return false; }
  function goldHome(s) { s.home = .001; s.p0 = s.h.position.toArray(); s.back = 0; s.far = s.p0[0] < LX;
    s.gm = []; s.h.traverse(m => { if (!m.material || !m.material.color) return; const q = m.material = m.material.clone(), to = GOLD[q.color.getHexString()];
      s.gm.push({ q, from: q.color.clone(), to: to && new T.Color(to), glow: q.emissiveIntensity || 0, op: m.isSprite ? q.opacity : 0 }); }); }
  // กระแทกแล้วเด้งกลับ (หรือหลบพ้นแล้วลอยวนกลับทางด้านบน ไม่หลุดจอแล้วหาย)ไปข้างตัวราชา สีทองค่อย ๆ จางเป็นม่วงระหว่างลอย
  const GOLD = { ffc93a: '#8a78ea', f0a91c: '#6f5cd4' };
  function goHome(s, dt) { s.home += dt;
    const K = king.root.position, i = s.f.i, k = Math.min(1, s.home / (s.far ? 1.3 : .75)), e = s.far ? ez(k) : 1 - (1 - k) ** 2, p = s.p0,
      to = [K.x + i * 3.3 - 2, K.y + .7, K.z + 1.5];
    s.h.position.set(lerp(p[0], to[0], e), lerp(p[1], to[1], e) + S(k * PI) * (s.far ? 4 : 1.3), lerp(p[2], to[2], e));
    s.h.rotation.z = S(k * PI * 3) * .5 * (1 - k); s.h.scale.setScalar(lerp(.85, .7, e));
    const c = ez((k - .25) / .7); s.gm.forEach(o => { if (o.to) { o.q.color.copy(o.from).lerp(o.to, c); if (o.glow) o.q.emissiveIntensity = o.glow * (1 - c); }
      if (o.op) o.q.opacity = o.op * (1 - c); });
    if (k < 1) return false; s.f.busy = false; s.f.at = null; s.f.k = 1; return true; }

  function shotStep(dt, t, hurt) { const b = boss, rel = P.y - PEAK;
    for (let i = b.shots.length - 1; i >= 0; i--) { const s = b.shots[i]; if (!s) continue; let dead = false; s.t += dt;
      if (s.crack) { s.crack += dt; const k = Math.min(1, s.crack / .24); s.h.scale.setScalar(Math.max(.01, 1.15 * (1 + S(k * PI) * .25) * (1 - k * k)));
        if (s.ring) s.ring.visible = false; dead = k === 1; }
      else if (s.home) dead = goHome(s, dt);
      else if (s.back) dead = flyBack(s, dt);
      else if (s.kind === 'slam') { if (s.t < s.d * .5) s.x += (cl(P.x, LX + .6, RX - 3) - s.x) * Math.min(1, dt * 9);
        const left = s.d - s.t, up = Math.min(1, s.t / .35); s.ring.position.x = s.h.position.x = s.x; s.disc.scale.setScalar(cl(s.t / s.d, .05, 1));
        let y = s.y0 + .4; if (left < .16) y = .85 + (s.y0 - .45) * Math.max(0, left / .16); s.h.scale.setScalar(.2 + .95 * up);
        s.h.rotation.z = left < .35 && left > 0 ? S(t * 60) * .07 : 0;
        if (left <= 0) {
          if (!s.hit) { s.hit = true; s.ring.visible = false; fx.slam(s.x, PEAK); fx.land(s.x, PEAK, true); snd('thud');
            if (Math.abs(s.x - P.x) < 1.45 && rel < 1.7) hurt(s.x, 'slam');
            if (b.phase === 'fists' && s.f) { s.stick = 3.4 * (aid.falls > 1 ? 1.4 : 1); snd('stun');
              if (!L.toldStick) { L.toldStick = true; ui.toast(TX.stuck, 3.4); } } }
          s.shake = Math.max(0, (s.shake || 0) - dt);
          if (s.stick > 0) { s.stick -= dt; s.h.rotation.z = S(t * 24) * (.03 + s.shake * .5); s.end = s.t; } else {
            const k = Math.min(1, (s.t - (s.end || s.d) - (s.end ? 0 : .35)) / .4); if (k > 0) y += k * k * 7; if (k === 1) dead = true; } }
        s.h.position.y = PEAK + y; }
      else if (s.kind === 'sweep' || s.kind === 'gold') { const g = s.kind === 'gold', k = Math.min(1, s.t / .35), y = g ? 1.05 : .72;
        if (s.t > s.d) s.x -= s.v * dt; const d = s.x - P.x;
        s.h.position.set(s.x + (s.t < s.d ? S(t * 50) * .05 + .5 * Math.min(1, s.t / s.d) : 0), PEAK + y + (1 - k) * 1.4, .25);
        s.h.scale.setScalar(.3 + (g ? .85 : .72) * k);
        if (g && s.t < s.d) { const q = cl(s.t / (s.d * .6), 0, 1), e = q * q * (3 - 2 * q), p = s.h.position; s.h.scale.setScalar(.7 + .45 * e);
          p.set(s.p0[0] + (p.x - s.p0[0]) * e, s.p0[1] + (PEAK + y - s.p0[1]) * e + S(q * PI) * .6, s.p0[2] + (.25 - s.p0[2]) * e); }
        // สวนกำปั้นทอง: ฟาดตอนมันเข้ามาใกล้
        if (g && s.t > s.d && d < 3 && d > -.4 && P.atk > 0 && !s.back) { s.back = .001; s.p0 = s.h.position.toArray(); fx.hit(s.x - .6, PEAK + 1.2, 1, true);
          snd('perfect'); snd('swing'); P.inv = Math.max(P.inv, 1.6); epic.freeze(.1); epic.title(TX.countered, 1.5);
          epic.look(MID + .6, PEAK, .8, 1.2); }
        else if (Math.abs(d) < (g ? 1 : 1.05) && rel < (g ? 1.5 : 1.35) && s.t > s.d) hurt(s.x, s.kind);
          if (s.x < LX - 3) { if (g) goldHome(s); else dead = true; } }
      else if (s.kind === 'bolt') { if (s.t < s.d * .5) s.x += (cl(P.x, LX + .6, RX - 3) - s.x) * Math.min(1, dt * 9);
        s.ring.position.x = s.h.position.x = s.z.position.x = s.x; s.disc.scale.setScalar(cl(s.t / s.d, .05, 1)); const k = Math.min(1, s.t / .35);
        s.h.scale.setScalar(.2 + .8 * k + (s.d - s.t < .3 ? S(t * 60) * .06 : 0)); s.h.position.y = PEAK + s.y0; const f = s.t - s.d;
        if (f > 0) {
          if (!s.hit) { s.hit = true; s.ring.visible = false; snd('zap'); snd('thud'); fx.slam(s.x, PEAK); if (Math.abs(s.x - P.x) < 1.2) hurt(s.x, 'bolt'); }
          s.z.visible = f < .28; const h = s.y0 - .3; s.z.position.y = PEAK + h / 2; s.z.scale.set(1.5, h / 1.9, 1); if (f > .5) dead = true; } }
      else if (s.kind === 'zap') { const f = s.t - s.d; s.h.material.opacity = .35 + .45 * Math.abs(S(t * 9));
        if (f > 0) { if (!s.hit) { s.hit = true; snd('zap'); s.h.visible = false; s.z.forEach(q => q.visible = true); }
          if (f < .22 && Math.abs(P.y + .8 - s.y) < .95) hurt(P.x + 1, 'zap');
          s.z.forEach((q, j) => { q.scale.set(1.1, 1.6, 1).multiplyScalar(1 - f * 1.5); q.position.y = s.y + S(t * 60 + j) * .1; });
          if (f > .35) dead = true; } }
      if (dead) { scene.remove(s.g); if (s.f && s.f.busy) { s.f.busy = false; s.f.at = null; s.f.k = 0; } const j = b.shots.indexOf(s);
        if (j >= 0) b.shots.splice(j, 1); } } }

  function bossStep(dt, t, hurt) { const b = boss, rel = P.y - PEAK, r = b.round; b.flash = Math.max(0, b.flash - dt); giantStep(dt, t);
    if (b.phase === 'combo') { comboStep(dt, t); return; }
    L.guardT = Math.max(0, L.guardT - dt);
    shotStep(dt, t, hurt); if (b.phase === 'wait') return; const p = pace();
    const float = () => { b.x += (HOME[0] - b.x) * Math.min(1, dt * 3); b.y += (HOME[1] + S(t * 1.6) * .15 - b.y) * Math.min(1, dt * 3);
      b.z += (HOME[2] - b.z) * Math.min(1, dt * 3); };
    if (['intro', 'dodge', 'ask', 'fists', 'rest'].includes(b.phase)) float();
    if (b.phase === 'dodge') { b.t -= dt;
      if (b.next && b.t <= 0) { [].concat(b.next).forEach((k, i) => { const f = () => { if (b.phase === 'dodge') fire(k); }; i ? later(1.05, f) : f(); });
        b.t = p.gap + .3; b.next = null; b.st = 'attack'; }
      else if (b.t <= 0) {
        if (b.plan.length) { b.next = b.plan.shift(); b.st = 'warn'; snd('warn'); b.t = p.warn; } else { b.st = 'idle';
          if (!b.shots.length && !timers.length && P.ground) askPal(); } } }
    // รอบ 1: กำปั้นสลับกันทุบแล้วติดพื้น ครั้งที่ 2 เป็นกำปั้นทองเสมอ (เดิมครั้งที่ 3 รอบจบก่อนจึงไม่เคยเห็น)
    if (b.phase === 'fists') {
      if (!b.shots.length) { b.t -= dt; if (b.t < .6 && b.st !== 'warn') { b.st = 'warn'; snd('warn'); }
        if (b.t <= 0) { const live = fists.filter(f => f.hp > 0), f = live[b.turn % live.length]; b.turn++;
          fire(b.turn % 2 === 0 && f.hp > 0 ? 'gold' : 'slam', f); b.st = 'attack'; b.t = 1.1 * aid.slow(); } } }
    if (b.phase === 'stun') { b.stun -= dt; b.x += (BX - 3.4 - b.x) * Math.min(1, dt * 7); b.y += (-.35 - b.y) * Math.min(1, dt * 9);
      b.z += (-.2 - b.z) * Math.min(1, dt * 7); if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx.charge(b.x, PEAK + 3.4, 1);
      if (b.stun <= 0) { ui.toast(say.awake); const f = fists[b.turn % 2]; f.hp = 2; Object.assign(b, { phase: 'fists', st: 'idle', t: 1 }); } }
    // รอบ 2: ศึกกลางฟ้า
    if (b.phase === 'sky') { sky.lo = Math.min(SKY[0], sky.lo + dt * 3.4); b.t -= dt; const open = kingOpen(); b.x += (BX + .3 - b.x) * Math.min(1, dt * 2);
      b.y += (KY() - PEAK - 1.4 + S(t * .9) * 1.25 - b.y) * Math.min(1, dt * 2); b.z += (-.6 - b.z) * Math.min(1, dt * 2);
      veil.forEach(v => { v.hurt = Math.max(0, v.hurt - dt); v.x = BX - 4 + S(t * .8 + v.i * 2) * .5;
        v.y += (PEAK + 1.75 + v.i * 1.75 + S(t * 1.1 + v.i * 2.1) * .55 - v.y) * Math.min(1, dt * 3); });
      if (b.t <= .5 && b.st === 'idle') b.st = 'warn';
      if (b.t <= 0) { fire('zap'); if (open && aid.falls < 3) later(.5, () => { if (b.phase === 'sky') fire('zap', P.y > PEAK + 4.4 ? -.6 : .6); });
        b.st = 'attack'; b.t = (open ? 2.7 : 3) * aid.slow(); later(1.3, () => { if (b.phase === 'sky') b.st = 'idle'; }); } }
    if (b.phase === 'beam') beamStep(dt, t, hurt);
    if (b.phase === 'last') { b.x += (BX - 4 - b.x) * Math.min(1, dt * 6); b.y += (-.35 - b.y) * Math.min(1, dt * 8);
      b.z += (-.2 - b.z) * Math.min(1, dt * 6); if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx.charge(b.x, PEAK + 3.4, 1); }
    if (b.phase === 'rest' && (b.t -= dt) <= 0) startRound();
    if (b.phase === 'end') { b.x += (BX - 4 - b.x) * Math.min(1, dt * 3); b.y += (-.2 - b.y) * Math.min(1, dt * 3); b.z += (-.8 - b.z) * Math.min(1, dt * 3);
      if ((b.t -= dt) <= 0) finale(); } }

  function beamStep(dt, t, hurt) { const q = beam, b = boss; P.x += (PX - P.x) * Math.min(1, dt * 8); q.t += dt; b.x += (BX - .2 - b.x) * Math.min(1, dt * 4);
    b.y += (.35 - b.y) * Math.min(1, dt * 4); b.z += (-1.5 - b.z) * Math.min(1, dt * 4); q.pop = Math.max(0, q.pop - dt * 6);
    if (q.ready && !q.shout) { cb.w += dt; b.st = 'hurt'; if (q.tap) q.pop = 1; // ชนะแล้ว รอกดปล่อยท่าคู่หู
      if (q.tap || q.go > 0 && cb.w > 1 || cb.w > 6) { q.shout = .01; epic.title(TX.combo[2], 2.1, true); epic.look(MID + .6, PEAK + .4, .88, 1.9);
        snd('fanfare'); snd('perfect'); }
      q.tap = false; q.go -= dt; }
    else if (q.shout) { const was = q.shout, u = q.shout += dt, at = v => was < v && u >= v; L.mash = null; b.st = 'hurt'; if (u < 1.75) P.shoot = .2;
      P.face = 1;
      const sg = ez((u - .5) / .25) * (1 - ez((u - 1.7) / .2)); shoutM.visible = sg > .01; shoutM.scale.setScalar(sg + .001); q.go = 0;
      const X = b.x - .55, Y = PEAK + 1.9, X0 = P.x + .75, Y0 = PEAK + .95; q.h = ez((u - .3) / .36); q.tl = ez((u - 1.4) / .42);
      if (q.h > .01 && q.tl < .99) epic.flow(X0, Y0, X, Y, 2.5 * (1 + S(t * 9) * .05), q.h * 1.0, q.tl);
      if (at(.62)) { b.flash = .5; epic.rays(X, Y, 13, { rb: 1, n: 10, d: 1.5, z: -.6 }); epic.slow(.35, .4); snd('shatter'); snd('king');
        fx.spray('star', 26, { x: X, y: Y, z: .9, g: 2, drag: 1, size: .22, life: 1.2 }, [3, 9], STARS); }
      if (u > .62 && u < 1.8) { b.lean = Math.max(b.lean, .75 + S(t * 34) * .12); b.x += dt * 1.1 + (BX - .2 - b.x) * -Math.min(1, dt * 4);
        q.dust = (q.dust || 0) + dt;
        if (q.dust > .05) { q.dust = 0;
          fx.spray('star', 2, { x: X + .2, y: Y + S(t * 20) * .5, z: .9, g: 4, drag: .8, size: .18, life: .7 }, [3, 7], STARS, -1.2, 1.2); } }
      if (at(1.78)) { b.lean = 1.3; fx.hit(X, Y, 1, true); fx.slam(b.x, PEAK); snd('thud');
        fx.spray('star', 24, { x: X, y: Y, z: .9, g: 3, drag: 1, size: .22, life: 1.2 }, [3, 9], STARS); }
      if (u > 1.95) { noRay(); shoutM.visible = false; b.phase = 'last'; b.hp = .12; snd('stun'); return; } }
    else { const rd = RD * aid.slow(), end = rd + .45 * aid.slow(); q.go -= dt; if (q.tap) q.pop = 1;
      if (Math.floor(q.t * 5) !== Math.floor((q.t - dt) * 5) && q.go > 0) snd('shoot');
      if (!q.u) { q.next -= dt; if (q.next <= 0) { q.u = .001; snd('charge'); } } else { q.u += dt; q.open = q.u > rd - .2 && q.u < end;
        if (q.open && q.tap || q.u >= end) { const ok = q.u < end; q.k = Math.max(ok ? 0 : .02, q.k + (ok ? .12 : -.05)); q[ok ? 'hit' : 'miss']++;
          q.u = 0; q.open = false; q.next = GAP; q.out = 1; q.ok = ok; snd(ok ? 'perfect' : 'block');
          if (ok) { fx.gem(q.x, q.y, '#ffd23f'); q.pop = 2; q.nice = .5; } } }
      b.st = q.u ? 'attack' : 'warn'; q.k += (q.go > 0 ? q.u ? .02 : .085 : -.05) * dt; if (aid.falls > 3) q.k += .09 * dt; q.tap = false;
      if (q.u) { q.out = 0; hoop.scale.setScalar(1.05 + 2.1 * Math.max(0, 1 - q.u / rd)); hoopM.color.set(q.open ? '#ff4f8a' : '#ffd23f');
        hoopM.opacity = Math.min(1, q.u * 6); }
      b.hp = cl(1 - q.v * .88, .12, 1); if (q.k <= 0) { q.k = .3; hurt(P.x + 1, 'push'); P.kn = 0; }
      if (q.k >= 1) { q.k = 1; q.ready = true; q.u = 0; q.out = 0; cb.w = 0; snd('unlock'); clearShots(); } }
    /* ทุกอย่างที่เห็นต้องไหลตามค่าจริง ห้ามเปลี่ยนในเฟรมเดียว (ผู้ใช้ติว่ากดตรงจังหวะแล้วภาพกระตุก: ดาวเคยกระโดด 62 พิกเซล)
       v = ตำแหน่งแสง, w fw = ความหนาของแสงเราและของราชา, out = วงทองขยายออกแล้วจาง */
    q.v += (q.k - q.v) * (1 - Math.exp(-dt * 9)); q.w += (1 + q.pop * .22 - q.w) * (1 - Math.exp(-dt * 12)); q.nice = Math.max(0, q.nice - dt);
    q.fw += ((q.u ? 1.5 : 1) - q.fw) * (1 - Math.exp(-dt * 9)); if (!q.u && q.out > 0) { q.out = Math.max(0, q.out - dt / .3);
      hoop.scale.setScalar(1.05 + (q.ok ? 1.5 : -.25) * (1 - q.out * q.out)); hoopM.opacity = q.out; }
    hoop.visible = !!q.u || q.out > 0;
    const x0 = P.x + .9, y0 = PEAK + .95, x1 = b.x - 1.5 * b.size, y1 = PEAK + 2, x = x0 + (x1 - x0) * (.12 + .8 * cl(q.v, 0, 1)),
      y = y0 + (y1 - y0) * (x - x0) / (x1 - x0), w = q.w + S(t * 40) * .06, u = q.shout || 0, on = true, gone = 1 - ez((u - .3) / .25), fly = u ? q.h : 0,
        end = u ? ez((u - .62) / .16) : 0;
    [mine.g, his2.g, core].forEach(o => o.visible = on); foe.g.visible = u < .25; if (gone < .02) mine.g.visible = false; if (u > 1.6) his2.g.visible = false;
    core.visible = end < .99;
    mine.set(x0, y0, x, y, (w + ez(u / .3) * .7) * Math.max(.01, gone));
    const mx = u ? lerp(x, x0 + 2.1, ez((u - .3) / .3)) : x, my = u ? lerp(y, y0 + .45, ez((u - .3) / .3)) : y;
    his2.set(pal(2).position.x + .8, PEAK + 2.35, mx, my, w * (1 + ez(u / .3) * .5) * (1 - ez((u - 1.3) / .3) * .99));
    foe.set(x, y, x1, y1, (q.fw + S(t * 44) * .07) * (1 - ez(u / .22) * .97));
    q.x = x; q.y = y; hoop.position.set(x, y, .6);
    { const hx = lerp(x0, b.x - .55, fly), cx = Math.max(x, hx);
      core.position.set(cx, lerp(y, PEAK + 1.9, cl((cx - x) / Math.max(.01, b.x - .55 - x), 0, 1)), .9);
      core.scale.setScalar((q.w + S(t * 30) * .06 + ez(u / .3) * .55 + end * .8) * (1 - end * end) + .001); }
    rays.forEach((s, i) => { const a = i * .785 + t * 3, r = 1 + S(t * 9 + i) * .3; s.position.set(C(a) * r, S(a) * r, .3); }); }

  /* ══ ฉากจบทั้งเกม ══ fin: คำขอโทษ > ข่าวจริงลอยผ่านฟ้า > ตราผู้พิทักษ์เมฆ > งานฉลอง (เดินคุยกับเพื่อนได้) > หน้าจบ; กดข้ามได้ตลอด */
  const fin = { st: '', t: 0, r: null, guests: [], met: new Set() };
  const news = G(scene); puff(news, rrect(7.4, 2.7, .5), .16, .1, '#ffffff', 0, 0, -.12, 0, 0, 0, false);
  W.board(news, 7.2, 2.5, 0, 0, .1,
    (c, w, h) => { W.panel(c, w, h, '#edfff3', '#2fbf66'); lines(c, say.newsText, w / 2, h / 2 + 4, w - 120, 122, '#17633a'); });
  const carry = [-3.4, -1.2, 1.2, 3.4].map(x => { const m = Cast.make('cloud'); m.root.scale.setScalar(.95); m.root.position.set(x, 1.05, .1);
    news.add(m.root); return m; });
  news.visible = false;
  const badge = G(scene); tor(badge, .75, .11, mat('#ffd23f', { glow: .3, rough: .25 }), 0, 0, 0); W.cloud(badge, 0, -.04, 0, .34, '#ffffff');
  star(badge, .24, mat('#ffc91c', { glow: .4 }), 0, .06, .42); glow(badge, 4.4, '#fff2a8', 0, 0, -.4, .75); badge.visible = false;
  const bits = new T.InstancedMesh(new T.PlaneGeometry(.2, .12), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), 90);
  { const c = new T.Color(); for (let i = 0; i < 90; i++) bits.setColorAt(i, c.set(['#ff5f9e', '#ffd23f', '#5fc8ff', '#8fdc9a', '#b79bf5'][i % 5])); }
  bits.frustumCulled = false; bits.visible = false; scene.add(bits);
  const skipB = document.getElementById('skip');
  function finale() { boss.phase = 'done'; aid.win(); berry.g.visible = false; fists.forEach(f => f.g.visible = false); 
    Object.assign(team, { up: false, on: -1, bye: -1 }); L.q = quests.length; passed = true; L.erase();
    const first = L.score.filter(v => v === 1).length, medal = Save.medalOf(first), isNew = Save.pass(5, medal);
    fin.r = { medal, isNew, saved: friends.filter(m => m.st === 'pure').length, savedAll: friends.length, first, all: 6, final: true };
    Ally.runIn(puy.root, BX - 6.4, PEAK, -.9); P.x = Math.min(P.x, BX - 7.8); P.face = 1; fin.st = 'sorry'; skipB.hidden = false;
    const go = (st, f) => () => { if (fin.st === 'over') return; fin.st = st; fin.t = 0; if (f) f(); };
    fin.badge = go('badge', () => { snd('fanfare'); fx.win(P.x, PEAK + 1); P.cheer = 3.4; }); fin.party = go('party', party);
    ui.talk(say.bossEnd, go('newsay', () => ui.talk(say.news, go('news', () => { snd('fanfare'); P.cheer = 2; })))); }
  function party() { ui.fade(); snd('fanfare'); W.party.visible = true; W.setMood(2, true); P.x = P.safe = AT.party + 2.6; P.y = P.safeY = PEAK;
    P.vx = P.vy = 0;
    P.face = 1; L.snap = true; W.cps.forEach(c => c.on = true);
    const at0 = { flower: [186, 0, .8], custard: [191.2, 0, .78], storm: [196.6, 1.1, .8], whale: [202, 0, .7], dragon: [207, 0, .72] };
    fin.guests = TX.guests.map(([id, name, text], i) => {
      const m = id === 'storm' ? king : id === 'flower' ? flower : pals[['custard', 'whale', 'dragon'].indexOf(id)], [x, y, k] = at0[id]; m.root.visible = true;
      m.root.scale.setScalar(k); m.root.position.set(x, PEAK + y, -2.9); m.root.rotation.set(0, i < 2 ? .3 : i > 2 ? -.3 : 0, 0);
      return { id, name, text, m, x }; });
    [['mushroom', 183.6], ['bee', 188.7], ['jelly', 189.9], ['mask', 193.6], ['crab', 194.7], ['angler', 199.2], ['mole', 200.4], ['bat', 204.4],
      ['owl', 205.5], ['cloud', 209.4]].forEach(([id, x], i) => { const m = Cast.make(id); scene.add(m.root); m.root.position.set(x, PEAK, i % 2 ? -1.5 : -3.6);
      m.root.scale.setScalar(.95); m.root.rotation.y = .1; fin.guests.push({ m, x, small: true }); });
    puy.root.position.set(AT.party + 4.6, PEAK, -1); ui.toast(say.party, 4.5); bits.visible = true; }
  const finish = () => { if (fin.st === 'over' || !fin.r) return; fin.st = 'over'; L.over = true; skipB.hidden = true; news.visible = badge.visible = false;
    snd('unlock'); ui.hush(); ui.end(fin.r); };
  skipB.onclick = finish;
  function finStep(dt, t, busy) { if (!fin.st || fin.st === 'over' && !fin.guests.length) return; const f = fin; f.t += busy ? 0 : dt;
    news.visible = f.st === 'news';
    if (news.visible) { const k = f.t / 5.2, e = k < .25 ? 1 - (1 - k * 4) ** 2 : k > .8 ? 1 + ((k - .8) * 5) ** 2 : 1;
      news.position.set(MID + (e - 1) * 15, PEAK + 4.6 + S(t * 2) * .12, -.6); carry.forEach((m, i) => m.tick(t + i, 'pure'));
      if (f.t > 5.2) { news.visible = false; f.st = 'badgesay'; ui.talk(say.badge, f.badge); } }
    badge.visible = f.st === 'badge';
    if (badge.visible) { const k = Math.min(1, f.t * 1.6); badge.position.set(P.x, PEAK + 3.1 + (1 - k) * 2 + S(t * 3) * .06, .5);
      badge.scale.setScalar(k * 1.1 + .01); badge.rotation.y = (1 - k) * 6;
      if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) fx.star(P.x + S(t * 9) * 1.5, PEAK + 3); if (f.t > 3.2) { badge.visible = false; f.party(); } }
    if (bits.visible) {
      for (let i = 0; i < 90; i++) { const k = (t * (.11 + i % 5 * .012) + i * .137) % 1;
        hd.position.set(P.x + S(i * 12.9) * 11, PEAK + 9 - k * 9.4, -1 + S(i * 3.3) * 2.4); hd.rotation.set(t * 2 + i, i * 2, t * 1.6 + i);
        hd.scale.setScalar(1); hd.updateMatrix(); bits.setMatrixAt(i, hd.matrix); }
      bits.instanceMatrix.needsUpdate = true;
      f.guests.forEach((q, i) => { if (q.id !== 'storm') q.m.root.position.y = PEAK + Math.abs(S(t * 3 + i)) * (q.small ? .12 : .05);
        q.m.tick(t + i, 'pure'); }); } }
  const meet = () => at('party') ? fin.guests.find(q => q.name && near(q.x, 1.7)) : null;

  // ── ลำดับภารกิจ ──
  const open = id => now => { W.openGate(id, now); if (!now) snd('gate'); }, g0 = (x, y) => P.ground && P.x > x && P.y > y - .2;
  const quests = [
    { id: 'meet', gx: npcX.puy, done: () => L.talked === 'puy', apply: open('puy') },
    { id: 'up', gx: AT.up, done: () => g0(14.6, Y[1]) && P.x < 36 },
    { id: 'toPost', gx: C1 - 6, done: () => g0(C1 - 7.4, Y[2]) && P.x < 72 && !mons.some(m => m.up && ['warn', 'attack'].includes(m.st) && near(m.x, 5)) },
    { id: 'post', gx: () => post.x,
      tick() {
        if (!post.on && !post.go) { post.go = true;
          ui.talk(say.post,
            () => { Object.assign(post, { on: true, st: 'run', x: C1 + 1, tm: 2.8, hits: 0, t: 0 });
              for (let i = 0; i < 16; i++) addMail(C1 + 6.6, 2, -4 - i * .5, 2 + i % 4); snd('horn'); }); } },
      done: () => L.talked === 'post',
      apply: now => { open('post')(now); post.on = false; post.st = 'done'; } },
    { id: 'toPhoto', gx: C2 - 5, done: () => g0(C2 - 6.4, Y[3]) },
    { id: 'photo', gx: C2 + 1,
      tick() { if (!shots2.go) { shots2.go = true; ui.talk(say.photo, () => { shots2.line = [...pics]; shots2.on = true; shots2.t = .3; }); } },
      done: () => L.talked === 'photo',
      apply: now => { open('photo')(now); shots2.on = false;
        if (now) pics.forEach(q => { if (q.ok) { q.st = 'pin'; q.t = 1; q.a = 0; pin.push(q); } else q.st = 'gone'; }); } },
    { id: 'tower', gx: AT.tower, n: () => [nRumor(), 3], tick() { if (!L.toldTower && P.x > 105.4 && P.ground) { L.toldTower = true; ui.talk(say.tower); } },
      done: () => nRumor() === 3 && lies.every(q => q.told) && !timers.length && !ui.talking,
      apply: now => { W.lift(3, now); lies.forEach(q => { q.told = true; if (now) q.k = 0; }); } },
    { id: 'truth', gx: AT.owl, tick() { if (!L.asked && !ui.talking && g0(AT.owl - .8, PEAK)) { L.asked = true; ui.talk(say.owl, askTruth); } },
      done: () => L.talked === 'truth', apply: open('truth') },
    { id: 'boss', gx: AT.arena + 1.6,
      tick() {
        if (boss.phase === 'wait' && g0(AT.arena + 1.2, PEAK)) { boss.phase = 'intro';
          if (boss.round) startRound(); else if (giant.seen) ui.talk(say.boss, startRound); else reveal(); } },
      done: () => false }
  ];
  function complete() { const q = quests[L.q]; if (!q) return; if (q.apply) q.apply(false); fx.star(P.x, P.y + 1.8); snd('quest'); L.q++; save(); }
  const at = k => k === 'party' ? fin.st === 'party' : quests[L.q] && quests[L.q].id === k;

  // ── เริ่ม / โหลด / ล้มแล้วเริ่มที่จุดพัก ──
  const fell = { cp: -1, n: 0 };
  L.respawn = () => { L.snap = true; const [x, y] = passed ? [AT.party + 2, PEAK] : World5.cps[L.cp]; P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = 0;
    P.hp = 5;
    P.inv = P.fade = 1.5; if (passed) return; L.clear();
    if (fell.n >= 2 && fell.cp === L.cp && !P.arm) { P.arm = 1; ui.toast(Content.say.armor, 3.5); snd('unlock'); } ui.hp(5, P.arm); fx.spawn(P.x, P.y);
    snd('spawn');
    if (boss.phase !== 'done' && at('boss')) { calmDown(); clearWave(); timers.length = 0; berry.g.visible = false; aid.back();
      Object.assign(boss, { phase: 'wait', hp: 1 }); } };
  L.fell = harm => { if (P.kn > 0) { P.inv = 1.2; return; } P.inv = P.fade = 1.5; fx.hurt(P.x, P.y); snd('hurt'); ui.toast(say.fall); harm(); };
  L.miss = () => { };
  L.faint = () => { if (fell.cp !== L.cp) Object.assign(fell, { cp: L.cp, n: 0 }); fell.n++;
    if (at('boss') && !['wait', 'done'].includes(boss.phase)) aid.fall(); L.down = 1.3; snd('faint'); ui.toast(Content.say.down, 3); L.mash = null; };
  const zoneNow = () => zoneAt(P.x, P.y);
  L.star = i => { Save.star(5, i); hud(); const zs = Save.zones(5), here = zs.find(z => z.z === zoneNow()), left = zs.filter(z => z.left.length);
    if (!left.length) { P.cheer = 3; fx.win(P.x, P.y); snd('fanfare'); ui.toast(say.starAll, 4);
      if (L.hunt) later(2.2, () => { L.over = true; ui.end({ hunt: true, medal: Save.progress().medal[5] || 'bronze' }); }); }
    else if (L.hunt && here && !here.left.length) { snd('unlock'); ui.toast(say.starZone.replace('{ช่วง}', here.name).replace('{ต่อไป}', left[0].name), 4); } };
  const startHunt = z => { L.hunt = true; for (; L.q < quests.length; L.q++) if (quests[L.q].apply) quests[L.q].apply(true);
    friends.forEach(m => m.st = 'pure'); boss.phase = 'done'; boss.st = 'pure'; W.cps.forEach(c => c.on = true);
    const zs = Save.zones(5), q = zs.find(q => q.z === z && q.left.length) || zs.find(q => q.left.length) || zs[0],
      s = q.left.length ? path(...World5.stars[q.left[0]]) : 0;
    L.cp = World5.cps.reduce((n, c, i) => path(...c) <= s + 1 ? i : n, 0); L.respawn(); };
  L.start = s => { W.townSign.visible = true; W.markStars(Save.own(5)); if (s && s.hunt !== undefined) { startHunt(s.hunt); hud(); return; }
    if (s && !s.done) { L.cp = W.cps[s.cp] ? s.cp : 0;
      if (Array.isArray(s.score) && s.score.length === 6) L.score = s.score.map(v => v === 1 || v === 0 ? v : null);
      boss.round = Math.min(ROUNDS - 1, s.round || 0);
      if (s.pure && s.pure.length === friends.length) s.pure.forEach((v, i) => { if (v) friends[i].st = 'pure'; });
      lies.forEach(q => { if (q.m.st === 'pure') { q.told = true; q.b.draw(); } }); W.lift(nRumor(), true);
      for (; L.q < Math.min(s.q, quests.length - 1); L.q++) if (quests[L.q].apply) quests[L.q].apply(true);
      (s.used || []).forEach((v, i) => { if (W.cps[i]) W.cps[i].used = !!v; }); W.cps.forEach((c, i) => c.on = i <= L.cp); L.respawn(); }
    else ui.talk(say.intro); W.cps[0].on = true; hud(); };
  const hud = L.hud = () => { ui.hp(P.hp, P.arm); const n = Save.total(5); ui.stars(n.have, n.all); }; L.onPure = () => save();

  // ── กล้องและกำแพง ──
  const inPost = () => post.on || post.st === 'done' && at('post'), inPhoto = () => shots2.on || at('photo') && shots2.go;
  L.quiet = () => !!wave || inPost() || inPhoto() || boss.phase === 'sky' || boss.phase === 'beam';
  L.cam = () => at('party') || fin.guests.length ? null :
    boss.phase !== 'wait' && at('boss') || fin.st ?
      W.tall ?
        wave && !wave.lock ? [XS[1], 16, 1.3, PEAK] :
          boss.phase === 'sky' || boss.phase === 'combo' && cb.r && !cb.t ? [MID - .2, 17.6, 1.75, PEAK + 2.2] : [MID, 17.6, 1.75, PEAK] :
        [MID - .1, 17.6, 1.7, boss.phase === 'sky' || boss.phase === 'combo' && cb.r && !cb.t ? PEAK + 2.2 : PEAK] :
    at('truth') && P.x > AT.owl - 1.5 && (wave || spread) ? [C3, 15.5, 1.42, PEAK] :
      inPost() && near(C1, 10) ? [C1 + 1, 15.8, 1.55, Y[2]] : inPhoto() && near(C2, 11) ? [C2 + 1, 16.2, 1.6, Y[3]] : null;
  L.walls = ox => { for (const g of W.gates) if (!g.open && Math.abs(P.y - g.y) < 9 && ox < g.x && P.x > g.x - .5) { P.x = g.x - .5; P.vx = 0; }
    if (post.on) P.x = Math.max(C1 - 7.4, P.x); if (shots2.on) P.x = cl(P.x, C2 - 8, AT.board + 1.4);
    if (at('party')) P.x = cl(P.x, AT.party - 3, 214.6); else if (at('boss') && boss.phase !== 'wait' ||
      fin.st) P.x = cl(P.x, LX, boss.phase === 'sky' ? BX - 6.6 : boss.phase === 'stun' || boss.phase === 'last' ? boss.x - 1.1 : RX - 1.6); else if (!L.hunt ||
        P.x > 160) P.x = Math.min(P.x, 160.4); };

  // ลูกศรในหอ: ไปที่ลำลมก่อน แล้วค่อยไปเมฆก้อนที่ยังไม่เช็ก
  const towerX = () => { const i = rumors.findIndex(m => m.st !== 'pure'), pad = i < 0 ? null : World5.pads[i];
    if (!pad) return P.y > PEAK - 1 ? AT.owl : AT.tower; return P.y > pad[1] - .3 ? rumors[i].x : AT.tower; };
  L.aid = aid; L.setAid = n => { aid.falls = wrongN = n; aid.cd = 0; }; // โหมดทดสอบและชุดทดสอบ
  let stuckT = 0;
  L.step = (dt, t, busy, hurt) => { aid.step(dt, t, at('boss') && ['dodge', 'fists', 'sky'].includes(boss.phase));
    const q = quests[L.q]; if (!busy) for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].s -= dt) <= 0) timers.splice(i, 1)[0].f();
    if (L.down > 0 && (L.down -= dt) <= 0) L.respawn();
    if (!busy) { if (q) { if (q.tick) q.tick(); if (q.done()) complete(); } if (at('boss') || boss.phase === 'end') bossStep(dt, t, aid.wrap(hurt));
      spreadStep(dt, t);
      for (const h of W.heals) if (h.visible && P.hp < 5 && Math.hypot(h.position.x - P.x, h.position.y - P.y - .8) < 1) { h.visible = false;
        fx.gem(h.position.x, h.position.y, '#ff5f7a'); ui.flyHeart(project(h.position.x, h.position.y, 0), P.hp); heal(1); snd('heal'); }
      W.cps.forEach((c, i) => {
        if (near(c.x, 1.1) && Math.abs(P.y - c.y) < .5 && P.ground && L.down <= 0 && (!c.on || i && P.hp < 5 && !c.used)) {
          const full = i && P.hp < 5 && !c.used; if (i) { fx.spawn(c.x, c.y); snd('checkpoint'); ui.toast(full ? Content.say.cpHeal : Content.say.cp); }
        c.on = true; if (full) { c.used = true; heal(5); } if (i > L.cp) L.cp = i; save(); } }); }
    postStep(busy ? 0 : dt, t); photoStep(busy ? 0 : dt, t); rumorStep(busy ? 0 : dt, t); finStep(dt, t, busy);
    // การ์ดและเพื่อนที่ใกล้สุด
    const cards = !wave || wave.lock || busy ? [] : wave.boss ? picks : bubbles; let best = null;
    for (const b of cards) if (b.on && !b.cut) { const d = Math.abs(b.g.position.x - P.x); if (d < 1.8 && (!best || d < best[1])) best = [b, d]; }
    cards.forEach(b => b.on && b.set(best && best[0] === b ? 'near' : ''));
    [...bubbles, ...picks].forEach(b => { if (!b.g.visible) return; b.pop = Math.min(1, b.pop + dt * 4); b.g.scale.setScalar(.2 + .8 * b.pop);
      b.btn.tick(dt); });
    // ตัวละคร
    puy.root.visible = fin.st && !L.hunt ? true : P.x < 26 && P.y < 9;
    if (puy.root.visible) { puy.tick(t, dt, !!fin.st); puy.root.rotation.y = cl((P.x - puy.root.position.x) * .25, -.7, .7);
      puy.face.mood(fin.st || L.q > 0 ? 'cute' : 'hurt'); }
    owl.root.visible = P.x > 108 && P.x < 146 && P.y > 18;
    if (owl.root.visible) { owl.tick(t, 'pure'); owl.root.rotation.y = cl((P.x - npcX.owl) * .25, -.7, .7); }
    let pr = null;
    if (!busy && !wave && L.down <= 0) { const E2 = (x, y, z, text, act, f) => { const v = project(x, y, z); pr = { x: v[0], y: v[1], text, act, f }; };
      if (!L.hunt && L.q < 3 && P.y < 2 &&
        near(npcX.puy, 1.9)) E2(npcX.puy, 2.2, -.95, '[E] คุย', '', () => ui.talk(L.q ? say.puyWait : say.puy, () => L.talked = 'puy'));
      const g = meet();
      if (g) E2(g.x, PEAK + 3.7, -2, '[E] คุย', '',
        () => { fin.met.add(g.id); ui.talk([[g.name, g.text]]); snd('gem'); }); else if (at('party') &&
          near(AT.door, 1.8)) E2(AT.door, PEAK + 3.9, 0, TX.finale.door, 'จบ', finish); }
    // บอส: ตัว กำปั้นที่ลอยข้างตัว และเพื่อนที่มาช่วย
    const bv = !L.hunt && !fin.guests.length && P.x > 131 && P.y > PEAK - 3, b = boss; if (!fin.guests.length) king.root.visible = bv;
    if (!fin.guests.length) teamStep(dt, t, bv); else { deck.visible = goo.visible = false; pals.concat(flower).forEach(m => m.lite.visible = false); }
    if (bv) { b.lean = Math.max(0, (b.lean || 0) - dt * 1.6); // รอบสุดท้ายราชาตัวโตขึ้นและฟ้าแดงขึ้น แต่ยืนชิดขวา กลางจอต้องโล่ง
      const big = b.round === 2 && ['dodge', 'ask', 'beam'].includes(b.phase) ? 1 : 0; b.size += (1 + .36 * big - b.size) * Math.min(1, dt * 2.4);
      red += (big - red) * Math.min(1, dt * 1.6);
      const m = giant.m, ln = S(Math.min(1, b.lean) * PI * .5), k = lerp(b.size, 2.75, m); aura.material.opacity = Math.max(m * .5, red * .34);
      aura.visible = aura.material.opacity > .01;
      king.root.position.set(lerp(b.x, MID + 1, m) + (b.flash > 0 ? S(t * 60) * .15 : 0) + ln * .5, PEAK + lerp(b.y, -.5, m) + S(m * PI) * 1.2,
        lerp(b.z, -13, m));
      king.root.scale.set(k * (1 + .28 * (b.sq || 0)), k * (1 - .34 * (b.sq || 0)), k); king.root.rotation.y = b.st === 'pure' ? -.2 : lerp(-.45, -.1, m);
      king.root.rotation.z = -.3 * ln;
      king.tick(t, ln > .35 && b.st !== 'pure' ? 'hurt' : b.st); const K = king.root.position;
      const show = ['wait', 'intro', 'dodge', 'ask', 'fists', 'rest'].includes(b.phase) && b.round < 1 || b.phase === 'dodge';
      fists.forEach((f, i) => { f.g.visible = show && !f.busy && f.hp > 0; if (!f.g.visible) { if (!f.busy) f.k = 0; return; }
        // กลับมาอยู่ข้างตัวแบบนุ่ม ๆ: ลอยมาจากจุดที่กระแทก หรือค่อย ๆ โตขึ้นมา
        f.k = Math.min(1, (f.k === undefined ? 1 : f.k) + dt * 2.6);
        const e = ez(f.k), at = f.at, to = [K.x + (i * 3.3 - 2) * k, K.y + (.7 + S(t * 2 + i * 2) * .15) * k, K.z + 1.5 * k];
        if (at) f.g.position.set(lerp(at[0], to[0], e), lerp(at[1], to[1], e) + S(e * PI) * .8, lerp(at[2], to[2], e)); else f.g.position.set(...to);
        f.g.scale.setScalar(.7 * k * (at ? 1 : e) + .001);
        f.g.rotation.z = S(t * 2 + i) * .1; });
      veil.forEach(v => { v.m.root.visible = b.phase === 'sky' && v.hp > 0; if (!v.m.root.visible) return;
        v.m.root.position.set(v.x + (v.hurt > 0 ? S(t * 60) * .1 : 0), v.y - .1, .1); v.m.root.rotation.y = -.6;
        v.m.tick(t + v.i, v.hurt > 0 ? 'hurt' : 'idle'); }); }
    { const m = P.x > 139.6 && P.y > PEAK - 4 && !['end', 'done'].includes(b.phase) ? 1 : 0; if (!L.hunt && !fin.st && W.mood !== m) W.setMood(m); }
    // ป้ายลอย
    const gs = b.shots.find(s => s.kind === 'gold' && !s.back && !s.home && !s.crack && s.t > s.d * .4), st = stuck(),
      byeAt = team.bye === 1 && team.byeT <= 0 ? -1 : team.bye,
      cue = busy ? null :
        gs ? [Math.min(gs.x, P.x + 1.4), PEAK + (W.tall ? 4 : 3), TX.punch] :
          b.phase === 'combo' && !cb.t || b.phase === 'beam' && beam.ready && !beam.shout ?
            [P.x + (b.phase === 'combo' && cb.r ? 3.4 : .4), P.y + (b.phase === 'combo' && cb.r ? 1.4 : W.tall ? 3.8 : 3), TX.comboGo, 0, true] :
          b.phase === 'beam' && !beam.shout ? beam.u || beam.nice ? [beam.x, beam.y + (W.tall ? 2.2 : 1.7),
            beam.nice ? TX.nice : beam.open ? TX.now : TX.ring, 0, beam.open || beam.nice > 0] :
            beam.go > 0 && beam.t > 2 ? null : [P.x + .4, PEAK + (W.tall ? 3.8 : 3), TX.mash] :
            byeAt >= 0 ? [pal(byeAt).position.x, PEAK + (W.tall ? 2.9 : 2.3), TX.bye[byeAt], pal(byeAt).position.z] : null;
    if (pr) { ui.prompt(pr);
      if (L.use) pr.f(); } else if (cue) { const v = project(cue[0], cue[1], cue[3] || 0);
        { const e = document.getElementById('prompt').offsetWidth / 2 + 8; v[0] = cl(v[0], e, innerWidth - e); }
        ui.prompt({ x: v[0], y: cue[3] ? Math.max(v[1], innerHeight * (W.tall ? .2 : .29)) : v[1], text: cue[2], cue: true,
          hot: cue[4] }); } else aid.prompt(busy);
    L.use = false;
    const inFight = at('boss') && !['wait', 'intro', 'ask'].includes(b.phase);
    ui.boss(inFight ? { left: Math.max(0, ROUNDS - b.round - 1 + b.hp), stun: b.phase === 'stun' ? b.stun / 7 : 0, shield: b.phase === 'dodge' } : null);
    // เป้าหมาย คำใบ้ แถบความคืบหน้า
    let g = null, hint = '', gx = 0; L.guide = null;
    if (q) { g = GL[q.id]; gx = typeof q.gx === 'function' ? q.gx() : q.gx; hint = g && g[1]; stuckT = q.id === 'up' ? stuckT + dt : 0;
      if (q.id === 'toPost' && P.x > 29 && P.x < 37 || q.id === 'toPhoto' && P.x > 66 && P.x < 74) { hint = TX.tips.wind;
        L.guide = [P.x < 40 ? AT.gap1 : AT.gap2, P.x < 40 ? 8 : 11.4]; }
      if (q.id === 'post') { g = post.on ? GL.post : ['']; if (!post.on) hint = ''; else if (post.t > 14 || post.oops) L.guide = [post.x - 1, Y[2] + 2.4]; }
      if (q.id === 'photo') { g = shots2.on ? [`${GL.photo[0]} ${shots2.got}/4`, GL.photo[1]] : ['']; hint = shots2.on ? g[1] : '';
        const bad = pics.find(q => q.st === 'fly' && !q.ok); if (shots2.on && shots2.miss + shots2.slip > 1 && bad) L.guide = [bad.x, Y[3] + 3.4]; }
      if (q.id === 'tower') { gx = towerX();
        if (P.x > 104.4) { const i = rumors.findIndex(m => m.st !== 'pure'), pad = World5.pads[Math.max(0, i)]; g = [`${g[0]} ${nRumor()}/3`, g[1]];
          if (P.y < pad[1] - .3) { hint = TX.tips.wind; L.guide = [AT.tower, P.y + 2.6]; } } }
      if (q.id === 'truth') {
        if (wave) { g = [''];
          hint = GL.pick; } else if (spread) { g = GL.spread; hint = g[1]; } else if (P.y < PEAK - .5) { gx = AT.tower; hint = TX.tips.wind; } }
      if (q.id === 'boss') { const ph = b.phase;
        g = ph === 'dodge' ? GL.dodge :
          ph === 'fists' ? GL.fight :
            ph === 'stun' ? GL.stun :
              ph === 'combo' || ph === 'beam' && beam.ready ? [TX.comboGoal, ''] :
                ph === 'beam' ? GL.beam : ph === 'last' ? [TX.last, TX.lastHint] : ph === 'wait' ? GL.enter : [''];
        hint = ph === 'dodge' ? aid.tip(b) || TX.bossTips[b.round] :
          ph === 'ask' ? wave && !wave.lock ? GL.bossPick : '' :
            ph === 'sky' ? kingOpen() ? TX.fly : `${TX.cloudFirst} ${TX.fly}` :
              ph === 'fists' ? aid.tip(b) || g[1] : ph === 'beam' && beam.u ? g[2] : g[1] || '';
        if (st) hint = TX.stuck; }
      const m = !wave && q.id !== 'boss' &&
        mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && near(m.x, 6.5) &&
          Math.abs(m.y0 - P.y) < 4).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
      if (m && ui.tip(m.id, m.i)) hint = TX.tips[m.id]; }
    if (at('party')) { g = TX.finale.goal; hint = g[1]; gx = AT.door; g = [`${g[0]} ${fin.met.size}/5`]; }
    const asking = !!wave && !wave.lock && !ui.talking, sel = asking && wave.boss && picks.find(c => c.on && c.st === 'near'),
      what = i => `${TX.pals[i].name} = ${TX.pals[i].what}`;
    if (sel) hint = what(sel.id);
    if (asking && wrongN >= 4) {
      if (wave.boss) { hint = aid.point(what(wave.type)); L.guide = [XS[wave.type] + 1.4, PEAK + 2.3]; } else { const k = bubbles.find(b => b.bad);
        hint = aid.point(TX.truth.right); L.guide = [k.g.position.x + 1.4, PEAK + 2.2]; } }
    ui.banner(asking ?
      wave.boss ? { n: TX.event, wide: true, say: true, tip: true, text: marked(wave.text, wrongN >= 2) + `<div class="q">${TX.askPal}</div>` } :
        { n: TX.truth.n, text: TX.truth.ask } :
      post.on && !ui.talking && at('post') ? { n: TX.post.n, text: `${TX.post.ask} <b>${TX.post.count.replace('{n}', post.n)}</b>` } :
        shots2.on && !ui.talking && at('photo') ? { n: PH.n, text: marked(PH.ask, shots2.miss + shots2.slip > 1) } : null);
    if (g &&
      g[0]) ui.goal(g[0],
        !(q && q.id === 'boss' && b.phase !== 'wait') && !spread && !post.on && !shots2.on && Math.abs(gx - P.x) > 1.6 ? Math.sign(gx - P.x) :
          0); else ui.goal('');
    if (L.hunt && !L.over) { const zs = Save.zones(5), z0 = zoneNow(), h = zs.find(q => q.z === z0 && q.left.length) || zs.find(q => q.left.length);
      if (h) {
        const me = path(P.x, P.y), to = h.left.map(i => World5.stars[i]).sort((a, c) => Math.abs(path(...a) - me) - Math.abs(path(...c) - me))[0],
          x = to[1] > P.y + 3.4 && to[0] > 104 ? AT.tower : to[0];
      ui.goal(`${h.name} ★ ${h.have}/${h.all}`, Math.abs(x - P.x) > 1.5 ? Math.sign(x - P.x) : 0); hint = Content.starHint; } }
    ui.hint(hint); ui.zone(zoneNow()); };
  L.music = () => L.over ? 'win' :
    fin.st ? 'sky' : at('boss') && !['wait', 'done'].includes(boss.phase) ? 'boss' : wave || post.on || shots2.on ? 'news' : 'sky';
  // จุดคำตอบสำหรับโหมดทดสอบ
  L.answer = () => {
    if (wave && !wave.lock) { const c = wave.boss ? picks.find(c => c.id === wave.type) : bubbles.find(b => b.bad); return [c.g.position.x, PEAK + 4.3, -.7]; }
    if (post.on) return [post.x, Y[2] + 2.4, 0]; const p = shots2.on && pics.find(q => q.st === 'fly' && !q.ok); return p ? [p.x, Y[3] + 3.4, 0] : null; };
  Object.defineProperties(L, { wrongN: { get: () => wrongN }, spread: { get: () => spread }, wave: { get: () => wave }, bubbles: { get: () => bubbles } });
  return Object.assign(L,
    { crowd, boss, quests, fire, picks, post, photo: shots2, pics, lies, rumors, beam, team, veil, fists, fin, finish, finale, stuck, kingOpen, askTruth, fight,
      startRound, clearWave, calmDown, BX, LX, RX, XS, PLAN, lane: XS });
}
