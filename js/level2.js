/* ด่าน 2 เมืองขนมหวาน: ภารกิจ จุดพัก เรียงแชท ลานหน้ากาก บทลงโทษ บอสมาดามคัสตาร์ด และการบันทึก
   โครงเดียวกับ level1.js: quests เรียงตามลำดับ, apply(now) คือผลที่ค้างอยู่ในฉาก ใช้ซ้ำตอนโหลดเกม */
function makeLevel2({ scene, W, P, fx, mons, ui, topAt, keys, project, epic }) {
  const { T, G, B, tor, lathe, mat } = Clay, S = Math.sin, PI = Math.PI, TX = Content2, say = TX.say, KEY = 'linlin-level2', snd = Sound.play,
    { H, PEAK, zoneAt, path, floorAt, npcX, AT, PAIR, BONUS } = World2, C0 = AT.plaza, K0 = AT.boss, O0 = AT.order;
  const near = (x, r) => Math.abs(P.x - x) < r, on = f => floorAt(P.y, P.x) === f, friends = mons.filter(m => !m.extra), crowd = mons.filter(m => m.extra),
    timers = [], later = (s, f) => timers.push({ s, f }),
    shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const targets = [], L = { targets, cp: 0, q: 0, score: Array(6).fill(null), down: 0, over: false },
    aid = makeAid({ scene, P, fx, ui, project }, TX.aidTips);

  // ── บันทึกเกม ──
  const read = () => { try { const s = JSON.parse(Boot.get(KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } };
  const save = () => { if (L.hunt) return;
    Boot.set(KEY,
      JSON.stringify({ v: 1, cp: L.cp, q: L.q, round: boss.round, score: L.score, masks: maskN, gems: gems.map(g => g.got),
        used: W.cps.map(c => c.used ? 1 : 0), pure: friends.map(m => m.st === 'pure' ? 1 : 0), done: false })); };
  L.saved = read; L.erase = () => Save.erase(2);

  // ── ตัวละคร ──
  const folk = (col, hat, mask, x, y, z, s) => { const f = W.folk(col, hat, mask); f.root.position.set(x, y, z); f.root.scale.setScalar(s); scene.add(f.root);
    return f; };
  const mom = folk('#ffd9ea', 'bow', 0, npcX.mom, 0, -.95, 1.35), kid = folk('#fffaf4', 'cap', 0, K0 + 2.4, PEAK, -2, .95);

  // ── คำพูด 3 ใบ: ตัวละครใส่หน้ากากยืนอยู่ใต้ใบ มีปุ่มแดงให้ฟาด (ใช้ทั้งเรียงแชท ลานหน้ากาก และบอส) ──
  const GL = TX.goal, XP = TX.explain, EDGE = { '': '#cdbcf0', near: '#ffb400', ok: '#2fbf66', stamp: '#ff3b4e' },
    plain = s => s.replace(/\*/g, '').replace(/\|/g, ' ');
  let wave = null, maskN = -1, wrongN = 0, spread = 0; // wave = { type, part, then, lock, stage } หรือ { order, n }; stage = ช่วงสลับร่างของบอส
  const RINGS = ['#ff7a1a', '#1f8fff', '#22b35e'], cols = ['#ffe3b8', '#cdeeff', '#e6d8ff'], bubbles = [0, 1, 2].map(i => {
    const g = G(scene), b = { i, g, on: false, st: '', pop: 0, hot: 0, fade: 1, shake: 0, gone: 0 }; g.visible = false;
    const pole = G(g);
    for (const d of [-.98, .98]) { Clay.cap(pole, .08, 2, '#ffffff', d, 1.05, -.14);
      for (let k = 0; k < 6; k++) tor(pole, .085, .03, '#ff6f91', d, .3 + k * .32, -.14, PI / 2 + .4);
      lathe(pole, [[.3, 0], [.27, .08], [.12, .14], [0, .15]], '#ffb0d2', d, 0, -.14); }
    Clay.bake(pole); // เสาสองข้าง ไม่บังหน้าตัวละคร
    // วงสีใต้ร่าง (ตัวช่วยเมื่อผิดครบ 2 ครั้ง): มองตามตอนสลับได้ง่าย
    b.ring = G(g, 0, .05, -.4); tor(b.ring, 1.25, .1, mat(RINGS[i], { glow: .7 }), 0, 0, 0, PI / 2).castShadow = false; b.ring.visible = false;
    b.who = [folk(cols[i], 'cream', 1, 0, 0, 0, 1), folk('#ffd766', 'pudding', 1, 0, 0, 0, 1.1)];
    b.who.forEach(f => { scene.remove(f.root); g.add(f.root); f.root.position.set(0, 0, -.75); });
    b.btns = [TX.open, TX.order.btn].map(s => W.button(g, 2.3, 1.98, s)); b.btn = b.btns[0]; b.card = G(g, 0, 3.42, 0);
    b.m = W.board(b.card, 3.5, 2.3, 0, 0, .05, (c, w, h) => {
      const ord = wave && wave.order, H2 = h - 40, col = EDGE[b.st]; c.fillStyle = b.shut ? b.ring.visible ? RINGS[i] : '#a48bff' : col; c.beginPath();
      c.roundRect(4, 4, w - 8, H2 - 8, 60); c.fill();
      if (!ord) { c.beginPath(); c.moveTo(w / 2 - 44, H2 - 12); c.lineTo(w / 2, h - 4); c.lineTo(w / 2 + 44, H2 - 12); c.fill(); }
      c.fillStyle = b.shut ? '#efe6ff' : b.st === 'ok' ? '#edfff3' : '#ffffff'; c.beginPath(); c.roundRect(18, 18, w - 36, H2 - 36, 48); c.fill();
      if (b.shut) { W.txt(c, '?', w / 2, H2 / 2 + 14, 270, b.ring.visible ? RINGS[i] : '#7a4fd0'); return; }
      const head = ord ? 0 : 118;
      if (!ord) { c.textAlign = 'center'; W.txt(c, b.by || '', w / 2, 80, 58, '#7a4fd0'); c.fillStyle = '#e6dcf5'; c.fillRect(60, 122, w - 120, 5); }
      const ls = (b.text || '').split('|'); c.font = '500 74px Mitr, sans-serif'; let px = Math.min(74, (H2 - head - 50) / ls.length / 1.24);
      for (const s of ls) px = Math.min(px, 74 * (w - 84) / Math.max(1, c.measureText(plain(s)).width));
      ls.forEach((s, k) => { const y = head + (H2 - head) / 2 + (k - (ls.length - 1) / 2) * px * 1.26; c.font = `500 ${px}px Mitr, sans-serif`;
        let x = w / 2 - c.measureText(plain(s)).width / 2; W.txt(c, plain(s), w / 2, y, px, '#3d2360');
        if (b.hint) s.split('*').forEach((q, n) => { const tw = c.measureText(q).width;
          if (n % 2) { c.fillStyle = '#ff8a00'; c.fillRect(x, y + px * .5, tw, 8); } x += tw; }); });
      if (b.st === 'ok' && !ord) { c.fillStyle = '#2fbf66'; c.beginPath(); c.arc(w - 82, 76, 44, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 13;
        c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(w - 102, 78); c.lineTo(w - 88, 94); c.lineTo(w - 61, 60); c.stroke(); }
      if (b.st === 'stamp') { c.save(); c.translate(w / 2, H2 / 2 + 30); c.rotate(-.14); c.fillStyle = '#ffffffd9'; c.strokeStyle = '#ff3b4e';
        c.lineWidth = 13; c.beginPath(); c.roundRect(-290, -70, 580, 140, 26); c.fill(); c.stroke(); W.txt(c, TX.stamp, 0, 6, 96, '#ff3b4e'); c.restore(); }
      if (b.cut) aid.cutDraw(c, w, H2);
    });
    b.set = s => { if (b.st !== s) { b.st = s; b.m.draw(); } b.btn.set(s === 'near'); };
    targets.push(b.tg = { solo: true, r: 1.85, get x() { return g.position.x; }, get y() { return g.position.y + 1.2; }, ball: .8,
      on: () => b.on && !b.cut && wave && !wave.lock && !wave.stage && !(wave.hold > 0) && !ui.talking, hit: () => (wave.order ? ordered : struck)(b) });
    return b;
  });
  const put3 = (list, xs, y, kind) => list.forEach((o, i) => { const b = bubbles[i];
    Object.assign(b, { why: '', bad: false, hint: false, by: '', to: undefined, shut: false, cut: false }, o,
      { on: true, st: '', pop: 0, shake: 0, gone: 0, dim: false });
    b.g.position.set(xs[i], y, -.6); b.g.visible = true; b.btn = b.btns[kind === 2 ? 1 : 0]; b.btns.forEach(q => { q.g.visible = q === b.btn; q.set(false); });
    b.who.forEach((f, k) => { f.root.visible = k === kind; f.wear(); f.face.mood('cute'); }); b.m.draw(); });
  const next = {}; function ask(type, xs, part, then) { // part 0 = ลานหน้ากาก, 1 = บอส; ผิดแล้วสลับชุดหลักกับชุดสำรอง
    const k = part * 3 + type, set = next[k] === undefined ? Math.random() * 2 | 0 : next[k]; next[k] = 1 - set; const q = TX.asks[type][part][set];
    wave = { type, part, then, lock: false };
    put3(shuffle([{ by: q.a[0], text: q.a[1], bad: true }, ...q.no.map(([by, text, why]) => ({ by, text, why }))]).map(o => ({ ...o, hint: wrongN >= 2 })),
      xs, part ? PEAK : H[2], part);
    if (wrongN >= 3) aid.cut(bubbles.find(b => !b.bad)); // ผิดครบ 3: เหลือ 2 ร่าง และไม่สลับแล้ว
    if (part && wrongN < 3) wave.stage = 'read'; bubbles.forEach(b => b.ring.visible = !!part && wrongN === 2); snd('page');
  }
  /* ── บอสสลับร่าง: อ่านคำพูดให้ครบโดยไม่จับเวลา (read) กด E เมื่อจำได้ แล้วใบคำพูดปิด 3 ร่างสลับที่กันช้า ๆ (swap) จึงฟาดได้
     รอบ 1 สลับครั้งเดียว ครั้งแรกตัวจริงขยับเสมอ; ตอบผิด 1 ครั้งสลับช้าลง, 2 ครั้งมีวงสีใต้แต่ละร่าง, 3 ครั้งไม่สลับและเหลือ 2 ร่าง ── */
  const SWAPS = [1, 2, 3], SWAP = [1.25, 1.1, 1], swapTime = () => SWAP[boss.round] * (wrongN ? 1.6 : 1);
  const shut = v => bubbles.forEach(b => { b.shut = v; b.set(''); b.m.draw(); });
  function startSwap() { shut(true); snd('curse'); Object.assign(wave, { stage: 'swap', left: SWAPS[boss.round], t: -.7, pair: null }); }
  function swapStep(dt) { const w = wave; w.t += dt; if (w.t < 0) return;
    if (!w.pair) { const real = bubbles.findIndex(b => b.bad), other = shuffle([0, 1, 2].filter(i => i !== real)), old = w.last,
      pair = old === undefined || Math.random() < .5 ? [real, other[0]] : other;
      w.pair = (pair[0] + pair[1] === old ? [real, other.find(i => i + real !== old)] : pair).map(i => ({ b: bubbles[i], x: bubbles[i].g.position.x }));
      snd('roll'); }
    const k = Math.min(1, w.t / swapTime()), e = k * k * (3 - 2 * k);
    w.pair.forEach((q, i) => { const p = q.b.g.position; p.x = q.x + (w.pair[1 - i].x - q.x) * e; p.z = -.6 + S(k * PI) * (i ? -1.5 : .35); });
    if (k < 1) return; w.last = bubbles.indexOf(w.pair[0].b) + bubbles.indexOf(w.pair[1].b); w.pair = null; w.t = -.25; snd('thud');
    if (--w.left <= 0) { w.stage = null; w.hold = .3; }
  }
  let posed = -1;
  const pose = (type, part, then) => { const id = part * 3 + type; if (posed === id) return then(); posed = id; snd('page');
    ui.ask({ n: part ? `รอบ ${boss.round + 1} จาก ${ROUNDS}` : `โจทย์ข้อ ${type + 1} จาก 3`, text: TX.types[type].ask, how: part && TX.swapHow }, then); };
  const clearWave = () => { bubbles.forEach(b => { b.on = false; b.g.visible = false; }); wave = null; };
  const loseHeart = () => {
    if (P.arm || P.hp > 1) { if (P.arm) P.arm = 0; else P.hp--; ui.hp(P.hp, P.arm); fx.hurt(P.x, P.y); snd('hurt'); } }; // ตอบผิดไม่ทำให้หัวใจดวงสุดท้ายหาย
  function struck(b) {
    const w = wave, id = w.part ? 3 + boss.round : w.type, x = b.g.position.x, y = b.g.position.y, quote = { by: b.by, text: plain(b.text) }, f = b.who[w.part];
    w.lock = true; if (b.shut) shut(false); b.btn.press(); snd('press'); fx.hit(x, y + 1.9, P.face); f.open();
    if (b.bad) {
      if (L.score[id] === null) L.score[id] = 1; f.face.mood('bad'); later(.35, () => { b.set('stamp'); snd('stamp'); fx.slam(x, y + 2.6); b.shake = .3; });
      later(1.15, () => { b.gone = .01; snd('crumple'); fx.djump(x, y + .6); });
      later(1.5,
        () => { snd('right');
          ui.explain({ ok: true, head: XP.right, ...quote, why: TX.types[w.type].why,
            next: !w.part && w.type < 2 && { n: `โจทย์ข้อ ${w.type + 2} จาก 3`, text: TX.types[posed = w.type + 1].ask } },
            () => { clearWave(); wrongN = 0; w.then(); }); });
      return;
    }
    L.score[id] = 0; wrongN++; f.face.mood('happy'); const heart = wrongN >= 2 && (P.arm || P.hp > 1), notes = [w.part ? XP.king : XP.spread];
    if (heart) notes.push(XP.heart); notes.push(...aid.notes(wrongN));
    later(.3, () => { b.set('ok'); b.shake = .5; });
    later(1, () => { snd('wrong'); ui.explain({ ok: false, head: XP.wrong, ...quote, why: b.why, notes }, () => {
      if (heart) loseHeart(); if (w.part) { clearWave(); angry(); return; }
      const from = bubbles.find(q => q.bad).g.position.x; spread = 1; ui.toast(TX.spreadToast, 3); snd('spread');
      crowd.slice(0, Math.min(2, wrongN)).forEach(m => shadows.push({ m, k: 0, x0: from, g: shadowBall() })); later(.5, clearWave); save();
    }); });
  }
  const shadows = [],
    shadowBall = () => { const g = G(scene); B(g, .3, mat('#8a4fe0', { glow: .3 }), 0, 0, 0); Clay.glow(g, 2, '#a45cf0', 0, 0, -.1, .8); return g; };
  function spreadStep(dt, t) {
    for (let i = shadows.length - 1; i >= 0; i--) { const s = shadows[i], k = s.k = Math.min(1, s.k + dt / 1.1), left = s.m.home < C0;
      s.g.position.set(s.x0 + (s.m.x - s.x0) * k, H[2] + 3.3 + S(k * PI) * 1.1 - k * 2.4, .3); s.g.scale.setScalar(1 + S(t * 14) * .15);
      if (k === 1) { scene.remove(s.g); shadows.splice(i, 1);
        Object.assign(s.m,
          { st: 'idle', hp: 3, tm: 1.4, spot: s.m.spot || s.m.home, home: C0 + (left ? -3.8 : 3.8), lo: C0 + (left ? -6.8 : 1.4),
            hi: C0 + (left ? -1.6 : 6.4) });
        fx.djump(s.m.x, H[2] + .4); snd('curse'); } }
    if (spread === 1 && !shadows.length) spread = 2;
    if (spread === 2 && !wave && crowd.every(m => m.st === 'pure')) { spread = 3; later(.9, () => { spread = 0; maskWave(maskN); }); }
    for (const m of crowd) { m.z += ((m.st === 'pure' ? -1.7 : 0) - m.z) * Math.min(1, dt * 4); if (m.st === 'pure' && m.spot) m.home = m.spot;
      if (m.st === 'pure') m.x += (m.home - m.x) * Math.min(1, dt * 1.5); }
  }

  /* ── ต่อแชทกลับเข้าโทรศัพท์: ภูตแสงใส่คำทักทายให้ดูก่อน แล้วผู้เล่นเลือกอีก 2 ใบ ผิดไม่เสียอะไร
     กันการเลือกโดยไม่ตั้งใจ (ฟาดค้างมาจากการสู้): รอ ORDER_WAIT วินาที และต้องปล่อยปุ่มตีก่อน จึงรับการฟาด ── */
  const ORDER_WAIT = .8, DX = 2.1;
  let orderN = -1, chat = null,
    oops = 0; // orderN: -1 = ยังไม่เริ่ม, 3 = ครบ; chat = { n, pop } ข้อความที่อยู่ในโทรศัพท์แล้ว; oops = เวลาที่โชว์คำใบ้เมื่อเลือกผิด
  const startOrder = () => { const [a, c] = shuffle([1, 2]); orderN = 0; chat = { n: 0, pop: 0 }; wave = { order: true, lock: true };
    put3([a, 0, c].map(id => ({ text: TX.parts[id].text, id })), [O0 - 3.7, O0, O0 + 3.7], 0, 2); snd('page');
    ui.talk(say.order, () => later(.3, () => fill(bubbles[1]))); };
  // ใบที่ถูกลอยเข้าโทรศัพท์ แล้วใบที่เหลือขยับมาชิดกัน
  function fill(b) {
    const x = b.g.position.x; wave.lock = true; b.st = 'ok'; b.on = false; b.btn.set(false); b.m.draw(); fx.gem(x, 3, TX.parts[b.id].col);
    snd(orderN < 2 ? 'gem' : 'right'); later(.45, () => { b.gone = .01; });
    later(.8,
      () => { b.g.visible = false; orderN++; chat = { n: orderN, pop: 1 }; snd('bounce');
        const rest = bubbles.filter(q => q.on).sort((p, q) => p.g.position.x - q.g.position.x);
        rest.forEach((q, i) => q.to = O0 + (rest.length < 2 ? 0 : i ? DX : -DX)); });
    later(ui.side() ? 1.4 : 3,
      () => { chat.pop = 0;
        if (orderN < 3) Object.assign(wave, { lock: false, hold: ORDER_WAIT }); else { chat.pop = 1;
          ui.talk(say.ordered, () => { clearWave(); chat = null; L.talked = 'order'; }); } });
  }
  function ordered(b) { b.btn.press(); snd('press'); fx.hit(b.g.position.x, 1.9, P.face);
    if (b.id !== orderN) { b.shake = .5; snd('wrong'); oops = 4; return; } oops = 0; fill(b); }

  // ── ชิ้นส่วนแชท ──
  const gems = W.gems.map((m, i) => ({ m, got: false, x: m.position.x, y: m.position.y })), nGems = () => gems.filter(g => g.got).length,
    take = (g, i) => { g.got = ui.got[i] = true; g.m.visible = false; }, heal = n => { if (P.hp < 5) { P.hp = Math.min(5, P.hp + n); ui.hp(P.hp, P.arm); } };
  gems.forEach((g, i) => ui.got[i] = false);
  /* เดินเลยชิ้นไหนไปแล้ว ชิ้นนั้นปลิวตามมาอยู่ข้างหน้า ไม่ต้องเดินย้อน */
  function gemFly(dt) { gems.forEach((g, i) => { if (g.got) return;
    if (g.fly) { const f = g.fly, k = f.t = Math.min(1, f.t + dt / .9), e = k * k * (3 - 2 * k); g.x = f.x + (f.x1 - f.x) * e;
      g.y = f.y + (f.y1 - f.y) * e + S(k * PI) * 1.4; if (k === 1) g.fly = null; g.m.position.set(g.x, g.y, 0); return; }
    if (!at('parts') || !on(0) || !P.ground || P.x < g.x + 5) return;
    let x = Math.min(P.x + 3.4, AT.stair[1] - 4);
    while (topAt(x) < -9 || gems.some(o => o !== g && !o.got && Math.abs((o.fly ? o.fly.x1 : o.x) - x) < 2)) x += 1;
    g.fly = { t: 0, x: g.x, y: g.y, x1: x, y1: topAt(x) + 1.25 }; ui.toast(say.partFly, 3); snd('spawn'); }); }
  /* บันไดลูกกวาด: ตกครบ 2 ครั้ง มีก้อนเมฆรองใต้ขั้นล่าสุด ไม่ต้องปีนใหม่จากพื้น */
  const stair = { top: -1, miss: 0, fell: false };
  function stairStep() { if (!at('climb')) return; const k = World2.STAIR.indexOf(P.on);
    if (P.ground) { stair.fell = false; if (k >= 0) stair.top = k; else if (P.y < 1) stair.top = -1; return; }
    const y = stair.top > 0 ? World2.pads[World2.STAIR[stair.top]][1] : 0; if (!y || stair.fell || P.vy >= 0 || P.y > y - .5) return;
    stair.fell = true; if (++stair.miss > 1 && W.cloud(y - 1.7)) { ui.toast(say.cloud, 3.4); snd('unlock'); } }

  // ── บอสมาดามคัสตาร์ด ──
  const BX = K0, LX = BX - 15.4, XS = [BX - 11.5, BX - 7.8, BX - 4.1], HP = 5, ROUNDS = 3, STUN = [6, 5, 5], king = Cast.make('custard');
  king.root.position.set(BX, PEAK, 0); scene.add(king.root);
  const shell = G(scene, BX, PEAK + 1.9, 0); let shellK = 0; // เกราะค่อย ๆ โตขึ้นมา ไม่โผล่ทันที
  {
    const m = new T.MeshBasicMaterial({ color: '#ffb0e0', transparent: true, opacity: .26, depthWrite: false }),
      q = Clay.put(shell, new T.SphereGeometry(2.35, 32, 24), m);
    q.castShadow = q.receiveShadow = false;
    for (let i = 0; i < 3; i++) tor(shell, 2.38, .05, mat('#ffe0f2', { glow: .6 }), 0, 0, 0, i * 1.05, i * .8).castShadow = false; }
  const boss = { m: king, phase: 'wait', round: 0, hp: 5, t: 0, stun: 0, st: 'idle', plan: [], shots: [], flash: 0, thick: 0, x: BX, y: 0, jump: null,
    wind: 0 };
  /* wave = คลื่นคาราเมล, slam = กระโดดทับวงแดง, wind = พัดลมผลักไปหาคาราเมลร้อน, mask = หน้ากากโฉบ
     รอบ 1 คลื่นกับกระโดดทับ / รอบ 2 เพิ่มลม / รอบ 3 หน้ากากโฉบต่อด้วยคลื่น */
  const PLAN = [['wave', 'slam', 'wave'], ['wind', 'slam', 'wind'], [['mask', 'wave'], 'slam', ['mask', 'wave']]],
    PACE = [{ warn: .8, gap: 1.05, v: 5.4 }, { warn: .75, gap: .9, v: 6 }, { warn: .7, gap: 1.4, v: 6.2 }],
      pace = () => aid.pace(PACE[Math.min(ROUNDS - 1, boss.round)]);
  // คาราเมลร้อนริมลาน (มีเฉพาะตอนลมพัด) และเส้นลม
  const pool = G(scene, LX + .5, PEAK, 0);
  { lathe(pool, [[0, .1], [1.1, .09], [1.35, .03], [1.38, 0]], mat('#d9691e', { rough: .1, glow: .25 }));
    for (let i = 0; i < 5; i++) B(pool, .16, mat('#ffb04a', { glow: .4, rough: .1 }), -.8 + i * .4, .1, S(i * 2) * .5);
    tor(pool, 1.42, .05, mat('#ff3f6a', { glow: .6 }), 0, .04, 0, PI / 2); pool.visible = false; }
  const gust = G(scene, 0, PEAK, 0), gustM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .7, depthWrite: false }),
    gusts = Array.from({ length: 14 },
      (_, i) => { const o = Clay.cap(gust, .03, 1.2 + i % 3 * .5, gustM, 0, .4 + (i * .37) % 3.4, (i % 3 - 1) * .6, 0, 0, PI / 2);
        o.castShadow = o.receiveShadow = false; return o; });
  const aim = G(scene, 0, PEAK, 0); tor(aim, 1.5, .07, mat('#ff3f6a', { glow: .6 }), 0, .05, 0, PI / 2);
  const aimD = Clay.put(aim, new T.CircleGeometry(1.5, 32), new T.MeshBasicMaterial({ color: '#ff3f6a', transparent: true, opacity: .35, depthWrite: false }),
    0, .04, 0, -PI / 2);
  aim.visible = false;
  const shown = () => !(boss.phase === 'shield' && wave); // แยกร่างอยู่: ตัวจริงซ่อน เหลือ 3 ร่างใส่หน้ากาก
  targets.push({ get x() { return boss.x; }, y: PEAK + 1, r: 2.3, ball: 1.3,
    on: () => shown() && !boss.jump && ['dodge', 'shield', 'stun'].includes(boss.phase) && !ui.talking, hit(n, big) {
    if (boss.phase !== 'stun') { fx.djump(boss.x - 1.8 * Math.sign(boss.x - P.x || 1), PEAK + 1); snd('block'); ui.toast(say.guard); return; }
    boss.hp -= n; boss.flash = .15; fx.hit(BX - .9, PEAK + 1.5, P.face, big); snd('hit'); snd('king'); if (boss.hp <= 0) nextRound();
  } });
  const calmDown = () => { boss.shots.forEach(s => scene.remove(s.g)); boss.shots = []; Object.assign(boss, { x: BX, y: 0, jump: null, wind: 0, next: null });
    aim.visible = false; };
  function startRound(keep) { calmDown(); clearWave(); if (keep !== true) boss.thick = 0;
    Object.assign(boss, { phase: 'dodge', hp: keep === true ? boss.hp : HP, stun: 0, t: 1.2, plan: aid.plan(PLAN[boss.round]), st: 'idle' });
    if (boss.round || aid.falls > 2) berry.set(BX - 12.4 + Math.random() * 3); }
  function angry() { boss.thick = Math.min(3, boss.thick + 1);
    Object.assign(boss, { phase: 'dodge', st: 'attack', t: 1.4, next: null, plan: aid.plan(PLAN[boss.round]) }); snd('laugh'); fx.warn(BX, PEAK); }
  /* ฉากจบรอบขั้น 2: แสงกระจาย ร่างแยก 2 ร่างกระเด็นออกข้างแล้วแตกเป็นลูกอม; ชนะแล้วลูกอมโปรยทั่วลาน
     ร่างแยกเป็นโมเดลรวมชิ้น 2 ร่างวาดพร้อมกัน จึงเพิ่มแค่ราว 3 ครั้งต่อเฟรม */
  const CANDY = ['#ff6fa8', '#ffd23f', '#7fe0d0', '#b79bf5', '#ff9a5a'], twin = { t: 9, D: new T.Object3D(), TO: [-5.2, 3.2], m: [] }; king.tick(0, 'hurt');
  for (const p of Herd.bake(king.root, .06)) { const mt = p.mat.clone(), m = new T.InstancedMesh(p.geo, mt, 2);
    Object.assign(mt, { transparent: true, opacity: .5 });
    m.renderOrder = p.top ? 3 : 2; twin.m.push(m); scene.add(m); epic.prep(m); }
  function twinStep(dt) { const w = twin, was = w.t; w.t += dt; const on = w.t < .62, D = w.D; if (was < .62 || on) w.m.forEach(m => { m.visible = on; });
    if (was < .5 && w.t >= .5) { snd('pop');
      w.TO.forEach(x => fx.spray('dot', 12, { x: BX + x, y: PEAK + 1.5, g: 7, drag: .8, size: .17, life: 1 }, [2.5, 6], CANDY, .3, 2.84)); }
    if (!on) return; const k = Math.min(1, w.t / .42), e = 1 - (1 - k) ** 3, q = w.t > .48 ? Math.max(.01, 1 - (w.t - .48) / .13) : .4 + .5 * e;
    w.TO.forEach((x, i) => { D.position.set(BX + x * e, PEAK + S(k * PI) * .9 + (w.t > .48 ? (1 - q) * .8 : 0), -1.1);
      D.rotation.set(0, -.45, (i ? -.5 : .5) * e);
      D.scale.copy(king.root.scale).multiplyScalar(q); D.updateMatrix(); w.m.forEach(m => m.setMatrixAt(i, D.matrix)); });
    w.m.forEach(m => { m.instanceMatrix.needsUpdate = true; }); }
  function blow() { boss.lean = 1; twin.t = 0; epic.freeze(.14); epic.rays(BX - .8, PEAK + 1.7, 6.2, { c: '#ffd9ec', d: .9 }); snd('spread');
    fx.spray('petal', 14, { x: BX - 1, y: PEAK + 1.8, z: .6, g: 3, drag: 1.2, size: .17, life: 1.2 }, [3, 7], CANDY); }
  function nextRound() { boss.round++; boss.stun = 0; blow();
    if (boss.round < ROUNDS) { snd('gem'); ui.toast(say.weak.replace('{n}', ROUNDS - boss.round)); startRound(); boss.t = 1.9; save();
      return; }
    fx.fall(BX - 6, PEAK + 7, 17, 60, 1.5, CANDY, ['dot', 'petal', 'star']);
    boss.hp = 0; boss.phase = 'end'; boss.st = 'pure'; boss.t = 1.6; fx.purify(BX, PEAK); fx.win(BX - 5, PEAK + 1); snd('purify'); snd('fanfare');
    P.cheer = 3; }
  const berry = (() => { const g = W.heals[0].clone(); scene.add(g); g.visible = false; W.heals.push(g);
    return { g, set(x) { g.position.set(x, PEAK + .7, 0); g.visible = true; fx.star(x, PEAK + .9); } }; })();
  function fire(kind) {
    if (kind === 'wave') { const g = G(scene, boss.x - 1.8, PEAK, 0);
      [['#b85a28', .75], ['#e8892e', .52], ['#ffd766', .3]].forEach(([c, r]) => tor(g, r, .1, mat(c, { glow: .35 }), 0, 0, 0, 0, 0, 0, PI));
      boss.shots.push({ kind, g, x: g.position.x, v: pace().v }); }
    if (kind === 'slam') { const to = Math.max(LX + 1.6, Math.min(BX - 3.4, P.x)); boss.jump = { a: BX, b: to, t: 0, d: 1.15 * aid.slow(), st: 0 };
      aim.position.x = to;
      aim.visible = true; snd('jump'); }
    if (kind === 'wind') { boss.wind = 2.6; later(1.0, () => { if (boss.phase === 'dodge') { fire('wave'); snd('wave'); } }); }
    if (kind === 'mask') { const g = G(scene, BX - 1, PEAK + 2.6, .1);
      Clay.puff(g, [[0, -.5], [-.5, -.12], [-.55, .26], [-.24, .43], [0, .39], [.24, .43], [.55, .26], [.5, -.12]], .08, .06, '#ffc6e0', 0, 0, 0);
      const f = Clay.face(g, .52, 0, -.02, -.4, 1, 1, 1, { s: 34, gap: 1.45, dy: 6 }); f.mood('angry');
      boss.shots.push({ kind, g, a: BX - 1, m: P.x, b: Fly.move(World2, PEAK, BX - 1, Math.max(LX - 3, P.x - 5), .5), t: 0, d: 1.35 * aid.slow(), x: BX }); }
  }
  function bossStep(dt, t, hurt) {
    const b = boss, rel = P.y - PEAK; b.flash = Math.max(0, b.flash - dt);
    for (let i = b.shots.length - 1; i >= 0; i--) {
      const s = b.shots[i]; let dead = false;
      if (s.kind === 'wave') { s.x -= s.v * dt; s.g.position.x = s.x; s.g.scale.setScalar(1 + S(t * 18) * .07);
        if (Math.abs(s.x - P.x) < .62 && rel < .75) hurt(s.x, 'wave'); dead = s.x < LX - 1; }
      else { s.t += dt; const k = Math.min(1, s.t / s.d), q = k < .5 ? k * 2 : (k - .5) * 2; s.x = k < .5 ? s.a + (s.m - s.a) * q : s.m + (s.b - s.m) * q;
        const y = .75 + 2 * (2 * k - 1) ** 2; s.g.position.set(s.x, PEAK + y, .1); s.g.rotation.set(0, -.7, S(t * 14) * .2);
        if (Math.abs(s.x - P.x) < .8 && y - .55 < rel + 1.3 && y + .5 > rel) hurt(s.x, 'mask'); dead = k === 1; }
      if (dead) { scene.remove(s.g); b.shots.splice(i, 1); }
    }
    // กระโดดทับ: ลอยขึ้น ลงในวงแดง พักครู่หนึ่ง แล้วกระโดดกลับที่
    if (b.jump) { const j = b.jump; j.t += dt; const k = Math.min(1, j.t / j.d);
      if (j.st === 0) { b.x = j.a + (j.b - j.a) * k; b.y = 3 * 4 * k * (1 - k); aimD.scale.setScalar(Math.max(.05, k));
        if (k === 1) { b.y = 0; aim.visible = false; fx.land(b.x, PEAK, true); fx.slam(b.x, PEAK); snd('thud');
          if (Math.abs(b.x - P.x) < 1.55 && rel < 1.7) hurt(b.x, 'slam'); Object.assign(j, { st: 1, t: 0, d: .8 }); } }
      else if (j.st === 1) { if (k === 1) Object.assign(j, { st: 2, t: 0, d: .85, a: b.x, b: BX }); }
      else { b.x = j.a + (j.b - j.a) * k; b.y = 2.4 * 4 * k * (1 - k);
        if (k === 1) { b.x = BX; b.y = 0; b.jump = null; fx.land(BX, PEAK, true); snd('thud'); } } }
    // ลม: ผลักไปทางซ้าย เดินสู้ลมได้; คาราเมลร้อนริมลาน
    const hotPool = b.phase === 'dodge' && b.round === 1; pool.visible = hotPool;
    if (b.wind > 0) { b.wind -= dt; if (P.dodge <= 0 && P.hurt <= 0) P.x -= 2.9 / aid.slow() * dt; snd('wind'); }
    if (hotPool && P.x < LX + 1.7 && rel < .35 && P.ground) hurt(P.x - 1, 'wind'); if (hotPool) pool.scale.setScalar(1 + S(t * 5) * .04);
    gust.visible = b.wind > 0; if (gust.visible) gusts.forEach((o, i) => { o.position.x = BX - 1 - ((t * (11 + i % 4) + i * 3.1) % 17); });
    if (b.phase === 'dodge') {
      b.t -= dt;
      if (b.next && b.t <= 0) {
        [].concat(b.next).forEach((k, i) => {
          const f = () => { if (b.phase === 'dodge') { fire(k); if (k === 'wave') snd('wave'); if (k === 'mask') snd('buzz'); } }; i ? later(.95, f) : f(); });
        b.t = b.next === 'wind' ? 2.6 : pace().gap; b.next = null; b.st = 'attack'; }
      else if (b.t <= 0 && !b.jump && !b.wait) {
        if (b.plan.length) { b.next = b.plan.shift(); b.st = 'warn'; snd('warn'); b.t = pace().warn; } else { b.st = 'idle';
          if (!b.shots.length && b.wind <= 0 && !timers.length) { b.phase = 'shield';
            pose(b.round, 1,
              () => { fx.purify(BX, PEAK); snd('spread');
                ask(b.round, XS, 1,
                  () => { b.phase = 'stun'; b.thick = 0; b.stun = STUN[b.round]; b.st = 'hurt'; snd('shatter'); snd('stun'); fx.slam(BX - .6, PEAK);
                    fx.win(BX - 1, PEAK + .6); }); }); } } }
    }
    if (b.phase === 'stun') { b.stun -= dt; if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx.charge(BX, PEAK + 3.9, 1);
      if (b.stun <= 0) { ui.toast(say.awake); startRound(true); } }
    if (b.phase === 'end' && (b.t -= dt) <= 0) { b.phase = 'done'; aid.win(); berry.g.visible = false; Ally.runIn(mom.root, BX - 6.1, PEAK, -1.4);
      Ally.hopTo(kid.root, BX - 4.4, PEAK, -1.1);
      ui.talk(say.bossEnd,
        () => { L.over = true; complete(); L.erase();
          const first = L.score.filter(v => v === 1).length, medal = Save.medalOf(first), isNew = Save.pass(2, medal); snd('unlock');
          ui.end({ medal, isNew, saved: friends.filter(m => m.st === 'pure').length, savedAll: friends.length, first, all: 6 }); }); }
  }

  // ── ลำดับภารกิจ ──
  const open = id => now => { W.openGate(id, now); if (!now) snd('gate'); }, GX = [C0 - 3.7, C0, C0 + 3.7];
  const maskWave = n => ask(n, GX, 0, () => { maskN = n + 1; save(); if (maskN < 3) introMask(); else { ui.toast(say.masksDone, 4.5); P.cheer = 2; } }),
    introMask = () => { if (maskN < 0) maskN = 0; pose(maskN, 0, () => maskWave(maskN)); };
  let told = false;
  const quests = [
    { id: 'meet', gx: npcX.mom, done: () => L.talked === 'mom', apply: open('mom') },
    { id: 'bounce', gx: 12.4, done: () => P.x > 14.5 && P.ground && P.y > 3.5 },
    { id: 'parts', gx: () => { const r = gems.filter(g => !g.got).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; return r ? r.x : P.x; },
      tick() {
        if (P.x < O0 - 7.7) told = false; else if (!told && nGems() < 3 && P.ground && P.x > O0 - 5.3) { told = true;
          ui.talk([['ภูตแสง', say.needPart.replace('{n}', 3 - nGems()), 'parts']]); } },
      done: () => nGems() === 3 },
    { id: 'order', gx: O0,
      tick() {
        if (orderN < 0 && P.ground && P.x > O0 - 5.1 && on(0) && !mons.some(m => m.up && ['warn', 'attack'].includes(m.st) && near(m.x, 5))) startOrder(); },
      done: () => L.talked === 'order',
      apply: now => { orderN = 3; W.openStair(now); if (!now) { snd('bridge'); ui.toast(TX.order.short, 3.6); fx.gem(AT.stair[1] + 1.5, 3, '#ffd23f'); } } },
    { id: 'climb', gx: AT.stair[1] + 1.6, done: () => on(1) && P.ground && P.x < 84.9 },
    { id: 'river', gx: World2.cps[3][0], done: () => on(1) && P.ground && P.x < World2.cps[3][0] + .6 },
    { id: 'climb2', gx: AT.jump, done: () => on(2) && P.ground },
    { id: 'masks', gx: C0, n: () => [Math.max(0, maskN), 3],
      tick() {
        if (!wave && !spread && !ui.talking && on(2) && P.ground && P.x > C0 - 5.6) {
          if (maskN < 0) ui.talk(say.masks, introMask); else if (maskN < 3) introMask(); } },
      done: () => maskN === 3 && !ui.talking, apply: open('masks') },
    { id: 'boss', gx: BX - 12,
      tick() {
        if (boss.phase === 'wait' && P.x > BX - 13.5 && P.y > PEAK - .1) { boss.phase = 'intro';
          if (boss.round) startRound(); else ui.talk(say.boss, startRound); } },
      done: () => false }
  ];
  function complete() { const q = quests[L.q]; if (!q) return; if (q.apply) q.apply(false); fx.star(P.x, P.y + 1.8); snd('quest'); L.q++; if (!L.over) save(); }
  const at = k => quests[L.q] && quests[L.q].id === k;

  // ── เริ่ม / โหลด / ล้มแล้วเริ่มที่จุดพัก ──
  const fell = { cp: -1, n: 0 }; let slips = 0;
  L.respawn = () => { const [x, y] = World2.cps[L.cp]; P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = 0; P.hp = 5; P.inv = P.fade = 1.5; L.clear();
    if (fell.n >= 2 && fell.cp === L.cp && !P.arm) { P.arm = 1; ui.toast(Content.say.armor, 3.5); snd('unlock'); } ui.hp(5, P.arm); fx.spawn(P.x, P.y);
    snd('spawn');
    if (boss.phase !== 'done' && at('boss')) { calmDown(); clearWave(); timers.length = 0; berry.g.visible = false; aid.back();
      Object.assign(boss, { phase: 'wait', thick: 0, hp: HP, stun: 0, st: 'idle' }); } };
  L.fell = harm => { if (P.kn > 0) { P.inv = 1.2; return; } P.inv = P.fade = 1.5; fx.hurt(P.x, P.y); snd('hurt'); ui.toast(say.river); harm();
    if (on(1)) L.miss('river'); };
  // พลาดแม่น้ำครบ 2 ครั้ง: เวเฟอร์ช้าลงและบิสกิตอยู่ได้นานขึ้น
  L.miss = k => { if (k === 'river' && ++slips === 2) { W.ease.river = true; later(1.6, () => { ui.toast(say.ease, 4); snd('unlock'); }); } };
  L.faint = () => { if (fell.cp !== L.cp) Object.assign(fell, { cp: L.cp, n: 0 }); fell.n++;
    if (at('boss') && !['wait', 'done'].includes(boss.phase)) aid.fall();
    L.down = 1.3; snd('faint'); ui.toast(Content.say.down, 3); };
  const zoneNow = () => zoneAt(P.x, P.y);
  L.star = i => { Save.star(2, i); hud(); const zs = Save.zones(2), here = zs.find(z => z.z === zoneNow()), left = zs.filter(z => z.left.length);
    if (!left.length) { P.cheer = 3; fx.win(P.x, P.y); snd('fanfare'); ui.toast(say.starAll, 4);
      if (L.hunt) later(2.2, () => { L.over = true; ui.end({ hunt: true, medal: Save.progress().medal[2] || 'bronze' }); }); } else if (L.hunt && here &&
        !here.left.length) {
        snd('unlock'); ui.toast(say.starZone.replace('{ช่วง}', here.name).replace('{ต่อไป}', left[0].name), 4); } };
  const startHunt = z => { L.hunt = true; for (; L.q < quests.length; L.q++) if (quests[L.q].apply) quests[L.q].apply(true); gems.forEach(take);
    friends.forEach(m => m.st = 'pure'); boss.phase = 'done'; boss.st = 'pure'; W.cps.forEach(c => c.on = true);
    const zs = Save.zones(2), q = zs.find(q => q.z === z && q.left.length) || zs.find(q => q.left.length) || zs[0],
      s = q.left.length ? path(...World2.stars[q.left[0]]) : 0;
    L.cp = World2.cps.reduce((n, c, i) => path(...c) <= s + 1 ? i : n, 0); L.respawn(); };
  L.start = s => {
    W.townSign.visible = true; // หน้าแรกซ่อนป้ายไว้ ไม่ให้ทับเมนู
    W.markStars(Save.own(2)); if (s && s.hunt !== undefined) { startHunt(s.hunt); hud(); return; }
    if (s && !s.done) { L.cp = W.cps[s.cp] ? s.cp : 0;
      if (Array.isArray(s.score) && s.score.length === 6) L.score = s.score.map(v => v === 1 || v === 0 ? v : null);
      if (s.masks > 0) maskN = Math.min(3, s.masks); boss.round = Math.min(ROUNDS - 1, s.round || 0);
      for (; L.q < Math.min(s.q, quests.length - 1); L.q++) if (quests[L.q].apply) quests[L.q].apply(true);
      (s.gems || []).forEach((v, i) => { if (v && gems[i]) take(gems[i], i); }); (s.used || []).forEach((v, i) => { if (W.cps[i]) W.cps[i].used = !!v; });
      if (s.pure && s.pure.length === friends.length) s.pure.forEach((v, i) => { if (v) friends[i].st = 'pure'; }); if (pairDone()) W.openBonus(true);
      W.cps.forEach((c, i) => c.on = i <= L.cp); L.respawn(); }
    else ui.talk(say.intro);
    W.cps[0].on = true; hud();
  };
  const hud = L.hud = () => { ui.hp(P.hp, P.arm); const n = Save.total(2); ui.stars(n.have, n.all); };
  L.onPure = () => {
    if (!bonus && pairDone()) { bonus = true;
      later(.7, () => { W.openBonus(); snd('bridge'); const q = World2.pads[BONUS]; fx.gem(q[0], q[1] + .6, '#ffd23f'); ui.toast(say.bonus, 4); }); }
    save(); };

  // ── กล่องขนมปริศนา: ฟาดแล้วแตก บางกล่องมีหัวใจ (ช่วยเหลือช่วงหลังสู้) ──
  let bonus = false; const pairDone = () => PAIR.every(i => friends[i].st === 'pure'), PIX = ['#ff7fb8', '#7fd8ff', '#ffd23f', '#b99cff'];
  const boxHeart = W.boxes.map(b => { if (!b.heart) return null; const g = W.heals[0].clone(); g.visible = false; scene.add(g); W.heals.push(g); return g; });
  const openBox = (b, i) => { if (b.open) return; b.open = true; b.g.visible = false; const y = b.y + .7; fx.hit(b.x, y, P.face, true); snd('shatter');
    PIX.forEach((c, k) => later(k * .09, () => fx.gem(b.x - .6 + k * .4, y + .3 + k % 2 * .5, c))); snd('gem');
    if (boxHeart[i]) { boxHeart[i].position.set(b.x, b.y + .76, 0); boxHeart[i].visible = true; ui.toast(say.boxHeart, 3); } else ui.toast(say.box, 3); };
  W.boxes.forEach((b, i) => targets.push({ x: b.x, y: b.y + 1, r: 1.9, ball: .9, on: () => !b.open && Math.abs(P.y - b.y) < 3 && !ui.talking && !wave,
    hit: () => openBox(b, i) }));

  // ── กล้องและกำแพง ──
  L.quiet = () => !!wave || gems.some(g => !g.got && near(g.x, 4) && Math.abs(g.y - P.y) < 5);
  const atChat = () => at('order') && !!wave && P.x > O0 - 7.7 && P.x < O0 + 7.3 && on(0);
  L.cam = () => boss.phase !== 'wait' && at('boss') || L.over && !L.hunt ? W.tall && wave ? [XS[1], 15.5, 1.38, PEAK] : [BX - 6.3, 17.6, 1.7, PEAK] :
    atChat() ? ui.side() ? [O0 + 2.3, 16.6, 1.38, 0] : [O0, 15.5, 1.38, W.tall ? 0 : .5] :
      at('masks') && on(2) && P.x > C0 - 6.2 && P.x < C0 + 6.2 ? [C0, 15.5, 1.38, H[2]] : null;
  L.walls = ox => {
    for (const g of W.gates) if (!g.open && Math.abs(P.y - g.y) < 9 && ox < g.x && P.x > g.x - .5) { P.x = g.x - .5; P.vx = 0; }
    if (on(1)) P.x = Math.max(28.7, P.x);
    if (!P.ground && P.y > H[1] + 3.6 && ox < 33.4 &&
      ox > 28) P.x = Math.max(30.4, P.vy > 10 && P.y < H[2] ? Math.min(P.x, 32.6) : P.x); // ดีดจากเยลลี่ยักษ์: ไม่ให้ลอยไปชนท้องชั้น 3
    if (at('boss') && boss.phase !== 'wait') P.x = Math.max(LX, P.x); if (!L.over && P.y > PEAK - 3) P.x = Math.min(P.x, BX - 1.7);
  };

  /* ลูกศรไปหาจุด (x, y): ถ้าอยู่คนละชั้น ให้ชี้ไปทางขึ้นหรือทางลง */
  const arrow = (x, y) => { const a = floorAt(P.y, P.x), b = floorAt(y, x), to = a === b ? x : b > a ? (a ? AT.jump : AT.stair[1] + 1.6) : a === 2 ? 32 : 87;
    return Math.abs(to - P.x) > 1.5 ? Math.sign(to - P.x) : 0; };
  L.aid = aid; L.setAid = n => { aid.falls = wrongN = n; aid.cd = 0; }; // โหมดทดสอบและชุดทดสอบ
  L.step = (dt, t, busy, hurt) => {
    aid.step(dt, t, at('boss') && boss.phase === 'dodge');
    const q = quests[L.q]; if (!busy) for (let i = timers.length - 1; i >= 0; i--) if ((timers[i].s -= dt) <= 0) timers.splice(i, 1)[0].f();
    if (L.down > 0 && (L.down -= dt) <= 0) L.respawn();
    if (!busy) {
      if (q) { if (q.tick) q.tick(); if (q.done()) complete(); }
      if (at('boss') || boss.phase !== 'wait') bossStep(dt, t, aid.wrap(hurt)); spreadStep(dt, t);
      gemFly(dt); stairStep();
      gems.forEach((g, i) => {
        if (!g.got && L.q > 0 && Math.hypot(g.x - P.x, g.y - P.y - .8) < 1.35) { g.fly = null; take(g, i); fx.gem(g.x, g.y, TX.parts[i].col); snd('gem');
          const left = 3 - nGems(); ui.toast(left ? say.gotPart.replace('{n}', left) : say.gotAll, left ? 2.6 : 3.4); save(); } });
      for (const h of W.heals) if (h.visible && P.hp < 5 && Math.hypot(h.position.x - P.x, h.position.y - P.y - .8) < 1) { h.visible = false;
        fx.gem(h.position.x, h.position.y, '#ff5f7a'); ui.flyHeart(project(h.position.x, h.position.y, 0), P.hp); heal(1); snd('heal'); }
      W.cps.forEach((c, i) => {
        if (near(c.x, 1.1) && Math.abs(P.y - c.y) < .5 && P.ground && L.down <= 0 && (!c.on || i && P.hp < 5 && !c.used)) {
          const full = i && P.hp < 5 && !c.used; if (i) { fx.spawn(c.x, c.y); snd('checkpoint'); ui.toast(full ? Content.say.cpHeal : Content.say.cp); }
          c.on = true; if (full) { c.used = true; heal(5); } if (i > L.cp) L.cp = i; save(); } });
      if (wave && wave.hold > 0 && (wave.hold > dt || !keys.has('a') && P.atk <= 0)) wave.hold -= dt; oops = Math.max(0, oops - dt);
      let best = null;
      for (const b of bubbles) if (b.tg.on() && Math.abs(P.y - b.g.position.y) < 3) { const d = Math.abs(b.g.position.x - P.x);
        if (d < b.tg.r && (!best || d < best[1])) best = [b, d]; }
      if (wave && !wave.lock) bubbles.forEach(b => { const n = best && best[0] === b ? 'near' : ''; if (b.on) b.set(n); b.dim = best && !n; });
      if (wave && wave.stage === 'read' && L.use) startSwap(); else if (wave && wave.stage === 'swap') swapStep(dt);
    }
    bubbles.forEach(b => {
      if (b.g.visible) { if (b.to !== undefined) b.g.position.x += (b.to - b.g.position.x) * Math.min(1, dt * 5); b.pop = Math.min(1, b.pop + dt * 4);
        b.shake = Math.max(0, b.shake - dt); if (b.gone) b.gone = Math.min(1, b.gone + dt * 3);
        const f = b.st === 'near' || b.st === 'stamp' || b.st === 'ok' && wave && wave.lock && !wave.order;
        b.hot += ((f ? 1 : 0) - b.hot) * Math.min(1, dt * 10); b.fade += ((b.dim && !f ? 0 : 1) - b.fade) * Math.min(1, dt * 10);
        b.g.scale.setScalar(.2 + .8 * b.pop); b.card.scale.setScalar((1 + b.hot * .08) * (1 - b.gone) + .001);
        b.card.rotation.z = S(b.shake * 40) * b.shake * .25 + b.gone * 2; b.card.position.set(0, 3.42 + b.hot * .04 + S(t * 2 + b.i * 2) * .03, b.hot * .25);
        for (const q of [b.m, b.btn.label]) q.material.color.setRGB(.56 + .44 * b.fade, .53 + .47 * b.fade, .64 + .36 * b.fade); b.btn.tick(dt);
        b.who.forEach(w => { if (w.root.visible) { w.root.scale.setScalar(Math.max(.01, 1 - b.gone)); w.tick(t + b.i, dt, b.st === 'near' ? .6 : 0); } }); } });
    // พิ้งค์มาร์ชและน้องมาร์ช
    mom.root.visible = L.over || boss.phase === 'done' || P.x < 24 && on(0);
    if (mom.root.visible) { mom.tick(t, dt, boss.phase === 'done' ? 1 : .3);
      mom.root.rotation.y = boss.phase === 'done' ? -.4 : Math.max(-.7, Math.min(.7, (P.x - npcX.mom) * .25));
      mom.face.mood(L.q > 0 || boss.phase === 'done' ? 'cute' : 'hurt'); }
    const ending = boss.phase === 'done' || boss.phase === 'end'; kid.root.visible = P.x > C0 + 8.8 && P.y > H[2] - 1 && !L.hunt;
    if (kid.root.visible) { kid.tick(t, dt, ending ? 1 : 0); kid.root.rotation.y = ending ? .2 : -.5; kid.face.mood(ending ? 'happy' : 'hurt'); }
    if (near(npcX.mom, 1.9) && on(0) && !busy && !L.hunt) { const v = project(npcX.mom, 2.3, -.95); ui.prompt({ x: v[0], y: v[1], text: '[E] คุย' });
      if (L.use) ui.talk(L.q ? say.momWait : say.mom, () => L.talked = 'mom'); }
    else if (wave && wave.stage === 'read' && !busy) { const v = project(XS[1], PEAK - .55, 1.2);
      ui.prompt({ x: v[0], y: v[1], text: GL.ready, act: 'จำได้' }); }
    else aid.prompt(busy);
    L.use = false;
    // บอส
    const bv = P.x > C0 + 8.8 && P.y > H[2] - 1; king.root.visible = bv && shown();
    shell.visible = king.root.visible && !boss.jump && !(boss.lean > .15) && ['wait', 'intro', 'dodge', 'shield'].includes(boss.phase);
    if (!bv) { pool.visible = gust.visible = false; }
    boss.lean = Math.max(0, (boss.lean || 0) - dt * 1.5); twinStep(dt); shellK += ((shell.visible ? 1 : 0) - shellK) * Math.min(1, dt * 7);
    if (king.root.visible) { king.root.rotation.y = boss.st === 'pure' ? -.1 : -.45; king.root.rotation.z = -.26 * S(boss.lean * PI * .5);
      king.root.position.set(boss.x + (boss.flash > 0 ? .15 : 0) + boss.lean * .4, PEAK + boss.y, 0);
      king.tick(t, boss.lean > .3 && boss.st !== 'pure' ? 'hurt' : boss.st); shell.rotation.set(t * .4, t * .6, 0);
      shell.scale.setScalar((1 + boss.thick * .06) * shellK + .001); shell.children[0].material.opacity = .24 + boss.thick * .12; }
    ui.boss(at('boss') && !['wait', 'intro'].includes(boss.phase) ?
      { left: ROUNDS - boss.round - 1 + boss.hp / HP + (boss.round >= ROUNDS ? 1 : 0), stun: boss.phase === 'stun' ? boss.stun / STUN[boss.round] : 0,
        shield: ['dodge', 'shield'].includes(boss.phase) } :
      null);
    // เป้าหมาย คำใบ้ แถบความคืบหน้า
    let g = null, hint = '', gx;
    if (q) { g = GL[q.id]; gx = typeof q.gx === 'function' ? q.gx() : q.gx; hint = g && g[1];
      if (q.id === 'boss') {
        g = boss.phase === 'dodge' ? GL.dodge :
          boss.phase === 'shield' ? ['', wave && wave.stage ? GL[wave.stage] : GL.pickHint] :
            boss.phase === 'stun' ? GL.stun : boss.phase === 'wait' ? GL.enter : null;
        hint = boss.phase === 'dodge' ? aid.tip(boss) || (boss.jump && !boss.jump.st ? TX.slamTip : TX.bossTips[boss.round]) :
          g ? g[1] : ''; } else if (q.id === 'masks' &&
          spread) {
          g = GL.spread;
          hint = g[1]; } else if (q.id === 'masks' && wave) { g = [''];
            hint = GL.pickHint; } else if (q.id === 'order' && (!wave || wave.lock)) hint = ''; else if (q.id === 'order' && oops > 0) hint = TX.order.no;
      if (q.id === 'bounce' && P.x > 13.8) hint = ''; if (q.id === 'climb' && P.x < 83.7) hint = ''; }
    if (q && ['parts', 'river', 'masks'].includes(q.id) && !wave) {
      const m = mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && near(m.x, 6.5) &&
        Math.abs(m.y0 - P.y) < 4).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0],
        r = on(1) && q.id === 'river', box = W.boxes.some(b => !b.open && near(b.x, 2.4) && Math.abs(b.y - P.y) < 1),
        tip = P.y > 1.5 && q.id === 'parts' ? '' :
          m ? m.id :
            box ? 'box' :
              q.id === 'parts' && !gems[2].got && P.x > 58.5 && P.x < 66.2 ? 'macaron' :
                r && P.x > 63.5 && P.x < 71.5 ? 'wafer' : r && P.x > 53.5 && P.x < 63.6 ? 'biscuit' : '';
      if (tip) hint = m && tip === m.id && !ui.tip(tip, m.i) ? '' : TX.tips[tip]; }
    const ord = wave && wave.order, asking = !!wave && !wave.lock && !ui.talking,
      sel = asking && bubbles.find(b => !b.shut && (b.st === 'near' || wave.stage === 'read' && near(b.g.position.x, 1.85)));
    { const b = asking && !ord && !wave.stage && wrongN >= 4 && bubbles.find(b => b.bad); L.guide = b ? [b.g.position.x + 1.5, b.g.position.y + 2.2] : null;
      if (b) hint = aid.point(TX.types[wave.type].why); }
    ui.pick(sel && !(ord && oops > 0) ? { by: sel.by || TX.order.from, text: sel.text, hint: sel.hint } : null);
    ui.banner(asking ?
      ord ? { chat: orderN, text: TX.order.ask[orderN], low: false } :
        { n: wave.part ? `รอบ ${boss.round + 1}/${ROUNDS}` : `ข้อ ${wave.type + 1}/3`, text: TX.types[wave.type].ask, low: wave.part,
          tip: wrongN >= 4 && !wave.stage } :
      null);
    W.plazaSign.visible = !(asking && !ord && !wave.part);
    if (g && g[0] && !ord) { const n = q.n && q.n();
      ui.goal(g[0] + (n && !spread ? ` ${n[0]}/${n[1]}` : ''),
        !(q.id === 'boss' && boss.phase !== 'wait') && !wave && !spread && Math.abs(gx - P.x) > 2.5 ? Math.sign(gx - P.x) : 0,
        q.id === 'parts'); } else ui.goal('');
    if (L.hunt && !L.over) {
      const zs = Save.zones(2), z0 = zoneNow(),
        h = zs.find(q => q.z === z0 && q.left.length) || zs.filter(q => q.left.length).sort((a, b) => Math.abs(a.z - z0) - Math.abs(b.z - z0))[0];
      if (h) { const d = s => Math.abs(path(...s) - path(P.x, P.y)), s = h.left.map(i => World2.stars[i]).sort((a, b) => d(a) - d(b))[0];
        ui.goal(`${h.name} ★ ${h.have}/${h.all}`, arrow(...s)); hint = Content.starHint; } }
    ui.hint(hint, ord && oops > 0); ui.chat(chat && atChat() ? chat : null); ui.zone(zoneNow());
  };
  L.music = () => L.over ? 'win' : at('boss') && !['wait', 'done'].includes(boss.phase) ? 'boss' : P.y > H[2] - 1 ? 'news' : 'candy';
  Object.defineProperties(L,
    { wrongN: { get: () => wrongN }, spread: { get: () => spread }, wave: { get: () => wave }, orderN: { get: () => orderN }, chat: { get: () => chat } });
  return Object.assign(L, { crowd, boss, bubbles, quests, gems, fire, PLAN, lane: XS });
}
