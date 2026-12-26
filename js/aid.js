/* ตัวช่วยเมื่อไม่ผ่าน ใช้ร่วมกันทุกด่าน (บอสใหม่ต้องใช้ไฟล์นี้) ขึ้นเอง ไม่มีปุ่ม ไม่เสียดาวหรือเหรียญเพิ่ม
   ล้มตอนสู้บอส (falls): 1 ภูตแสงบอกวิธีหลบท่าที่โดนบ่อย, 2 ได้เกราะ (ใน L.respawn ของด่าน) และบอสช้าลง,
     3 บอสโจมตีน้อยลง 1 ท่าต่อชุดและมีหัวใจทุกรอบ, 4 ขึ้นไป ภูตแสงกันการโจมตีให้เป็นระยะ
   ตอบคำถามผิด (wrongN ของแต่ละด่าน): 2 ขีดเส้นใต้คำสำคัญ, 3 ตัดคำตอบที่ผิดออก 1 ข้อ, 4 ขึ้นไป ภูตแสงชี้คำตอบ
   tips = { ชนิดท่า: [ชื่อท่า, วิธีหลบ] } อยู่ในไฟล์ content ของด่าน */
function makeGhost(scene) { // เงา = ลิ่นลิ่นแบบโปร่งใส ใช้วัสดุสำเนา ไม่ให้ตัวจริงโปร่งตาม
  const g = makeLinRig(), M = new Map();
  g.root.traverse(o => { if (!o.isMesh) return; let m = M.get(o.material);
    if (!m) { M.set(o.material, m = o.material.clone()); m.onBeforeCompile = o.material.onBeforeCompile; Object.assign(m, { transparent: true, opacity: .5 }); }
    o.material = m; o.castShadow = o.receiveShadow = false; });
  scene.add(g.root); g.root.visible = false; return g;
}
/* จางตัวละครแบบนุ่ม ๆ ตอนโดนโจมตี (ตัวไม่หายไป): เรียก f(ความทึบ 0..1); 1 = ใช้วัสดุจริงตามเดิม
   วัสดุที่โปร่งอยู่แล้ว (ปาก แสง) ใช้ตัวเดิมแล้วลดความทึบ เพราะภาพข้างในเปลี่ยนตามสีหน้า */
function makeFade(root) {
  const M = new Map(), list = []; let was = 1;
  root.traverse(o => { if (!o.isMesh || !o.material.isMaterial) return; const a = o.material; let e = M.get(a);
    if (!e) { const b = a.transparent ? a : a.clone(); b.onBeforeCompile = a.onBeforeCompile; b.transparent = true; M.set(a, e = [a, b, a.opacity]); }
    list.push([o, e]); });
  return k => { if (k === was) return; was = k; M.forEach(e => { e[1].opacity = e[2] * k; });
    list.forEach(([o, e]) => { o.material = k < 1 ? e[1] : e[0]; }); };
}
// จางลง 2 ครั้งใน .9 วินาที (t = วินาทีหลังโดน)
makeFade.wave = t => t < .3 || t > 1.2 ? 1 : 1 - .55 * Math.sin((t - .3) / .9 * Math.PI * 2) ** 2;
function makeAid({ scene, P, fx, ui, project }, tips) {
  const { T, G, tor, mat } = Clay, S = Math.sin, TX = Content.aid, A = { falls: 0, hits: {}, cd: 0, cue: null, tips };
  const worst = () => Object.keys(A.hits).sort((a, b) => A.hits[b] - A.hits[a])[0];
  A.fall = () => { A.falls++; };
  A.win = () => { A.falls = 0; A.hits = {}; bub.visible = false; };
  A.back = () => { const k = worst(); if (!A.falls) return; A.cd = 0;
    ui.toast(A.falls === 1 ? k && tips[k] ? TX.fall[0].replace('{ท่า}', tips[k][0]) : TX.fallAny : TX.fall[Math.min(4, A.falls) - 1], 5); };
  A.slow = () => A.falls > 1 ? 1.25 : 1;
  A.pace = p => A.falls > 1 ? { ...p, warn: p.warn * 1.25, gap: p.gap * 1.3, v: p.v * .8, fall: (p.fall || 1) * 1.2 } : p;
  A.plan = l => A.falls > 2 ? l.slice(0, Math.max(1, l.length - 1)) : [...l];
  // ท่าที่กำลังมา (หรือท่าที่โดนบ่อยที่สุด) > วิธีหลบ
  A.tip = b => { if (!A.falls) return '';
    const k = [].concat(b.next || [])[0] || (b.jump && !b.jump.st ? 'slam' : (b.shots[b.shots.length - 1] || {}).kind) || worst();
    return tips[k] ? tips[k][1] : ''; };
  // ห่อ hurt ของเกม: นับว่าโดนท่าไหน และให้โล่ของภูตแสงรับแทนเมื่อพร้อม
  A.wrap = hurt => (x, kind) => { if (P.inv > 0) return;
    if (A.falls > 3 && A.cd <= 0) { A.cd = Math.max(2, 8 - (A.falls - 4) * 2); P.inv = 1.2; P.fade = 0; pop = .3; fx.shield(P.x, P.y + .95);
      Sound.play('block');
      ui.toast(TX.block, 1.6); return; }
    hurt(x); if (P.inv > 1.4 && kind) A.hits[kind] = (A.hits[kind] || 0) + 1; };
  let pop = 0, skin; const bub = G(scene); { const m = Clay.put(bub, new T.SphereGeometry(1.2, 28, 18),
    skin = new T.MeshStandardMaterial({ color: '#fff2a8', transparent: true, opacity: .26, roughness: .05, depthWrite: false }), 0, .95, 0);
  m.castShadow = m.receiveShadow = false; tor(bub, 1.2, .045, mat('#ffd23f', { glow: .7 }), 0, .95, .1).castShadow = false; bub.visible = false; }
  /* กระโดดครั้งเดียวไม่ถึงแท่นข้างหน้าครบ 2 ครั้ง: บอกให้กดอีกครั้งกลางอากาศ */
  const J = { air: false, y: 0, one: true, miss: 0 };
  const jumpStep = () => { A.cue = null;
    if (!P.ground) { if (!J.air) Object.assign(J, { air: true, y: P.safeY || 0, one: true }); if (P.jumps > 1 || P.bounced) J.one = false;
      if (J.miss > 1 && P.jumps === 1 && P.vy < 4 && P.vy > -6 && !P.swim) A.cue = [P.x, P.y + 2.3, TX.jump]; return; }
    if (!J.air) return; J.air = false; if (P.y > J.y + 1.9) { J.miss = 0; return; }
    if (!J.one) { J.miss = 0; return; }
    if (World.pads.some(q => !q.off && !q[4] && q[1] - P.y > 1.95 && q[1] - P.y < 3.2 && Math.abs(q[0] - P.x) < q[2] + 1.2)) J.miss++; };
  // เรียกทุกเฟรม; active = กำลังสู้บอส
  A.step = (dt, t, active) => { A.cd = Math.max(0, A.cd - dt); jumpStep(); pop = Math.max(0, pop - dt);
    bub.visible = active && A.falls > 3 && (A.cd <= 0 || pop > 0);
    if (bub.visible) { bub.position.set(P.x, P.y, .1); bub.scale.setScalar(pop > 0 ? 1.5 - pop / .3 * .5 : 1 + S(t * 4) * .03);
      skin.opacity = pop > 0 ? pop / .3 * .5 : .26; } }; // กันได้ = ฟองพองแล้วแตก
  // ป้ายลอยบอกให้กดกระโดดอีกครั้ง (ใช้แทน ui.prompt(null) ของแต่ละด่าน)
  A.prompt = busy => { const c = !busy && A.cue, v = c && project(c[0], c[1], 0); ui.prompt(c ? { x: v[0], y: v[1], text: c[2], cue: 1 } : null); };
  // ── คำถาม: หมายเหตุหลังตอบผิด และภาพทับของใบที่ตัดออก ──
  A.notes = n => n > 1 ? [TX.quiz[Math.min(4, n) - 2]] : [];
  A.cut = b => { if (!b) return; b.cut = true; b.btn.g.visible = false; b.m.draw(); };
  A.point = why => TX.point.replace('{เหตุผล}', why);
  A.cutDraw = (c, w, h) => { c.fillStyle = '#ebe6f3'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 46); c.fill(); c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `500 ${Math.min(76, h * .42)}px Mitr, sans-serif`; c.fillStyle = '#7c7192'; c.fillText(TX.cut, w / 2, h / 2 + 4); };
  /* ── ท่าที่ตกจากฟ้า: ต้องเห็นตั้งแต่ตอนเสก (ผู้ใช้ติว่าเห็นแค่ตอนพุ่งลงมา) ──
     sky = ความสูงที่ยังอยู่บนจอและใต้แถบพลังบอส, tall = ส่วนสูงของของที่ตกเหนือจุดยึด, aura = วงแสงรอบของที่เสก */
  A.sky = (x, y0, tall) => {
    const a = project(x, y0, 0)[1], u = a - project(x, y0 + 1, 0)[1], b = document.getElementById('boss').getBoundingClientRect().bottom;
    return Math.max(3.2, Math.min(8.5, (a - (b || 70) - 10) / u - tall)); };
  A.aura = (p, y, r, col) => { const g = G(p, 0, y, 0); Clay.glow(g, r * 3.4, col, 0, 0, -.35, .85);
    g.hoop = tor(g, r, .05, mat('#ffffff', { glow: .7 }), 0, 0, 0);
    g.hoop.castShadow = false; return g; };
  // k = 0..1 ช่วงเสก: วงแสงหด ของโตขึ้น แล้วสั่นเมื่อใกล้ตก (left = วินาทีก่อนตก)
  A.grow = (h, au, t, left) => { const k = Math.min(1, t / .45); h.scale.setScalar(.05 + .95 * k * (1 + .3 * S(k * Math.PI)));
    h.rotation.z = left < .3 ? S(t * 60) * .1 : 0; au.hoop.scale.setScalar(1.7 - .7 * k); };
  return A;
}
