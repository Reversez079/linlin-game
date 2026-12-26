/* ด่าน 1: ภารกิจ จุดพัก ใบประกาศ บทลงโทษ บอส และการบันทึก
   ภารกิจเรียงเป็นลำดับใน quests; apply(now) คือผลที่ค้างอยู่ในฉากหลังทำเสร็จ ใช้ซ้ำตอนโหลดเกม (now = true) */
function makeLevel1({ scene, W, P, fx, mons, ui, topAt, keys, project, epic }) {
  const { T, G, B, tor, lathe, mat } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI, say = Content.say, KEY = 'linlin-level1', snd = Sound.play,
    { zones, gateX, npcX, VILLAGE } = World1;
  const near = (x, r) => Math.abs(P.x - x) < r, friends = mons.filter(m => !m.extra), crowd = mons.filter(m => m.extra), folk = friends.slice(VILLAGE),
    timers = [], later = (s, f) => timers.push({ s, f }),
    shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const targets = [], L = { targets, cp: 0, q: 0, score: Array(6).fill(null), down: 0, over: false },
    aid = makeAid({ scene, P, fx, ui, project }, Content.aidTips); // score: 1 = ถูกในครั้งแรก, 0 = เคยผิด

  // ── บันทึกเกม: ถ้าเครื่องไม่ให้บันทึกหรือไฟล์เสีย เกมยังเล่นได้ตามปกติ ──
  /* เกมที่บันทึกก่อนเพิ่มช่วง platform (v1): เลื่อนลำดับภารกิจ จุดพัก และศัตรูให้ตรงกับผังใหม่ */
  const renew2 = s => { const c = [0, 1, 2, 3, 6, 7], r = { ...s, v: 2, stars: [], q: s.q > 5 ? s.q + 1 : s.q, cp: c[s.cp] || 0, used: [] };
    (s.used || []).forEach((v, i) => r.used[c[i]] = v);
    if (s.pure && s.pure.length === 13) r.pure = [...s.pure.slice(0, 9), 0, s.pure[9], s.pure[10], s.pure[12]]; return r; };
  /* v2: ผังยาวก่อนย่อด่าน (ศัตรู 13 ตัว มีลานพักแยก) */
  const renew = s => { const c = [0, 1, 2, 3, 3, 4, 5, 6], r = { ...s, v: 3, stars: [], q: s.q > 12 ? 12 : s.q, cp: c[s.cp] || 0, used: [] };
    (s.used || []).forEach((v, i) => r.used[c[i]] = r.used[c[i]] || v); r.pure = s.pure && s.pure.length === 13 ? [1, 4, 5, 6, 9, 12].map(i => s.pure[i]) : [];
    return r; };
  /* v3: เห็ดโล่ 2 ตัว บอส 3 รอบ */
  const renew3 = s => { const c = s.score || [];
    return { ...s, v: 4, stars: [], round: Math.min(1, s.round || 0), bt: null, score: [0, 1, 2, 3].map(i => c[i] === undefined ? null : c[i]).concat(null),
      pure: s.pure && s.pure.length === 6 ? [0, 1, 2, 3, 5].map(i => s.pure[i]) : [] }; };
  /* v4: ศัตรู 5 ตัว บอส 2 รอบ */
  const renew4 = s => { const c = s.score || [], p = s.pure || []; const { bt, ...r } = s;
    return { ...r, v: 5, score: Array.from({ length: 6 }, (_, i) => c[i] === undefined ? null : c[i]),
      pure: p.length === 5 ? [p[0], 0, 0, p[1], p[2], p[3], 0, 0, p[4]] : [] }; };
  const read = () => {
    try { const s = JSON.parse(Boot.get(KEY));
      return s && s.v > 0 && s.v < 6 ? [renew2, renew, renew3, renew4].slice(s.v - 1).reduce((a, f) => f(a), s) : null; } catch (e) { return null; } };
  const write = s => Boot.set(KEY, JSON.stringify(s));
  const save = () => L.hunt || L.train ? 0 :
    write({ v: 5, cp: L.cp, q: L.q, round: boss.round, score: L.score, news: gateN, gems: gems.map(g => g.got), used: W.cps.map(c => c.used ? 1 : 0),
      pure: friends.map(m => m.st === 'pure' ? 1 : 0), done: false });
  L.saved = read; L.erase = () => Save.erase(1);

  // ── ชาวบ้าน ──
  const villager = (x, s, z = -.9) => { const m = Cast.make('mushroom'); m.root.position.set(x, 0, z); m.root.scale.setScalar(s); scene.add(m.root);
    return { x, m }; };
  const elder = s => { const { body } = s.m, w = mat('#ffffff', { rough: .9 });
    [[0, .3, .4, .17], [-.15, .36, .37, .13], [.15, .36, .37, .13], [0, .16, .37, .12]].forEach(q => B(body, q[3], w, q[0], q[1], q[2], 1, 1, .7));
    const c = G(body, .56, 0, .25); Clay.cap(c, .045, .8, '#b0764a', 0, .42, 0); tor(c, .12, .045, '#b0764a', -.12, .86, 0, 0, 0, 0, PI); return s; };
  const npcs = [Object.assign(elder(villager(npcX.elder, 1.15)), { key: 'talk', lines: say.elderA }),
    Object.assign(elder(villager(npcX.vote, 1.15)), { key: 'vote', lines: say.voteA }),
    Object.assign(villager(npcX.kid, .8), { key: 'kid', lines: say.village }),
    Object.assign(elder(villager(npcX.guide, 1.15)), { key: 'rest', lines: say.review })];

  // ── ใบประกาศบนเสา มีปุ่มแดง "เอาออก" ใต้ใบ ──
  const XP = Content.explain, CAPS = ['#ff7f8f', '#ffa23c', '#7fc6ff', '#b98bff', '#5fcf8a', '#ff9ad0'],
    EDGE = { '': '#cdbcf0', near: '#ffb400', ok: '#2fbf66', stamp: '#ff3b4e' }, plain = s => s.replace(/\*/g, '').replace(/\|/g, ' ');
  const mushroom = (c, x, y, r, col) => { c.fillStyle = '#e9f6ff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#fff1d8'; c.beginPath();
    c.roundRect(x - r * .42, y - r * .1, r * .84, r * .78, r * .3); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y + r * .02, r * .74, Math.PI, 0);
    c.closePath(); c.fill(); c.fillStyle = '#ffffff';
    for (const [a, b, q] of [[-.36, -.24, .13], [.1, -.44, .15], [.42, -.16, .11]]) { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, 7); c.fill(); }
    c.fillStyle = '#4a2c5e'; for (const a of [-.17, .17]) { c.beginPath(); c.arc(x + a * r, y + r * .24, r * .07, 0, 7); c.fill(); } };
  const bubbles = [0, 1, 2].map(i => {
    const g = G(scene), b = { i, g, on: false, st: '', pop: 0, hot: 0, fade: 1, shake: 0, gone: 0 }; g.visible = false;
    { const pole = G(g); Clay.cap(pole, .11, 2.1, '#b0764a', 0, 1.1, -.14); lathe(pole, [[.62, 0], [.56, .13], [.2, .22], [0, .24]], '#c98348', 0, 0, -.1);
      Clay.bake(pole); }
    b.btn = W.button(g, 1.9, 1.98, 'เอาออก'); b.card = G(g, 0, 3.42, 0);
    b.m = W.board(b.card, 3.5, 2.1, 0, 0, .05, (c, w, h) => {
      const col = EDGE[b.st]; c.fillStyle = col; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 46); c.fill();
      c.fillStyle = b.st === 'ok' ? '#edfff3' : '#ffffff'; c.beginPath(); c.roundRect(18, 18, w - 36, h - 36, 34); c.fill();
      mushroom(c, 84, 78, 46, CAPS[b.by || 0]); c.textAlign = 'left'; W.txt(c, Content.posters[b.by || 0], 146, 82, 44, '#7a5fae'); c.textAlign = 'center';
      c.fillStyle = '#e6dcf5'; c.fillRect(44, 132, w - 88, 5);
      const ls = (b.text || '').split('|'); c.font = '500 70px Mitr, sans-serif'; let px = Math.min(70, 232 / ls.length / 1.24);
      for (const s of ls) px = Math.min(px, 70 * (w - 76) / Math.max(1, c.measureText(plain(s)).width));
      ls.forEach((s, k) => { const y = 266 + (k - (ls.length - 1) / 2) * px * 1.24; c.font = `500 ${px}px Mitr, sans-serif`;
        let x = w / 2 - c.measureText(plain(s)).width / 2; W.txt(c, plain(s), w / 2, y, px, '#3d2360');
        if (b.hint) s.split('*').forEach((q, n) => { const tw = c.measureText(q).width;
          if (n % 2) { c.fillStyle = '#ff8a00'; c.fillRect(x, y + px * .5, tw, 8); } x += tw; }); });
      if (b.st === 'ok') { c.fillStyle = '#2fbf66'; c.beginPath(); c.arc(w - 82, 76, 44, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 13;
        c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w - 102, 78); c.lineTo(w - 88, 94); c.lineTo(w - 61, 60); c.stroke(); }
      if (b.st === 'stamp') { c.save(); c.translate(w / 2, h / 2 + 20); c.rotate(-.16); c.fillStyle = '#ffffffd9'; c.strokeStyle = '#ff3b4e';
        c.lineWidth = 13; c.beginPath(); c.roundRect(-270, -70, 540, 140, 26); c.fill(); c.stroke(); W.txt(c, 'ไม่เหมาะสม', 0, 6, 98, '#ff3b4e'); c.restore(); }
      if (b.cut) aid.cutDraw(c, w, h);
    });
    b.set = s => { if (b.st !== s) { b.st = s; b.m.draw(); } b.btn.set(s === 'near'); };
    targets.push(b.tg = { solo: true, r: 1.85, get x() { return g.position.x; }, y: 1.2, ball: .8,
      on: () => b.on && !b.cut && wave && !wave.lock && !ui.talking,
      hit: () => struck(b) });
    return b;
  });
  let wave = null, gateN = -1, wrongN = 0, spread = 0; // wave = { type, then, lock }, wrongN = ผิดกี่ครั้งในแบบนี้, spread: 1 = เงาลอยอยู่ 2 = รอช่วยชาวเห็ด
  const pools = {}, prev = {},
    deal = (k, n) => {
      if (!pools[k] || !pools[k].length) { pools[k] = shuffle(Array.from({ length: n }, (_, i) => i)); if (pools[k][n - 1] === prev[k]) pools[k].reverse(); }
      return prev[k] = pools[k].pop(); };
  function ask(type, xs, part, then) { // part 0 = กระดานข่าว, 1 = บอส
    const bad = Content.bad[type][part * 2 + deal('b' + type + part, 2)], a = deal('o' + part, 6); let b2 = deal('o' + part, 6);
    if (b2 === a) b2 = (a + 1) % 6; const by = shuffle([0, 1, 2, 3, 4, 5]);
    wave = { type, part, then, lock: false };
    shuffle([[bad, null], Content.ok[part * 6 + a], Content.ok[part * 6 + b2]]).forEach(([text, why], i) => { const b = bubbles[i];
      Object.assign(b, { text, why, by: by[i], bad: why === null, on: true, st: '', pop: 0, shake: 0, gone: 0, hint: wrongN >= 2, cut: false });
      b.g.position.set(xs[i], 0, -.6); b.g.visible = true; b.m.draw(); b.btn.g.visible = true; b.btn.set(false); });
    if (wrongN >= 3) aid.cut(bubbles.find(b => !b.bad));
    snd('page');
  }
  /* โจทย์: ครั้งแรกของแต่ละแบบขึ้นใหญ่กลางจอให้อ่านก่อน จากนั้นค้างเป็นแถบด้านบนจนตอบเสร็จ */
  let posed = -1;
  const pose = (type, part, then) => { const id = part * 3 + type; if (posed === id) return then(); posed = id; snd('page');
    ui.ask({ n: part ? `รอบ ${boss.round + 1} จาก ${ROUNDS}` : `โจทย์ข้อ ${type + 1} จาก 3`, text: Content.types[type].ask }, then); };
  const clearWave = () => { bubbles.forEach(b => { b.on = false; b.g.visible = false; }); wave = null; };
  const loseHeart = () => {
    if (P.arm || P.hp > 1) { if (P.arm) P.arm = 0; else P.hp--; ui.hp(P.hp, P.arm); fx.hurt(P.x, P.y); snd('hurt'); } }; // ตอบผิดไม่ทำให้หัวใจดวงสุดท้ายหาย
  function struck(b) {
    const w = wave, id = w.part ? 3 + boss.round : w.type, x = b.g.position.x, quote = { by: Content.posters[b.by], text: plain(b.text) }; w.lock = true;
    b.btn.press(); snd('press'); fx.hit(x, 1.9, P.face);
    if (b.bad) {
      if (L.score[id] === null) L.score[id] = 1; later(.18, () => { b.set('stamp'); snd('stamp'); fx.slam(x, 2.6); b.shake = .3; });
      later(1.0, () => { b.gone = .01; snd('crumple'); });
      later(1.35,
        () => { snd('right');
          ui.explain({ ok: true, head: XP.right, ...quote, why: XP.rightWhy + Content.types[w.type].full }, () => { clearWave(); wrongN = 0; w.then(); }); });
      return;
    }
    L.score[id] = 0; wrongN++; const heart = wrongN >= 2 && (P.arm || P.hp > 1), notes = [w.part ? XP.king : XP.spread]; if (heart) notes.push(XP.heart);
    notes.push(...aid.notes(wrongN));
    later(.15, () => { b.set('ok'); b.shake = .5; });
    later(.75, () => { snd('wrong'); ui.explain({ ok: false, head: XP.wrong, ...quote, why: `${XP.wrongWhy} ${b.why}`, notes }, () => {
      if (heart) loseHeart(); if (w.part) { clearWave(); angry(); return; }
      // ข้อความไม่ดีถูกแชร์ต่อ: เงาลอยจากใบที่ไม่เหมาะสมไปหาชาวเห็ด
      const from = bubbles.find(q => q.bad).g.position.x; spread = 1; ui.toast(Content.spreadToast, 3); snd('spread');
      crowd.slice(0, Math.min(2, wrongN)).forEach(m => shadows.push({ m, k: 0, x0: from, g: shadowBall() })); later(.5, clearWave); save();
    }); });
  }
  const shadows = [],
    shadowBall = () => { const g = G(scene); B(g, .3, mat('#8a4fe0', { glow: .3 }), 0, 0, 0); Clay.glow(g, 2, '#a45cf0', 0, 0, -.1, .8); return g; };
  function spreadStep(dt, t) {
    for (let i = shadows.length - 1; i >= 0; i--) { const s = shadows[i], k = s.k = Math.min(1, s.k + dt / 1.1);
      s.g.position.set(s.x0 + (s.m.x - s.x0) * k, 3.3 + S(k * PI) * 1.1 - k * 2.4, .3); s.g.scale.setScalar(1 + S(t * 14) * .15);
      if (k === 1) { scene.remove(s.g); shadows.splice(i, 1);
        Object.assign(s.m,
          { st: 'idle', hp: 3, tm: 1.4, spot: s.m.spot || s.m.home, home: s.m.home < 185 ? 181.8 : 188.4, lo: s.m.home < 185 ? 178.6 : 185.6,
            hi: s.m.home < 185 ? 184.4 : 190.6 });
        fx.djump(s.m.x, .4); snd('curse'); } }
    if (spread === 1 && !shadows.length) spread = 2;
    if (spread === 2 && !wave && crowd.every(m => m.st === 'pure')) { spread = 3; later(.9, () => { spread = 0; gateWave(gateN); }); }
    for (const m of crowd) { m.z += ((m.st === 'pure' ? -1.25 : 0) - m.z) * Math.min(1, dt * 4); if (m.st === 'pure' && m.spot) m.home = m.spot;
      if (m.st === 'pure') m.x += (m.home - m.x) * Math.min(1, dt * 1.5); }
  }

  // ── เป้าของลานฝึกและกระดานโหวต ──
  let dummyHp = 3, dummyT = 0, shot = 0; const at = k => quests[L.q] && quests[L.q].id === k;
  targets.push({ x: 22, y: 1, r: 1.9, on: () => dummyHp > 0,
    hit(n) { dummyHp -= at('hit') ? n > 1 ? 1 : n : 0; dummyT = .4; fx.hit(22, 1, P.face); snd('hit'); } });
  targets.push({ x: 29.4, y: 1, r: 0, ball: .7, on: () => !shot, hit() { shot = 1; fx.gem(29.4, 1.1, '#ffd23f'); snd('gem'); } });
  let ran = false, summed = false;
  targets.push({ x: W.machine.x, y: 1, r: 2.2, on: () => !ran && !ui.talking,
    hit() { W.machine.btn.press(); snd('press'); fx.hit(W.machine.x, 1.8, P.face); if (!at('machine')) { if (L.q < 9) ui.talk(lack()); return; } ran = true;
      W.machine.run(); snd('bars'); } });

  // เงาลิ่นลิ่นฟาดหุ่นให้ดู เมื่อยืนนิ่งครบ 3 วินาที
  const ghost = makeGhost(scene), show = { idle: 0, t: 0 }, SHOW = [[.5, 'idle'], [.85, 'hit1'], [1.2, 'hit2'], [2, 'idle']];
  function ghostStep(dt) { show.idle = at('hit') && !ui.talking && near(22, 9) && P.ground && Math.abs(P.vx) < .3 && P.atk <= 0 ? show.idle + dt : 0;
    ghost.root.visible = show.idle > 3; if (!ghost.root.visible) { show.t = 0; return; }
    show.t = (show.t + dt) % 2; const i = SHOW.findIndex(q => show.t < q[0]), a = i ? SHOW[i - 1][0] : 0, k = (show.t - a) / (SHOW[i][0] - a);
    ghost.root.position.set(20.5, topAt(20.5), .35); ghost.spin.rotation.y = 1.12; ghost.pose(show.t, SHOW[i][1], k, Math.min(1, dt * 22), dt);
    if (k * (SHOW[i][0] - a) < dt && i === 1) dummyT = .3; }

  // ── ผลโหวต ──
  const gems = W.gems.map((m, i) => ({ m, got: false, x: m.position.x, y: m.position.y })), nGems = () => gems.filter(g => g.got).length;
  const nPure = () => folk.filter(m => m.st === 'pure').length, heal = n => { if (P.hp < 5) { P.hp = Math.min(5, P.hp + n); ui.hp(P.hp, P.arm); } };

  // ── บอสราชาดอกลำโพง ──
  const BX = 217, XS = [205.1, 208.8, 212.5], HP = 5, ROUNDS = 3, STUN = [6, 5, 5], king = Cast.make('flower'); king.root.position.set(BX, 0, 0);
  scene.add(king.root);
  const shell = G(scene, BX, 1.9, 0); let shellK = 0; // เกราะค่อย ๆ โตขึ้นมา ไม่โผล่ทันที
  { const m = new T.MeshBasicMaterial({ color: '#b07cff', transparent: true, opacity: .26, depthWrite: false });
    const q = Clay.put(shell, new T.SphereGeometry(2.35, 32, 24), m); q.castShadow = q.receiveShadow = false;
    for (let i = 0; i < 3; i++) { const r = tor(shell, 2.38, .05, mat('#e3c8ff', { glow: .6 }), 0, 0, 0, i * 1.05, i * .8); r.castShadow = false; } }
  const boss = { m: king, phase: 'wait', round: 0, hp: 5, t: 0, stun: 0, st: 'idle', plan: [], shots: [], flash: 0, thick: 0 };
  // รอบ 1 คลื่นอย่างเดียว / รอบ 2 เร็วขึ้นและมีดอกตูมตก / รอบ 3 สองท่าต่อกัน; warn = เวลาเตือน gap = เวลาพัก v = ความเร็วคลื่น fall = เวลาที่ดอกตูมตก
  const PLAN = [['wave', 'wave', 'wave'], ['drop', 'wave', 'drop', 'drop'], [['wave', 'drop'], ['wave', 'wave'], ['drop', 'wave']]],
    PACE = [{ warn: .8, gap: 1.05, v: 5.4, fall: 1.25 }, { warn: .7, gap: .85, v: 6.2, fall: 1.1 }, { warn: .7, gap: 1.4, v: 6.2, fall: 1.1 }],
    pace = () => aid.pace(PACE[Math.min(ROUNDS - 1, boss.round)]);
  targets.push({ get x() { return BX; }, y: 1, r: 2.3, ball: 1.3, on: () => ['dodge', 'shield', 'stun'].includes(boss.phase) && !ui.talking, hit(n, big) {
    if (boss.phase !== 'stun') { fx.djump(BX - 1.8, 1); snd('block'); ui.toast('ราชายังมีเกราะอยู่'); return; }
    boss.hp -= n; boss.flash = .15; fx.hit(BX - .9, 1.5, P.face, big); snd('hit'); snd('king'); if (boss.hp <= 0) nextRound();
  } });
  const dropShots = () => { boss.shots.forEach(s => scene.remove(s.g)); boss.shots = []; };
  function startRound(keep) { dropShots(); clearWave(); if (keep !== true) boss.thick = 0;
    Object.assign(boss, { phase: 'dodge', hp: keep === true ? boss.hp : HP, stun: 0, t: 1.2, plan: aid.plan(PLAN[boss.round]), st: 'idle' });
    if (boss.round || aid.falls > 2) berry.set(203.6 + Math.random() * 3); }
  // เลือกผิดตอนสู้บอส: ราชาหัวเราะ เกราะหนาขึ้น โจมตีอีก 1 ชุด แล้วเปลี่ยนใบประกาศชุดใหม่
  function angry() { boss.thick = Math.min(3, boss.thick + 1);
    Object.assign(boss, { phase: 'dodge', st: 'attack', t: 1.4, next: null, plan: aid.plan(PLAN[boss.round]) }); snd('laugh'); fx.warn(BX, 0); }
  /* ฉากจบรอบขั้น 1 (เบาที่สุดในเกม): ภาพหยุดแวบหนึ่ง กลีบดอกปลิว ราชาเอนหลัง; ชนะแล้วดอกไม้รอบลานบานไล่กันออกไป */
  const PETAL = ['#ff8ab8', '#ffd23f', '#ffffff', '#ffb0d0'], bloom = { t: -1, at: [], D: new T.Object3D(), m: [] };
  ['#ff8ec0', '#ffd45c'].forEach((c, j) => { const g = new T.Group(); Clay.cap(g, .05, .5, '#58b84a', 0, .3, 0);
    for (let i = 0; i < 6; i++) B(g, .17, c, C(i * 1.047) * .22, .72 + S(i * 1.047) * .22, 0, 1, 1, .5); B(g, .15, j ? '#ff9a3c' : '#ffe27a', 0, .72, .08);
    for (const p of Herd.bake(g, .03)) { const m = new T.InstancedMesh(p.geo, p.mat, 8); bloom.m.push([m, j]); scene.add(m); epic.prep(m); } });
  for (let i = 0; i < 16; i++) bloom.at.push([BX - 14.6 + i * 1.08, i % 3 === 1 && i < 12 ? 1.25 : -1.15 - i % 2 * .5, .8 + i % 3 * .16]);
  function bloomStep(dt) { if (bloom.t < 0) return; const D = bloom.D; bloom.t += dt;
    bloom.m.forEach(([m, j]) => { m.visible = true;
      for (let i = 0; i < 8; i++) { const [x, z, k] = bloom.at[i * 2 + j], q = Math.max(0, Math.min(1, (bloom.t - (BX - x) * .06) / .45));
        D.position.set(x, 0, z); D.rotation.z = S(bloom.t * 2 + x) * .06; D.scale.setScalar(k * (q + S(q * PI) * .35) + .001); D.updateMatrix();
        m.setMatrixAt(i, D.matrix); }
      m.instanceMatrix.needsUpdate = true; }); }
  function blow(n) { boss.lean = 1; epic.freeze(.14);
    fx.spray('petal', n, { x: BX - 1, y: 1.7, z: .6, g: 2.2, drag: 1.1, size: .27, life: 1.5 }, [3, 7.5], PETAL); }
  function nextRound() { boss.round++; boss.stun = 0; blow(boss.round < ROUNDS ? 20 : 34);
    if (boss.round < ROUNDS) { snd('gem'); ui.toast('ราชาอ่อนแรงลงแล้ว! อีก ' + (ROUNDS - boss.round) + ' รอบ'); startRound(); boss.t = 1.7;
      save(); return; }
    bloom.t = 0;
    boss.hp = 0; boss.phase = 'end'; boss.st = 'pure'; boss.t = 1.6; fx.purify(BX, 0); fx.win(BX - 5, 1); snd('purify'); snd('fanfare'); P.cheer = 3; }
  const berry = (() => { const g = W.heals[0].clone(); scene.add(g); g.visible = false; W.heals.push(g);
    return { g, set(x) { g.position.set(x, .7, 0); g.visible = true; fx.star(x, .9); } }; })();
  function fire(kind) {
    if (kind === 'wave') { const g = G(scene, BX - 1.8, 0, 0);
      [['#c77dff', .75], ['#ff9a3c', .52], ['#ffe06a', .3]].forEach(([c, r]) => tor(g, r, .1, mat(c, { glow: .4 }), 0, 0, 0, 0, 0, 0, PI));
      boss.shots.push({ kind, g, x: g.position.x, v: pace().v }); }
    else for (const x of [P.x, P.x + (P.x > 208 ? -3.4 : 3.4)]) {
      const g = G(scene, x, 0, 0), ring = tor(g, .95, .06, mat('#ff3f6a', { glow: .6 }), 0, .05, 0, PI / 2),
        disc = Clay.put(g, new T.CircleGeometry(.95, 32), new T.MeshBasicMaterial({ color: '#ff3f6a', transparent: true, opacity: .35, depthWrite: false }),
          0, .04, 0, -PI / 2),
        bud = G(g, 0, 8, 0), sky = aid.sky(x, 0, .9);
      lathe(bud, [[0, -.5], [.35, -.35], [.5, .1], [.3, .5], [0, .6]], '#ff5f9f'); Cast.leaf(bud, .5, 0, .5, 0, 0, 0, .8);
      Cast.leaf(bud, .5, 0, .5, 0, 0, 0, -.8);
      boss.shots.push({ kind, g, x, bud, ring, disc, sky, au: aid.aura(g, sky, .8, '#ff9ad0'), t: pace().fall, d: pace().fall }); }
  }
  function bossStep(dt, t, hurt) {
    const b = boss; b.flash = Math.max(0, b.flash - dt);
    for (let i = b.shots.length - 1; i >= 0; i--) {
      const s = b.shots[i]; let dead = false;
      if (s.kind === 'wave') { s.x -= s.v * dt; s.g.position.x = s.x; s.g.scale.setScalar(1 + S(t * 18) * .07);
        if (Math.abs(s.x - P.x) < .62 && P.y < .75) hurt(s.x, 'wave'); dead = s.x < 201; }
      else { s.t -= dt; aid.grow(s.bud, s.au, s.d - s.t, s.t - .3); s.au.visible = s.t > .3; s.bud.rotation.y = t * 6;
        s.bud.position.y = .5 + (s.sky - .5) * Math.min(1, Math.max(0, s.t) / .3); // ค้างบนฟ้าให้เห็น แล้วตกใน .3 วิสุดท้าย
        s.disc.scale.setScalar(Math.max(.05, 1 - s.t / s.d));
        if (s.t <= 0) { dead = true; fx.land(s.x, 0, true); fx.bounce(s.x, .1); snd('thud'); if (Math.abs(s.x - P.x) < 1.05 && P.y < 1.5) hurt(s.x, 'drop'); } }
      if (dead) { scene.remove(s.g); b.shots.splice(i, 1); }
    }
    if (b.phase === 'dodge') {
      b.t -= dt;
      if (b.next && b.t <= 0) {
        [].concat(b.next).forEach((k, i) => { const f = () => { if (b.phase === 'dodge') { fire(k); snd(k); } }; i ? later(.55, f) : f(); }); b.next = null;
        b.st = 'attack';
        b.t = pace().gap; } else if (b.t <= 0 && b.plan.length) { b.next = b.plan.shift(); b.st = 'warn'; snd('warn');
          b.t = pace().warn; } else if (b.t <= 0) { b.st = 'idle';
            if (!b.shots.length) { b.phase = 'shield'; const type = b.round;
              pose(type, 1,
                () => ask(type, XS, 1,
                  () => { b.phase = 'stun'; b.thick = 0; b.stun = STUN[b.round]; b.st = 'hurt'; snd('shatter'); snd('stun'); fx.slam(BX - .6, 0);
                    fx.win(BX - 1, .6); })); } }
    }
    if (b.phase === 'stun') { b.stun -= dt; if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx.charge(BX, 3.9, 1);
      if (b.stun <= 0) { ui.toast('ราชาหายมึนแล้ว ลองอีกครั้งนะ'); startRound(true); } } // พลังที่ลดไปแล้วไม่คืน แต่ต้องหาใบประกาศแบบเดิมอีกครั้ง
    if (b.phase === 'end' && (b.t -= dt) <= 0) { b.phase = 'done'; aid.win();
      ui.talk(say.bossEnd,
        () => { L.over = true; complete(); L.erase();
          const first = L.score.filter(v => v === 1).length, medal = Save.medalOf(first), isNew = Save.pass(1, medal); snd('unlock');
          ui.end({ medal, isNew, saved: friends.filter(m => m.st === 'pure').length, savedAll: friends.length, first, all: 6 }); }); }
  }

  // ── ลำดับภารกิจ ──
  const open = id => now => { W.openGate(id, now); if (!now) snd('gate'); }, GX = [181.4, 185, 188.6];
  const gateWave = n => ask(n, GX, 0, () => { gateN = n + 1; save(); if (gateN < 3) introWave(); else ui.talk(say.gateDone); }),
    introWave = () => { if (gateN < 0) gateN = 0; pose(gateN, 0, () => gateWave(gateN)); };
  let met = false, asked = false;
  const quests = [
    { id: 'walk', gx: 4, done: () => P.x > 3.6, apply: () => { W.ring.visible = false; } },
    { id: 'jump', gx: 8.5, done: () => P.x > 7 && P.ground && P.y > 1.2 },
    { id: 'glide', gx: 19, done: () => P.x > 18 && P.ground },
    { id: 'hit', gx: 22, done: () => dummyHp <= 0, n: () => [3 - Math.max(0, dummyHp), 3], apply: now => { dummyHp = 0; W.openGate('dummy', now); } },
    { id: 'shoot', gx: 26.5, done: () => shot, apply: now => { shot = 1; W.target.visible = false; W.openGate('shoot', now); } },
    { id: 'roll', gx: 30.4, done: () => P.x > 32, apply: () => { W.curtains[0].visible = false; } },
    { id: 'dash', gx: 43.5, done: () => P.x > 43.6 && P.ground, apply: () => { W.curtains[1].visible = false; } },
    { id: 'talk', gx: npcX.elder, done: () => L.talked === 'talk', apply: open('talk') },
    { id: 'field', gx: () => { const r = gems.filter(g => !g.got).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; return r ? r.x : P.x; },
      n: () => [nGems(), 3],
      tick() {
        if (P.x < npcX.vote - 5) told = false; else if (!told && nGems() < 3 && P.ground && P.x > npcX.vote - 1.4 && P.x < npcX.vote + 3) { told = true;
          ui.talk(lack()); } },
      done: () => nGems() === 3, hint: () => P.x > 61.5 && P.x < 68.5 },
    { id: 'machine', gx: () => asked ? W.machine.x : npcX.vote, done: () => L.talked === 'machine',
      tick() { if (!asked && P.ground && P.x > npcX.vote - 1.4) ui.talk(say.voteA, () => asked = true);
        if (ran && W.machine.done && !ui.talking && !summed) { summed = true; ui.talk(say.voteB, () => L.talked = 'machine'); } },
      apply: now => { ran = true; if (now) W.machine.finish(); else { snd('bridge'); ui.toast(say.bridge, 3.4); fx.gem(W.feast.position.x, 1.3, '#ff5a72'); }
        W.feast.show(now); W.openBridge(now); W.openGate('machine', now); } },
    { id: 'village',
      gx: () => { if (!met && nPure() < 1) return npcX.kid;
        const r = folk.filter(m => m.st !== 'pure').sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; return r ? r.x : P.x; },
      n: () => [nPure(), folk.length], tick() { if (!met && P.x > npcX.kid - 1.2) { met = true; if (nPure() < 1) ui.talk(say.village); } },
      done: () => nPure() === folk.length, end: () => ui.talk(say.saved), apply: now => { if (now) folk.forEach(m => m.st = 'pure'); open('village')(now); } },
    { id: 'gate', gx: 185, n: () => [Math.max(0, gateN), 3],
      tick() { if (!wave && !spread && !ui.talking && P.x > 180.5) { if (gateN < 0) ui.talk(say.gate, introWave); else if (gateN < 3) introWave(); } },
      done: () => gateN === 3 && !ui.talking, apply: open('bubble') },
    { id: 'boss', gx: 205,
      tick() { if (boss.phase === 'wait' && P.x > 203.5) { boss.phase = 'intro'; if (boss.round) startRound(); else ui.talk(say.boss, startRound); } },
      done: () => false }
  ];
  function complete() { const q = quests[L.q]; if (!q) return; if (q.apply) q.apply(false); fx.star(P.x, P.y + 1.8); snd('quest'); L.q++; if (q.end) q.end();
    if (!L.over) save();
    if (q.id === 'dash') { Save.trained(true); if (L.train) ui.talk(say.trained.map(([w, t]) => [w, t.replace('{n}', L.train)]), () => L.trained(L.train)); } }

  // ── เริ่ม / โหลด / ล้มแล้วเริ่มที่จุดพัก ──
  L.respawn = () => { P.x = World1.cps[L.cp] + .1; P.y = topAt(P.x); P.vx = P.vy = 0; P.safe = P.x; P.hp = 5; P.inv = P.fade = 1.5; L.clear();
    if (fell.n >= 2 && fell.cp === L.cp && !P.arm) { P.arm = 1; ui.toast(say.armor, 3.5); snd('unlock'); } ui.hp(5, P.arm); fx.spawn(P.x, P.y); snd('spawn');
    if (boss.phase !== 'done' && at('boss')) { dropShots(); clearWave(); timers.length = 0; berry.g.visible = false; aid.back();
      Object.assign(boss, { phase: 'wait', thick: 0, hp: HP, stun: 0, st: 'idle', next: null }); } };
  // หมดหัวใจที่ช่วงเดิมครบ 2 ครั้ง ภูตแสงให้หัวใจเกราะเพิ่ม
  const fell = { cp: -1, n: 0 };
  L.fell = harm => { if (P.x < zones[1] || P.kn > 0) { P.inv = 1.2; return; } P.inv = P.fade = 1.5; fx.hurt(P.x, P.y); snd('hurt'); ui.toast(say.water); harm();
    L.miss(P.x > 133 && P.x < 140 ? 'wind' : ''); };
  // พลาดจุดเดิมครบ 2 ครั้ง: หนามและลมช้าลง และภูตแสงบอกจังหวะ
  const miss = { thorn: 0, wind: 0 };
  L.miss = k => { if (k && ++miss[k] === 2) { W.ease[k] = true; later(1.6, () => { ui.toast(say.ease[k], 4); snd('unlock'); }); } };
  L.faint = () => { if (fell.cp !== L.cp) Object.assign(fell, { cp: L.cp, n: 0 }); fell.n++;
    if (at('boss') && !['wait', 'done'].includes(boss.phase)) aid.fall();
    L.down = 1.3; snd('faint'); ui.toast(say.down, 3); };
  /* เก็บดาว: จำทันทีและสะสมข้ามรอบ; โหมดเก็บดาวที่เหลือ (L.hunt) บอกว่าช่วงไหนครบแล้ว */
  L.star = i => { Save.star(1, i); hud(); const zs = Save.zones(1), here = zs.find(z => z.z === zoneNow()), left = zs.filter(z => z.left.length);
    if (!left.length) { P.cheer = 3; fx.win(P.x, P.y); snd('fanfare'); ui.toast(say.starAll, 4);
      if (L.hunt) later(2.2, () => { L.over = true; ui.end({ hunt: true, medal: Save.progress().medal[1] || 'bronze' }); }); } else if (L.hunt && here &&
        !here.left.length) {
        snd('unlock'); ui.toast(say.starZone.replace('{ช่วง}', here.name).replace('{ต่อไป}', left[0].name), 4); } };
  /* กลับมาเก็บดาวที่เหลือของช่วง z: ทุกอย่างในด่านทำเสร็จแล้ว ไม่มีศัตรูและไม่ต้องสู้บอส ไม่แตะเกมที่เล่นค้างไว้ */
  const startHunt = z => { L.hunt = true; for (; L.q < quests.length; L.q++) if (quests[L.q].apply) quests[L.q].apply(true); gems.forEach(take);
    friends.forEach(m => m.st = 'pure'); boss.phase = 'done'; boss.st = 'pure'; W.cps.forEach(c => c.on = true);
    const zs = Save.zones(1), q = zs.find(q => q.z === z && q.left.length) || zs.find(q => q.left.length) || zs[0],
      x = q.left.length ? World1.stars[q.left[0]][0] : 0;
    L.cp = World1.cps.reduce((n, c, i) => c <= x + 1 ? i : n, 0); L.respawn(); };
  L.start = s => {
    W.markStars(Save.own(1));
    if (s && s.stars && s.stars.length === W.stars.length) { Save.star(1, s.stars.map((v, i) => v ? i : -1).filter(i => i >= 0));
      W.markStars(Save.own(1)); } // เกมที่เล่นค้างจากรุ่นก่อนเก็บดาวไว้ในไฟล์นี้
    if (s && s.hunt !== undefined) { startHunt(s.hunt); hud(); return; }
    if (s && s.train) { L.train = s.train; ui.talk(say.train.map(([w, t]) => [w, t.replace('{n}', s.train)])); W.cps[0].on = true; hud();
      return; } // ฝึกปุ่มอย่างเดียว แล้วไปด่านที่เลือกไว้ ไม่แตะเกมค้างของด่าน 1
    if (s && !s.done) { L.cp = s.cp; if (Array.isArray(s.score) && s.score.length === 6) L.score = s.score.map(v => v === 1 || v === 0 ? v : null);
      if (s.news > 0) gateN = Math.min(3, s.news); boss.round = Math.min(ROUNDS - 1, s.round || 0);
      for (; L.q < s.q; L.q++) if (quests[L.q].apply) quests[L.q].apply(true); (s.gems || []).forEach((v, i) => { if (v && gems[i]) take(gems[i], i); });
      (s.used || []).forEach((v, i) => { if (W.cps[i]) W.cps[i].used = !!v; });
      (s.pure && s.pure.length === friends.length ? s.pure : []).forEach((v, i) => { if (v && friends[i]) friends[i].st = 'pure'; });
      W.cps.forEach((c, i) => c.on = i <= L.cp); L.respawn(); }
    else ui.talk(say.intro);
    W.cps[0].on = true; hud();
  };
  const hud = L.hud = () => { ui.hp(P.hp, P.arm); const n = Save.total(1); ui.stars(n.have, n.all); },
    zoneNow = () => { let z = zones.length - 2; while (z > 0 && P.x < zones[z]) z--; return z; },
    take = (g, i) => { g.got = ui.got[i] = true; g.m.visible = false; W.machine.set(i); },
    names = got => Content.votes.filter((v, i) => gems[i].got === got).map(v => v.name).join('และ'),
    lack = () => [['ลุงเห็ด', say.needMore.replace('{ผลไม้}', names(false)), 'need']];
  gems.forEach((g, i) => ui.got[i] = false); let told = false;
  L.onPure = save;

  // ── กล้องและกำแพง ──
  L.quiet = () => !!wave || near(W.machine.x, 5) || near(197.4, 4) ||
    gems.some(g => !g.got && near(g.x, 4)); // ช่วงที่มีข้อความให้อ่าน ภูตจะบินต่ำด้านหลัง ไม่บังตัวหนังสือ
  L.cam = () => boss.phase !== 'wait' && at('boss') || L.over ? W.tall && wave ? [208.8, 15.5, 1.38] : [210.7, 17.6, 1.7] :
    at('gate') && P.x > 179 && P.x < 191 ? [185, 15.5, 1.38] : null;
  L.walls = ox => {
    // ลานฝึก: กลิ้งบนพื้นแล้วไม่ตกขอบน้ำ จนกว่าจะปล่อยปุ่มเดินหรือกระโดด
    if (P.rl && (!P.ground || P.dodge <= 0 && !keys.has('l') && !keys.has('r'))) P.rl = false; if (P.rl && topAt(P.x) < -9) { P.x = ox; P.vx = 0; }
    for (const g of W.gates) if (!g.open && ox < g.x && P.x > g.x - .5) { P.x = g.x - .5; P.vx = 0; }
    for (const c of W.curtains) { const x = c.position.x; if (c.visible && P.dodge <= 0 && P.x > x - .8 && P.x < x) { P.x = Math.min(ox, x - .8); P.vx = -4; } }
    if (at('boss') && boss.phase !== 'wait') P.x = Math.max(201.6, P.x); if (!L.over) P.x = Math.min(P.x, BX - 1.7);
  };

  L.aid = aid; L.setAid = n => { aid.falls = wrongN = n; aid.cd = 0; }; // โหมดทดสอบและชุดทดสอบ
  L.step = (dt, t, busy, hurt) => {
    aid.step(dt, t, at('boss') && boss.phase === 'dodge');
    const q = quests[L.q]; if (!busy) for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].s -= dt) <= 0) timers.splice(i, 1)[0].f();
    dummyT = Math.max(0, dummyT - dt); W.dummy.rotation.z = S(dummyT * 40) * dummyT * .6 - (dummyHp <= 0 ? .0 : 0);
    if (L.down > 0 && (L.down -= dt) <= 0) L.respawn();
    if (!busy) {
      if (q) { if (q.tick) q.tick(); if (q.done()) complete(); }
      bossStep(dt, t, aid.wrap(hurt)); spreadStep(dt, t);
      gems.forEach((g, i) => {
        if (!g.got && L.q <= 8 && Math.hypot(g.x - P.x, g.y - P.y - .8) < 1.15) { take(g, i); const v = Content.votes[i]; fx.gem(g.x, g.y, v.col); snd('gem');
          const left = 3 - nGems(); ui.toast(left ? say.gotVote.replace('{ผลไม้}', v.name).replace('{n}', left) : say.gotAll, left ? 2.6 : 3.4); save(); } });
      for (const h of W.heals) if (h.visible && P.hp < 5 && Math.hypot(h.position.x - P.x, h.position.y - P.y - .8) < 1) { h.visible = false;
        fx.gem(h.position.x, h.position.y, '#ff5f7a'); ui.flyHeart(project(h.position.x, h.position.y, 0), P.hp); heal(1); snd('heal'); }
      W.cps.forEach((c, i) => {
        if (near(c.x, 1.1) && P.ground && L.down <= 0 && (!c.on || i && P.hp < 5 && !c.used)) { const full = i && P.hp < 5 && !c.used;
          if (i) { fx.spawn(c.x, topAt(c.x)); snd('checkpoint'); ui.toast(full ? say.cpHeal : say.cp); } c.on = true; if (full) { c.used = true; heal(5); }
          if (i > L.cp) L.cp = i; save(); } });
      // ยืนตรงใบไหน ใบนั้นขยาย ใบอื่นจางลง
      let best = null;
      for (const b of bubbles) if (b.tg.on()) { const d = Math.abs(b.g.position.x - P.x); if (d < b.tg.r && (!best || d < best[1])) best = [b, d]; }
      if (wave && !wave.lock) { bubbles.forEach(b => { const n = best && best[0] === b ? 'near' : ''; if (b.on) b.set(n); b.dim = best && !n; }); }
      W.machine.btn.set(at('machine') && asked && !ran && near(W.machine.x, 2.2));
    }
    bubbles.forEach(b => {
      if (b.g.visible) { b.pop = Math.min(1, b.pop + dt * 4); b.shake = Math.max(0, b.shake - dt); if (b.gone) b.gone = Math.min(1, b.gone + dt * 3);
        const f = b.st === 'near' || b.st === 'stamp' || b.st === 'ok' && wave && wave.lock; b.hot += ((f ? 1 : 0) - b.hot) * Math.min(1, dt * 10);
        b.fade += ((b.dim && !f ? 0 : 1) - b.fade) * Math.min(1, dt * 10); b.g.scale.setScalar(.2 + .8 * b.pop);
        b.card.scale.setScalar((1 + b.hot * .1) * (1 - b.gone) + .001); b.card.rotation.z = S(b.shake * 40) * b.shake * .25 + b.gone * 2;
        b.card.position.set(0, 3.42 + b.hot * .04 + S(t * 2 + b.i * 2) * .03, b.hot * .25);
        for (const q of [b.m, b.btn.label]) q.material.color.setRGB(.56 + .44 * b.fade, .53 + .47 * b.fade, .64 + .36 * b.fade); b.btn.tick(dt); } });
    // ชาวบ้านและปุ่ม E
    let pr = null;
    for (const n of npcs) { const v = Math.abs(n.x - P.x) < 16; n.m.root.visible = v;
      if (v) { n.m.root.rotation.y = Math.max(-.7, Math.min(.7, (P.x - n.x) * .25)); n.m.tick(t + n.x, 'pure'); }
      if (near(n.x, 1.9) && !busy && !L.hunt) pr = n; }
    if (pr && !(pr.key === 'kid' && at('village') && !met)) { const v = project(pr.x, 2.15, -.9); ui.prompt({ x: v[0], y: v[1], text: '[E] คุย' });
      if (L.use) { const k = pr.key;
        ui.talk(k === 'kid' && L.q > 10 ? say.saved : k === 'vote' && L.q < 9 ? lack() : k === 'vote' && L.q > 9 ? say.voteB : pr.lines,
          () => L.talked = k); } } else {
      // ตัวช่วยบอกจังหวะ: หนามที่อยู่ข้างหน้าเพิ่งหด หรือลำลมเลื่อนมาใกล้
      const bd = W.ease.thorn && !busy && P.ground && W.beds.find(b => { const d = (b.x - P.x) * P.face - b.w; return d > .1 && d < 2.6 && b.c < b.off; }),
        wc = W.ease.wind && !busy && P.ground && P.x > 135 && P.x < 139.2;
      if (bd || wc) { const v = project(P.x, P.y + 2.2, 0);
        ui.prompt({ x: v[0], y: v[1], text: bd ? say.cueL : say.cueJ, cue: 1 }); } else if (at('hit') && !busy && near(22, 9)) { const v = project(22, 2.5, 0);
        ui.prompt({ x: v[0], y: v[1], text: say.dummy.replace('{n}', 3 - Math.max(0, dummyHp)), cue: 1 }); } else aid.prompt(busy); }
    ghostStep(busy ? 0 : dt);
        for (const b of W.beds) if (b.pop && near(b.x, 8) && !busy) snd('spike');
    L.use = false;
    // บอส
    const bv = P.x > 194; king.root.visible = bv; shell.visible = bv && ['wait', 'intro', 'dodge', 'shield'].includes(boss.phase) && !(boss.lean > .15);
    boss.lean = Math.max(0, (boss.lean || 0) - dt * 1.7); bloomStep(dt); shellK += ((shell.visible ? 1 : 0) - shellK) * Math.min(1, dt * 7);
    if (bv) { king.root.rotation.y = boss.st === 'pure' ? -.1 : -.45; king.root.rotation.z = -.24 * S(boss.lean * PI * .5);
      king.root.position.x = BX + (boss.flash > 0 ? .15 : 0) + boss.lean * .35; king.tick(t, boss.lean > .3 && boss.st !== 'pure' ? 'hurt' : boss.st);
      shell.rotation.set(t * .4, t * .6, 0); shell.scale.setScalar((1 + boss.thick * .06) * shellK + .001);
      shell.children[0].material.opacity = .24 + boss.thick * .12; }
    ui.boss(at('boss') && !['wait', 'intro'].includes(boss.phase) ?
      { left: ROUNDS - boss.round - 1 + boss.hp / HP + (boss.round >= ROUNDS ? 1 : 0), stun: boss.phase === 'stun' ? boss.stun / STUN[boss.round] : 0,
        shield: ['dodge', 'shield'].includes(boss.phase) } :
      null);
    // เป้าหมาย คำใบ้ แถบความคืบหน้า
    let g = null, hint = '', gx;
    if (q) { g = Content.goal[q.id]; gx = typeof q.gx === 'function' ? q.gx() : q.gx; hint = q.hint && !q.hint() ? '' : g && g[1];
      if (q.id === 'boss') {
        g = boss.phase === 'dodge' ? Content.goal.dodge :
          boss.phase === 'shield' ? ['', Content.goal.pickHint] : boss.phase === 'stun' ? Content.goal.stun : boss.phase === 'wait' ? Content.goal.enter : null;
        hint = boss.phase === 'dodge' ? aid.tip(boss) || Content.bossTips[boss.round] : g ? g[1] : ''; } else if (q.id === 'gate' && spread) {
          g = Content.goal.spread;
          hint = g[1]; } else if (q.id === 'gate' && wave) { g = [''];
            hint = Content.goal.pickHint; } else if (q.id === 'machine' && !asked) { g = Content.goal.bring; hint = ''; } }
    // คำใบ้ตามสิ่งที่อยู่ใกล้: ศัตรูตัวที่ใกล้ที่สุด บันไดเมฆ หนาม หุบเขา
    if (q && ['field', 'village', 'gate'].includes(q.id) && !wave) {
      const m = mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && near(m.x, 6.5)).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0],
        high = P.y > 1.5 && P.x > 68.6 && P.x < 83,
        tip = high ? 'cloud' :
          m ? m.id : P.x > 68 && P.x < 80 && !gems[2].got ? 'cloud' : P.x > 118.5 && P.x < 128.6 ? 'spike' : P.x > 129.5 && P.x < 158 ? 'wind' : '';
      if (tip) hint = m && tip === m.id && !ui.tip(tip, m.i) ? '' : Content.tips[tip]; }
    const asking = !!wave && !wave.lock && !ui.talking, on = asking && bubbles.find(b => b.st === 'near');
    { const b = asking && wrongN >= 4 && bubbles.find(b => b.bad); L.guide = b ? [b.g.position.x + 1.5, 2.2] : null;
      if (b) hint = aid.point(Content.types[wave.type].full); }
    ui.pick(on ? { by: Content.posters[on.by], text: on.text, hint: on.hint } : null);
    ui.banner(asking ?
      { n: wave.part ? `รอบ ${boss.round + 1}/${ROUNDS}` : `ข้อ ${wave.type + 1}/3`, text: Content.types[wave.type].ask, low: wave.part, tip: wrongN >= 4 } :
      null);
    W.news.visible = !(asking && !wave.part);
    if (g && g[0]) { const n = q.n && q.n();
      ui.goal(g[0] + (n && spread ? '' : q.id === 'field' ? '' : n && q.id !== 'hit' ? ` ${n[0]}/${n[1]}` : n ? ` (${n[0]}/${n[1]})` : ''),
        Math.abs(gx - P.x) > 2.5 && !(q.id === 'boss' && boss.phase !== 'wait') && !wave && !spread ? Math.sign(gx - P.x) : 0,
        !!q && q.id === 'field'); } else ui.goal('');
    // เก็บดาวที่เหลือ: ชี้ไปดวงที่ใกล้ที่สุดของช่วงนี้ก่อน แล้วค่อยช่วงอื่น
    if (L.hunt && !L.over) {
      const zs = Save.zones(1),
        h = zs.find(q => q.z === zoneNow() && q.left.length) ||
          zs.filter(q => q.left.length).sort((a, b) => Math.abs(a.z - zoneNow()) - Math.abs(b.z - zoneNow()))[0];
      if (h) { const x = h.left.map(i => World1.stars[i][0]).sort((a, b) => Math.abs(a - P.x) - Math.abs(b - P.x))[0];
        ui.goal(`${h.name} ★ ${h.have}/${h.all}`, Math.abs(x - P.x) > 1.5 ? Math.sign(x - P.x) : 0); hint = Content.starHint; } }
    ui.hint(hint); const z = zoneNow(); ui.zone(z);
  };
  L.music = () => L.over ? 'win' :
    at('boss') && !['wait', 'done'].includes(boss.phase) ? 'boss' : P.x > zones[3] && P.x < zones[4] ? 'village' : P.x > zones[4] ? 'news' : 'field';
  Object.defineProperties(L, { wrongN: { get: () => wrongN }, spread: { get: () => spread } }); L.crowd = crowd; L.boss = boss; L.bubbles = bubbles;
  L.quests = quests; Object.assign(L, { fire, ghost, PLAN, lane: XS }); L.gems = gems; L.npcs = npcs; Object.defineProperty(L, 'wave', { get: () => wave });
  return L;
}
