/* ฉากด่าน 2 เมืองขนมหวาน: เค้กยักษ์ 3 ชั้น เดินขวา > ปีน > เดินย้อนซ้าย > ปีน > เดินขวาถึงยอด (แกน x เดียวกัน ซ้อนกันตามความสูง) */
const World2 = (() => {
  const { T, G, B, cap, tor, lathe, puff, tube, star, canvas, glow, mat, put, rrect, face } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI;
  /* จุดหลักของผัง ใช้ร่วมกับ level2.js: ย้ายที่นี่แล้วกลไกย้ายตาม (ศัตรู ดาว และของตกแต่งอยู่ในรายการด้านล่าง)
     ชั้น 1: ประตูเมือง 0-22 | ถนนลูกกวาด 22-70 | เรียงแชท (order) | บันไดลูกกวาด (stair ขวา ซ้าย)
     ชั้น 2 (ไปทางซ้าย): แม่น้ำช็อกโกแลต (river) เวเฟอร์ 1 บิสกิต 2 | เยลลี่ยักษ์ดีดขึ้นชั้น 3 (jump)
     ชั้น 3: ลานหน้ากาก (plaza) | ยอดเค้ก (peak ถึงบอส) */
  const AT = { order: 76.4, stair: [90.9, 87.7], river: [54.7, 68.7], jump: 30.6, plaza: 56, peak: 72.8, boss: 89.8 };
  const H = [0, 13.5, 27], PEAK = 28.8,
    floors = [{ h: H[0], low: -5, a: -14, b: 106 }, { h: H[1], low: 8.9, a: 27.6, b: 84.7 }, { h: H[2], low: 22.4, a: 33.4, b: 100.8 }];
  const gaps = [[48.6, 51.6, H[0]], [...AT.river, H[1]]];
  // พื้น [ซ้าย, ขวา, สูง, ท้อง]
  const slabs = [[-14, 48.6, H[0], -5], [51.6, 106, H[0], -5], [27.6, 54.7, H[1], 8.9], [68.7, 84.7, H[1], 8.9], [33.4, AT.peak, H[2], 22.4]],
    peak = [AT.peak, 100.8, PEAK, 22.4];
  // ก้อนเค้ก: พื้นยกที่เดินทะลุไม่ได้ (กติกาเดียวกับตอไม้ของด่าน 1)
  const stumps = [[14.5, 18, 3.9, 0], [18, 20.4, 1.9, 0], [30, 32.2, 1.2, 0]], grounds = [...slabs, peak, ...stumps];
  const fl = grounds.map(g => floors.findIndex((f, i) => i === 2 ? g[2] >= f.h : g[2] < floors[i + 1].h - 5));
  /* อยู่ชั้นไหน: สูงกว่าพื้นชั้นนั้น หรืออยู่ในเนื้อของแผ่นพื้น (กำลังตกแม่น้ำ) */
  const floorAt = (y, x) => { for (let i = 2; i > 0; i--) { const f = floors[i]; if (y >= f.h - .5 || x > f.a - .15 && x < f.b + .15 && y > f.low) return i; }
    return 0; },
    base = (y, x) => H[floorAt(y, x)];
  // พื้นที่จะลงไปยืน ณ x เมื่ออยู่สูง y: ชั้นตัวเองก่อน ถ้าพ้นขอบชั้นแล้วคือชั้นถัดลงไป; ในแม่น้ำไม่มีพื้น
  const topOf = (x, y = 0) => {
    for (let i = floorAt(y, x); i >= 0; i--) { let t = -99;
      grounds.forEach((g, k) => { if (fl[k] === i && x > g[0] - .15 && x < g[1] + .15) t = Math.max(t, g[2]); }); if (t > -99) return t;
      if (gaps.some(g => g[2] === H[i] && x >= g[0] && x <= g[1])) return -99; }
    return -99; };
  /* แท่น: [x, สูง, กว้างครึ่งหนึ่ง, สี, แรงเด้ง, ชนิด]; step = ขั้นบันไดลูกกวาด, move = เวเฟอร์ (mv), leaf = บิสกิต (ยุบหลังเหยียบ) */
  const [SR, SL] = AT.stair,
    pads = [[12.4, .42, 1.3, '#ff7fb8', 15], [39, .42, 1.3, '#ff7fb8', 15], [42.3, 3.6, 1.5, '#b99cff'], [60.7, 2.7, 1.45, '#8fe0c0'],
      [64.2, 4.6, 1.5, '#ffb0d2'],
    [SR, 2.65, 1.6, '#ff7fb8', 0, 'step'], [SL, 4.82, 1.6, '#ffd23f', 0, 'step'], [SR, 6.99, 1.6, '#7fd8ff', 0, 'step'], [SL, 9.16, 1.6, '#b99cff', 0, 'step'],
    [66, 13.6, 1.6, '', 0, 'move'], [61.2, 14.4, 1.4, '', 0, 'leaf'], [57.3, 13.6, 1.4, '', 0, 'leaf'], [AT.jump, H[1] + .46, 1.8, '#a98bff', 28.8],
      [68.2, 5, 1.5, '#ffe08a'], [SR, 11.33, 1.6, '#8fe0c0', 0, 'step'], [(SR + SL) / 2, 0, 4.5, '#ffffff', 0, 'cloud']];
  const STAIR = [5, 6, 7, 8, 14], BONUS = 13, CLOUD = 15, ease = { river: false }; pads[9].mv = [66, 1.2, .95, 0];
  [...STAIR, BONUS, CLOUD].forEach(i => pads[i].off = true); // บันไดโผล่หลังเรียงแชท, มาการองลัดโผล่หลังช่วยคู่แรก
  const gateX = { mom: [9, 0], masks: [AT.plaza + 10.2, H[2]] }, cps = [[0, 0], [22.6, 0], [82.1, H[1]], [35.4, H[1]], [AT.plaza + 13.2, H[2]]],
    npcX = { mom: 6.6 };
  /* ศัตรู 12 ตัว: [ชนิด, x, ขอบซ้าย, ขอบขวา, พื้นของชั้น]; แต่ละชนิดเจอตัวเดียวก่อน แล้วค่อยมาเป็นคู่; PAIR = คู่แรก ช่วยครบแล้วได้ทางลัด */
  const mons = [['jelly', 26.4, 25.2, 27.6, 0], ['candy', 35.6, 34.4, 36.8, 0], ['jelly', 54.4, 53.3, 55.6, 0], ['candy', 57, 56, 58, 0],
    ['mask', 68.2, 67.2, 69.2, 0],
    ['jelly', 74.7, 72.7, 76.7, H[1]], ['candy', 49.4, 48, 50.9, H[1]], ['jelly', 43.4, 42, 44.6, H[1]], ['mask', 40.2, 39, 41.4, H[1]],
    ['candy', 39.4, 38, 40.8, H[2]], ['jelly', 44.2, 43, 45.4, H[2]], ['mask', 47, 45.8, 48.2, H[2]]], PAIR = [2, 3];
  const extras = [['jelly', AT.plaza - 6.5, AT.plaza - 8.2, AT.plaza - 5.2, H[2]], ['jelly', AT.plaza + 6.5, AT.plaza + 4.8, AT.plaza + 7.8, H[2]]];
  const PARTS = [[28.4, 1.25], [39, 3.1], [60.7, 3.75]], heals = [[46, .95]], posts = [];
  // กล่องขนมปริศนา: [x, พื้น, มีหัวใจไหม]
  const boxes = [[21.5, 0, 0], [53, H[1], 1], [AT.plaza + 8.3, H[2], 1]];
  // ดาว: ลำดับต้องคงเดิม เพราะบันทึกของผู้เล่นอ้างตามลำดับ; ห้ามวางซ้อนแท่น (ชุดทดสอบ starsClear)
  const stars = [],
    arc = (x0, y0, x1, y1, h, n) => {
      for (let i = 0; i < n; i++) { const k = i / (n - 1); stars.push([x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + S(k * PI) * h]); } },
    B2 = H[1], B3 = H[2];
  arc(12.4, 2.6, 12.9, 4.6, 0, 2); arc(15.2, 4.8, 17.4, 4.8, 0, 3); arc(19.2, 2.8, 21.4, 1.6, .2, 2); arc(30.5, 2.1, 31.7, 2.1, 0, 2);
  arc(33.2, .9, 35, .9, .3, 3); arc(41.2, 4.6, 43.4, 4.6, .2, 3); arc(48.9, 1.4, 51.3, 1.4, 1, 3); arc(63, 5.6, 65.4, 5.6, .3, 3);
  stars.push([SR, 3.6], [SL, 5.75], [SR, 7.9], [SL, 10.1], [SR, 12.25], [SR - 2, 13.2]); arc(69, B2 + 1.4, 63.4, B2 + 1.4, .9, 5);
  arc(61.8, B2 + 2, 55.2, B2 + 1.4, .7, 4); arc(38, B2 + .9, 36.6, B2 + .9, .3, 2);
  for (const y of [4.5, 7, 9.5, 12]) stars.push([AT.jump, B2 + y]); arc(35.4, B3 + .9, 37.4, B3 + .9, .3, 3); arc(40.9, B3 + 1, 43, B3 + 1, .9, 3);
  arc(AT.peak - 1.4, B3 + 2, AT.peak + 1, PEAK + 1.2, .3, 2);
  const zoneAt = (x, y) => y >= H[2] - .5 ? x < AT.peak - 5 ? 4 : 5 : y >= H[1] - .6 || x < 80 && y > 9 ? 3 : x < 22 ? 0 : x < 70 ? 1 : 2;
  // ระยะทางตามเส้นทางเดิน ใช้เทียบว่าอะไรมาก่อนหลัง และความคืบหน้าในช่วง
  const path = (x, y) => { const z = zoneAt(x, y);
    return z < 2 ? x :
      z === 2 ? x > 83.7 ? 85.7 + Math.max(0, y) * .6 : x : z === 3 ? x < 33.4 && y > H[1] + 1 ? 148 + (y - H[1]) * .6 : 179.4 - x : 123 + x; },
    span = [0, 22, 70, 94.2, 156, 190.8, 215.8];
  const way = (x, y) => { const z = zoneAt(x, y); return Math.max(0, Math.min(1, (path(x, y) - span[z]) / (span[z + 1] - span[z]))); };
  const camY = (x, y) => { const b = base(y, x), r = y - b; return b + (r < 4 ? Math.max(0, r * .55) : 2.2 + r - 4); };

  const sph = new T.SphereGeometry(1, 16, 12),
    inst = (p, ge, m, list, sh = true) => { const o = new T.InstancedMesh(ge, typeof m === 'string' ? mat(m) : m, list.length), d = new T.Object3D();
      list.forEach((q, i) => { d.position.set(q[0], q[1], q[2]); d.scale.set(q[3], q[4] || q[3], q[5] || q[3]);
        d.rotation.set(q[6] || 0, q[7] || 0, q[8] || 0); d.updateMatrix(); o.setMatrixAt(i, d.matrix); });
      o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const HUES = ['#ff7fb8', '#7fd8ff', '#ffd23f', '#b99cff', '#8fe0c0', '#ff9a6a'];
  // สีของแต่ละชั้น: เนื้อเค้ก จุดในเนื้อ ครีม ทางเดิน
  const LOOK = [['#ffc4d8', ['#ffb0ca', '#ffd6e4', '#ffaac4'], '#fff6fb', '#ffd9ea'], ['#ffdf9e', ['#ffd382', '#ffeabb', '#f8cb74'], '#fffaf0', '#ffeec2'],
    ['#d9c2ff', ['#cdb2fb', '#e8d9ff', '#c4a6f7'], '#fdf8ff', '#eadcff'], ['#a86a3c', ['#99592c', '#bb7d4e', '#8d5127'], '#7a431c', '#93582c']];
  const cake = (cols, rx, ry) => {
    const t = canvas(512, 512,
      c => { c.fillStyle = cols[0]; c.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 34; i++) { c.fillStyle = cols[1][i % 3]; c.beginPath();
          c.ellipse((i * 137) % 512, (i * 211) % 512, 10 + i % 4 * 6, 8 + i % 3 * 4, i, 0, 7); c.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return new T.MeshStandardMaterial({ map: t, roughness: .85 }); };
  function slab(p, x0, x1, top, low, k) {
    const w = x1 - x0, g = G(p, (x0 + x1) / 2, 0, 0), L = LOOK[k], h = top - low,
      ex = (h, d, b, y, m, z) => put(g,
        new T.ExtrudeGeometry(new T.Shape(rrect(w - b * 2, h - b * 2, Math.min(.25, h / 2 - b - .001)).map(q => new T.Vector2(...q))),
          { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 4 }),
        m, 0, y, z);
    ex(h, 6.4, .1, low + h / 2 - .02, cake(L, .22, .22), -5.2);
    for (const q of [.44, .56]) ex(.22, 6.42, .05, low + h * (q - .05), k === 3 ? '#ffd9a8' : '#ff8fae', -5.2 + (q > .5 ? .01 : 0));
    ex(.5, 6.6, .12, top - .25, L[2], -5.3);
    // ครีมไหลย้อยขอบหน้า และน้ำตาลโรย
    const n = Math.round(w / .52), fr = [];
    for (let i = 0; i <= n; i++) fr.push([x0 + .2 + i * (w - .4) / n, top - .46 - (i * 7 % 5) * .07, 1.3, .3, .34 + (i * 7 % 5) * .1, .16]);
    inst(p, sph, L[2], fr);
    const lane = put(g, new T.PlaneGeometry(w - .5, 1.5), new T.MeshStandardMaterial({ color: L[3], roughness: .9 }), 0, top + .006, .1, -PI / 2);
    lane.castShadow = false;
    const by = HUES.map(() => []);
    for (let i = 0; i < w * 2.6; i++) { const x = x0 + .4 + (i * 1.618 * 1.7) % (w - .8), z = i % 4 === 0 ? 1.12 : -1 - (i * .77) % 3.8;
      by[i % 6].push([x, top + .05, z, .05, .15, .05, PI / 2, 0, i * 1.9]); }
    by.forEach((l, i) => l.length && inst(p, sph, HUES[i], l, false));
  }
  const block = (p, x0, x1, top, i) => {
    const w = x1 - x0, g = G(p, (x0 + x1) / 2, 0, -.15), c = ['#ffb0d2', '#ffe0a0', '#c98348'][i],
      bx = (w, h, d, m, y) => puff(g, rrect(w - .12, h - .12, .12), d, .06, m, 0, y, 0, 0, 0, 0, false);
    bx(w, top - .02, 1.9, c, top / 2 - .02);
    if (i < 2) { bx(w + .1, .3, 2, '#fff6fb', top - .15); for (let y = 1; y < top - .4; y += 1) bx(w + .03, .16, 1.94, '#ff7f9f', y);
      for (let k = 0; k < Math.round(w / .5); k++) B(g, .24, '#fff6fb', -w / 2 + .3 + k * .5, top - .3 - (k % 3) * .06, .98, 1, 1.2 + k % 2 * .3, .5); } else {
      for (let k = 0; k < 9; k++) B(g, .11, '#6b3d1e', -w / 2 + .3 + (k * .73) % (w - .5), .25 + (k * .41) % (top - .4), 1.0, 1, 1, .5); }
    Clay.bake(g); };
  // ── ของตกแต่ง ──
  const swirlT = {},
    swirl = col => swirlT[col] || (
      swirlT[col] = canvas(256, 256,
        c => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 256); c.translate(128, 128); c.fillStyle = col;
          for (let i = 0; i < 6; i++) { c.rotate(PI / 3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(70, 10, 128, 80); c.arc(0, 0, 150, .55, 1.05);
            c.quadraticCurveTo(40, 60, 0, 0); c.fill(); } }));
  const sway = [];
  function lolly(p, x, y, z, h, r, col) { const g = G(p, x, y, z); cap(g, .09, h, '#ffffff', 0, h / 2, 0);
    const d = put(g, new T.CylinderGeometry(r, r, .26, 36),
      [mat(col), new T.MeshStandardMaterial({ map: swirl(col), roughness: .25 }), new T.MeshStandardMaterial({ map: swirl(col), roughness: .25 })], 0,
      h + r * .7, 0, PI / 2);
    tor(g, r, .13, col, 0, h + r * .7, 0); const bow = mat('#ff5f8f'); for (const s of [-1, 1]) B(g, .2, bow, s * .2, h - .18, .1, 1.1, .7, .5);
    B(g, .1, bow, 0, h - .18, .16); d.castShadow = true; sway.push([g, x]); return g; }
  function cane(p, x, y, z, s, col = '#ff4f6f') { const g = G(p, x, y, z);
    tube(g, [[0, 0, 0], [0, 1.2, 0], [0, 2, 0], [.18, 2.45, 0], [.6, 2.5, 0], [.8, 2.1, 0]], .16, '#ffffff');
    for (let i = 0; i < 6; i++) tor(g, .16, .045, col, 0, .25 + i * .34, 0, PI / 2 + .45); tor(g, .16, .045, col, .38, 2.53, 0, 0, PI / 2, .3);
    Clay.bake(g).scale.setScalar(s); return g; }
  function house(p, x, y, z, s, col, roof) { const g = G(p, x, y, z);
    puff(g, [[-1.1, 0], [-1.1, 1.7], [0, 2.75], [1.1, 1.7], [1.1, 0]], 1.5, .06, col, 0, 0, 0, 0, 0, 0, false);
    for (const d of [-1, 1]) { const r = G(g, d * .62, 2.32, 0); r.rotation.z = d * -.76;
      puff(r, rrect(1.85, .3, .14), 1.9, .05, roof, 0, 0, 0, 0, 0, 0, false);
      for (let i = 0; i < 4; i++) B(r, .16, '#ffffff', -.7 + i * .46, -.12, 1.0, 1, 1.2, .6); }
    puff(g, [[-.34, 0], [-.34, .6], [0, .98], [.34, .6], [.34, 0]], .06, .05, '#8a4f22', 0, .03, .84, 0, 0, 0, false); B(g, .06, '#ffd23f', .2, .45, .95);
    for (const d of [-1, 1]) { B(g, .2, '#fff3c0', d * .72, 1.05, .8, 1, 1, .4); tor(g, .22, .05, '#ffffff', d * .72, 1.05, .84); }
    B(g, .2, '#fff3c0', 0, 1.75, .8, 1, 1, .4); tor(g, .22, .05, '#ffffff', 0, 1.75, .84);
    for (let i = 0; i < 5; i++) B(g, .1, HUES[i], -.9 + i * .45, 1.42 + (i === 2 ? -9 : 0), .84, 1, 1, .5); Clay.bake(g).scale.setScalar(s); }
  function cupcake(p, x, y, z, s, col) { const g = G(p, x, y, z); lathe(g, [[0, 0], [.6, 0], [.82, .9], [.7, .95], [0, .95]], '#ffb86a');
    for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; cap(g, .05, .75, '#f09a4a', C(a) * .72, .46, S(a) * .72, S(a) * .24, 0, -C(a) * .24); }
    lathe(g, [[.95, .9], [1.0, 1.1], [.78, 1.3], [.82, 1.45], [.55, 1.68], [.58, 1.8], [.25, 2.1], [0, 2.25]], col); B(g, .22, '#ff3f64', 0, 2.38, 0);
    for (let i = 0; i < 9; i++) { const a = i * 2.4; B(g, .06, HUES[i % 6], C(a) * (.9 - i * .07), 1.15 + i * .1, S(a) * (.9 - i * .07)); }
    Clay.bake(g).scale.setScalar(s); }
  /* ชาวเมืองขนม: ตัวมาร์ชเมลโลว์มีแขนขา { root, mood(), tick(t) }; hat = bow (แม่) | cap (น้องมาร์ช) | cream | pudding (ร่างแยกของมาดาม); mask = ใส่หน้ากาก */
  function folk(col, hat, mask) {
    const root = new T.Group(), body = G(root), feet = [-1, 1].map(d => B(root, .16, '#ffb07a', d * .22, .09, .1, 1, .62, 1.25)), g = G(body);
    if (hat === 'pudding') { lathe(g, [[0, .06], [.56, .06], [.6, .16], [.5, .62], [.4, 1], [0, 1.02]], col);
      lathe(g, [[.43, .84], [.46, .95], [.34, 1.1], [0, 1.14]], '#b85a28');
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; cap(g, .07, .12 + i % 3 * .08, '#b85a28', S(a) * .45, .84 - i % 3 * .04, C(a) * .45); }
      B(g, .13, '#ff3f64', 0, 1.24, 0); }
    else { lathe(g, [[0, .1], [.4, .1], [.5, .2], [.5, .95], [.4, 1.08], [0, 1.1]], col);
      if (hat === 'bow') { for (const d of [-1, 1]) B(g, .17, '#ff5f8f', d * .19, 1.17, .16, 1.15, .75, .5); B(g, .09, '#e8337a', 0, 1.17, .22);
        lathe(g, [[.51, .3], [.66, .2], [.6, .16], [.5, .2]], '#ffffff'); }
      if (hat === 'cap') { lathe(g, [[.52, 1], [.5, 1.12], [.36, 1.34], [0, 1.42]], '#4f9dff'); B(g, .28, '#2f78e0', 0, 1.06, .42, 1.25, .2, .9); }
      if (hat === 'cream') { lathe(g, [[.5, 1.0], [.54, 1.12], [.36, 1.28], [.38, 1.36], [.16, 1.56], [0, 1.66]], '#fff6fb');
        B(g, .12, '#ff3f64', 0, 1.7, 0); } }
    const arms = [-1, 1].map(d => { const a = G(g, d * .5, .55, .1); cap(a, .08, .22, col, d * .1, -.08, 0, 0, 0, d * .8); return a; });
    Clay.bakeVC(g); const f = face(body, .54, 0, .62, 0, 1, 1.5, 1, { s: 34, gap: 1.45, dy: 4 }), m = G(body, 0, .66, .56);
    if (mask) { puff(m, [[0, -.42], [-.42, -.1], [-.46, .22], [-.2, .36], [0, .33], [.2, .36], [.46, .22], [.42, -.1]], .07, .05, '#fff3f6', 0, 0, 0);
      const mf = face(m, .44, 0, -.02, -.33, 1, 1, 1, { s: 34, gap: 1.45, dy: 6 }); mf.mood('happy'); star(m, .12, '#ffd23f', .34, .3, .1); }
    m.visible = !!mask;
    let off = 0;
    return { root, body, face: f, mask: m, arms, open() { off = off || .01; },
      wear() { off = 0; m.visible = true; m.position.set(0, .66, .56); m.rotation.set(0, 0, 0); },
      tick(t, dt = 0, hop = 0) { body.position.y = Math.abs(S(t * 5)) * .12 * hop; body.rotation.z = S(t * 2) * .03;
        feet.forEach((q, i) => q.position.y = .09 + Math.max(0, S(t * 8 + i * PI)) * .05 * hop);
        if (off > 0 && off < 1) { off = Math.min(1, off + dt * 1.4); m.position.set(off * 1.3, .66 + S(off * PI) * 1.1 - off * .5, .56 + off * .5);
          m.rotation.z = -off * 5; if (off === 1) m.visible = false; } } };
  }

  function build(scene) {
    const p = new T.Group(); scene.add(p); slabs.forEach(g => slab(p, ...g, H.indexOf(g[2]))); slab(p, ...peak, 3);
    stumps.forEach((s, i) => block(p, s[0], s[1], s[2], i));
    const { boards, board, txt, panel, button } = Signs();
    // ── ตัวเค้กด้านหลัง: ผนังแต่ละชั้นมีแถบแยมและครีม ──
    const flat = o => { o.castShadow = o.receiveShadow = false; };
    [[6, 84.7, 0, 9.2, 0], [33.4, 84.7, H[1], 22.8, 1]].forEach(([a, b, y0, y1, k]) => {
      const w = b - a,
        m = put(p, new T.BoxGeometry(w, y1 - y0, 6),
          cake([['#ffe9c4', ['#ffdfae', '#fff2da', '#fbd79c']], ['#ffd0e2', ['#ffc0d8', '#ffe0ec', '#ffb6d0']]][k], w / 9, (y1 - y0) / 9), (a + b) / 2,
          (y0 + y1) / 2, -9.4);
      m.castShadow = m.receiveShadow = false;
      const strip = (y, h, c, z) => { put(p, new T.BoxGeometry(w + .1, h, 6), c, (a + b) / 2, y, -9.4 + z).receiveShadow = false; };
      strip(y0 + 3.1, .5, k ? '#ffffff' : '#ff8fae', .08); strip(y0 + 6.2, .5, k ? '#b99cff' : '#ffffff', .08); const dots = [];
      for (let i = 0; i < w / 1.1; i++) dots.push([a + .5 + i * 1.1, y1 - .5 - (i % 2) * .12, -6.3, .62, .7, .5]); flat(inst(p, sph, '#fffaf0', dots, false));
      const buds = [[], [], []]; for (let i = 0; i < w / 3.4; i++) buds[i % 3].push([a + 1.7 + i * 3.4, y0 + 4.65 + (i % 2) * .1, -6.35, .34, .34, .2]);
      buds.forEach((l, i) => flat(inst(p, sph, HUES[(i + k * 2) % 6], l, false))); });
    put(p, new T.BoxGeometry(24, .5, 6.4), '#fffaf0', 17.6, 9.25, -9.4).castShadow = false; // ครีมปิดหลังคาชั้นล่างช่วงที่ไม่มีชั้น 2
    // หน้าเค้กชั้นบนสุดด้านหลัง เทียน และท้องฟ้า
    put(p, new T.BoxGeometry(67.4, 1, 9), '#fdf8ff', 67.1, H[2] - .55, -9.6).castShadow = false;
    for (let i = 0; i < 9; i++) { const x = 37 + i * 8; if (Math.abs(x - AT.plaza) < 8.2) continue;
      const g = G(p, x, H[2], -7.4 - i % 2 * 1.6), c = HUES[i % 6]; cap(g, .34, 2.6 + i % 3 * .5, c, 0, 1.5, 0);
      for (let k = 0; k < 4; k++) tor(g, .34, .07, '#ffffff', 0, .5 + k * .7, 0, PI / 2 + .35);
      lathe(g, [[0, 0], [.24, .2], [.16, .6], [0, .95]], mat('#ffe27a', { glow: .7 }), 0, 3.3 + i % 3 * .5, 0); Clay.bake(g); }
    const sky = G(p),
      cotton = (x, y, z, s, c) => { const g = G(sky, x, y, z), m = mat(c, { rough: 1, glow: .16 });
        [[0, 0, 0, 1], [-1, -.15, 0, .72], [1.05, -.12, 0, .75], [.45, .45, -.1, .75], [-.45, .35, .1, .65], [1.75, -.35, 0, .45],
          [-1.65, -.35, 0, .42]].forEach(q => { const b = B(g, q[3], m, q[0], q[1], q[2], 1, .85, .8); b.castShadow = b.receiveShadow = false; });
        g.scale.setScalar(s); return Clay.bake(g); };
    const cl = [[-14, 8, -26, 1.3, '#ffffff'], [-6, 14, -30, 1.4, '#ffd9ec'], [104, 9, -26, 1.4, '#ffffff'], [112, 15, -30, 1.3, '#ffd9ec'],
      [-8, 22, -28, 1.4, '#ffffff'], [2, 30, -34, 1.5, '#e8dcff'], [22, 34, -32, 1.4, '#ffffff'], [44, 33, -34, 1.6, '#ffd9ec'], [66, 35, -32, 1.4, '#ffffff'],
      [88, 33, -34, 1.5, '#e8dcff'], [108, 25, -28, 1.4, '#ffffff'], [32, 30.5, -24, .8, '#ffffff'], [76, 31, -24, .8, '#ffd9ec']].map(q => cotton(...q));
    // ภูเขาไอศกรีมไกล ๆ
    const hill = (z, y, r, sp, o, cols) => { const by = cols.map(() => []);
      for (let i = 0; i < 9; i++) by[i % cols.length].push([-34 + o + i * sp + (i > 3 ? 44 : 0), y, z, r, r * .75, r * .6]);
      by.forEach((l, i) => inst(p, new T.SphereGeometry(1, 32, 20), mat(cols[i], { rough: 1 }), l, false)); };
    hill(-24, -3, 9, 14, 0, ['#ffc4dc', '#c9f0dc', '#fff0c4']); hill(-38, -3, 15, 21, 4, ['#e3d2ff', '#ffd9c4']);
    put(p, new T.PlaneGeometry(320, 70), mat('#ffd9e8', { rough: 1 }), 49, -1.8, -36, -PI / 2).castShadow = false;
    // ── แม่น้ำช็อกโกแลตและน้ำตกหลังแม่น้ำ ──
    const flowT = canvas(128, 256,
      c => { c.fillStyle = '#a5683a'; c.fillRect(0, 0, 128, 256); c.fillStyle = '#c4884f';
        for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(8 + i * 21, (i * 97) % 200, 8, 90 + i % 3 * 30, 4); c.fill(); } });
    flowT.wrapS = flowT.wrapT = T.RepeatWrapping; const chocM = new T.MeshStandardMaterial({ color: '#7a431c', roughness: .18 });
    for (const [a, b, h] of gaps) {
      const low = h ? 8.9 : -5, w = put(p, new T.BoxGeometry(b - a + .3, h - 1.15 - low, 6.3), chocM, (a + b) / 2, (h - 1.15 + low) / 2, -2.05);
      w.castShadow = false;
      if (h) { const f = put(p, new T.PlaneGeometry(b - a - 2, 9.6), new T.MeshStandardMaterial({ map: flowT, roughness: .2 }), (a + b) / 2, h + 3.6, -6.05);
        f.castShadow = f.receiveShadow = false;
        for (let i = 0; i < 6; i++) B(p, .55, '#fff3e0', a + 1.2 + i * (b - a - 2.4) / 5, h - 1.1, -5.6, 1.2, .6, .8); } }
    // ── บ้านขนมปังขิง อมยิ้ม ลูกกวาดไม้เท้า คัพเค้ก (เว้นที่มีป้ายให้อ่าน) ──
    [[3.2, 0, -4.2, 1.1, '#c98348', '#ff8fbd'], [25.4, 0, -4.4, 1.15, '#d9965a', '#7fd8ff'], [36, 0, -4.3, 1, '#c98348', '#b99cff'],
      [56, 0, -4.4, 1.15, '#d9965a', '#8fe0c0'], [66.6, 0, -4.4, 1, '#c98348', '#ff8fbd'], [73.6, H[1], -4.3, 1, '#d9965a', '#ffb43c'],
      [44.2, H[1], -4.4, 1.1, '#c98348', '#7fd8ff'], [51, H[1], -4.5, 1, '#d9965a', '#ff8fbd'],
      [41.4, H[2], -4.4, 1.1, '#c98348', '#ff8fbd']].forEach(q => house(p, ...q));
    [[-3, 0, 2.4], [8.4, 0, 2.9], [22.4, 0, 3], [29, 0, 2.5], [39.6, 0, 3.1], [47.2, 0, 2.6], [59.8, 0, 2.4], [70, 0, 2.8], [94, 0, 3.1], [100, 0, 2.6],
      [70.6, H[1], 2.5], [81, H[1], 2.8], [47.6, H[1], 2.3], [53.6, H[1], 2.6], [40.4, H[1], 2.7], [36.4, H[1], 2.4], [36, H[2], 2.6], [46, H[2], 2.5],
      [67.8, H[2], 2.6]].forEach(([x, y, h], i) => lolly(p, x, y, -3.5 - (i * 7 % 5) * .3, h, .85 + i % 3 * .1, HUES[(i * 5) % 6]));
    [[-8, 0, 1.3], [23.9, 0, .9], [33.4, 0, .8], [44.6, 0, .8], [62, 0, .8], [96.6, 0, 1.3], [83, H[1], .8], [47, H[1], .7], [37.6, H[1], .8], [35, H[2], .8],
      [48, H[2], .7], [AT.peak + 2.4, PEAK, .9], [AT.peak + 9.6, PEAK, .8]].forEach(([x, y, s], i) => cupcake(p, x, y, y === PEAK ? -3.9 : -3 - i % 2 * .6, s,
      ['#ffb0d2', '#bfe9ff', '#fff0b8', '#dccbff'][i % 4]));
    [[-5.4, 0, 1.2], [34.6, H[1], 1], [84, H[1], 1], [34.2, H[2], .9], [AT.peak + .9, PEAK, .9], [98.8, PEAK, 1.2]].forEach(([x, y, s], i) => cane(p, x, y,
      -2.2, s, i % 2 ? '#4fb8ff' : '#ff4f6f'));
    // รั้วครีมกันเดินเลยขอบซ้ายของชั้น 2
    { const f = G(p, 28.1, H[1], 0); for (const z of [-1.2, 0, 1.1]) { cap(f, .16, 1, '#ffffff', 0, .6, z); B(f, .26, '#ff7fb8', 0, 1.3, z); }
      cap(f, .1, 2.4, '#ffd9ea', 0, .85, 0, PI / 2); Clay.bake(f); }
    // ── ป้ายชื่อช่วง ──
    const sign = (x, y, w, s, bg, h = 3) => { const g = G(p, x, y, -2.6);
      for (const d of [-1, 1]) { cap(g, .11, h, '#ffffff', d * (w / 2 - .4), h / 2, -.1);
        for (let i = 0; i < 5; i++) tor(g, .12, .035, '#ff6f91', d * (w / 2 - .4), .4 + i * h / 5.5, -.1, PI / 2 + .4); }
      puff(g, rrect(w, .92, .32), .12, .08, bg, 0, h + .3, 0, 0, 0, 0, false); for (const d of [-1, 1]) B(g, .25, '#ff3f64', d * (w / 2 - .1), h + .8, .05);
      Clay.bake(g); board(g, w - .1, .84, 0, h + .3, .22, (c, W2, H2) => txt(c, s, W2 / 2, H2 / 2 + 5, 94, '#ffffff')); return g; };
    const Z = Content2.signs; const townSign = sign(-1.2, 0, 4.2, Z.town, '#e0559a', 3.4); townSign.visible = false;
    const stairSign = sign(83.7, 0, 4, Z.stair, '#7a4fd0', 4.9); sign(78, H[1], 4.6, Z.river, '#8a4f22', 2.8);
    const plazaSign = sign(AT.plaza, H[2], 3.9, Z.plaza, '#7a4fd0', 5);
    // ── แท่นเหยียบ ──
    const BC = '#dca05a', BH = '#ff9a4a', padM = pads.map(([x, y, w, col, bounce, kind]) => { const g = G(p, x, 0, 0), h = G(g, 0, y, 0); h.g = g;
      if (bounce) { lathe(h, [[0, -.4], [1.0, -.4], [1.06, -.25], [.98, -.05], [.7, .08], [0, .12]], mat(col, { op: .9, rough: .12 }));
        lathe(h, [[0, -.42], [1.18, -.42], [1.16, -.32], [0, -.3]], '#fff6fb'); B(h, .2, '#ffd0e6', -.4, .06, .3, 1.4, .4, .8);
        for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; B(h, .1, '#ffffff', C(a) * .86, .06, S(a) * .86, 1, .7, 1); } h.scale.set(w, 1.1, w * .8);
        h.sy = 1.1; return h; }
      if (kind === 'move') { puff(h, rrect(1.9, 1.15, .08), .1, .04, '#f0bf7a', 0, -.1, 0, -PI / 2, 0, 0, false);
        puff(h, rrect(1.84, 1.1, .08), .1, .02, '#fff3e0', 0, -.24, 0, -PI / 2, 0, 0, false);
        puff(h, rrect(1.9, 1.15, .08), .1, .04, '#e0a45a', 0, -.38, 0, -PI / 2, 0, 0, false);
        for (let i = -3; i < 4; i++) put(h, new T.BoxGeometry(.03, .03, 1.1), '#d08f45', i * .24, -.005, 0);
        for (let i = -1; i < 2; i++) put(h, new T.BoxGeometry(1.84, .03, .03), '#d08f45', 0, -.005, i * .3); Clay.bake(h);
        for (const d of [-1,
          1]) puff(h, [[.1, .16], [.42, 0], [.1, -.16]].map(q => [q[0] * d, q[1]]), .03, .02, '#e8337a', d * .3, .02, .1, -PI / 2, 0, 0, false);
        h.scale.set(w, 1, w * .95); return h; }
      if (kind === 'leaf') {
        const m = new T.MeshStandardMaterial({ color: BC, roughness: .7 }),
          pts = Array.from({ length: 40 }, (_, i) => { const a = i / 40 * PI * 2, r = .97 + S(a * 14) * .035; return [C(a) * r, S(a) * r]; });
        puff(h, pts, .12, .05, m, 0, -.12, 0, -PI / 2, 0, 0, false);
        for (let i = 0; i < 7; i++) { const a = i * PI / 3, r = i ? .52 : 0; B(h, .07, '#9a6427', C(a) * r, -.01, S(a) * r, 1, .4, 1); }
        h.scale.set(w, 1, w * .85); h.m = m; return h; }
      if (kind === 'step') { puff(h, rrect(1.9, 1.2, .5), .2, .08, col, 0, -.18, 0, -PI / 2, 0, 0, false);
        for (let i = -1; i < 2; i++) put(h, new T.BoxGeometry(.2, .02, 1.22), '#ffffff', i * .5, .005, 0, 0, .35, 0);
        for (const d of [-1,
          1]) puff(h, [[0, 0], [.34, .3], [.26, 0], [.34, -.3]].map(q => [q[0] * d, q[1]]), .08, .03, '#fff6fb', d * .98, -.16, 0, -PI / 2, 0, 0, false);
        Clay.bake(h); h.scale.set(w, 1, w * .85); return h; }
      if (kind === 'cloud') { for (let i = -5; i < 6; i++) B(h, .56 - Math.abs(i) * .03, '#ffffff', i * .8, -.44 + (i & 1) * .06, i % 3 * .16, 1.1, .8, 1.2);
        h.sy = 1; return h; }
      // มาการอง
      lathe(h, [[0, -.05], [.8, -.05], [.98, -.13], [.96, -.24], [0, -.26]], col);
      lathe(h, [[0, -.24], [.9, -.24], [.92, -.32], [.88, -.4], [0, -.4]], '#fff6fb');
      lathe(h, [[0, -.4], [.96, -.4], [.98, -.5], [.8, -.6], [0, -.62]], col); lathe(h, [[0, -.02], [.78, -.02], [.8, -.06], [0, -.06]], '#ffffff');
      Clay.bake(h); h.scale.set(w, 1, w * .85); return h; });
    // มาการองลัด: โผล่เมื่อช่วยคู่แรกครบ
    let bk = -1; padM[BONUS].g.visible = padM[CLOUD].g.visible = false;
    const openBonus = now => { if (bk >= 0) return; bk = now ? 1 : 0; pads[BONUS].off = false; padM[BONUS].g.visible = true; };
    // ── กล่องขนมปริศนา: ฟาดแล้วแตก ──
    const boxM = boxes.map(([x, y, heart], i) => { const g = G(p, x, y, -.85), k = G(g), c = ['#ff8fbd', '#8fd8ff', '#b99cff'][i];
      puff(k, rrect(1.24, 1, .1), 1.1, .06, c, 0, .55, 0, 0, 0, 0, false);
      for (const d of [-1, 1]) put(k, new T.BoxGeometry(.2, 1.14, 1.27), '#fff6fb', d * .36, .55, 0);
      puff(k, rrect(1.42, .26, .1), 1.28, .05, '#ffd23f', 0, 1.16, 0, 0, 0, 0, false);
      for (const d of [-1, 1]) { const b = B(k, .22, '#ff4f7f', d * .22, 1.42, 0, 1.2, .75, .7); b.rotation.z = d * .4; } B(k, .12, '#e8337a', 0, 1.4, .06);
      Clay.bake(k);
      board(k, .8, .8, 0, .56, .64,
        (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, w * .44, 0, 7); c.fill();
          txt(c, '?', w / 2, h / 2 + w * .03, w * .66, '#7a4fd0'); });
      return { x, y, heart: !!heart, g, k, open: false, shake: 0 }; });
    let sk = -1; stairSign.visible = false; STAIR.forEach(i => padM[i].g.visible = false);
    const openStair = now => { if (sk >= 0) return; sk = now ? 9 : 0; stairSign.visible = true;
      STAIR.forEach(i => { pads[i].off = false; padM[i].g.visible = true; }); };
    // ── ชิ้นส่วนแชท: กล่องข้อความวางบนหน้าจอมือถือ ──
    const gems = PARTS.map(([x, y], i) => { const v = Content2.parts[i], g = G(p, x, y, 0), f = G(g); glow(f, 3.4, v.col, 0, 0, -.4, .55);
      puff(f, rrect(2.9, 1.2, .28), .1, .06, v.col, 0, 0, -.12, 0, 0, 0, false);
      puff(f, [[-.95, -.5], [-.35, -.5], [-1.05, -.95]], .1, .04, v.col, 0, 0, -.12, 0, 0, 0, false);
      board(f, 2.86, 1.16, 0, 0, .06,
        (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(14, 14, w - 28, h - 28, 46); c.fill();
          v.text.split('|').forEach((s, k) => txt(c, s, w / 2, h / 2 + (k - .5) * 74 + 4, 56, '#3d2360')); });
      g.f = f; return g; });
    const healM = heals.map(([x, y]) => {
      const g = G(p, x, y - .19, 0), k = G(g), hp = [[0, -.5], [-.42, -.1], [-.46, .25], [-.2, .42], [0, .22], [.2, .42], [.46, .25], [.42, -.1]];
      puff(k, hp.map(q => [q[0] * 1.22, q[1] * 1.2 - .01]), .06, .05, mat('#ffffff', { glow: .3 }), 0, 0, -.12);
      puff(k, hp, .16, .13, mat('#ff1f3d', { rough: .3, glow: .12 }), 0, 0, 0); B(k, .07, '#ffc2cb', -.24, .2, .27, 1.3, 1, .4); Clay.bakeVC(k);
      glow(g, 2.3, '#ff8aa0', 0, 0, -.35, .7); board(g, .9, .5, .52, .56, .4, (c, w, h) => txt(c, '+1', w / 2, h / 2 + 4, 84, '#ffffff', '#c4102c'));
      g.scale.setScalar(.55);
      return g; });
    // ── ประตูแสงกั้นทาง ──
    const gates = Object.entries(gateX).map(([id, [x, y]]) => { const g = G(p, x, y, 0);
      for (const z of [-1.5, 1.35]) { cap(g, .17, 1.3, '#ffffff', 0, .8, z);
        for (let i = 0; i < 3; i++) tor(g, .17, .05, '#ff4f6f', 0, .4 + i * .42, z, PI / 2 + .4); B(g, .32, '#ff7fb8', 0, 1.75, z); }
      Clay.bake(g);
      const wall = G(g), m = new T.MeshBasicMaterial({ color: '#ffb0e0', transparent: true, opacity: .4, depthWrite: false, side: T.DoubleSide }),
        q = put(wall, new T.BoxGeometry(.14, 5.4, 2.7), m, 0, 2.7, -.05);
      q.castShadow = q.receiveShadow = false;
      for (let i = 0; i < 5; i++) { const s = star(wall, .2, mat('#ffffff', { glow: .5 }), 0, .6 + i * .95, .5 - (i % 2)); s.rotation.y = .5; }
      return { id, x, y, open: false, wall, k: 1 }; });
    const openGate = (id, now) => { const g = gates.find(g => g.id === id); g.open = true; if (now) { g.k = 0; g.wall.visible = false; } };
    // ── จุดพัก: คัพเค้กผลึก ──
    const cpM = cps.map(([x, y], i) => { const g = G(p, x, y, -1.25); if (!i) g.visible = false; cap(g, .08, 1.3, '#ffffff', 0, .7, 0);
      for (let k = 0; k < 4; k++) tor(g, .085, .03, '#ff6f91', 0, .25 + k * .3, 0, PI / 2 + .4);
      lathe(g, [[.12, 1.35], [.5, 1.55], [.42, 1.62], [0, 1.6]], '#ffb0d2'); Clay.bake(g);
      const c = Clay.crystal(g, .34, '#ffffff', 0, 2.1, 0), gl = glow(g, 2.4, '#5fe4ff', 0, 2.1, -.2, .15);
      return { x, y, on: false, used: false, g, c, gl, s0: c.scale.x }; });
    // ── ยอดเค้ก: เทียนรอบลาน ──
    for (let i = 0; i < 8; i++) { const g = G(p, AT.peak + 2.8 + i * 2.5, PEAK, -4.9), c = HUES[i % 6]; cap(g, .2, 1.3 + i % 3 * .3, c, 0, .8, 0);
      lathe(g, [[0, 0], [.15, .12], [.1, .36], [0, .58]], mat('#ffe27a', { glow: .7 }), 0, 1.75 + i % 3 * .3, 0); Clay.bake(g); }
    let clock = 0; const gold = () => mat('#ffc91c', { glow: .25, rough: .25 }), starM = stars.map(([x, y]) => star(p, .2, gold(), x, y, 0));
    return {
      beds: [], winds: [], ease, group: p, gems, heals: healM, stars: starM, gates, openGate, openStair, openBonus, boxes: boxM, plazaSign, townSign,
        cps: cpM, button, board, txt, panel, folk,
      markStars(own) {
        starM.forEach((s, i) => { s.own = !!own[i]; s.material = own[i] ? mat('#fff3cf', { op: .34 }) : gold(); s.castShadow = !own[i]; s.visible = true;
          s.scale.setScalar(own[i] ? .8 : 1); }); },
      refresh() { boards.forEach(b => b.draw()); },
      tick(t, cx = 0, dt = 0) {
        sway.forEach(([g, x]) => g.rotation.z = S(t * .9 + x) * .03); sky.position.x = (cx - 45) * .5;
        cl.forEach((c, i) => c.position.y += S(t * .3 + i) * .0012); flowT.offset.y = t * .22;
        gems.forEach((g, i) => { g.f.rotation.y = S(t * 1.6 + i) * .22; g.f.position.y = S(t * 2.5 + i) * .08; });
        healM.forEach(g => { const k = (t * 1.25) % 1; g.children[0].scale.setScalar(1 + .16 * Math.max(0, S(k * PI * 5)) * (k < .6 ? 1 : 0)); });
        starM.forEach((s, i) => s.rotation.y = t * 2.4 + i * .4);
        padM.forEach((h, i) => { const s = h.sy || 1; h.scale.y += (s + (pads[i][4] ? S(t * 5) * .2 : 0) - h.scale.y) * .15; });
        gates.forEach(g => {
          if (g.open && g.k > 0) { g.k = Math.max(0, g.k - dt * 1.8); g.wall.scale.y = Math.max(.01, g.k); if (!g.k) g.wall.visible = false; }
          g.wall.children[0].material.opacity = .36 + S(t * 3) * .08; });
        if (bk >= 0 && bk < 1) { bk = Math.min(1, bk + dt * 1.6); const k = Math.max(.01, bk + S(bk * PI) * .25), q = pads[BONUS];
          padM[BONUS].scale.set(q[2] * k, k, q[2] * .85 * k); }
        boxM.forEach((b, i) => { b.shake = Math.max(0, b.shake - dt); b.k.rotation.z = S(t * 2.2 + i) * .04 + S(t * 45) * b.shake * .3;
          b.k.scale.y = 1 + S(t * 3 + i) * .03; });
        if (sk >= 0 && sk < 9) { sk += dt * 1.3;
          STAIR.forEach((i, n) => { const k = Math.max(0, Math.min(1, sk * 1.6 - n * .45)), q = pads[i];
            padM[i].scale.set(q[2] * Math.max(.01, k), Math.max(.01, k), q[2] * .85 * Math.max(.01, k)); padM[i].position.y = q[1] - (1 - k) * 2; }); }
        cpM.forEach(c => { c.c.rotation.y = t * (c.on && !c.used ? 2 : .5); c.c.scale.setScalar(c.c.scale.x + ((c.used ? .45 : 1) * c.s0 - c.c.scale.x) * .1);
          c.gl.material.opacity += ((c.used ? 0 : c.on ? .95 : .15) - c.gl.material.opacity) * .08; });
      },
      // เมฆรองใต้บันไดลูกกวาด: คืน true เมื่อขยับไปที่ใหม่
      cloud(y) { const q = pads[CLOUD]; if (!q.off && q[1] === y) return false; q[1] = padM[CLOUD].position.y = y; q.off = false;
        return padM[CLOUD].g.visible = true; },
      squash(i) { padM[i].scale.y = pads[i][4] ? .5 : .6; },
      /* เวเฟอร์เลื่อนซ้ายขวา; บิสกิตสั่น .9 วิแล้วยุบ และกลับมาใน 3 วิ (พลาดครบ 2 ครั้ง: ช้าลงและอยู่ได้นานขึ้น) */
      movePads(dt) {
        const hold = ease.river ? 1.6 : .9; clock += dt * (ease.river ? .65 : 1); pads.forEach((q, i) => {
          if (q.mv) { const x = q.mv[0] + S(clock * q.mv[2] + q.mv[3]) * q.mv[1]; q.dx = x - q[0]; q[0] = x; padM[i].g.position.x = x; }
          if (q[5] === 'leaf') { const h = padM[i], end = hold + 2.2; if (q.k > 0) q.k += dt;
            if (q.k > end) { q.k = 0; q.off = false; } else q.off = q.k > hold; h.m.color.set(q.k ? BH : BC); h.g.rotation.z = 0;
            h.g.position.x = q[0] + (q.k && !q.off ? S(q.k * 55) * .05 : 0); const y = q.off ? q.k > end - .4 ? -2 * (end - q.k) / .4 : -(q.k - hold) * 5 : 0;
            h.g.position.y = Math.max(-2, y); h.g.visible = !(q.off && q.k > hold + .4 && q.k < end - .4); }
        });
      }
    };
  }
  function lights(scene) {
    scene.background = canvas(8, 512,
      c => { const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#8fb8ff'); g.addColorStop(.45, '#d9c9ff'); g.addColorStop(.75, '#ffd9ec');
        g.addColorStop(1, '#fff3d8'); c.fillStyle = g; c.fillRect(0, 0, 8, 512); });
    scene.fog = new T.Fog('#ffe0f0', 24, 105);
    scene.add(new T.HemisphereLight('#ffffff', '#ffc4dc', 1.9)); const sun = new T.DirectionalLight('#fff1e0', 2.4); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -8, near: 1, far: 50 });
    sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun, sun.target);
    return (x, y = 0) => { sun.position.set(x - 7, y + 15, 12); sun.target.position.set(x, y, -2); };
  }
  return { H, PEAK, floors, floorAt, base, camY, zoneAt, path, way, drop: 3.4, minX: -6, maxX: 93.7, camX: [-1, 90], roll: -99, stars, posts, build, lights,
    topOf, stumps, grounds, gaps, pads, gateX, cps, npcX, mons, extras, STAIR, BONUS, PAIR, AT };
})();
