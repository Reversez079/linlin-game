/* บอตเล่นด่าน 1 ผ่านปุ่มจริงทีละเฟรม (ฉีดเข้าไปในหน้าเกม) แต่ละฟังก์ชันหยุดเมื่อถึงเงื่อนไขหรือหมดเวลา */
window.Bot = (() => {
  const d = demo, { P, L, ui, keys, press } = d; let t = 0;
  const run = (n, f) => { for (let i = 0; i < n; i++) { if (f && f(i) === true) return true; d.step(1 / 60, t += 1 / 60); d.playCam(1 / 60); } return !f; };
  const need = (ok, name) => { if (!ok) throw new Error(`บอตติดที่: ${name} (x=${P.x.toFixed(1)}, y=${P.y.toFixed(1)}, q=${L.q}, hp=${P.hp})`); };
  const read = (all = true) => { for (let i = 0; i < 20 && ui.talking; i++) { run(25); ui.next(); if (!all) break; } keys.clear(); };
  const steer = (tx, tol = .2) => { keys.delete('l'); keys.delete('r'); const e = tx - P.x; if (Math.abs(e) > tol) keys.add(e > 0 ? 'r' : 'l'); return Math.abs(e) <= tol; };
  // เดินไป x: กระโดดเองเมื่อเจอเนินหรือน้ำ ฟาดมอนสเตอร์ที่ขวาง หลบเมื่อเห็นสัญญาณเตือน
  const walk = (tx, { fight = true, tol = .3, max = 3000, stop } = {}) => { let air = 0; const ok = run(max, i => {
    if (stop && stop()) return true; if (ui.talking) read(); const m = fight && d.mons.find(m => m.st !== 'pure' && Math.abs(m.x - P.x) < 1.7 && Math.abs(P.y) < 1.6 && P.ground);
    if (m) { keys.clear(); if (m.st === 'warn' && m.tm < .15) press.add('d'); else if (i % 14 === 0) press.add('a'); return; }
    if (steer(tx, tol) && P.ground) return true; const f = tx > P.x ? 1 : -1, ahead = World1.topOf(P.x + f * .8); if (P.ground) { air = 0; if (ahead < P.y - 5 || ahead > P.y + .3) { press.add('j'); keys.add('j'); } } else if (++air === 24 && World1.topOf(P.x) < -9) { press.add('j'); keys.add('j'); } if (P.ground && air === 0 && !press.has('j')) keys.delete('j');
  }); keys.clear(); return ok; };
  const hop = (tx, ty) => { for (let k = 0; k < 6; k++) { press.add('j'); keys.add('j'); if (run(130, () => { P.inv = 9; return steer(tx) && P.ground && Math.abs(P.y - ty) < .02; })) { keys.clear(); return true; } keys.clear(); walk(tx - 2.2); } return false; };
  const tap = k => { press.add(k); keys.add(k); run(2); keys.delete(k); };
  const bubble = bad => { const b = L.bubbles.find(b => b.on && b.bad === bad); need(b, 'หาใบประกาศ'); need(walk(b.g.position.x, { fight: false }), 'เดินไปหาใบประกาศ'); run(20); tap('a'); need(run(150, () => ui.talking), 'ฟาดปุ่มแล้วมีคำอธิบาย'); };
  // หลังเลือกผิดที่กระดานข่าว: ช่วยชาวเห็ดที่โดนคำสาป แล้วรอใบประกาศชุดใหม่
  const rescue = () => { need(run(200, () => L.crowd.some(m => m.st !== 'pure')), 'ชาวเห็ดโดนคำสาป'); for (let k = 0; k < 6; k++) for (const m of L.crowd) if (m.st !== 'pure') walk(m.x, { max: 500, stop: () => m.st === 'pure' }); need(run(200, () => L.wave && !L.spread), 'ใบประกาศชุดใหม่'); };
  const parts = {
    train() { read(); need(walk(4.2), 'วงแสง'); need(walk(9), 'เนิน'); need(walk(19.5), 'ข้ามน้ำ'); need(walk(21), 'หุ่น'); need(run(300, i => { if (i % 25 === 0) press.add('a'); return L.q === 4; }), 'หุ่นฝึก'); run(40); need(walk(26), 'ที่ยิง'); keys.add('a'); run(100); keys.clear(); need(run(90, () => L.q === 5), 'ยิงเป้า'); need(walk(33.2), 'หน้าม่าน'); run(30); keys.add('r'); run(4); press.add('d'); run(40); keys.clear(); need(L.q === 6, 'กลิ้งผ่านม่าน'); need(walk(37.2), 'ลุงเห็ด'); press.add('e'); run(2); need(ui.talking, 'คุย'); read(); run(3); need(L.q === 7, 'ประตูลานฝึก'); },
    field() { need(walk(43), 'จุดพัก 2'); need(L.cp === 1, 'บันทึกจุดพัก'); need(walk(44), 'ใต้แท่น') && 0; need(hop(45, 1.75), 'แท่นส้ม'); need(walk(53.8), 'ก่อนแท่นเด้ง'); need((() => { for (let k = 0; k < 6; k++) { press.add('j'); keys.add('j'); if (run(260, () => { P.inv = 9; steer(P.y > 3.4 || P.vy > 9 ? 58.5 : 55); return P.ground && Math.abs(P.y - 4.5) < .02; })) { keys.clear(); return 1; } keys.clear(); walk(53.8); } })(), 'แท่นแตงโม'); need(walk(66), 'ข้ามน้ำทุ่ง'); need(hop(67.5, 1.8), 'แท่นมะม่วง'); run(5); need(L.q === 8, 'ผลโหวตครบ'); },
    machine() { need(walk(71.3, { stop: () => ui.talking }), 'ลุงเห็ดที่กระดานโหวต'); run(3); read(); need(walk(74.2), 'กระดานโหวต'); run(5); tap('a'); need(run(200, () => ui.talking), 'สรุปผลโหวต'); read(); run(3); need(L.q === 9, 'สะพาน'); },
    village() { need(walk(88), 'ข้ามสะพาน'); run(5); read(); for (let k = 0; k < 4 && L.q === 9; k++) for (const m of d.mons.slice(World1.VILLAGE)) if (m.st !== 'pure') walk(m.x, { max: 500, stop: () => m.st === 'pure' }); need(L.q === 10, 'ช่วยชาวเห็ดครบ'); read(); },
    toGate() { need(walk(121, { stop: () => ui.talking }), 'กระดานข่าว'); need(run(400, () => ui.talking), 'บทพูดกระดานข่าว'); read(); run(30); need(L.wave, 'ใบประกาศขึ้น'); },
    gate() { for (let i = 0; i < 3; i++) { need(L.wave && L.wave.type === i, 'ใบประกาศแบบที่ ' + (i + 1)); if (!i) { bubble(false); read(); rescue(); } bubble(true); read(); run(10); read(); } run(10); read(); run(10); need(L.q === 11, 'ผ่านกระดานข่าว'); },
    rest() { need(walk(135), 'จุดพักก่อนบอส'); need(walk(World1.npcX.guide - 1), 'ลุงเห็ดที่ลานพัก'); press.add('e'); run(2); read(); run(3); need(L.q === 12, 'ประตูบอส'); need(walk(151, { stop: () => ui.talking }), 'เข้าลานบอส'); read(); },
    dodge() { need(run(2400, () => { const w = L.boss.shots.find(s => s.kind === 'wave' && s.x - P.x < 1.7 && s.x > P.x - .5), r = L.boss.shots.find(s => s.kind === 'drop' && Math.abs(s.x - P.x) < 1.5); if (w && P.ground) { press.add('j'); keys.add('j'); } keys.delete('l'); keys.delete('r'); if (r) keys.add(P.x > r.x || P.x < 149 ? 'r' : 'l'); else if (Math.abs(P.x - 153) > 1 && !L.boss.shots.some(s => s.kind === 'drop')) steer(153); return L.boss.phase === 'shield'; }), 'หลบบอส'); keys.clear(); },
    stun() { const r = L.boss.round; bubble(true); read(); need(L.boss.phase === 'stun', 'บอสมึน'); need(run(420, i => { if (P.x < 160.8) steer(161, .1); else { keys.clear(); if (i % 12 === 0) press.add('a'); } return L.boss.round > r; }), 'ตีบอสจนจบรอบ'); keys.clear(); },
    boss() { while (L.boss.round < 3) { parts.dodge(); parts.stun(); } need(run(400, () => ui.talking), 'บอสหายคำสาป'); read(); need(ui.screen === 'end', 'หน้าสรุป'); }
  };
  return { run, need, read, walk, hop, tap, bubble, rescue, steer, parts, get t() { return t; } };
})();
