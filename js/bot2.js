/* บอตเล่นด่าน 2 ผ่านปุ่มจริง (โหลดหลัง bot.js) */
const Bot2 = !window.demo ? null : (() => {
  const d = demo, { P, L, ui, keys, press, mons, W } = d, { need, steer } = Bot, { run, read, walk, climb, tap, hop, every } = Bot.gen, K = World2.AT.boss,
    Q = id => L.quests.findIndex(q => q.id === id);
  const save = function* (a, b) {
    for (let k = 0; k < 6; k++) for (const m of mons.slice(a, b)) if (m.st !== 'pure') yield* walk(m.x, { max: 900, stop: () => m.st === 'pure' });
    mons.slice(a, b).forEach((m, i) => need(m.st === 'pure', 'ช่วยศัตรูตัวที่ ' + (a + i + 1))); };
  const at = function* (id) { need((yield* run(30, () => L.q === Q(id))) || L.q === Q(id), 'ถึงภารกิจ ' + id); };
  // เหยียบเยลลี่เด้งแล้วไปลงที่ (tx, ty)
  const bounce = function* (pad, tx, ty) {
    for (let k = 0; k < 6; k++) { const s = Math.sign(tx - World.pads[pad][0]); const x0 = World.pads[pad][0];
      if (Math.abs(P.x - x0) < 2.2 || Math.sign(P.x - x0) === s && pad !== 12) yield* walk(x0 - s * (pad === 12 ? -2.4 : 2.2), { fight: false });
      if ((yield* run(300, () => { steer(P.vy > 8 || P.y > ty ? tx : World.pads[pad][0]); return P.ground && Math.abs(P.y - ty) < .02; }))) { keys.clear();
        return true; }
      keys.clear(); }
    return false; };
  // กระโดดข้ามไปแท่น id (รอให้แท่นเข้ามาใกล้); id < 0 = กระโดดไปพื้นที่ x
  const leap = function* (id, x) { const q = id < 0 ? [x, P.y, 1] : World.pads[id], s = Math.sign(q[0] - P.x);
    if (id >= 0 && q.mv) yield* run(600, () => Math.abs(q[0] - P.x) < 4.1 && !q.off); press.add('j'); keys.add('j'); yield* run(5);
    const ok = (yield* run(170,
      i => { steer(q[0], .15); if (i === 20) keys.delete('j'); if (i === 21 && Math.abs(q[0] - P.x) > 1.4) { press.add('j'); keys.add('j'); }
        return i > 4 && P.ground; }));
    keys.clear(); return ok && (id < 0 || P.on === id); };
  const follow = function* () { if (!L.wave || !L.wave.stage) return; press.add('e');
    need((yield* run(900, () => L.wave && !L.wave.stage)), 'สลับร่างเสร็จ'); };
  const pickCard = function* (bad) { if (ui.talking) { yield* read(); yield* run(5); } yield* follow(); const b = L.bubbles.find(b => b.on && b.bad === bad);
    need(b, 'หาตัวละคร'); need((yield* walk(b.g.position.x, { fight: false })), 'เดินไปหาตัวละคร'); yield* run(20); yield* tap('a');
    need((yield* run(200, () => ui.talking)), 'ฟาดปุ่มแล้วมีคำอธิบาย'); };
  const rescue = function* () { need((yield* run(200, () => L.crowd.some(m => m.st !== 'pure'))), 'ชาวเมืองโดนหลอก');
    for (let k = 0; k < 6; k++) for (const m of L.crowd) if (m.st !== 'pure') yield* walk(m.x, { max: 900, stop: () => m.st === 'pure' });
    need((yield* run(200, () => L.wave && !L.spread)), 'โจทย์ชุดใหม่'); };
  const parts = {
    *town() { yield* read(); need((yield* walk(6.2)), 'พิ้งค์มาร์ช'); press.add('e'); yield* run(2); need(ui.talking, 'คุยกับแม่'); yield* read();
      yield* at('bounce'); need((yield* bounce(0, 16, 3.9)), 'เด้งขึ้นก้อนเค้ก'); yield* at('parts'); },
    *road() { need((yield* walk(22.6)), 'จุดพักประตูเมือง'); need(L.cp === 1, 'บันทึกจุดพัก'); yield* save(0, 1); need((yield* walk(29)), 'ก่อนก้อนเค้ก');
      need(L.gems[0].got, 'เก็บชิ้น 1'); need((yield* hop(31.1, 1.2)), 'ก้อนเค้ก'); yield* save(1, 2);
      need((yield* bounce(1, 42.3, 3.6)), 'แท่นมาการอง'); yield* run(5); need(L.gems[1].got, 'เก็บชิ้น 2'); need((yield* walk(52.2)), 'ข้ามบ่อช็อกโกแลต');
      yield* save(2, 4); need((yield* run(200, () => !World.pads[World.BONUS].off)), 'มาการองลัดโผล่'); let up = false;
      for (let k = 0; k < 8 && !up; k++) { up = yield* climb(3, () => walk(59));
        if (up) { yield* run(5); need(L.gems[2].got, 'เก็บชิ้น 3'); up = yield* climb(4); } }
      need(up, 'มาการองคู่'); yield* run(5); need((yield* climb(World.BONUS)), 'ทางลัด'); yield* at('order'); yield* walk(70.6, { fight: false });
      yield* save(4, 5); },
    *order() { need((yield* walk(World.AT.order - 4.3, { stop: () => ui.talking || L.wave })), 'ลานเรียงแชท');
      need(L.wave || (yield* run(60, () => ui.talking)), 'บทพูดเรียงแชท'); yield* read(); yield* run(30);
      need((yield* run(400, () => L.wave && L.wave.order && !L.wave.lock)), 'ภูตแสงใส่คำทักทายให้ดู');
      const pick = function* (id) { need((yield* run(400, () => !L.wave.lock && !(L.wave.hold > 0))), 'รับการฟาด');
        const b = L.bubbles.find(b => b.id === id); need((yield* walk(b.g.position.x, { fight: false })), 'เดินไปหาแชท'); yield* run(20); yield* tap('a');
        yield* run(30); };
      const n0 = L.orderN, h0 = P.hp; yield* pick(2); need(n0 < 2 && L.orderN === n0 && P.hp === h0, 'เลือกผิดไม่เสียอะไร'); need(n0 === 1, 'ใบแรกใส่ให้แล้ว');
      yield* pick(1); yield* pick(2); need((yield* run(300, () => ui.talking)), 'เรียงครบ'); yield* read(); yield* at('climb'); yield* run(120); },
    *stair() { let ok = false;
      for (let k = 0; k < 8 && !ok; k++) { need((yield* walk(93)), 'ใต้บันได'); ok = (yield* every(World.STAIR, climb));
        if (ok) { ok = (yield* leap(-1, 83.3)) && P.y > 13.4; } }
      need(ok, 'บันไดลูกกวาด'); yield* at('river'); need(L.cp === 2 || (yield* walk(82.1)) && L.cp === 2, 'จุดพักชั้น 2'); },
    *river() { yield* save(5, 6); let ok = false;
      for (let k = 0; k < 10 && !ok; k++) { P.hp = 5; need((yield* walk(69.3, { tol: .12 })), 'ริมแม่น้ำ');
        ok = (yield* leap(9)) && (yield* leap(10)) && (yield* leap(11)) && (yield* leap(-1, 53.3)) && P.x < 54.8 && P.y > 13.4;
        if (!ok) yield* run(200, () => P.ground && P.on < 0); }
      need(ok, 'ข้ามแม่น้ำ'); yield* save(6, 9); need((yield* walk(35.2)), 'จุดพักท้ายชั้น 2'); yield* at('climb2'); need(L.cp === 3, 'บันทึกจุดพัก 3'); },
    *launch() { need((yield* bounce(12, 35.6, 27)), 'เยลลี่ยักษ์ดีดขึ้นชั้น 3'); yield* at('masks'); yield* save(9, 12); },
    *masks() { need((yield* walk(World.AT.plaza - 4.2, { stop: () => ui.talking })), 'ลานหน้ากาก');
      need((yield* run(60, () => ui.talking)), 'บทพูดลานหน้ากาก'); yield* read(); yield* run(30);
      for (let i = 0; i < 3; i++) { need(L.wave && L.wave.type === i, 'โจทย์ข้อ ' + (i + 1));
        if (!i) { yield* pickCard(false); yield* read(); yield* rescue(); } yield* pickCard(true); yield* read(); yield* run(10); yield* read(); }
      yield* run(10); yield* read(); yield* at('boss'); },
    *toBoss() { need((yield* walk(World.cps[4][0])), 'จุดพักก่อนบอส'); need(L.cp === 4, 'บันทึกจุดพัก 4');
      need((yield* walk(World.AT.boss - 12.6, { stop: () => ui.talking })), 'ขึ้นยอดเค้ก'); need(ui.talking, 'บทพูดบอส'); yield* read(); },
    *dodge() { const b = L.boss;
      need((yield* run(4000,
        () => { if (P.hp > 0 && P.hp < 3) { P.hp = Bot.lost.last = 5; ui.hp(5); } if (P.hp < Bot.lost.last) Bot.lost.boss = (Bot.lost.boss || 0) + 1;
          Bot.lost.last = P.hp;
          const w = b.shots.find(s => s.kind === 'wave' && s.x - P.x < 1.7 && s.x > P.x - .5),
            m = b.shots.find(s => s.kind === 'mask' && Math.abs(s.x - P.x) < 1.9 && s.t > .3 && s.x > P.x - .3);
          keys.delete('l'); keys.delete('r'); if (m && P.dcd <= 0) { keys.add('r'); press.add('d'); return; }
          if (w && P.ground) { press.add('j'); keys.add('j'); } const j = b.jump;
          if (j && j.st === 0) {
            keys.add(P.x > j.b && P.x < K - 3 || P.x < K - 13 ? 'r' : 'l'); } else if (P.x < K - 9 ||
              b.wind > 0) keys.add('r'); else if (P.x > K - 7) keys.add('l');
          return b.phase === 'shield'; })),
        'หลบบอส');
      keys.clear(); },
    *stun() { const r = L.boss.round; yield* pickCard(true); yield* read(); need(L.boss.phase === 'stun', 'บอสมึน');
      yield* run(420,
        i => { if (P.x < K - 2.2) steer(K - 2, .1); else { keys.clear(); if (i % 12 === 0) press.add('a'); }
          return L.boss.round > r || L.boss.phase === 'dodge'; });
      keys.clear(); },
    *boss() { for (let k = 0; L.boss.round < 3; k++) { need(k < 9, 'ชนะบอส'); yield* parts.dodge(); yield* parts.stun(); }
      need((yield* run(400, () => ui.talking)), 'บอสหายคำสาป'); yield* read(); need(ui.screen === 'end', 'หน้าสรุป'); }
  };
  const gen = { save, bounce, leap, follow, pickCard, rescue };
  return { ...Bot.sync(gen), parts: Bot.sync(parts), gen: { ...gen, parts }, order: Object.keys(parts).filter(k => !['dodge', 'stun'].includes(k)) };
})();
