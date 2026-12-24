/* บอตเล่นด่าน 1 ผ่านปุ่มจริงทีละเฟรม (ฉีดเข้าไปในหน้าเกม) แต่ละฟังก์ชันหยุดเมื่อถึงเงื่อนไขหรือหมดเวลา */
window.Bot = (() => {
  const d = demo, { P, L, ui, keys, press } = d; let t = 0;
  const run = (n, f) => { for (let i = 0; i < n; i++) { if (f && f(i) === true) return true; d.step(1 / 60, t += 1 / 60); d.playCam(1 / 60); } return !f; };
  const need = (ok, name) => { if (!ok) throw new Error(`บอตติดที่: ${name} (x=${P.x.toFixed(1)}, y=${P.y.toFixed(1)}, q=${L.q}, hp=${P.hp})`); };
  const read = (all = true) => { for (let i = 0; i < 20 && ui.talking; i++) { run(25); ui.next(); if (!all) break; } keys.clear(); };
  const steer = (tx, tol = .2) => { keys.delete('l'); keys.delete('r'); const e = tx - P.x; if (Math.abs(e) > tol) keys.add(e > 0 ? 'r' : 'l'); return Math.abs(e) <= tol; };
  /* สู้และหลบเหมือนคนเล่น: คืน true เมื่อกำลังสู้ (นับหัวใจที่เสียไว้ใน Bot.lost) */
  const lost = { hit: 0, last: 5 }; const guard = i => {
    if (P.hp < lost.last) lost.hit += lost.last - P.hp; lost.last = P.hp; if (P.hp > 0 && P.hp < 3) { P.hp = lost.last = 5; ui.hp(5); }
    const w = d.waves.find(w => Math.abs(w.gy - P.y) < 1 && (P.x - w.x) * w.dir > -.3 && Math.abs(w.x - P.x) < 1.7); if (w && P.ground) { press.add('j'); keys.add('j'); return true; }
    const m = d.mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && Math.abs(m.x - P.x) < (m.id === 'chief' ? 5.5 : 2.4) && Math.abs(World1.topOf(m.x) - P.y) < 1).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; if (!m) return false;
    const f = m.x > P.x ? 1 : -1, near = Math.abs(m.x - P.x); if (!P.ground) return false;
    if (m.id !== 'mushroom' && m.st === 'attack' && near < 2.6 && P.dcd <= 0) { keys.clear(); keys.add(f > 0 ? 'r' : 'l'); press.add('d'); return true; }
    if (m.id === 'chief' && m.st !== 'rest') { P.face = f; keys.delete('l'); keys.delete('r'); if (P.hold > 1.2) keys.delete('a'); else keys.add('a'); return true; }
    if (m.id === 'bee' && m.alt > .9) { keys.clear(); return true; }
    keys.clear(); if (near > 1.5) keys.add(f > 0 ? 'r' : 'l'); else if (i % 14 === 0) press.add('a'); return true;
  };
  // เดินไป x: กระโดดเองเมื่อเจอเนินหรือน้ำ
  const walk = (tx, { fight = true, tol = .3, max = 5000, stop } = {}) => { let air = 0; const ok = run(max, i => {
    if (stop && stop()) return true; if (ui.talking) read(); if (fight && guard(i)) return;
    if (steer(tx, tol) && P.ground) return true; const f = tx > P.x ? 1 : -1, ahead = World1.topOf(P.x + f * .8); if (P.ground) { air = 0; if (ahead < P.y - 5 || ahead > P.y + .3) { press.add('j'); keys.add('j'); } } else if (++air === 24 && World1.topOf(P.x) < -9) { press.add('j'); keys.add('j'); } if (P.ground && air === 0 && !press.has('j')) keys.delete('j');
  }); keys.clear(); return ok; };
  // ข้ามน้ำทีละแท่น: รอแท่นเข้ามาใกล้แล้วกระโดด; ตกน้ำให้เริ่มจากฝั่งใหม่
  const cross = (ids, edge, bank) => { for (let k = 0; k < 8; k++) { need(walk(edge, { tol: .15 }), 'ริมน้ำ'); let ok = true;
    for (const id of [...ids, -1]) { const q = World1.pads[id], tx = () => q ? q[0] : bank, gap = () => Math.abs(tx() - P.x) - (q ? q[2] : 1); if (!run(400, () => { if (P.x < edge - 1) return true; return gap() < 3.4 && !(q && q.off); })) { ok = false; break; }
      press.add('j'); keys.add('j'); let air = 0; if (!run(150, () => { steer(tx(), .15); if (++air === 26 && gap() > .6) { keys.delete('j'); } if (air === 27 && gap() > .6) { press.add('j'); keys.add('j'); } return air > 5 && P.ground; }) || (q ? P.on !== id : P.x < bank - 1.5)) { ok = false; break; } keys.clear(); }
    keys.clear(); if (ok) return true; run(60); if (ui.talking) read(); P.hp = Math.max(P.hp, 3); } return false; };
  const hop = (tx, ty) => { for (let k = 0; k < 6; k++) { press.add('j'); keys.add('j'); if (run(130, () => { P.inv = 9; return steer(tx) && P.ground && Math.abs(P.y - ty) < .02; })) { keys.clear(); return true; } keys.clear(); walk(tx - 2.2); } return false; };
  const tap = k => { press.add(k); keys.add(k); run(2); keys.delete(k); };
  const bubble = bad => { if (ui.talking) { read(); run(5); } const b = L.bubbles.find(b => b.on && b.bad === bad); need(b, 'หาใบประกาศ'); need(walk(b.g.position.x, { fight: false }), 'เดินไปหาใบประกาศ'); run(20); tap('a'); need(run(150, () => ui.talking), 'ฟาดปุ่มแล้วมีคำอธิบาย'); };
  // หลังเลือกผิดที่กระดานข่าว: ช่วยชาวเห็ดที่โดนคำสาป แล้วรอใบประกาศชุดใหม่
  const rescue = () => { need(run(200, () => L.crowd.some(m => m.st !== 'pure')), 'ชาวเห็ดโดนคำสาป'); for (let k = 0; k < 6; k++) for (const m of L.crowd) if (m.st !== 'pure') walk(m.x, { max: 900, stop: () => m.st === 'pure' }); need(run(200, () => L.wave && !L.spread), 'ใบประกาศชุดใหม่'); };
  const parts = {
    train() { read(); need(walk(4.2), 'วงแสง'); need(walk(9), 'เนิน'); need(walk(19.5), 'ข้ามน้ำ'); need(walk(21), 'หุ่น'); need(run(300, i => { if (i % 25 === 0) press.add('a'); return L.q === 4; }), 'หุ่นฝึก'); run(40); need(walk(26), 'ที่ยิง'); keys.add('a'); run(100); keys.clear(); need(run(90, () => L.q === 5), 'ยิงเป้า'); need(walk(33.2), 'หน้าม่าน'); run(30); keys.add('r'); run(4); press.add('d'); run(40); keys.clear(); need(L.q === 6, 'กลิ้งผ่านม่าน'); need(walk(37.2), 'ลุงเห็ด'); press.add('e'); run(2); need(ui.talking, 'คุย'); read(); run(3); need(L.q === 7, 'ประตูลานฝึก'); },
    field() { need(walk(43), 'จุดพัก 2'); need(L.cp === 1, 'บันทึกจุดพัก'); need(walk(44), 'ใต้แท่น') && 0; need(hop(45, 1.75), 'แท่นส้ม'); need(walk(53.2), 'ก่อนแท่นเด้ง'); need((() => { for (let k = 0; k < 6; k++) { press.add('j'); keys.add('j'); if (run(260, () => { P.inv = 9; steer(P.y > 3.4 || P.vy > 9 ? 58.5 : 55); return P.ground && Math.abs(P.y - 4.5) < .02; })) { keys.clear(); return 1; } keys.clear(); walk(53.2); } })(), 'แท่นแตงโม'); need(cross([8, 9], 59.3, 76.5), 'แท่นเลื่อนข้ามน้ำ'); need(walk(77.4), 'ฝั่งตรงข้าม'); for (const m of d.mons.slice(3, 5)) for (let k = 0; k < 4 && m.st !== 'pure'; k++) walk(m.x, { max: 900, stop: () => m.st === 'pure' }); walk(82); need(hop(83.8, 1.8), 'แท่นมะม่วง'); run(5); need(L.q === 8, 'ผลโหวตครบ'); },
    machine() { need(walk(91.3, { stop: () => ui.talking }), 'ลุงเห็ดที่กระดานโหวต'); run(3); read(); need(walk(94.2), 'กระดานโหวต'); run(5); tap('a'); need(run(200, () => ui.talking), 'สรุปผลโหวต'); read(); run(3); need(L.q === 9, 'สะพาน'); },
    village() { need(walk(108), 'ข้ามสะพาน'); run(5); read(); for (let k = 0; k < 6 && L.q === 9; k++) for (const m of d.mons.slice(World1.VILLAGE)) if (m.st !== 'pure') walk(m.x, { max: 900, stop: () => m.st === 'pure' }); need(L.q === 10, 'ช่วยชาวเห็ดครบ'); read(); },
    toGate() { need(cross([10, 11, 12], 155.4, 171.9), 'แท่นใบไม้ข้ามน้ำ'); need(walk(177, { stop: () => ui.talking }), 'กระดานข่าว'); need(run(400, () => ui.talking), 'บทพูดกระดานข่าว'); read(); run(30); need(L.wave, 'ใบประกาศขึ้น'); },
    gate() { for (let i = 0; i < 3; i++) { need(L.wave && L.wave.type === i, 'ใบประกาศแบบที่ ' + (i + 1)); if (!i) { bubble(false); read(); rescue(); } bubble(true); read(); run(10); read(); } run(10); read(); run(10); need(L.q === 11, 'ผ่านกระดานข่าว'); },
    rest() { need(walk(191), 'จุดพักก่อนบอส'); need(walk(World1.npcX.guide - 1), 'ลุงเห็ดที่ลานพัก'); press.add('e'); run(2); read(); run(3); need(L.q === 12, 'ประตูบอส'); need(walk(207, { stop: () => ui.talking }), 'เข้าลานบอส'); read(); },
    dodge() { need(run(3000, () => { if (P.hp > 0 && P.hp < 3 && !parts.real) { P.hp = 5; ui.hp(5); } const w = L.boss.shots.find(s => s.kind === 'wave' && s.x - P.x < 1.7 && s.x > P.x - .5), r = L.boss.shots.find(s => s.kind === 'drop' && Math.abs(s.x - P.x) < 1.5); if (w && P.ground) { press.add('j'); keys.add('j'); } keys.delete('l'); keys.delete('r'); if (r) keys.add(P.x > r.x || P.x < 205 ? 'r' : 'l'); else if (Math.abs(P.x - 209) > 1 && !L.boss.shots.some(s => s.kind === 'drop')) steer(209); return L.boss.phase === 'shield'; }), 'หลบบอส'); keys.clear(); },
    stun() { const r = L.boss.round; bubble(true); read(); need(L.boss.phase === 'stun', 'บอสมึน'); run(420, i => { if (P.x < 216.8) steer(217, .1); else { keys.clear(); if (i % 12 === 0) press.add('a'); } return L.boss.round > r || L.boss.phase === 'dodge'; }); keys.clear(); },
    boss() { for (let k = 0; L.boss.round < 3; k++) { need(k < 9, 'ชนะบอส'); parts.dodge(); parts.stun(); } need(run(400, () => ui.talking), 'บอสหายคำสาป'); read(); need(ui.screen === 'end', 'หน้าสรุป'); }
  };
  return { run, need, lost, cross, guard, read, walk, hop, tap, bubble, rescue, steer, parts, get t() { return t; } };
})();
