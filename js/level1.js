/* ด่าน 1: ภารกิจ จุดพัก ฟองข้อความ บอส และการบันทึก
   ภารกิจเรียงเป็นลำดับใน quests; apply(now) คือผลที่ค้างอยู่ในฉากหลังทำเสร็จ ใช้ซ้ำตอนโหลดเกม (now = true) */
function makeLevel1({ scene, W, P, fx, mons, ui, topAt, keys, project }) {
  const { T, G, B, tor, lathe, mat } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI, say = Content.say, KEY = 'linlin-level1', { zones, gateX, npcX, VILLAGE } = World1;
  const near = (x, r) => Math.abs(P.x - x) < r, shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const targets = [], L = { targets, cp: 0, q: 0, first: 0, tried: 0, down: 0, over: false };

  // ── บันทึกเกม: ถ้าเครื่องไม่ให้บันทึกหรือไฟล์เสีย เกมยังเล่นได้ตามปกติ ──
  const read = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.v === 1 ? s : null; } catch (e) { return null; } };
  const write = s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { } };
  const save = () => write({ v: 1, cp: L.cp, q: L.q, round: boss.round, first: L.first, tried: L.tried, gems: gems.map(g => g.got), stars: W.stars.map(s => s.visible ? 0 : 1), pure: mons.map(m => m.st === 'pure' ? 1 : 0), done: false });
  L.saved = read; L.erase = () => { try { localStorage.removeItem(KEY); } catch (e) { } };

  // ── ชาวบ้าน ──
  const villager = (x, s, z = -.9) => { const m = Cast.make('mushroom'); m.root.position.set(x, 0, z); m.root.scale.setScalar(s); scene.add(m.root); return { x, m }; };
  const elder = s => { const { body } = s.m, w = mat('#ffffff', { rough: .9 }); [[0, .3, .4, .17], [-.15, .36, .37, .13], [.15, .36, .37, .13], [0, .16, .37, .12]].forEach(q => B(body, q[3], w, q[0], q[1], q[2], 1, 1, .7)); const c = G(body, .56, 0, .25); Clay.cap(c, .045, .8, '#b0764a', 0, .42, 0); tor(c, .12, .045, '#b0764a', -.12, .86, 0, 0, 0, 0, PI); return s; };
  const npcs = [Object.assign(elder(villager(npcX.elder, 1.15)), { key: 'talk', lines: say.elderA }), Object.assign(villager(npcX.kid, .8), { key: 'kid', lines: say.village }), Object.assign(elder(villager(npcX.guide, 1.15)), { key: 'rest', lines: say.review })];

  // ── ฟองข้อความ ──
  const EDGE = { idle: '#c9b8f0', near: '#ffb400', ok: '#35c46a' };
  const bubbles = [0, 1, 2].map(i => {
    const g = G(scene), b = { i, g, on: false, st: '', pop: 0 }; g.visible = false;
    b.m = W.board(g, 3.5, 3, 0, 2.62, 0, (c, w, h) => {
      const H = h * .66, col = EDGE[b.st || 'idle']; for (const [q, f] of [[0, col], [14, b.st === 'ok' ? '#eafff0' : '#ffffff']]) { c.fillStyle = f; c.beginPath(); c.roundRect(8 + q, 8 + q, w - 16 - q * 2, H - q * 2, 70 - q); c.fill(); c.beginPath(); c.moveTo(w / 2 - 74 + q * 1.4, H - 14 - q * .6); c.lineTo(w / 2, h - 12 - q * 2.2); c.lineTo(w / 2 + 74 - q * 1.4, H - 14 - q * .6); c.fill(); }
      const ls = (b.text || '').split('|'); let px = 74; for (const s of ls) { c.font = '500 74px Mitr, sans-serif'; px = Math.min(px, 74 * (w - 90) / Math.max(1, c.measureText(s).width)); } px = Math.min(px, 260 / ls.length); const y0 = H / 2 + 6 - (ls.length - 1) * px * .66; ls.forEach((s, k) => W.txt(c, s, w / 2, y0 + k * px * 1.32, px, '#4a2c6e'));
      if (b.st === 'ok') { c.fillStyle = '#35c46a'; c.beginPath(); c.roundRect(w / 2 - 130, H - 40, 260, 74, 37); c.fill(); W.txt(c, 'เหมาะสม', w / 2, H, 50, '#ffffff'); }
    });
    b.set = s => { if (b.st !== s) { b.st = s; b.m.draw(); } };
    targets.push(b.tg = { solo: true, r: 1.85, get x() { return g.position.x; }, y: 1, ball: .6, on: () => b.on && b.st !== 'ok' && !ui.talking, hit: () => struck(b) }); return b;
  });
  let wave = null; // { type, then, missed }
  const pools = {}, deal = (k, n) => { if (!pools[k] || !pools[k].length) pools[k] = shuffle(Array.from({ length: n }, (_, i) => i)); return pools[k].pop(); };
  function ask(type, xs, part, then) { // part 0 = ประตูฟอง, 1 = บอส
    const bad = Content.bad[type][part * 2 + deal('b' + type + part, 2)], a = deal('o' + part, 6); let b2 = deal('o' + part, 6); if (b2 === a) b2 = (a + 1) % 6;
    wave = { type, then, missed: false }; shuffle([[bad, null], Content.ok[part * 6 + a], Content.ok[part * 6 + b2]]).forEach(([text, why], i) => { const b = bubbles[i]; Object.assign(b, { text, why, bad: why === null, on: true, st: '', pop: 0 }); b.g.position.set(xs[i], 0, -.55); b.g.visible = true; b.m.draw(); fx.star(xs[i], 2.4); });
  }
  const clearWave = () => { bubbles.forEach(b => { b.on = false; b.g.visible = false; }); wave = null; };
  function struck(b) {
    const w = wave; if (!w) return;
    if (!b.bad) { w.missed = true; b.set('ok'); fx.hit(b.g.position.x, 1.4, P.face); ui.talk([['ภูตแสง', `${say.wrong} ${b.why} ลองหาฟองอื่นนะ`]]); return; }
    L.tried++; if (!w.missed) L.first++; fx.gem(b.g.position.x, 2.6, '#ff7fb0'); fx.purify(b.g.position.x, 0); clearWave(); ui.talk([['ภูตแสง', `${say.right}${Content.types[w.type].full}`]], w.then);
  }

  // ── เป้าของลานฝึกและเครื่องผลึก ──
  let dummyHp = 3, dummyT = 0, shot = 0; const at = k => quests[L.q] && quests[L.q].id === k;
  targets.push({ x: 22, y: 1, r: 1.9, on: () => dummyHp > 0, hit(n) { dummyHp -= at('hit') ? n > 1 ? 1 : n : 0; dummyT = .4; fx.hit(22, 1, P.face); } });
  targets.push({ x: 31, y: 1, r: 0, ball: .7, on: () => !shot, hit() { shot = 1; fx.gem(31, 1.1, '#ffd23f'); } });
  let ran = false; targets.push({ x: W.machine.x, y: 1, r: 2.2, on: () => !ran && !ui.talking, hit() { if (!at('machine')) { fx.hit(W.machine.x, 1, P.face); if (L.q < 8) ui.talk([['ภูตแสง', say.needMore]]); return; } ran = true; W.machine.run(); fx.gem(W.machine.x, 1.4, '#5fe4ff'); } });

  // ── ผลโหวต ──
  const gems = W.gems.map((m, i) => ({ m, got: false, x: m.position.x, y: m.position.y })), nGems = () => gems.filter(g => g.got).length;
  const nPure = () => mons.slice(VILLAGE).filter(m => m.st === 'pure').length, heal = n => { if (P.hp < 5) { P.hp = Math.min(5, P.hp + n); ui.hp(P.hp); } };

  // ── บอสราชาดอกลำโพง ──
  const BX = 163, XS = [151.1, 154.8, 158.5], HP = 8, king = Cast.make('flower'); king.root.position.set(BX, 0, 0); scene.add(king.root);
  const shell = G(scene, BX, 1.9, 0); { const m = new T.MeshBasicMaterial({ color: '#b07cff', transparent: true, opacity: .26, depthWrite: false }); const q = Clay.put(shell, new T.SphereGeometry(2.35, 32, 24), m); q.castShadow = q.receiveShadow = false; for (let i = 0; i < 3; i++) { const r = tor(shell, 2.38, .05, mat('#e3c8ff', { glow: .6 }), 0, 0, 0, i * 1.05, i * .8); r.castShadow = false; } }
  const boss = { m: king, phase: 'wait', round: 0, hp: HP, t: 0, stun: 0, st: 'idle', plan: [], shots: [], flash: 0 };
  const PLAN = [['wave', 'wave', 'wave'], ['drop', 'drop', 'drop', 'drop'], ['wave', 'drop', 'wave', 'drop', 'wave']];
  targets.push({ get x() { return BX; }, y: 1, r: 2.3, ball: 1.3, on: () => ['dodge', 'shield', 'stun'].includes(boss.phase) && !ui.talking, hit(n, big) {
    if (boss.phase !== 'stun') { fx.djump(BX - 1.8, 1); ui.toast('ราชายังมีเกราะอยู่'); return; }
    boss.hp -= n; boss.flash = .15; fx.hit(BX - .9, 1.5, P.face, big); if (boss.hp <= 0) nextRound();
  } });
  const dropShots = () => { boss.shots.forEach(s => scene.remove(s.g)); boss.shots = []; };
  function startRound(keep) { dropShots(); clearWave(); Object.assign(boss, { phase: 'dodge', hp: keep === true ? boss.hp : HP, stun: 0, t: 1.2, plan: [...PLAN[boss.round]], st: 'idle' }); if (boss.round) berry.set(149.6 + Math.random() * 3); }
  function nextRound() { boss.round++; boss.stun = 0; if (boss.round < 3) { fx.gem(BX, 2.4, '#ffd23f'); ui.toast('ราชาอ่อนแรงลงแล้ว! อีก ' + (3 - boss.round) + ' รอบ'); startRound(); save(); return; } boss.hp = 0; boss.phase = 'end'; boss.st = 'pure'; boss.t = 1.6; fx.purify(BX, 0); fx.win(BX - 5, 1); P.cheer = 3; }
  const berry = (() => { const g = W.heals[0].clone(); scene.add(g); g.visible = false; return { g, set(x) { g.position.set(x, .85, 0); g.visible = true; fx.star(x, .9); } }; })();
  function fire(kind) {
    if (kind === 'wave') { const g = G(scene, BX - 1.8, 0, 0); [['#c77dff', .75], ['#ff9a3c', .52], ['#ffe06a', .3]].forEach(([c, r]) => tor(g, r, .1, mat(c, { glow: .4 }), 0, 0, 0, 0, 0, 0, PI)); boss.shots.push({ kind, g, x: g.position.x }); }
    else for (const x of [P.x, P.x + (P.x > 154 ? -3.4 : 3.4)]) { const g = G(scene, x, 0, 0), ring = tor(g, .95, .06, mat('#ff3f6a', { glow: .6 }), 0, .05, 0, PI / 2), disc = Clay.put(g, new T.CircleGeometry(.95, 32), new T.MeshBasicMaterial({ color: '#ff3f6a', transparent: true, opacity: .35, depthWrite: false }), 0, .04, 0, -PI / 2), bud = G(g, 0, 8, 0); lathe(bud, [[0, -.5], [.35, -.35], [.5, .1], [.3, .5], [0, .6]], '#ff5f9f'); Cast.leaf(bud, .5, 0, .5, 0, 0, 0, .8); Cast.leaf(bud, .5, 0, .5, 0, 0, 0, -.8); boss.shots.push({ kind, g, x, bud, ring, disc, t: 1.25 }); }
  }
  function bossStep(dt, t, hurt) {
    const b = boss; b.flash = Math.max(0, b.flash - dt);
    for (let i = b.shots.length - 1; i >= 0; i--) {
      const s = b.shots[i]; let dead = false;
      if (s.kind === 'wave') { s.x -= 5.4 * dt; s.g.position.x = s.x; s.g.scale.setScalar(1 + S(t * 18) * .07); if (Math.abs(s.x - P.x) < .62 && P.y < .75) hurt(s.x); dead = s.x < 147; }
      else { s.t -= dt; s.bud.position.y = .5 + Math.max(0, s.t) * 9; s.bud.rotation.y = t * 6; s.disc.scale.setScalar(Math.max(.05, 1 - s.t / 1.25)); if (s.t <= 0) { dead = true; fx.land(s.x, 0, true); fx.bounce(s.x, .1); if (Math.abs(s.x - P.x) < 1.05 && P.y < 1.5) hurt(s.x); } }
      if (dead) { scene.remove(s.g); b.shots.splice(i, 1); }
    }
    if (b.phase === 'dodge') {
      b.t -= dt; if (b.next && b.t <= 0) { fire(b.next); b.next = null; b.st = 'attack'; b.t = 1.05; } else if (b.t <= 0 && b.plan.length) { b.next = b.plan.shift(); b.st = 'warn'; b.t = .8; } else if (b.t <= 0) { b.st = 'idle'; if (!b.shots.length) { b.phase = 'shield'; ask(b.round, XS, 1, () => { b.phase = 'stun'; b.stun = 6; b.st = 'hurt'; fx.slam(BX - .6, 0); fx.win(BX - 1, .6); }); } }
    }
    if (b.phase === 'stun') { b.stun -= dt; if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx.charge(BX, 3.9, 1); if (b.stun <= 0) { ui.toast('ราชาหายมึนแล้ว ลองอีกครั้งนะ'); startRound(true); } } // พลังที่ลดไปแล้วไม่คืน แต่ต้องหาฟองแบบเดิมอีกครั้ง
    if (b.phase === 'end' && (b.t -= dt) <= 0) { b.phase = 'done'; ui.talk(say.bossEnd, () => { L.over = true; complete(); write({ v: 1, done: true }); ui.end({ stars: W.stars.filter(s => !s.visible).length, starsAll: W.stars.length, saved: mons.filter(m => m.st === 'pure').length, savedAll: mons.length, first: L.first, all: L.tried }); }); }
  }

  // ── ลำดับภารกิจ ──
  const open = id => now => W.openGate(id, now), GX = [121.4, 125, 128.6];
  const gateWave = n => ask(n, GX, 0, () => { gateN = n + 1; if (gateN < 3) introWave(); else ui.talk(say.gateDone); }), introWave = () => { if (gateN < 0) gateN = 0; ui.talk([['ภูตแสง', `แบบที่ ${gateN + 1}: หาข้อความที่${Content.types[gateN].full}`]], () => gateWave(gateN)); }; let gateN = -1, met = false;
  const quests = [
    { id: 'walk', gx: 4, done: () => P.x > 3.6, apply: () => { W.ring.visible = false; } },
    { id: 'jump', gx: 8.5, done: () => P.x > 7 && P.ground && P.y > 1.2 },
    { id: 'glide', gx: 19, done: () => P.x > 18 && P.ground },
    { id: 'hit', gx: 22, done: () => dummyHp <= 0, n: () => [3 - Math.max(0, dummyHp), 3], apply: now => { dummyHp = 0; W.openGate('dummy', now); } },
    { id: 'shoot', gx: 26.5, done: () => shot, apply: now => { shot = 1; W.target.visible = false; W.openGate('shoot', now); } },
    { id: 'roll', gx: 33.5, done: () => P.x > 35.2, apply: () => { W.curtain.visible = false; } },
    { id: 'talk', gx: npcX.elder, done: () => L.talked === 'talk', apply: open('talk') },
    { id: 'field', gx: () => { const r = gems.filter(g => !g.got).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; return r ? r.x : P.x; }, n: () => [nGems(), 3], done: () => nGems() === 3, hint: () => P.x > 53 && P.x < 60 },
    { id: 'machine', gx: W.machine.x, done: () => L.talked === 'machine', tick() { if (ran && W.machine.done && !ui.talking) ui.talk(say.machine, () => L.talked = 'machine'); }, apply: now => { ran = true; if (now) W.machine.finish(); W.openBridge(now); W.openGate('machine', now); } },
    { id: 'village', gx: () => { if (!met && nPure() < 1) return npcX.kid; const r = mons.slice(VILLAGE).filter(m => m.st !== 'pure').sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; return r ? r.x : P.x; }, n: () => [nPure(), mons.length - VILLAGE], tick() { if (!met && P.x > npcX.kid - 1.2) { met = true; if (nPure() < 1) ui.talk(say.village); } }, done: () => nPure() === mons.length - VILLAGE, end: () => ui.talk(say.saved), apply: open('village') },
    { id: 'gate', gx: 125, n: () => [Math.max(0, gateN), 3], tick() { if (!wave && !ui.talking && P.x > 120.5) { if (gateN < 0) ui.talk(say.gate, introWave); else if (gateN < 3) introWave(); } }, done: () => gateN === 3 && !ui.talking, apply: open('bubble') },
    { id: 'rest', gx: npcX.guide, done: () => L.talked === 'rest', apply: open('rest') },
    { id: 'boss', gx: 151, tick() { if (boss.phase === 'wait' && P.x > 149.5) { boss.phase = 'intro'; if (boss.round) startRound(); else ui.talk(say.boss, startRound); } }, done: () => false }
  ];
  function complete() { const q = quests[L.q]; if (!q) return; if (q.apply) q.apply(false); fx.star(P.x, P.y + 1.8); L.q++; if (q.end) q.end(); if (!L.over) save(); }

  // ── เริ่ม / โหลด / ล้มแล้วเริ่มที่จุดพัก ──
  L.respawn = () => { P.x = World1.cps[L.cp] + .1; P.y = topAt(P.x); P.vx = P.vy = 0; P.safe = P.x; P.hp = 5; P.inv = 1.5; ui.hp(5); fx.spawn(P.x, P.y); if (boss.phase !== 'done' && at('boss')) { dropShots(); clearWave(); berry.g.visible = false; Object.assign(boss, { phase: 'wait', hp: HP, stun: 0, st: 'idle', next: null }); } };
  L.faint = () => { L.down = 1.3; ui.toast(say.down, 3); };
  L.start = s => {
    if (s && !s.done) { L.cp = s.cp; L.first = s.first; L.tried = s.tried; boss.round = Math.min(2, s.round || 0); for (; L.q < s.q; L.q++) if (quests[L.q].apply) quests[L.q].apply(true); (s.gems || []).forEach((v, i) => { if (v && gems[i]) take(gems[i], i); }); (s.stars || []).forEach((v, i) => { if (v && W.stars[i]) W.stars[i].visible = false; }); (s.pure || []).forEach((v, i) => { if (v && mons[i]) mons[i].st = 'pure'; }); W.cps.forEach((c, i) => c.on = i <= L.cp); L.respawn(); }
    else ui.talk(say.intro);
    W.cps[0].on = true; hud();
  };
  const hud = L.hud = () => { ui.hp(P.hp); ui.stars(W.stars.filter(s => !s.visible).length, W.stars.length); }, take = (g, i) => { g.got = true; g.m.visible = false; W.machine.set(i); };
  L.onPure = save;

  // ── กล้องและกำแพง ──
  L.quiet = () => !!wave || near(W.machine.x, 5); // ช่วงที่มีข้อความให้อ่าน ภูตจะบินต่ำด้านหลัง ไม่บังตัวหนังสือ
  L.cam = () => boss.phase !== 'wait' && at('boss') || L.over ? [156.7, 17.6] : at('gate') && P.x > 119 && P.x < 131 ? [125, 15.5] : null;
  L.walls = ox => {
    for (const g of W.gates) if (!g.open && ox < g.x && P.x > g.x - .5) { P.x = g.x - .5; P.vx = 0; }
    if (W.curtain.visible && P.dodge <= 0 && P.x > 33.7 && P.x < 35.2) { if (P.x < 34.5) { P.x = Math.min(ox, 33.7); P.vx = -4; } }
    if (at('boss') && boss.phase !== 'wait') P.x = Math.max(147.6, P.x); if (!L.over) P.x = Math.min(P.x, BX - 1.7);
  };

  L.step = (dt, t, busy, hurt) => {
    const q = quests[L.q]; dummyT = Math.max(0, dummyT - dt); W.dummy.rotation.z = S(dummyT * 40) * dummyT * .6 - (dummyHp <= 0 ? .0 : 0);
    if (L.down > 0 && (L.down -= dt) <= 0) L.respawn();
    if (!busy) {
      if (q) { if (q.tick) q.tick(); if (q.done()) complete(); }
      bossStep(dt, t, hurt);
      gems.forEach((g, i) => { if (!g.got && L.q <= 7 && Math.hypot(g.x - P.x, g.y - P.y - .8) < 1.15) { take(g, i); const v = Content.votes[i]; fx.gem(g.x, g.y, v.col); ui.toast(`ได้ผลโหวต: ${v.name} ${v.n} คน`); save(); } });
      for (const h of [...W.heals, berry.g]) if (h.visible && P.hp < 5 && Math.hypot(h.position.x - P.x, h.position.y - P.y - .8) < 1) { h.visible = false; fx.gem(h.position.x, h.position.y, '#ff7fb0'); heal(1); ui.toast('เกล็ดพลังคืนมา 1 ชิ้น'); }
      W.cps.forEach((c, i) => { if (near(c.x, 1.1) && P.ground && (!c.on || P.hp < 5) && L.down <= 0) { if (i) { fx.spawn(c.x, 0); ui.toast('จุดพัก: เกล็ดพลังเต็มแล้ว'); } c.on = true; heal(5); if (i > L.cp) L.cp = i; save(); } });
      // ฟองที่จะโดนฟาดมีขอบสีทอง
      let best = null; for (const b of bubbles) if (b.tg.on()) { const d = Math.abs(b.g.position.x - P.x); if (d < b.tg.r && (!best || d < best[1])) best = [b, d]; } bubbles.forEach(b => { if (b.on && b.st !== 'ok') b.set(best && best[0] === b ? 'near' : ''); });
    }
    bubbles.forEach(b => { if (b.g.visible) { b.pop = Math.min(1, b.pop + dt * 4); b.g.scale.setScalar(.2 + .8 * b.pop); b.g.position.y = S(t * 2 + b.i * 2) * .06; } });
    // ชาวบ้านและปุ่ม E
    let pr = null; for (const n of npcs) { const v = Math.abs(n.x - P.x) < 16; n.m.root.visible = v; if (v) { n.m.root.rotation.y = Math.max(-.7, Math.min(.7, (P.x - n.x) * .25)); n.m.tick(t + n.x, 'pure'); } if (near(n.x, 1.9) && !busy) pr = n; }
    if (pr && !(pr.key === 'kid' && at('village') && !met)) { const v = project(pr.x, 2.15, -.9); ui.prompt({ x: v[0], y: v[1], text: '[E] คุย' }); if (L.use) { const k = pr.key; ui.talk(k === 'kid' && L.q > 9 ? say.saved : pr.lines, () => L.talked = k); } } else ui.prompt(null);
    L.use = false;
    // บอส
    const bv = P.x > 140; king.root.visible = bv; shell.visible = bv && ['wait', 'intro', 'dodge', 'shield'].includes(boss.phase); if (bv) { king.root.rotation.y = boss.st === 'pure' ? -.1 : -.45; king.root.position.x = BX + (boss.flash > 0 ? .15 : 0); king.tick(t, boss.st); shell.rotation.set(t * .4, t * .6, 0); }
    ui.boss(at('boss') && !['wait', 'intro'].includes(boss.phase) ? { left: 3 - boss.round - 1 + boss.hp / HP + (boss.round > 2 ? 1 : 0), stun: boss.phase === 'stun' ? boss.stun : 0, shield: ['dodge', 'shield'].includes(boss.phase) } : null);
    // เป้าหมาย คำใบ้ แถบความคืบหน้า
    let g = null, hint = '', gx; if (q) { g = Content.goal[q.id]; gx = typeof q.gx === 'function' ? q.gx() : q.gx; hint = q.hint && !q.hint() ? '' : g && g[1]; if (q.id === 'boss') { g = boss.phase === 'dodge' ? Content.goal.dodge : boss.phase === 'shield' ? [`ฟาดฟองที่${Content.types[boss.round].short}`.replace('ฟองที่สิ่งที่', 'ฟองที่มีสิ่งที่'), ''] : boss.phase === 'stun' ? Content.goal.stun : boss.phase === 'wait' ? Content.goal.enter : null; hint = boss.phase === 'dodge' ? Content.bossTips[boss.round] : g ? g[1] : ''; } else if (q.id === 'gate' && wave) g = [`ฟาดฟองที่${Content.types[wave.type].short}`.replace('ฟองที่สิ่งที่', 'ฟองที่มีสิ่งที่'), '']; }
    if (g) { const n = q.n && q.n(); ui.goal(g[0] + (n && q.id !== 'hit' ? ` ${n[0]}/${n[1]}` : n ? ` (${n[0]}/${n[1]})` : ''), Math.abs(gx - P.x) > 2.5 && !(q.id === 'boss' && boss.phase !== 'wait') && !wave ? Math.sign(gx - P.x) : 0); } else ui.goal('');
    ui.hint(hint); let z = zones.length - 2; while (z > 0 && P.x < zones[z]) z--; ui.zone(z, Math.max(0, Math.min(1, (P.x - Math.max(0, zones[z])) / (zones[z + 1] - Math.max(0, zones[z])))));
  };
  L.boss = boss; L.bubbles = bubbles; L.quests = quests; L.gems = gems; L.npcs = npcs; Object.defineProperty(L, 'wave', { get: () => wave }); return L;
}
