/* บอตของโหมดศึกพายุดาว: ดูศัตรูรอบตัวแล้วกดปุ่มเหมือนคน; skill 1 = เล่นเก่ง, 0 = เด็กเพิ่งเล่น (คิดช้า หลบไม่ค่อยทัน) */
const Bot6 = {
  make(skill = 1) { let wait = 0, dir = [0, 0], a = 0, ev = null, aim = 0; let goal = null; const slow = skill ? .1 : .42;
    return dt => { const { storm: S, keys, press, ui } = demo; if (!S) return; const P = S.P; keys.clear();
      if (ui.screen === 'spick') { const w = k => k[0] === '+' ? .5 : Content6.powers[k].pal ? 3 : k === 'orbit' || k === 'tail' ? 2.5 : 1, c = S.card;
        let b = 0;
        c.forEach((k, i) => { if (w(k) > w(c[b])) b = i; }); S.choose(skill ? b : 0); return; } if (ui.screen) return;
      if ((wait -= dt) <= 0) { wait = slow; let x = 0, z = 0, close = 0, n = 0;
        for (const e of S.E) { if (e.pure) continue; const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || .1, r = e.r; if (d < 2.4) close++;
          if (d < 6) n++;
          if (skill ? d < 4.5 : d < 1.6) { const k = (e.boss ? 5 : 1.7) / Math.max(.25, d - r) ** 2; x += dx / d * k; z += dz / d * k; } }
        for (const q of S.shots) { const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz) || .1;
          if (skill && d < 3) { x += q.vz / 4 * (dx * q.vz - dz * q.vx > 0 ? 1 : -1) / d; z += -q.vx / 4 * (dx * q.vz - dz * q.vx > 0 ? 1 : -1) / d; } }
        for (const q of S.zones) { const dx = P.x - q.x, dz = P.z - q.z, d = Math.hypot(dx, dz) || .1; if (d < q.r + .6) { x += dx / d * 6; z += dz / d * 6; } }
        let g = null, m = 1e9;
        for (const q of [...S.drops.map(h => ({ ...h, w: .3 })), ...S.gems]) { const d = Math.hypot(P.x - q.x, P.z - q.z) * (q.w || 1);
          if (d < m) { m = d; g = q; } }
        if (g) { const d = Math.hypot(g.x - P.x, g.z - P.z) || 1, k = skill ? .9 : 1.4; x += (g.x - P.x) / d * k;
          z += (g.z - P.z) / d * k; } else if (!close) { a += .3; x += Math.cos(a) * .5; z += Math.sin(a) * .5; }
        // เหตุการณ์ความรู้: คนเก่งทำถูกเสมอ เด็กเข้าไปทำ 8 ใน 10 ครั้ง และถูกราว 7 ใน 10
        const w = S.wise, id = w.foe || w.ev, r = Math.random(); if (id !== ev) { ev = id; aim = skill || r < .56 ? 1 : r < .8 ? -1 : 0; }
        goal = !aim ? null : aim > 0 || !w.its.some(o => o.good === false && o.need) ? w.goal() : w.its.find(o => o.good === false && o.need);
        if (goal) { const d = Math.hypot(goal.x - P.x, goal.z - P.z) || 1, k = d < .5 ? .3 : skill ? 2.6 : 3.4; x += (goal.x - P.x) / d * k;
          z += (goal.z - P.z) / d * k; }
        dir = [x, z]; if ((skill ? close > 4 : close > 5 && Math.random() < .3) && P.dcd <= 0) press.add('d');
        if (P.big >= 1 && (n > 9 || P.hp < 3) && (skill || Math.random() < .3)) press.add('j'); }
      const [x, z] = dir, q = Math.hypot(x, z) || 1; if (x / q > .38) keys.add('r'); if (x / q < -.38) keys.add('l'); if (z / q > .38) keys.add('n');
      if (z / q < -.38) keys.add('u');
      // ป้ายไม่เหมาะสมและข่าวปลอมต้องฟาด; อยู่ในวงของข่าวจริงหรือกล่องจริงไม่ฟาด
      const g = goal && !goal.gone && Math.hypot(goal.x - P.x, goal.z - P.z) < 2.4 && goal,
        smash = g && g.hp > 0 && (g.look === 'sign' || g.news && !S.wise.ev.ok);
      if (smash || !(g && g.hp > 0) && S.E.some(e => !e.pure && Math.hypot(e.x - P.x, e.z - P.z) < 2.6)) keys.add('a'); }; }
};
