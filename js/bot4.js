/* บอตเล่นด่าน 4 ผ่านปุ่มจริง (โหลดหลัง bot.js) */
const Bot4 = !window.demo ? null : (() => {
  const d = demo, { P, L, ui, keys, press, mons } = d, { need, steer } = Bot, { run, read, walk, tap } = Bot.gen, A = World4.AT,
    near = (x, r) => Math.abs(P.x - x) < r,
    Q = id => L.quests.findIndex(q => q.id === id), go = (x, o = {}) => walk(x, { fight: false, tol: .25, ...o });
  // ตีศัตรู: ค้างคาวให้กลิ้งตอนโฉบ, ตุ่นและแมงมุมให้เดินหนีตอนเตือน แล้วกลับมาตีตอนมึน
  const save = function* (list) { for (const m of list) {
    const ok = yield* run(2600,
      i => { if (P.hp > 0 && P.hp < 3) ui.hp(P.hp = 5); if (m.st === 'pure') return true; keys.delete('j');
        const dx = m.x - P.x, soft = ['rest', 'hurt'].includes(m.st),
        r = World4.REG[L.reg],
          away = x => { const l = P.x < x; return l && x - 2.6 > r.x0 + .5 ? x - 2.6 : !l && x + 2.6 < r.x1 - .5 ? x + 2.6 : l ? x + 2.6 : x - 2.6; };
      if (m.id === 'bat' && m.st === 'attack' && Math.abs(dx) < 3.4 && P.dcd <= 0 && P.ground) press.add('d');
      if (soft) { steer(m.x - Math.sign(dx || 1) * 1.1, .15); if (Math.abs(dx) < 1.9 && i % 9 === 0) { P.face = Math.sign(dx) || 1; press.add('a'); } }
      else if (m.id === 'spider' && ['warn', 'attack'].includes(m.st)) steer(away(m.goal), .2);
      else if (m.id === 'mole' && m.st === 'attack') { if (Math.abs(dx) < 2.2) steer(away(m.x), .1); else keys.clear(); }
      else steer(m.x - Math.sign(dx || 1) * 2.8, .3); });
    keys.clear(); need(ok, 'ช่วยศัตรู ' + m.id + ' ที่ x ' + m.home); } };
  const inRoom = n => mons.filter(m => !m.extra && World4.regOf(m.home) === n && (n || m.home < A.lair)).sort((a, b) => a.home - b.home);
  const at = function* (id) { need((yield* run(90, () => L.q === Q(id))) || L.q === Q(id), 'ถึงภารกิจ ' + id); };
  const use = function* (what) { yield* run(4); press.add('e'); yield* run(3); yield* run(8, () => ui.talking); if (what) yield* read(); };
  // หมุนแสงไปป้ายที่ i แล้วกดปุ่มแดง
  const shoot = function* (m, i) { need((yield* run(400, () => m.on && !m.lock && !ui.talking)), 'เครื่องหมุนแสงพร้อม');
    need((yield* go(m.cx, { tol: .5 })), 'เดินไปที่ผลึก'); yield* run(Bot.wait);
    for (let k = 0; m.dir !== i; k++) { need(k < 4, 'หมุนแสงได้'); yield* tap('a'); yield* run(14); }
    need((yield* go(m.lx, { tol: .3 })), 'เดินไปที่ปุ่มแดง'); yield* run(6); yield* tap('a'); };
  const answer = function* (bad) { if ((yield* run(300, () => ui.talking))) yield* read();
    need((yield* run(400, () => L.wave && !L.wave.lock && L.m1.on)), 'มีโจทย์ในโถง');
    const ids = L.m1.ids, i = ids.findIndex(v => (v === L.wave.type) !== !!bad);
    yield* shoot(L.m1, i); need((yield* run(400, () => ui.talking)), 'มีคำอธิบาย'); yield* read(); yield* run(12); };
  const rescue = function* () { need((yield* run(400, () => L.crowd.some(m => m.st !== 'pure'))), 'ตุ่นโดนคำสาป');
    yield* save(L.crowd.filter(m => m.st !== 'pure')); };
  const enter = function* (r) { if (L.reg === r + 1) { yield* read(); return; } need((yield* go(World4.ROOMS[r].door)), 'หน้าประตู ' + r); yield* use();
    need(L.reg === r + 1, 'เข้าห้อง ' + r);
    yield* run(10); yield* read(); yield* run(6); };
  // รับแสงแล้วรอกลับโถงเอง
  const light = function* (r) { need((yield* run(400, () => L.prize.on || L.rs[r])), 'แสงปรากฏ');
    if (L.prize.on) need((yield* go(L.prize.x, { stop: () => !L.prize.on })) || !L.prize.on, 'เดินไปรับแสง');
    need((yield* run(400, () => L.reg === 0)), 'กลับโถง'); need(L.rs[r] === 1, 'ได้แสงห้อง ' + r); };
  const hit = function* (x, done, what) { need((yield* go(x, { tol: .5 })), 'เดินไปที่ ' + what);
    for (let k = 0; !done(); k++) { need(k < 9, what); yield* tap('a'); yield* run(16); } };
  const rooms = [
    function* () { const bats = inRoom(1), houses = World4.KEY.houses; for (const b of bats) { yield* save([b]); yield* run(20);
        const k = L.held(); if (k) { need((yield* go(houses[k.h][0])), 'บ้านเจ้าของกุญแจ'); yield* use(); need(k.st === 3, 'คืนกุญแจบ้าน ' + k.h); } }
      if (L.post.on) yield* hit(World4.KEY.poster, () => !L.post.on, 'ป้ายบอกรหัส'); },
    function* () { const list = inRoom(2);
      for (const w of L.webs) { yield* save(list.splice(0, list.filter(m => m.home < w.x + .5 && m.home < 159 || w.x > 160).length));
        if (w.high) { need((yield* go(w.x - 3.4, { tol: .15 })), 'ใต้แท่น'); let ok = false; for (let k = 0; k < 5 && !ok; k++) { press.add('j'); keys.add('j');
            ok = yield* run(200,
              i => { keys.add('j'); if (!P.ground && P.jumps < 2 && P.vy < 1.5) press.add('j'); steer(w.x - (P.y < 2.6 && !k ? 2.4 : 1.3), .15);
                return P.ground && P.y > 2 && i > 5; });
            keys.clear();
            if (!ok) { yield* go(w.x - 3.4, { tol: .15 }); } } need(ok, 'ขึ้นแท่นใยสูง'); }
        yield* hit(w.x + (w.high ? -.6 : -.9), () => w.hp <= 0, 'ใยแมงมุม'); } },
    function* () { const list = inRoom(3);
      for (const r of L.rocks) { yield* save(list.splice(0, list.filter(m => m.home < r.x + 2.2).length));
        yield* hit(r.x - 1.3, () => r.hp <= 0, 'หินขวางราง'); }
      need((yield* run(300, () => ui.talking)), 'บทพูดเทียบภาพ'); yield* read(); yield* save(list);
      while (L.pics.bad.length) { const i = L.pics.bad[0]; yield* run(Bot.wait);
        need((yield* go(World4.PIC.at[1] + L.OFF[i], { tol: .2 })), 'ใต้จุดที่ถูกแก้'); yield* run(6); yield* tap('a'); yield* run(12);
        need(!L.pics.bad.includes(i), 'ฟาดจุดที่ถูกแก้'); } }];
  const room = function* (r) { yield* enter(r); yield* rooms[r](); yield* light(r); };
  // ทางแสง: หมุนกระจกที่ต้องใช้และยังผิดมุมให้ครบ แล้วกดปล่อยแสง
  const fire = function* () { need((yield* go(L.GOX, { tol: .4 })), 'ปุ่มปล่อยแสง'); yield* run(4); yield* tap('a'); };
  const turn = function* () { need((yield* run(400, () => L.route.on)), 'เริ่มต่อทางแสง'); yield* run(20 + Bot.wait);
    for (let k = 0; ; k++) { need(k < 9, 'ต่อทางแสงสำเร็จ'); const m = L.route.m.find(m => m.free && m.need && m.a !== m.ok); if (!m) break;
      need((yield* go(m.x, { tol: .4 })), 'หน้ากระจก'); yield* tap('a'); yield* run(16); }
    yield* fire();
    need((yield* run(600, () => ui.talking)), 'มังกรโดนแสงแล้วมีคำอธิบาย'); yield* read(); };
  const pick = function* (bad) { if ((yield* run(300, () => ui.talking))) yield* read();
    need((yield* run(400, () => L.wave && !L.wave.lock && L.picks[0].on)), 'ผลึกคำตอบขึ้น'); yield* run(Bot.wait);
    const c = L.picks.find(c => (c.id === L.wave.type) !== !!bad);
    need((yield* go(c.g.position.x, { tol: .4 })), 'เดินไปหาผลึกคำตอบ'); yield* run(8); yield* tap('a'); };
  const parts = {
    *mouth() { yield* read(); need((yield* go(World4.npcX.pebble - .9)), 'กรวดน้อย'); yield* use(true); yield* at('light'); yield* shoot(L.m0, 2);
      need((yield* run(200, () => L.m0.on && !L.m0.lock)), 'หมุนผิดแล้วลองใหม่ได้');
      need(L.q === Q('light'), 'ป้ายผิดสะพานไม่ขึ้น'); yield* shoot(L.m0, 1); yield* run(80); yield* at('cave'); },
    *cross() { need((yield* walk(World4.cps[1][0], { fight: false })), 'ข้ามสะพานแสง'); need(L.cp === 1, 'จุดพักโถง'); yield* run(30); yield* read();
      yield* save(inRoom(0)); },
    *key(play) { yield* room(0); if (!play) { yield* answer(true); yield* rescue(); } yield* answer(); need(L.rs[0] === 2, 'โจทย์ห้องกุญแจ'); },
    *wire() { yield* room(1); yield* answer(); need(L.rs[1] === 2, 'โจทย์ห้องสายส่ง'); },
    *pic() { yield* room(2); yield* answer(); need(L.rs[2] === 2, 'โจทย์ห้องภาพผลึก'); yield* at('boss'); },
    *toBoss() { need((yield* go(World4.cps[5][0])), 'จุดพักก่อนบอส'); need(L.cp === 5, 'บันทึกจุดพัก 5');
      need((yield* go(L.LX + 2.4, { stop: () => ui.talking })) || ui.talking, 'เข้ารัง');
      need((yield* run(60, () => ui.talking)), 'บทพูดบอส'); yield* read(); need((yield* run(300, () => L.boss.phase === 'dodge')), 'บอสเริ่มโจมตี'); },
    *dodge() {
      const b = L.boss,
        ok = yield* run(5000,
          () => { if (P.hp > 0 && P.hp < 3) { P.hp = Bot.lost.last = 5; ui.hp(5); } if (P.hp < Bot.lost.last) Bot.lost.boss = (Bot.lost.boss || 0) + 1;
            Bot.lost.last = P.hp; keys.clear();
        const reds = b.shots.filter(s => s.kind === 'shard' && s.t < s.wait + .5), in1 = x => reds.some(s => Math.abs(s.x - x) < 1.35),
          roll = b.shots.find(s => s.kind === 'gem' && s.x - P.x < 1.9 && s.x > P.x - .4),
          bolt = b.shots.find(s => s.kind === 'bolt' && s.t > .75 && s.x - P.x < 2.3 && s.x > P.x);
        if (in1(P.x)) { let to = P.x;
          for (let k = .2; k < 6; k += .2) { if (P.x - k > L.LX + .3 && !in1(P.x - k)) { to = P.x - k; break; }
            if (P.x + k < L.RX - .2 && !in1(P.x + k)) { to = P.x + k; break; } }
          steer(to, .05); }
        else if (!reds.length && !bolt) steer(L.XS[0] + 1, .4);
        if (roll && P.ground) { press.add('j'); keys.add('j'); } if (bolt && P.dcd <= 0 && P.ground) { P.face = 1; press.add('d'); }
        return b.phase === 'mail' || b.phase === 'route' || ui.talking; });
          keys.clear(); need(ok, 'หลบมังกร'); yield* read(); },
    *boss() {
      for (let k = 0; L.boss.round < 3; k++) { need(k < 9, 'ชนะบอส'); const r = L.boss.round; yield* parts.dodge(); yield* pick(); yield* turn();
        yield* run(10); need(L.boss.round === r + 1, 'จบรอบ ' + (r + 1)); }
      need((yield* run(400, () => ui.talking)), 'มังกรหายคำสาป'); yield* read(); need(ui.screen === 'end', 'หน้าสรุป'); }
  };
  const gen = { save, shoot, answer, rescue, enter, light, room, turn, fire, pick };
  return { ...Bot.sync(gen), parts: Bot.sync(parts), gen: { ...gen, parts }, rooms: Bot.sync(rooms), inRoom,
    order: Object.keys(parts).filter(k => k !== 'dodge') };
})();
