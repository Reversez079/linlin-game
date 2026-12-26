/* บอตเล่นด่าน 5 ผ่านปุ่มจริงทีละเฟรม (ต่อยอดจาก bot.js); ใช้ในชุดทดสอบและปุ่ม "เกมเล่นเอง" ของโหมดทดสอบ (js/dev.js) */
const Bot5 = !window.demo || LEVEL !== 5 ? null : (() => {
  const d = demo, { P, L, ui, keys, press, W } = d, A = World5.AT, Y = World5.Y, { need, steer } = Bot, { run, read, walk, tap } = Bot.gen,
    Q = id => L.quests.findIndex(q => q.id === id);
  const go = (x, o) => walk(x, { fight: false, ...o }), at = function* (id) { need((yield* run(400, () => L.q >= Q(id))), 'ไปต่อที่ ' + id); };
  // ช่วยตัวที่ a ถึง b-1
  const save = function* (a, b) {
    for (let k = 0; k < 6; k++) for (const m of d.mons.slice(a, b)) if (m.st !== 'pure') yield* walk(m.x, { max: 900, stop: () => m.st === 'pure' });
    need(d.mons.slice(a, b).every(m => m.st === 'pure'), 'ช่วยเพื่อนครบ'); };
  // เข้าลำลม i ลอยถึงความสูง top แล้วร่อนไปลงที่ x (from = จุดยืนก่อนกระโดด)
  const lift = function* (i, from, top, x, y) { const w = W.winds[i];
    for (let k = 0; k < 6; k++) { if (P.y > w.y0 + 2) yield* run(500, () => steer(from, .2) && P.ground); // อยู่บนแท่น: เดินลงมาที่พื้นก่อน
      else yield* go(from, { tol: .2 }); yield* Bot.gen.ride(w, top); keys.add('j');
      yield* run(400, () => { P.inv = Math.max(P.inv, .1); steer(x, .2); return P.ground; }); keys.clear(); if (Math.abs(P.y - y) < .1) return; }
    need(false, 'ขี่ลมที่ ' + i); };
  const choose = function* (list, good, bad) { need((yield* run(600, () => L.wave && !L.wave.lock && !ui.talking)), 'คำตอบขึ้น'); yield* run(Bot.wait);
    const c = list.find(c => !c.cut && good(c) !== !!bad); need((yield* go(c.g.position.x, { tol: .3 })), 'เดินไปหาคำตอบ'); yield* run(8); yield* tap('a');
    need((yield* run(200, () => ui.talking)), 'มีคำอธิบาย'); yield* read(); yield* run(5); };
  const truth = bad => choose(L.bubbles, b => b.bad, bad), pal = bad => choose(L.picks, c => c.id === L.wave.type, bad);
  const rescue = function* () { need((yield* run(200, () => L.crowd.some(m => m.st !== 'pure'))), 'เมฆโดนคำสาป');
    for (let k = 0; k < 6; k++) for (const m of L.crowd) if (m.st !== 'pure') yield* walk(m.x, { max: 900, stop: () => m.st === 'pure' });
    need((yield* run(300, () => L.wave && !L.spread)), 'การ์ดชุดใหม่'); };
  const parts = {
    *dock() { yield* read(); need((yield* go(World5.npcX.puy - .9)), 'ปุยน้อย'); press.add('e'); yield* run(2); need(ui.talking, 'คุย'); yield* read();
      yield* run(3); need(L.q === Q('up'), 'ประตูท่าเรือ');
      yield* lift(0, A.up, 6.4, 16.4, Y[1]); need(L.q === Q('toPost'), 'ขึ้นชั้นสอง'); yield* save(0, 2); yield* lift(1, 30, 9.6, 39.2, Y[2]);
      need((yield* go(39.2)), 'จุดพักไปรษณีย์'); need(L.cp === 1, 'บันทึกจุดพัก 1');  },
    *post() { yield* save(2, 4);
      need((yield* go(A.post - 6, { stop: () => ui.talking })), 'ไปรษณีย์'); yield* read(); need(L.post.on, 'จดหมายท่วม');
      need((yield* run(5000,
        i => { if (ui.talking) return true; const p = L.post; if (p.st === 'leap') { keys.clear(); return; } P.face = p.x > P.x ? 1 : -1; steer(p.x, .9);
          if (Math.abs(p.x - P.x) < 1.5 && i % 12 === 0) press.add('a'); })),
        'ฟาดปุ่มเลิกรับ');
      keys.clear(); yield* read(); yield* at('toPhoto'); },
    *photo() { if (P.x < 72) yield* lift(2, 69, 13.9, 76.2, Y[3]); need((yield* go(76.2)), 'จุดพักหอภาพ'); need(L.cp === 2, 'บันทึกจุดพัก 2');
      yield* save(4, 6);
      need((yield* go(A.photo - 5, { stop: () => ui.talking })), 'หอภาพ'); yield* read(); need(L.photo.on, 'รูปเริ่มลอย');
      need((yield* run(6000,
        i => { if (ui.talking) return true; const l = L.pics.filter(q => q.st === 'fly'), b = l.find(q => !q.ok); if (!b) { steer(A.photo, .4); return; }
          const clear = !l.some(q => q.ok && Math.abs(q.x - P.x) <= Math.abs(b.x - P.x) + .3 && Math.abs(q.x - P.x) < 1.6);
        steer(b.x, .5); if (Math.abs(b.x - P.x) < 1.3 && clear && i % 12 === 0) { P.face = b.x > P.x ? 1 : -1; press.add('a'); } })), 'หยุดรูปครบ');
          keys.clear(); yield* read(); yield* at('tower'); },
    *tower() { need((yield* go(World5.cps[3][0])), 'จุดพักหอข่าวลือ'); yield* run(5); yield* read(); need(L.cp === 3, 'บันทึกจุดพัก 3');
      for (let i = 0; i < 3; i++) { const [x, y] = World5.pads[i], m = L.rumors[i];
        for (let k = 0; k < 6 && m.st !== 'pure'; k++) { yield* lift(3, A.tower, y + 1.4, x + (x > A.tower ? -.9 : .9), y);
          yield* run(1200,
            j => { if (Math.abs(P.y - y) > .5 || m.st === 'pure') return true; P.face = m.x > P.x ? 1 : -1;
              if (steer(m.x, 1.2) && j % 14 === 0) press.add('a'); });
          keys.clear(); }
        need(m.st === 'pure', 'เช็กข่าวลือก้อนที่ ' + (i + 1)); need((yield* run(120, () => ui.talking)), 'บทพูดเช็กข่าว'); yield* read(); yield* run(90); }
      yield* at('truth'); yield* lift(3, A.tower, 30.8, 122.8, World5.PEAK); need((yield* go(122.8)), 'ยอดหอ'); need(L.cp === 4, 'บันทึกจุดพัก 4'); },
    *truth(play) { need((yield* go(A.owl, { stop: () => ui.talking })), 'ลุงฮูก'); yield* read(); if (!play) { yield* truth(true); yield* rescue(); }
      yield* truth(); yield* at('boss'); },
    *toBoss() { need((yield* go(World5.cps[5][0])), 'จุดพักก่อนบอส'); need(L.cp === 5, 'บันทึกจุดพัก 5');
      need((yield* go(L.LX + 1.6, { stop: () => ui.talking })) || ui.talking, 'เข้าลานพายุ');
      need((yield* run(400, () => ui.talking || L.boss.phase === 'dodge')), 'บทพูดบอส');
      if (ui.talking) yield* read();
      need((yield* run(300, () => L.boss.phase === 'dodge')), 'บอสเริ่มโจมตี'); },
    // หลบทุกท่า; ทำอย่างอื่นต่อเมื่อปลอดภัย (คืน true = กำลังหลบ)
    *dodge() { need((yield* run(5000, () => { avoid(true); return L.boss.phase === 'ask' || ui.talking; })), 'หลบราชาเมฆ'); keys.clear(); },
    *fists() {
      need((yield* run(9000,
        i => { const b = L.boss, s = L.stuck(), g = b.shots.find(q => q.kind === 'gold'); if (b.phase === 'sky' || b.phase === 'rest') return true;
        if (b.phase === 'combo') { keys.clear(); if (i % 12 === 0) press.add('a'); return; } // ท่าคู่หู: กดครั้งเดียว
        if (g) { keys.clear(); P.face = 1; if (g.x - P.x < 2.7 && g.x > P.x) press.add('a'); return; } if (avoid(false)) return;
        const x = b.phase === 'stun' ? b.x : s ? s.x : null; if (x === null) { steer(L.XS[1], .5); return; }
        P.face = x > P.x ? 1 : -1; if (steer(x - 1.5 * P.face, .5) && i % 12 === 0) { P.face = x > P.x ? 1 : -1; press.add('a'); } })), 'สู้กำปั้น');
          keys.clear(); },
    *sky() {
      need((yield* run(9000,
        i => { health(); const b = L.boss; if (b.phase === 'combo') { keys.clear(); if (i % 12 === 0) press.add('a'); return; } if (b.phase !== 'sky') return true;
          const z = b.shots.filter(s => s.kind === 'zap' && s.t < s.d + .3), v = L.veil.find(v => v.hp > 0);
          let y = (v ? v.y + .75 : World5.PEAK + b.y + 1.6) - .75;
        const bad = q => z.some(s => Math.abs(q + .8 - s.y) < 1.35);
        if (bad(y)) for (let k = .2; k < 5; k += .2) { if (y + k < World5.SKY[1] && !bad(y + k)) { y += k; break; }
          if (y - k > World5.SKY[0] && !bad(y - k)) { y -= k; break; } }
        keys.clear(); keys.add('a'); if (P.y < y) keys.add('j'); steer(L.LX + 4, .5); })), 'ศึกกลางฟ้า'); keys.clear(); },
    *beam() { need((yield* run(4000, i => { health(); keys.add('a'); if (L.beam.open || L.beam.ready) press.add('a'); return L.boss.phase === 'last'; })), 'ดันลำแสง');
      keys.clear();
      need((yield* run(900, i => { const x = L.boss.x - 1.6; P.face = 1; if (steer(x, .4) && i % 12 === 0) press.add('a'); return L.boss.round === 3; })),
        'ฟาดปิดฉาก');
      keys.clear(); },
    *boss() { const b = L.boss;
      for (let k = 0; b.round < 3; k++) { need(k < 9, 'ชนะบอส'); const r = b.round; yield* parts.dodge(); yield* read(); yield* pal();
        yield* [parts.fists, parts.sky, parts.beam][r](); need(b.round === r + 1, 'จบรอบ ' + (r + 1));
        if (r < 2) need((yield* run(400, () => b.phase === 'dodge')), 'รอบต่อไป'); } },
    *finale() { need((yield* run(500, () => ui.talking)), 'ราชาเมฆขอโทษ'); yield* read(); yield* run(30); yield* read();
      need((yield* run(600, () => ui.talking)), 'ปุยน้อยมอบตรา'); yield* read(); need((yield* run(400, () => L.fin.st === 'party')), 'งานฉลอง'); yield* run(60);
      for (const g of L.fin.guests.filter(g => g.name)) { need((yield* go(g.x)), 'ไปหา' + g.name); press.add('e'); yield* run(2);
        need(ui.talking, 'คุยกับ' + g.name); yield* read(); }
      need((yield* go(A.door)), 'ประตูดาว'); press.add('e'); yield* run(3); need(ui.screen === 'end', 'หน้าจบเกม'); }
  };
  const health = () => { if (P.hp > 0 && P.hp < 3) { P.hp = Bot.lost.last = 5; ui.hp(5); } if (P.hp < Bot.lost.last) Bot.lost.boss = (Bot.lost.boss || 0) + 1;
    Bot.lost.last = P.hp; };
  function avoid(home) { health(); keys.clear();
    const b = L.boss, reds = b.shots.filter(s => (s.kind === 'slam' || s.kind === 'bolt') && s.t < s.d + .1), R = s => s.kind === 'slam' ? 2 : 1.7,
      in1 = x => reds.some(s => Math.abs(s.x - x) < R(s)), sw = b.shots.find(s => s.kind === 'sweep' && s.x - P.x < 2.9 && s.x > P.x - 1.2);
    if (sw && P.ground && s2(sw)) { press.add('j'); keys.add('j'); } else if (sw && !P.ground) { keys.add('j'); if (P.vy < 2 && P.jumps === 1) press.add('j'); }
    if (reds.some(s => s.t > s.d * .3) && in1(P.x)) { let to = P.x;
      for (let k = .2; k < 8; k += .2) { if (P.x - k > L.LX + .2 && !in1(P.x - k)) { to = P.x - k; break; }
        if (P.x + k < L.RX - 2 && !in1(P.x + k)) { to = P.x + k; break; } }
      steer(to, .05); return true; }
    if (home && !reds.length && !sw) steer(L.XS[1], .4); return !!sw || reds.length > 0; }
  const s2 = s => s.t > s.d - .1, gen = { save, lift, truth, pal, rescue };
  return { ...Bot.sync(gen), parts: Bot.sync(parts), gen: { ...gen, parts }, order: ['dock', 'post', 'photo', 'tower', 'truth', 'toBoss', 'boss', 'finale'] };
})();
