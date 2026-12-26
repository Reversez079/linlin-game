/* ฉากด่าน 3 ทะเลสาบฟองสบู่: ผังรูปตัว U ข้ามผิวน้ำ > ดำลงใต้น้ำ > ลอดก้นทะเลสาบ > พุ่งขึ้นไปลานวาฬ (x เพิ่มไปทางขวาตลอด) */
const World3 = (() => {
  const { T, G, B, cap, tor, lathe, puff, tube, star, canvas, glow, mat, put, rrect, face } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI;
  /* จุดหลักของผัง ใช้ร่วมกับ level3.js: ย้ายที่นี่แล้วกลไกย้ายตาม
     post = หอจดหมาย | shore = ขอบเกาะที่เริ่มดำน้ำ | roof = เริ่มเพดานถ้ำ | pop = ฟองดำน้ำแตก | sort = จุดคัดจดหมาย
     rise = ลำฟองขึ้นผิวน้ำ | arena = ขอบซ้ายลานวาฬ | brim = ขอบขวาลาน | boss = วาฬ */
  const AT = { post: 64, shore: 72, roof: 77.6, pop: 98, sort: 121.2, rise: 138, arena: 140.6, brim: 161.8, boss: 164.6 }, DEEP = -13, CEIL = -5.8;
  // พื้น [ซ้าย, ขวา, สูง, ท้อง]; ไม่มีพื้นซ้อนกันใน x เดียวกัน
  const slabs = [[-14, 20.5, 0, -5], [26.5, 36.5, 0, -5], [48.5, AT.shore, 0, -18], [AT.shore - 2, AT.arena, DEEP, -18.5], [AT.arena, AT.brim, 0, -18]],
    grounds = slabs.filter((g, i) => i !== 3).concat([[AT.shore, AT.arena, DEEP, -18.5]]), stumps = [];
  const gaps = [[20.5, 26.5, 0], [36.5, 48.5, 0], [AT.brim, 190, 0]];
  const deepAt = x => x > AT.shore && x < AT.arena, base = (y, x) => deepAt(x) ? DEEP : 0;
  const topOf = x => { let t = -99; for (const g of grounds) if (x > g[0] - .15 && x < g[1] + .15) t = Math.max(t, g[2]); return t; };
  /* แท่น: [x, สูง, กว้างครึ่งหนึ่ง, สี, แรงเด้ง, ชนิด]; pop = ฟองเด้งแล้วแตก (กลับมาใน POP วินาที), lily = ใบบัว, raft = ฟองลอยหนีน้ำท่วมของบอส,
     mail = แผ่นจดหมายของหอ ชั้นละ 2 แผ่น (ภาพและการเปิดปิดอยู่ใน level3.js) */
  const POP = .95, RAFT = [6, 7, 8], RX = [149.6, 153.6, 157.6], RAFTY = 1.4, FLOOR = 3, TX = [-2.1, 2.1].map(d => AT.post + d), TOWER = 9;
  const pads = [[23.5, .2, 1.4, '#a5e8ff', 13.6, 'pop'], [39, .2, 1.4, '#ffc2e6', 13.6, 'pop'], [42.5, .2, 1.4, '#c9c0ff', 13.6, 'pop'],
    [46, .2, 1.4, '#a5e8ff', 13.6, 'pop'], [42.5, 4.7, 1.5, '#5fcf8a', 0, 'lily'], [107.4, DEEP + 2.9, 1.4, '#ff9ab8', 0, 'coral'],
    ...RX.map((x, i) => [x, RAFTY, 1.35, ['#a5e8ff', '#ffc2e6', '#c9c0ff'][i], 0, 'raft']),
    ...[1, 2, 3].flatMap(f => TX.map(x => [x, f * FLOOR, 1.55, '', 0, 'mail']))];
  pads.forEach((q, i) => { if (RAFT.includes(i) || i >= TOWER) q.off = true; });
  const ease = { hook: false };
  const gateX = { pong: 9.2, mail: 69, sort: 128.6 }, cps = [[0, 0], [28, 0], [70.6, 0], [99.8, DEEP], [142.8, 0]], npcX = { pong: 6.6 };
  /* ศัตรู 11 ตัว (ก่อนถึงวาฬไม่มีศัตรู ให้ได้พัก): [ชนิด, x, ขอบซ้าย, ขอบขวา, พื้น]; แต่ละชนิดเจอตัวเดียวก่อน แล้วค่อยมาเป็นคู่ */
  const mons = [['crab', 14.6, 13.2, 16, 0], ['angler', 32.2, 31, 33.4, 0], ['gift', 51.6, 51.6, 51.6, 0], ['crab', 55.4, 54.4, 56.4, 0],
    ['angler', 57.8, 57, 58.6, 0], ['crab', 101.8, 101, 102.8, DEEP], ['angler', 104, 103.2, 104.6, DEEP], ['gift', 109.8, 109.8, 109.8, DEEP],
      ['crab', 113.4, 112.8, 114.2, DEEP],
    ['angler', 131, 130.2, 131.6, DEEP], ['crab', 133.8, 133, 134.8, DEEP]];
  const extras = [['crab', AT.sort - 6.4, AT.sort - 8, AT.sort - 5.2, DEEP], ['crab', AT.sort + 6.4, AT.sort + 4.8, AT.sort + 7, DEEP]];
  const heals = [[59, .95]], posts = [], boxes = [[18.6, 0, 1], [111.6, DEEP, 1], [144.2, 0, 1]]; // กล่องของขวัญจริง: [x, พื้น, มีหัวใจไหม]
  // ดำน้ำ: เบ็ด [x, จังหวะเริ่ม] หย่อนจากเพดาน, เม่นทะเล [x, สูง] ที่พื้น; ช่วงแรก (ก่อน roof) ยังไม่มีอะไรให้หลบ
  const HOOKS = [[85, 0], [92.4, 1.7], [95.2, .2]], URCHINS = [[80.6, 1.9], [88.8, 1.9]];
  // ดาว: ลำดับต้องคงเดิม เพราะบันทึกของผู้เล่นอ้างตามลำดับ; ห้ามวางซ้อนแท่น (ชุดทดสอบ starsClear)
  const stars = [], arc = (x0, y0, x1, y1, h, n) => {
    for (let i = 0; i < n; i++) { const k = i / (n - 1); stars.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + S(k * PI) * h]); } };
  arc(11, .9, 12.4, .9, .2, 2); arc(17.4, 2.2, 19.8, 2.2, .5, 3); arc(22, 2.2, 25, 2.2, 1.4, 3); arc(29.4, .9, 30.4, .9, 0, 2);
  arc(37.6, 1.7, 40.4, 1.9, 1.3, 3); arc(41.8, 5.8, 43.2, 5.8, .2, 3); arc(44.6, 1.9, 47.6, 1.7, 1.2, 3); arc(53, .9, 54, .9, 0, 2);
  arc(69.9, 1.9, 71.6, 1.4, .3, 2); stars.push([74.4, -3], [74.4, -5.4], [75, -8], [77.4, -10.6]); arc(79.6, -9.4, 81.6, -9.4, .3, 2);
  stars.push([85, -12]); arc(88, -9.4, 89.6, -9.4, .3, 2); arc(92.4, -12, 95.2, -12, 0, 2); arc(100.9, DEEP + .9, 101.6, DEEP + .9, 0, 2);
  arc(106.7, DEEP + 4, 108.1, DEEP + 4, .2, 3); arc(110.8, DEEP + 2.2, 112.4, DEEP + 2.2, .4, 3); arc(135.4, DEEP + .9, 136.4, DEEP + .9, 0, 2);
  stars.push([138, -10], [138, -7], [138, -4], [138, -1], [138, 1.6], [141.6, 1.6]);
  const zoneAt = (x, y) => x < 21 ? 0 : x < 48.5 ? 1 : x < AT.shore ? 2 : x < AT.pop ? 3 : x < AT.rise - 1.6 || x < AT.arena && y < -.2 ? 4 : 5,
    path = x => x, span = [0, 21, 48.5, AT.shore, AT.pop, AT.arena, 162],
    way = (x, y) => { const z = zoneAt(x, y); return Math.max(0, Math.min(1, (x - span[z]) / (span[z + 1] - span[z]))); };
  const camY = (x, y) => { if (!deepAt(x) || y > 0) return y < 4 ? Math.max(0, y * .55) : y - 1.8;
    const r = y - DEEP; return r < 3 ? DEEP : r < 6.5 ? DEEP + (r - 3) * .8 : DEEP + 2.8 + (r - 6.5) * 10.2 / 6.5; };
  /* เขตดำน้ำในฟอง: เข้าออกได้ทั้งสองทาง (โหมดเก็บดาวเดินย้อนได้) fit = กันไม่ให้ทะลุผนังและเพดานถ้ำ */
  const swimAt = (x, y, vy = 0) => x > AT.shore + .5 && x < AT.pop && y < 1 && vy < 6, roofAt = x => x > AT.roof - .7 ? CEIL - 1.65 : -.35;
  const fit = (P, ox, dir) => { if (ox <= AT.roof - .7 && P.x > AT.roof - .7 && P.y > CEIL - 1.55) { P.x = AT.roof - .7; P.vx = Math.min(0, P.vx); }
    // ว่ายชิดเกาะแล้วดันไปทางฝั่ง = กระโดดขึ้นจากน้ำ
    if (P.y >= -.4 && dir < 0 && P.x < AT.shore + 1.3) { P.vy = 12; P.x = Math.max(AT.shore + .6, P.x); return; }
    const top = roofAt(P.x); if (P.y > top) { P.y = Math.max(top, Math.min(P.y, top)); P.vy = Math.min(0, P.vy); } };

  const sph = new T.SphereGeometry(1, 16, 12),
    inst = (p, ge, m, list, sh = true) => { const o = new T.InstancedMesh(ge, typeof m === 'string' ? mat(m) : m, list.length), d = new T.Object3D();
      list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.scale.set(q[3], q[4] || q[3], q[5] || q[3]);
        d.rotation.set(q[6] || 0, q[7] || 0, q[8] || 0); d.updateMatrix(); o.setMatrixAt(i, d.matrix); });
      o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const HUES = ['#ff8fbd', '#7fd8ff', '#ffd23f', '#b99cff', '#7fe0b8', '#ff9a6a'], flat = o => { o.castShadow = o.receiveShadow = false; return o; };
  /* ฟองสบู่: ลูกใส ขอบสว่างไล่สี มีเงาสะท้อน 2 จุด ใช้ทั้งแท่นเหยียบ ฟองดำน้ำ และใบจดหมาย */
  const filmT = {}, film = col => filmT[col] || (
    filmT[col] = canvas(256, 256,
      c => { const q = c.createRadialGradient(128, 128, 40, 128, 128, 127); q.addColorStop(0, 'rgba(255,255,255,.05)'); q.addColorStop(.62, col + '30');
        q.addColorStop(.84, col + 'b0'); q.addColorStop(.93, '#ffffffe8'); q.addColorStop(.985, col + '90'); q.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = q; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(82, 66, 26, 13, -.7, 0, 7); c.fill();
        c.beginPath(); c.arc(58, 98, 7, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(178, 194, 22, 8, -.75, 0, 7);
        c.fill(); }));
  const bubble = (p, r, col, x, y, z, op = 1) => { const o = put(p, new T.PlaneGeometry(2, 2),
    new T.MeshBasicMaterial({ map: film(col), transparent: true, opacity: op, depthWrite: false, fog: false }), x, y, z); o.scale.setScalar(r);
      return flat(o); };
  // เนื้อพื้นแต่ละแบบ: ไม้ท่าเรือ เกาะทราย เกาะไปรษณีย์ ก้นทะเลสาบ ลานวาฬ [เนื้อ, จุด, ขอบ, ทางเดิน]
  const LOOK = [['#e8c78e', ['#dcb577', '#f3d9a8'], '#c98a50', '#d9a066'], ['#f3d9a0', ['#e6c684', '#fbe8bd'], '#8fdc7a', '#b9ec9c'],
    ['#f3d9a0', ['#e6c684', '#fbe8bd'], '#8fdc7a', '#ffe9c9'], ['#c9b6e8', ['#b8a2dd', '#dccbf5'], '#ffe6b8', '#fff2d4'],
    ['#f2b6c6', ['#e8a2b6', '#fbd0da'], '#fff0f4', '#ffdfe8']];
  function slab(p, [x0, x1, top, low], k) { const w = x1 - x0, h = top - low, L = LOOK[k], mx = (x0 + x1) / 2;
    const t = canvas(256, 256, c => { c.fillStyle = L[0]; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 22; i++) { c.fillStyle = L[1][i % 2]; c.beginPath();
        c.ellipse((i * 97) % 256, (i * 151) % 256, 7 + i % 4 * 4, 5 + i % 3 * 3, i, 0, 7); c.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.24, .24);
    const box = (hh, d, b, m, y, z) => put(p,
      new T.ExtrudeGeometry(new T.Shape(rrect(w - b * 2, hh - b * 2, Math.min(.35, hh / 2 - b - .001)).map(q => new T.Vector2(...q))),
      { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4 }), m, mx, y, z);
    box(h, 6.4, .12, new T.MeshStandardMaterial({ map: t, roughness: .9 }), low + h / 2 - .02, -5.2); box(.55, 6.6, .14, L[2], top - .275, -5.3);
    const lane = put(p, new T.PlaneGeometry(w - .5, 1.6), new T.MeshStandardMaterial({ color: L[3], roughness: .9 }), mx, top + .006, .1, -PI / 2);
    lane.castShadow = false;
    if (k === 0) { const li = []; for (let x = x0 + .7; x < x1; x += .8) li.push([x, top + .004, -2.05, .025, .02, 3.1]);
      flat(inst(p, new T.BoxGeometry(1, 1, 2), '#a86b38', li, false)); return; }
    // ขอบหน้า: หญ้าย้อย หรือทรายกับเปลือกหอย
    const n = Math.round(w / .5), fr = [];
    for (let i = 0; i <= n; i++) fr.push([x0 + .2 + i * (w - .4) / n, top - .5 - (i * 7 % 5) * .05, 1.34, .3, .26 + (i * 7 % 5) * .06, .14]);
    inst(p, sph, L[2], fr);
    const by = HUES.map(() => []);
    for (let i = 0; i < w * 1.3; i++) { const x = x0 + .5 + (i * 2.75) % (w - 1), z = i % 4 ? -1.1 - (i * .77) % 3.6 : 1.06;
      by[i % 6].push([x, top + .06, z, .1, .07, .1]); }
    by.forEach((l, i) => l.length && inst(p, sph, HUES[i], l, false));
  }
  // ── ของตกแต่ง ──
  const sway = [];
  const reed = (p, x, y, z, s) => { const g = G(p, x, y, z); for (let i = 0; i < 4; i++) { const h = 1.3 + i % 3 * .4, a = (i - 1.5) * .3;
    tube(g, [[a, 0, 0], [a * 1.2, h * .6, 0], [a * 1.7, h, 0]], .05, '#4fb86a', .4); cap(g, .11, .34, '#a86b38', a * 1.72, h + .15, 0); }
    Clay.bake(g).scale.setScalar(s); sway.push([g, x, .05]); };
  const weed = (p, x, y, z, s, col) => { const g = G(p, x, y, z);
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .34, h = 1.6 + (i * 5 % 3) * .7;
      tube(g, [[a, 0, 0], [a + .22, h * .35, 0], [a - .2, h * .7, 0], [a + .1, h, 0]], .12, col, .25); }
    Clay.bake(g).scale.setScalar(s); sway.push([g, x, .1]); };
  const coral = (p, x, y, z, s, col, kind) => { const g = G(p, x, y, z);
    if (kind === 1) { for (let i = 0; i < 5; i++) { const a = (i - 2) * .36; cap(g, .13, 1 - Math.abs(a) * .5, col, a, .6 - Math.abs(a) * .2, 0, 0, 0, -a * .7);
      B(g, .19, col, a * 1.35, 1.24 - Math.abs(a) * .5, 0); } } else if (kind === 2) {
        lathe(g, [[0, 0], [.2, 0], [.26, .5], [.95, .9], [1.02, 1.02], [.3, .85], [0, .8]], col); } else {
      for (const [q, r] of [[0, .62], [-.55, .4], [.58, .42]]) { B(g, r, col, q, r * .7, 0, 1, .9, .9);
        for (let i = 0; i < 6; i++) B(g, .07, '#ffffff', q + S(i * 2.1) * r * .7, r * (.8 + C(i * 1.7) * .4), r * .82); } }
    Clay.bake(g).scale.setScalar(s); };
  const lilypad = (p, x, z, r, fl) => { const g = G(p, x, -1.1, z), pts = [];
    for (let i = 0; i <= 30; i++) { const a = .3 + i / 30 * (PI * 2 - .6); pts.push([C(a), S(a)]); } pts.push([.12, 0]);
    puff(g, pts, .05, .04, '#5fcf8a', 0, 0, 0, -PI / 2, 0, 0, false);
    if (fl) { for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; B(g, .2, '#ffc2e6', C(a) * .24, .2, S(a) * .24, .7, 1.1, .7); }
      B(g, .14, '#ffe27a', 0, .26, 0); } Clay.bake(g).scale.setScalar(r); sway.push([g, x, .02]); };
  function hut(p, x, y, z, s, col, roof, sign) { const g = G(p, x, y, z); puff(g, rrect(2.9, 2.1, .14), 2, .06, col, 0, 1.08, 0, 0, 0, 0, false);
    for (const d of [-1, 1]) { const r = G(g, d * .84, 2.62, 0); r.rotation.z = d * -.6;
      puff(r, rrect(2.1, .26, .12), 2.4, .05, roof, 0, 0, 0, 0, 0, 0, false); }
    puff(g, [[-1.3, 2.05], [0, 3.02], [1.3, 2.05]], 1.9, .04, col, 0, 0, 0, 0, 0, 0, false);
    puff(g, [[-.38, 0], [-.38, .8], [0, 1.22], [.38, .8], [.38, 0]], .06, .05, '#8a5a34', 0, .04, 1.08, 0, 0, 0, false); B(g, .06, '#ffd23f', .22, .6, 1.2);
    for (const d of [-1, 1]) { B(g, .27, '#fff3c0', d * .95, 1.2, 1.02, 1, 1, .35); tor(g, .29, .06, '#ffffff', d * .95, 1.2, 1.06); }
    if (sign) { puff(g, rrect(1.05, .7, .08), .1, .04, '#fff6e6', 0, 2.35, 1.1, 0, 0, 0, false);
      puff(g, [[-.48, .3], [.48, .3], [0, -.08]], .04, .03, '#ffd2b0', 0, 2.38, 1.2, 0, 0, 0, false);
      B(g, .12, '#ff4f7c', 0, 2.33, 1.28, 1, 1, .5); } Clay.bake(g).scale.setScalar(s); }
  /* เป็ดน้อย { root, face, tick(t, dt, ดีใจ) }: kind pong = หมวกกะลาสี | mom = โบว์ */
  function duck(col, kind) { const root = new T.Group(), body = G(root), g = G(body), O = '#ff9d3c';
    B(g, .56, col, 0, .5, -.08, 1, .82, 1.15); B(g, .3, col, 0, .62, -.72, .9, .6, .9); B(g, .46, col, 0, 1.16, .12);
    if (kind === 'pong') { lathe(g, [[0, 0], [.36, 0], [.4, .16], [.3, .24], [0, .25]], '#ffffff', 0, 1.5, .02, -.12);
      tor(g, .37, .05, '#3b86e8', 0, 1.54, .02, PI / 2 - .12); B(g, .08, '#3b86e8', 0, 1.78, 0); }
    else { for (const d of [-1, 1]) B(g, .17, '#ff5f8f', d * .18, 1.6, .06, 1.15, .75, .5); B(g, .09, '#e8337a', 0, 1.6, .13); }
    const neck = tor(g, .34, .08, kind === 'pong' ? '#3b86e8' : '#ff8fbd', 0, .84, .08, PI / 2); neck.scale.z = 1.3; Clay.bakeVC(g);
    const f = face(body, .47, 0, 1.16, .12, 1, 1, 1, { s: 38, gap: 1.6, dy: -10, mouth: 0 });
    const bill = G(body, 0, 1.06, .56); B(bill, .2, O, 0, .03, .04, 1.15, .42, 1); const jaw = B(bill, .16, '#f08a2c', 0, -.05, .02, 1.05, .35, .95);
    const wing = [-1, 1].map(d => { const q = G(body, d * .5, .62, -.05); B(q, .3, col, d * .06, -.1, 0, .4, .8, 1.1); return q; }),
      feet = [-1, 1].map(d => B(root, .15, O, d * .2, .06, .1, 1.1, .4, 1.5));
    return { root, body, face: f,
      tick(t, dt, hop = 0) { body.position.y = Math.abs(S(t * 6)) * .16 * hop; body.rotation.z = S(t * 2) * .03;
        jaw.position.y = -.05 - Math.max(0, S(t * 9)) * .05 * hop;
      wing.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (.1 + S(t * (hop ? 16 : 3)) * (hop ? .5 : .06)));
      feet.forEach((q, i) => q.position.y = .06 + Math.max(0, S(t * 8 + i * PI)) * .05 * hop); } }; }

  function build(scene) {
    const p = new T.Group(); scene.add(p); slabs.forEach((g, i) => slab(p, g, i)); const { boards, board, txt, panel, button } = Signs();
    // ── ผิวน้ำ: ด้านหลังยาวถึงขอบฟ้า ด้านหน้าเป็นหน้าตัดระหว่างเกาะ; ช่วงดำน้ำเปิดให้เห็นข้างใต้ ──
    const waveT = canvas(256, 256,
      c => { c.fillStyle = '#4cc3ee'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 11; i++) { const x = (i * 97) % 230, y = 12 + i * 22; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 8, x + 28, y);
        c.quadraticCurveTo(x + 42, y + 8, x + 54, y); c.stroke(); } });
    waveT.wrapS = waveT.wrapT = T.RepeatWrapping; waveT.repeat.set(40, 10); const seaM = new T.MeshStandardMaterial({ map: waveT, roughness: .25 });
    flat(put(p, new T.PlaneGeometry(320, 60), seaM, 80, -1.18, -37, -PI / 2));
    const near2 = seaM.clone(); near2.map = waveT.clone(); near2.map.needsUpdate = true; near2.map.repeat.set(5, 1);
    const frontM = new T.MeshStandardMaterial({ color: '#37aee0', roughness: .3 });
    for (const [a, b] of [[20.5, 26.5], [36.5, 48.5], [AT.brim, 190]]) {
      flat(put(p, new T.PlaneGeometry(b - a + .4, 8.4), near2, (a + b) / 2, -1.17, -3.1, -PI / 2));
      flat(put(p, new T.BoxGeometry(b - a + .3, 17, .1), frontM, (a + b) / 2, -9.7, 1.0)); }
    // ── ใต้ทะเลสาบ: ผืนน้ำไล่สีด้านหลัง ลำแสง ผิวน้ำใสด้านบน และม่านน้ำบาง ๆ ด้านหน้า ──
    const w = AT.arena - AT.shore, mx = (AT.arena + AT.shore) / 2, grad = canvas(8, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#8fe6ff'); g.addColorStop(.3, '#49b4ec'); g.addColorStop(.62, '#3f7fd6'); g.addColorStop(1, '#4a4fae'); c.fillStyle = g;
      c.fillRect(0, 0, 8, 256); });
    flat(put(p, new T.PlaneGeometry(w + 3, 18), new T.MeshBasicMaterial({ map: grad, fog: false }), mx, -10.18, -8.6));
    const glass = flat(put(p, new T.PlaneGeometry(w, 9.8),
      new T.MeshStandardMaterial({ color: '#8fe0ff', transparent: true, opacity: .5, depthWrite: false, roughness: .1 }), mx, -1.17, -3.7, -PI / 2));
    glass.renderOrder = 1;
    const ray = canvas(64, 256,
      c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = g;
      c.beginPath(); c.moveTo(22, 0); c.lineTo(42, 0); c.lineTo(64, 256); c.lineTo(0, 256); c.fill(); }),
      rays = Array.from({ length: 11 },
        (_, i) => {
          const o = flat(put(p, new T.PlaneGeometry(2.6 + i % 3, 13),
            new T.MeshBasicMaterial({ map: ray, transparent: true, opacity: .3, depthWrite: false, fog: false }),
        74 + i * 6.2, -7.7, -7.6 + i % 2 * .5, 0, 0, .16)); return o; });
    // เพดานถ้ำที่ต้องดำลอด และหินงอก
    slabRock(p, AT.roof, AT.pop - .8, CEIL, -1.5);
    function slabRock(q, a, b, lo, hi) { const g = G(q), W2 = b - a;
      puff(g, rrect(W2 - .3, hi - lo - .3, .5), 5.6, .15, '#a48fd6', (a + b) / 2, (lo + hi) / 2, -2.4, 0, 0, 0, false);
      const l = [], l2 = [];
      for (let i = 0; i < W2 / .7; i++) (i % 2 ? l : l2).push([a + .4 + i * .7, lo - .02, .5 - (i % 3) * .5, .42, .26 + (i * 5 % 4) * .1, .5]);
      inst(g, sph, '#b9a5e6', l); inst(g, sph, '#9682cc', l2);
      for (let i = 0; i < W2 / 2.6; i++) weed(g, a + 1 + i * 2.6, hi - .1, -.4 - i % 2, .4, '#5fcf8a'); }
    // ปะการังและสาหร่ายที่ก้นทะเลสาบ
    [[74, -3.6, 1.2, 0], [79, -3.9, 1, 1], [84, -3.6, 1.3, 2], [90.4, -3.8, 1.1, 0], [96.4, -3.6, 1.2, 1], [101.4, -3.8, 1.4, 2], [105, -4, 1.1, 0],
      [113.4, -4, 1.3, 1], [129.8, -4, 1.2, 2],
      [134.8, -3.8, 1.3, 0]].forEach(([x, z, s, k], i) => coral(p, x, DEEP, z, s, ['#ff8fb0', '#ffb36a', '#ff7f9f', '#ffd06a', '#d99cff'][i % 5], k));
    [73, 76.6, 82, 87, 93.6, 98.6, 103.6, 108.2, 115.4, 127, 132.4, 136.2].forEach((x, i) => weed(p, x, DEEP, -4.6 + i % 2 * .5, .9 + i % 3 * .25,
      ['#4fcf9a', '#5fb8e8', '#8f8fe8'][i % 3]));
    [[78.4, 1.05], [91, 1.1], [104.6, 1.08], [119, 1.1], [136.8, 1.05]].forEach(([x, z], i) => { const g = G(p, x, DEEP, z);
      if (i % 2) { const s = star(g, .3, '#ff9a6a', 0, .08, 0, -PI / 2 + .2); s.rotation.z = i; } else {
      lathe(g, [[0, 0], [.3, .02], [.34, .1], [.2, .24], [0, .28]], '#ffd6e6'); } });
    // ปลาเล็กว่ายไกล ๆ
    const fish = Array.from({ length: 9 },
      (_, i) => { const g = G(p, 0, DEEP + 3 + (i * 1.7) % 6, -6.6), c = HUES[i % 6]; B(g, .24, c, 0, 0, 0, 1.4, .9, .5);
        puff(g, [[0, 0], [-.3, .22], [-.24, 0], [-.3, -.22]], .03, .03, c, -.28, 0, 0);
      B(g, .05, '#3a2048', .2, .05, .11); Clay.bakeVC(g); return g; });
    // ── ท้องฟ้า เมฆ และเกาะไกล ──
    const sky = G(p), cloud = (x, y, z, s, c) => { const g = G(sky, x, y, z), m = mat(c, { rough: 1, glow: .16 });
      [[0, 0, 0, 1], [-1, -.15, 0, .72], [1.05, -.12, 0, .75], [.45, .45, -.1, .75], [-.45, .35, .1, .65], [1.75, -.35, 0, .45],
        [-1.65, -.35, 0, .42]].forEach(q => flat(B(g, q[3], m, q[0], q[1], q[2], 1, .85, .8)));
      g.scale.setScalar(s); return Clay.bake(g); };
    const clouds = [[-10, 8.5, -26, 1.3, '#ffffff'], [6, 11, -30, 1.5, '#ffe3f2'], [22, 8, -26, 1.1, '#ffffff'], [38, 10.5, -30, 1.5, '#ffffff'],
      [54, 8.6, -26, 1.2, '#ffe3f2'], [70, 11, -30, 1.5, '#ffffff'],
      [96, 9, -28, 1.3, '#ffffff'], [112, 11, -30, 1.4, '#ffe3f2'], [130, 9, -27, 1.2, '#ffffff']].map(q => cloud(...q));
    const isle = [[], [], []]; for (let i = 0; i < 14; i++) isle[i % 3].push([-30 + i * 17, -1.6, -34 - i % 3 * 4, 8 + i % 3 * 2, 3.4 + i % 4, 5]);
    isle.forEach((l, i) => flat(inst(p, new T.SphereGeometry(1, 32, 18), mat(['#9fe0b8', '#b9d2ff', '#d9c9ff'][i], { rough: 1 }), l, false)));
    // ── บ้านริมน้ำ เสาท่าเรือ กก ใบบัว โคมฟอง ──
    [[-3.4, 0, -4.2, 1, '#ffe3c2', '#ff8fa8'], [16.4, 0, -4.4, .95, '#e3f2ff', '#7fb8ff'], [30.8, 0, -4.4, .9, '#fff0cf', '#7fd0a8']].forEach(q => hut(p,
      ...q));
    hut(p, 57.1, 0, -4.2, 1.3, '#ffe3ef', '#e8557f', 1);
    [-6, 2.6, 11.6, 20].forEach(x => { const g = G(p, x, 0, 1.0); cap(g, .15, .9, '#b87a48', 0, .2, 0); B(g, .2, '#fff3dd', 0, .82, 0, 1, .7, 1);
      tor(g, .17, .05, '#ffffff', 0, .45, 0, PI / 2); Clay.bake(g); });
    [[-8, .9], [21.2, .7], [26, .7], [36.9, .8], [48, .8]].forEach(([x, s]) => reed(p, x, x < 21 ? 0 : -1.2, -3.6, s));
    [[22.4, -4.4, .8, 1], [25, -5.6, 1, 0], [38, -4.6, .9, 0], [41, -5.8, 1.1, 1], [44.4, -4.8, .8, 0], [47, -5.6, 1, 1],
      [172, -5, 1.2, 1]].forEach(q => lilypad(p, ...q));
    [[3.6, 0], [24.4, -1], [35.4, 0], [49.6, 0], [70.4, 0], [142, 0], [148, 0], [154, 0], [160, 0]].forEach(([x, y], i) => { const g = G(p, x, y, -4.7);
      cap(g, .09, 2.6, '#ffffff', 0, 1.4, 0); lathe(g, [[0, 0], [.4, 0], [.3, .16], [0, .2]], '#7fb8ff'); Clay.bake(g);
      bubble(g, .62, HUES[i % 2 ? 0 : 3], 0, 3.2, .1); glow(g, 2, '#fff3c0', 0, 3.2, 0, .5); });
    // ริมลานวาฬ: หินโค้งและเปลือกหอย
    [[143.6, 1.1, 2], [150.6, 1.2, 0], [156.8, 1.1, 1], [160.4, 1.2, 2]].forEach(([x, s, k], i) => coral(p, x, 0, -4.2, s,
      ['#ff9ab8', '#ffc27a', '#c9a5ff', '#ff8fb0'][i], k));
    // ── ป้ายชื่อช่วง ──
    const sign = (x, y, w2, s, bg, h = 3) => { const g = G(p, x, y, -2.6);
      for (const d of [-1, 1]) { cap(g, .11, h, '#e0a878', d * (w2 / 2 - .4), h / 2, -.1);
        tor(g, .13, .05, '#ffffff', d * (w2 / 2 - .4), h * .6, -.1, PI / 2); }
      puff(g, rrect(w2, .92, .32), .12, .08, bg, 0, h + .3, 0, 0, 0, 0, false); Clay.bake(g);
      for (const d of [-1, 1]) bubble(g, .3, '#7fd8ff', d * (w2 / 2 - .05), h + .82, .2);
      board(g, w2 - .1, .84, 0, h + .3, .22, (c, W2, H2) => txt(c, s, W2 / 2, H2 / 2 + 5, 94, '#ffffff')); return g; };
    const Z = Content3.signs, townSign = sign(-1.4, 0, 4.4, Z.dock, '#2f7fd6', 3.4); townSign.visible = false; sign(51.6, 0, 4.8, Z.post, '#d6457a', 3.4);
    sign(100.4, DEEP, 3.5, Z.deep, '#4a55c4', 2.9); const plazaSign = sign(AT.sort, DEEP, 4.3, Z.sort, '#7a4fd0', 5);
    // ── แท่นเหยียบ ──
    const padM = pads.map(([x, y, r, col, , kind], i) => { const g = G(p, x, 0, 0), h = G(g, 0, y, 0); h.g = g; h.s = 1; h.kind = kind;
      if (kind === 'mail') return h;
      if (kind === 'pop' || kind === 'raft') { const o = bubble(h, r * 1.08, col, 0, -r * .82, .5); o.scale.set(r * 1.08, r * .92, 1); h.o = o;
        const d = flat(put(h, new T.SphereGeometry(r, 28, 18), mat(col, { op: .3, rough: .05 }), 0, -r * .82, 0)); d.scale.y = .86;
        if (kind === 'raft') { const q = put(h, new T.CylinderGeometry(r * .8, r * .72, .12, 32), mat('#ffffff', { op: .75, rough: .2 }), 0, -.06, 0);
          q.castShadow = true; }
        return h; }
      if (kind === 'lily') { const pts = []; for (let k = 0; k <= 34; k++) { const a = .25 + k / 34 * (PI * 2 - .5); pts.push([C(a), S(a)]); }
        pts.push([.15, 0]); puff(h, pts, .12, .07, col, 0, -.16, 0, -PI / 2, 0, PI, false);
        for (let k = 0; k < 7; k++) { const a = k / 7 * PI * 2; B(h, .15, '#ffc2e6', -.62 + C(a) * .16, .1, -.42 + S(a) * .16, .7, 1, .7); }
        B(h, .1, '#ffe27a', -.62, .15, -.42); cap(h, .05, 5, '#4fb86a', 0, -2.8, -.6); Clay.bake(h); h.scale.set(r, 1, r * .85); return h; }
      lathe(h, [[0, 0], [.96, 0], [1, -.08], [.9, -.2], [.24, -.55], [.17, -1.3], [.2, -2.6], [.36, -2.92], [0, -2.95]], col);
      for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2; B(h, .1, '#ffd2e0', C(a) * .84, -.02, S(a) * .84, 1, .6, 1); }
      Clay.bake(h); h.scale.set(r, 1, r * .85); return h; });
    // ── กล่องของขวัญจริง: ไม่มีเบ็ด ฟาดเปิดได้ ──
    const boxM = boxes.map(([x, y, heart], i) => { const g = G(p, x, y, -.85), k = G(g); Cast.giftBox(k, ['#ff8fbd', '#8fd8ff', '#b99cff'][i]);
      return { x, y, heart: !!heart, g, k, open: false }; });
    const healM = heals.map(([x, y]) => {
      const g = G(p, x, y - .19, 0), k = G(g), hp = [[0, -.5], [-.42, -.1], [-.46, .25], [-.2, .42], [0, .22], [.2, .42], [.46, .25], [.42, -.1]];
      puff(k, hp.map(q => [q[0] * 1.22, q[1] * 1.2 - .01]), .06, .05, mat('#ffffff', { glow: .3 }), 0, 0, -.12);
      puff(k, hp, .16, .13, mat('#ff1f3d', { rough: .3, glow: .12 }), 0, 0, 0); B(k, .07, '#ffc2cb', -.24, .2, .27, 1.3, 1, .4);
      Clay.bakeVC(k); glow(g, 2.3, '#ff8aa0', 0, 0, -.35, .7);
      board(g, .9, .5, .52, .56, .4, (c, a, b) => txt(c, '+1', a / 2, b / 2 + 4, 84, '#ffffff', '#c4102c')); g.scale.setScalar(.55); return g; });
    // ── ประตูแสงกั้นทาง ──
    const gates = Object.entries(gateX).map(([id, x]) => { const y = topOf(x), g = G(p, x, y, 0);
      for (const z of [-1.5, 1.35]) { cap(g, .17, 1.3, '#e0a878', 0, .8, z); B(g, .3, '#ffffff', 0, 1.7, z); tor(g, .19, .06, '#3b86e8', 0, 1.1, z, PI / 2); }
      Clay.bake(g);
      const wall = G(g),
        q = flat(put(wall, new T.BoxGeometry(.14, 5.4, 2.7),
          new T.MeshBasicMaterial({ color: '#9fe6ff', transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide }), 0, 2.7, -.05));
      q.renderOrder = 2;
      for (let i = 0; i < 5; i++) { const s = star(wall, .2, mat('#ffffff', { glow: .5 }), 0, .6 + i * .95, .5 - (i % 2)); s.rotation.y = .5; }
      return { id, x, y, open: false, wall, k: 1 }; });
    const openGate = (id, now) => { const g = gates.find(g => g.id === id); g.open = true; if (now) { g.k = 0; g.wall.visible = false; } };
    // ── จุดพัก: เสาผลึกบนเปลือกหอย ──
    const cpM = cps.map(([x, y], i) => { const g = G(p, x, y, -1.25); if (!i) g.visible = false; cap(g, .09, 1.3, '#e0a878', 0, .7, 0);
      lathe(g, [[.12, 1.35], [.52, 1.6], [.44, 1.66], [0, 1.6]], '#ffd0e2'); Clay.bake(g);
      const c = Clay.crystal(g, .34, '#ffffff', 0, 2.1, 0), gl = glow(g, 2.4, '#5fe4ff', 0, 2.1, -.2, .15);
      return { x, y, on: false, used: false, g, c, gl, s0: c.scale.x }; });
    // ── เบ็ดและเม่นทะเลในทางดำน้ำ ──
    const gold = mat('#ffc02e', { rough: .25, metal: .3 }),
      hooks = HOOKS.map(([x, ph]) => { const g = G(p, x, CEIL, 0), line = flat(put(g, new T.CylinderGeometry(.025, .025, 1, 6), '#ffffff', 0, 0, 0)), h = G(g);
      tube(h, [[0, .75, 0], [0, .3, 0], [-.12, .06, 0], [-.4, .1, 0], [-.46, .4, 0]], .085, gold);
      lathe(h, [[0, 0], [.16, .04], [0, .3]], gold, -.46, .38, 0); const e = Cast.envelope(h, .85, .08, .98, .08); e.rotation.z = -.12; Clay.bake(h);
      glow(h, 1.6, '#ffe066', -.1, .5, -.2, .5); return { x, ph, t: ph, tip: CEIL, g, line, h, warn: 0 }; });
    const urchins = URCHINS.map(([x, h]) => { const g = G(p, x, DEEP, 0), rock = '#8f78c8'; B(g, .95, rock, 0, .1, 0, 1, .5, .8); const u = G(g, 0, 1.02, 0);
      B(u, .52, '#6a3fb0', 0, 0, 0); const sp = [];
      for (let i = 0; i < 46; i++) {
        const y = 1 - 2 * (i + .5) / 46, a = i * 2.4, r = Math.sqrt(1 - y * y), v = new T.Vector3(C(a) * r, y, S(a) * r),
          q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v));
        sp.push([v.x * .66, v.y * .66, v.z * .66, .07, .3, .07, q.x, q.y, q.z]); }
      inst(u, new T.ConeGeometry(1, 2, 8), '#a874e8', sp); const f = face(u, .53, 0, 0, 0, 1, 1, 1, { s: 34, gap: 1.6 }); f.mood('sleep');
      return { x, y: DEEP + h, u }; });
    // ── ลำฟองพุ่งขึ้นผิวน้ำ ──
    const winds = [{ x: AT.rise, r: 1.5, y0: DEEP - .1, y1: 3.1 }],
      col = flat(put(p, new T.CylinderGeometry(1.35, 1.5, 14.6, 28, 1, true),
        new T.MeshBasicMaterial({ color: '#d9f8ff', transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide, fog: false }), AT.rise, -5.7, 0));
    const up = Array.from({ length: 26 }, (_, i) => bubble(p, .16 + i % 4 * .09, HUES[i % 2 ? 1 : 3], AT.rise, 0, S(i * 3) * .8, .95)); col.renderOrder = 2;
    const drift = Array.from({ length: 16 },
      (_, i) => bubble(p, .14 + i % 5 * .07, HUES[[1, 0, 3][i % 3]], 0, 0, -2 - i % 4, .9)); // ฟองเล็กลอยเล่นรอบตัวผู้เล่น
    const goldS = () => mat('#ffc91c', { glow: .25, rough: .25 }), starM = stars.map(([x, y]) => star(p, .2, goldS(), x, y, 0)); let clock = 0;
    return {
      beds: [], winds, ease, group: p, gems: [], heals: healM, stars: starM, gates, openGate, boxes: boxM, plazaSign, townSign, cps: cpM, hooks, urchins,
        bubble, duck, button, board, txt, panel, padM, calm: false,
      raft(on) { RAFT.forEach(i => { pads[i].off = !on; }); },
      markStars(own) {
        starM.forEach((s, i) => { s.own = !!own[i]; s.material = own[i] ? mat('#fff3cf', { op: .34 }) : goldS(); s.castShadow = !own[i]; s.visible = true;
          s.scale.setScalar(own[i] ? .8 : 1); }); },
      refresh() { boards.forEach(b => b.draw()); },
      tick(t, cx = 0, dt = 0) {
        sway.forEach(([g, x, k]) => g.rotation.z = S(t * .9 + x) * k); sky.position.x = (cx - 60) * .5;
        clouds.forEach((c, i) => c.position.y += S(t * .3 + i) * .0012); waveT.offset.set(t * .02, S(t * .5) * .04); near2.map.offset.set(t * .03, 0);
        rays.forEach((r, i) => r.material.opacity = .22 + S(t * .7 + i * 1.9) * .1);
        fish.forEach((f, i) => { const s = i % 2 ? 1 : -1, q = ((t * (.7 + i * .09) + i * 8.3) % 60);
          f.position.x = s > 0 ? AT.shore + 4 + q : AT.arena - 4 - q; f.rotation.y = s > 0 ? 0 : PI; f.position.y += S(t * 2 + i) * .002; });
        healM.forEach(g => { const k = (t * 1.25) % 1; g.children[0].scale.setScalar(1 + .16 * Math.max(0, S(k * PI * 5)) * (k < .6 ? 1 : 0)); });
        starM.forEach((s, i) => s.rotation.y = t * 2.4 + i * .4);
        padM.forEach((h, i) => { const q = pads[i], pop = h.kind === 'pop' || h.kind === 'raft'; if (!pop) { h.scale.y += (1 - h.scale.y) * .15; return; }
          const s = q.off ? h.kind === 'pop' && q.k > POP * .45 ? (q.k / POP - .45) * 1.2 : 0 : 1;
          h.s += (s - h.s) * Math.min(1, dt * (q.off ? 9 : 12)); h.visible = h.s > .03; h.scale.setScalar(Math.max(.01, h.s));
          h.position.y = q[1] + (q.off ? 0 : S(t * 2 + i) * .04) - (1 - h.s) * .8; });
        gates.forEach(g => {
          if (g.open && g.k > 0) { g.k = Math.max(0, g.k - dt * 1.8); g.wall.scale.y = Math.max(.01, g.k); if (!g.k) g.wall.visible = false; }
          g.wall.children[0].material.opacity = .36 + S(t * 3) * .08; });
        boxM.forEach((b, i) => { b.k.rotation.z = S(t * 2.2 + i) * .04; b.k.scale.y = 1 + S(t * 3 + i) * .03; });
        urchins.forEach((u, i) => u.u.position.y = 1.02 + S(t * 1.5 + i) * .05);
        up.forEach((b, i) => { const q = (t * (.2 + i % 3 * .05) + i / 26) % 1;
          b.position.set(AT.rise + S(i * 2.6 + t) * 1.05, DEEP + q * 15, b.position.z); });
        col.material.opacity = .18 + S(t * 3) * .04;
        drift.forEach((b, i) => { const q = (t * .06 + i / 16) % 1, x = cx - 10 + (i * 7.3 - cx * .15) % 20 + 10;
          b.position.set(cx - 10 + ((i * 7.3 - cx * .4) % 20 + 20) % 20, (deepAt(x) && cx > AT.shore ? DEEP : -.4) + q * 8, b.position.z);
          b.material.opacity = S(q * PI) * .8; });
        cpM.forEach(c => { c.c.rotation.y = t * (c.on && !c.used ? 2 : .5); c.c.scale.setScalar(c.c.scale.x + ((c.used ? .45 : 1) * c.s0 - c.c.scale.x) * .1);
          c.gl.material.opacity += ((c.used ? 0 : c.on ? .95 : .15) - c.gl.material.opacity) * .08; });
      },
      // เหยียบฟองเด้ง: ฟองแตก แล้วกลับมาเองทันพอให้เด้งซ้ำลูกเดิมได้
      squash(i) { const q = pads[i]; if (q[5] === 'pop') { q.off = true; q.k = 0; } else if (q[5] !== 'raft') padM[i].scale.y = .6; },
      /* ฟองกลับมา และเบ็ดหย่อนขึ้นลง: พักบน > สั่นเตือน > หย่อน > ค้าง > ดึงกลับ (พลาดครบ 2 ครั้ง: พักบนนานขึ้น) */
      movePads(dt) { clock += dt; pads.forEach(q => { if (q[5] === 'pop' && q.off && (q.k += dt) > POP) q.off = false; });
        const rest = ease.hook ? 2.6 : 1.5, D = 4.6;
        hooks.forEach(h => { h.t = (h.t + dt) % (rest + 2.1);
          const k = h.t - rest, d = k < .45 ? 0 : k < .85 ? (k - .45) / .4 : k < 1.6 ? 1 : 1 - (k - 1.6) / .5;
          h.warn = k > 0 && k < .45; h.tip = CEIL - D * Math.max(0, Math.min(1, d)) - (h.warn ? .35 : 0); h.g.visible = !this.calm;
          h.g.position.x = h.x + (h.warn ? S(clock * 60) * .06 : 0); const L = CEIL - h.tip; h.h.position.y = -L; h.line.scale.y = L + .01;
          h.line.position.y = -L / 2 + .4; }); }
    };
  }
  function lights(scene) {
    scene.background = canvas(8, 512,
      c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#6fb8ff'); g.addColorStop(.5, '#bfe6ff'); g.addColorStop(.8, '#ffe6f2');
        g.addColorStop(1, '#fff6df'); c.fillStyle = g; c.fillRect(0, 0, 8, 512); });
    scene.fog = new T.Fog('#e3f4ff', 26, 110); scene.add(new T.HemisphereLight('#ffffff', '#a8c8f5', 1.95));
    const sun = new T.DirectionalLight('#fff3e0', 2.3); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -8, near: 1, far: 50 });
    sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun, sun.target);
    // ใต้น้ำแสงเป็นสีฟ้านุ่ม; เพดานถ้ำไม่บังแสง เพราะดวงอาทิตย์อยู่ค่อนมาด้านหน้า
    const dry = new T.Color('#fff3e0'), wet = new T.Color('#bfe4ff');
    return (x, y = 0) => { const k = Math.max(0, Math.min(1, -y / 9)); sun.color.copy(dry).lerp(wet, k); sun.intensity = (2.3 - k * .5) * (World3.dark || 1);
      sun.position.set(x - 7 + k * 4, y + 15 - k * 8, 12 + k * 6); sun.target.position.set(x, y, -2); };
  }
  return { AT, DEEP, CEIL, POP, RAFT, RX, FLOOR, TX, TOWER, HOOKS, URCHINS, base, camY, zoneAt, path, way, swimAt, fit, drop: 3.4, minX: -6, maxX: 160.6,
    camX: [-1, 150],
    roll: -99, stars, posts, build, lights, topOf, stumps, grounds, gaps, pads, gateX, cps, npcX, mons, extras };
})();
