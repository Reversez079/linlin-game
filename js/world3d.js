/* ฉากด่าน 1 แบบ 2.5D: เล่นบนระนาบ z=0 แต่ฉากมีความลึกจริง */
const World1 = (() => {
  const { T, G, B, cap, tor, lathe, puff, tube, star, crystal, canvas, glow, mat, put, rrect } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI;
  /* ผังด่าน 1 (แกน x): ลานฝึก 0-49 (น้ำฝึกพุ่ง 37.5-43.5) | ทุ่งผลึก 49-90 (บันไดเมฆ 71-82) | กระดานโหวต 90-104
     | หมู่บ้านเห็ด 104-175 (แปลงหนาม 121-129, หุบเขาสายลม 134-162, เห็ดโล่ 166-172) | กระดานข่าวและจุดพักก่อนบอส 175-202 | บอส 202-220 */
  const zones = [-14, 49, 90, 104, 175, 202, 220];
  const grounds = [[-14, 7, 0], [7, 10.5, 1.3], [10.5, 13, 0], [18, 37.5, 0], [43.5, 97, 0], [104, 134, 0], [134, 139, 4.2], [158, 162, 4.2], [162, 234, 0]],
    gaps = [[13, 18], [37.5, 43.5], [97, 104], [139, 158]], bridge = [97, 104, 0];
  // ตอไม้: พื้นยกที่เดินทะลุไม่ได้ ต้องกระโดดขึ้น (กระโดดเดียวถึง) ใช้กติกาผนังเดียวกับเนิน
  const stumps = [[53.75, 56.25, 1.2]]; grounds.push(...stumps);
  // กติกาแท่น: สูงพอให้เดินลอดได้ (ตั้งแต่ 2.6) หรือเป็นดอกเด้งติดพื้นที่เหยียบแล้วเด้งเอง ไม่งั้นตัวละครทะลุแท่น (ชุดทดสอบ solid)
  // แท่น: [x, สูง, กว้างครึ่งหนึ่ง, สี, แรงเด้ง, ชนิด]; ชนิด 'lift' = เลื่อนขึ้นลง (ly), 'cloud' = เมฆนิ่ง
  // ชนิดที่ด่าน 1 เลิกใช้แต่ยังใช้กับด่านอื่นได้: 'move' = เลื่อนซ้ายขวา (mv, dx), 'leaf' = ยุบหลังเหยียบ (k, off)
  const pads = [[63.5, .2, 1.3, '#ffa23c', 15], [67, 3.9, 1.5, '#ff7fb8'], [80.7, 6.6, 1.6, '', 0, 'cloud'], [73.1, 2.8, 1.45, '', 0, 'cloud'],
    [76.9, 4.2, 1.4, '', 0, 'lift'],
    [108.6, 2.6, 1.4, '#9f86ff'], [112, 3.3, 1.4, '#ff7fb8'],
      [163.8, 2.8, 1.2, '', 0, 'cloud']]; // ตัวสุดท้ายเป็นทางปีนกลับหุบเขา เผื่อข้ามศัตรูมาแล้วต้องกลับไปช่วย
  Object.assign(pads[4], { ly: [4.2, 1.2, 1.7], dy: 0 });
  // หนามผลึกกลางแจ้ง (กระโดดข้าม หรือกลิ้งผ่านตอนหด): x กลาง, w ครึ่งความกว้าง, off = เวลาที่หดลง, on = เวลาที่ยื่น (วินาที)
  const beds = [[122, .7, 1.4, 1, 0], [127.6, .9, 1.1, 1, 0]].map(([x, w, off, on, c]) => ({ x, w, off, on, c, k: 0, hot: false }));
  // ลำลม: r = ครึ่งความกว้าง, y0-y1 = ช่วงที่ยกตัว, amp = ระยะแกว่งซ้ายขวา
  const winds = [[132.2, 1.25, 0, 6.6, 0], [144.2, 1.5, -2, 8.6, 0], [151.4, 1.5, -2, 8.6, .9]].map(([x, r, y0, y1, amp]) => ({ x, bx: x, r, y0, y1, amp }));
  // เสาป้ายทุกคู่ [x กลาง, ระยะจากกลางถึงเสา, พื้นที่ปัก]: เสาต้องอยู่บนพื้นจริง (ชุดทดสอบ solid)
  const posts = [[93.2, 1.9, 0], [69.3, 1.05, 0], [136.6, 1.7, 4.2], [185, 5.9, 0], [110.1, 4.9, 0]];
  const ease = { thorn: false, wind: false }; // ตัวช่วยเมื่อพลาดจุดเดิม 2 ครั้ง (ตั้งค่าโดย level1.js)
  const gateX = { dummy: 24, shoot: 28, talk: 48, machine: 96.2, village: 173.4, bubble: 191.5 }, cps = [0, 50.5, 88.6, 105.6, 136, 177, 193.4],
    npcX = { elder: 46, vote: 90.3, kid: 107, guide: 201.1 };
  // มอนสเตอร์: [ชนิด, x, ขอบซ้าย, ขอบขวาของเขตตัวเอง] เขตไม่ทับกัน; app.js ให้ออกมาพร้อมกันไม่เกิน 2 ตัวต่อจอ
  const mons = [['mushroom', 60, 59.4, 61.4], ['bee', 80.1, 79.5, 81], // ทุ่งผลึก: ผึ้งรออยู่ในที่โล่งหลังบันไดเมฆ (ตัวที่บินได้ต้องอยู่พ้นแท่น ดู fly.js)
    ['mushroom', 83.8, 82.9, 84.5], ['bee', 86.9, 85.6, 87.8], // ก่อนถึงกระดานโหวต
    ['mushroom', 110.6, 109.6, 112], ['bee', 115.5, 114.6, 116.6], // ลานหน้าหมู่บ้าน
    ['mushroom', 124.8, 123.6, 125.9], // ระหว่างแปลงหนาม
    ['bee', 167, 166.2, 168], ['chief', 169.6, 165.8, 172.2]], VILLAGE = 4; // ลงจากหุบเขา แล้วประตูหมู่บ้าน
  // ชาวเห็ดที่ยืนดูกระดานข่าว: โดนคำสาปเมื่อเลือกใบประกาศผิด
  const extras = [['mushroom', 179.2], ['mushroom', 190.1]];
  const heals = [[79.2, .95], [116.8, .95], [160, 5.15]];
  const VOTES = [[55, 2.8], [67, 4.95], [80.7, 7.65]],
    behind = (x, r) => VOTES.some(v => Math.abs(v[0] - x) < r); // ใบโหวต 3 ใบ และเว้นดอกไม้ใหญ่กับต้นไม้ด้านหลังให้อ่านง่าย
  // ดาวทั้งหมดของด่าน [x, y]: ลำดับต้องคงเดิม เพราะบันทึกของผู้เล่นอ้างตามลำดับ (Save.star)
  const stars = [],
    arc = (x0, y0, x1, y1, h, n) => {
      for (let i = 0; i < n; i++) { const k = i / (n - 1); stars.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + S(k * PI) * h]); } };
  arc(7.6, 2.1, 10, 2.1, 0, 3); arc(13.2, 1.4, 17.8, 1.4, 1.5, 5); arc(38, 2.2, 43, 2.2, .3, 4); arc(51.8, .9, 53, 1.8, .1, 2);
  arc(57.8, .9, 61.8, .9, .8, 4); arc(63.5, 2.4, 64.9, 4.2, .2, 4);
  arc(73.1, 3.7, 75.05, 5.3, .5, 3); arc(76.9, 6.4, 78.8, 7.8, .3, 2); arc(97.8, .9, 103.2, .9, .4, 6); arc(109.4, 3.5, 111.2, 4.3, .3, 3);
  arc(122, 2.7, 124.8, .9, .2, 3);
  arc(132.2, 2, 132.2, 5.6, 0, 4); arc(144.2, 5.6, 144.2, 8, 0, 3); arc(147, 8.6, 149, 8, 0, 3); arc(153.6, 8, 157, 6.4, .2, 3);
  const topOf = x => grounds.reduce((t, g) => x > g[0] - .15 && x < g[1] + .15 ? Math.max(t, g[2]) : t, -99);
  const inst = (p, ge, m, list) => { const o = new T.InstancedMesh(ge, typeof m === 'string' ? mat(m) : m, list.length), d = new T.Object3D();
    list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.scale.set(q[3], q[4] || q[3], q[5] || q[3]); d.rotation.set(q[6] || 0, q[7] || 0, q[8] || 0);
      d.updateMatrix(); o.setMatrixAt(i, d.matrix); });
    o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const sph = new T.SphereGeometry(1, 16, 12); const sway = [];
  const stem = (p, h, r) => tube(p, [[0, 0, 0], [h * .04, h * .5, 0], [0, h, 0]], r, '#4dba58');
  function daisy(p, x, z, h, r, col) { const g = G(p, x, 0, z); stem(g, h, r * .11); Cast.leaf(g, r * .95, 0, h * .3, 0, 0, .4, -1.05);
    Cast.leaf(g, r * .85, 0, h * .45, 0, 0, -.4, 1.05); const f = G(g, 0, h, r * .1); f.rotation.x = -.12;
    for (let i = 0; i < 12; i++) puff(f, [[0, .25], [-.2, .6], [-.17, .95], [0, 1.05], [.17, .95], [.2, .6]], .04, .06, col, 0, 0, 0, .1, 0,
      i / 12 * PI * 2).scale.setScalar(r);
    B(f, r * .42, '#ffc21c', 0, 0, r * .08, 1, 1, .6); sway.push([g, x]); return Clay.bake(g); }
  function tulip(p, x, z, h, r, col) { const g = G(p, x, 0, z); stem(g, h, r * .13); Cast.leaf(g, h * .55, 0, 0, .05, 0, .3, -.35, '#3fae50');
    Cast.leaf(g, h * .45, 0, 0, .05, 0, -.3, .4, '#3fae50'); const f = G(g, 0, h, 0);
    lathe(f, [[0, -.1], [.55, .05], [.72, .5], [.55, 1.0], [.45, 1.15], [.35, 1.0]], mat(col, { two: 1 })).scale.setScalar(r);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, q = G(f, S(a) * r * .5, r * .55, C(a) * r * .5); q.rotation.y = a;
      puff(q, [[-.32, -.5], [-.36, .2], [0, .82], [.36, .2], [.32, -.5]], .05, .08, col, 0, 0, 0, .06).scale.setScalar(r); }
    sway.push([g, x]); return Clay.bake(g); }
  const cloud = (p, x, y, z, s) => { const g = G(p, x, y, z), m = mat('#ffffff', { rough: 1, glow: .16 });
    [[0, 0, 0, 1], [-1, -.15, 0, .72], [1.05, -.12, 0, .75], [.45, .45, -.1, .75], [-.45, .35, .1, .65], [1.75, -.35, 0, .45],
      [-1.65, -.35, 0, .42]].forEach(q => { const b = B(g, q[3], m, q[0], q[1], q[2], 1, .85, .8); b.castShadow = b.receiveShadow = false; });
    g.scale.setScalar(s); return Clay.bake(g); };
  function tree(p, x, z, s, col) { const g = G(p, x, 0, z); lathe(g, [[.3, 0], [.2, .4], [.17, 1.3]], '#b0764a');
    [[0, 1.9, 0, .85], [-.55, 1.6, .15, .55], [.58, 1.65, .1, .55], [.1, 2.5, -.05, .55]].forEach(q => B(g, q[3], col, q[0], q[1], q[2]));
    [[-.3, 2.1, .75], [.35, 1.7, .72], [.05, 2.55, .5]].forEach(q => B(g, .12, '#ff5f7f', ...q)); Clay.bake(g).scale.setScalar(s); }
  function ground(p, x0, x1, top) {
    const w = x1 - x0, g = G(p, (x0 + x1) / 2, 0, 0),
      dt = canvas(512, 512,
        c => { c.fillStyle = '#e0a064'; c.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 26; i++) { c.fillStyle = ['#d18d50', '#edb77c', '#c98348'][i % 3]; c.beginPath();
            c.ellipse((i * 137) % 512, (i * 211) % 512, 22 + i % 4 * 8, 15 + i % 3 * 6, i, 0, 7); c.fill(); } });
    dt.wrapS = dt.wrapT = T.RepeatWrapping; dt.repeat.set(.22, .22);
    const ex = (h, d, b, y, m, z) => {
      const s = new T.Shape(Clay.rrect(w - b * 2, h - b * 2, Math.min(.25, h / 2 - b - .001)).map(q => new T.Vector2(...q))),
        e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4 });
      const o = put(g, e, m, 0, y, z); return o; };
    ex(5 + top, 6.4, .1, top - 2.65 - top / 2, new T.MeshStandardMaterial({ map: dt, roughness: .85 }), -5.2); ex(.5, 6.6, .12, top - .25, '#66d04f', -5.3);
    const n = Math.round(w / .52), fr = [];
    for (let i = 0; i <= n; i++) fr.push([x0 + .2 + i * (w - .4) / n, top - .44 - (i % 3) * .05, 1.3, .3, .3 + (i % 3) * .07, .16]);
    inst(p, sph, '#66d04f', fr);
    const lane = put(g, new T.PlaneGeometry(w - .5, 1.5), new T.MeshStandardMaterial({ color: '#a5ea74', roughness: .9, transparent: true, opacity: .75 }), 0,
      top + .006, .1, -PI / 2);
    lane.castShadow = false;
    const tf = [], fl = [[], [], []];
    for (let i = 0; i < w * 2.4; i++) { const x = x0 + .4 + (i * 1.618 * 1.7) % (w - .8), z = i % 4 === 0 ? 1.1 : -1.1 - (i * .77) % 3.6;
      for (const r of [-.45, 0, .45]) tf.push([x + r * .1, top + .13, z, .035, .17 - Math.abs(r) * .08, .035, 0, 0, -r]);
      if (i % 3 === 0) fl[i % 9 / 3].push([x + .3, top + .12, z - .1, .1, .1, .1]); }
    inst(p, sph, '#3fbf4c', tf); ['#ff8fbd', '#ffffff', '#ffd23f'].forEach((c, i) => fl[i].length && inst(p, sph, c, fl[i]));
  }
  function stump(p, x0, x1, top) { const w = (x1 - x0) / 2, g = G(p, (x0 + x1) / 2, 0, -.25);
    lathe(g, [[w + .32, 0], [w + .1, .16], [w - .04, .5], [w - .02, top - .16], [w + .02, top - .06], [w - .06, top]], '#b0764a');
    lathe(g, [[w - .05, top - .01], [w - .1, top + .015], [0, top + .015]], '#f3d3a0');
    for (const r of [.34, .62, .86]) tor(g, w * r, .028, '#d9a869', 0, top + .015, 0, PI / 2);
    for (let i = 0; i < 9; i++) { const a = .3 + i * .33; cap(g, .035, .62, '#8f5b36', C(a) * (w - .02), .62, S(a) * (w - .02)); }
    for (const [a, s] of [[2.2, .26], [2.55, .18], [.75, .2]]) { const x = C(a) * (w + .2), z = S(a) * (w + .2); cap(g, s * .35, s, '#fff1d8', x, s * .6, z);
      B(g, s, '#ff7fb8', x, s * 1.35, z, 1, .6, 1); }
    Clay.bake(g).scale.set(1, 1, .8); }
  function build(scene) {
    const p = new T.Group(); scene.add(p); grounds.forEach(g => stumps.includes(g) ? stump(p, ...g) : ground(p, ...g));
    // แท่นดอกไม้
    const LG = '#58cf5c', LY = '#ffb43c', padM = pads.map(([x, y, w, col, bounce, kind]) => { const g = G(p, x, 0, 0);
      if (kind === 'move' || kind === 'cloud' || kind === 'lift') { const h = G(g, 0, y, 0), m = mat('#ffffff', { rough: 1, glow: .16 });
        [[-.72, -.3, 0, .42], [.72, -.3, 0, .42], [0, -.36, .1, .55], [-.35, -.3, -.4, .4], [.38, -.3, -.4, .4]].forEach(q => B(h, q[3], m, q[0], q[1], q[2],
          1, .72, .9));
        puff(h, rrect(1.9, 1.15, .3), .08, .06, kind === 'move' ? '#ffd23f' : kind === 'lift' ? '#ffb0d2' : '#cfe6ff', 0, -.1, 0, -PI / 2, 0, 0, false);
        Clay.bake(h);
        if (kind !== 'cloud') for (const d of [-1,
          1]) puff(h, [[.1, .16], [.42, 0], [.1, -.16]].map(q => [q[0] * d, q[1]]), .03, .02, '#e8337a', d * .3, .0, .1, -PI / 2, 0,
            kind === 'lift' ? PI / 2 : 0, false);
        h.scale.set(w, kind === 'cloud' ? .75 : 1, w * .85); h.g = g; return h; }
      if (kind === 'leaf') {
        const h = G(g, 0, y, 0), m = new T.MeshStandardMaterial({ color: LG, roughness: .6 }),
          pts = Array.from({ length: 25 }, (_, i) => { const a = -PI / 2 + .3 + i / 24 * (PI * 2 - .6); return [C(a), S(a)]; });
        puff(h, [[0, -.25], ...pts], .06, .05, m, 0, -.08, 0, -PI / 2, 0, 0, false);
        for (let i = 0; i < 5; i++) { const a = PI / 2 + (i - 2) * .75;
          cap(h, .025, .7, '#2f9e45', C(a) * .42, .02, -S(a) * .42, 0, a - PI / 2, PI / 2).rotation.set(0, a, PI / 2); }
        h.scale.set(w, 1, w * .85); h.g = g; h.m = m; return h; }
      if (!bounce) { tube(g, [[0, 0, -.35], [.1, y * .5, -.35], [0, y - .1, -.1]], .13, '#4dba58'); Cast.leaf(g, .75, .05, y * .4, -.3, 0, .3, -1.1); }
      const h = G(g, 0, y, 0);
      for (let i = 0; i < 12; i++) puff(h, [[0, .3], [-.24, .7], [-.2, 1.0], [0, 1.08], [.2, 1.0], [.24, .7]], .04, .08, col, 0, -.12, 0, PI / 2 + .18, 0,
        0).rotation.set(PI / 2 + (
        bounce ? -.07 : .16),
        0, i / 12 * PI * 2, 'XYZ');
      const disc = B(h, w * .72, bounce ? '#ffe98a' : '#fff3c9', 0, -.1, 0, 1, .16, .85); Clay.bake(h); h.scale.set(w, 1, w * .85); return h; });
    // เนินเขาหลายชั้น
    const hill = (z, y, col, n, r, sp, o, hh) => inst(p, new T.SphereGeometry(1, 40, 24), mat(col, { rough: 1 }),
      Array.from({ length: n },
        (_, i) => [-30 + o + i * sp, y - (i * 37 % 10) * .12, z, r * (1 + (i * 53 % 10) * .04), r * (hh + (i * 29 % 10) * .012), r * .6])).castShadow = false;
    hill(-13, -2.2, '#7fdc6f', 24, 9, 13, 0, .38); hill(-24, -2.4, '#8fe09a', 18, 14, 18, 6, .3); hill(-40, -3, '#a5e6cf', 12, 21, 26, 0, .27);
    const bed = put(p, new T.PlaneGeometry(440, 60), mat('#7fdc6f', { rough: 1 }), 125, -1.6, -32, -PI / 2); bed.castShadow = false;
    // ดอกไม้ยักษ์กลางฉาก
    const FC = ['#ffb0d2', '#ff9a3c', '#ffffff', '#ff6f91', '#e3d2ff', '#ffc22e', '#ff6458', '#b98bff'];
    for (let i = 0; i < 44; i++) { const x = -9 + i * 5.6 + (i * 37 % 10) * .16, z = -4.5 - (i * 53 % 10) * .34;
      if (behind(x, 2.8) || x > 89 && x < 96.5 || x > 178.5 && x < 191.5 && z > -6 || (x > 104 && x < 140 || x > 157 && x < 175) && z > -6.8 ||
        x > 193 && x < 201.5) continue;
      (i % 2 ? tulip : daisy)(p, x, z, 3.7 + (i * 29 % 10) * .25, i % 2 ? 1.05 + (i % 3) * .06 : 1.1 + (i % 4) * .1, FC[i * 3 % 8]); }
    for (let i = 0; i < 23; i++) if (!behind(-11 + i * 11.2, 3)) tree(p, -11 + i * 11.2, -8.6 - (i % 3) * .9, 1.3 + (i % 3) * .2,
      i % 2 ? '#47c46a' : '#6fd35c');
    // ปราสาทบนเกาะลอย + สายรุ้ง + เมฆ
    const is = G(p, 13, 4.6, -30); lathe(is, [[0, -5], [1.4, -3.6], [3.4, -1.8], [5, -.4], [5.2, 0]], '#c79bdc');
    lathe(is, [[5.3, -.4], [5.4, .1], [4.6, .4], [0, .5]], '#86dc80');
    const tw = (x, z, r, h, col) => { lathe(is, [[r * 1.1, .3], [r, .8], [r, h], [r * 1.15, h + .1]], '#fff3e6', x, 0, z);
      lathe(is, [[r * 1.45, h], [r * .7, h + r * 1.5], [0, h + r * 3.4]], col, x, 0, z); B(is, r * .2, GOLD, x, h + r * 3.5, z);
      B(is, r * .3, '#6fa8f0', x, h * .72, z + r * .9, .8, 1.3, .4); },
      GOLD = '#ffc933';
    tw(-2.3, 0, .8, 2.8, '#ff7fb0'); tw(2.3, 0, .8, 3, '#5f9dff'); tw(0, -.4, 1.35, 4.2, '#9f7cff'); B(is, .7, '#b0764a', 0, .9, 1, .8, 1.2, .3);
    Clay.bake(is).scale.setScalar(.58);
    const sky = G(p);
    ['#ff8a9a', '#ffbf7a', '#ffee8a', '#9fe8a0', '#8fcaff', '#c3a8ff'].forEach((c, i) => {
      const m = put(sky, new T.TorusGeometry(14.5 - i * .75, .4, 8, 70, PI),
        new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, fog: false, depthWrite: false }), -5, -5, -46);
      m.castShadow = false; });
    const cl = [[-13, 7.4, -28, 1.35], [4, 8.6, -34, 1.2], [25, 7.2, -30, 1.4], [38, 8.8, -36, 1.25], [52, 7.4, -28, 1.35], [-3, 5.6, -21, .55],
      [32, 5.2, -21, .6], [66, 8, -32, 1.4]].map(q => cloud(sky, ...q));
    // ป้ายลูกศร
    for (const x of [2.2, 87, 119.4, 175.6]) { const s = G(p, x, 0, -.95); cap(s, .09, .9, '#b0764a', 0, .5, 0);
      puff(s, [[-.7, .3], [.45, .3], [.85, 0], [.45, -.3], [-.7, -.3]], .1, .06, '#eeb06c', 0, 1.25, .05, 0, 0, .04, false);
      puff(s, [[-.35, .07], [.15, .07], [.15, .18], [.42, 0], [.15, -.18], [.15, -.07], [-.35, -.07]], .03, .02, '#fffbe8', 0, 1.25, .15, 0, 0, .04, false); }
    for (const [a, b] of gaps) {
      const w = put(p, new T.BoxGeometry(b - a + .2, 5, 6.3),
        new T.MeshStandardMaterial({ color: '#4fc3ff', roughness: .15, transparent: true, opacity: .92 }), (a + b) / 2, -3.7, -2.05);
      w.castShadow = false; }
    // ป้าย/จอที่วาดข้อความ: วาดซ้ำได้เมื่อฟอนต์โหลดเสร็จ
    const { boards, board, txt, panel, button } = Signs();
    function fruit(par, kind, s, x, y, z) {
      const g = G(par, x, y, z), half = r => Array.from({ length: 15 }, (_, i) => { const a = PI + i / 14 * PI; return [C(a) * r, S(a) * r]; });
      if (kind === 'orange') { B(g, .46, mat('#ff9a2e', { rough: .4 }), 0, 0, 0, 1, .94, 1); cap(g, .035, .1, '#7a5230', 0, .47, 0);
        Cast.leaf(g, .36, 0, .46, .05, .2, 0, -1.1); }
      if (kind === 'melon') {
        [[.6, '#3aa84c', .2, .2], [.52, '#eafbd0', .26, .225], [.45, '#ff4f6a', .32, .25]].forEach(([r, c, d, y]) => puff(g, half(r), d, .02, c, 0, y, 0, 0,
          0, 0, false));
        /* แต่ละชั้นนูนไม่เท่ากัน ไม่งั้นผิวซ้อนกันพอดีแล้วกระพริบ */ for (let i = 0; i < 5; i++) { const a = PI + (i + .5) / 5 * PI;
          B(g, .035, '#4a2c3e', C(a) * .27, .23 + S(a) * .27, .185, .8, 1.3, .5); }
        g.children[0].parent.rotation.z = .12; }
      if (kind === 'mango') { B(g, .44, mat('#ffbe2e', { rough: .4 }), 0, 0, 0, .84, 1.1, .8).rotation.z = -.4;
        B(g, .3, '#ff9a4a', .13, .2, .06, .8, .85, .95); cap(g, .03, .08, '#7a5230', .2, .5, 0); Cast.leaf(g, .4, .2, .48, .03, .2, 0, -1.2); }
      if (kind === 'heart') { const hp = [[0, -.5], [-.42, -.1], [-.46, .25], [-.2, .42], [0, .22], [.2, .42], [.46, .25], [.42, -.1]];
        puff(g, hp.map(q => [q[0] * 1.22, q[1] * 1.2 - .01]), .06, .05, mat('#ffffff', { glow: .3 }), 0, 0, -.12);
        puff(g, hp, .16, .13, mat('#ff1f3d', { rough: .3, glow: .12 }), 0, 0, 0); B(g, .07, '#ffc2cb', -.24, .2, .27, 1.3, 1, .4); }
      Clay.bakeVC(g).scale.setScalar(s); return g;
    }
    // ── ผลโหวตผลไม้ 3 ก้อน ──
    const gems = VOTES.map(([x, y], i) => { const v = Content.votes[i], g = G(p, x, y, 0), f = fruit(g, v.id, .95, 0, -.12, .1);
      glow(g, 2.3, v.col, 0, 0, -.35, .6); puff(g, Clay.rrect(2.15, 2.5, .16), .03, .05, '#fffaf0', 0, .42, -.3, 0, 0, 0, false);
      board(g, 2.1, 1, 0, 1.08, .1, (c, w, h) => { txt(c, `โหวต${v.name}`, w / 2, 54, 76, '#4a2c6e'); txt(c, `${v.n} คน`, w / 2, 144, 84, '#d8326e'); });
      g.f = f; return g; });
    const healM = heals.map(([x, y]) => { const g = G(p, x, y - .19, 0); fruit(g, 'heart', 1, 0, 0, 0); glow(g, 2.3, '#ff8aa0', 0, 0, -.35, .7);
      board(g, .9, .5, .52, .56, .4, (c, w, h) => txt(c, '+1', w / 2, h / 2 + 4, 84, '#ffffff', '#c4102c')); g.scale.setScalar(.55); return g; });
    // ── ประตูแสงกั้นทาง ──
    const gates = Object.entries(gateX).map(([id, x]) => { const g = G(p, x, 0, 0);
      for (const z of [-1.5, 1.35]) { lathe(g, [[.32, 0], [.24, .2], [.18, 1.4], [.26, 1.6], [0, 1.65]], '#fff1f8', 0, 0, z);
        crystal(g, .42, '#5fc8ff', 0, 2.05, z);
        if (z > 0) g.children.slice(-2).forEach((o, i) => { o.scale.multiplyScalar(.5); if (i) o.position.y = 1.02; }); }
      Clay.bake(g); const wall = G(g), m = new T.MeshBasicMaterial({ color: '#8fd8ff', transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide });
      const q = put(wall, new T.BoxGeometry(.14, 5.4, 2.7), m, 0, 2.7, -.05); q.castShadow = q.receiveShadow = false;
      for (let i = 0; i < 5; i++) { const s = star(wall, .2, mat('#ffffff', { glow: .5 }), 0, .6 + i * .95, .5 - (i % 2)); s.rotation.y = .5; }
      return { id, x, open: false, wall, k: 1 }; });
    const openGate = (id, now) => { const g = gates.find(g => g.id === id); g.open = true; if (now) { g.k = 0; g.wall.visible = false; } };
    // ── ลานฝึก: วงแสง หุ่นฝึก เป้า ม่านฟองสบู่ ──
    const ring = G(p, 4, 0, 0); [[.95, '#ffd23f'], [.62, '#ffffff']].forEach(([r, c]) => tor(ring, r, .06, mat(c, { glow: .5 }), 0, .06, 0, PI / 2));
    glow(ring, 2.6, '#ffe98a', 0, .7, -.2, .6);
    const dummy = G(p, 22, 0, 0);
    { cap(dummy, .09, .9, '#b0764a', 0, .45, 0); cap(dummy, .08, 1.0, '#b0764a', 0, .95, 0, 0, 0, PI / 2); B(dummy, .42, '#f3cf86', 0, .95, 0, 1, 1.1, .8);
      B(dummy, .34, '#f7dc9e', 0, 1.62, 0); tor(dummy, .36, .07, '#ff7fb0', 0, 1.3, 0, PI / 2); Clay.bakeVC(dummy);
      const f = Clay.face(dummy, .34, 0, 1.62, 0, 1, 1, 1, { s: 36, gap: 1.4, dy: 8 }); f.mood('cute'); }
    const target = G(p, 29.4, 0, 0);
    { cap(target, .08, .7, '#b0764a', 0, .3, -.1); const t = G(target, 0, 1.0, 0); t.rotation.y = -.75;
      [[.72, '#ff6f91', 0], [.52, '#ffffff', .05], [.32, '#5fc8ff', .1], [.14, '#ffd23f', .15]].forEach(([r, c, z]) => put(t,
        new T.CylinderGeometry(r, r, .16, 36), c, 0, 0, z, PI / 2)); }
    // ม่านฟองสบู่ในลานฝึก 2 จุด: กลิ้งทะลุ และพุ่งกลางอากาศเหนือน้ำ
    const curtains = [31.2, 40.5].map(x => G(p, x, 0, 0)),
      foam = curtains.flatMap(cg => Array.from({ length: 22 },
        (_, i) => {
          const b = B(cg, .24 + (i % 3) * .07, mat(['#aee8ff', '#ffd0ea', '#e4d8ff'][i % 3], { op: .7, rough: .1, glow: .15 }), (i % 3 - 1) * .3, i * .26,
            ((i * 7) % 5 - 2) * .4);
          return b; }));
    // ── กระดานผลโหวตและสะพาน ──
    const mc = G(p, 93.2, 0, -1.2); for (const d of [-1.9, 1.9]) { cap(mc, .13, 4.4, '#b0764a', d, 2.3, -.12); B(mc, .24, '#ffd23f', d, 4.95, -.12); }
    puff(mc, Clay.rrect(4.7, 2.8, .3), .16, .08, '#e09a5c', 0, 3.6, 0, 0, 0, 0, false); cap(mc, .1, 1.3, '#b0764a', 0, .9, -.05);
    lathe(mc, [[.6, 0], [.55, .12], [.2, .2], [0, .22]], '#c98348'); Clay.bake(mc);
    const sumBtn = button(mc, 2.4, 1.88, 'ประมวลผล'), screen = board(mc, 4.5, 2.6, 0, 3.6, .3, () => { }); let grow = -1, have = [false, false, false];
    const paint = k => screen.draw((c, w, h) => { panel(c, w, h, '#fffaf0', '#fffaf0'); const done = k >= 1;
      Content.votes.forEach((v, i) => { const x = w * (i + .5) / 3, y0 = h - 84, H = 235 * v.n / 8 * Math.max(0, Math.min(1, k * 1.3));
        if (k >= 0) { c.fillStyle = done && i !== 1 ? '#d9d0e6' : v.col; c.beginPath(); c.roundRect(x - 62, y0 - H, 124, H + 1, [18, 18, 0, 0]); c.fill();
          if (k > .8) txt(c, `${v.n} คน`, x, y0 - H - 34, 54, '#4a2c6e'); } else txt(c, have[i] ? `${v.n} คน` : '?', x, h / 2 + 10, have[i] ? 88 : 150,
            have[i] ? '#4a2c6e' : '#cdbfe6');
        txt(c, `โหวต${v.name}`, x, h - 46, 50, '#4a2c6e'); });
      txt(c, done ? Content.boardTop : k >= 0 ? Content.boardWork : 'ใครชอบผลไม้อะไร?', w / 2, 62, 56, done ? '#d8326e' : '#7a4fd0'); });
    const topCrown = Cast.crown(mc, .5, 0, 5.72, 0); topCrown.visible = false; paint(-1);
    const slots = Content.votes.map((v, i) => { const f = fruit(mc, v.id, .55, (i - 1) * 1.45, 5.3, 0); f.visible = false; return f; });
    const machine = { x: 93.2, btn: sumBtn, set(i) { have[i] = true; slots[i].visible = true; paint(-1); }, run() { grow = 0; }, crown: topCrown,
      get done() { return grow >= 1; }, finish() { grow = 1; paint(1); topCrown.visible = true; } };
    // โต๊ะงานเลี้ยงแตงโม: ขึ้นหลังลุงเห็ดรู้ผลสรุป ให้เห็นว่านำสารสนเทศไปใช้จริง
    const feast = G(p, 95.2, 0, -.95);
    { cap(feast, .12, .62, '#b0764a', 0, .34, 0); lathe(feast, [[.42, 0], [.38, .08], [.12, .16], [0, .17]], '#c98348');
      lathe(feast, [[0, .84], [.86, .84], [.9, .76], [.86, .5], [.8, .5], [.8, .66], [0, .68]], '#fff6fb');
      for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; B(feast, .11, '#ff9ac0', C(a) * .86, .52, S(a) * .86, 1, .8, 1); }
      const whole = G(feast, -.32, 1.18, -.2); B(whole, .42, '#3aa84c', 0, 0, 0, 1.15, .95, 1);
      for (let i = 0; i < 4; i++) tor(whole, .43, .03, '#1f7a38', 0, 0, 0, 0, i * PI / 4).scale.set(1.12, .95, 1); Clay.bake(feast);
      fruit(feast, 'melon', .62, .3, 1.02, .3); fruit(feast, 'melon', .5, -.42, .96, .52); }
    let fk = 0; feast.name = 'feast'; feast.visible = false; feast.show = now => { feast.visible = true; fk = now ? 1 : .01; feast.scale.setScalar(fk); };
    const BC = ['#ff8a9a', '#ffbf7a', '#ffe06a', '#8fe39a', '#7fc6ff', '#b99cff'],
      planks = Array.from({ length: 12 },
        (_, i) => { const m = put(p, new T.BoxGeometry(.54, .22, 2.6), mat(BC[i % 6], { rough: .25, glow: .12 }), 97.3 + i * .583, -.12, -.1);
          m.visible = false; return m; });
    let bk = -1;
    const openBridge = now => { if (bk >= 0) return; grounds.push(bridge); bk = now ? 9 : 0; planks.forEach(m => m.visible = true); };
    // ── หมู่บ้านเห็ด ──
    const house = (x, z, s, col) => { const g = G(p, x, 0, z); lathe(g, [[1.05, 0], [1.1, .3], [.92, 1.5], [.8, 1.9]], '#fff1d8');
      lathe(g, [[.8, 1.75], [1.75, 1.6], [1.95, 1.85], [1.6, 2.75], [.85, 3.35], [0, 3.5]], col);
      [[0, 2.75, 1.42, .3], [-.95, 2.5, 1.2, .22], [1.0, 2.35, 1.25, .25], [.45, 3.2, .75, .18]].forEach(q => B(g, q[3], '#ffffff', q[0], q[1], q[2], 1, .9,
        .45));
      puff(g, [[-.34, 0], [-.34, .6], [0, .98], [.34, .6], [.34, 0]], .06, .05, '#b0764a', -.2, .05, .98, 0, 0, 0, false); B(g, .06, '#ffd23f', .03, .5, 1.13);
      for (const [a, y] of [[.62, 1.1]]) { B(g, .24, '#8fdcff', a, y, .78, 1, 1, .4); tor(g, .25, .05, '#b0764a', a, y, .84, 0, .5); }
      cap(g, .16, .5, '#ffb27a', .9, 3.1, -.3); Clay.bake(g).scale.setScalar(s); };
    [[106.4, -3.7, 1.0, '#ff7f8f'], [111.8, -4.0, 1.2, '#9f86ff'], [116.6, -4.4, .95, '#5fc8ff'], [165.8, -4.0, 1.05, '#ffa23c'],
      [171.4, -4.1, 1.2, '#ff7fb8']].forEach(q => house(...q));
    { const m = mat('#ffffff');
      for (let i = 0; i < 16; i++) { const x = 105.5 + i * .62, y = 4.6 - S(i / 15 * PI) * .7;
        puff(p, [[-.2, .2], [.2, .2], [0, -.25]], .02, .02, BC[i % 6], x, y, -2.6, 0, 0, 0, false); }
      for (const x of [105.2, 115]) cap(p, .07, 4.4, m, x, 2.3, -2.6); }
    // ── เห็ดยักษ์หลังแปลงหนาม ──
    {
      const shroom = (x, z, s, h, col) => { const g = G(p, x, 0, z); lathe(g, [[.34, 0], [.24, .3], [.2, h]], '#fff1d8');
        lathe(g, [[0, h - .02], [.7, h - .08], [.92, h + .05], [.78, h + .5], [.42, h + .82], [0, h + .92]], col);
        [[.2, .62, .55], [-.45, .42, .6], [.62, .3, .52], [-.05, .25, .85]].forEach(q => B(g, .13, '#ffffff', q[0], h + q[1], q[2], 1, .9, .5));
        Clay.bake(g).scale.setScalar(s); };
      [[120.8, -4.6, 1.5, 1.9, '#9f86ff'], [122.8, -3.3, .75, .9, '#ff9a3c'], [127, -4.8, 1.45, 2.0, '#ff7fb8'],
        [129.2, -3.1, .7, .9, '#5fc8ff']].forEach(q => shroom(...q)); }
    // ── ป้ายชื่อช่วง และหนามผลึก ──
    const sign = (x, y, z, w, s, bg) => { puff(p, rrect(w, .86, .3), .1, .07, bg, x, y, z, 0, 0, 0, false);
      board(p, w - .1, .8, x, y, z + .28, (c, W2, H2) => txt(c, s, W2 / 2, H2 / 2 + 5, 92, '#ffffff')); };
    const bedM = beds.map(b => { const base = G(p, b.x, 0, 0), n = Math.round(b.w * 2 / .5);
      put(base, new T.PlaneGeometry(b.w * 2 + .3, 1.7), new T.MeshStandardMaterial({ color: '#6a4fb0', roughness: .9 }), 0, .012, .1,
        -PI / 2).castShadow = false;
      const g = G(base);
      for (let i = 0; i <= n; i++) for (const z of [-.42, .12,
        .62]) lathe(g, [[.23, 0], [.19, .35], [0, 1.45 - (i + (z > 0)) % 2 * .25]], z > .5 ? '#ff5f9a' : z > 0 ? '#ff3f7f' : '#d63a86',
          -b.w + i * b.w * 2 / n, 0, z);
      Clay.bakeVC(g); return g; });
    // ── ลำลม: แถบแสงกับกลีบดอกไม้ลอยขึ้น ──
    const windM = winds.map(w => {
      const g = G(p, w.x, 0, 0), h = w.y1 - w.y0 + .8,
        col = put(g, new T.CylinderGeometry(w.r, w.r * .8, h, 28, 1, true),
          new T.MeshBasicMaterial({ color: '#ffffff',
            map: canvas(8, 128,
              c => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.35, 'rgba(255,255,255,.55)');
                q.addColorStop(1, 'rgba(180,240,255,1)'); c.fillStyle = q; c.fillRect(0, 0, 8, 128); }),
            transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide }),
          0, w.y0 + h / 2, 0);
      col.castShadow = col.receiveShadow = false;
      const m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .75, depthWrite: false }),
        bits = Array.from({ length: 16 },
          (_, i) => {
            const o = i % 4 === 3 ? B(g, .11, ['#ff9ad0', '#ffd23f', '#7feaff', '#b98bff'][i >> 2], 0, 0, 0, 1.4, .6, .8) :
              i % 4 === 2 ? tor(g, w.r * .75, .035, m, 0, 0, 0, PI / 2) : cap(g, .035, .7, m, 0, 0, 0);
            o.castShadow = o.receiveShadow = false; o.s0 = o.scale.clone(); return o; });
      return { w, g, h, col, bits }; });
    { const s = G(p, 136.6, 4.2, -2); for (const d of [-1.7, 1.7]) cap(s, .1, 3.3, '#b0764a', d, 1.7, 0); Clay.bake(s);
      sign(136.6, 7.4, -2, 4.3, 'หุบเขาสายลม', '#2f9fd8'); }
    { const s = G(p, 69.3, 0, -2.4); for (const d of [-1.05, 1.05]) cap(s, .1, 2.3, '#b0764a', d, 1.2, 0); Clay.bake(s);
      sign(69.3, 2.3, -2.4, 2.9, 'บันไดเมฆ', '#e0559a'); }
    // ── กระดานข่าวหมู่บ้าน: คานไม้และป้ายชื่อ ใบประกาศวางโดย level1.js ──
    const news = G(p, 185, 0, -1.25);
    { const g = G(p, 185, 0, -1.25);
      for (const d of [-5.9, 5.9]) { cap(g, .17, 4.9, '#b0764a', d, 2.5, 0); lathe(g, [[.55, 0], [.5, .16], [.22, .26], [0, .28]], '#c98348', d, 0, 0);
        B(g, .28, '#ffd23f', d, 5.15, 0); }
      cap(g, .13, 11.6, '#c98348', 0, 4.75, 0, 0, 0, PI / 2); puff(news, Clay.rrect(5.4, .82, .3), .12, .08, '#7a4fd0', 0, 5.0, .1, 0, 0, 0, false);
      for (let i = 0; i < 12; i++) if (Math.abs(i - 5.5) > 2.6) puff(g, [[-.2, .2], [.2, .2], [0, -.25]], .02, .02, BC[i % 6], -5.2 + i * .95, 4.42, .1, 0, 0,
        0, false);
      Clay.bake(g); board(news, 5.3, .8, 0, 5.0, .36, (c, w, h) => txt(c, 'กระดานข่าวหมู่บ้าน', w / 2, h / 2 + 5, 92, '#ffffff')); }
    // ── จุดพักก่อนบอส: ป้ายทบทวน ──
    puff(p, Clay.rrect(6.6, 3.1, .35), .14, .08, '#eeb06c', 197.4, 3.0, -2.3, 0, 0, 0, false);
    for (const d of [-2.4, 2.4]) cap(p, .13, 1.6, '#b0764a', 197.4 + d, .8, -2.35);
    board(p, 6.4, 2.9, 197.4, 3.0, -2.05,
      (c, w, h) => { panel(c, w, h, '#fffaf0', '#fffaf0'); txt(c, 'ข้อมูลที่ไม่เหมาะสม 3 แบบ', w / 2, 80, 74, '#7a4fd0');
        Content.types.forEach((t, i) => { const y = 210 + i * 130; c.fillStyle = ['#ff7f9f', '#ff9a3c', '#9f7cff'][i]; c.beginPath(); c.arc(150, y, 46, 0, 7);
          c.fill(); txt(c, i + 1, 150, y + 5, 62, '#ffffff'); c.textAlign = 'left'; txt(c, t.short, 230, y + 4, 72, '#4a2c6e'); c.textAlign = 'center'; }); });
    // ── ลานบอส ──
    for (let i = 0; i < 9; i++) { const x = 203 + i * 2.05, h = 1.5 + (i % 3) * .5, g = G(p, x, 0, -4.3 - (i % 2) * .6);
      tube(g, [[0, 0, 0], [.1, h * .5, 0], [0, h, 0]], .1, '#4dba58'); const f = G(g, 0, h, 0); f.rotation.set(1.05, 0, (i % 2 ? -.3 : .3));
      lathe(f, [[0, 0], [.13, .05], [.17, .35], [.34, .62], [.72, .85], [.76, .9], [.6, .84], [.25, .6], [0, .4]],
        mat(['#c77dff', '#ff9a3c', '#ff7fb8'][i % 3], { two: 1 }));
      Clay.bake(g); }
    // ── จุดพัก: ดอกผลึก ──
    const cpM = cps.map((x, i) => { const g = G(p, x, topOf(x), -1.25); if (!i) { g.visible = false; }
      tube(g, [[0, 0, 0], [.12, .8, 0], [0, 1.5, 0]], .09, '#4dba58'); Cast.leaf(g, .7, 0, .3, 0, 0, .3, -1); Cast.leaf(g, .6, 0, .5, 0, 0, -.3, 1);
      const h = G(g, 0, 1.55, 0);
      for (let k = 0; k < 6; k++) { const q = G(h); q.rotation.y = k / 6 * PI * 2;
        puff(q, [[-.18, 0], [-.26, .4], [0, .85], [.26, .4], [.18, 0]], .04, .05, '#8fd8ff', 0, 0, .12, .12); }
      Clay.bake(g); const c = crystal(g, .34, '#ffffff', 0, 2.1, 0), gl = glow(g, 2.4, '#5fe4ff', 0, 2.1, -.2, .15);
      return { x, on: false, used: false, g, c, gl }; });
    let clock = 0;
    const starM = stars.map(([x, y]) => star(p, .2, mat('#ffc91c', { glow: .25, rough: .25 }), x, y, 0));
    const beat = (g, t) => { const k = (t * 1.25) % 1, s = 1 + .16 * Math.max(0, S(k * PI * 5)) * (k < .6 ? 1 : 0); g.children[0].scale.setScalar(s); };
    return {
      beat, news, beds, winds, ease, group: p, gems, heals: healM, stars: starM, gates, openGate, ring, dummy, target, curtains, machine, feast, openBridge,
        cps: cpM, button, board, txt, panel,
      /* ดาวที่เคยเก็บแล้วเป็นสีจาง เก็บซ้ำไม่ได้ */
      markStars(own) {
        starM.forEach((s, i) => { s.own = !!own[i]; s.material = own[i] ? mat('#fff3cf', { op: .34 }) : mat('#ffc91c', { glow: .25, rough: .25 });
          s.castShadow = !own[i]; s.visible = true; s.scale.setScalar(own[i] ? .8 : 1); }); },
      refresh() { boards.forEach(b => b.draw()); },
      tick(t, cx = 0, dt = 0) {
        sway.forEach(([g, x]) => g.rotation.z = S(t * .9 + x) * .025); is.position.x = 13 + cx * .8; is.position.y = 4.6 + S(t * .5) * .3;
        sky.position.x = cx * .85; cl.forEach((c, i) => c.position.x += .0025 * (1 + i % 3));
        gems.forEach((g, i) => { g.f.rotation.y = S(t * 1.6 + i) * .6; g.f.position.y = -.12 + S(t * 2.5 + i) * .08; }); healM.forEach(g => beat(g, t));
        starM.forEach((s, i) => s.rotation.y = t * 2.4 + i * .4);
        padM.forEach((h, i) => { h.scale.y += (1 + (pads[i][4] ? S(t * 5) * .15 : 0) - h.scale.y) * .15; });
        gates.forEach(g => {
          if (g.open && g.k > 0) { g.k = Math.max(0, g.k - dt * 1.8); g.wall.scale.y = Math.max(.01, g.k); if (!g.k) g.wall.visible = false; }
          g.wall.children[0].material.opacity = .36 + S(t * 3) * .08; });
        ring.scale.setScalar(1 + S(t * 5) * .06);
        foam.forEach((b, j) => { const i = j % 22; b.position.y = ((i * .26 + t * .5) % 5.7) - (j > 21 ? .6 : 0);
          b.position.x = (i % 3 - 1) * .3 + S(t * 2 + i) * .1; });
        slots.forEach((f, i) => { f.rotation.y = t * 1.5 + i; f.position.y = 5.36 + S(t * 3 + i) * .05; }); sumBtn.tick(dt);
        if (grow >= 0 && grow < 1) { grow = Math.min(1, grow + dt / 1.5); paint(grow); }
        if (grow >= 1) { topCrown.visible = true; topCrown.position.y = 5.78 + S(t * 3 + 1) * .05; }
        if (fk > 0 && fk < 1) { fk = Math.min(1, fk + dt * 2); feast.scale.setScalar(fk + S(fk * PI) * .25); }
        if (bk >= 0 && bk < 9) { bk += dt * 1.6;
          planks.forEach((m, i) => { const k = Math.max(0, Math.min(1, bk * 2 - i * .16)); m.scale.setScalar(Math.max(.01, k));
            m.position.y = -.12 - (1 - k) * 1.5; }); }
        cpM.forEach(c => { c.c.rotation.y = t * (c.on && !c.used ? 2 : .5);
          c.c.scale.setScalar(c.c.scale.x + ((c.used ? .45 : 1) * (c.s0 = c.s0 || c.c.scale.x) - c.c.scale.x) * .1);
          c.gl.material.opacity += ((c.used ? 0 : c.on ? .95 : .15) - c.gl.material.opacity) * .08; });
      },
      squash(i) { padM[i].scale.y = .35; },
      /* แท่นเลื่อนและแท่นใบไม้: เรียกก่อนคิดฟิสิกส์ทุกเฟรม; ใบไม้สั่น .75 วิแล้วยุบ และงอกใหม่ใน 3 วิ */
      movePads(dt) {
        clock += dt; pads.forEach((q, i) => {
          if (q.mv) { const x = q.mv[0] + S(clock * q.mv[2] + q.mv[3]) * q.mv[1]; q.dx = x - q[0]; q[0] = x; padM[i].g.position.x = x; }
          if (q.ly) { const y = q.ly[0] + S(clock * q.ly[2]) * q.ly[1]; q.dy = y - q[1]; q[1] = y; padM[i].g.position.y = y - q.ly[0]; }
          if (q[5] === 'leaf') { const h = padM[i]; if (q.k > 0) q.k += dt; if (q.k > 3) { q.k = 0; q.off = false; } else q.off = q.k > .75;
            h.m.color.set(q.k ? LY : LG); h.g.rotation.z = q.k && !q.off ? S(q.k * 55) * .06 : 0;
            const y = q.off ? q.k > 2.6 ? -2 * (3 - q.k) / .4 : -(q.k - .75) * 5 : 0; h.g.position.y = Math.max(-2, y);
            h.g.visible = !(q.off && q.k > 1.2 && q.k < 2.6); }
        });
        // หนาม: หด > โผล่ปลายเตือน .25 วิ > ยื่น วนไป
        beds.forEach((b, i) => { const off = ease.thorn ? b.off + .5 : b.off; b.c += dt; if (b.c > off + b.on) b.c -= off + b.on;
          b.hot = b.c > off + .04 && b.c < off + b.on - .04; b.pop = b.hot && !b.was; b.was = b.hot;
          b.k += ((b.c > off ? 1 : b.c > off - .25 ? .16 : 0) - b.k) * Math.min(1, dt * 22); bedM[i].position.y = -1.55 * (1 - b.k) - .02;
          bedM[i].visible = b.k > .02; });
        windM.forEach(({ w, g, h, bits }) => { w.x = w.bx + S(clock * (ease.wind ? .5 : .85)) * w.amp * (ease.wind ? .4 : 1); g.position.x = w.x;
          bits.forEach((o, i) => { const k = (clock * .55 + i * .381) % 1, a = i * 2.4 + clock * 2.2;
            o.position.set(i % 4 === 2 ? 0 : C(a) * w.r * .8, w.y0 + k * h, i % 4 === 2 ? 0 : S(a) * w.r * .5);
            o.scale.copy(o.s0).multiplyScalar(Math.max(.01, S(k * PI))); }); });
      }
    };
  }
  function lights(scene) {
    scene.background = canvas(8, 512,
      c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3fb0ff'); g.addColorStop(.5, '#9fe2ff'); g.addColorStop(.8, '#fff3d0');
        c.fillStyle = g; c.fillRect(0, 0, 8, 512); });
    scene.fog = new T.Fog('#b8e8ff', 24, 105);
    scene.add(new T.HemisphereLight('#ffffff', '#f0b8dc', 1.9)); const sun = new T.DirectionalLight('#fff1d6', 2.5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -8, near: 1, far: 50 });
    sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun, sun.target);
    return x => { sun.position.set(x - 7, 15, 12); sun.target.position.set(x, 0, -2); };
  }
  // base = พื้นของชั้นที่ผู้เล่นอยู่ (ด่าน 1 มีชั้นเดียว), camY = กล้องตามความสูง, roll = ก่อนถึง x นี้กลิ้งบนพื้นไม่ตกน้ำ (ลานฝึก)
  const base = () => 0, camY = (x, y) => y < 4 ? Math.max(0, y * .55) : 2.2 + y - 4;
  return { base, camY, drop: 4, minX: -6, maxX: 220, camX: [-1, 214], roll: 49, stars, posts, build, lights, topOf, stumps, grounds, gaps, pads, zones, gateX,
    cps, npcX, mons, extras, VILLAGE };
})();
