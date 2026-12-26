/* ด่าน 4 ถ้ำผลึกสายรุ้ง: หมุนแสง ห้อง 3 ห้องที่เลือกเข้าก่อนหลังได้ โจทย์ในโถง บอสมังกรผลึกปลอม และการบันทึก
   โครงเดียวกับ level3.js: quests เรียงตามลำดับ, apply(now) คือผลที่ค้างอยู่ในฉาก ใช้ซ้ำตอนโหลดเกม
   rs[ห้อง] = 0 ยังไม่ได้แสง | 1 ได้แสงแล้ว รอตอบโจทย์ในโถง | 2 ตอบถูกแล้ว */
function makeLevel4({ scene, W, P, fx, mons, ui, project, epic }) {
  const { T, G, B, tor, cap, puff, rrect, crystal, glow, mat } = Clay, S = Math.sin, PI = Math.PI, TX = Content4, GL = TX.goal, XP = TX.explain, say = TX.say,
    KEY = 'linlin-level4', snd = Sound.play, { AT, REG, ROOMS, KEY: HK, WIRE, PIC, regOf, zoneAt, npcX } = World4,
    near = (x, r) => Math.abs(P.x - x) < r, cl = (v, a, b) => Math.max(a, Math.min(b, v)), friends = mons.filter(m => !m.extra),
      crowd = mons.filter(m => m.extra),
    timers = [], later = (s, f) => timers.push({ s, f }),
    shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; },
    plain = s => s.replace(/\*/g, '').replace(/\|/g, ' '), marked = (s, on) => s.replace(/\*([^*]+)\*/g, on ? '<u>$1</u>' : '$1');
  const targets = [], rs = [0, 0, 0], L = { targets, rs, cp: 0, q: 0, score: Array(6).fill(null), down: 0, over: false, gems: [] },
    aid = makeAid({ scene, P, fx, ui, project }, TX.aidTips);
  let reg = 0, wave = null, wrongN = 0, spread = 0, miss = 0, greeted = false; // miss = ทำผิดในห้องนี้กี่ครั้ง

  // ── บันทึกเกม: ระหว่างอยู่ในห้องยังไม่จำ กลับมาแล้วเริ่มที่โถง ──
  const read = () => { try { const s = JSON.parse(Boot.get(KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } };
  const save = () => { if (L.hunt) return;
    Boot.set(KEY,
      JSON.stringify({ v: 1, cp: L.cp > 1 && L.cp < 5 ? 1 : L.cp, q: L.q, round: boss.round, score: L.score, rooms: rs, used: W.cps.map(c => c.used ? 1 : 0),
      pure: friends.map(m => m.st === 'pure' ? 1 : 0), done: false })); };
  L.saved = read; L.erase = () => Save.erase(4);

  const peb = W.pebble(); peb.root.position.set(npcX.pebble, 0, -.95); peb.root.scale.setScalar(1.15); scene.add(peb.root);

  // ── ลำแสง: เส้นหักมุมตามจุดที่ให้มา ──
  const cyl = new T.CylinderGeometry(1, 1, 1, 10),
    beam = col => { const g = G(scene), segs = [], M = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o,
      depthWrite: false, fog: false }), core = M('#ffffff', .95), halo = M(col, .45), tip = glow(g, 1.6, col, 0, 0, .1, .9); g.visible = false;
    const seg = i => segs[i] || (segs[i] = [halo, core].map(m => W.flat(Clay.put(g, cyl, m, 0, 0, 0))));
    return { g, set(pts, w = .1, op = 1, z = -.5) { g.visible = !!pts; if (!pts) return; halo.opacity = .45 * op; core.opacity = .95 * op;
      for (let i = 0; i < Math.max(segs.length, pts.length - 1); i++) { const s = seg(i), a = pts[i], b = pts[i + 1]; s.forEach(m => m.visible = !!(a && b));
        if (!a || !b) continue;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        s.forEach((m, k) => { m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z + k * .02); m.rotation.z = Math.atan2(dy, dx) - PI / 2;
          m.scale.set(k ? w * .42 : w, Math.hypot(dx, dy) + w * .6, k ? w * .42 : w); }); }
      const e = pts[pts.length - 1]; tip.position.set(e[0], e[1], z + .15); tip.scale.setScalar(w * 13); } }; };

  /* ── เครื่องหมุนแสง (ปากถ้ำและโถง): โคมพร้อมปุ่มแดง > ผลึกหมุนได้ > ป้าย 3 ป้าย ──
     กด J ที่ผลึก = หมุนไปป้ายถัดไป, กด J ที่ปุ่มแดง = ยิงแสง (ยืนยัน) จึงไม่ตอบผิดเพราะเผลอกด */
  const RIM = { '': '#c9b6e8', aim: '#ffb400', ok: '#2fbf66', bad: '#ff3b4e' }, SY = [3.95, 2.7, 1.45], LY = 2.35;
  const machine = ([lx, cx, sx], done) => {
    const g = G(scene, 0, 0, -.75), m = { on: false, lock: false, dir: 0, opts: ['', '', ''], st: ['', '', ''], shoot: 0, spin: 0, lx, cx, sx };
    cap(g, .13, LY - .3, '#c9b6f0', lx, LY / 2, -.1); B(g, .42, '#7a4fd0', lx, LY, -.1); B(g, .3, mat('#fff3a0', { glow: .6 }), lx + .2, LY, .05);
    tor(g, .36, .08, '#ffffff', lx + .2, LY, 0, 0, PI / 2);
    cap(g, .13, LY - .8, '#c9b6f0', cx, LY / 2 - .25, -.1); tor(g, .62, .07, '#ffd23f', cx, LY, -.15); B(g, .3, '#7a4fd0', cx, .14, 0, 1.6, .5, 1);
    for (const d of [-2.45, 2.45]) cap(g, .09, 4.9, '#c9b6f0', sx + d, 2.5, -.5); Clay.bake(g);
    m.btn = W.button(g, 1.9, 1.05, TX.fire); m.btn.g.position.set(lx, 1.05, .35); const c = m.gem = G(g, cx, LY, 0); crystal(c, .66, '#7fe6ff', 0, 0, 0);
    m.ring = glow(g, 2.6, '#fff27a', cx, LY, -.3, 0);
    m.signs = SY.map((y, i) => W.board(g, 4.7, 1.1, sx, y, -.2,
      (k, w, h) => { const st = m.st[i]; W.panel(k, w, h, st === 'ok' ? '#e6ffef' : st === 'bad' ? '#fff0f2' : st === 'aim' ? '#fff8dc' : '#ffffff', RIM[st]);
      const s = m.opts[i]; let px = 92; k.font = `500 ${px}px Mitr, sans-serif`; px = Math.min(px, px * (w - 90) / Math.max(1, k.measureText(s).width));
      W.txt(k, s, w / 2, h / 2 + 5, px, '#33285c'); if (m.cut === i && m.on) aid.cutDraw(k, w, h); }));
    m.beam = beam('#ffd23f'); m.pts = () => [[lx + .3, LY], [cx, LY], [sx - 2.3, SY[m.dir]]];
    m.look = (st = 'aim') => { m.st = m.st.map((v, i) => i === m.dir && m.on ? st : ''); m.signs.forEach(s => s.draw()); };
    m.load = (opts, dir) => { Object.assign(m, { opts, dir, on: true, lock: false, cut: -1 }); m.look(); snd('page'); };
    const live = () => m.on && !m.lock && !ui.talking && P.y < 1.5;
    targets.push({ solo: true, get x() { return cx; }, y: 1, r: 1.6, ball: .8, on: live,
      hit() { m.dir = (m.dir + 1) % 3; if (m.dir === m.cut) m.dir = (m.dir + 1) % 3; m.spin = 1; m.look(); snd('swing'); fx.star(cx, LY); } },
      { solo: true, get x() { return lx; }, y: 1, r: 1.6, ball: .8, on: live,
        hit() { m.lock = true; m.shoot = 1.3; m.btn.press(); snd('press'); snd('shoot'); later(.7, () => done(m)); } });
    m.tick = (dt, t) => { g.visible = near((lx + sx) / 2, 26); m.shoot = Math.max(0, m.shoot - dt); m.spin = Math.max(0, m.spin - dt * 3); m.btn.tick(dt);
      m.btn.set(live() && near(lx, 1.6));
      const a = Math.atan2(SY[m.dir] - LY, sx - 2.3 - cx) - PI / 2; c.rotation.z += (a - c.rotation.z) * Math.min(1, dt * 12); c.rotation.y = 0;
      c.scale.setScalar(1 + S(m.spin * PI) * .25);
      m.ring.material.opacity = live() ? .5 + S(t * 5) * .3 : 0; const on = g.visible && (m.on || m.keep);
      m.beam.set(on ? m.pts() : null, m.shoot > 0 ? .26 + S(t * 50) * .03 : m.keep ? .13 : .07, m.shoot > 0 || m.keep ? 1 : .55, -.55); };
    return m; };
  const m0 = machine(AT.mach[0],
    m => {
      if (m.dir === TX.train.ok) { m.look('ok'); m.keep = true; m.on = false; W.bridge(true); snd('bridge'); ui.toast(TX.train.done, 3); L.lit = true;
        P.cheer = 1.4; }
    else { m.look('bad'); snd('locked'); ui.toast(TX.train.miss, 3); later(.8, () => { m.lock = false; m.look(); }); } });
  const m1 = machine(AT.mach[1], m => judge(m.ids[m.dir], AT.mach[1][2]));

  // ── โจทย์ "แบบนี้เรียกว่าอะไร" ใช้ทั้งโถงและบอส ──
  const next = {}, ACT = TX.acts, lawOf = a => a.law ? TX.lawTail.replace('{มาตรา}', a.law) : TX.crime;
  function ask(type) { const set = next[type] === undefined ? Math.random() * 2 | 0 : next[type]; next[type] = 1 - set;
    const q = TX.asks[type][set], ids = shuffle([type, ...q.no]);
    wave = { type, text: q.text, ids, lock: true, boss: type > 2 }; const go = () => { if (!wave) return; wave.lock = false;
      if (wave.boss) { picks.forEach((c, i) => c.put(ids[i])); if (wrongN >= 3) { const c = picks.find(c => c.id !== type); aid.cut(c); c.on = false; }
        snd('page'); } else { m1.ids = ids; m1.keep = false;
        m1.load(ids.map(i => ACT[i].name), (ids.indexOf(type) + 1 + (Math.random() * 2 | 0)) % 3);
        if (wrongN >= 3) { m1.cut = 3 - m1.dir - ids.indexOf(type); m1.look(); } } };
    if (wave.boss) { ui.talk([['มังกรผลึกปลอม', plain(q.text) + TX.bragEnd], ...boss.round ? [] : [say.brag]], go); return; }
    ui.ask({ n: `โจทย์ข้อ ${rs.filter(v => v === 2).length + 1} จาก 3`, text: plain(q.text) + `<br>${TX.askTitle}`, how: TX.askHow }, go); }
  const loseHeart = () => {
    if (P.arm || P.hp > 1) { if (P.arm) P.arm = 0; else P.hp--; ui.hp(P.hp, P.arm); fx.hurt(P.x, P.y); snd('hurt'); } }; // ตอบผิดไม่ทำให้หัวใจดวงสุดท้ายหาย
  const quote = () => ({ by: wave.boss ? TX.brag : TX.event, text: plain(wave.text) });
  function judge(id, x) { const w = wave, a = ACT[w.type], ok = id === w.type, n = w.type; w.lock = true;
    if (ok) { if (L.score[n] === null) L.score[n] = 1; const why = `เรียกว่า <b>${a.name}</b> คือ${a.what} ${lawOf(a)}`;
      if (w.boss) { picks.forEach(c => c.end(c.id === n ? 'ok' : '')); snd('right'); boss.st = 'warn';
        later(.5, () => { const c = picks.find(c => c.id === n); picks.forEach(c => c.hide()); fly.go(c, a.name, () => startRoute(why)); });
        return; }
      m1.look('ok'); snd('right'); fx.gem(x, 3, ROOMS[n].col);
      later(.7,
        () => ui.explain({ ok: true, head: XP.right, ...quote(), why },
          () => { wave = null; wrongN = 0; m1.on = false; m1.look(); rs[n] = 2; W.doors[n].set(true); P.cheer = 1.6; snd('gem'); save();
        if (rs.every(v => v === 2)) { ui.toast(say.lair, 4); snd('fanfare'); } })); return; }
    L.score[n] = 0; wrongN++; const heart = wrongN >= 2 && (P.arm || P.hp > 1), notes = [w.boss ? XP.king : XP.spread]; if (heart) notes.push(XP.heart);
    notes.push(...aid.notes(wrongN));
    if (w.boss) picks.find(c => c.id === id).end('bad'); else m1.look('bad');
    later(.7,
      () => { snd('wrong');
        ui.explain({ ok: false, head: XP.wrong, ...quote(), why: `<b>${ACT[id].name}</b> คือ${ACT[id].what}`, notes },
          () => { if (heart) loseHeart(); wave = null;
      if (w.boss) { picks.forEach(c => c.hide()); angry(); return; } m1.on = false; m1.look(); spread = 1; ui.toast(TX.spreadToast, 3); snd('spread');
      crowd.slice(0, Math.min(2, wrongN)).forEach(m => shadows.push({ m, k: 0, x0: x, g: shadowBall() })); save(); }); }); }
  const shadows = [],
    shadowBall = () => { const g = G(scene); B(g, .3, mat('#8a4fe0', { glow: .3 }), 0, 0, 0); glow(g, 2, '#a45cf0', 0, 0, -.1, .8); return g; };
  function spreadStep(dt, t) { const C0 = AT.mach[1][1];
    for (let i = shadows.length - 1; i >= 0; i--) { const s = shadows[i], k = s.k = Math.min(1, s.k + dt / 1.1), left = s.m.home < C0;
      s.g.position.set(s.x0 + (s.m.x - s.x0) * k, 3.3 + S(k * PI) * 1.1 - k * 2.4, .3); s.g.scale.setScalar(1 + S(t * 14) * .15);
      if (k === 1) { scene.remove(s.g); shadows.splice(i, 1);
        Object.assign(s.m, { st: 'idle', hp: 3, tm: 1.4, spot: s.m.spot || s.m.home, home: C0 + (left ? -3.8 : 3.8),
        lo: C0 + (left ? -6.6 : 1.4), hi: C0 + (left ? -1.6 : 6.4) }); fx.djump(s.m.x, .4); snd('curse'); } }
    if (spread === 1 && !shadows.length) spread = 2;
    if (spread === 2 && !wave && crowd.every(m => m.st === 'pure')) { spread = 3; later(.9, () => { spread = 0; }); }
    for (const m of crowd) { m.z += ((m.st === 'pure' ? -1.7 : 0) - m.z) * Math.min(1, dt * 4); if (m.st === 'pure' && m.spot) m.home = m.spot;
      if (m.st === 'pure') m.x += (m.home - m.x) * Math.min(1, dt * 1.5); } }

  // ── เข้าออกห้อง ──
  const fight = () => mons.some(m => m.up && ['warn', 'attack'].includes(m.st) && near(m.x, 5));
  const move = (x, cp) => { P.x = P.safe = x; P.y = P.safeY = 0; P.vx = P.vy = P.dodge = P.atk = 0; P.inv = Math.max(P.inv, .4); reg = World4.reg = regOf(x);
    L.snap = true; L.clear();
    if (cp) { L.cp = cp; W.cps[cp].on = true; } ui.fade(); snd('gate'); };
  const enter = r => { move(REG[r + 1].x0 + 2.4, r + 2); P.face = 1; miss = 0;
    if (!L.hunt && !rs[r] && !L['seen' + r]) { L['seen' + r] = true; ui.talk(say[ROOMS[r].id]); } };
  const leave = () => { const r = reg - 1; move(rs[r] === 1 ? AT.mach[1][0] - 1.4 : ROOMS[r].door, 1); save(); };
  // แสงที่ได้คืนเมื่อทำภารกิจในห้องครบ
  const lightG = G(scene); crystal(lightG, .62, '#ffffff', 0, 0, 0); const lightGlow = glow(lightG, 3.6, '#ffffff', 0, 0, -.2, .9); lightG.visible = false;
  const prize = { on: false, x: 0, t: 0 },
    finish = () => { const r = reg - 1; Object.assign(prize, { on: true, t: 0, x: cl(P.x + 2, REG[reg].x0 + 3, REG[reg].x1 - .8) });
    lightG.children[0].material = mat(ROOMS[r].col, { rough: .1, glow: .4 }); lightGlow.material.color.set(ROOMS[r].col); fx.gem(prize.x, 1.4, ROOMS[r].col);
    snd('unlock'); };
  const oops = text => { miss++; snd('locked'); ui.toast(text, 3.4); };

  // ห้องกุญแจ: คืนกุญแจให้ถูกบ้าน และเอาป้ายบอกรหัสออก
  const bats = friends.filter(m => m.id === 'bat'),
    keys = Object.entries(HK.hold).map(([b, h]) => { const [, kind, col] = HK.houses[h], g = G(scene), k = { bat: bats[+b], h, st: 0, g, x: 0, y: 1 };
    tor(g, .24, .075, col, 0, .28, 0); cap(g, .07, .5, col, 0, -.24, 0); for (const y of [-.32, -.5]) cap(g, .055, .14, col, .13, y, 0, 0, 0, PI / 2);
    Clay.bake(g);
    glow(g, 1.9, '#fff27a', 0, 0, -.2, .7);
    W.board(g, .8, .8, 0, .78, .1,
      (c, w, h2) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h2 / 2, 76, 0, 7); c.fill(); W.sym(c, kind, w / 2, h2 / 2, 48, col); });
    g.visible = false; return k; }); // st: 0 อยู่กับค้างคาว 1 ตกอยู่ 2 ถืออยู่ 3 คืนแล้ว
  const held = () => keys.find(k => k.st === 2);
  const post = { on: true, k: 0, g: G(scene, HK.poster, 0, -1.5) }; cap(post.g, .1, 2.6, '#c98a50', 0, 1.3, -.1);
  W.board(post.g, 2.5, 1.35, 0, 2.6, .1,
    (c, w, h) => { W.panel(c, w, h, '#fff6d8', '#e0a83a'); W.txt(c, TX.key.poster[0], w / 2, 82, 60, '#7a4a10');
      W.txt(c, TX.key.poster[1], w / 2, 178, 92, '#e01f3d'); });
  post.btn = W.button(post.g, 1.6, 1.3, TX.key.hit); post.btn.g.position.z = .25;
  targets.push({ solo: true, x: HK.poster, y: 1, r: 1.7, ball: .8, on: () => post.on && reg === 1 && !ui.talking,
    hit() { post.on = false; post.btn.press(); snd('crumple'); fx.hit(HK.poster, 1.8, 1, true); ui.toast(TX.key.off, 3.4); } });
  const keyDone = () => keys.filter(k => k.st === 3).length + (post.on ? 0 : 1);
  function giveKey(i) { const k = held(), h = W.houses[i]; if (!k || h.done) return; if (k.h !== i) { oops(TX.key.wrong); h.shake = .5; return; }
    k.st = 3; k.g.visible = false; h.done = true; snd('right'); fx.gem(h.x, 2, h.col); P.cheer = 1; ui.toast(TX.key.ok, 3); }
  function keyStep(dt, t) { for (const k of keys) { if (k.st === 0 && k.bat.st === 'pure') Object.assign(k, { st: 1, x: k.bat.x, y: 1.3 });
      if (k.st === 1 && !held() && near(k.x, 9)) { k.st = 2; ui.toast(TX.key.got, 3.4); snd('gem'); }
      k.g.visible = k.st === 1 || k.st === 2; if (k.st === 2) { k.x += (P.x - k.x) * Math.min(1, dt * 9); k.y += (P.y + 2.15 - k.y) * Math.min(1, dt * 9); }
      k.g.position.set(k.x, k.y + S(t * 3) * .06, .35); k.g.rotation.y = S(t * 2) * .5; }
    W.houses.forEach(h => { h.shake = Math.max(0, (h.shake || 0) - dt); h.g.rotation.z = S(h.shake * 40) * h.shake * .06; }); }

  // ห้องสายส่ง: ข้อความวิ่งตามสายแสง หยุดรอที่ใยแมงมุมเสมอ
  const PT = WIRE.path, SL = PT.slice(1).map((q, i) => Math.hypot(q[0] - PT[i][0], q[1] - PT[i][1])), ALL = SL.reduce((a, b) => a + b, 0);
  const along = s => { let i = 0; while (i < SL.length - 1 && s > SL[i]) s -= SL[i++]; const k = cl(s / SL[i], 0, 1);
    return [PT[i][0] + (PT[i + 1][0] - PT[i][0]) * k, PT[i][1] + (PT[i + 1][1] - PT[i][1]) * k]; },
    sOf = x => { let s = 0;
      for (let i = 0; i < SL.length; i++) { if (x <= PT[i + 1][0]) return s + SL[i] * (x - PT[i][0]) / (PT[i + 1][0] - PT[i][0]); s += SL[i]; } return s; };
  const wire = beam('#ffd23f'); wire.set(PT, .07, .8, -1.1);
  const ends = [PT[0], PT[PT.length - 1]].map(([x, y], i) => { const g = G(scene, x + (i ? .7 : -.7), 0, -1.3);
    puff(g, rrect(1.5, 1.7, .2), .9, .06, i ? '#7fe0b8' : '#ff9fc8', 0, y, 0, 0, 0, 0, false); cap(g, .14, y - .9, '#c9b6f0', 0, (y - .9) / 2, 0);
    Clay.bake(g);
    W.board(g, 1.3, .8, 0, y, .55, (c, w, h) => W.txt(c, i ? TX.wire.to : TX.wire.from, w / 2, h / 2 + 4, 92, '#ffffff', i ? '#1f7a5a' : '#b0336a'));
    return g; });
  const orb = { s: 0, on: false, done: false, stuck: 0, told: false, g: G(scene) }; Cast.envelope(orb.g, .8, 0, 0, 0);
  glow(orb.g, 2.4, '#fff27a', 0, 0, -.2, .8);
  const webs = WIRE.webs.map(([x, y], i) => { const g = G(scene, x, y, -.7), M = mat('#ffffff', { glow: .4 });
    for (const r of [.25, .55, .85]) tor(g, r, .028, M, 0, 0, 0);
    for (let k = 0; k < 4; k++) cap(g, .022, 1.9, M, 0, 0, 0, 0, 0, k * PI / 4); Clay.bake(g).traverse(o => { o.castShadow = false; });
    const w = { x, y, g, hp: i ? 2 : 1, s: sOf(x), k: 1, shake: 0, high: y > 3 }; // ใยแรกฟาดครั้งเดียวขาด ให้เห็นผลทันที
    targets.push({ solo: true, x, y: w.high ? 4 : 1, r: 1.7, ball: .9, on: () => w.hp > 0 && reg === 2 && !ui.talking && (!w.high || P.y > 1.8),
      hit(n) { w.hp -= n; w.shake = .4; fx.hit(x, y, P.face); snd(w.hp > 0 ? 'swing' : 'crumple'); if (w.hp <= 0) fx.gem(x, y, '#ffffff'); } }); return w; });
  // สอนเล่นทีละอย่างโดยไม่หยุดเกม: ข้อความร้องเรียก > เงาลิ่นลิ่นกระโดดให้ดูเมื่อยืนนิ่ง > แมงมุมตัวแรกหย่อนช้าพร้อมวงแดง
  const cry = G(scene); W.board(cry, 2.7, .95, 0, 0, 0, (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 44, 60); c.fill();
    c.beginPath(); c.moveTo(w * .66, h - 42); c.lineTo(w * .8, h - 4); c.lineTo(w * .82, h - 42); c.fill();
    W.txt(c, TX.wire.help, w / 2, h / 2 - 14, 72, '#b0245e'); });
  const ghost = makeGhost(scene);
  const teach = { idle: 0, t: 0, cue: null }, slow = mons.find(m => m.id === 'spider' && regOf(m.home) === 2), PAD0 = World4.pads.find(q => q[0] > 150);
  slow.slow = true;
  // ท่าของเงา: [เวลาจบ, x, y, ท่า, ข้อความที่], ขาขึ้นชะลอที่ยอด ขาลงเร่งลงพื้น
  const GX = PAD0[0] - PAD0[2], GH = [[.7, GX - 1.2, 0, 'idle', 0], [1.15, GX - .6, 1.9, 'jump', 0], [1.7, GX + .4, 4, 'jump', 1],
    [2.05, GX + .9, PAD0[1], 'fall', 1], [2.5, GX + 1.9, PAD0[1], 'run', 2], [2.95, GX + 1.9, PAD0[1], 'hit1', 2], [3.6, GX + 1.9, PAD0[1], 'idle', 2]];
  function ghostStep(dt) { const on = webs[0].hp <= 0 && webs[1].hp > 0 && !ui.talking && P.y < 1 && P.x > GX - 7 && P.x < GX + 6;
    teach.idle = on && P.ground && Math.abs(P.vx) < .3 && P.atk <= 0 ? teach.idle + dt : 0; ghost.root.visible = teach.idle > 3;
    if (!ghost.root.visible) { teach.t = 0; return; } teach.t = (teach.t + dt) % GH[GH.length - 1][0];
    const i = GH.findIndex(g => teach.t < g[0]), b = GH[i], a = i ? GH[i - 1] : [0, ...b.slice(1)], k = (teach.t - a[0]) / (b[0] - a[0]),
      e = b[3] === 'jump' ? S(k * PI / 2) : b[3] === 'fall' ? k * k : k;
    ghost.root.position.set(a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * e, .2); ghost.spin.rotation.y = 1.12;
    ghost.pose(teach.t, b[3], k, Math.min(1, dt * 22), dt);
    teach.cue = [ghost.root.position.x, ghost.root.position.y + 2.3, TX.wire.ghost[b[4]]]; }
  // ปุ่มที่ลอยในฉากของห้องสายส่ง: [x, y, ข้อความ]
  const wireCue = () => { if (slow.up && ['warn', 'attack'].includes(slow.st) && near(slow.goal, 1.3)) return [P.x, P.y + 2.9, TX.wire.out];
    if (teach.cue) return teach.cue;
    const w = webs.find(w => w.hp > 0); return w && near(w.x, 2.6) && (!w.high || P.y > 1.8) ? [w.x, w.y + 1.65, TX.wire.cut] : null; };
  function wireStep(dt, t) { teach.cue = null; ghostStep(dt); if (!orb.done && !orb.on && P.x > PT[0][0] - 2.4 && !ui.talking) orb.on = true;
    if (orb.on && !orb.done) { const w = webs.find(w => w.hp > 0), to = w ? w.s - .85 : ALL; orb.s = Math.min(to, orb.s + dt * 5.2);
      const st = w && orb.s >= to;
      if (st && (orb.stuck += dt) > .3 && !orb.told) { orb.told = true; ui.toast(TX.wire.stuck, 3.4); snd('warn'); }
      if (!w && orb.s >= ALL) { orb.done = true; snd('right'); ui.toast(TX.wire.ok, 3); fx.gem(...along(ALL), '#7fd8ff'); P.cheer = 1; later(.4, finish); } }
    const p = along(orb.s); orb.g.visible = !orb.done; orb.g.position.set(p[0], p[1] + S(t * 5) * .05, -.85); orb.g.rotation.z = S(t * 7) * .08;
    const up = p[1] > 3; cry.visible = !ghost.root.visible && !orb.done && orb.stuck > 0 && webs.some(w => w.hp > 0 && orb.s >= w.s - .9);
    cry.position.set(p[0] - (up ? 1.9 : 1.05), p[1] + (up ? .55 : 1.12) + S(t * 6) * .05, -.6);
    { const m = mons.find(m => m.id === 'spider' && regOf(m.x) === 2 && m.up && (m.st === 'warn' || m.st === 'attack')); red.visible = !!m;
      if (m) { red.position.x = m.goal; red.fillr.scale.setScalar(m.st === 'warn' ? cl(1 - m.tm / (m.slow ? 1.6 : .7), .05, 1) : 1); } }
    webs.forEach(w => { w.shake = Math.max(0, w.shake - dt); w.k += ((w.hp > 0 ? 1 : 0) - w.k) * Math.min(1, dt * 9); w.g.visible = w.k > .03;
      w.g.scale.setScalar(Math.max(.01, w.k)); w.g.rotation.z = S(w.shake * 40) * w.shake * .5; }); }

  // ห้องภาพผลึก: ฟาดหินที่ขวางรางแสง แล้วเทียบภาพหาจุดที่ถูกแก้
  const rail = beam('#7fe0b8'),
    rocks = PIC.rocks.map(x => { const g = G(scene, x, 0, -.5);
      for (const [a, b, r, c] of [[0, .7, .8, '#8a7cc4'], [-.55, .4, .5, '#9b8ed2'], [.55, .45, .52, '#7a6cb8'],
        [.1, 1.35, .5, '#a79bdc']]) B(g, r, c, a, b, 0, 1, .92, .9);
    Clay.bake(g); const r = { x, g, hp: 3, k: 1, shake: 0 };
    targets.push({ solo: true, x, y: 1, r: 1.8, ball: 1, on: () => r.hp > 0 && reg === 3 && !ui.talking,
      hit(n) { r.hp -= n; r.shake = .4; fx.hit(x, 1, P.face, true); snd(r.hp > 0 ? 'block' : 'shatter');
      if (r.hp <= 0 && rocks.every(q => q.hp <= 0)) { ui.toast(TX.pic.on, 2.6); snd('unlock');
        later(.9, () => ui.talk(say.pic2, () => { pics.on = true; pics.draw(); })); } } });
        return r; });
  const OFF = [-2.02, -1.01, 0, 1.01, 2.02], pics = { on: false, bad: shuffle([0, 1, 2, 3, 4]).slice(0, 3), near: -1, pop: 0, shake: 0 };
  // ของในภาพ 5 อย่าง: [ภาพเดิม, ภาพที่ถูกแก้] วาดรอบจุดกึ่งกลาง (0,0) สูงราว 200
  const E = (c, col, x, y, a, b = a) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); },
    Pg = (c, col, ...q) => { c.fillStyle = col; c.beginPath(); q.forEach(v => c.lineTo(...v)); c.closePath(); c.fill(); };
  const THING = [[c => { Pg(c, '#fff3dd', [-62, -10], [62, -10], [62, 90], [-62, 90]); Pg(c, '#e8437a', [-84, -8], [0, -86], [84, -8]);
    Pg(c, '#7a4fd0', [-20, 90], [-20, 30], [20, 30], [20, 90]); },
      c => { Pg(c, '#8c84a8', [-62, -10], [62, -10], [62, 90], [-62, 90]); Pg(c, '#3a3350', [-84, -8], [0, -86], [84, -8]); c.strokeStyle = '#ff3b4e';
        c.lineWidth = 14; c.beginPath(); c.moveTo(-34, 24); c.lineTo(34, 78); c.moveTo(34, 24); c.lineTo(-34, 78); c.stroke(); }],
    [c => { Pg(c, '#a8683a', [-14, 90], [-14, 0], [14, 0], [14, 90]); E(c, '#4fbf5a', 0, -34, 70, 62);
      for (const [x, y] of [[-30, -44], [24, -60], [10, -12]]) E(c, '#ff4f5e', x, y, 13); },
      c => { Pg(c, '#6a5a8a', [-14, 90], [-14, -70], [14, -70], [14, 90]); c.strokeStyle = '#6a5a8a'; c.lineWidth = 14; c.beginPath(); c.moveTo(0, 0);
        c.lineTo(-56, -56); c.moveTo(0, -20); c.lineTo(56, -70); c.stroke(); }],
    [c => { E(c, '#ffd23f', 0, -30, 56); c.fillStyle = '#4a2c5e'; E(c, '#4a2c5e', -18, -38, 6); E(c, '#4a2c5e', 18, -38, 6); c.strokeStyle = '#4a2c5e';
      c.lineWidth = 6; c.beginPath(); c.arc(0, -28, 20, .3, 2.84); c.stroke(); },
      c => { E(c, '#5b4a9a', 0, -30, 56); E(c, '#ffffff', -20, -40, 9); E(c, '#ffffff', 20, -40, 9); c.strokeStyle = '#ffffff'; c.lineWidth = 6;
        c.beginPath(); c.arc(0, 4, 20, PI + .3, 2 * PI - .3); c.stroke(); }],
    [c => { Pg(c, '#3fa85a', [-5, 90], [-5, 20], [5, 20], [5, 90]);
      for (let i = 0; i < 6; i++) E(c, '#ff8fc0', Math.cos(i * PI / 3) * 30, S(i * PI / 3) * 30, 21); E(c, '#ffd23f', 0, 0, 18); },
      c => { E(c, '#3f8a5a', 0, 40, 30, 52); c.strokeStyle = '#ffffff'; c.lineWidth = 6;
        for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-40, 8 + i * 22); c.lineTo(-20, 14 + i * 20); c.moveTo(40, 8 + i * 22);
          c.lineTo(20, 14 + i * 20); c.stroke(); } }],
    [c => { E(c, '#ffb35c', 0, 52, 44, 38); E(c, '#ffb35c', 0, -4, 36); Pg(c, '#ffb35c', [-34, -10], [-30, -52], [-6, -32]);
      Pg(c, '#ffb35c', [34, -10], [30, -52], [6, -32]); E(c, '#4a2c5e', -13, -6, 5); E(c, '#4a2c5e', 13, -6, 5); E(c, '#ff6f92', 0, 6, 5); },
      c => { E(c, '#9aa0ac', 0, 54, 56, 36); E(c, '#b4bac4', -20, 22, 30, 24); E(c, '#868c9a', 26, 30, 24, 20); }]];
  const paint = fake => (c, w, h) => { W.panel(c, w, h, '#bfe9ff', fake ? '#ff8fbd' : '#5fcf9a'); c.save(); c.beginPath();
    c.roundRect(20, 20, w - 40, h - 40, 32); c.clip();
      if (!pics.on) { c.fillStyle = '#5a4f86'; c.fillRect(0, 0, w, h); W.txt(c, TX.pic.off, w / 2, h / 2, 74, '#cfc4f0'); c.restore(); return; }
      E(c, '#ffffff', 230, 110, 70, 26); E(c, '#ffffff', 760, 90, 80, 28); c.fillStyle = '#9fe08a'; c.fillRect(0, h * .72, w, h);
      OFF.forEach((o, i) => { const bad = fake && pics.bad.includes(i), x = w / 2 + o * 200; c.save(); c.translate(x, i === 2 ? h * .38 : h * .6);
        THING[i][bad ? 1 : 0](c); c.restore();
        if (pics.near === i && pics.bad.length) { c.strokeStyle = '#ffb400'; c.lineWidth = 12; c.beginPath();
          c.roundRect(x - 98, h * .14, 196, h * .76, 30); c.stroke(); } });
          c.restore(); },
    frames = PIC.at.map((x, i) => { const g = G(scene, x, 0, -1.5); for (const d of [-1.9, 1.9]) cap(g, .12, 2, '#c9b6f0', d, 1, -.1); Clay.bake(g);
      const m = W.board(g, PIC.w, 3.05, 0, 2.85, .1, paint(i));
      W.board(g, 2.5, .6, 0, 4.7, .15,
        (c, w, h) => { W.panel(c, w, h, '#ffffff', i ? '#ff8fbd' : '#5fcf9a');
          W.txt(c, i ? TX.pic.fake : TX.pic.real, w / 2, h / 2 + 4, 60, i ? '#b0245e' : '#1f7a45'); });
      return { g, m }; });
  // แผ่นเทียบ: ขยายรูปที่ยืนอยู่ของทั้งสองภาพให้ดูคู่กัน (จุดแรกบอกเลยว่าไม่เหมือน จุดต่อไปให้สังเกตเอง)
  const cmp = { g: G(scene, (PIC.at[0] + PIC.at[1]) / 2, 5.55, -1.3), k: 0 };
  cmp.m = W.board(cmp.g, 3.35, 1.8, 0, 0, 0, (c, w, h) => { W.panel(c, w, h, '#ffffff', '#ffb400'); const i = pics.near; if (i < 0) return; const s = h * .56;
    [[.25, 0, TX.pic.was, '#1f7a45'], [.75, pics.bad.includes(i) ? 1 : 0, TX.pic.now, '#b0245e']].forEach(([q, v, name, col]) => { const x = w * q;
      c.save(); c.beginPath(); c.roundRect(x - s / 2, h * .1, s, s, 24); c.fillStyle = '#bfe9ff'; c.fill(); c.clip(); c.fillStyle = '#9fe08a';
      if (i !== 2) c.fillRect(x - s, h * .1 + s * .8, s * 2, s); c.translate(x, h * .1 + s * (i === 2 ? .62 : .5)); c.scale(s / 230, s / 230); THING[i][v](c);
      c.restore();
      W.txt(c, name, x, h * .82, 50, col); });
    W.txt(c, pics.bad.length === 3 && pics.bad[0] === i ? '≠' : '?', w / 2, h * .4, 84, '#ff3b4e'); });
  pics.draw = () => { frames.forEach(f => f.m.draw()); cmp.m.draw(); }; const atPic = () => pics.on && pics.bad.length > 0 && reg === 3;
  // ยืนใต้ภาพไหนก็ได้ รูปลำดับเดียวกันในอีกภาพขึ้นกรอบด้วย
  for (const px of PIC.at) targets.push({ solo: true, x: px, y: 1, r: 2.9, on: () => atPic() && !ui.talking && pics.near >= 0,
    hit() { const i = pics.near, k = pics.bad.indexOf(i), x = PIC.at[1] + OFF[i];
    if (k < 0) { oops(TX.pic.same); pics.shake = .4; return; } pics.bad.splice(k, 1); pics.draw(); snd('stamp'); fx.gem(x, 3, '#7fe0b8'); fx.star(x, 2.4);
    if (!pics.bad.length) { snd('right'); ui.toast(TX.pic.ok, 3); P.cheer = 1; later(.5, finish); } } });
  function picStep(dt, t) {
    rail.set(rocks.some(r => r.hp > 0) ? [[187.6, .5], [rocks.find(r => r.hp > 0).x - .6, .5]] : [[187.6, .5], [PIC.at[0] - 2.2, .5], [PIC.at[0] - 2.2, 1.7]],
      .09, .9, -1);
    rocks.forEach(r => { r.shake = Math.max(0, r.shake - dt); r.k += ((r.hp > 0 ? 1 : 0) - r.k) * Math.min(1, dt * 9); r.g.visible = r.k > .03;
      r.g.scale.setScalar(Math.max(.01, r.k)); r.g.rotation.z = S(r.shake * 40) * r.shake * .3; });
    pics.shake = Math.max(0, pics.shake - dt); frames[1].g.rotation.z = S(pics.shake * 40) * pics.shake * .06; let n = -1;
    const px = PIC.at.find(x => near(x, 2.75));
    if (atPic() && px) n = OFF.reduce((a, o, i) => Math.abs(px + o - P.x) < Math.abs(px + OFF[a] - P.x) ? i : a, 0);
    if (n !== pics.near) { pics.near = n; pics.draw(); } cmp.k += ((n < 0 || !pics.bad.length ? 0 : 1) - cmp.k) * Math.min(1, dt * 12);
    cmp.g.scale.setScalar(cmp.k * (W.tall ? 1.8 : 1) + .001); cmp.g.position.y = W.tall ? 6.9 : 5.55; }

  // ── บอสมังกรผลึกปลอม: หลบ > เลือกผลึกที่มีคำตอบ > หมุนผลึกต่อทางแสงให้ย้อนไปโดนมังกร ──
  const BX = AT.boss, LX = AT.arena + .6, RX = BX - 2.2, XS = [BX - 12.2, BX - 8.4, BX - 4.6], ROUNDS = 3, dragon = Cast.make('dragon');
  dragon.root.position.set(BX, 0, -.5); dragon.root.scale.setScalar(1.12);
  scene.add(dragon.root); const boss = { m: dragon, phase: 'wait', round: 0, hp: 1, t: 0, st: 'idle', plan: [], shots: [], flash: 0, x: BX, y: 0 };
  /* gem = ผลึกกลิ้งมาตามพื้น, shard = ผลึกตกในวงแดงตรงที่ยืน, bolt = แสงพุ่งระดับอก ให้กลิ้งลอด, rain = ผลึกตกเป็นแถว เว้นช่องให้ยืน */
  const PLAN = [['gem', 'shard', 'gem'], ['bolt', 'gem', 'bolt'], ['rain', 'bolt', 'rain']],
    PACE = [{ warn: .8, gap: 1.1, v: 5.4 }, { warn: .8, gap: 1.3, v: 6 }, { warn: .75, gap: 1.2, v: 6.2 }],
      pace = () => aid.pace(PACE[Math.min(ROUNDS - 1, boss.round)]);
  const ring = r => { const g = G(scene); tor(g, r, .07, mat('#ff3f6a', { glow: .6 }), 0, .05, 0, PI / 2);
    g.fillr = W.flat(Clay.put(g, new T.CircleGeometry(r, 32),
      new T.MeshBasicMaterial({ color: '#ff3f6a', transparent: true, opacity: .35, depthWrite: false }), 0, .04, 0, -PI / 2));
    return g; }, red = ring(1.05); red.visible = false; // วงแดงใต้แมงมุมในห้องสายส่ง
  targets.push({ x: BX, y: 1, r: 2.3, ball: 1.6, on: () => ['dodge', 'mail', 'route'].includes(boss.phase) && !ui.talking,
    hit() { fx.djump(BX - 1.8, 1.4); snd('block'); ui.toast(say.guard); } });
  // ผลึกคำตอบ 3 อัน
  const picks = XS.map((x, i) => { const g = G(scene, x, 0, -.8), c = { i, g, on: false, id: -1, st: '', pop: 0, bad: false }; g.visible = false;
    c.gem = crystal(g, .5, ['#ff9fd0', '#7fd8ff', '#ffe27a'][i], 0, 2.05, 0); B(g, .4, '#7a4fd0', 0, .1, 0, 1.5, .4, 1);
    c.m = W.board(g, 3.7, 1.15, 0, 3.55, .1,
      (k, w, h) => { const s = c.id < 0 ? '' : ACT[c.id].name;
        W.panel(k, w, h, c.st === 'ok' ? '#e6ffef' : '#ffffff', c.st === 'near' ? '#ffb400' : RIM[c.st] || '#c9b6e8'); let px = 82;
      k.font = `500 ${px}px Mitr, sans-serif`; px = Math.min(px, px * (w - 70) / Math.max(1, k.measureText(s).width));
      W.txt(k, s, w / 2, h / 2 + 5, px, '#33285c'); if (c.cut) aid.cutDraw(k, w, h); });
    c.btn = W.button(g, 1.5, 1.05, TX.pick); c.btn.g.position.z = .3; c.set = s => { if (c.st !== s) { c.st = s; c.m.draw(); } c.btn.set(s === 'near'); };
    c.put = id => { Object.assign(c, { id, on: true, cut: false, st: '', pop: 0 }); c.btn.g.visible = g.visible = true; c.m.draw(); };
    c.end = s => { c.on = false; c.btn.g.visible = false; c.set(s); }; c.hide = () => { c.on = g.visible = false; };
    targets.push({ solo: true, x, y: 1.2, r: 1.8, ball: .8, on: () => c.on && wave && !wave.lock && !ui.talking,
      hit() { c.btn.press(); snd('press'); fx.hit(x, 1.6, P.face); judge(c.id, x); } });
    return c; });
  /* ทางแสง: ตาราง 3 แถว (ROW) x 4 เสา (X4) กระจกแต่ละบานเอียง / (1) หรือ \ (-1)
     [เสา, แถว, มุมที่ถูก, ฟาดได้ไหม, แบบ, เริ่มผิดไหม] แบบ: 0 เหลือง 1 ม่วงหมุนไม่ได้ 3 คู่ชมพู 4 คู่ฟ้า (คู่เดียวกันหมุนพร้อมกัน) 9 หินดำกันแสง
     บานที่ฟาดได้ต้องอยู่แถวล่างเสมอ หางจึงฟาดโดนตัวกระจกจริง (ผู้ใช้ติว่าเหมือนฟาดลม)
     ห้ามเฉลยตอนหมุน (ผู้ใช้ติว่าง่ายจนไม่ได้คิด): แสงออกเมื่อกดปุ่มปล่อยแสงเท่านั้น ทุกรอบมีบานหลอก และมีทางแสงที่ถูกทางเดียว
     ถ้าแก้ตาราง ให้ชุดทดสอบ puzzle4 ผ่าน (ไล่ครบ 16 แบบ: แสงไม่วนไม่จบ ไม่ชนตัวมังกร คำตอบไม่ซ้ำรอบก่อน) */
  const X4 = [BX - 12.2, BX - 9.67, BX - 7.13, BX - 4.6], GOX = BX - 14.5, ROW = [1.45, 2.95, 4.45], ROUTES = [
    [[3, 0, -1, 1, 0, 0], [2, 0, 1, 1, 0, 0], [1, 0, 1, 1, 0, 1], [0, 0, -1, 1, 0, 1], [3, 1, -1, 0, 1], [1, 1, 1, 0, 1], [0, 2, 1, 0, 1]],
    [[3, 0, -1, 1, 0, 0], [2, 0, 1, 1, 0, 1], [1, 0, -1, 1, 0, 1], [0, 0, 1, 1, 0, 1], [3, 1, -1, 0, 1], [1, 1, 1, 0, 1], [2, 2, 1, 0, 1], [0, 1, 1, 0, 9]],
    [[3, 0, -1, 1, 0, 0], [2, 0, -1, 1, 4, 1], [1, 0, 1, 1, 0, 1], [0, 0, -1, 1, 3, 1], [3, 1, -1, 0, 1], [1, 1, 1, 0, 1], [0, 1, 1, 0, 3, 1],
      [1, 2, 1, 0, 4, 1]]];
  const SPARK = new T.ShapeGeometry(new T.Shape(Array.from({ length: 8 },
    (_, i) => { const a = i * PI / 4, r = i % 2 ? .11 : .42; return new T.Vector2(Math.cos(a) * r, S(a) * r); })));
  const ray = beam('#ff4fb0'), route = { on: false, m: [], t: 0, done: 0, fire: 0 },
    plate = Array.from({ length: 9 },
      () => { const g = G(scene), a = [['#ffd23f', .35], ['#8a6ae0', .1], ['#35c46f', .3], ['#ff6fb0', .3], ['#38b4ff', .3]].map(([c, k]) => { const q = G(g);
      puff(q, rrect(1.6, .3, .12), .5, .05, mat(c, { rough: .15, glow: k }), 0, 0, 0, 0, 0, 0, false);
      puff(q, rrect(1.4, .11, .05), .08, .02, mat('#e8fbff', { rough: .05, glow: .5 }), 0, 0, .3, 0, 0, 0, false); return q; }),
      foot = G(g, 0, -ROW[0], 0); B(foot, .42, '#7a4fd0', 0, .08, 0, 1.7, .45, 1); cap(foot, .13, .9, '#c9b6f0', 0, .5, 0); g.visible = false;
    const hit = G(g, 0, 0, .5); W.flat(Clay.put(hit, SPARK, new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), 0, 0, 0));
    glow(hit, 1.5, '#ff9fe0', 0, 0, -.05, .9);
    // จุดกลม/สี่เหลี่ยมบนกระจกคู่ ให้แยกคู่ได้แม้แยกสีไม่ออก และหินดำ
    const ink = mat('#33285c'), mark = [W.flat(B(g, .17, ink, 0, 0, .42, 1, 1, .4)),
      W.flat(Clay.put(g, new T.BoxGeometry(.28, .28, .08), ink, 0, 0, .42))], rock = G(g);
    crystal(rock, 1.05, '#3b3357', -.22, 0, 0, 0, 0, .35); crystal(rock, 1.25, '#4a4070', .1, .05, .1, 0, 0, -.1);
    crystal(rock, .8, '#2e2748', .42, -.1, .1, 0, 0, -.5);
    // กุญแจเล็ก = บานนี้ภูตแสงหมุนให้ถูกแล้ว ไม่ต้องหมุนอีก
    const key = G(g, .62, .5, .5);
    W.board(key, .62, .62, 0, 0, 0, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, w * .48, 0, 7); c.fill();
      c.strokeStyle = '#1b8a4c'; c.lineWidth = w * .09; c.beginPath(); c.arc(w / 2, h * .44, w * .15, Math.PI, 0); c.stroke(); c.fillStyle = '#1b8a4c';
      c.beginPath();
      c.roundRect(w * .28, h * .44, w * .44, h * .32, w * .06); c.fill(); });
    return { g, a, foot, hit, mark, rock, key, halo: glow(g, 2.3, '#fff27a', 0, 0, -.1, .7), r: 0, kick: 0 }; });
  // แสงออกจากปากมังกร (MOUTH สูงพอดีให้มองจากกล้องแล้วเป็นเส้นตรงกับแถวล่าง) มาเข้าแนวกระจก แล้วรอบที่ r จบที่ผลึกเม็ดที่ r บนมงกุฎ ผ่านกระจกบานสุดท้ายเหนือหัว
  const MOUTH = [BX - .9, 1.72, .6], IN = [BX - 2, ROW[0], -.8], CROWN = [[BX - .75, 3.15], [BX - .4, 3.35], [BX - .05, 3.2]], SPEED = 17,
    jet = [['#ff4fb0', .16, .45], ['#ffffff', .068, .95]].map(([c, w, o]) => { const q = W.flat(Clay.put(scene, cyl,
      new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false }), 0, 0, 0)), a = new T.Vector3(...MOUTH),
        b = new T.Vector3(...IN);
      q.position.copy(a).add(b).multiplyScalar(.5); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      q.scale.set(w, a.distanceTo(b), w); q.visible = false; return q; }),
    spit = G(scene, MOUTH[0] - .06, MOUTH[1], MOUTH[2] + .1); B(spit, .17, mat('#ffffff', { glow: .8 }), 0, 0, 0); glow(spit, 1.5, '#ff4fb0', 0, 0, .1, .9);
      spit.visible = false;
  // เม็ดแสงวิ่งตามทางจากปากมังกรไปข้างหน้า, ฉากหลังหรี่ลงให้แสงกับกระจกเด่น และขาตั้งของกระจกแถวล่าง
  const beads = Array.from({ length: 12 }, () => { const g = G(scene); W.flat(B(g, .13, new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), 0, 0, 0));
      glow(g, .75, '#ffffff', 0, 0, .1, .8); g.visible = false; return g; }),
    dim = W.flat(Clay.put(scene, new T.PlaneGeometry(90, 160),
      new T.MeshBasicMaterial({ color: '#24145c', transparent: true, opacity: 0, depthWrite: false, fog: false }), BX - 7, 4, -2.35));
  let low = 0, deep = 0;
  const crownLook = n => dragon.gems.forEach((c, i) => { c.m0 = c.m0 || c.material; c.material = i < n ? mat('#d6d0ea', { rough: .5 }) : c.m0; });
  // ผลึกที่ตอบถูกลอยไปเป็นกระจกบานแรก ป้ายชื่อคำตอบลอยตามไป แล้วไปอยู่ในแถบโจทย์ด้านบน
  const tag = { g: G(scene), text: '' }; tag.g.visible = false;
  tag.m = W.board(tag.g, 2.5, .6, 0, 0, 0, (c, w, h) => { W.panel(c, w, h, '#e6ffef', '#2fbf66'); let px = 62; c.font = `500 ${px}px Mitr, sans-serif`;
    px = Math.min(px, px * (w - 50) / Math.max(1, c.measureText(tag.text).width)); W.txt(c, tag.text, w / 2, h / 2 + 4, px, '#1f7a45'); });
  const fly = { on: false, k: 0, g: G(scene), go(c, name, then) { tag.text = name; tag.m.draw();
    Object.assign(fly, { on: true, k: 0, a: [c.g.position.x, 2.05], b: [X4[3], ROW[0]], then }); snd('gem'); } };
  crystal(fly.g, .5, '#ffe27a', 0, 0, 0); glow(fly.g, 3, '#fff27a', 0, 0, -.1, .9); fly.g.visible = false;
  function flyStep(dt, t) { if (!fly.on) return; fly.k = Math.min(1, fly.k + dt / .9); const k = fly.k * fly.k * (3 - 2 * fly.k), { a, b } = fly;
    fly.g.visible = tag.g.visible = true; fly.g.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + S(k * PI) * 1.5, -.6);
    fly.g.rotation.y = t * 9;
    tag.g.position.set(a[0] + (b[0] - 2 - a[0]) * k, 3.5 + (ROW[0] + .66 - 3.5) * k, -.7);
    if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) fx.star(...fly.g.position.toArray());
    if (fly.k === 1) { fly.on = fly.g.visible = tag.g.visible = false; fx.win(b[0], b[1] - 1); snd('unlock'); fly.then(); } }
  // ลากแสงตามผลึก: คืน [จุดหักทั้งหมด, ถึงมังกรไหม]
  const trace = () => { let x = IN[0], y = ROW[0], dx = -1, dy = 0; const pts = [[x, y]], [gx, gy] = CROWN[boss.round];
    for (let n = 0; n < 12; n++) {
      const hit = route.m.filter(m => dx ? Math.abs(m.y - y) < .1 && (m.x - x) * dx > .1 : Math.abs(m.x - x) < .1 && (m.y - y) * dy > .1)
        .sort((a, b) => Math.abs(a.x - x) + Math.abs(a.y - y) - Math.abs(b.x - x) - Math.abs(b.y - y))[0];
      if (hit && hit.kind === 9) { pts.push([hit.x, hit.y]); return [pts, false]; }
      if (!hit) { const won = dy < 0 && x === gx; pts.push(won ? [gx, gy] : dx ? [dx > 0 ? BX - 1 : LX - 1.5, y] : [x, dy < 0 ? .05 : 6.4]);
        return [pts, won]; }
      x = hit.x; y = hit.y; pts.push([x, y]); [dx, dy] = hit.a > 0 ? [dy, dx] : [-dy, -dx]; }
    return [pts, false]; };
  const legs = pts => pts.slice(1).map((q, i) => Math.abs(q[0] - pts[i][0]) + Math.abs(q[1] - pts[i][1])),
    // ระยะตามลำแสงจนถึงกระจกบานหนึ่ง (Infinity = แสงไปไม่ถึง)
    upTo = (pts, m) => { let s = 0; const d = legs(pts);
      for (let i = 1; i < pts.length; i++) { s += d[i - 1]; if (pts[i][0] === m.x && pts[i][1] === m.y) return s; }
      return Infinity; };
  /* ตัวช่วยเมื่อปล่อยแสงพลาด (help.n = พลาดกี่ครั้งในรอบนี้) ยิ่งพลาดยิ่งช่วย:
     1 รอยแสงครั้งก่อนกับกากบาทตรงที่หยุด, 2 ภูตแสงชี้บานแรกที่ผิด, 3 เห็นแสงสดตอนหมุนและมังกรหยุดยิงสวน, 4+ ล็อกบานที่ถูกให้ครั้งละบาน
     หัวใจหมดแล้วกลับมาใหม่ กระจกและตัวช่วยยังอยู่ (help.a, help.lock) */
  const help = { r: -1, n: 0, a: null, lock: [], path: null, ask: null },
    lead = m => m.free ? m : route.m.find(q => q.free && q.kind === m.kind),
    mates = m => route.m.filter(q => q === m || m.kind > 2 && m.kind < 9 && q.kind === m.kind),
    keep = () => { help.a = route.m.map(m => m.a); help.lock = route.m.filter(m => m.lock).map(m => route.m.indexOf(m)); },
    firstWrong = () => { const p = trace()[0].map(q => route.m.find(m => m.x === q[0] && m.y === q[1])).find(m => m && m.need && m.a !== m.ok);
      return p || route.m.find(m => m.need && m.a !== m.ok); };
  function startRoute(why) { const rows = ROUTES[boss.round];
    if (help.r !== boss.round) Object.assign(help, { r: boss.round, n: 0, a: null, lock: [], path: null, ask: null });
    Object.assign(route, { on: true, t: 0, len: 0, done: 0, fire: 0, why,
      m: [...rows.map(([c, r, a, free, kind]) => ({ x: X4[c], y: ROW[r], ok: a, a, free, kind, k: 0 })),
        { x: CROWN[boss.round][0], y: ROW[2], ok: -1, a: -1, free: 0, kind: 1, k: 0 }] });
    trace()[0].forEach(q => { const m = route.m.find(m => m.x === q[0] && m.y === q[1]); if (m) mates(m).forEach(n => n.need = true); }); // บานที่ต้องใช้จริง
    route.m.forEach((m, i) => { m.a = help.a ? help.a[i] : rows[i] && rows[i][5] ? -m.ok : m.ok; m.lock = help.lock.includes(i); }); keep();
    boss.phase = 'route'; boss.st = 'idle'; snd('charge'); go.g.parent.visible = true;
    plate.forEach((p, i) => { const m = route.m[i]; p.g.visible = !!m; if (!m) return; p.g.position.set(m.x, m.y, -.75); p.r = m.a * PI / 4;
      p.kick = 0; p.foot.visible = m.y === ROW[0]; p.rock.visible = m.kind === 9; p.mark[0].visible = m.kind === 3; p.mark[1].visible = m.kind === 4; }); }
  const ready = () => route.on && !route.done && !route.fire && !ui.talking, turnable = () => ready() ? route.m.filter(m => m.free && !m.lock) : [],
    nearGo = () => ready() && near(GOX, 1.15),
    nearest = () => nearGo() ? null : turnable().filter(m => near(m.x, 1.5)).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
  X4.forEach(x => targets.push({ solo: true, x, y: 1.2, r: 1.5, ball: .8, on: () => turnable().some(m => m.x === x),
    hit() { const m = turnable().find(m => m.x === x); route.t = 0;
      mates(m).forEach(q => { q.a = -q.a; plate[route.m.indexOf(q)].kick = 1; if (q !== m) fx.star(q.x, q.y); });
      fx.hit(x, m.y, P.face); fx.star(x, m.y); snd('swing'); keep(); } }));
  targets.push({ solo: true, x: GOX, y: 1.2, r: 1.15, ball: .8, on: ready,
    hit() { go.press(); fx.hit(GOX, 1.2, P.face); snd('press'); snd('shoot'); const [pts, won] = trace();
      Object.assign(route, { fire: 1, len: 0, t: 0, hop: 0, won }); help.path = pts;
      later(legs(pts).reduce((a, b) => a + b, 0) / SPEED + (won ? .1 : .7), won ? solved : missed); } });
  function solved() { if (!route.on) return; route.done = 1; snd('right'); dragonHit();
    later(1.3, () => { const w = wave; ui.explain({ ok: true, head: XP.right, by: TX.brag, text: plain(w.text), why: route.why },
      () => { wave = null; wrongN = 0; endRoute(); nextRound(); }); }); }
  function missed() { if (!route.on) return; const why = route.why, bad = firstWrong(); help.n++; help.ask = lead(bad); help.ask = route.m.indexOf(help.ask);
    snd('laugh');
    route.fire = route.t = 0;
    if (help.n > 3) { mates(bad).forEach(m => { m.a = m.ok; m.lock = true; plate[route.m.indexOf(m)].kick = 1; fx.star(m.x, m.y); }); snd('unlock'); }
    keep(); if (help.n > 2) return;
    endRoute(); Object.assign(boss, { phase: 'dodge', st: 'attack', t: 1.2, next: null, plan: PLAN[boss.round].slice(-1), back: () => startRoute(why) });
    fx.warn(BX - 4, 0); }
  // ข้อความตัวช่วย: คอมขึ้นที่คำใบ้ล่าง ส่วนมือถือขึ้นแทนแถบโจทย์ เพราะที่ล่างจอมีปุ่ม
  const touched = () => document.body.classList.contains('touch'),
    aidText = () => route.fire || route.done ? '' : help.n ? TX.route.aid[Math.min(4, help.n) - 1] : route.t > 22 ? TX.route.idle : '';
  const endRoute = () => { route.on = fly.on = false; route.fire = 0; route.m = []; plate.forEach(p => p.g.visible = false); ray.set(null);
    [...jet, spit, ...beads, tag.g, fly.g, go.g.parent, dots, cross, ...rings].forEach(q => q.visible = false); };
  function routeLook(dt, t) { if (!route.on) return; route.t += dt; go.set(nearGo()); go.tick(dt); spit.visible = true;
    spit.scale.setScalar(1 + S(t * 14) * .12);
    const pts = trace()[0], d = legs(pts), shown = [pts[0]], on = route.fire; let n = 0;
    if (on) { route.len += dt * SPEED; let left = route.len, i = 0; for (; i < d.length && left > d[i]; i++) { left -= d[i]; shown.push(pts[i + 1]); }
      if (i < d.length) { const a = pts[i], b = pts[i + 1], k = left / d[i]; shown.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
      // โน้ตสูงขึ้นทุกครั้งที่แสงสะท้อน
      if (i > route.hop && i < d.length) { route.hop = i; snd('turn' + Math.min(6, i)); }
      let s = (t * 5) % 3.8; const sd = legs(shown);
      for (let j = 0; j < sd.length; j++) { const [ax, ay] = shown[j], [bx, by] = shown[j + 1];
        for (; s < sd[j] && beads[n]; s += 3.8, n++) { const k = s / sd[j]; beads[n].visible = true;
          beads[n].position.set(ax + (bx - ax) * k, ay + (by - ay) * k, -.55); }
        s -= sd[j]; } }
    jet.forEach(q => q.visible = !!on); for (; n < beads.length; n++) beads[n].visible = false;
    ray.set(on ? shown : null, .13 + (route.done ? S(t * 50) * .03 + .08 : 0), 1, -.8);
    const near1 = nearest(), pair = near1 ? mates(near1) : [];
    route.m.forEach((m, i) => { const p = plate[i], lit = on && upTo(pts, m) <= route.len + .01; p.r += (m.a * PI / 4 - p.r) * Math.min(1, dt * 16);
      p.kick = Math.max(0, p.kick - dt * 2.5); p.a.forEach((q, k) => { q.rotation.z = p.r + S(p.kick * 18) * p.kick * .25;
        q.visible = k === (m.lock || lit && route.won ? 2 : m.kind); }); p.mark[1].rotation.z = p.r;
      m.k = Math.min(1, m.k + dt * 4); p.g.scale.setScalar(m.k * (near1 === m ? 1.15 : 1) + .001);
      p.hit.visible = m.k > .9 && !!lit && m.kind !== 9; if (p.hit.visible) p.hit.scale.setScalar(.6); p.halo.visible = pair.includes(m);
      p.key.visible = !!m.lock && m.free && !route.done; });
    aidLook(t, pts, on); }
  // ปุ่มปล่อยแสง และภาพของตัวช่วย: เส้นประ (ชมพู = รอยครั้งก่อน, เหลือง = แสงสด), กากบาท, วงเหลืองรอบบานที่ให้ดู
  const go = W.button(G(scene, GOX, 0, -.6), 1.7, 1.05, TX.route.go); go.g.position.z = .3; go.g.parent.visible = false;
  const dots = new T.InstancedMesh(new T.SphereGeometry(.055, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), 220), DM = new T.Object3D(),
    cross = G(scene),
      rings = [0, 1].map(() => { const g = G(scene); W.flat(tor(g, 1, .06, mat('#ffd23f', { glow: .8 }), 0, 0, 0)); g.visible = false; return g; });
  dots.frustumCulled = false; dots.visible = cross.visible = false; scene.add(dots);
  [['#ffffff', .28, 0],
    ['#ff2f4e', .16, .1]].forEach(([c, w, z]) => [1, -1].forEach(k => { const q = W.flat(puff(cross, rrect(.95 + w * .5, w, w * .45), .06, .02,
    mat(c, { glow: .4 }), 0, 0, z, 0, 0, 0, false)); if (q) q.rotation.z = k * PI / 4; }));
  function aidLook(t, pts, on) { const live = help.n > 2, path = on || route.done || !help.n ? null : live ? pts : help.path; dots.visible = !!path;
    cross.visible = !!path && !live;
    rings.forEach((g, i) => { const m = path && help.n === 2 && mates(route.m[help.ask])[i]; g.visible = !!m;
      if (m) { g.position.set(m.x, m.y, -.25); g.scale.setScalar(1 + S(t * 5) * .06); } });
    if (!path) return; dots.material.color.set(live ? '#fff27a' : '#ffc4e6'); let n = 0;
    for (let i = 1; i < path.length; i++) { const [ax, ay] = path[i - 1], [bx, by] = path[i], l = Math.abs(bx - ax) + Math.abs(by - ay);
      for (let s = 0; s < l && n < 220; s += .3, n++) { DM.position.set(ax + (bx - ax) * s / l, ay + (by - ay) * s / l, -.3);
        DM.scale.setScalar(live ? 1.25 : 1);
        DM.updateMatrix(); dots.setMatrixAt(n, DM.matrix); } }
    dots.count = n; dots.instanceMatrix.needsUpdate = true; const e = path[path.length - 1];
    cross.position.set(cl(e[0], LX - .6, BX - 1), cl(e[1], .4, 5.4), -.2); cross.scale.setScalar(1 + S(t * 6) * .08); }
  const calmDown = () => { boss.back = null; boss.shots.forEach(s => scene.remove(s.g)); boss.shots = []; boss.next = null; endRoute();
    picks.forEach(c => c.hide()); };
  function startRound() { calmDown(); crownLook(boss.round); wave = null;
    Object.assign(boss, { phase: 'dodge', hp: 1, t: 1.2, plan: aid.plan(PLAN[boss.round]), st: 'idle' });
    if (boss.round || aid.falls > 2) berry.set(BX - 13 + Math.random() * 3); }
  function angry() { Object.assign(boss, { phase: 'dodge', st: 'attack', t: 1.4, next: null, plan: aid.plan(PLAN[boss.round]) }); snd('laugh');
    fx.warn(BX - 4, 0); }
  /* ฉากเปิดตัว ท่าปิดรอบ และฉากชนะอยู่ใน js/show.js: แสงจากกระจกโดนมงกุฎ > อธิบายคำตอบ > ท่าปิดรอบ */
  const GEMS = ['#ff8ad0', '#5fd8ff', '#ffd23f', '#ffffff', '#b79bf5'],
    stage = L.stage = makeShow({ scene, P, L, fx, epic, boss, lv: 4, BX, own: 's', TX: TX.show });
  function dragonHit() { const c = CROWN[boss.round]; epic.rays(c[0], c[1], 9, { rb: 1, n: 9, d: 1.1, s: .5, z: .4 }); snd('perfect');
    fx.spray('star', 16, { x: c[0], y: c[1], z: .5, g: 1.4, drag: 1, size: .17, life: 1.2 }, [3, 8], GEMS, 1.4, 4.9);
    boss.flash = .5; boss.st = 'hurt'; boss.hp = 0; crownLook(boss.round + 1); fx.gem(c[0], c[1], '#ff8fd0');
    fx.hit(c[0], c[1], 1, true); fx.hit(BX - 1, 2.2, 1, true); fx.slam(BX - 2, 0); snd('king'); snd('thud'); }
  function nextRound() { boss.round++; calmDown(); crownLook(boss.round); boss.hp = 0; boss.phase = 'show'; if (boss.round < ROUNDS) save();
    stage.play('fin', () => {
      if (boss.round < ROUNDS) { ui.toast(say.weak.replace('{n}', ROUNDS - boss.round)); snd('gem'); startRound(); return; }
      for (let i = 0; i < 12; i++) later(.1 + i * .14,
        () => { const x = BX + 1 - i * 1.4, y = 1.2 + (i * 2.3) % 4.4; fx.star(x, y); snd('turn' + (1 + i % 6)); });
      Object.assign(boss, { phase: 'end', st: 'pure', t: 2.5 }); stage.play('win'); fx.purify(BX - 3.4, 0); fx.win(BX - 6, 1); snd('purify'); snd('fanfare');
      P.cheer = 3; }); }
  const berry = (() => { const g = W.heals[0].clone(); scene.add(g); g.visible = false; W.heals.push(g);
    return { g, set(x) { g.position.set(x, .72, 0); g.visible = true; fx.star(x, .9); } }; })();
  const shard = (x, wait) => { const g = ring(1.1); g.position.x = x; const h = G(g, 0, 11, 0); crystal(h, 1.15, '#c98bff', 0, .75, 0, PI);
    const sky = aid.sky(x, 0, 2.1);
    boss.shots.push({ kind: 'shard', g, h, x, t: 0, wait: wait * aid.slow(), sky, au: aid.aura(g, sky + .75, 1.05, '#ff9fe0') }); };
  function fire(kind) { const lim = x => cl(x, LX + .9, RX - .2);
    if (kind === 'gem') { const g = G(scene, BX - 1.6, .55, 0), c = G(g); crystal(c, .62, '#ff8fd0', 0, 0, 0);
      crystal(c, .62, '#ffd0ec', 0, 0, 0, 0, 0, PI / 2); boss.shots.push({ kind, g, c, x: g.position.x, v: pace().v, t: 0 }); snd('roll'); }
    if (kind === 'shard') { shard(lim(P.x), 1.05); snd('drop'); }
    if (kind === 'rain') { for (let x = LX + .5 + Math.random() * 1.8; x < RX + .6; x += 3.3) shard(x, 1.5); snd('drop'); }
    if (kind === 'bolt') {
      const g = G(scene, 0, 1.2, 0),
        ln = W.flat(Clay.put(g, new T.BoxGeometry(BX - LX, .06, .06), new T.MeshBasicMaterial({ color: '#ff3f6a', transparent: true, opacity: .7 }),
          (BX + LX) / 2 - 1, 0, 0)),
      c = G(g, BX - 1.6, 0, 0); const q = crystal(c, .7, '#ff6fb5', 0, 0, 0, 0, 0, PI / 2); q.scale.y *= 1.5; glow(c, 3, '#ff9fd0', 0, 0, -.1, .9);
        c.visible = false; boss.shots.push({ kind, g, c, ln, x: BX - 1.6, t: 0, w: .75 * aid.slow(), v: 8.6 / aid.slow() }); snd('charge'); } }
  function bossStep(dt, t, hurt) { const b = boss; b.flash = Math.max(0, b.flash - dt);
    for (let i = b.shots.length - 1; i >= 0; i--) { const s = b.shots[i]; let dead = false; s.t += dt;
      if (s.kind === 'gem') { s.x -= s.v * dt; s.g.position.x = s.x; s.c.rotation.z = s.t * 8; if (Math.abs(s.x - P.x) < .62 && P.y < .8) hurt(s.x, 'gem');
        dead = s.x < LX - 1.4; }
      if (s.kind === 'shard') { const w = s.t - s.wait, was = w - dt; s.g.fillr.scale.setScalar(cl(s.t / s.wait, .05, 1));
        s.au.visible = w < 0; if (w < 0) aid.grow(s.h, s.au, s.t, -w); else if (was < 0) { s.h.scale.setScalar(1); s.h.rotation.z = 0; }
        s.h.position.y = w < 0 ? s.sky : w < .16 ? s.sky * (1 - w / .16) : 0;
        if (w > .1 && w < .45 && Math.abs(s.x - P.x) < 1 && P.y < 1.8) hurt(s.x, 'shard'); if (w >= .16 && was < .16) { fx.land(s.x, 0, true); snd('thud'); }
        if (w > .7) s.h.scale.setScalar(Math.max(.01, 1 - (w - .7) * 3)); dead = w > 1; }
      if (s.kind === 'bolt') { const go = s.t > s.w; s.ln.visible = !go && Math.floor(s.t * 14) % 3 > 0;
        if (go) { if (!s.c.visible) { s.c.visible = true; snd('shoot'); } s.x -= s.v * dt; s.c.position.x = s.x;
        if (Math.abs(s.x - P.x) < .7 && P.y < 1.15) hurt(s.x, 'bolt'); } dead = s.x < LX - 1.6; }
      if (dead) { scene.remove(s.g); b.shots.splice(i, 1); } }
    if (b.phase === 'dodge') { b.t -= dt;
      if (b.next && b.t <= 0) { fire(b.next); b.t = b.next === 'rain' ? 2.6 : b.next === 'bolt' ? 1.8 : pace().gap; b.next = null; b.st = 'attack'; }
      else if (b.t <= 0) { if (b.plan.length) { b.next = b.plan.shift(); b.st = 'warn'; snd('warn'); b.t = pace().warn; } else { b.st = 'idle';
        if (!b.shots.length && !timers.length) { if (b.back) { const f = b.back; b.back = null; f(); } else { b.phase = 'mail'; ask(3 + b.round); } } } } }
    if (b.phase === 'end' && (b.t -= dt) <= 0) { b.phase = 'done'; aid.win(); berry.g.visible = false; Ally.runIn(peb.root, BX - 7, 0, -1.1);
      ui.talk(say.bossEnd,
        () => { L.over = true; complete(); L.erase();
          const first = L.score.filter(v => v === 1).length, medal = Save.medalOf(first), isNew = Save.pass(4, medal); snd('unlock');
        ui.end({ medal, isNew, saved: friends.filter(m => m.st === 'pure').length, savedAll: friends.length, first, all: 6 }); }); } }

  // ── ลำดับภารกิจ ──
  const heal = n => { if (P.hp < 5) { P.hp = Math.min(5, P.hp + n); ui.hp(P.hp, P.arm); } },
    open = (id, now) => { W.openGate(id, now); if (!now) snd('gate'); };
  const quests = [
    { id: 'meet', gx: npcX.pebble, done: () => L.talked === 'pebble', apply: now => { if (!now) m0.load(TX.train.opts, 0); } },
    { id: 'light', gx: AT.mach[0][1], done: () => L.lit,
      apply: now => { W.bridge(true, now); open('light', now);
        if (now) { Object.assign(m0, { opts: TX.train.opts, dir: TX.train.ok, on: true, keep: true }); m0.look('ok'); m0.on = false; } } },
    { id: 'cave', gx: 0, n: () => [rs.filter(v => v === 2).length, 3],
      tick() { if (reg || ui.talking || !P.ground) return;
        if (!greeted && P.x > 28 && P.x < 48) { greeted = true; if (!rs.some(Boolean)) ui.talk(say.hall); return; }
        const r = rs.indexOf(1); if (r >= 0 && !wave && !spread && !m1.on && P.x > AT.mach[1][0] - 2.6 && P.x < AT.mach[1][2] + 3 && !fight()) ask(r); },
      done: () => rs.every(v => v === 2) && !ui.talking && !wave, apply: now => { rs.fill(2); W.doors.forEach(d => d.set(true)); open('cave', now); } },
    { id: 'boss', gx: LX + 3,
      tick() {
        if (boss.phase === 'wait' && !reg && P.x > LX + 1.6 && P.ground) { boss.phase = 'intro';
          if (boss.round) startRound(); else stage.play('intro', () => ui.talk(say.boss, startRound)); } },
      done: () => false }
  ];
  function complete() { const q = quests[L.q]; if (!q) return; if (q.apply) q.apply(false); fx.star(P.x, P.y + 1.8); snd('quest'); L.q++; if (!L.over) save(); }
  const at = k => quests[L.q] && quests[L.q].id === k;

  // ── เริ่ม / โหลด / ล้มแล้วเริ่มที่จุดพัก ──
  const fell = { cp: -1, n: 0 };
  L.respawn = () => { const [x, y] = World4.cps[L.cp]; P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = 0; P.hp = 5; P.inv = P.fade = 1.5;
    reg = World4.reg = regOf(x); L.snap = true; L.clear();
    if (fell.n >= 2 && fell.cp === L.cp && !P.arm) { P.arm = 1; ui.toast(Content.say.armor, 3.5); snd('unlock'); } ui.hp(5, P.arm); fx.spawn(P.x, P.y);
    snd('spawn');
    if (boss.phase !== 'done' && at('boss')) { calmDown(); wave = null; timers.length = 0; berry.g.visible = false; aid.back(); stage.stop();
      boss.round = Math.min(ROUNDS - 1, boss.round); Object.assign(boss, { phase: 'wait', hp: 1, st: 'idle' }); } };
  L.fell = harm => { if (P.kn > 0) { P.inv = 1.2; return; } P.inv = P.fade = 1.5; fx.hurt(P.x, P.y); snd('hurt'); ui.toast(say.water); harm(); };
  L.miss = () => { };
  L.faint = () => { if (fell.cp !== L.cp) Object.assign(fell, { cp: L.cp, n: 0 }); fell.n++;
    if (at('boss') && !['wait', 'done'].includes(boss.phase)) aid.fall();
    L.down = 1.3; snd('faint'); ui.toast(Content.say.down, 3); };
  const zoneNow = () => zoneAt(P.x);
  L.star = i => { Save.star(4, i); hud(); const zs = Save.zones(4), here = zs.find(z => z.z === zoneNow()), left = zs.filter(z => z.left.length);
    if (!left.length) { P.cheer = 3; fx.win(P.x, P.y); snd('fanfare'); ui.toast(say.starAll, 4);
      if (L.hunt) later(2.2, () => { L.over = true; ui.end({ hunt: true, medal: Save.progress().medal[4] || 'bronze' }); }); } else if (L.hunt && here &&
        !here.left.length) {
      snd('unlock'); ui.toast(say.starZone.replace('{ช่วง}', here.name).replace('{ต่อไป}', left[0].name), 4); } };
  // เก็บดาว: ทุกห้องเปิด ไม่มีศัตรูและภารกิจ
  const clearRooms = () => { keys.forEach(k => k.st = 3); W.houses.forEach((h, i) => { h.done = keys.some(k => k.h === i); }); post.on = false;
    orb.done = orb.on = true; orb.s = ALL; webs.forEach(w => w.hp = 0); rocks.forEach(r => r.hp = 0); pics.on = true; pics.bad = []; pics.draw(); };
  const startHunt = z => { L.hunt = true; W.calm = true; for (; L.q < quests.length; L.q++) if (quests[L.q].apply) quests[L.q].apply(true); clearRooms();
    W.doors.forEach(d => d.set(false));
    friends.forEach(m => m.st = 'pure'); boss.phase = 'done'; boss.st = 'pure'; crownLook(3); W.cps.forEach(c => c.on = true);
    const zs = Save.zones(4), q = zs.find(q => q.z === z && q.left.length) || zs.find(q => q.left.length) || zs[0];
    L.cp = q.z; L.respawn(); };
  L.start = s => { help.r = -1; W.townSign.visible = true; W.markStars(Save.own(4));
    if (s && s.hunt !== undefined) { startHunt(s.hunt); hud(); return; } // หน้าแรกซ่อนป้ายไว้ ไม่ให้ทับเมนู
    if (s && !s.done) { L.cp = W.cps[s.cp] ? s.cp : 0;
      if (Array.isArray(s.score) && s.score.length === 6) L.score = s.score.map(v => v === 1 || v === 0 ? v : null);
      if (Array.isArray(s.rooms)) s.rooms.slice(0, 3).forEach((v, i) => { rs[i] = v === 1 || v === 2 ? v : 0; W.doors[i].set(rs[i] === 2); });
      boss.round = Math.min(ROUNDS - 1, s.round || 0);
      for (; L.q < Math.min(s.q, quests.length - 1); L.q++) if (quests[L.q].apply) quests[L.q].apply(true); if (at('light')) m0.load(TX.train.opts, 0);
      (s.used || []).forEach((v, i) => { if (W.cps[i]) W.cps[i].used = !!v; });
      if (s.pure && s.pure.length === friends.length) s.pure.forEach((v, i) => { if (v) friends[i].st = 'pure'; });
      W.cps.forEach((c, i) => c.on = i <= Math.min(1, L.cp) || i === L.cp); L.respawn(); } else ui.talk(say.intro); W.cps[0].on = true; hud(); };
  const hud = L.hud = () => { ui.hp(P.hp, P.arm); const n = Save.total(4); ui.stars(n.have, n.all); }; L.onPure = () => save();

  // ── กล้องและกำแพง ──
  L.quiet = () => !!wave || m0.on && near(12.5, 6) || route.on || atPic();
  const atM1 = () => (wave && !wave.boss || m1.on) && P.x > AT.mach[1][0] - 5.5; // เดินออกไปไกล กล้องตามตัว ไม่ให้หลุดจอ
  // ใบประกาศอาจยาว 2 บรรทัด: แนวนอนจึงเลื่อนฉากลง (cy) และเยื้องข้าง ไม่ให้ป้ายกับภาพชนแถบบนและปุ่มนิ้ว
  const shot = (x, dx, w) => W.tall ? [x, 15.5, w, 0] : [x + dx, 16.4, w, .55], mid = i => (AT.mach[i][0] + AT.mach[i][2]) / 2 + .6;
  L.cam = () => boss.phase !== 'wait' && at('boss') || L.over && !L.hunt ? [BX - 6.8, 17.6, 1.75, route.on || fly.on ? .5 : 0] :
    atM1() ? shot(mid(1), 1.3, 1.6) :
    at('light') && P.x > 6 && P.x < 18 && !L.lit ? shot(mid(0), 1.3, 1.6) :
      atPic() && P.x > 195 ? shot((PIC.at[0] + PIC.at[1]) / 2, -1, 1.65) : null;
  L.walls = ox => { const r = REG[regOf(ox)]; if (P.x < r.x0 || P.x > r.x1) { P.x = cl(P.x, r.x0, r.x1); P.vx = 0; }
    for (const g of W.gates) if (!g.open && ox < g.x && P.x > g.x - .5) { P.x = g.x - .5; P.vx = 0; }
    if (at('boss') && boss.phase !== 'wait' || boss.phase === 'done' && !L.hunt) P.x = cl(P.x, LX, RX); };

  // ภารกิจตอนนี้ในห้อง: [เป้าหมาย, x ที่ต้องไป, จุดที่ภูตแสงชี้เมื่อผิดครบ 2 ครั้ง]
  const roomGoal = () => { const r = reg - 1; if (prize.on) return [GL.gem, prize.x]; if (rs[r]) return [GL.cave, REG[reg].x0 + 1.9];
    if (r === 0) { const k = held(); if (k) return [GL.give, W.houses[k.h].x, [W.houses[k.h].x, 3.4]];
      const p = post.on && [GL.poster, HK.poster], b = keys.find(k => k.st < 2);
      return p && (!b || HK.poster < b.bat.x + 1 || near(HK.poster, 2.6)) ? p : b ? [GL.bat, b.bat.x] : p || [GL.cave, REG[1].x0 + 1.9]; }
    if (r === 1) { const w = webs.find(w => w.hp > 0); return w ? [w.high ? [GL.wire[0], GL.wireUp] : GL.wire, w.x] : [GL.wire, orb.g.position.x]; }
    const k = rocks.find(k => k.hp > 0); if (k) return [GL.rock, k.x]; const i = pics.bad[0];
    return [[GL.pic[0] + ` ${3 - pics.bad.length}/3`, GL.pic[1]], PIC.at[1] + (i === undefined ? 0 : OFF[i]),
      i === undefined ? null : [PIC.at[1] + OFF[i], 4.35]]; };
  // นำทางในโถง: จุดแสงวิ่งบนพื้นไปหาเป้าหมาย และลูกศรเด้งเหนือประตูที่ยังไม่ได้เข้า
  const DOT = new T.CircleGeometry(.2, 20),
    flow = Array.from({ length: 12 }, () => { const g = G(scene); [['#ffffff', 1.3], ['#2fd08a', 1]].forEach(([c, k], i) => {
      const q = W.flat(Clay.put(g, DOT, new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, fog: false }), 0, .03 + i * .01, 0, -PI / 2));
      q.scale.setScalar(k);
      q.renderOrder = 1 + i; }); g.visible = false; return g; }),
    signs = ROOMS.map(r => {
      const g = G(scene, r.door, 4.9, -1.9),
        ar = k => [[-.2, .62], [.2, .62], [.2, .08], [.56, .08], [0, -.62], [-.56, .08], [-.2, .08]].map(q => [q[0] * k, q[1] * k]);
      puff(g, ar(1.28), .05, .04, '#ffffff', 0, .03, -.12, 0, 0, 0, false); puff(g, ar(1), .12, .05, mat('#22b573', { glow: .35 }), 0, 0, 0, 0, 0, 0, false);
      g.visible = false; return g; });
  let nav = null; // { x, z = เลี้ยวเข้าหาประตูที่ผนังด้านใน, door = ห้องที่ใกล้สุด }
  function navLook(dt, t) { const d = nav ? nav.x - P.x : 0, far = Math.abs(d), dir = Math.sign(d);
    flow.forEach((g, i) => { const s = 1.2 + (i + t * 1.6 % 1) * 1.05; g.visible = far > 2 && s < far + (nav.z ? .9 : 0); if (!g.visible) return;
      const over = nav.z ? cl(s - far + 1.6, 0, 2.5) / 2.5 : 0, o = Math.min(1, (s - 1.2) * 2, (13.8 - s) * .8);
      g.position.set(P.x + dir * Math.min(s, far), 0, .5 + (nav.z || 0) * over);
      g.children.forEach(q => q.material.opacity = cl(o, 0, .95)); });
    signs.forEach((g, i) => { const on = !!nav && nav.door !== undefined && !rs[i], me = on && nav.door === i; g.visible = on; if (!on) return;
      g.scale.setScalar(me ? .85 : .55); g.position.y = 4.95 + Math.abs(S(t * 4)) * (me ? .3 : .1); }); }
  // x ของเป้าหมายที่อยู่คนละห้อง = ประตูที่ต้องเข้า
  const via = x => { const r = regOf(x); return r === reg ? x : reg ? REG[reg].x0 + 1.9 : ROOMS[r - 1].door; };

  L.aid = aid; L.setAid = n => { aid.falls = wrongN = n; aid.cd = 0; }; // โหมดทดสอบและชุดทดสอบ
  L.step = (dt, t, busy, hurt) => {
    aid.step(dt, t, at('boss') && boss.phase === 'dodge');
    { const r = regOf(P.x); if (r !== reg) { reg = World4.reg = r; L.snap = true; } }
    const q = quests[L.q]; if (!busy) for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].s -= dt) <= 0) timers.splice(i, 1)[0].f();
    if (L.down > 0 && (L.down -= dt) <= 0) L.respawn();
    if (!busy) { if (q) { if (q.tick) q.tick(); if (q.done()) complete(); } if (at('boss') || boss.phase !== 'wait') bossStep(dt, t, aid.wrap(hurt));
      spreadStep(dt, t);
      if (reg === 1) { keyStep(dt, t); if (!rs[0] && !prize.on && !L.hunt && keyDone() === 3) finish(); }
      if (prize.on) { prize.t += dt;
        if (near(prize.x, 1.1) && prize.t > .5) { prize.on = false; rs[reg - 1] = 1; P.cheer = 1.4; fx.win(P.x, 1); snd('fanfare'); ui.toast(TX.light, 3);
          later(1.3, () => { if (reg) leave(); }); } }
      for (const h of W.heals) if (h.visible && P.hp < 5 && Math.hypot(h.position.x - P.x, h.position.y - P.y - .8) < 1) { h.visible = false;
        fx.gem(h.position.x, h.position.y, '#ff5f7a'); ui.flyHeart(project(h.position.x, h.position.y, 0), P.hp); heal(1); snd('heal'); }
      W.cps.forEach((c, i) => {
        if (near(c.x, 1.1) && Math.abs(P.y - c.y) < .5 && P.ground && L.down <= 0 && (!c.on || i && P.hp < 5 && !c.used)) {
          const full = i && P.hp < 5 && !c.used;
        if (i) { fx.spawn(c.x, c.y); snd('checkpoint'); ui.toast(full ? Content.say.cpHeal : Content.say.cp); } c.on = true;
        if (full) { c.used = true; heal(5); } if (i) L.cp = i; save(); } });
      if (wave && wave.boss && !wave.lock) {
        const b = picks.filter(c => c.on && near(c.g.position.x, 1.8)).sort((a, b) => Math.abs(a.g.position.x - P.x) - Math.abs(b.g.position.x - P.x))[0];
        picks.forEach(c => c.on && c.set(c === b ? 'near' : '')); }
    }
    if (!busy) flyStep(dt, t); if (reg !== 2) cry.visible = ghost.root.visible = red.visible = false; cmp.g.visible = reg === 3 && cmp.k > .02;
    if (reg === 2) wireStep(busy ? 0 : dt, t); if (reg === 3) picStep(dt, t); m0.tick(dt, t); m1.tick(dt, t); routeLook(dt, t);
    { const on = reg === 2; wire.g.visible = on; ends.forEach(e => e.visible = on);
      if (!on) { orb.g.visible = false; webs.forEach(w => w.g.visible = false); } rail.g.visible = reg === 3; frames.forEach(f => f.g.visible = reg === 3);
      if (reg !== 3) rocks.forEach(r => r.g.visible = false);
      if (reg !== 1) keys.forEach(k => k.g.visible = false); post.k += ((post.on ? 1 : 0) - post.k) * Math.min(1, dt * 8);
      post.g.visible = reg === 1 && post.k > .03; post.g.scale.setScalar(post.k + .001); post.btn.tick(dt); post.btn.set(post.on && near(HK.poster, 1.7)); }
    picks.forEach(c => { if (!c.g.visible) return; c.pop = Math.min(1, c.pop + dt * 4); c.g.scale.setScalar(.2 + .8 * c.pop);
      c.gem.rotation.y = t * 1.5 + c.i; c.btn.tick(dt); });
    lightG.visible = prize.on; if (prize.on) { lightG.position.set(prize.x, 1.3 + S(t * 3) * .12, 0); lightG.rotation.y = t * 2; }
    // กรวดน้อย
    const ending = boss.phase === 'done' && !L.hunt; peb.root.visible = ending || !reg && P.x < 28;
    if (peb.root.visible) { peb.tick(t, dt, ending || L.lit && L.q === 2 && near(npcX.pebble, 16) ? 1 : 0);
      peb.root.rotation.y = ending ? .3 : cl((P.x - npcX.pebble) * .25, -.7, .7); peb.face.mood(L.lit || ending || L.q > 1 ? 'cute' : 'hurt'); }
    // ปุ่ม E: คุย เข้าออกประตู คืนกุญแจ
    let pr = null;
    if (!busy && !wave && L.down <= 0) { const E2 = (x, y, z, text, act, f) => { const v = project(x, y, z); pr = { x: v[0], y: v[1], text, act, f }; };
      if (!L.hunt && !reg &&
        near(npcX.pebble, 1.9)) E2(npcX.pebble, 2.5, -.95, '[E] คุย', '', () => ui.talk(L.q ? say.pebbleWait : say.pebble, () => L.talked = 'pebble'));
      if (!reg && L.q >= 2 && !spread &&
        !rs.includes(1)) ROOMS.forEach((r, i) => {
          if (near(r.door, 1.3) && P.y < 1 && (L.hunt || rs[i] < 1)) E2(r.door, 3.1, -2.2, '[E:เข้า] เข้าไป', 'เข้า', () => enter(i)); });
      if (reg && near(REG[reg].x0 + 1.9, 1.1) && !prize.on) E2(REG[reg].x0 + 1.9, 2.35, -2.2, '[E:กลับ] ' + TX.back, 'กลับ', leave);
      if (reg === 1 && held()) W.houses.forEach((h, i) => { if (near(h.x, 1.4) && !h.done) E2(h.x, 3.3, -2, TX.key.use, 'ไข', () => giveKey(i)); }); }
    const tm = nearGo() ? { x: GOX, go: 1 } : nearest(), mm = [m0, m1].find(m => m.on && !m.lock && near(m.cx, 1.6) && P.y < 1.5 && !near(m.lx, 1.6));
    if (pr) { ui.prompt(pr);
      if (L.use) pr.f(); } else if ((tm || mm) && !busy) {
        const v = project(tm ? tm.x : mm.cx, tm ? W.tall ? -2.7 : tm.go && touched() ? 2.8 : -.8 : LY + 1.1, 0);
        ui.prompt({ x: tm ? Math.max(v[0], 78) : v[0], y: v[1], text: '[J] ' + (tm && tm.go ? TX.route.go : TX.turn), cue: true }); } else {
          const c = busy ? null : reg === 2 ? wireCue() :
        reg === 3 && atPic() && pics.near >= 0 && !W.tall ? [P.x + (P.x > PIC.at[1] + 1.4 ? -2 : 2), .95, TX.pic.hit] : null;
        const v = c && project(c[0], c[1], 0); if (!c) aid.prompt(busy); else ui.prompt(c ? { x: v[0], y: v[1], text: c[2], cue: true } : null); }
    L.use = false;
    // มังกร
    const dv = !reg && P.x > 58; dragon.root.visible = dv && !stage.hidden;
    if (dragon.root.visible) { dragon.root.rotation.y = boss.st === 'pure' ? -.25 : -.6; dragon.root.position.x = BX + (boss.flash > 0 ? S(t * 60) * .15 : 0);
      dragon.tick(t, boss.st); }
    // ช่วงต่อทางแสง: มังกรย่อตัวให้ปากอยู่ระดับกระจกแถวล่าง และฉากหลังหรี่ลง
    low += ((route.on || fly.on ? 1 : 0) - low) * Math.min(1, dt * 9); dragon.root.scale.y = 1.12 * (1 - .21 * low); dragon.root.rotation.z = .105 * low;
    deep += ((route.done ? 1 : 0) - deep) * Math.min(1, dt * 6);
    dim.material.opacity = (.42 + .25 * deep) * low; dim.visible = low > .02;
    if (dv) stage.step(dt, busy);
    if (boss.st === 'hurt' && boss.flash <= 0 && boss.phase !== 'route' && !stage.on) boss.st = 'idle';
    ui.boss(at('boss') && !['wait', 'intro'].includes(boss.phase) && (!route.on || route.done) && !(wave && wave.boss) ?
      { left: Math.max(0, ROUNDS - boss.round - 1 + boss.hp), stun: 0, shield: false } : null);
    // เป้าหมาย คำใบ้ แถบความคืบหน้า
    let g = null, hint = '', gx = 0, gd = null; L.guide = nav = null; if (q) { g = GL[q.id]; gx = q.gx; hint = g && g[1];
      if (q.id === 'light') {
        hint = GL.turnHint; } else if (q.id === 'cave') {
          if (reg) { const r = roomGoal(); [g, gx, gd] = r; hint = g[1]; if ((miss >= 2 || reg === 3 && pics.bad.length === 3) && gd) L.guide = gd; }
        else if (P.x < 25) { g = GL.cross; hint = '';
          gx = 26; } else if (spread) { g = GL.spread;
            hint = g[1]; } else if (atM1()) { g = [''];
              hint = GL.turnHint; } else if (rs.includes(1)) { g = GL.machine; hint = ''; gx = AT.mach[1][0]; nav = { x: gx }; }
        else { const d = ROOMS.filter((r, i) => !rs[i]).map(r => r.door).sort((a, b) => Math.abs(a - P.x) - Math.abs(b - P.x))[0];
          gx = d === undefined ? P.x : d; const i = ROOMS.findIndex(r => r.door === d), s = Math.sign(gx - P.x);
          if (i >= 0) { nav = { x: gx, z: -2, door: i }; hint = near(gx, 2.5) ? g[1] : GL.go[s < 0 ? 0 : 1].replace('{ห้อง}', TX.rooms[i]);
            L.guide = near(gx, 3.6) ? [gx + .9, 2.4] : [P.x + s * 2.8, 2.5]; } } }
      if (q.id === 'boss') { const ph = boss.phase; g = ph === 'dodge' ? GL.dodge : ph === 'wait' ? GL.enter : [''];
        if (ph === 'wait' && P.x < AT.arena) nav = { x: AT.arena + 1 };
        hint = ph === 'dodge' ? aid.tip(boss) || TX.bossTips[boss.round] :
          ph === 'route' ? touched() ? '' : aidText() : wave && !wave.lock ? GL.bossHint : ''; }
      const m = !wave && q.id !== 'boss' &&
        mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && near(m.x, 6.5) &&
          Math.abs(m.y0 - P.y) < 4).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
      if (m && ui.tip(m.id, m.i)) hint = TX.tips[m.id]; }
    // พลาดครั้งที่ 2: ภูตแสงบินไปที่บานแรกที่ผิด
    if (ready() && help.n === 2) { const m = route.m[help.ask]; L.guide = [m.x - 1, m.y + 1.05]; }
    const asking = !!wave && !wave.lock && !ui.talking, sel = asking && wave.boss && picks.find(c => c.on && c.st === 'near');
    const what = i => `${ACT[i].name} = ${ACT[i].what.replace(/^การ/, '')}`;
    if (sel) hint = what(sel.id);
    if (asking && wrongN >= 4) { const i = wave.ids.indexOf(wave.type); hint = aid.point(what(wave.type));
      L.guide = wave.boss ? [picks[i].g.position.x + 1.4, 2.2] : [AT.mach[1][2] - 2.6, SY[i]]; }
    ui.pick(asking && !wave.boss && m1.on ? { by: TX.aim, text: m1.opts[m1.dir] } :
      m0.on && at('light') && P.x > 6 && !ui.talking ? { by: TX.aim, text: m0.opts[m0.dir] } : null);
    ui.banner(asking ?
      { n: wave.boss ? TX.did : TX.event, wide: true, say: wave.boss, tip: wave.boss || wrongN >= 4, text: marked(wave.text, wrongN >= 2) + (wave.boss ?
        `<div class="q">${sel ? TX.isIt.replace('{ชื่อ}', `<b class="on">${ACT[sel.id].name}</b>`) : `${TX.askTitle} <b>${TX.none}</b>`}</div>` : '') } :
      route.on && !ui.talking && !route.done ?
        { n: touched() && aidText() ? TX.route.fairy : tag.text, text: touched() && aidText() || TX.route.text[boss.round], wide: !touched() } :
      m0.on && at('light') && P.x > 6 && !ui.talking ? { n: TX.route.n, text: TX.train.ask } : null);
    if (g && g[0] && !(q.id === 'light' && m0.on && P.x > 6)) { const n = q.n && !reg && !spread && g === GL.cave; gx = via(gx);
      ui.goal(g[0], !(q.id === 'boss' && boss.phase !== 'wait') && !spread && Math.abs(gx - P.x) > 2.5 ? Math.sign(gx - P.x) : 0,
        n && ROOMS.map((r, i) => [r.col, rs[i] === 2])); } else ui.goal(''); // แสง 3 สี: เต็ม = ได้คืนแล้ว
    if (busy || L.hunt) nav = null; navLook(dt, t);
    if (L.hunt && !L.over) { const zs = Save.zones(4), z0 = zoneNow(), h = zs.find(q => q.z === z0 && q.left.length) || zs.find(q => q.left.length);
      if (h) { const x = via(h.left.map(i => World4.stars[i][0]).sort((a, b) => Math.abs(a - P.x) - Math.abs(b - P.x))[0]);
        ui.goal(`${h.name} ★ ${h.have}/${h.all}`, Math.abs(x - P.x) > 1.5 ? Math.sign(x - P.x) : 0); hint = Content.starHint; } }
    ui.hint(hint); ui.zone(zoneNow());
  };
  L.music = () => L.over ? 'win' : at('boss') && !['wait', 'done'].includes(boss.phase) ? 'boss' : wave && !wave.boss ? 'news' : 'cave';
  // จุดคำตอบสำหรับโหมดทดสอบ
  L.answer = () => {
    if (route.on) { const m = route.m.find(m => m.free && m.need && m.a !== m.ok); return ready() ? m ? [m.x, m.y + .9, -.7] : [GOX, 2.2, -.7] : null; }
    if (wave && !wave.lock) { if (wave.boss) { const c = picks.find(c => c.id === wave.type); return [c.g.position.x, 4.4, -.7]; }
      return [AT.mach[1][2] + 1.7, SY[m1.ids.indexOf(wave.type)] + .5, -.7]; } if (atPic()) return [PIC.at[1] + OFF[pics.bad[0]], 4.3, -1.4];
        const k = reg === 1 && held(); return k ? [W.houses[k.h].x, 3.9, -2] : null; };
  Object.defineProperties(L,
    { wrongN: { get: () => wrongN }, spread: { get: () => spread }, wave: { get: () => wave }, reg: { get: () => reg }, miss: { get: () => miss },
      nav: { get: () => nav } });
  return Object.assign(L,
    { crowd, boss, quests, fire, m0, m1, picks, route, trace, houseKeys: keys, held, post, orb, cry, ghost, cmp, flow, signs, tag, beads, help, mates,
      startRoute, BX, GOX, X4, dots, cross, rings, webs, rocks, pics,
      prize,
      OFF, XS, LX, RX, PLAN, lane: XS, enter, leave, finish: nextRound });
}
