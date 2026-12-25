/* ด่าน 3 ทะเลสาบฟองสบู่: ภารกิจ จดหมายใบใหญ่ ดำน้ำ คัดจดหมาย บทลงโทษ บอสวาฬเบ็ดทอง และการบันทึก
   โครงเดียวกับ level2.js: quests เรียงตามลำดับ, apply(now) คือผลที่ค้างอยู่ในฉาก ใช้ซ้ำตอนโหลดเกม */
function makeLevel3({ scene, W, P, fx, mons, ui, keys, project }) {
  const { T, G, B, tor, lathe, mat } = Clay, S = Math.sin, PI = Math.PI, TX = Content3, GL = TX.goal, XP = TX.explain, say = TX.say, KEY = 'linlin-level3',
    snd = Sound.play,
    { AT, DEEP, zoneAt, npcX } = World3, near = (x, r) => Math.abs(P.x - x) < r, friends = mons.filter(m => !m.extra), crowd = mons.filter(m => m.extra),
      timers = [],
    later = (s, f) => timers.push({ s, f }),
      shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; },
    plain = s => s.replace(/\*/g, '').replace(/\|/g, ' ');
  const targets = [], L = { targets, cp: 0, q: 0, score: Array(6).fill(null), down: 0, over: false, gems: [] };

  // ── บันทึกเกม ──
  const read = () => { try { const s = JSON.parse(Boot.get(KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } };
  const save = () => { if (L.hunt) return;
    Boot.set(KEY,
      JSON.stringify({ v: 1, cp: L.cp, q: L.q, round: boss.round, score: L.score, masks: sortN, used: W.cps.map(c => c.used ? 1 : 0),
        pure: friends.map(m => m.st === 'pure' ? 1 : 0), done: false })); };
  L.saved = read; L.erase = () => Save.erase(3);

  // ── ตัวละคร และฟองที่ห่อลิ่นลิ่น ──
  const cast = (col, kind, x, y, z, s) => { const d = W.duck(col, kind); d.root.position.set(x, y, z); d.root.scale.setScalar(s); scene.add(d.root);
    return d; };
  const pong = cast('#ffe07a', 'pong', npcX.pong, 0, -.95, 1.1), mom = cast('#fff6e6', 'mom', AT.boss - 9.8, 0, -1.5, 1.45); mom.root.visible = false;
  const shell = W.bubble(scene, 1.35, '#a5e8ff', 0, 0, .8), helm = W.bubble(scene, .78, '#c9c0ff', 0, 0, .7, .85); shell.visible = helm.visible = false;
  let wob = 0;
  L.swim = on => { fx.splash(P.x, on ? Math.max(P.y - .2, -.9) : P.y); snd(on ? 'splash' : 'pop'); wob = 1;
    if (!on && P.x > AT.pop - .5) fx.djump(P.x, P.y + .5); };

  // ── จดหมายในฟอง 3 ใบ มีปุ่มแดงให้ฟาด (ใช้ทั้งจุดคัดจดหมายและบอส) ──
  const EDGE = { '': '#9fc4f2', near: '#ffb400', ok: '#2fbf66', stamp: '#ff3b4e' }, CHIP = ['#2f7fd6', '#e07b1f', '#c2407f', '#6a4fc4'],
    FILM = ['#a5e8ff', '#ffc2e6', '#c9c0ff'];
  let wave = null, sortN = -1, wrongN = 0, spread = 0; // wave = { type, part, id, then, lock }
  const bubbles = [0, 1, 2].map(i => {
    const g = G(scene), b = { i, g, on: false, st: '', pop: 0, hot: 0, fade: 1, shake: 0, gone: 0, by: '', text: '', ch: 0 }; g.visible = false;
    b.film = W.bubble(g, 1, FILM[i], 0, 3.05, -.12); b.btns = [TX.open, TX.hitBack].map(s => W.button(g, 1.9, 1.62, s)); b.btn = b.btns[0];
    b.card = G(g, 0, 3.3, 0);
    b.m = W.board(b.card, 3.4, 2.1, 0, 0, .05,
      (c, w, h) => { c.fillStyle = EDGE[b.st]; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 48); c.fill();
        c.fillStyle = b.st === 'ok' ? '#edfff3' : '#ffffff'; c.beginPath(); c.roundRect(16, 16, w - 32, h - 32, 38); c.fill();
      // หัวจดหมาย: ป้ายช่องทาง แล้วชื่อผู้ส่ง
      const ch = TX.channels[b.ch]; c.font = '500 38px Mitr, sans-serif'; const cw = c.measureText(ch).width + 36; c.font = '500 52px Mitr, sans-serif';
      const nw = c.measureText(b.by).width, k = Math.min(1, (w - 92 - cw) / nw), x0 = (w - cw - 18 - nw * k) / 2;
      c.fillStyle = CHIP[b.ch]; c.beginPath(); c.roundRect(x0, 42, cw, 58, 29); c.fill(); W.txt(c, ch, x0 + cw / 2, 74, 38, '#ffffff');
      W.txt(c, b.by, x0 + cw + 18 + nw * k / 2, 74, 52 * k, '#3a56a8'); c.fillStyle = '#d9e6f8'; c.fillRect(50, 118, w - 100, 5);
      const ls = b.text.split('|'); c.font = '500 72px Mitr, sans-serif'; let px = 72;
      for (const s of ls) px = Math.min(px, 72 * (w - 76) / Math.max(1, c.measureText(plain(s)).width));
      ls.forEach((s, n) => { const y = 122 + (h - 134) / 2 + (n - (ls.length - 1) / 2) * px * 1.28; c.font = `500 ${px}px Mitr, sans-serif`;
        let x = w / 2 - c.measureText(plain(s)).width / 2; W.txt(c, plain(s), w / 2, y, px, '#33285c');
        if (b.hint) s.split('*').forEach((q, j) => { const tw = c.measureText(q).width;
          if (j % 2) { c.fillStyle = '#ff8a00'; c.fillRect(x, y + px * .5, tw, 8); } x += tw; }); });
      if (b.st === 'ok') { c.fillStyle = '#2fbf66'; c.beginPath(); c.arc(w - 66, h - 66, 42, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 12;
        c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w - 85, h - 64); c.lineTo(w - 71, h - 48); c.lineTo(w - 46, h - 82); c.stroke(); }
      if (b.st === 'stamp') { c.save(); c.translate(w / 2, h / 2 + 34); c.rotate(-.14); c.fillStyle = '#ffffffd9'; c.strokeStyle = '#ff3b4e';
        c.lineWidth = 12; c.beginPath(); c.roundRect(-278, -62, 556, 124, 24); c.fill(); c.stroke(); W.txt(c, TX.stamp, 0, 6, 82, '#ff3b4e'); c.restore(); } });
    b.set = s => { if (b.st !== s) { b.st = s; b.m.draw(); } b.btn.set(s === 'near'); };
    targets.push(b.tg = { solo: true, r: 1.85, get x() { return g.position.x; }, get y() { return g.position.y + 1.2; }, ball: .8,
      on: () => b.on && wave && !wave.lock && !(wave.hold > 0) && !ui.talking, hit: () => struck(b) });
    return b; });
  const place = (b, o, x, y, part) => {
    Object.assign(b, { why: '', bad: false, hint: false, to: undefined, fly: null }, o, { on: true, st: '', pop: 0, shake: 0, gone: 0, dim: false });
    b.g.position.set(x, y, -.6); b.g.rotation.z = 0; b.g.visible = true;
    b.btn = b.btns[part]; b.btns.forEach(q => { q.g.visible = q === b.btn; q.set(false); }); b.m.draw(); };
  // ฟองลอยมาจากทางขวา (หรือจากวาฬ) แล้วหยุดรอจนกว่าจะเลือก ไม่จับเวลา
  const next = {};
  function ask(type, xs, part, id, then) { const k = part * 3 + type, set = next[k] === undefined ? Math.random() * 2 | 0 : next[k]; next[k] = 1 - set;
    const q = TX.asks[type][part][set], y = part ? 0 : DEEP;
    wave = { type, part, id, then, lock: true };
    shuffle([q.a, ...q.no]).forEach(([ch, by, text, why], i) => {
      place(bubbles[i], { ch, by, text, why, bad: !why, hint: wrongN >= 3 }, xs[i] + (part ? 9 : 7), y, part); bubbles[i].to = xs[i]; });
    snd('page'); later(.9, () => { if (wave) Object.assign(wave, { lock: false, hold: .25 }); }); }
  let posed = -1; const pose = (type, part, n, then) => { const id = part * 3 + type; if (posed === id) return then(); posed = id; snd('page');
    ui.ask({ n: part ? `รอบ ${boss.round + 1} จาก ${ROUNDS}` : `โจทย์ข้อ ${n + 1} จาก 3`, text: TX.types[type].ask, how: part && TX.bossHow }, then); };
  const clearWave = () => { bubbles.forEach(b => { b.on = false; b.g.visible = false; b.fly = null; }); wave = null; };
  const loseHeart = () => {
    if (P.arm || P.hp > 1) { if (P.arm) P.arm = 0; else P.hp--; ui.hp(P.hp, P.arm); fx.hurt(P.x, P.y); snd('hurt'); } }; // ตอบผิดไม่ทำให้หัวใจดวงสุดท้ายหาย
  const quoteOf = b => ({ by: `${TX.channels[b.ch]} · ${b.by}`, text: plain(b.text) }),
    burst = b => { const p = b.g.position; b.film.visible = false; snd('pop'); fx.djump(p.x, p.y + 2.6); };
  function struck(b) { const w = wave, x = b.g.position.x, y = b.g.position.y; w.lock = true; b.btn.press(); snd('press'); fx.hit(x, y + 1.6, P.face);
    if (!b.bad) return wrong(b); if (L.score[w.id] === null) L.score[w.id] = 1;
    const good = next => { snd('right');
      ui.explain({ ok: true, head: XP.right, ...quoteOf(b), why: TX.types[w.type].why, next }, () => { clearWave(); wrongN = 0; w.then(); }); };
    if (w.part) { sendBack(b, () => { whaleHit(); later(.7, () => good()); }); return; }
    later(.2, () => burst(b)); later(.4, () => { b.set('stamp'); snd('stamp'); fx.slam(x, y + 2.6); b.shake = .3; });
    later(1.2, () => { b.gone = .01; snd('crumple'); });
    later(1.5, () => good(w.id < 2 && { n: `โจทย์ข้อ ${w.id + 2} จาก 3`, text: TX.types[posed = w.type + 1].ask })); }
  // เลือกผิด: ฟาดใบจริง หรือรับใบปลอม (took)
  function wrong(b, took) { const w = wave; w.lock = true; L.score[w.id] = 0; wrongN++;
    const heart = wrongN >= 2 && (P.arm || P.hp > 1), notes = [w.part ? XP.king : XP.spread]; if (heart) notes.push(XP.heart);
    if (wrongN === 2) notes.push(XP.hint);
    later(.3, () => { b.set(took ? 'stamp' : 'ok'); b.shake = .5; });
    later(1,
      () => { snd('wrong');
        ui.explain({ ok: false, head: took ? XP.took : XP.wrong, ...quoteOf(b), why: took ? TX.types[w.type].why : b.why, notes },
          () => { if (heart) loseHeart(); if (w.part) { clearWave(); angry(); return; }
      const from = bubbles.find(q => q.bad).g.position.x; spread = 1; ui.toast(TX.spreadToast, 3); snd('spread');
      crowd.slice(0, Math.min(2, wrongN)).forEach(m => shadows.push({ m, k: 0, x0: from, g: shadowBall() })); later(.5, clearWave); save(); }); }); }
  const shadows = [],
    shadowBall = () => { const g = G(scene); B(g, .3, mat('#8a4fe0', { glow: .3 }), 0, 0, 0); Clay.glow(g, 2, '#a45cf0', 0, 0, -.1, .8); return g; };
  function spreadStep(dt, t) { const C0 = AT.sort;
    for (let i = shadows.length - 1; i >= 0; i--) { const s = shadows[i], k = s.k = Math.min(1, s.k + dt / 1.1), left = s.m.home < C0;
      s.g.position.set(s.x0 + (s.m.x - s.x0) * k, DEEP + 3.3 + S(k * PI) * 1.1 - k * 2.4, .3); s.g.scale.setScalar(1 + S(t * 14) * .15);
      if (k === 1) { scene.remove(s.g); shadows.splice(i, 1);
        Object.assign(s.m,
          { st: 'idle', hp: 3, tm: 1.4, spot: s.m.spot || s.m.home, home: C0 + (left ? -3.8 : 3.8), lo: C0 + (left ? -6.6 : 1.4),
            hi: C0 + (left ? -1.6 : 6.4) });
        fx.djump(s.m.x, DEEP + .4); snd('curse'); } }
    if (spread === 1 && !shadows.length) spread = 2;
    if (spread === 2 && !wave && crowd.every(m => m.st === 'pure')) { spread = 3; later(.9, () => { spread = 0; sortWave(sortN); }); }
    for (const m of crowd) { m.z += ((m.st === 'pure' ? -1.7 : 0) - m.z) * Math.min(1, dt * 4); if (m.st === 'pure' && m.spot) m.home = m.spot;
      if (m.st === 'pure') m.x += (m.home - m.x) * Math.min(1, dt * 1.5); } }

  /* ── จดหมายใบใหญ่: ยืนบนเลขไหน ไฟฉายส่องบรรทัดนั้น กด J ชี้จุดหลอก ภูตแสงทำบรรทัดแรกให้ดู ผิดไม่เสียอะไร ── */
  const LN = TX.mail.lines, DX = 2.5, X4 = LN.map((l, i) => AT.post + (i - 1.5) * DX), NUM = ['#2f9fe8', '#f08a24', '#3fb86a', '#a45cf0'],
    mail = { on: false, row: -1, got: LN.map(() => false), lock: true, hold: 0, shake: 0, beam: 0 };
  const mg = G(scene, AT.post, 3.62, -2.1); Clay.puff(mg, Clay.rrect(8.1, 4.5, .4), .14, .08, '#ffffff', 0, 0, -.16, 0, 0, 0, false);
  for (const d of [-1, 1]) Clay.cap(mg, .14, 4, '#e0a878', d * 3.4, -2.2, -.35);
  const lamp = B(mg, .24, mat('#ffe27a', { glow: .7 }), 0, 0, .3), lampG = Clay.glow(mg, 2.4, '#fff0a0', 0, 0, .35, .8),
    nMail = () => mail.got.filter(Boolean).length;
  const paper = W.board(mg, 7.9, 4.3, 0, 0, .02,
    (c, w, h) => { c.fillStyle = '#d8c4f2'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 60); c.fill(); c.fillStyle = '#fffdf6'; c.beginPath();
      c.roundRect(20, 20, w - 40, h - 40, 48); c.fill();
    LN.forEach((l, i) => { const y = 122 + i * 206, on = mail.row === i && mail.on && !mail.got[i], got = mail.got[i];
      if (on || got) { c.fillStyle = got ? '#ffe3e8' : '#fff0a8'; c.beginPath(); c.roundRect(38, y - 88, w - 76, 176, 40); c.fill();
        if (on) { c.strokeStyle = '#ffb400'; c.lineWidth = 9; c.stroke(); } }
      c.fillStyle = NUM[i]; c.beginPath(); c.arc(116, y, 50, 0, 7); c.fill(); W.txt(c, i + 1, 116, y + 5, 66, '#ffffff'); c.textAlign = 'left';
      const room = w - 250 - (got ? 370 : 0); c.font = '500 78px Mitr, sans-serif'; const px = Math.min(78, 78 * room / c.measureText(l.text).width);
      W.txt(c, l.text, 192, y + 4, px, '#33285c'); c.textAlign = 'center';
      if (got) { c.save(); c.translate(w - 212, y); c.rotate(-.05); c.fillStyle = '#ffffff'; c.strokeStyle = '#ff3b4e'; c.lineWidth = 9; c.beginPath();
        c.roundRect(-160, -52, 320, 104, 22); c.fill(); c.stroke(); W.txt(c, l.tag, 0, 5, 58, '#ff3b4e'); c.restore(); } }); });
  const spots = X4.map((x, i) => { const g = G(scene, x, 0, .35); lathe(g, [[0, 0], [.92, 0], [.98, .03], [.9, .07], [0, .075]], NUM[i]);
    tor(g, .98, .05, '#ffffff', 0, .05, 0, PI / 2);
    const n = W.board(g, .9, .9, 0, .5, .62,
      (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, w * .47, 0, 7); c.fill(); c.fillStyle = NUM[i]; c.beginPath();
        c.arc(w / 2, h / 2, w * .4, 0, 7); c.fill(); W.txt(c, i + 1, w / 2, h / 2 + 7, w * .6, '#ffffff'); });
    n.position.set(.78, .42, -1.05); return g; });
  const found = i => { mail.got[i] = true; mail.lock = true; const x = X4[i]; paper.draw(); fx.gem(x, 2.2, '#ff5f8f'); snd('stamp'); mail.shake = .25;
    if (nMail() < 3) { later(.8, () => { mail.lock = false; mail.hold = .4; }); return; }
    later(.5, () => snd('right')); later(1.4, () => { mail.on = false; paper.draw(); ui.talk(say.mailDone, () => L.talked = 'mail'); }); };
  const startMail = () => { Object.assign(mail, { on: true, lock: true, row: 0 }); snd('page');
    ui.talk(say.mail, () => { mail.row = 0; paper.draw(); later(1.1, () => found(0)); }); };
  targets.push({ solo: true, r: 9, get x() { return P.x; }, y: 1,
    on: () => mail.on && !mail.lock && !(mail.hold > 0) && mail.row >= 0 && !mail.got[mail.row] && !ui.talking && P.y < 1.5,
    hit() { const l = LN[mail.row]; fx.hit(X4[mail.row], 1.4, P.face); snd('press'); if (l.tag) { found(mail.row); return; } mail.shake = .5; mail.hold = .5;
      snd('wrong'); ui.toast(l.no, 3.2); } });
  function mailStep(dt) { mail.shake = Math.max(0, mail.shake - dt); if (!mail.on) return;
    if (mail.hold > 0 && (mail.hold > dt || !keys.has('a') && P.atk <= 0)) mail.hold -= dt; if (mail.lock) return;
    const d = X4.map(x => Math.abs(P.x - x)), i = d.indexOf(Math.min(...d)), r = d[i] < 1.2 ? i : -1;
    if (r !== mail.row) { mail.row = r; paper.draw(); if (r >= 0) snd('click'); } }

  // ── บอสวาฬเบ็ดทอง: หลบ > วาฬส่งจดหมาย 3 ใบ > ตีใบปลอมกลับไปโดนวาฬ (ไม่มีช่วงมึนให้รุมตี) ──
  const BX = AT.boss, LX = 148.6, XS = [BX - 13.2, BX - 9.4, BX - 5.6], ROUNDS = 3, WY = -.95, whale = Cast.make('whale');
  whale.root.position.set(BX, WY, -.4); scene.add(whale.root);
  const boss = { m: whale, phase: 'wait', round: 0, hp: 1, t: 0, st: 'idle', plan: [], shots: [], flash: 0, x: BX, y: 0, lift: 0, flood: null };
  /* wave = คลื่นน้ำไปตามพื้น, hook = เบ็ดตกในวงแดงตรงที่ยืน, geyser = น้ำพุพุ่งจากวงแดง 3 วง, flood = น้ำท่วมลาน ต้องขึ้นไปยืนบนฟอง */
  const PLAN = [['wave', 'hook', 'wave', 'hook'], ['geyser', 'wave', 'geyser'], ['flood', 'hook', 'flood']],
    PACE = [{ warn: .8, gap: 1.1, v: 5.4 }, { warn: .75, gap: 1.2, v: 6 }, { warn: .7, gap: 1.1, v: 6.2 }], pace = () => PACE[Math.min(ROUNDS - 1, boss.round)];
  const ring = (r, col = '#ff3f6a') => { const g = G(scene); tor(g, r, .07, mat(col, { glow: .6 }), 0, .05, 0, PI / 2);
    g.fillr = Clay.put(g, new T.CircleGeometry(r, 32), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .35, depthWrite: false }), 0, .04, 0,
      -PI / 2);
    g.fillr.castShadow = false; return g; };
  const sea = Clay.put(scene, new T.BoxGeometry(AT.brim - AT.arena + .1, 1, 6.2),
    new T.MeshStandardMaterial({ color: '#59c4f0', transparent: true, opacity: .62, depthWrite: false, roughness: .15 }), (AT.brim + AT.arena) / 2, 0, -2);
  sea.castShadow = sea.receiveShadow = false; sea.visible = false;
  targets.push({ get x() { return BX; }, y: 1, r: 2.3, ball: 1.6, on: () => ['dodge', 'mail'].includes(boss.phase) && !ui.talking,
    hit() { fx.djump(BX - 1.8, 1.4); snd('block'); ui.toast(say.guard); } });
  const calmDown = () => { boss.shots.forEach(s => scene.remove(s.g)); boss.shots = []; Object.assign(boss, { next: null, flood: null }); sea.visible = false;
    W.raft(false); };
  function startRound() { calmDown(); clearWave(); wrongN = 0;
    Object.assign(boss, { phase: 'dodge', hp: 1, t: 1.2, plan: [...PLAN[boss.round]], st: 'idle' }); if (boss.round) berry.set(BX - 13 + Math.random() * 3); }
  function angry() { Object.assign(boss, { phase: 'dodge', st: 'attack', t: 1.4, next: null, plan: [...PLAN[boss.round]] }); snd('laugh'); fx.warn(BX - 4, 0); }
  function whaleHit() { boss.flash = .5; boss.st = 'hurt'; boss.hp = 0; fx.hit(BX - 1, 1.4, 1, true); fx.slam(BX - 2.6, 0); fx.splash(BX, -1); snd('king');
    snd('thud'); }
  function nextRound() { boss.round++;
    if (boss.round < ROUNDS) { ui.toast(say.weak.replace('{n}', ROUNDS - boss.round)); snd('gem'); startRound(); save(); return; }
    calmDown(); boss.phase = 'end'; boss.st = 'pure'; boss.t = 1.6; fx.purify(BX, 0); fx.win(BX - 6, 1); snd('purify'); snd('fanfare'); P.cheer = 3; }
  const berry = (() => { const g = W.heals[0].clone(); scene.add(g); g.visible = false; W.heals.push(g);
    return { g, set(x) { g.position.set(x, .85, 0); g.visible = true; fx.star(x, .9); } }; })();
  // จดหมายปลอมลอยกลับไปโดนวาฬ
  const sendBack = (b, then) => { b.film.visible = false; snd('pop'); snd('swing'); b.btns.forEach(q => q.g.visible = false);
    b.fly = { t: 0, x: b.g.position.x, then }; };
  // ภูตแสงตีให้ดู 1 ครั้งก่อนเริ่มรอบแรก (ยังไม่นับ)
  function demo1() { boss.phase = 'demo'; const [ch, by, text] = [2, 'ปิงปอง', 'ขอ*รหัสผ่าน*หน่อย']; wave = { demo: true, lock: true, part: 1 };
    place(bubbles[1], { ch, by, text, hint: true }, BX - 2, 0, 1); bubbles[1].to = XS[1]; snd('page');
    later(1.9,
      () => { const b = bubbles[1], x = b.g.position.x; b.btn.press(); snd('press'); fx.star(x, 1.6); fx.hit(x, 1.6, 1, true); b.set('stamp');
        sendBack(b, () => { whaleHit(); later(1.2, startRound); }); }); }
  function fire(kind) { const lim = x => Math.max(LX + 1.2, Math.min(AT.brim - 1.6, x));
    if (kind === 'wave') { const g = G(scene, AT.brim - .8, 0, 0);
      [['#2f8fe0', .75], ['#5fc0f2', .52], ['#e2f8ff', .3]].forEach(([c, r]) => tor(g, r, .1, mat(c, { glow: .3 }), 0, 0, 0, 0, 0, 0, PI));
      boss.shots.push({ kind, g, x: g.position.x, v: pace().v }); snd('wave'); }
    if (kind === 'hook') { const x = lim(P.x), g = ring(1.25); g.position.x = x; const h = G(g, 0, 11, 0), au = mat('#ffc02e', { rough: .25, metal: .3 });
      Clay.tube(h, [[0, 1.5, 0], [0, .7, 0], [-.16, .2, 0], [-.66, .16, 0], [-.82, .75, 0]], .15, au);
      lathe(h, [[0, 0], [.26, .05], [0, .5]], au, -.82, .72, 0); Clay.cap(h, .03, 12, '#ffffff', 0, 7.5, 0); Clay.bake(h);
      boss.shots.push({ kind, g, h, x, t: 0 }); snd('drop'); }
    if (kind === 'geyser') { const a = lim(P.x), xs = [a, lim(a - 3.5), lim(a + 3.5)].filter((x, i, l) => l.findIndex(q => Math.abs(q - x) < 2) === i);
      xs.forEach(x => { const g = ring(1); g.position.x = x; const c = G(g);
        lathe(c, [[.62, 0], [.5, 1], [.55, 2.4], [.95, 3.1], [.6, 3.4], [0, 3.3]], mat('#7fd6ff', { op: .8, rough: .1 }));
      for (let i = 0; i < 6; i++) B(c, .2, '#ffffff', S(i * 2) * .7, 2.9 + i % 3 * .3, S(i) * .5); c.visible = false;
      boss.shots.push({ kind, g, c, x, t: 0 }); });
        snd('warn'); }
    if (kind === 'flood') { boss.flood = { t: 0 }; W.raft(true); RAFTX.forEach(x => fx.spawn(x, 1.6)); snd('spread'); } }
  const RAFTX = World3.RX, RISE = 2.5, HOLD = 3.2;
  function bossStep(dt, t, hurt) { const b = boss, rel = P.y; b.flash = Math.max(0, b.flash - dt);
    for (let i = b.shots.length - 1; i >= 0; i--) { const s = b.shots[i]; let dead = false; s.t += dt;
      if (s.kind === 'wave') { s.x -= s.v * dt; s.g.position.x = s.x; s.g.scale.setScalar(1 + S(t * 18) * .07);
        if (Math.abs(s.x - P.x) < .62 && rel < .75) hurt(s.x); dead = s.x < LX - 1.4; }
      if (s.kind === 'hook') { const w = s.t - 1.05, was = w - dt; s.g.fillr.scale.setScalar(Math.max(.05, Math.min(1, s.t / 1.05)));
        s.h.position.y = w < 0 ? 11 - Math.min(1, s.t) * 2.5 : w < .16 ? 8.5 * (1 - w / .16) : w < .6 ? 0 : (w - .6) * 16;
        if (w > .1 && w < .5 && Math.abs(s.x - P.x) < 1.2 && rel < 1.9) hurt(s.x); if (w >= .16 && was < .16) { fx.land(s.x, 0, true); snd('thud'); }
        dead = w > 1.2; }
      if (s.kind === 'geyser') { const w = s.t - 1.15; s.g.fillr.scale.setScalar(Math.max(.05, Math.min(1, s.t / 1.15)));
        if (w > 0 && !s.c.visible) { s.c.visible = true; snd('geyser'); fx.splash(s.x, .2); }
        if (w > 0) s.c.scale.set(1 + S(t * 30 + i) * .08, Math.max(.02, Math.min(1, w * 8) * Math.min(1, (1 - w) * 6)), 1);
        if (w > .04 && w < .85 && Math.abs(s.x - P.x) < .95 && rel < 2.9) hurt(s.x); dead = w > 1; }
      if (dead) { scene.remove(s.g); b.shots.splice(i, 1); } }
    // น้ำท่วม: เตือนด้วยน้ำตื้น ๆ RISE วินาที แล้วท่วมจริง HOLD วินาที
    if (b.flood) {
      const f = b.flood, w = (f.t += dt) - RISE, lv = w < 0 ? .1 + .28 * f.t / RISE : w < .5 ? .38 + w * 2 : w < HOLD ? 1.38 : 1.38 - (w - HOLD) * 2.4;
      sea.visible = lv > .02; sea.scale.y = Math.max(.02, lv); sea.position.y = lv / 2 + S(t * 3) * .03;
      if (w > .2 && w < HOLD && rel < 1) hurt(P.x + P.face * .2); if (w > 0 && w - dt <= 0) { snd('geyser'); fx.splash(P.x, .2); }
      if (lv <= 0) { b.flood = null; sea.visible = false; W.raft(false); } }
    if (b.phase === 'dodge') { b.t -= dt;
      if (b.next && b.t <= 0) { fire(b.next); b.t = b.next === 'flood' ? RISE + HOLD + 1 : b.next === 'geyser' ? 1.9 : pace().gap; b.next = null;
        b.st = 'attack'; }
      else if (b.t <= 0) {
        if (b.plan.length) { b.next = b.plan.shift(); b.st = 'warn'; snd('warn'); b.t = pace().warn; } else { b.st = 'idle';
          if (!b.shots.length && !b.flood && !timers.length) { b.phase = 'mail'; const type = TX.bossOrder[b.round];
        pose(type, 1, 0, () => { b.st = 'attack'; later(.5, () => b.st = 'idle'); ask(type, XS, 1, 3 + b.round, nextRound); }); } } } }
    if (b.phase === 'end' && (b.t -= dt) <= 0) { b.phase = 'done'; berry.g.visible = false; pong.root.position.set(BX - 8, 0, -1.1); mom.root.visible = true;
      fx.spawn(BX - 8, 0);
      ui.talk(say.bossEnd,
        () => { L.over = true; complete(); L.erase();
          const first = L.score.filter(v => v === 1).length, medal = Save.medalOf(first), isNew = Save.pass(3, medal); snd('unlock');
        ui.end({ medal, isNew, saved: friends.filter(m => m.st === 'pure').length, savedAll: friends.length, first, all: 6 }); }); } }
  // รับจดหมายจริง (กด E): ได้หัวใจ; รับใบปลอม = ผิด
  const take = b => { if (b.bad) { wrong(b, true); return; } b.on = false; b.set('ok'); b.film.visible = false; b.btn.g.visible = false; snd('pop');
    later(.35, () => { b.gone = .01; }); later(.8, () => { if (!b.on) b.g.visible = false; });
    const x = b.g.position.x; fx.gem(x, 2.6, '#7fe0b8'); if (P.hp < 5) { ui.flyHeart(project(x, 2.4, 0), P.hp); heal(1); snd('heal'); } else snd('gem'); };

  // ── ลำดับภารกิจ ──
  const heal = n => { if (P.hp < 5) { P.hp = Math.min(5, P.hp + n); ui.hp(P.hp, P.arm); } },
    open = id => now => { W.openGate(id, now); if (!now) snd('gate'); }, GX = [AT.sort - 3.9, AT.sort, AT.sort + 3.9],
    fight = x => mons.some(m => m.up && ['warn', 'attack'].includes(m.st) && near(m.x, 5));
  const sortWave = n => ask(n, GX, 0, n, () => { sortN = n + 1; save(); if (sortN < 3) introSort(); else { ui.toast(say.sortDone, 4.5); P.cheer = 2; } }),
    introSort = () => { if (sortN < 0) sortN = 0; pose(sortN, 0, sortN, () => sortWave(sortN)); };
  const quests = [
    { id: 'meet', gx: npcX.pong, done: () => L.talked === 'pong', apply: open('pong') },
    { id: 'bridge', gx: 50, done: () => P.x > 48.8 && P.ground && P.y > -.1 },
    { id: 'mail', gx: AT.post, tick() { if (!mail.on && !nMail() && P.ground && P.x > AT.post - 4.9 && !fight()) startMail(); },
      done: () => L.talked === 'mail', apply: now => { mail.got = LN.map(l => !!l.tag); mail.on = false; paper.draw(); open('mail')(now); } },
    { id: 'dive', gx: AT.pop + 2, done: () => P.x > AT.pop && P.ground && !P.swim },
    { id: 'sort', gx: AT.sort, n: () => [Math.max(0, sortN), 3],
      tick() {
        if (!wave && !spread && !ui.talking && P.ground && P.x > AT.sort - 5.4 && P.x < AT.sort + 8) {
          if (sortN < 0) { if (!fight()) ui.talk(say.sort, introSort); } else if (sortN < 3) introSort(); } },
      done: () => sortN === 3 && !ui.talking, apply: open('sort') },
    { id: 'rise', gx: AT.rise, done: () => P.x > AT.arena && P.ground && P.y > -.2 },
    { id: 'boss', gx: LX + 3,
      tick() { if (boss.phase === 'wait' && P.x > LX + 2 && P.ground) { boss.phase = 'intro'; if (boss.round) startRound(); else ui.talk(say.boss, demo1); } },
      done: () => false }
  ];
  function complete() { const q = quests[L.q]; if (!q) return; if (q.apply) q.apply(false); fx.star(P.x, P.y + 1.8); snd('quest'); L.q++; if (!L.over) save(); }
  const at = k => quests[L.q] && quests[L.q].id === k;

  // ── เริ่ม / โหลด / ล้มแล้วเริ่มที่จุดพัก ──
  const fell = { cp: -1, n: 0 }; let slips = 0;
  L.respawn = () => { const [x, y] = World3.cps[L.cp]; P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = 0; P.hp = 5; P.inv = 1.5; L.clear();
    if (fell.n >= 2 && fell.cp === L.cp && !P.arm) { P.arm = 1; ui.toast(Content.say.armor, 3.5); snd('unlock'); } ui.hp(5, P.arm); fx.spawn(P.x, P.y);
    snd('spawn');
    if (boss.phase !== 'done' && at('boss')) { calmDown(); clearWave(); timers.length = 0; wrongN = 0; berry.g.visible = false;
      Object.assign(boss, { phase: 'wait', hp: 1, st: 'idle' }); } };
  L.fell = harm => { if (P.kn > 0) { P.inv = 1.2; return; } P.inv = 1.5; fx.hurt(P.x, P.y); snd('hurt'); ui.toast(say.water); harm(); };
  // โดนเบ็ดหรือเม่นครบ 2 ครั้ง: เบ็ดพักนานขึ้น
  L.miss = k => { if (k === 'hook' && ++slips === 2) { W.ease.hook = true; later(1.6, () => { ui.toast(say.ease, 4); snd('unlock'); }); } };
  L.faint = () => { if (fell.cp !== L.cp) Object.assign(fell, { cp: L.cp, n: 0 }); fell.n++; L.down = 1.3; snd('faint'); ui.toast(Content.say.down, 3); };
  const zoneNow = () => zoneAt(P.x, P.y);
  L.star = i => { Save.star(3, i); hud(); const zs = Save.zones(3), here = zs.find(z => z.z === zoneNow()), left = zs.filter(z => z.left.length);
    if (!left.length) { P.cheer = 3; fx.win(P.x, P.y); snd('fanfare'); ui.toast(say.starAll, 4);
      if (L.hunt) later(2.2, () => { L.over = true; ui.end({ hunt: true, medal: Save.progress().medal[3] || 'bronze' }); }); } else if (L.hunt && here &&
        !here.left.length) {
        snd('unlock'); ui.toast(say.starZone.replace('{ช่วง}', here.name).replace('{ต่อไป}', left[0].name), 4); } };
  const startHunt = z => { L.hunt = true; W.calm = true; for (; L.q < quests.length; L.q++) if (quests[L.q].apply) quests[L.q].apply(true);
    friends.forEach(m => m.st = 'pure'); boss.phase = 'done'; boss.st = 'pure'; W.cps.forEach(c => c.on = true);
    const zs = Save.zones(3), q = zs.find(q => q.z === z && q.left.length) || zs.find(q => q.left.length) || zs[0],
      s = q.left.length ? World3.stars[q.left[0]][0] : 0;
    L.cp = World3.cps.reduce((n, c, i) => c[0] <= s + 1 ? i : n, 0); L.respawn(); };
  L.start = s => { W.townSign.visible = true; W.markStars(Save.own(3));
    if (s && s.hunt !== undefined) { startHunt(s.hunt); hud(); return; } // หน้าแรกซ่อนป้ายไว้ ไม่ให้ทับเมนู
    if (s && !s.done) { L.cp = W.cps[s.cp] ? s.cp : 0;
      if (Array.isArray(s.score) && s.score.length === 6) L.score = s.score.map(v => v === 1 || v === 0 ? v : null);
      if (s.masks > 0) sortN = Math.min(3, s.masks); boss.round = Math.min(ROUNDS - 1, s.round || 0);
      for (; L.q < Math.min(s.q, quests.length - 1); L.q++) if (quests[L.q].apply) quests[L.q].apply(true);
      (s.used || []).forEach((v, i) => { if (W.cps[i]) W.cps[i].used = !!v; });
      if (s.pure && s.pure.length === friends.length) s.pure.forEach((v, i) => { if (v) friends[i].st = 'pure'; });
      W.cps.forEach((c, i) => c.on = i <= L.cp); L.respawn(); } else ui.talk(say.intro); W.cps[0].on = true; hud(); };
  const hud = L.hud = () => { ui.hp(P.hp, P.arm); const n = Save.total(3); ui.stars(n.have, n.all); }; L.onPure = () => save();

  // ── กล่องของขวัญจริง: ฟาดแล้วเปิด บางกล่องมีหัวใจ ──
  const PIX = ['#ff7fb8', '#7fd8ff', '#ffd23f', '#b99cff'],
    boxHeart = W.boxes.map(b => { if (!b.heart) return null; const g = W.heals[0].clone(); g.visible = false; scene.add(g); W.heals.push(g); return g; });
  const openBox = (b, i) => { if (b.open) return; b.open = true; b.g.visible = false; const y = b.y + .7; fx.hit(b.x, y, P.face, true); snd('shatter');
    PIX.forEach((c, k) => later(k * .09, () => fx.gem(b.x - .6 + k * .4, y + .3 + k % 2 * .5, c))); snd('gem');
    if (boxHeart[i]) { boxHeart[i].position.set(b.x, b.y + .95, 0); boxHeart[i].visible = true; ui.toast(say.boxHeart, 3); } else ui.toast(say.box, 3); };
  W.boxes.forEach((b, i) => targets.push({ x: b.x, y: b.y + 1, r: 1.9, ball: .9, on: () => !b.open && Math.abs(P.y - b.y) < 3 && !ui.talking && !wave,
    hit: () => openBox(b, i) }));

  // ── กล้องและกำแพง ──
  L.quiet = () => !!wave || mail.on || P.swim; const atMail = () => at('mail') && mail.on && near(AT.post, 7);
  L.cam = () => boss.phase !== 'wait' && at('boss') || L.over && !L.hunt ? W.tall && wave ? [XS[1], 15.5, 1.4, 0] : [BX - 8, 17.6, 1.75, 0] :
    atMail() ? [AT.post, 16.4, 1.42, .55] : at('sort') && P.x > AT.sort - 6.2 && P.x < AT.sort + 7 ? [AT.sort, 15.5, 1.42, DEEP] : null;
  L.walls = ox => { for (const g of W.gates) if (!g.open && Math.abs(P.y - g.y) < 9 && ox < g.x && P.x > g.x - .5) { P.x = g.x - .5; P.vx = 0; }
    if (ox <= AT.roof - .7 && P.x > AT.roof - .7 && P.y > World3.CEIL - 1.55) { P.x = AT.roof - .7; P.vx = 0; } // เหนือน้ำบินข้ามหลังคาถ้ำไม่ได้ ต้องดำลงไป
    if (at('boss') && boss.phase !== 'wait') P.x = Math.max(LX, P.x); };

  // ── ดำน้ำ: ชนเบ็ดหรือเม่นทะเล ──
  function swimStep(hurt) { if (!P.swim || W.calm || P.inv > 0) return;
    const h = W.hooks.find(h => Math.abs(h.x - P.x) < .95 && P.y + 1.75 > h.tip + .15), u = W.urchins.find(u => Math.abs(u.x - P.x) < 1.2 && P.y + .2 < u.y);
    if (h || u) { hurt((h || u).x + (P.x === (h || u).x ? .1 : 0)); P.sv = h ? -3 : 3.4; wob = 1; L.miss('hook'); } }

  L.step = (dt, t, busy, hurt) => {
    const q = quests[L.q]; if (!busy) for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].s -= dt) <= 0) timers.splice(i, 1)[0].f();
    if (L.down > 0 && (L.down -= dt) <= 0) L.respawn();
    if (!busy) { if (q) { if (q.tick) q.tick(); if (q.done()) complete(); } if (at('boss') || boss.phase !== 'wait') bossStep(dt, t, hurt); spreadStep(dt, t);
      mailStep(dt); swimStep(hurt);
      for (const h of W.heals) if (h.visible && P.hp < 5 && Math.hypot(h.position.x - P.x, h.position.y - P.y - .8) < 1) { h.visible = false;
        fx.gem(h.position.x, h.position.y, '#ff5f7a'); ui.flyHeart(project(h.position.x, h.position.y, 0), P.hp); heal(1); snd('heal'); }
      W.cps.forEach((c, i) => {
        if (near(c.x, 1.1) && Math.abs(P.y - c.y) < .5 && P.ground && L.down <= 0 && (!c.on || i && P.hp < 5 && !c.used)) {
          const full = i && P.hp < 5 && !c.used; if (i) { fx.spawn(c.x, c.y); snd('checkpoint'); ui.toast(full ? Content.say.cpHeal : Content.say.cp); }
        c.on = true; if (full) { c.used = true; heal(5); } if (i > L.cp) L.cp = i; save(); } });
      if (wave && wave.hold > 0 && (wave.hold > dt || !keys.has('a') && P.atk <= 0)) wave.hold -= dt; let best = null;
      for (const b of bubbles) if (b.tg.on() && Math.abs(P.y - b.g.position.y) < 3) { const d = Math.abs(b.g.position.x - P.x);
        if (d < b.tg.r && (!best || d < best[1])) best = [b, d]; }
      if (wave && !wave.lock) bubbles.forEach(b => { const n = best && best[0] === b ? 'near' : ''; if (b.on) b.set(n); b.dim = best && !n; });
      if (best && wave.part && L.use) take(best[0]); }
    bubbles.forEach(b => { if (!b.g.visible) return; const p = b.g.position; if (b.to !== undefined && !b.fly) p.x += (b.to - p.x) * Math.min(1, dt * 5);
      b.pop = Math.min(1, b.pop + dt * 4); b.shake = Math.max(0, b.shake - dt); if (b.gone) b.gone = Math.min(1, b.gone + dt * 3);
      if (b.pop < .1) b.film.visible = true;
      if (b.fly && !busy) { const f = b.fly, k = f.t = Math.min(1, f.t + dt / .75); p.set(f.x + (BX - 1 - f.x) * k, S(k * PI) * 1.4 - k * 2.3, -.2);
        if (k === 1) { b.fly = null; b.g.visible = false; b.on = false; f.then(); } }
      const f = ['near', 'stamp'].includes(b.st) || b.st === 'ok' && wave && wave.lock; b.hot += ((f ? 1 : 0) - b.hot) * Math.min(1, dt * 10);
      b.fade += ((b.dim && !f ? 0 : 1) - b.fade) * Math.min(1, dt * 10); b.g.scale.setScalar((.2 + .8 * b.pop) * (b.fly ? 1 - b.fly.t * .45 : 1));
      b.card.scale.setScalar((1 + b.hot * .07) * (1 - b.gone) + .001);
      b.card.rotation.z = S(b.shake * 40) * b.shake * .25 + b.gone * 2 - (b.fly ? b.fly.t * 6.3 : 0);
      b.card.position.set(0, 3.3 + b.hot * .04 + S(t * 2 + b.i * 2) * .04, b.hot * .25); b.film.position.y = 3.05 + S(t * 2 + b.i * 2) * .04;
      const s = S(t * 2.6 + b.i) * .03; b.film.scale.set(2.02 * (1 + s), 1.98 * (1 - s), 1);
      for (const q of [b.m, b.btn.label]) q.material.color.setRGB(.56 + .44 * b.fade, .56 + .44 * b.fade, .66 + .34 * b.fade); b.btn.tick(dt); });
    // จดหมายใบใหญ่ ไฟฉาย และเลขบนพื้น
    mg.rotation.z = S(mail.shake * 40) * mail.shake * .05; const beam = mail.on && mail.row >= 0 && !mail.got[mail.row]; lamp.visible = lampG.visible = beam;
    if (beam) { const y = 1.54 - mail.row * 1.03, k = Math.min(1, dt * 9); lamp.position.y += (y - lamp.position.y) * k;
      lamp.position.x += (-3.95 - lamp.position.x) * k; lampG.position.copy(lamp.position); }
    spots.forEach((g, i) => { g.visible = near(AT.post, 24); const k = mail.on && mail.row === i ? 1.1 : 1; g.scale.x += (k - g.scale.x) * .2;
      g.scale.z = g.scale.x; });
    // ฟองรอบตัวลิ่นลิ่น: ใหญ่ตอนดำน้ำ เล็กครอบหัวตอนเดินใต้น้ำ
    wob = Math.max(0, wob - dt * 1.4); shell.visible = !!P.swim; helm.visible = !P.swim && P.y < -2.2 && P.x > AT.shore;
    const wb = S(t * 22) * wob * .12 + S(t * 3) * .03; shell.position.set(P.x, P.y + .78, .8); shell.scale.set(1.35 * (1 + wb), 1.35 * (1 - wb), 1);
    helm.position.set(P.x + P.face * .06, P.y + 1.12, .75);
    // ปิงปองและแม่
    const ending = boss.phase === 'done' && !L.hunt; pong.root.visible = ending || P.x < 26;
    if (pong.root.visible) { pong.tick(t, dt, ending ? 1 : L.q ? .3 : 0);
      pong.root.rotation.y = ending ? .3 : Math.max(-.7, Math.min(.7, (P.x - npcX.pong) * .25)); pong.face.mood(L.q || ending ? 'cute' : 'hurt'); }
    if (mom.root.visible) { mom.tick(t, dt, .4); mom.root.rotation.y = .35; mom.face.mood('happy'); }
    const sel = wave && !wave.lock && !ui.talking && bubbles.find(b => b.on && b.st === 'near');
    if (near(npcX.pong, 1.9) && !busy && !L.hunt) { const v = project(npcX.pong, 2.4, -.95); ui.prompt({ x: v[0], y: v[1], text: '[E] คุย' });
      if (L.use) ui.talk(L.q ? say.pongWait : say.pong, () => L.talked = 'pong'); }
    else if (sel && wave.part && !busy) { const v = project(sel.g.position.x, -.55, 1.2);
      ui.prompt({ x: v[0], y: v[1], text: GL.take, act: 'รับ' }); } else ui.prompt(null);
      L.use = false;
    // วาฬ: ลอยอยู่ในน้ำขวาลาน
    whale.root.visible = P.x > AT.rise - 6 && P.y > -8;
    if (whale.root.visible) { whale.root.rotation.y = boss.st === 'pure' ? -.25 : -.55;
      whale.root.position.set(BX + (boss.flash > 0 ? S(t * 60) * .15 : 0), WY + S(t * 1.6) * .12, -.4); whale.tick(t, boss.st); }
    if (boss.st === 'hurt' && boss.flash <= 0 && boss.phase !== 'mail') boss.st = 'idle';
    ui.boss(at('boss') && !['wait', 'intro', 'demo'].includes(boss.phase) ? { left: Math.max(0, ROUNDS - boss.round - 1 + boss.hp), stun: 0, shield: false } :
      null);
    // เป้าหมาย คำใบ้ แถบความคืบหน้า
    let g = null, hint = '', gx = 0; if (q) { g = GL[q.id]; gx = q.gx; hint = g && g[1];
      if (q.id === 'boss') { const ph = boss.phase; g = ph === 'dodge' ? GL.dodge : ph === 'wait' ? GL.enter : ph === 'mail' || ph === 'demo' ? [''] : null;
        hint = ph === 'dodge' ? TX.bossTips[boss.round] : ph === 'demo' ? GL.demo : ph === 'mail' && wave ? GL.mailHint : ''; }
      else if (q.id === 'sort' && spread) { g = GL.spread;
        hint = g[1]; } else if (wave) { g = ['']; hint = GL.pickHint; } else if (q.id === 'mail' && mail.on) { g = ['']; hint = nMail() ? TX.mail.how : ''; }
      const m = !wave && !mail.on && !P.swim && q.id !== 'boss' &&
        mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && near(m.x, m.id === 'gift' ? 7.5 : 6.5) &&
          Math.abs(m.y0 - P.y) < 4).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0],
        box = W.boxes.some(b => !b.open && near(b.x, 2.4) && Math.abs(b.y - P.y) < 1);
      const tip = wave || mail.on || q.id === 'boss' && boss.phase !== 'wait' ? '' :
        P.swim ?
          P.x < AT.roof ? 'dive' :
            W.urchins.some(u => u.x - P.x > -.6 && u.x - P.x < 4.6) ? 'urchin' : W.hooks.some(h => h.x - P.x > -.6 && h.x - P.x < 4.2) ? 'hook' : 'dive' :
          m && ui.tip(m.id, m.i) ? m.id : box ? 'box' : q.id === 'bridge' && (P.x > 18.6 && P.x < 26 || P.x > 34.8 && P.x < 48.5) ? 'bubble' : '';
      if (tip) hint = TX.tips[tip]; }
    const asking = !!wave && !wave.demo && !wave.lock && !ui.talking, row = mail.on && !mail.lock && !ui.talking && mail.row >= 0;
    ui.pick(sel ? { by: quoteOf(sel).by, text: sel.text, hint: sel.hint } : row ? { by: `บรรทัดที่ ${mail.row + 1}`, text: LN[mail.row].text } : null);
    ui.banner(asking ? { n: wave.part ? `รอบ ${boss.round + 1}/${ROUNDS}` : `ข้อ ${wave.id + 1}/3`, text: TX.types[wave.type].ask, low: wave.part } :
      mail.on && !ui.talking ? { n: `${TX.mail.count} ${nMail()}/3`, text: TX.mail.ask, low: false } : null);
    W.plazaSign.visible = !(wave && !wave.part);
    if (g && g[0]) { const n = q.n && q.n();
      ui.goal(g[0] + (n && !spread ? ` ${n[0]}/${n[1]}` : ''),
        !(q.id === 'boss' && boss.phase !== 'wait') && !spread && Math.abs(gx - P.x) > 2.5 ? Math.sign(gx - P.x) : 0); } else ui.goal('');
    if (L.hunt && !L.over) {
      const zs = Save.zones(3), z0 = zoneNow(),
        h = zs.find(q => q.z === z0 && q.left.length) || zs.filter(q => q.left.length).sort((a, b) => Math.abs(a.z - z0) - Math.abs(b.z - z0) || b.z - a.z)[0];
      if (h) { const x = h.left.map(i => World3.stars[i][0]).sort((a, b) => Math.abs(a - P.x) - Math.abs(b - P.x))[0];
        ui.goal(`${h.name} ★ ${h.have}/${h.all}`, Math.abs(x - P.x) > 1.5 ? Math.sign(x - P.x) : 0); hint = Content.starHint;
        if (P.swim) hint = TX.tips.dive; } }
    ui.hint(hint); ui.zone(zoneNow());
  };
  L.music = () => L.over ? 'win' : at('boss') && !['wait', 'done'].includes(boss.phase) ? 'boss' : mail.on || wave && !wave.part ? 'news' : 'lake';
  Object.defineProperties(L, { wrongN: { get: () => wrongN }, spread: { get: () => spread }, wave: { get: () => wave } });
  return Object.assign(L, { crowd, boss, bubbles, quests, fire, mail, X4, XS, LX });
}
