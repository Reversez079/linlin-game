/* บอตเล่นด่าน 3 ผ่านปุ่มจริง (โหลดหลัง bot.js) */
const Bot3 = !window.demo ? null : (() => {
  const d = demo, { P, L, ui, keys, press, mons, W } = d, { need, steer } = Bot, { run, read, walk, tap } = Bot.gen, A = World3.AT, D = World3.DEEP,
    Q = id => L.quests.findIndex(q => q.id === id);
  // เดินเข้าไปตี: ปูต้องกระโดดข้ามแล้วรอซองเปิด, กล่องปลอมให้เข้าใกล้แล้วถอยรอฝาอ้า
  const save = function* (a, b) { for (const m of mons.slice(a, b)) {
    const ok = yield* run(2600,
      i => { if (P.hp > 0 && P.hp < 3) ui.hp(P.hp = 5); const dx = m.x - P.x, soft = ['rest', 'hurt'].includes(m.st), wait = m.id !== 'angler' && !soft;
      if (m.st === 'pure') return true; keys.delete('j'); const near = m.st === 'warn' || m.st === 'attack';
      if (m.id === 'crab' && m.st === 'attack' && Math.abs(dx) < 2.4 && P.ground) { press.add('j'); keys.add('j'); }
      else if (m.id === 'angler' && m.st === 'attack' && Math.abs(dx) < 4.6 && P.dcd <= 0 && P.ground) press.add('d');
      if (m.id === 'gift' &&
        near) steer(m.x - 2.6,
          .1); else if (wait && m.id === 'crab') steer(m.y0 < 0 ? Math.max(m.x - 4, A.pop + 1) : m.x - 4, .2); else steer(m.x - Math.sign(dx || 1) * 1.1, .15);
      if ((!wait || m.id === 'angler') && Math.abs(dx) < 1.9 && i % 9 === 0) { P.face = Math.sign(dx) || 1; press.add('a'); }
      if (m.id === 'gift' && m.st === 'idle') steer(m.x - 1.5, .1); });
    keys.clear(); need(ok, 'ช่วยศัตรู ' + m.id + ' ที่ x ' + m.home); } };
  const at = function* (id) { need((yield* run(60, () => L.q === Q(id))) || L.q === Q(id), 'ถึงภารกิจ ' + id); };
  // เด้งไปทางขวาทีละฟองจนถึงพื้นที่ x
  const hopTo = function* (from, x) { for (let k = 0; k < 8; k++) { P.hp = 5; need((yield* walk(from, { fight: false, tol: .15 })), 'ริมน้ำ x ' + from);
    press.add('j'); keys.add('j'); const ps = World.pads.filter(q => q[5] === 'pop' && q[0] > from && q[0] < x);
    const ok = yield* run(700,
      i => { if (i === 18) keys.delete('j'); const p = ps.find(q => q[0] > P.x - .5 && !(q.off && q[0] < P.x + .6)); steer(p ? p[0] : x, .12);
        return i > 8 && P.ground && P.on < 0; });
    keys.clear(); if (ok && P.x > x - 1.6) return true; yield* run(60); } return false; };
  const pickMail = function* (bad, key = 'a') { if (ui.talking) { yield* read(); yield* run(5); }
    need((yield* run(400, () => L.wave && !L.wave.lock && !(L.wave.hold > 0))), 'จดหมายลอยมาครบ');
    const b = L.bubbles.find(b => b.on && b.bad === bad); need(b, 'หาจดหมาย'); need((yield* walk(b.g.position.x, { fight: false })), 'เดินไปหาจดหมาย');
    yield* run(20); yield* tap(key); return b; };
  const rescue = function* () { need((yield* run(300, () => L.crowd.some(m => m.st !== 'pure'))), 'เพื่อนโดนหลอก'); yield* save(World.mons.length, mons.length);
    need((yield* run(300, () => L.wave && !L.spread)), 'โจทย์ชุดใหม่'); };
  // ว่ายไปทางขวา: เล็งความสูงตามสิ่งที่อยู่ข้างหน้า
  const swim = function* (stop) { return yield* run(3000, () => { if (P.hp > 0 && P.hp < 3) ui.hp(P.hp = 5);
    const u = W.urchins.find(u => u.x - P.x > -1.6 && u.x - P.x < 3), h = W.hooks.find(h => h.x - P.x > -1.1 && h.x - P.x < 2.6);
    const y = P.x < A.shore + 3.4 && P.y > -7 ? -99 : u ? u.y + .9 : h ? D + .5 : D + 2.4; if (P.y < y) keys.add('j'); else keys.delete('j');
    const hold = P.x < A.roof - 1 && P.y > World3.CEIL - 2.2 && P.x > A.roof - 2.4; if (hold) keys.delete('r'); else keys.add('r'); return stop(); }); };
  const parts = {
    *dock() { yield* read(); need((yield* walk(6.2)), 'ปิงปอง'); press.add('e'); yield* run(2); need(ui.talking, 'คุยกับปิงปอง'); yield* read();
      yield* at('bridge'); yield* save(0, 1); },
    *bridge() { need((yield* hopTo(19.6, 27.6)), 'สะพานฟองแรก'); need((yield* walk(28.2)), 'จุดพัก 1'); need(L.cp === 1, 'บันทึกจุดพัก 1'); yield* save(1, 2);
      need((yield* hopTo(35.6, 49.6)), 'สะพานฟองยาว'); yield* at('mail'); },
    *mail() { yield* save(2, 5); need((yield* walk(A.post - 4.2, { stop: () => ui.talking })), 'หน้าจดหมาย');
      need((yield* run(60, () => ui.talking)), 'บทพูดจดหมาย'); yield* read();
      need((yield* run(300, () => L.mail.got[0] && !L.mail.lock)), 'ภูตแสงหาจุดแรกให้ดู'); const h0 = P.hp;
      for (const i of [1, 2, 3]) { need((yield* walk(L.X4[i], { fight: false, tol: .15 })), 'เดินไปบรรทัด ' + (i + 1)); yield* run(40); yield* tap('a');
        yield* run(70); if (i === 1) need(!L.mail.got[1] && P.hp === h0, 'เลือกผิดไม่เสียอะไร'); }
      need((yield* run(300, () => ui.talking)), 'หาครบ 3 จุด'); yield* read(); yield* at('dive'); },
    *dive() { need((yield* walk(70.8)), 'จุดพักก่อนดำน้ำ'); need(L.cp === 2, 'บันทึกจุดพัก 2');
      need((yield* swim(() => P.x > A.pop + .6 && P.ground)), 'ดำน้ำถึงปลายทาง'); keys.clear(); yield* at('sort'); },
    *deep() { need((yield* walk(World3.cps[3][0], { fight: false })), 'จุดพักใต้น้ำ'); need(L.cp === 3, 'บันทึกจุดพัก 3'); yield* save(5, 9); },
    *sort() { need((yield* walk(A.sort - 5, { stop: () => ui.talking })), 'จุดคัดจดหมาย'); need((yield* run(60, () => ui.talking)), 'บทพูดคัดจดหมาย');
      yield* read(); yield* run(20); yield* read();
      for (let i = 0; i < 3; i++) { need((yield* run(200, () => L.wave && L.wave.type === i)), 'โจทย์ข้อ ' + (i + 1));
        if (!i) { yield* pickMail(false); need((yield* run(300, () => ui.talking)), 'มีคำอธิบาย'); yield* read(); yield* rescue(); }
        yield* pickMail(true); need((yield* run(400, () => ui.talking)), 'มีคำอธิบาย'); yield* read(); yield* run(20); yield* read(); }
      yield* at('rise'); },
    *rise() { yield* save(9, 11); let ok = false; for (let k = 0; k < 6 && !ok; k++) { need((yield* walk(A.rise, { fight: false, tol: .2 })), 'ลำฟอง');
      ok = yield* run(700,
        i => { keys.add('j'); if (i === 2 || i === 30) press.add('j'); steer(P.y > .8 ? A.arena + 1.6 : A.rise, .2);
          return P.ground && P.y > -.2 && P.x > A.arena; });
      keys.clear(); }
      need(ok, 'พุ่งขึ้นผิวน้ำ'); yield* at('boss'); need((yield* walk(World3.cps[4][0])), 'จุดพักก่อนบอส'); need(L.cp === 4, 'บันทึกจุดพัก 4');
      yield* save(11, 12); },
    *toBoss() { need((yield* walk(L.LX + 2.6, { stop: () => ui.talking })), 'เข้าลานวาฬ'); need((yield* run(30, () => ui.talking)), 'บทพูดบอส');
      yield* read(); need((yield* run(900, () => L.boss.phase === 'dodge')), 'ภูตแสงสาธิตเสร็จ'); },
    *dodge() {
      const b = L.boss,
        ok = yield* run(5000,
          () => { if (P.hp > 0 && P.hp < 3) { P.hp = Bot.lost.last = 5; ui.hp(5); } if (P.hp < Bot.lost.last) Bot.lost.boss = (Bot.lost.boss || 0) + 1;
            Bot.lost.last = P.hp;
        keys.clear();
        const w = b.shots.find(s => s.kind === 'wave' && s.x - P.x < 1.9 && s.x > P.x - .5), reds = b.shots.filter(s => s.kind !== 'wave'),
          R = s => s.kind === 'hook' ? 1.75 : 1.5, in1 = x => reds.some(s => Math.abs(s.x - x) < R(s));
        if (b.flood) { const raft = World3.RX.reduce((a, x) => Math.abs(x - P.x) < Math.abs(a - P.x) ? x : a); steer(raft, .2);
          if (P.ground && P.y < .5 && Math.abs(raft - P.x) < 2.4 || !P.ground && P.y < 1.6 && Math.abs(P.vy) < 1.5 && P.jumps < 2) { press.add('j'); }
          keys.add('j'); }
        else if (in1(P.x)) { let go = P.x;
          for (let k = .2; k < 6; k += .2) { if (P.x - k > L.LX + .3 && !in1(P.x - k)) { go = P.x - k; break; }
            if (P.x + k < World3.maxX && !in1(P.x + k)) { go = P.x + k; break; } }
          steer(go, .05); }
        else if (!reds.length) steer(L.XS[1], .4);
        if (w && P.ground) { press.add('j'); keys.add('j'); } return b.phase === 'mail' || ui.talking; }); keys.clear(); need(ok, 'หลบวาฬ'); yield* read(); },
    *boss() {
      for (let k = 0; L.boss.round < 3; k++) { need(k < 9, 'ชนะบอส'); const r = L.boss.round; yield* parts.dodge();
        if (!r) { yield* pickMail(false, 'e'); yield* run(60); } yield* pickMail(true); need((yield* run(400, () => ui.talking)), 'ตีจดหมายกลับแล้วมีคำอธิบาย');
        yield* read(); yield* run(10); need(L.boss.round === r + 1, 'จบรอบ ' + (r + 1)); }
      need((yield* run(400, () => ui.talking)), 'วาฬหายคำสาป'); yield* read(); need(ui.screen === 'end', 'หน้าสรุป'); }
  };
  const gen = { save, hopTo, pickMail, rescue, swim };
  return { ...Bot.sync(gen), parts: Bot.sync(parts), gen: { ...gen, parts }, order: Object.keys(parts).filter(k => k !== 'dodge') };
})();
