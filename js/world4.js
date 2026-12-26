/* ฉากด่าน 4 ถ้ำผลึกสายรุ้ง: ปากถ้ำ > โถงกลาง > ประตู 3 บาน (เลือกเข้าก่อนหลังได้) > รังมังกร
   ห้อง 3 ห้องวางไว้ทางขวาไกล ๆ แล้วใช้ประตูย้ายตัวไป (ไม่มีพื้นซ้อนกันใน x เดียวกัน) */
const World4 = (() => {
  const { T, G, B, cap, tor, lathe, puff, tube, star, canvas, glow, mat, put, rrect, face, crystal } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI;
  /* จุดหลักของผัง ใช้ร่วมกับ level4.js: ย้ายที่นี่แล้วกลไกย้ายตาม
     pit = หลุมที่ต้องใช้สะพานแสง | mach = เครื่องหมุนแสง [โคม, ผลึก, ป้าย] ของปากถ้ำและโถง | arena = ขอบซ้ายลานมังกร | boss = มังกร */
  const AT = { pit: [19, 25], mach: [[8.2, 11.4, 16], [49.4, 52.6, 57.2]], lair: 63.6, arena: 68, brim: 88, boss: 83.6 };
  // เขตที่เดินได้: 0 = ทางหลัก, 1-3 = ห้อง; cam = ช่วงที่กล้องเลื่อนได้
  const REG = [{ x0: -6, x1: 86.6, cam: [-1, 80] }, { x0: 100, x1: 127, cam: [107.6, 119.4] }, { x0: 140, x1: 171, cam: [147.6, 163.4] },
    { x0: 184, x1: 209, cam: [191.6, 201.4] }],
    ROOMS = [{ id: 'key', door: 34.4, col: '#ff8fbd' }, { id: 'wire', door: 39.4, col: '#7fd8ff' }, { id: 'pic', door: 44.4, col: '#7fe0b8' }],
    regOf = x => { const i = REG.findIndex(r => x <= r.x1 + 5); return i < 0 ? 3 : i; };
  const KEY = { houses: [[109.6, 'heart', '#ff7fa8'], [115.8, 'star', '#5fb0f5'], [122.8, 'dot', '#5fcf8a']],
    poster: 112.7, // hold = ค้างคาวตัวที่ n ถือกุญแจบ้านไหน
    hold: { 0: 1, 2: 0 } },
    WIRE = { path: [[145, 1.75], [150.4, 1.75], [152.8, 4.75], [157.4, 4.75], [159.8, 1.75], [167.4, 1.75]],
      webs: [[148.2, 1.75], [155.1, 4.75], [163.6, 1.75]] },
    PIC = { rocks: [191.4, 195.2], at: [199, 204.9], w: 5.3 };
  const slabs = [[-14, AT.pit[0], 0, -5], [AT.pit[1], AT.lair - .6, 0, -5], [AT.lair - .6, AT.brim, 0, -5], [97, 130, 0, -5], [137, 174, 0, -5],
    [181, 212, 0, -5]],
    grounds = slabs, stumps = [], gaps = [[...AT.pit, 0], [88, 97, 0], [130, 137, 0], [174, 181, 0], [212, 300, 0]];
  const base = () => 0, topOf = x => { let t = -99; for (const g of grounds) if (x > g[0] - .15 && x < g[1] + .15) t = Math.max(t, g[2]); return t; };
  // แท่น: [x, สูง, กว้างครึ่งหนึ่ง, สี, แรงเด้ง, ชนิด]; light = สะพานแสง (ปิดจนกว่าจะหมุนแสงถูก), gem = แท่นผลึก
  const pads = [[22, 0, 3.15, '#ffe98a', 0, 'light'], [36.9, 2.8, 1.05, '#ff9fd0', 0, 'gem'], [41.9, 2.8, 1.05, '#8fdcff', 0, 'gem'],
    [153.4, 2.85, 1.5, '#8fdcff', 0, 'gem'], [156.8, 2.85, 1.5, '#c9a5ff', 0, 'gem']];
  pads[0].off = true;
  const gateX = { light: 18.2, cave: 62.4 }, cps = [[0, 0], [27.4, 0], [102.2, 0], [142.2, 0], [186.2, 0], [65.4, 0]], npcX = { pebble: 4.4 };
  // ศัตรู 9 ตัว (ใยแรกของห้องสายส่งไม่มีแมงมุม ให้หัดฟาดใยก่อน): [ชนิด, x, ขอบซ้าย, ขอบขวา, พื้น]
  const mons = [['mole', 30.6, 29.4, 31.6, 0], ['bat', 106.4, 105.4, 107.4, 0], ['bat', 113.4, 112.4, 114.6, 0], ['bat', 119.4, 118.4, 120.4, 0],
    ['spider', 161, 160.4, 162, 0], ['spider', 165.4, 164.6, 166, 0],
    ['mole', 189.2, 188.4, 190, 0], ['spider', 193.3, 192.7, 194, 0], ['mole', 197.6, 196.8, 198.4, 0]];
  const extras = [['mole', 47.2, 46.2, 48.2, 0], ['mole', 60.4, 59.6, 61.2, 0]];
  const heals = [[125.6, .95], [169.6, .95], [207.4, .95], [63.8, .95]], posts = [], beds = [];
  // ดาว: ลำดับต้องคงเดิม เพราะบันทึกของผู้เล่นอ้างตามลำดับ; ห้ามวางซ้อนแท่น (ชุดทดสอบ starsClear)
  const stars = [], arc = (x0, y0, x1, y1, h, n) => {
    for (let i = 0; i < n; i++) { const k = n < 2 ? 0 : i / (n - 1); stars.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + S(k * PI) * h]); } };
  arc(6.4, .9, 7.4, .9, .1, 2); arc(13.2, .9, 15, .9, 0, 3); arc(20, 1, 24, 1, 1.2, 4);
  arc(28.8, .9, 29.8, .9, 0, 2); arc(36.5, 3.6, 37.3, 3.6, .4, 3); arc(41.5, 3.6, 42.3, 3.6, .4, 3); arc(46, .9, 47.4, .9, 0, 2);
  arc(104, .9, 105, .9, 0, 2); arc(106.8, 2.4, 107.8, 2.4, .5, 3); arc(116.8, .9, 118, .9, 0, 2); arc(119, 2.4, 120.2, 2.4, .5, 3);
  arc(144, .9, 145, .9, 0, 2); arc(152.8, 4, 154, 4, .2, 2); arc(156.2, 4, 157.4, 4, .2, 2); arc(159, .9, 160, .9, 0, 2); arc(168, .9, 169, .9, 0, 2);
  arc(188, .9, 188.8, .9, 0, 2); arc(192.6, 2.5, 194, 2.5, .4, 3); arc(201, .9, 202.6, .9, 0, 2); arc(208, .9, 208.6, 1.7, 0, 2);
  arc(65.2, .9, 66.6, .9, 0, 2);
  const zoneAt = x => { const r = regOf(x); return r ? r + 1 : x < 22 ? 0 : x < AT.lair - 1.2 ? 1 : 5; },
    path = x => regOf(x) ? x : x < AT.lair - 1.2 ? x : x + 1000;
  const camY = (x, y) => y < 4 ? Math.max(0, y * .5) : y - 2;

  const sph = new T.SphereGeometry(1, 16, 12),
    inst = (p, ge, m, list, sh = true) => { const o = new T.InstancedMesh(ge, typeof m === 'string' ? mat(m) : m, list.length), d = new T.Object3D();
      list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.scale.set(q[3], q[4] || q[3], q[5] || q[3]);
        d.rotation.set(q[6] || 0, q[7] || 0, q[8] || 0); d.updateMatrix(); o.setMatrixAt(i, d.matrix); });
      o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const HUES = ['#ff8fbd', '#7fd8ff', '#7fe0b8', '#ffd23f', '#b99cff', '#ff9a6a'], flat = o => { o.castShadow = o.receiveShadow = false; return o; };
  // พื้นหินผลึก [เนื้อ, จุด, ขอบ, ทางเดิน] ของแต่ละเขต
  const LOOK = [['#a99be0', ['#9788d4', '#bfb2ee'], '#8fdc9a', '#e9e0ff'], ['#a08fdc', ['#8f7dd0', '#b8a9ec'], '#c9a5ff', '#efe6ff'],
    ['#8f7fd0', ['#7f6ec4', '#a899e2'], '#ff9fd0', '#ffe3f2'], ['#b39be0', ['#a288d4', '#cbb6f0'], '#ffa9cc', '#ffeaf4'],
    ['#8fa5e0', ['#7f95d4', '#a9bbf0'], '#8fdcff', '#e3f4ff'], ['#92b8d8', ['#82a8ca', '#aacbe8'], '#8fe6c4', '#e6fbf2']];
  function slab(p, [x0, x1, top, low], k) { const w = x1 - x0, h = top - low, L = LOOK[k], mx = (x0 + x1) / 2;
    const t = canvas(256, 256, c => { c.fillStyle = L[0]; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 20; i++) { const x = (i * 97) % 240, y = (i * 151) % 240, r = 8 + i % 4 * 4; c.fillStyle = L[1][i % 2]; c.beginPath();
        c.moveTo(x, y - r); c.lineTo(x + r * .8, y); c.lineTo(x, y + r); c.lineTo(x - r * .8, y); c.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.24, .24);
    const box = (hh, d, b, m, y, z) => put(p,
      new T.ExtrudeGeometry(new T.Shape(rrect(w - b * 2, hh - b * 2, Math.min(.35, hh / 2 - b - .001)).map(q => new T.Vector2(...q))),
      { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4 }), m, mx, y, z);
    box(h, 6.4, .12, new T.MeshStandardMaterial({ map: t, roughness: .85 }), low + h / 2 - .02, -5.2); box(.5, 6.6, .14, L[2], top - .25, -5.3);
    const lane = put(p, new T.PlaneGeometry(w - .5, 1.6), new T.MeshStandardMaterial({ color: L[3], roughness: .9 }), mx, top + .006, .1, -PI / 2);
    lane.castShadow = false;
    const n = Math.round(w / .5), fr = [];
    for (let i = 0; i <= n; i++) fr.push([x0 + .2 + i * (w - .4) / n, top - .46 - (i * 7 % 5) * .05, 1.34, .3, .24 + (i * 7 % 5) * .06, .14]);
    inst(p, sph, L[2], fr); const by = HUES.map(() => []), oct = new T.OctahedronGeometry(1);
    for (let i = 0; i < w * 1.1; i++) { const x = x0 + .5 + (i * 2.75) % (w - 1), z = i % 4 ? -1.2 - (i * .77) % 3.4 : 1.06;
      by[i % 6].push([x, top + .1, z, .09, .15, .09, 0, i, .3]); }
    by.forEach((l, i) => l.length && inst(p, oct, mat(HUES[i], { rough: .15, glow: .2 }), l, false)); }
  // กอผลึก
  const cluster = (p, x, y, z, s, col, col2) => { const g = G(p, x, y, z);
    [[0, 1, 1.1, 0], [-.62, .6, .72, .34], [.62, .65, .8, -.32], [-.2, .4, .5, .12], [1.05, .32, .46, -.6]].forEach(([dx, dy, k, r], i) => crystal(g, k,
      i % 2 ? col2 : col, dx, dy, i % 2 * .3, 0, i, r)); Clay.bake(g).scale.setScalar(s); return g; };
  // รูปประจำบ้านและกุญแจ วาดด้วยเส้น ไม่พึ่งฟอนต์
  const sym = (c, kind, x, y, r, col) => { c.fillStyle = col; c.beginPath();
    if (kind === 'heart') { c.moveTo(x, y + r * .85); c.bezierCurveTo(x - r * 1.7, y - r * .3, x - r * .7, y - r * 1.25, x, y - r * .4);
      c.bezierCurveTo(x + r * .7, y - r * 1.25, x + r * 1.7, y - r * .3, x, y + r * .85); }
    else if (kind === 'star') for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + C(a) * q, y + S(a) * q); }
    else c.arc(x, y, r * .8, 0, 7); c.closePath(); c.fill(); };
  /* กรวดน้อย: ก้อนหินกลมมีผลึกบนหัว { root, face, tick(t, dt, ดีใจ) } */
  function pebble() { const root = new T.Group(), body = G(root), g = G(body); B(g, .56, '#8fbff0', 0, .56, 0, 1.08, .98, .95);
    B(g, .36, '#d9ecff', 0, .4, .27, 1, .8, .8);
    for (const d of [-1, 1]) B(g, .15, '#6fa3dc', d * .24, .06, .12, 1.1, .5, 1.4); Clay.bakeVC(g);
    for (const [x, y, s, r, c] of [[0, 1.2, .26, 0, '#7fe6ff'], [-.2, 1.08, .19, .5, '#ff9fd0'],
      [.2, 1.1, .2, -.5, '#ffe27a']]) crystal(body, s, c, x, y, 0, 0, 0, r);
    const f = face(body, .57, 0, .58, 0, 1.08, .98, .95, { s: 34, gap: 1.6, dy: -6 }),
      arm = [-1, 1].map(d => B(G(body, d * .56, .5, .1), .14, '#8fbff0', 0, 0, 0));
    return { root, body, face: f, tick(t, dt, hop = 0) { body.position.y = Math.abs(S(t * 6)) * .16 * hop; body.rotation.z = S(t * 2) * .03;
      arm.forEach((a, i) => a.position.y = hop ? .3 + S(t * 12 + i) * .12 : S(t * 2 + i) * .03); } }; }

  function build(scene) {
    const p = new T.Group(); scene.add(p); slabs.forEach((g, i) => slab(p, g, i)); const { boards, board, txt, panel, button } = Signs();
    // ── ผนังถ้ำด้านหลังทีละเขต: ไล่สีสว่าง มีผลึกเรืองแสง และหินย้อยด้านบน ──
    const WALL = [[-24, 97, '#6f8ff0', '#a58bf0', '#ffc9ea'], [97, 133.500, '#c98be8', '#f0a5d0', '#ffe3d0'],
      [133.500, 177.500, '#6f9ff0', '#8fd0f5', '#dff8ff'],
      [177.500, 222, '#6fc4c9', '#9fe6cf', '#f4ffe0']];
    WALL.forEach(([a, b, c0, c1, c2], n) => { const w = b - a, m = canvas(8, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, c0);
        g.addColorStop(.55, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, 8, 256); });
      flat(put(p, new T.PlaneGeometry(w, 26), new T.MeshBasicMaterial({ map: m, fog: false }), (a + b) / 2, 5, -13));
      const far = [], tops = [], tops2 = [], hill = [];
      for (let x = a + 1; x < b - 1; x += 3.1) { const i = Math.round(x / 3.1); hill.push([x, -1.6, -11.6, 3.2, 2.8 + (i * 7 % 5) * .7, 1]);
        far.push([x + .8, 1.2 + (i * 5 % 4) * .5, -10.4, .5 + i % 3 * .2, 1.8 + (i * 3 % 4) * .5, .5, 0, i, (i % 3 - 1) * .2]); }
      for (let x = a + .4; x < b; x += 1.5) { const i = Math.round(x / 1.5), l = 1.2 + (i * 7 % 6) * .42;
        (i % 2 ? tops : tops2).push([x, 9.6 - l * .5, -5.6 - i % 3, .85, l, .85, PI]); }
      const cone = new T.ConeGeometry(1, 2, 9); flat(inst(p, sph, mat(c1, { rough: 1 }), hill, false));
      flat(inst(p, new T.OctahedronGeometry(1), mat(HUES[[4, 0, 1, 2][n]], { rough: .2, glow: .35 }), far, false));
      flat(inst(p, cone, mat(c0, { rough: .9 }), tops, false)); flat(inst(p, cone, mat(c1, { rough: .9 }), tops2, false)); });
    // กำแพงหินปิดหัวท้ายห้อง
    const plug = (x, d, c = '#8877cc', c2 = '#9a8ad8') => { const g = G(p, x, 0, -1.6);
      for (let i = 0; i < 6; i++) B(g, 1.9, i % 2 ? c2 : c, d * (i % 2) * .8, i * 1.7, 0, 1, 1, 1.5); Clay.bake(g); };
    REG.slice(1).forEach((r, i) => { const c = [['#c67fd0', '#d896da'], ['#6f98e0', '#88b0ec'], ['#62b0ae', '#7cc4ba']][i]; plug(r.x0 - 2.2, -1, ...c);
      plug(r.x1 + 2.2, 1, ...c); }); plug(-9, -1); plug(89.6, 1);
    // ── กอผลึกประดับ (รังมังกรห้ามมีสีเหลือง เพราะผลึกที่ต้องหมุนเป็นสีเหลือง) ──
    const CH = ['#ff8fbd', '#7fd8ff', '#7fe0b8', '#b99cff', '#ff9a8a'];
    [-4, 7, 13.6, 27.6, 31.6, 47, 61, 66.4, 71, 76, 81, 103.8, 118.6, 126, 144, 150.4, 158.8, 170.4, 188, 193.4, 208.6].forEach((x, i) => cluster(p, x, 0, -4.4,
      .8 + i % 3 * .25, CH[i % 5], CH[(i + 2) % 5]));
    [[AT.pit[0] + .8, 1], [AT.pit[1] - .8, .8], [22, 1.2]].forEach(([x, s], i) => cluster(p, x, -4.6, -2.4, s, HUES[i], HUES[i + 2]));
    flat(put(p, new T.PlaneGeometry(6.4, 7), new T.MeshBasicMaterial({ color: '#5a49b0' }), 22, -4.6, -4.6));
    // ── ป้ายชื่อช่วง ──
    const sign = (x, w2, s, bg, h = 3) => { const g = G(p, x, 0, -2.6);
      for (const d of [-1, 1]) { cap(g, .11, h, '#c9b6f0', d * (w2 / 2 - .4), h / 2, -.1);
        tor(g, .13, .05, '#ffffff', d * (w2 / 2 - .4), h * .6, -.1, PI / 2); }
      puff(g, rrect(w2, .92, .32), .12, .08, bg, 0, h + .3, 0, 0, 0, 0, false); Clay.bake(g);
      for (const d of [-1, 1]) crystal(g, .28, '#8fe6ff', d * (w2 / 2 - .05), h + .84, .1, 0, 0, d * -.3);
      board(g, w2 - .1, .84, 0, h + .3, .22, (c, W2, H2) => txt(c, s, W2 / 2, H2 / 2 + 5, 94, '#ffffff')); return g; };
    const Z = Content4.signs, townSign = sign(-1.6, 4.6, Z.mouth, '#6a4fc4', 3.4); townSign.visible = false; sign(29.4, 3.2, Z.hall, '#7a4fd0', 3.4);
    sign(65.8, 3.2, Z.lair, '#1f9a80', 3.4);
    // ── ประตู 3 บานในโถง และประตูกลับในห้อง ──
    const door = (x, col, name, big) => { const g = G(p, x, 0, -2.2), k = big ? 1 : .86, arch = [];
      for (let i = 0; i <= 14; i++) { const a = PI * i / 14; arch.push([C(a) * 1.12, 1.75 + S(a) * 1.12, 0]); }
      tube(g, [[1.12, 0, 0], ...arch, [-1.12, 0, 0]], .2, col); for (const d of [-1, 1]) crystal(g, .5, col, d * 1.34, .42, .1, 0, 0, d * -.2);
      crystal(g, .42, '#ffffff', 0, 3.12, .1); Clay.bake(g); const pl = [[-.98, 0]];
      for (let i = 14; i >= 0; i--) { const a = PI * i / 14; pl.push([C(a) * .98, 1.75 + S(a) * .98]); }
      pl.push([.98, 0]); const s = new T.Shape(pl.map(q => new T.Vector2(...q))),
        in1 = flat(put(g, new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, depthWrite: false }), 0, 0, -.05));
      const d = { x, g, in: in1, col, done: false, glow: glow(g, 3.6, col, 0, 1.6, -.3, .5) };
      d.m = board(g, 3.1, .82, 0, 3.86, .3, (c, w, h) => { panel(c, w, h, d.done ? '#eafff2' : '#ffffff', d.done ? '#2fbf66' : col);
        txt(c, name, w / 2 - (d.done ? 34 : 0), h / 2 + 5, 78, d.done ? '#1f7a45' : '#4a2c6e');
        if (d.done) { c.strokeStyle = '#2fbf66'; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); const q = w / 2 + 222;
          c.moveTo(q - 22, 84); c.lineTo(q - 4, 104);
          c.lineTo(q + 30, 60); c.stroke(); } });
      d.set = v => { d.done = v; d.m.draw(); in1.material.color.set(v ? '#6a5aa8' : col); }; g.scale.setScalar(k); return d; };
    const doors = ROOMS.map((r, i) => door(r.door, r.col, Content4.rooms[i], 1)), exits = ROOMS.map((r, i) => door(REG[i + 1].x0 + 1.9, r.col, Content4.back));
    // ── แท่นเหยียบ ──
    const padM = pads.map(([x, y, r, col, , kind]) => { const g = G(p, x, 0, 0), h = G(g, 0, y, 0); h.kind = kind; h.s = 0;
      if (kind === 'light') {
        const m = new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .85 }), HC = ['#ff9fc8', '#ffd98a', '#fff6a0', '#a5f0c4', '#9fdcff'];
        HC.forEach((c, i) => { const q = m.clone(); q.color.set(c); flat(put(h, new T.BoxGeometry(r * 2, .14, .44), q, 0, -.08, -.88 + i * .44)); });
        h.scale.x = .01; return h; }
      puff(h, rrect(r * 2, .36, .16), 1.5, .07, col, 0, -.24, -.1, 0, 0, 0, false); cap(h, .09, 7.6, '#d9ccff', 0, 3.7, -.95);
      for (const d of [-1, 1]) crystal(h, .3, '#ffffff', d * r * .55, -.62, 0, PI, 0, d * .2); crystal(h, .46, col, 0, -.8, 0, PI); Clay.bake(h); return h; });
    // ── บ้านในห้องกุญแจ ──
    const houses = KEY.houses.map(([x, kind, col]) => { const g = G(p, x, 0, -2.7);
      puff(g, rrect(2.7, 2.2, .16), 1.8, .06, '#fff3e0', 0, 1.12, 0, 0, 0, 0, false);
      for (const d of [-1, 1]) { const r = G(g, d * .8, 2.68, 0); r.rotation.z = d * -.62;
        puff(r, rrect(2.05, .28, .12), 2.2, .05, col, 0, 0, 0, 0, 0, 0, false); }
      puff(g, [[-1.22, 2.1], [0, 3.02], [1.22, 2.1]], 1.7, .04, '#fff3e0', 0, 0, 0, 0, 0, 0, false);
      for (const d of [-1, 1]) B(g, .24, '#bfe6ff', d * .92, 1.25, .92, 1, 1, .35); Clay.bake(g); const dr = G(g, -.42, 0, .96);
      puff(dr, [[0, 0], [0, 1.1], [.42, 1.5], [.84, 1.1], [.84, 0]], .08, .04, col, 0, .04, 0, 0, 0, 0, false); B(dr, .06, '#ffd23f', .68, .7, .1);
      const lamp = glow(g, 3, '#fff27a', 0, 1.4, 1, 0);
      board(g, 1.15, 1.15, 0, 2.42, 1.05, (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, 108, 0, 7); c.fill();
        sym(c, kind, w / 2, h / 2, 66, col); });
      return { x, kind, col, g, dr, lamp, open: 0, done: false }; });
    // ── หัวใจ จุดพัก ประตูแสงกั้นทาง ──
    const healM = heals.map(([x, y]) => {
      const g = G(p, x, y - .19, 0), k = G(g), hp = [[0, -.5], [-.42, -.1], [-.46, .25], [-.2, .42], [0, .22], [.2, .42], [.46, .25], [.42, -.1]];
      puff(k, hp.map(q => [q[0] * 1.22, q[1] * 1.2 - .01]), .06, .05, mat('#ffffff', { glow: .3 }), 0, 0, -.12);
      puff(k, hp, .16, .13, mat('#ff1f3d', { rough: .3, glow: .12 }), 0, 0, 0); B(k, .07, '#ffc2cb', -.24, .2, .27, 1.3, 1, .4);
      Clay.bakeVC(k); glow(g, 2.3, '#ff8aa0', 0, 0, -.35, .7);
      board(g, .9, .5, .52, .56, .4, (c, a, b) => txt(c, '+1', a / 2, b / 2 + 4, 84, '#ffffff', '#c4102c')); g.scale.setScalar(.55); return g; });
    const gates = Object.entries(gateX).map(([id, x]) => { const g = G(p, x, 0, 0);
      for (const z of [-1.5, 1.35]) { cap(g, .17, 1.3, '#c9b6f0', 0, .8, z); crystal(g, .36, '#ff9fd0', 0, 1.8, z);
        tor(g, .19, .06, '#7a4fd0', 0, 1.1, z, PI / 2); }
      Clay.bake(g); const wall = G(g), q = flat(put(wall, new T.BoxGeometry(.14, 5.4, 2.7),
        new T.MeshBasicMaterial({ color: '#d0b3ff', transparent: true, opacity: .45, depthWrite: false, side: T.DoubleSide }), 0, 2.7, -.05));
          q.renderOrder = 2;
      for (let i = 0; i < 5; i++) { const s = star(wall, .2, mat('#ffffff', { glow: .5 }), 0, .6 + i * .95, .5 - (i % 2)); s.rotation.y = .5; }
      return { id, x, y: 0, open: false, wall, k: 1 }; });
    const openGate = (id, now) => { const g = gates.find(g => g.id === id); g.open = true; if (now) { g.k = 0; g.wall.visible = false; } };
    const cpM = cps.map(([x, y], i) => { const g = G(p, x, y, -1.25); if (!i) g.visible = false; cap(g, .09, 1.3, '#c9b6f0', 0, .7, 0);
      lathe(g, [[.12, 1.35], [.52, 1.6], [.44, 1.66], [0, 1.6]], '#ffd0e2'); Clay.bake(g);
      const c = crystal(g, .34, '#ffffff', 0, 2.1, 0), gl = glow(g, 2.4, '#5fe4ff', 0, 2.1, -.2, .15);
      return { x, y, on: false, used: false, g, c, gl, s0: c.scale.x }; });
    // ละอองแสงลอยรอบตัวผู้เล่น
    const mote = Array.from({ length: 18 }, (_, i) => glow(p, .3 + i % 4 * .12, HUES[i % 5], 0, 0, -2 - i % 4, .9));
    const goldS = () => mat('#ffc91c', { glow: .25, rough: .25 }), starM = stars.map(([x, y]) => star(p, .2, goldS(), x, y, 0));
    return {
      beds, winds: [], group: p, gems: [], heals: healM, stars: starM, gates, openGate, boxes: [], townSign, cps: cpM, doors, exits, houses, sym, cluster,
      pebble, button, board, txt, panel, padM, calm: false, flat, inst,
      bridge(on, now) { pads[0].off = !on; if (now) padM[0].scale.x = on ? 1 : .01; },
      markStars(own) {
        starM.forEach((s, i) => { s.own = !!own[i]; s.material = own[i] ? mat('#fff3cf', { op: .34 }) : goldS(); s.castShadow = !own[i]; s.visible = true;
          s.scale.setScalar(own[i] ? .8 : 1); }); },
      refresh() { boards.forEach(b => b.draw()); },
      tick(t, cx = 0, dt = 0) {
        healM.forEach(g => { const k = (t * 1.25) % 1; g.children[0].scale.setScalar(1 + .16 * Math.max(0, S(k * PI * 5)) * (k < .6 ? 1 : 0)); });
        starM.forEach((s, i) => s.rotation.y = t * 2.4 + i * .4);
        { const h = padM[0], k = pads[0].off ? .01 : 1; h.scale.x += (k - h.scale.x) * Math.min(1, dt * 5); h.visible = h.scale.x > .02;
          h.children.forEach((q, i) => q.material.opacity = .72 + S(t * 4 + i) * .16); }
        padM.forEach((h, i) => { if (i && h.kind === 'gem') h.scale.y += (1 - h.scale.y) * .15; });
        [...doors, ...exits].forEach((d, i) => { d.in.material.opacity = .5 + S(t * 3 + i) * (d.done ? 0 : .08);
          d.glow.material.opacity = d.done ? .15 : .5 + S(t * 3 + i) * .15; });
        houses.forEach(h => { const k = h.done ? 1 : 0; h.open += (k - h.open) * Math.min(1, dt * 4); h.dr.rotation.y = -h.open * 1.3;
          h.lamp.material.opacity = h.open * .9; });
        gates.forEach(g => {
          if (g.open && g.k > 0) { g.k = Math.max(0, g.k - dt * 1.8); g.wall.scale.y = Math.max(.01, g.k); if (!g.k) g.wall.visible = false; }
          g.wall.children[0].material.opacity = .4 + S(t * 3) * .08; });
        mote.forEach((b, i) => { const q = (t * .05 + i / 18) % 1; b.position.set(cx - 10 + ((i * 7.3 - cx * .4) % 20 + 20) % 20, -.4 + q * 8, b.position.z);
          b.material.opacity = S(q * PI) * .8; });
        cpM.forEach(c => { c.c.rotation.y = t * (c.on && !c.used ? 2 : .5); c.c.scale.setScalar(c.c.scale.x + ((c.used ? .45 : 1) * c.s0 - c.c.scale.x) * .1);
          c.gl.material.opacity += ((c.used ? 0 : c.on ? .95 : .15) - c.gl.material.opacity) * .08; });
      },
      squash(i) { if (padM[i].kind === 'gem') padM[i].scale.y = .7; }, movePads() { }
    };
  }
  function lights(scene) {
    scene.background = new T.Color('#a58bf0'); scene.fog = new T.Fog('#cdbcff', 30, 120); scene.add(new T.HemisphereLight('#ffffff', '#c4b0f8', 2.05));
    const sun = new T.DirectionalLight('#fff0ea', 2.1); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -8, near: 1, far: 50 });
    sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun, sun.target);
    return (x, y = 0) => { sun.position.set(x - 6, y + 13, 14); sun.target.position.set(x, y, -2); };
  }
  let reg = 0; // เขตที่ผู้เล่นอยู่ตอนนี้ (level4.js บอก) ใช้จำกัดกล้อง
  return { AT, REG, ROOMS, regOf, KEY, WIRE, PIC, base, camY, zoneAt, path, drop: 3.4, minX: -6, maxX: 209, get camX() { return REG[reg].cam; },
    set reg(v) { reg = v; }, get reg() { return reg; }, roll: -99, stars, posts, build, lights, topOf, stumps, grounds, gaps, pads, gateX, cps, npcX, mons,
      extras };
})();
