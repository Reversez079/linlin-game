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
    const m = d.mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && Math.abs(m.x - P.x) < (m.id === 'chief' ? 5.5 : 2.4) && Math.abs(World.topOf(m.x, m.y0) - P.y) < 1).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0]; if (!m) return false;
    const f = m.x > P.x ? 1 : -1, near = Math.abs(m.x - P.x); if (!P.ground) return false;
    if (m.id === 'candy') { const roll = m.st === 'attack' && near < 2.2 && (P.x - m.x) * m.dir > 0; if (roll) { press.add('j'); keys.clear(); keys.add('j'); return true; } if (m.st !== 'rest' && m.st !== 'hurt') { keys.clear(); return true; } }
    if (m.id !== 'mushroom' && m.st === 'attack' && near < 2.6 && P.dcd <= 0) { keys.clear(); keys.add(f > 0 ? 'r' : 'l'); press.add('d'); return true; }
    if (m.id === 'chief' && m.st !== 'rest') { P.face = f; keys.delete('l'); keys.delete('r'); if (P.hold > 1.2) keys.delete('a'); else keys.add('a'); return true; }
    if ((m.id === 'bee' || m.id === 'mask') && m.alt > .9) { keys.clear(); return true; }
    keys.clear(); if (near > 1.5) keys.add(f > 0 ? 'r' : 'l'); else if (i % 14 === 0) press.add('a'); return true;
  };
  // เดินไป x: กระโดดเองเมื่อเจอเนินหรือน้ำ
  const walk = (tx, { fight = true, tol = .3, max = 5000, stop } = {}) => { let air = 0; const ok = run(max, i => {
    if (stop && stop()) return true; if (ui.talking) read(); if (fight && guard(i)) return;
    if (steer(tx, tol) && P.ground) return true; const f = tx > P.x ? 1 : -1, ahead = World.topOf(P.x + f * .8, P.y); if (P.ground) { air = 0; if (ahead < P.y - 5 || ahead > P.y + .3) { press.add('j'); keys.add('j'); } } else if (++air === 24 && World.topOf(P.x, P.y) < -9) { press.add('j'); keys.add('j'); } if (P.ground && air === 0 && !press.has('j')) keys.delete('j');
  }); keys.clear(); return ok; };
  const hop = (tx, ty) => { for (let k = 0; k < 6; k++) { press.add('j'); keys.add('j'); if (run(130, () => { P.inv = 9; return steer(tx) && P.ground && Math.abs(P.y - ty) < .02; })) { keys.clear(); return true; } keys.clear(); walk(tx - 2.2); } return false; };
  // กระโดด 2 ชั้นไปที่แท่น id (รอแท่นที่ขยับให้อยู่ในระยะก่อน)
  const climb = (id, back) => { const q = World.pads[id]; for (let k = 0; k < 8; k++) { if (back) back(); keys.clear(); if (!run(500, () => P.ground && q[1] - P.y < 2.9 && q[1] - P.y > -.5 && (!q.ly || q.dy <= 0 || P.y > q[1]))) continue; press.add('j'); keys.add('j'); const ok = run(150, i => { P.inv = 9; steer(q[0], .15); if (i === 21) keys.delete('j'); if (i === 22) { press.add('j'); keys.add('j'); } return i > 8 && P.ground; }); keys.clear(); if (ok && P.on === id) return true; } return false; };
  // หนาม: ยืนก่อนถึงแปลง รอหนามหดแล้วพุ่ง
  const thorn = b => { for (let k = 0; k < 8; k++) { need(walk(b.x - b.w - .75, { tol: .12 }), 'หน้าหนาม'); run(400, () => b.c < .1); P.face = 1; keys.add('r'); press.add('d'); run(26); keys.delete('r'); run(22); if (P.x > b.x + b.w) return true; run(80); } return false; };
  // กระโดดจากริมฝั่งแล้วพุ่งกลางอากาศทะลุม่าน
  const airDash = (cx, land) => { press.add('j'); keys.add('j'); keys.add('r'); run(130, i => { if (P.x > cx - 2.2 && !P.ad && !P.ground) { keys.delete('j'); press.add('d'); } if (land) steer(land, .15); return i > 5 && P.ground; }); keys.clear(); };
  // ร่อนเข้าลำลม ลอยขึ้น แล้วไปต่อ
  const ride = (w, top) => { press.add('j'); keys.add('j'); let n = 0; return run(420, i => { if (i === 20) keys.delete('j'); if (i === 21) { press.add('j'); keys.add('j'); } steer(w.x, .2); return P.y > top; }); };
  const valley = () => { const [w0, w1, w2] = d.W.winds; for (let k = 0; k < 6; k++) { if (P.y < 4) { need(walk(w0.x, { tol: .2 }), 'ลำลมแรก'); ride(w0, 5.6); keys.add('j'); run(200, () => { steer(136); return P.ground; }); keys.clear(); if (P.y < 4) continue; } need(walk(138.4, { tol: .15 }), 'ริมหุบเขา'); if (!ride(w1, 8)) { run(80); continue; } run(300, () => { steer(w2.x, .2); return Math.abs(P.x - w2.x) < .5 && P.y > 7.8 || P.ground; }); if (P.x > 144) run(300, () => { steer(159.5, .2); return P.ground; }); keys.clear(); if (P.x > 157) return true; run(80); } return false; };
  const tap = k => { press.add(k); keys.add(k); run(2); keys.delete(k); };
  const bubble = bad => { if (ui.talking) { read(); run(5); } const b = L.bubbles.find(b => b.on && b.bad === bad); need(b, 'หาใบประกาศ'); need(walk(b.g.position.x, { fight: false }), 'เดินไปหาใบประกาศ'); run(20); tap('a'); need(run(150, () => ui.talking), 'ฟาดปุ่มแล้วมีคำอธิบาย'); };
  // หลังเลือกผิดที่กระดานข่าว: ช่วยชาวเห็ดที่โดนคำสาป แล้วรอใบประกาศชุดใหม่
  const rescue = () => { need(run(200, () => L.crowd.some(m => m.st !== 'pure')), 'ชาวเห็ดโดนคำสาป'); for (let k = 0; k < 6; k++) for (const m of L.crowd) if (m.st !== 'pure') walk(m.x, { max: 900, stop: () => m.st === 'pure' }); need(run(200, () => L.wave && !L.spread), 'ใบประกาศชุดใหม่'); };
  const parts = {
    train() { read(); need(walk(4.2), 'วงแสง'); need(walk(9), 'เนิน'); need(walk(19.5), 'ข้ามน้ำ'); need(walk(21), 'หุ่น'); need(run(300, i => { if (i % 25 === 0) press.add('a'); return L.q === 4; }), 'หุ่นฝึก'); run(40); need(walk(26), 'ที่ยิง'); keys.add('a'); run(100); keys.clear(); need(run(90, () => L.q === 5), 'ยิงเป้า'); need(walk(30.2), 'หน้าม่าน'); run(30); keys.add('r'); run(4); press.add('d'); run(40); keys.clear(); need(L.q === 6, 'กลิ้งผ่านม่าน'); need(walk(37, { tol: .12 }), 'ริมน้ำฝึกพุ่ง'); for (let k = 0; k < 5 && P.x < 43; k++) { airDash(40.5); run(60); if (P.x < 43) walk(37, { tol: .12 }); } need(run(30, () => L.q === 7), 'พุ่งกลางอากาศ'); need(walk(45.2), 'ลุงเห็ด'); press.add('e'); run(2); need(ui.talking, 'คุย'); read(); run(3); need(L.q === 8, 'ประตูลานฝึก'); },
    field() { need(walk(51), 'จุดพัก 2'); need(L.cp === 1, 'บันทึกจุดพัก'); need(walk(52.4), 'หน้าตอไม้'); need(hop(55, 1.2), 'ตอไม้ใบโหวตส้ม'); need(walk(61.7), 'ก่อนดอกเด้ง'); need((() => { for (let k = 0; k < 6; k++) { if (run(260, () => { P.inv = 9; steer(P.y > 3.4 || P.vy > 9 ? 67 : 63.5); return P.ground && Math.abs(P.y - 3.9) < .02; })) { keys.clear(); return 1; } keys.clear(); walk(61.7); } })(), 'แท่นแตงโม'); const save = (a, b) => { for (let k = 0; k < 6; k++) for (const m of d.mons.slice(a, b)) if (m.st !== 'pure') walk(m.x, { max: 900, stop: () => m.st === 'pure' }); }; walk(72); save(1, 2); let up = false; for (let k = 0; k < 8 && !up; k++) { walk(71.2); up = [3, 4, 2].every(id => climb(id)); } need(up, 'บันไดเมฆ'); run(5); need(L.q === 9, 'ผลโหวตครบ'); },
    machine() { for (const m of d.mons.slice(2, 4)) for (let k = 0; k < 4 && m.st !== 'pure'; k++) walk(m.x, { max: 900, stop: () => m.st === 'pure' }); need(walk(90.3, { stop: () => ui.talking }), 'ลุงเห็ดที่กระดานโหวต'); run(3); read(); need(walk(93.2), 'กระดานโหวต'); run(5); tap('a'); need(run(200, () => ui.talking), 'สรุปผลโหวต'); read(); run(3); need(L.q === 10, 'สะพาน'); },
    village() { need(walk(107), 'ข้ามสะพาน'); run(5); read(); const save = (a, b) => { for (let k = 0; k < 6; k++) for (const m of d.mons.slice(a, b)) if (m.st !== 'pure') walk(m.x, { max: 900, stop: () => m.st === 'pure' }); }; save(4, 6); need(thorn(d.W.beds[0]), 'หนามผลึก'); save(6, 7); need(thorn(d.W.beds[1]), 'หนามผลึก'); need(valley(), 'หุบเขาสายลม'); save(7, 9); need(L.q === 11, 'ช่วยชาวเห็ดครบ'); read(); },
    toGate() { need(walk(181, { stop: () => ui.talking }), 'กระดานข่าว'); need(run(400, () => ui.talking), 'บทพูดกระดานข่าว'); read(); run(30); need(L.wave, 'ใบประกาศขึ้น'); },
    gate() { for (let i = 0; i < 3; i++) { need(L.wave && L.wave.type === i, 'ใบประกาศแบบที่ ' + (i + 1)); if (!i) { bubble(false); read(); rescue(); } bubble(true); read(); run(10); read(); } run(10); read(); run(10); need(L.q === 12, 'ผ่านกระดานข่าว'); },
    rest() { need(walk(193.4), 'จุดพักก่อนบอส'); need(walk(World1.npcX.guide - 1), 'ลุงเห็ดที่ลานพัก'); press.add('e'); run(2); need(ui.talking, 'ลุงเห็ดทบทวน'); read(); run(3); need(L.q === 12, 'ถึงด่านบอส'); need(walk(205, { stop: () => ui.talking }), 'เข้าลานบอส'); read(); },
    dodge() { need(run(3000, () => { if (P.hp > 0 && P.hp < 3 && !parts.real) { P.hp = 5; ui.hp(5); } const w = L.boss.shots.find(s => s.kind === 'wave' && s.x - P.x < 1.7 && s.x > P.x - .5), r = L.boss.shots.find(s => s.kind === 'drop' && Math.abs(s.x - P.x) < 1.5); if (w && P.ground) { press.add('j'); keys.add('j'); } keys.delete('l'); keys.delete('r'); if (r) keys.add(P.x > r.x || P.x < 203 ? 'r' : 'l'); else if (Math.abs(P.x - 207) > 1 && !L.boss.shots.some(s => s.kind === 'drop')) steer(207); return L.boss.phase === 'shield'; }), 'หลบบอส'); keys.clear(); },
    stun() { const r = L.boss.round; bubble(true); read(); need(L.boss.phase === 'stun', 'บอสมึน'); run(420, i => { if (P.x < 214.8) steer(215, .1); else { keys.clear(); if (i % 12 === 0) press.add('a'); } return L.boss.round > r || L.boss.phase === 'dodge'; }); keys.clear(); },
    boss() { for (let k = 0; L.boss.round < 3; k++) { need(k < 9, 'ชนะบอส'); parts.dodge(); parts.stun(); } need(run(400, () => ui.talking), 'บอสหายคำสาป'); read(); need(ui.screen === 'end', 'หน้าสรุป'); }
  };
  return { run, need, lost, climb, thorn, ride, valley, airDash, guard, read, walk, hop, tap, bubble, rescue, steer, parts, get t() { return t; } };
})();
