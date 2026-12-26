/* ฉากด่าน 5 ปราสาทเหนือเมฆ: ไต่สูงขึ้นเรื่อย ๆ ด้วยลำลม ท่าเรือเมฆ > ไปรษณีย์ > หอภาพ > หอข่าวลือ (ขึ้นตรง ๆ) > ลานพายุ > ลานฉลอง (ฉากจบ) */
const World5 = (() => {
  const { T, G, B, cap, tor, lathe, puff, star, canvas, glow, mat, put, rrect, face, crystal } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI;
  /* จุดหลักของผัง ใช้ร่วมกับ level5.js: post photo = กลางลานภารกิจ | board = กระดานข่าว | tower = แกนลำลมของหอ | truth = กลางโจทย์บนยอดหอ
     arena brim = ขอบซ้ายขวาลานพายุ, mid = กลางลาน | party = ลานฉลองท้ายเกม */
  const AT = { up: 12.2, gap1: 34.3, post: 58.5, gap2: 72.2, photo: 94, board: 101.6, tower: 111.6, owl: 125.4, truth: 131.6,
    arena: 142.6, mid: 150.4, brim: 158.4, party: 178, door: 212.4 };
  const Y = [0, 5, 8, 12.5, 28.5], PEAK = Y[4];
  // พื้น [ซ้าย, ขวา, สูง, ท้อง]
  const grounds = [[-14, 14.4, 0, -4], [14.4, 31, 5, -4], [37.5, 70, 8, 1.5], [74.5, 121, 12.5, 4], [121, 161, PEAK, 9], [AT.party - 4, 218, PEAK, 21]],
    stumps = [];
  const gaps = [[31, 37.5, 5], [70, 74.5, 8], [161, AT.party - 4, PEAK], [218, 260, PEAK]];
  const lvl = x => x < 14.4 ? 0 : x < 37.5 ? 1 : x < 74.5 ? 2 : x < 121 ? 3 : 4, base = (y, x) => Y[lvl(x)];
  /* แท่น: [x, สูง, กว้างครึ่งหนึ่ง, สี, แรงเด้ง, ชนิด]; perch = แท่นเมฆของหอข่าวลือ ศัตรูยืนได้ นับเป็นพื้นเมื่ออยู่ระดับเดียวกันพอดี, nook = แท่นลับ */
  const PERCH = [0, 1, 2],
    pads = [[116.3, 16.9, 2.3, '#ffd3e4', 0, 'perch'], [106.9, 21, 2.3, '#cfe8ff', 0, 'perch'], [116.3, 25.6, 2.3, '#fff0b8', 0, 'perch'],
    [105.2, 29.4, 1.7, '#c8f2dc', 0, 'nook']];
  const topOf = (x, y) => { let t = -99; for (const g of grounds) if (x > g[0] - .15 && x < g[1] + .15) t = Math.max(t, g[2]);
    if (y > t) for (const i of PERCH) if (Math.abs(x - pads[i][0]) < pads[i][2] * 1.02 && Math.abs(y - pads[i][1]) < .001) return pads[i][1]; return t; };
  // ลำลม: [x, รัศมี, ล่าง, บน]; หอข่าวลือลมสูงขึ้นทีละชั้นเมื่อเช็กเมฆแต่ละก้อนแล้ว (LIFT)
  const LIFT = [19.2, 23.4, 28.1, 33.2], WIND = [[AT.up, 1.35, -.1, 7.4], [AT.gap1, 1.5, 2.6, 10.8], [AT.gap2, 1.5, 5.6, 15.4], [AT.tower, 1.6, 12.4, LIFT[0]]];
  const gateX = { puy: 9.4, post: 68.4, photo: 103.8, truth: 139 }, npcX = { puy: 6.4, owl: AT.owl },
    cps = [[0, 0], [39.2, Y[2]], [76.2, Y[3]], [105.6, Y[3]], [122.8, PEAK], [140.8, PEAK]];
  /* ศัตรู 9 ตัว ไม่เกิน 2 ตัวต่อจอ: เมฆส่งต่อและนกฮูกหลับตาเจอทีละตัวก่อน แล้วค่อยมาเป็นคู่; 3 ตัวท้ายคือเมฆข่าวลือบนหอ (ลำดับต้องอยู่ท้าย) */
  const mons = [['cloud', 21, 19, 23, Y[1]], ['owl', 27.4, 26, 29, Y[1]], ['cloud', 44.4, 43, 46, Y[2]], ['owl', 48.2, 47, 49.6, Y[2]],
    ['cloud', 81, 79.6, 82.4, Y[3]], ['owl', 84.8, 83.8, 86, Y[3]],
      ...PERCH.map(i => ['cloud', pads[i][0] + (i === 1 ? -.9 : .9), pads[i][0] - 1.5, pads[i][0] + 1.5, pads[i][1]])];
  const extras = [['cloud', AT.truth - 6.4, AT.truth - 7.4, AT.truth - 5, PEAK], ['cloud', AT.truth + 6.2, AT.truth + 4.8, AT.truth + 7, PEAK]];
  const heals = [[50.6, Y[2] + .95], [104.9, Y[3] + 1.4], [136.9, PEAK + .95]], posts = [], boxes = [];
  // ดาว: ลำดับต้องคงเดิม เพราะบันทึกของผู้เล่นอ้างตามลำดับ; ห้ามวางซ้อนแท่น (ชุดทดสอบ starsClear)
  const stars = [], arc = (x0, y0, x1, y1, h, n) => {
    for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : 0; stars.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + S(k * PI) * h]); } };
  arc(2.4, .9, 3.8, .9, .2, 2); arc(AT.up, 2.3, AT.up, 6.3, 0, 3); arc(16, 5.9, 17.4, 5.9, .2, 2); arc(23.8, 5.9, 25, 5.9, .2, 2);
  arc(29.4, 7.4, 31.2, 7.8, .3, 2);
  arc(AT.gap1, 6.4, AT.gap1, 10.4, 0, 3); arc(41, 8.9, 42.2, 8.9, .2, 2); arc(51.9, 10.8, 53.5, 10.8, .4, 3); arc(AT.gap2, 9.6, AT.gap2, 14.6, 0, 3);
  arc(77.8, 13.4, 78.8, 13.4, 0, 2); arc(87.2, 15.2, 88.8, 15.2, .4, 3); arc(AT.tower, 14.8, AT.tower, 18.2, 0, 2); arc(115.6, 18.2, 117, 18.2, .2, 2);
  arc(AT.tower, 20, AT.tower, 22.4, 0, 2); arc(106.2, 22.3, 107.6, 22.3, .2, 2); arc(AT.tower, 24.8, AT.tower, 27.2, 0, 2); arc(115.6, 26.9, 117, 26.9, .2, 2);
  arc(AT.tower, 30, AT.tower, 32, 0, 2); arc(104.4, 30.6, 106, 30.6, .3, 3); arc(127.6, PEAK + .9, 128.8, PEAK + .9, .2, 2);
  const zoneAt = x => x < 37.5 ? 0 : x < 74.5 ? 1 : x < 104.4 ? 2 : x < 139.4 ? 3 : 4,
    path = (x, y) => x > 104.4 && x < 121 ? 104.4 + Math.max(0, Math.min(16.5, (y - Y[3]) * 1.02)) : x, span = [-2, 37.5, 74.5, 104.4, 139.4, 160],
    way = (x, y) => { const z = zoneAt(x); return Math.max(0, Math.min(1, (path(x, y) - span[z]) / (span[z + 1] - span[z]))); };
  let eye = 0; const camY = (x, y) => { const f = Y[lvl(x)], r = y - f; return eye = f + (r < 4 ? Math.max(r < -.5 ? r + .5 : 0, r * .55) : r - 1.8); };
  // โหมดขี่วาฬ (บอสช่วงกลาง): level5.js เป็นคนเปิดปิด ใช้ฟิสิกส์เดียวกับดำน้ำใน app.js
  const sky = { on: false, lo: PEAK }, SKY = [PEAK + 2.3, PEAK + 6.2], swimAt = () => sky.on,
    fit = P => { if (P.y < sky.lo) { P.y = sky.lo; P.vy = Math.max(0, P.vy); } if (P.y > SKY[1]) { P.y = SKY[1]; P.vy = Math.min(0, P.vy); } };

  const sph = new T.SphereGeometry(1, 16, 12), flat = o => { o.castShadow = o.receiveShadow = false; return o; },
    inst = (p, ge, m, list, sh = true) => { const o = new T.InstancedMesh(ge, typeof m === 'string' ? mat(m) : m, list.length), d = new T.Object3D();
      list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.scale.set(q[3], q[4] || q[3], q[5] || q[3]); d.updateMatrix();
        o.setMatrixAt(i, d.matrix); });
      o.castShadow = sh; o.receiveShadow = true; o.frustumCulled = false; p.add(o); return o; };
  const WHITE = mat('#ffffff', { rough: .9 }), HUES = ['#ff8fbd', '#7fc4ff', '#ffd23f', '#b99cff', '#8fdcb0', '#ff9a6a'];
  // ── ชิ้นส่วนที่ใช้ซ้ำ ──
  const cloud = (p, x, y, z, r, col = '#ffffff', w = 1) => { const g = G(p, x, y, z), m = mat(col, { rough: .9 });
    [[0, 0, 0, 1], [-.9 * w, -.12, .05, .72], [.95 * w, -.1, 0, .7], [-.45 * w, .42, -.2, .7], [.5 * w, .4, -.2, .66], [-1.6 * w, -.25, 0, .45],
      [1.65 * w, -.25, 0, .42]].forEach(q => B(g, q[3] * r, m, q[0] * r, q[1] * r, q[2] * r)); return Clay.bake(g); };
  const tower = (p, x, y, z, h, r, c, roof) => { const g = G(p, x, y, z);
    lathe(g, [[0, 0], [r, 0], [r * .96, h], [r * 1.18, h + .15], [r * 1.18, h + .45], [0, h + .45]], c);
    lathe(g, [[0, h + r * 2.9], [r * .55, h + r * 1.5], [r * 1.32, h + .42], [0, h + .42]], roof); star(g, r * .32, '#ffd23f', 0, h + r * 3.1, 0);
    for (let i = 0; i < Math.max(1, Math.round(h / 4)); i++) puff(g, rrect(r * .55, r * .95, r * .27), .05, .04, '#7fb9f2', 0, h * .62 - i * 3.4, r * .97, 0,
      0, 0, false);
    return Clay.bake(g); };
  const castle = (p, x, y, z, k = 1) => { const g = G(p, x, y, z); g.scale.setScalar(k); tower(g, -2.6, 0, 0, 3, .75, '#fff4fb', '#ff8fbd');
    tower(g, 2.6, 0, 0, 3, .75, '#fff4fb', '#7fc4ff'); tower(g, -1.2, 0, -.6, 4.4, .85, '#f3ecff', '#a98cf5');
    tower(g, 1.3, 0, -.6, 4, .8, '#f3ecff', '#ff9ec8');
    tower(g, 0, 0, -.9, 5.8, .95, '#ffffff', '#6fb4ff'); puff(g, rrect(5.4, 2.4, .2), .9, .06, '#fff7fc', 0, 1.2, -.3, 0, 0, 0, false);
    puff(g, rrect(1.3, 1.7, .6), .12, .05, '#b98cf0', 0, .85, .75, 0, 0, 0, false); cloud(g, 0, -.5, .3, 2.1, '#ffffff', 1.25); return g; };
  const letter = (p, x, y, z, k) => { const g = G(p, x, y, z); g.scale.setScalar(k); puff(g, rrect(.8, .54, .06), .06, .03, '#fffdf5', 0, 0, 0, 0, 0, 0, false);
    puff(g, [[-.36, .24], [.36, .24], [0, -.06]], .03, .015, '#ffd9e6', 0, 0, .06, 0, 0, 0, false); B(g, .07, '#ff4f7d', 0, 0, .1); return g; };
  const bolt = (p, x, y, z, k, r = 0) => { const g = G(p, x, y, z); g.scale.setScalar(k); g.rotation.z = r;
    puff(g, [[.1, 1], [-.35, 0], [-.05, 0], [-.2, -.9], [.4, .25], [.08, .25], [.3, 1]], .12, .06, mat('#ffd21c', { glow: .5 }), 0, 0, 0, 0, 0, 0, false);
    glow(g, 2.2, '#ffe27a', 0, 0, -.2, .5); return g; };
  // กำปั้นเมฆของบอส: หันไปทางซ้าย
  const fist = (p, gold) => {
    const g = G(p), m = mat(gold ? '#ffc93a' : '#8a78ea', gold ? { glow: .3 } : { rough: .75 }), d = mat(gold ? '#f0a91c' : '#6f5cd4', { rough: .75 });
    B(g, .8, m, .1, 0, 0, 1.05, 1, .95);
    for (let i = 0; i < 4; i++) { B(g, .27, m, -.68, .54 - i * .36, .3, 1.15, .82, 1.1); B(g, .2, d, -.42, .54 - i * .36, .62, 1.3, .75, .6); }
    cap(g, .2, .5, m, -.2, -.5, .72, 0, 0, 1.2); cap(g, .42, .5, m, 1, 0, -.05, 0, 0, PI / 2);
    for (let i = 0; i < 8; i++) B(g, .2, '#fbf6ff', 1.25, S(i * .785) * .46, C(i * .785) * .46); Clay.bake(g);
    if (gold) glow(g, 4.2, '#ffdf6b', 0, 0, -.8, .6); return g; };
  /* ปุยน้อย เมฆก้อนเล็กที่ตกใจง่าย { root, face, tick(t, dt, ดีใจ) } */
  const puy = () => { const root = new T.Group(), g = G(root, 0, .72, 0), b = G(g);
    [[0, 0, 0, .5], [-.44, -.06, 0, .34], [.44, -.05, 0, .33], [-.2, .3, -.05, .34], [.22, .33, -.06, .35],
    [0, -.08, -.28, .4]].forEach(q => B(b, q[3], WHITE, q[0], q[1], q[2])); for (const d of [-1, 1]) B(b, .13, '#ff7fae', d * .15 + .3, .62, .1, 1.2, .8, .6);
    B(b, .07, '#ffd23f', .3, .62, .16); Clay.bake(b); const f = face(g, .5, 0, 0, 0, 1, 1, 1, { s: 38, iris: '#2f78e0', gap: 1.5 }); f.mood('hurt');
    return { root, face: f,
      tick(t, dt, joy) { g.position.y = .72 + S(t * 2.4) * .06 + (joy ? Math.abs(S(t * 6)) * .3 : 0); g.rotation.z = joy ? S(t * 6) * .1 : S(t * 22) * .012;
      g.scale.set(1 + S(t * 3) * .02, 1 - S(t * 3) * .02, 1); } }; };

  // เนื้อพื้นแต่ละลาน [ผนัง, อิฐ, ขอบ, ทางเดิน]
  const LOOK = [['#fff0f7', '#ffd9e8', '#ff9ec4', '#ffe9c9'], ['#eef6ff', '#d3e7ff', '#7fb9f2', '#fff3dc'], ['#fff6e4', '#ffe6bd', '#ffb45e', '#ffe0ea'],
    ['#f5efff', '#e0d3ff', '#a98cf5', '#fff0d2'], ['#eee9ff', '#d2c8fb', '#8d78e6', '#d9cffc'], ['#fff3fa', '#ffdceb', '#ff9ec4', '#fff2c9']];
  function slab(p, [x0, x1, top, low], k) { const w = x1 - x0, h = top - low, L = LOOK[k], mx = (x0 + x1) / 2;
    const t = canvas(256, 256, c => { c.fillStyle = L[0]; c.fillRect(0, 0, 256, 256); c.fillStyle = L[1];
      for (let r = 0; r < 4; r++) for (let i = -1; i < 3; i++) if ((r * 3 + i * 5 + 20) % 4 < 3) { c.beginPath();
        c.roundRect(i * 128 + (r % 2) * 64 + 5, r * 64 + 5, 118, 54, 16); c.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(.32, .32);
    const box = (hh, d, b, m, y, z) => put(p,
      new T.ExtrudeGeometry(new T.Shape(rrect(w - b * 2, hh - b * 2, Math.min(.3, hh / 2 - b - .001)).map(q => new T.Vector2(...q))),
        { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3 }), m, mx, y, z);
    box(h, 6.4, .12, new T.MeshStandardMaterial({ map: t, roughness: .9 }), low + h / 2 - .02, -5.2); box(.6, 6.7, .14, L[2], top - .3, -5.35);
    put(p, new T.PlaneGeometry(w - .5, 1.7), new T.MeshStandardMaterial({ color: L[3], roughness: .9 }), mx, top + .006, .1, -PI / 2).castShadow = false;
    const n = Math.round(w / .8), beads = []; for (let i = 0; i <= n; i++) beads.push([x0 + .3 + i * (w - .6) / n, top - .34, 1.5, .13]);
    inst(p, sph, i5(k), beads, false);
    const puffs = [], m = Math.round(w / 1.5); for (let i = 0; i <= m; i++) { const s = 1.2 + (i * 7 % 5) * .14;
      puffs.push([x0 - .6 + i * (w + 1.2) / m, low - .1 - (i * 3 % 4) * .22, .5 + i % 2 * .7, s, s * .85, s]);
      puffs.push([x0 - .2 + i * (w + .4) / m, low - .9, -1.8 - i % 3, s * 1.2, s, s * 1.2]); }
    for (const x of [x0, x1]) for (let i = 0; i < 4; i++) puffs.push([x + (x === x0 ? .35 : -.35), top - 1.5 - i * h / 5, 1.35, .55 + i % 2 * .16, .42, .4]);
    inst(p, sph, WHITE, puffs, false); }
  const i5 = k => ['#fff3a8', '#ffffff', '#fff7e0', '#ffe27a', '#c9bcff', '#ffe27a'][k];
  function lamp(p, x, y, col) { const g = G(p, x, y, -4.6); cap(g, .09, 2.4, '#ffffff', 0, 1.3, 0); lathe(g, [[0, 0], [.42, 0], [.3, .18], [0, .2]], col);
    lathe(g, [[0, 0], [.34, .08], [.4, .5], [.22, .74], [0, .8]], mat('#fff0a8', { glow: .45 }), 0, 2.6, 0);
    lathe(g, [[.46, 0], [.2, .3], [0, .42]], col, 0, 3.36, 0);
    Clay.bake(g); glow(g, 2.2, '#fff0a8', 0, 3, .3, .5); }
  function flag(p, x, y, z, h, col) { const g = G(p, x, y, z); cap(g, .07, h, '#ffffff', 0, h / 2, 0); B(g, .14, '#ffd23f', 0, h + .1, 0); Clay.bake(g);
    const f = G(g, .06, h - .1, 0); puff(f, [[0, 0], [1.3, -.28], [0, -.62]], .04, .03, col, 0, 0, 0, 0, 0, 0, false); sway.push([f, x]); }
  const sway = [];

  function build(scene) {
    const p = G(scene), { boards, board, txt, panel, button } = Signs(); grounds.forEach((g, i) => slab(p, g, i));
    // ── ท้องฟ้าหลังฉาก: เมฆไกลและปราสาท เลื่อนช้ากว่าตัวละคร ──
    const far = G(scene), cl = [], tint = [0, 1, 2].map(i => mat(['#ffffff', '#fff3f9', '#eef6ff'][i], { rough: .95 }).clone());
    const lists = [[], [], []];
    for (let i = 0; i < 46; i++) { const x = -24 + (i * 37.7) % 170, y = -8 + (i * 13.3) % 54, r = 1.7 + (i % 5) * .5, z = -19 - (i % 4) * 4;
      [[0, 0, 1], [-1.1, -.15, .7], [1.1, -.12, .72], [-.5, .45, .7],
        [.55, .42, .66]].forEach(q => lists[i % 3].push([x + q[0] * r, y + q[1] * r, z, q[2] * r, q[2] * r * .82, q[2] * r * .6])); }
    lists.forEach((l, i) => flat(inst(far, sph, tint[i], l, false))); cl.push(...tint);
    castle(p, 66, 4, -24, 2.1); castle(p, 24, 17, -26, 1.5);
    // ── ของตกแต่งแต่ละลาน ──
    [[-10, 0, 5.4, 1.2, 0], [17.6, 5, 4.6, 1, 1], [30, 5, 3.6, .8, 2], [39.4, 8, 5, 1.1, 2], [76, 12.5, 4.8, 1, 0], [120, 12.5, 13, 1.7, 3],
      [160, PEAK, 4.6, 1.1, 1],
      [122.6, PEAK, 4, .9, 0], [142, PEAK, 5.4, 1.1, 3]].forEach(([x, y, h, r, k]) => tower(p, x, y, -4.4, h, r, k % 2 ? '#fff4fb' : '#f3ecff',
        ['#ff8fbd', '#7fc4ff', '#ffb45e', '#a98cf5'][k]));
    [[-4, 0], [3.6, 0], [20.6, 5], [43, 8], [53, 8], [80, 12.5], [90, 12.5], [98.6, 12.5], [126.8, PEAK], [136.4, PEAK]].forEach(([x, y], i) => lamp(p, x, y,
      HUES[i % 4]));
    [[-7, 0, 3.4], [8.2, 0, 3.6], [24.6, 5, 3.6], [47.6, 8, 3.8], [83.4, 12.5, 3.6], [87, 12.5, 3], [133.8, PEAK, 3.6], [145.6, PEAK, 4],
      [155.6, PEAK, 4]].forEach(([x, y, h], i) => flag(p, x, y,
      -3.7, h, HUES[(i * 2 + 1) % 6]));
    // เรือเมฆที่ท่าเรือ
    { const b = G(p, -7.6, .9, 3.4); lathe(b, [[0, -.5], [.9, -.42], [1.3, .1], [1.24, .2], [0, .16]], '#ff9ec4').scale.set(1.5, 1, .8);
      cap(b, .07, 2.4, '#ffffff', 0, 1.3, 0);
      puff(b, [[0, 0], [1.3, .3], [0, 1.9]], .06, .05, '#fff3dc', .08, .6, 0, 0, 0, 0, false); Clay.bake(b); sway.push([b, 3]); }
    // หลังหอข่าวลือ: ตัวหอสูงตามทางขึ้น
    { const g = G(p, AT.tower, Y[3], -4.2); lathe(g, [[0, 0], [3, 0], [2.7, 15.4], [3.2, 15.8], [3.2, 16.4], [0, 16.4]], '#f6efff');
      lathe(g, [[0, 23.6], [1.6, 19.8], [3.5, 16.3], [0, 16.3]], '#a98cf5');
      star(g, .8, '#ffd23f', 0, 24.2, 0);
      for (let i = 0; i < 4; i++) for (const d of [-1,
        1]) puff(g, rrect(.9, 1.5, .44), .08, .05, '#7fb9f2', d * 1.1, 2.4 + i * 3.7, 2.45, 0, d * .42, 0, false);
      for (let i = 0; i < 5; i++) tor(g, 2.95 - i * .06, .12, '#d3c3ff', 0, .5 + i * 3.7, 0, PI / 2); Clay.bake(g); }
    // ── ป้ายชื่อช่วง ──
    const sign = (x, y, w, s, bg, h = 3) => { const g = G(p, x, y, -2.6);
      for (const d of [-1, 1]) { cap(g, .11, h, '#ffffff', d * (w / 2 - .4), h / 2, -.1); B(g, .26, '#ffffff', d * (w / 2 - .1), h + .78, .05);
        B(g, .2, '#ffffff', d * (w / 2 + .18), h + .66, .05); }
      puff(g, rrect(w, .92, .32), .12, .08, bg, 0, h + .3, 0, 0, 0, 0, false); Clay.bake(g);
      board(g, w - .1, .84, 0, h + .3, .22, (c, W2, H2) => txt(c, s, W2 / 2, H2 / 2 + 5, 94, '#ffffff')); return g; };
    const Z = Content5.signs, townSign = sign(-1.2, 0, 5, Z.dock, '#7a4fd0', 3.4); townSign.visible = false; sign(41.6, Y[2], 3.5, Z.post, '#d6457a', 3.2);
    sign(78.6, Y[3], 3, Z.photo, '#2f7fd6', 3.2); sign(107.2, Y[3], 3.9, Z.tower, '#7a4fd0', 3);
    // ── เครื่องส่งจดหมาย ──
    const mach = G(p, AT.post + 8.2, Y[2], -1.5); { const m = mach; puff(m, rrect(2.6, 2.4, .4), 1.4, .1, '#ff8fa8', 0, 1.35, 0, 0, 0, 0, false);
      lathe(m, [[.3, 0], [.62, .5], [.55, .55], [.24, .05]], '#ffd23f', -1.3, 1.6, .5, 0, 0, 1.2); tor(m, .38, .1, '#ffffff', .5, 1.7, .88);
      cap(m, .16, 1, '#c98cff', .8, 3, 0);
      puff(m, rrect(1.6, .5, .1), .06, .03, '#ffffff', 0, .75, .85, 0, 0, 0, false);
      for (const d of [-1, 1]) B(m, .3, '#7a4fd0', d * .9, .16, .3, 1.2, .6, 1); Clay.bake(m); }
    mach.lamp = B(mach, .3, mat('#ff4f6f', { glow: .5 }).clone(), .5, 1.7, .74);
    // ── กระดานข่าว ──
    const news = G(p, AT.board, Y[3], -1.7); for (const d of [-1.25, 1.25]) cap(news, .1, 3, '#c98350', d, 1.5, -.1);
    puff(news, rrect(3.1, 2.9, .15), .14, .05, '#e0a86c', 0, 2.05, 0, 0, 0, 0, false); Clay.bake(news);
    board(news, 2.8, .7, 0, 3.86, .16, (c, w, h) => { panel(c, w, h, '#7a3fd0', '#ffffff'); txt(c, Z.board, w / 2, h / 2 + 4, 66, '#ffffff'); });
    // ── แท่นเมฆ ──
    const padM = pads.map(([x, y, w, col]) => { const g = G(p, x, 0, 0), h = G(g, 0, y, 0); h.g = g;
      puff(h, rrect(w * 2, .4, .19), 2.5, .06, col, 0, -.22, -.2, 0, 0, 0, false);
      for (let i = 0,
        n = Math.round(w * 2.4); i <= n; i++) for (const z of [-.9,
          .7]) B(h, .44 + .12 * S(i * 5 + z), WHITE, -w + i * 2 * w / n, -.68 - .1 * S(i * 3), z, 1, .8, 1);
      Clay.bake(h); return h; });
    // ── ลำลม ──
    const winds = WIND.map(([x, r, y0, y1]) => ({ x, r, y0, y1 })), windM = winds.map(w => { const g = G(p, w.x, 0, 0),
      col = flat(put(g, new T.CylinderGeometry(w.r, w.r * .82, 1, 28, 1, true), new T.MeshBasicMaterial({ color: '#ffffff',
        map: canvas(8, 128,
          c => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.3, 'rgba(255,255,255,.6)');
          q.addColorStop(1, 'rgba(170,235,255,1)'); c.fillStyle = q; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: .5, depthWrite: false,
            side: T.DoubleSide, fog: false }),
            0, 0, 0)),
      m = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85, depthWrite: false, fog: false }), sk = mat('#4fc8f5', { glow: .5 }),
      bits = Array.from({ length: 15 }, (_, i) => { const o = i % 3 === 0 ? tor(g, w.r * .78, .04, m, 0, 0, 0, PI / 2) :
        i % 3 === 1 ? puff(g, [[-.34, 0], [0, .34], [.34, 0], [.34, -.2], [0, .14], [-.34, -.2]], .05, .03, sk, 0, 0, .8, 0, 0, 0, false) :
          cap(g, .035, .7, m, 0, 0, 0);
        flat(o); o.s0 = o.scale.clone(); return o; }); return { w, g, col, bits }; });
    const healM = heals.map(([x, y]) => {
      const g = G(p, x, y - .19, 0), k = G(g), hp = [[0, -.5], [-.42, -.1], [-.46, .25], [-.2, .42], [0, .22], [.2, .42], [.46, .25], [.42, -.1]];
      puff(k, hp.map(q => [q[0] * 1.22, q[1] * 1.2 - .01]), .06, .05, mat('#ffffff', { glow: .3 }), 0, 0, -.12);
      puff(k, hp, .16, .13, mat('#ff1f3d', { rough: .3, glow: .12 }), 0, 0, 0); B(k, .07, '#ffc2cb', -.24, .2, .27, 1.3, 1, .4);
      Clay.bakeVC(k); glow(g, 2.3, '#ff8aa0', 0, 0, -.35, .7);
      board(g, .9, .5, .52, .56, .4, (c, a, b) => txt(c, '+1', a / 2, b / 2 + 4, 84, '#ffffff', '#c4102c')); g.scale.setScalar(.55); return g; });
    // ── ประตูแสงกั้นทาง ──
    const gates = Object.entries(gateX).map(([id, x]) => { const y = topOf(x), g = G(p, x, y, 0);
      for (const z of [-1.5, 1.35]) { cap(g, .17, 1.3, '#ffffff', 0, .8, z); B(g, .34, WHITE, 0, 1.7, z); B(g, .24, WHITE, .26, 1.56, z);
        tor(g, .19, .06, '#a98cf5', 0, 1.1, z, PI / 2); }
      Clay.bake(g); const wall = G(g), q = flat(put(wall, new T.BoxGeometry(.14, 5.4, 2.7),
        new T.MeshBasicMaterial({ color: '#d8c8ff', transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide }), 0, 2.7, -.05)); q.renderOrder = 2;
      for (let i = 0; i < 5; i++) { const s = star(wall, .2, mat('#ffffff', { glow: .5 }), 0, .6 + i * .95, .5 - (i % 2)); s.rotation.y = .5; }
      return { id, x, y, open: false, wall, k: 1 }; });
    const openGate = (id, now) => { const g = gates.find(g => g.id === id); g.open = true; if (now) { g.k = 0; g.wall.visible = false; } };
    // ── จุดพัก: ผลึกบนเสาเมฆ ──
    const cpM = cps.map(([x, y], i) => { const g = G(p, x, y, -1.25); if (!i) g.visible = false; cap(g, .09, 1.3, '#ffffff', 0, .7, 0);
      for (const [a, b, r] of [[0, 1.5, .32], [-.3, 1.44, .22], [.3, 1.44, .22]]) B(g, r, WHITE, a, b, 0, 1, .7, 1); Clay.bake(g);
      const c = crystal(g, .34, '#ffffff', 0, 2.1, 0), gl = glow(g, 2.4, '#5fe4ff', 0, 2.1, -.2, .15);
      return { x, y, on: false, used: false, g, c, gl, s0: c.scale.x }; });
    // ── ลานฉลองท้ายเกม: ปราสาทใหญ่ รุ้ง และประตูดาว (ซ่อนไว้จนถึงฉากจบ) ──
    const party = G(p); castle(party, 196, PEAK + .6, -10, 1.7); castle(party, 181, PEAK - 1, -14, 1.2);
    for (let i = 0; i < 5; i++) for (const x of [190,
      206]) flat(tor(party, 8.4 - i * .5, .26, mat(['#ff8fbd', '#ffc95c', '#8fdc9a', '#7fc4ff', '#b79bf5'][i], { glow: .15 }), x, PEAK - 1, -16 - x % 3, 0, 0,
        0, PI));
    const door = G(party, AT.door, PEAK, -1.6); tor(door, 1.25, .2, mat('#ffd23f', { glow: .25, rough: .25 }), 0, 1.7, 0);
    flat(put(door, new T.CircleGeometry(1.2, 36),
      new T.MeshBasicMaterial({ color: '#fff6c4', transparent: true, opacity: .85 }), 0, 1.7, -.05)); glow(door, 5.6, '#fff0a0', 0, 1.7, -.3, .8);
        star(door, .5, mat('#ffc91c', { glow: .4 }), 0, 3.2, .1);
    for (const d of [-1, 1]) { B(door, .5, WHITE, d * .8, .3, .1); B(door, .36, WHITE, d * 1.3, .22, .2); }
    board(door, 2.4, .66, 0, 4.1, .2,
      (c, w, h) => { panel(c, w, h, '#e8337a', '#ffffff'); txt(c, Content5.finale.doorSign, w / 2, h / 2 + 4, 62, '#ffffff'); });
    party.visible = false;

    const gold = () => mat('#ffc91c', { glow: .25, rough: .25 }), starM = stars.map(([x, y]) => star(p, .2, gold(), x, y, 0)); let mood = 0, k0 = 1;
    const calmC = new T.Color('#ffffff'), stormC = new T.Color('#8a7ad0');
    return {
      beds: [], winds, ease: {}, group: p, gems: [], heals: healM, stars: starM, gates, openGate, boxes: [], townSign, cps: cpM, mach, news, party, door,
      button, board, txt, panel, padM, cloud, tower, castle, letter, bolt, fist, puy, flat, inst, WHITE,
      /* ลมหอข่าวลือสูงขึ้นตามจำนวนเมฆที่เช็กแล้ว (now = ไม่ต้องค่อย ๆ ขึ้น) */
      lift(n, now) { winds[3].to = LIFT[Math.min(3, n)]; if (now) winds[3].y1 = winds[3].to; },
      // บรรยากาศ: 0 กลางวัน 1 พายุ 2 ฉลอง
      get mood() { return mood; }, setMood(k, now) { mood = k; moods(k, now); },
      markStars(own) {
        starM.forEach((s, i) => { s.own = !!own[i]; s.material = own[i] ? mat('#fff3cf', { op: .34 }) : gold(); s.castShadow = !own[i]; s.visible = true;
        s.scale.setScalar(own[i] ? .8 : 1); }); },
      refresh() { boards.forEach(b => b.draw()); },
      tick(t, cx = 0, dt = 0) {
        sway.forEach(([g, x]) => g.rotation.z = S(t * 1.4 + x) * .06); far.position.set((cx - 60) * .6, (eye - 14) * .55, 0);
        moodTick(dt); k0 += ((mood === 1 ? 0 : 1) - k0) * Math.min(1, dt * 1.5); tint.forEach(m => m.color.lerpColors(stormC, calmC, k0));
        healM.forEach(g => { const k = (t * 1.25) % 1; g.children[0].scale.setScalar(1 + .16 * Math.max(0, S(k * PI * 5)) * (k < .6 ? 1 : 0)); });
        starM.forEach((s, i) => s.rotation.y = t * 2.4 + i * .4); padM.forEach(h => h.scale.y += (1 - h.scale.y) * .15);
        windM.forEach(({ w, g, col, bits }) => { g.visible = Math.abs(w.x - cx) < 24; if (!g.visible) return; const h = w.y1 - w.y0 + .6; col.scale.y = h;
          col.position.y = w.y0 + h / 2;
          bits.forEach((o, i) => { const k = (t * (2.6 / h + .16) + i / 15) % 1, a = i * 2.4 + t * 2.2;
            o.position.set(i % 3 ? C(a) * w.r * .62 : 0, w.y0 + k * h, i % 3 ? S(a) * w.r * .5 + .2 : 0);
            o.scale.copy(o.s0).multiplyScalar(Math.max(.01, Math.min(1, k * 6, (1 - k) * 5))); }); });
        gates.forEach(g => {
          if (g.open && g.k > 0) { g.k = Math.max(0, g.k - dt * 1.8); g.wall.scale.y = Math.max(.01, g.k); if (!g.k) g.wall.visible = false; }
          g.wall.children[0].material.opacity = .36 + S(t * 3) * .08; });
        cpM.forEach(c => { c.c.rotation.y = t * (c.on && !c.used ? 2 : .5); c.c.scale.setScalar(c.c.scale.x + ((c.used ? .45 : 1) * c.s0 - c.c.scale.x) * .1);
          c.gl.material.opacity += ((c.used ? 0 : c.on ? .95 : .15) - c.gl.material.opacity) * .08; });
      },
      squash(i) { padM[i].scale.y = .7; },
      movePads(dt) { const w = winds[3]; if (w.to) w.y1 += Math.max(0, Math.min(w.to - w.y1, dt * 4)); }
    };
  }
  let moods = () => { }, moodTick = () => { }; // ฟ้าเปลี่ยนอารมณ์แบบค่อย ๆ จาง 1.2 วินาที (ห้ามเปลี่ยนในเฟรมเดียว)
  function lights(scene) {
    const rgb = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
      css = a => 'rgb(' + a.map(Math.round).join() + ')', // [ฟ้าบน กลาง ล่าง หมอก แสงฟ้า แสงแดด], ความสว่าง 2 ค่า
      set = [[['#58b4ff', '#a9ddff', '#ffe9f4', '#d9efff', '#ffffff', '#fff1e0'], [1.9, 2.4]],
        [['#4a3f9e', '#8a78d8', '#e7b8ea', '#b9a4e6', '#e6dcff', '#ffe6f4'], [1.75, 2]],
        [['#6fb8ff', '#ffd9ec', '#fff2c4', '#ffeccf', '#ffffff', '#fff0d0'], [2, 2.5]]].map(([c, p]) => [c.map(rgb), p]);
    let c2 = null, from = set[0], to = set[0], now = set[0], bk = 1;
    const paint = () => { const g = c2.createLinearGradient(0, 0, 0, 512); now[0].slice(0, 3).forEach((q, i) => g.addColorStop(i / 2, css(q)));
      c2.fillStyle = g;
      c2.fillRect(0, 0, 8, 512); }, bg = canvas(8, 512, c => { c2 = c; paint(); });
    scene.fog = new T.Fog('#d9efff', 26, 120); const hemi = new T.HemisphereLight('#ffffff', '#ffd0e6', 1.9), sun = new T.DirectionalLight('#fff1e0', 2.4);
    scene.add(hemi);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -9, near: 1, far: 50 });
    sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun, sun.target);
    scene.background = bg;
    const show = () => { const [c, p] = now; paint(); bg.needsUpdate = true; scene.fog.color.set(css(c[3])); hemi.color.set(css(c[4]));
      sun.color.set(css(c[5]));
      hemi.intensity = p[0]; sun.intensity = p[1]; };
    moods = (k, fast) => { from = now; to = set[k]; bk = fast ? .999 : 0; if (fast) moodTick(1); };
    moodTick = dt => { if (bk >= 1) return; bk = Math.min(1, bk + dt / 1.2); const e = bk * bk * (3 - 2 * bk);
      now = [to[0].map((q, i) => mix(from[0][i], q, e)), mix(from[1], to[1], e)]; show(); };
    show();
    return (x, y = 0) => { sun.position.set(x - 7, y + 15, 12); sun.target.position.set(x, y, -2); };
  }
  return { AT, Y, PEAK, PERCH, LIFT, base, camY, zoneAt, path, way, sky, SKY, swimAt, fit, ride: true, drop: 3.4, minX: -6, maxX: 216, camX: [-1, 211],
    roll: -99, stars, posts, build, lights, topOf,
    stumps, grounds, gaps, pads, gateX, cps, npcX, mons, extras };
})();
