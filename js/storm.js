/* โหมดพิเศษ "ศึกพายุดาว": ลานกว้างไม่มีขอบ มองจากมุมสูง ฝูงศัตรูมากขึ้นตามเวลา เก็บผลึกแล้วเลือกพลัง
   แกน x = ซ้ายขวา, z = ลึกเข้าไป (บวก = เข้าหากล้อง); ศัตรูทั้งฝูงวาดด้วย Herd; ข้อความอยู่ใน content6.js
   ทุกตัวเลขความยากอยู่ใน RULE และ KIND */
function makeStorm({ R, ui, cam, keys, press, resize, coarse }) {
  const { T, G } = Clay, C6 = Content6, $ = i => document.getElementById(i), S = Math.sin, C = Math.cos, PI = Math.PI,
    rnd = (a, b) => a + Math.random() * (b - a),
    cl = (v, a, b) => Math.max(a, Math.min(b, v)), pickOne = l => l[Math.random() * l.length | 0], snd = Sound.play,
    mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  /* ── ความยาก: m = นาทีที่เล่นมาแล้ว ── */
  const RULE = {
    cap: 40, capLow: 25, // ศัตรูพร้อมกันบนจอ (ภาพแบบลื่น 25)
    alive: m => 7 + m * 9, every: m => Math.max(.13, .95 - m * .2),
    hp: m => (1 + Math.max(0, m - 1) * .28) * (m > 5 ? Math.pow(1.3, m - 5) : 1), speed: m => 1 + m * .045 + Math.max(0, m - 5) * .16,
    xp: l => Math.round(4 + l * 2.4), inv: m => m > 6 ? 1.1 : 1.5, big: 38, // ช่วยกี่ตัวเกจท่าใหญ่เต็ม
    chiefs: [90, 210], chiefEvery: 120, rushEvery: 45
  };
  /* ชนิดศัตรู: hp พลัง, sp ความเร็ว, xp ผลึก, fly ลอยสูง, way วิธีเข้าหา (walk เดินตรง, weave ส่ายไปมา, dash เตือนแล้วพุ่ง, shoot ยิงจากไกล, roll กลิ้งผ่าน) */
  const KIND = { mushroom: { hp: 2, sp: 1.75, xp: 1 }, bee: { hp: 2, sp: 2.5, xp: 1, fly: .75, way: 'weave' }, jelly: { hp: 4, sp: 1.6, xp: 1 },
    candy: { hp: 2, sp: 6.4, xp: 1, fly: .1, way: 'roll' }, mask: { hp: 4, sp: 2.3, xp: 2, fly: .5, way: 'weave' },
      angler: { hp: 4, sp: 1.8, xp: 2, fly: .5, way: 'dash' },
    crab: { hp: 8, sp: 1.4, xp: 2 }, mole: { hp: 7, sp: 1.9, xp: 2 }, bat: { hp: 3, sp: 3, xp: 1, fly: 1, way: 'weave' },
      spider: { hp: 5, sp: 1.5, xp: 2, way: 'shoot' },
    cloud: { hp: 5, sp: 1.6, xp: 2, fly: .7, way: 'shoot' }, owl: { hp: 6, sp: 2, xp: 2, fly: .3, way: 'dash' } };
  const WAVES = [['mushroom', 'mushroom', 'bee'], ['jelly', 'jelly', 'mushroom', 'candy'], ['crab', 'angler', 'bee', 'jelly'], ['mole', 'bat', 'bat', 'spider'],
    ['cloud', 'owl', 'mask', 'mole']], CHIEF = ['chief', 'crab', 'owl', 'jelly', 'mole'], MED = [['gold', 480], ['silver', 300], ['bronze', 180]],
    medalOf = s => (MED.find(m => s >= m[1]) || [null])[0];
  const scene = new T.Scene(), sun = new T.DirectionalLight('#fff1d6', 2.3); scene.add(new T.HemisphereLight('#ffffff', '#f0c8e6', 2), sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(512, 512); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 26 });
  sun.shadow.normalBias = .03; sun.shadow.radius = 4;
  const hero = makeLinRig(), fade = makeFade(hero.root), fx = makeVFX(scene), herd = Herd.make(scene, 60); scene.add(hero.root);

  // ── พื้นและของตกแต่ง 5 ฉาก เลื่อนตามผู้เล่น จึงเดินได้ไม่มีขอบ ──
  const TILE = 9, NX = 36, NZ = 34,
    GROUND = [['#b5e88f', '#a3dc7d'], ['#ffd9e8', '#ffc6dc'], ['#a9e4f2', '#95d8ec'], ['#b9b2ee', '#a9a1e4'], ['#c3d8f8', '#b0c9f3']];
  const tex = GROUND.map(([a, b], z) => { const t = Clay.canvas(512, 512, c => { c.fillStyle = a; c.fillRect(0, 0, 512, 512); c.fillStyle = b;
    if (z === 2) { c.strokeStyle = b; c.lineWidth = 16; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = (i * 197) % 512, y = i * 57 + 20;
      for (const d of [-512, 0, 512]) { c.beginPath(); c.moveTo(x + d, y); c.quadraticCurveTo(x + d + 45, y - 26, x + d + 90, y);
        c.quadraticCurveTo(x + d + 135, y + 26, x + d + 180, y); c.stroke(); } } } else
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) { c.beginPath();
        c.roundRect(i * 256 + 8, j * 256 + 8, 240, 240, z === 3 ? 26 : z === 4 ? 118 : 62); c.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(90 / TILE, 90 / TILE); return t; });
  const floor = [0, 1].map(i => {
    const m = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshLambertMaterial({ map: tex[0], transparent: !!i, opacity: i ? 0 : 1 }));
    m.rotation.x = -PI / 2; m.position.y = i * .004 - .01; m.receiveShadow = true; m.renderOrder = -2 + i; m.visible = !i; scene.add(m); return m; });
  const decoOf = [
    [g => { Clay.cap(g, .035, .22, '#4fbf5a', 0, .15, 0);
      for (let i = 0; i < 5; i++) { const a = i * PI * .4; Clay.B(g, .11, '#ff8fc0', C(a) * .13, .32, S(a) * .13, 1, .5, 1); }
      Clay.B(g, .08, '#ffd23f', 0, .36, 0); },
      g => { for (const d of [-1, 0, 1]) Clay.puff(g, [[-.05, 0], [.05, 0], [d * .12, .34]], .02, .02, '#6fcf6a', d * .09, 0, 0, 0, 0, 0, false); }],
    [g => { Clay.cap(g, .03, .4, '#fff6fb', 0, .22, 0); Clay.B(g, .2, '#ff86b6', 0, .55, 0, 1, 1, .5); Clay.tor(g, .1, .025, '#ffffff', 0, .55, .09); },
      g => { Clay.B(g, .17, '#8fe0c8', 0, .08, 0, 1.3, .7, 1.3); Clay.B(g, .07, '#ffffff', .05, .2, 0); }],
    [g => { Clay.B(g, .2, '#ffb39a', 0, .06, 0, 1.2, .5, 1); for (const d of [-1, 0, 1]) Clay.B(g, .055, '#ffe3d6', d * .11, .15, .06, .6, .7, 1.8); },
      g => {
        for (const [x, h, c] of [[-.12, .3, '#ff8fa8'], [.05, .45, '#ff7a98'], [.2, .25, '#ff8fa8']]) Clay.cap(g, .055, h, c, x, h / 2, 0, 0, 0, -x * 1.2); }],
    [g => { Clay.crystal(g, .34, '#7fd8ff', 0, .24, 0, 0, 0, .15); Clay.crystal(g, .22, '#ff9ae0', .24, .14, .06, 0, 0, -.35); },
      g => { Clay.B(g, .2, '#8d84cf', 0, .05, 0, 1.3, .7, 1); Clay.B(g, .12, '#a49be0', .2, .03, .1); }],
    [g => { for (const [x, r] of [[-.22, .17], [0, .24], [.24, .16]]) Clay.B(g, r, '#ffffff', x, .1, 0, 1, .8, 1); },
      g => { Clay.star(g, .2, '#f4f8ff', 0, .06, 0, -PI / 2, 0, 0); }]];
  const deco = decoOf.map((l, z) => l.map((f, j) => { const g = new T.Group(); f(g);
    const p = Herd.bake(g, .03)[0], n = j ? 34 : 26, m = new T.InstancedMesh(p.geo, p.mat, n);
    m.frustumCulled = false; m.visible = false; scene.add(m);
    return { m, z,
      at: Array.from({ length: n },
        (_, i) => { const q = (i * 7919 + z * 131 + j * 977) % 1000 / 1000;
          return [((i * .618 + j * .31) % 1) * NX, ((i * .7549 + q * .05) % 1) * NZ, q * 6.3, .8 + q * .6]; }) }; })).flat();

  // ── ของที่วาดเป็นชุด: เงา ผลึก ลูกพลังศัตรู ดาวหมุน ──
  const O = new T.Object3D(), K = new T.Color(),
    many = (geo, mat, n, order = 0) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.count = 0; m.renderOrder = order;
    for (let i = 0; i < n; i++) m.setColorAt(i, K.set('#fff')); scene.add(m); return m; },
    lay = (m, i, x, y, z, s, ry = 0, c, sy = s) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.set(s, sy, s); O.updateMatrix();
      m.setMatrixAt(i, O.matrix); if (c) m.setColorAt(i, K.set(c)); },
    done = (m, n) => { m.count = n; m.visible = n > 0;
      if (n) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } };
  const flatGeo = new T.PlaneGeometry(1, 1).rotateX(-PI / 2),
    shade = many(flatGeo, new T.MeshBasicMaterial({ map: Clay.shadowTex(), transparent: true, depthWrite: false }), 124, -1),
    gemM = many(new T.OctahedronGeometry(.2).scale(1, 1.35, 1), new T.MeshStandardMaterial({ roughness: .2, emissive: '#ffffff', emissiveIntensity: .18 }),
      170),
    shotM = many(new T.SphereGeometry(.24, 14, 10), new T.MeshLambertMaterial({ emissive: '#ff3f6a', emissiveIntensity: .55 }), 60),
    starM = many(Clay.star(new T.Group(), .42, '#ffd23f', 0, 0, 0).geometry.clone().rotateX(-PI / 2),
      new T.MeshStandardMaterial({ color: '#ffd23f', roughness: .3, emissive: '#ffb400', emissiveIntensity: .5 }), 4);
  // วงเตือนบนพื้น: วงแดงเต็มเมื่อไรคือโดน; แถบแดง = แนวที่จะพุ่งหรือกลิ้งมา
  const paint = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false }),
    disc = new T.CircleGeometry(1, 40).rotateX(-PI / 2),
    mk = (geo, c, op, y, n) => Array.from({ length: n },
      () => { const m = new T.Mesh(geo, paint(c, op)); m.position.y = y; m.visible = false; m.renderOrder = 1; scene.add(m); return m; }),
    zoneA = mk(disc, '#ff3f6a', .2, .02, 6), zoneB = mk(disc, '#ff3f6a', .34, .025, 6), lane = mk(flatGeo, '#ff3f6a', .28, .022, 8),
      gooM = mk(disc, '#ffb52e', .5, .015, 4),
    glow = (c, op) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false }),
      box = new T.BoxGeometry(1, 1, 1).translate(0, 0, .5),
    rays = [0, 1].map(() => { const g = G(scene); g.add(new T.Mesh(box, glow('#ff7ad0', .8)), new T.Mesh(box, glow('#ffffff', .95))); g.visible = false;
      return g; }),
    jets = [0, 1].map(() => { const g = G(scene); g.add(new T.Mesh(box, glow('#5fc8ff', .7)), new T.Mesh(box, glow('#ffffff', .75))); g.visible = false;
      return g; }),
    boltG = (() => { const p = [[0, 0], [.35, 1.3], [.02, 1.5], [.5, 3], [.1, 3.2], [.7, 6], [.25, 6], [-.32, 3], [.02, 2.8], [-.35, 1.3], [-.05, 1.15]];
      return new T.ShapeGeometry(new T.Shape(p.map(q => new T.Vector2(...q)))); })(),
        bolts = [0, 1, 2].map(() => {
          const m = new T.Mesh(boltG, new T.MeshBasicMaterial({ color: '#fff3a0', side: T.DoubleSide, transparent: true, depthWrite: false }));
      m.visible = false; m.renderOrder = 7; scene.add(m); return m; });
  const crowns = [0, 1].map(() => { const g = new T.Group(); Cast.crown(g, 1, 0, 0, 0); const o = new T.Group();
    Herd.bake(g, .04).forEach(p => o.add(new T.Mesh(p.geo, p.mat))); o.visible = false; scene.add(o); return o; }),
    hearts = Array.from({ length: 4 },
      () => { const o = new T.Group(), g = new T.Group();
        Clay.puff(g, [[0, -.5], [-.42, -.1], [-.46, .25], [-.2, .42], [0, .22], [.2, .42], [.46, .25], [.42, -.1]], .12, .12, '#ff1f3d');
      o.add(g); o.scale.setScalar(.72); o.visible = false; scene.add(o); return o; });

  // ── สถานะของรอบ ──
  const P = { x: 0, z: 0, vx: 0, vz: 0, a: 0, hp: 5, max: 5, inv: 0, fade: 0, dodge: 0, dcd: 0, atk: 0, dur: .34, n: 0, next: 0, hurt: 0, big: 0, bigT: 0,
    dx: 0, dz: 1 };
  let E = [], gems = [], shots = [], goos = [], drops = [], pw = {}, st = null, stick = null, zone = 0, mix = 1, view = { w: 11, n: 9, s: 6, k: 1 }, cx = 0,
    cz = 0, card = [], pickT = 0, loaded = false, wantLow = 0;
  /* ผลจากเหตุการณ์ความรู้ (wise.js): boost = พลังแรงขึ้นกี่วินาที, guest = เพื่อนที่ยังไม่มีแต่มาช่วยชั่วคราว, pw[k].lock = โดนล็อก */
  let boost = {}, guest = {}; const strong = k => boost[k] > 0 ? 1.5 : 1;
  const lv = k => pw[k] ? pw[k].lv : 0, cap = () => wantLow ? RULE.capLow : RULE.cap, reach = () => 2.05 * (1 + lv('tail') * .22),
    dmg = () => 2 + lv('tail') * .8;
  const fresh = () => { E = []; gems = []; shots = []; goos = []; drops = []; pw = {}; boost = {}; guest = {};
    Object.assign(P, { x: 0, z: 0, vx: 0, vz: 0, a: .4, hp: 5, max: 5, inv: 0, fade: 0, dodge: 0, dcd: 0, atk: 0, n: 0,
    next: 0, hurt: 0, big: 0, bigT: 0, dx: 0, dz: 1 }); fx.clear();
      [...zoneA, ...zoneB, ...lane, ...gooM, ...rays, ...jets, ...bolts, ...crowns, ...hearts].forEach(m => m.visible = false);
    st = { t: 0, lv: 1, xp: 0, saved: 0, spawn: .5, rush: RULE.rushEvery, chief: 0, over: 0, stop: 0, calm: 0, heart: 30, tip: 'move', moved: 0, rolled: 0,
      won: null, best: Save.storm().best, zone: 0, hits: 0, plan: [] }; wise.reset(st); plan();
    card = []; cx = cz = 0; paintZone(0, true); };

  // ── ฉากเปลี่ยนทุก 1 นาที: พื้นใหม่ค่อย ๆ ทับพื้นเดิม ของตกแต่งเดิมหดลงแล้วของใหม่ผุดขึ้น ──
  function paintZone(z, now) { zone = z;
    if (now) { floor[0].material.map = tex[z]; floor[1].visible = false; mix = 1; deco.forEach(d => { d.k = d.z === z ? 1 : 0; }); } else {
    floor[1].material.map = tex[z]; floor[1].material.opacity = 0; floor[1].visible = true; mix = 0; }
    floor.forEach(f => f.material.needsUpdate = true); }
  function ground(dt) {
    if (mix < 1) { mix = Math.min(1, mix + dt / 1.6); floor[1].material.opacity = mix;
      if (mix === 1) { floor[0].material.map = tex[zone]; floor[1].visible = false; } }
    const gx = Math.round(cx / TILE) * TILE, gz = Math.round(cz / TILE) * TILE; floor.forEach(f => { f.position.x = gx; f.position.z = gz; });
    deco.forEach(d => { d.k += ((d.z === zone && mix > .4 ? 1 : 0) - d.k) * Math.min(1, dt * 5); d.m.visible = d.k > .02; if (!d.m.visible) return;
      d.at.forEach(([x, z, r, s], i) => lay(d.m, i, x + Math.round((cx - x) / NX) * NX, 0, z + Math.round((cz - 2 - z) / NZ) * NZ, s * d.k * 1.25, r));
      d.m.instanceMatrix.needsUpdate = true; }); }

  // ── ศัตรู ──
  const rim = () => { const top = view.w * 1.3; return Math.random() < .5 ? [(Math.random() < .5 ? -1 : 1) * (top + rnd(.8, 2)), rnd(-view.n, view.s)] :
    [rnd(-top, top), Math.random() < .55 ? -view.n - rnd(.8, 2) : view.s + rnd(1.2, 2.2)]; };
  function add(id, x, z, o = {}) { const k = KIND[id] || KIND.mushroom, m = st.t / 60, hp = (o.hp || k.hp * RULE.hp(m));
    const e = { id, k, x, z, vx: 0, vz: 0, kx: 0, kz: 0, hp, max: hp, sp: k.sp * rnd(.88, 1.12) * RULE.speed(m), s: .92, r: .5, a: 0,
    t: rnd(0, 6), cd: rnd(1.4, 3), st: '', lit: 0, pure: 0, slow: 0, xp: k.xp, fly: k.fly || 0, way: k.way || 'walk', ...o }; E.push(e); return e; }
  // แผนฝูงต่อไป: ศัตรูจะออกมาตามนี้จริง กราฟในหน้าเลือกพลังจึงเชื่อได้; ตัวแรกในแผนคือชนิดที่มากที่สุด
  const pack = () => { const m = st.t / 60; return WAVES[m < 5 ? m | 0 : (st.wave || 0)]; };
  function plan() { if (st.t >= 300) st.wave = Math.random() * 5 | 0;
    const l = [...new Set(pack())].filter(i => i !== 'candy').sort(() => Math.random() - .5), n = [11 + (Math.random() * 3 | 0), 5, 3], out = [];
    l.slice(0, 3).forEach((id, i) => { for (let j = 0; j < n[i]; j++) out.push(id); }); st.most = l[0]; st.plan = out.sort(() => Math.random() - .5); }
  const live = () => E.reduce((n, e) => n + (e.pure ? 0 : 1), 0);
  function spawn(dt) { const m = st.t / 60, list = pack(); st.spawn -= dt; if (st.calm > 0) return;
    if (st.spawn <= 0) { st.spawn = RULE.every(m); 
      if (live() < Math.min(cap(), RULE.alive(m))) { if (!st.plan.length) plan();
        const [x, z] = rim(), id = list.includes('candy') && !wise.busy && Math.random() < .2 ? 'candy' : st.plan.shift();
        if (id === 'candy') candies(Math.min(5, 2 + (m | 0))); else add(id, P.x + x, P.z + z); } }
    // ฝูงล้อมเป็นวง เว้นช่องให้หนีหรือกลิ้งฝ่าออกไปได้
    if ((st.rush -= dt) <= 0 && wise.busy) st.rush = 6; else if (st.rush <= 0) { st.rush = Math.max(24, RULE.rushEvery - m * 3);
      const n = Math.min(cap() + 6 - live(), 10 + (m * 2 | 0)), id = st.most, a0 = rnd(0, 6.3),
        r = Math.min(9.5, view.w * 1.1 + 1.5);
      if (n > 5) { say(C6.rush, 'bad'); snd('horn');
        for (let i = 0; i < n; i++) { const a = a0 + i / n * PI * 1.65;
          add(id, P.x + C(a) * r * 1.1, P.z + S(a) * r, { sp: KIND[id].sp * .8, way: 'walk', pop: 0 }); } } }
    const due = st.chief < RULE.chiefs.length ? RULE.chiefs[st.chief] : 330 + (st.chief - RULE.chiefs.length) * RULE.chiefEvery;
    if (st.t >= due && !wise.busy && !bossE()) { chief(st.chief++); } }
  // ลูกอมกลิ้งเรียงแถวผ่านตัวเรา มีแถบแดงบอกแนวก่อน 1 วินาที
  function candies(n) { const a = rnd(0, 6.3), dx = C(a), dz = S(a), far = Math.max(view.w, view.n) + 3;
    if (lane.some(l => l.t > 0) || bossE() && st.t < 300) return; say(C6.roll, 'bad'); snd('warn');
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 1.9, x = P.x - dx * far - dz * o, z = P.z - dz * far + dx * o;
      add('candy', x, z, { dx, dz, wait: 1, gone: 0 }); const l = lane[i]; Object.assign(l, { t: 1.5, len: far * 2 }); l.position.x = P.x - dz * o;
      l.position.z = P.z + dx * o; l.rotation.y = Math.atan2(dx, dz); l.scale.set(.9, 1, far * 2); } }
  function chief(n) { const id = CHIEF[n % CHIEF.length], m = st.t / 60, hp = [46, 110][n] || 170 * Math.pow(1.45, n - 2); say(C6.chief, 'bad'); snd('curse');
    const [x, z] = rim();
    add(id, P.x + x, P.z + z, { boss: 1, hp, sp: 1.7 + m * .06, s: id === 'chief' ? 1.55 : 2.1, r: 1.25, xp: 0, way: 'chief', cd: 2.4, n, fly: 0 });
    wise.guard(E[E.length - 1]); }
  const bossE = () => E.find(e => e.boss && !e.pure);
  /* ศัตรูโดนตี: n = แรง, (kx, kz) = ทิศที่กระเด็น */
  function hitE(e, n, kx = 0, kz = 0, soft) { if (e.pure) return; if (e.guard) n *= .15; e.hp -= n; e.lit = 1; const w = e.boss ? .14 : 1; e.kx += kx * w;
    e.kz += kz * w;
    if (e.st === 'warn' && !e.boss) { e.st = ''; e.cd = 1.6; }
    if (!soft && fxn < 6) { fxn++; fx.at(e.z).hit(e.x, .8 + e.fly, kx < 0 ? -1 : 1, !!e.boss); } if (e.hp <= 0) cure(e); }
  let fxn = 0, sing = 0;
  function cure(e) { e.pure = 1.5; e.st = ''; st.saved++; const d = Math.hypot(e.x - P.x, e.z - P.z) || 1; e.dx = (e.x - P.x) / d; e.dz = (e.z - P.z) / d;
    if (sing <= 0) { snd('pop'); sing = .07; }
    fx.at(e.z).love(e.x, .5); fx.pop(e.x, .7, 5); if (P.bigT <= 0) P.big = Math.min(1, P.big + (e.boss ? .4 : 1 / RULE.big));
    if (e.boss) { say(C6.chiefDown, 'good'); snd('fanfare'); fx.purify(e.x, 0); drop(e.x, e.z);
      for (let i = 0; i < 8; i++) { const a = i * .785; gem(e.x + C(a) * 1.2, e.z + S(a) * 1.2, 3 + st.chief * 2); } } else
      gem(e.x, e.z, e.xp); }
  const gem = (x, z, v) => { if (gems.length > 140) { gems[gems.length - 1].v += v; return; } gems.push({ x, z, v, t: rnd(0, 6), y: .9, go: 0 }); },
    drop = (x, z) => { if (drops.length < hearts.length) drops.push({ x, z, t: 0 }); };
  function shoot(e, a, sp = 4.2) { if (shots.length < 60) shots.push({ x: e.x, z: e.z, vx: S(a) * sp, vz: C(a) * sp, life: 4 }); }
  function hurt(x, z) { if (P.inv > 0 || P.dodge > 0 || P.bigT > 0 || st.over) return;
    if (P.guard) { P.guard = 0; P.inv = 1.2; snd('shatter'); fx.at(P.z).ring(P.x, .2, 2, '#7fe3ff', .4); say(C6.wise.block, 'good'); return; } P.hp--;
    st.hits++; P.inv = P.fade = RULE.inv(st.t / 60); P.hurt = .3;
    const d = Math.hypot(P.x - x, P.z - z) || 1;
    P.vx = (P.x - x) / d * 9; P.vz = (P.z - z) / d * 9; fx.at(P.z).hurt(P.x, 0); snd('hurt'); hud.hp();
    E.forEach(e => { const q = Math.hypot(e.x - P.x, e.z - P.z);
      if (q < 3 && !e.boss) { e.kx += (e.x - P.x) / (q || 1) * 7; e.kz += (e.z - P.z) / (q || 1) * 7; } });
    if (P.hp <= 0) { st.over = .001; snd('faint'); keys.clear(); } }
  const zones = []; // วงเตือน { x, z, r, t, d, fn }
  const mark = (x, z, r, d, fn) => { if (zones.length < 6) zones.push({ x, z, r, t: 0, d, fn }); };
  function foes(dt, t) {
    const n = E.length;
    for (let i = 0; i < n; i++) { const e = E[i]; e.t += dt; e.lit = Math.max(0, e.lit - dt * 7);
      e.pop = Math.min(1, (e.pop === undefined ? 0 : e.pop) + dt * 3.5);
      if (e.pure) { e.pure -= dt; e.x += e.dx * dt * 5; e.z += e.dz * dt * 5; e.a = Math.atan2(e.dx, e.dz); continue; }
      const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || .01; e.x += e.kx * dt; e.z += e.kz * dt; const f = Math.exp(-7 * dt); e.kx *= f;
      e.kz *= f; e.slow = Math.max(0, e.slow - dt);
      if (st.calm > 0 || st.over) continue; const sp = e.sp * (e.slow > 0 ? .42 : 1) * (st.ease > 0 ? .4 : 1); let ux = dx / d, uz = dz / d, go = sp;
      e.cd -= dt;
      if (e.way === 'roll') { if (e.wait > 0) { e.wait -= dt; e.a = Math.atan2(e.dx, e.dz); continue; } ux = e.dx; uz = e.dz;
        if ((e.gone += dt) > 6) { e.dead = true; continue; } }
      if (e.way === 'weave') { const w = S(e.t * 3) * .9; [ux, uz] = [ux * C(w) - uz * S(w), ux * S(w) + uz * C(w)]; }
      if (e.way === 'dash') {
        if (e.st === 'warn') { go = 0;
          if ((e.tm -= dt) <= 0) { e.st = 'dash'; e.tm = .55; } } else if (e.st === 'dash') { ux = e.dx; uz = e.dz; go = 10.5 * (e.slow > 0 ? .5 : 1);
            if ((e.tm -= dt) <= 0) { e.st = ''; e.cd = rnd(2.2, 3.6); } } else
        if (e.cd <= 0 && d < 6 && d > 1.6) { e.st = 'warn'; e.tm = .75; e.dx = ux; e.dz = uz; snd('warn'); const l = lane.find((q, j) => j > 4 && !(q.t > 0));
          if (l) { l.t = .75; l.len = 5.8;
          l.position.x = e.x + ux * 2.9; l.position.z = e.z + uz * 2.9; l.rotation.y = Math.atan2(ux, uz); l.scale.set(.8, 1, 5.8); } } }
      if (e.way === 'shoot') { if (d < 5.4) go = d < 3.6 ? -sp * .5 : 0;
        if (e.st === 'warn') { go = 0;
          if ((e.tm -= dt) <= 0) { e.st = ''; e.cd = rnd(2.4, 3.8); shoot(e, Math.atan2(dx, dz)); snd('swing'); } } else if (e.cd <= 0 && d < 7.5) {
            e.st = 'warn'; e.tm = .7; } }
      if (e.stun > 0) { e.stun -= dt; e.a += dt * 5; continue; }
      if (e.way === 'chief') {
        if (e.st === 'slam') go = 0; else if (e.st === 'dash') { ux = e.dx; uz = e.dz; go = 9.5;
          if ((e.tm -= dt) <= 0) e.st = ''; } else if (e.cd <= 0 && d < 8) {
          const kind = (e.turn = (e.turn || 0) + 1) % 3; e.cd = 3.4; e.st = 'slam'; snd('warn');
          if (kind === 1 ||
            e.n === 0 && kind === 0) mark(e.x, e.z, 3.1, 1.05,
              z => { e.st = ''; if (e.pure) return; snd('slam'); fx.at(z.z).slam(z.x, 0); if (Math.hypot(P.x - z.x, P.z - z.z) < z.r) hurt(z.x, z.z); });
          else if (kind === 2) { const l = lane.find((q, j) => j > 4 && !(q.t > 0));
            if (l) { l.t = .9; l.position.x = e.x + ux * 4; l.position.z = e.z + uz * 4; l.rotation.y = Math.atan2(ux, uz); l.scale.set(2.2, 1, 8); }
            e.dx = ux; e.dz = uz; later(.9, () => { if (!e.pure) { e.st = 'dash'; e.tm = .85; } }); } else
            later(.8,
              () => { e.st = ''; if (e.pure) return; snd('wave'); const k = 8 + Math.min(6, e.n * 2);
                for (let j = 0; j < k; j++) shoot(e, j / k * PI * 2 + e.t, 3.6); }); } }
      e.x += ux * go * dt; e.z += uz * go * dt; if (go || e.st === 'warn') e.a = Math.atan2(ux, uz);
      if (d < e.r + .42 && Math.abs(go) >= 0) hurt(e.x, e.z);
      if (d > Math.max(view.w, view.n) * 1.9 && e.way !== 'roll') { const [x, z] = rim(); e.x = P.x + x; e.z = P.z + z; e.st = ''; } }
    // ไม่ให้ซ้อนกัน
    for (let i = 0; i < n; i++) { const a = E[i]; if (a.pure || a.way === 'roll') continue;
      for (let j = i + 1; j < n; j++) { const b = E[j]; if (b.pure || b.way === 'roll') continue;
        const dx = b.x - a.x, dz = b.z - a.z, r = (a.r + b.r) * .98, q = dx * dx + dz * dz;
      if (q < r * r && q > 1e-5) { const d = Math.sqrt(q), k = (r - d) / d * .5 * Math.min(1, dt * 14), wa = a.boss ? .1 : 1, wb = b.boss ? .1 : 1;
        a.x -= dx * k * wa; a.z -= dz * k * wa; b.x += dx * k * wb; b.z += dz * k * wb; } } }
    E = E.filter(e => !e.dead && !(e.pure && e.pure <= .02));
  }
  // งานที่ตั้งเวลาไว้ (นับตามเวลาในเกม จึงหยุดตามตอนเลือกพลัง)
  let jobs = []; const later = (s, f) => jobs.push({ s, f });

  // ── ลิ่นลิ่น ──
  function move(dt) {
    let x = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), z = (keys.has('n') ? 1 : 0) - (keys.has('u') ? 1 : 0); if (stick) [x, z] = stick;
    const q = Math.hypot(x, z); if (q > 1) { x /= q; z /= q; } if (st.over) x = z = 0;
    const sp = 4.9 * (1 + lv('fast') * .11) * (P.atk > 0 ? .82 : 1); if (q > .12) { P.dx = x / (q > 1 ? 1 : q); P.dz = z / (q > 1 ? 1 : q); st.moved += dt; }
    P.dcd -= dt; P.inv = Math.max(0, P.inv - dt); P.fade = Math.max(0, P.fade - dt); P.hurt -= dt; P.bigT = Math.max(0, P.bigT - dt);
    if (press.has('d') && P.dcd <= 0 && !st.over) { P.dodge = .36; P.dcd = lv('fast') > 1 ? .75 : 1; st.rolled++; snd('roll');
      fx.at(P.z).rollStart(P.x, 0, P.dx < 0 ? -1 : 1); }
    if (P.dodge > 0) { P.dodge -= dt; P.vx = P.dx * 13; P.vz = P.dz * 13; if (Math.random() < .5) fx.at(P.z).pop(P.x, .2, 1);
      if (P.dodge <= 0) P.inv = Math.max(P.inv, .12); } else { const k = Math.min(1, dt * (P.hurt > 0 ? 3 : 14)); P.vx += (x * sp - P.vx) * k;
      P.vz += (z * sp - P.vz) * k; }
    P.x += P.vx * dt; P.z += P.vz * dt; const spd = Math.hypot(P.vx, P.vz);
    if (q > .12 || P.dodge > 0) { const w = Math.atan2(P.dx, P.dz); let d = (w - P.a) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2;
      P.a += d * Math.min(1, dt * 14); }
    // ฟาด: กดค้างได้ ครั้งที่ 3 กระแทกแรงและกว้างกว่า
    P.next -= dt; if (P.atk > 0) { P.atk -= dt; const k = 1 - P.atk / P.dur; if (!P.did && k > (P.n === 3 ? .5 : .12)) { P.did = true; swing(P.n === 3); } }
    if ((press.has('a') || keys.has('a')) && P.atk <= 0 && P.next <= 0 && P.dodge <= 0 && !st.over) { P.n = P.n % 3 + 1; P.dur = P.n === 3 ? .44 : .3;
      P.atk = P.dur; P.next = P.dur + (keys.has('a') && !press.has('a') ? .13 : .07); P.did = false;
      snd('slash' + P.n); if (P.n < 3) fx.at(P.z).sweep(P.x, 0, reach(), P.n === 1 ? 1 : -1); }
    if (press.has('j') && P.big >= 1 && !st.over) burst();
    const pose = P.hurt > 0 || st.over ? 'hurt' :
      P.bigT > 0 ? 'win' : P.dodge > 0 ? 'dodge' : P.atk > 0 ? P.n === 3 ? 'hit3' : 'hit1' : spd > .7 ? 'run' : 'idle';
    P.pose = pose; if (pose === 'run' && (P.step = (P.step || 0) - dt) < 0) { P.step = .15; fx.at(P.z).step(P.x, 0, P.dx < 0 ? -1 : 1); } }
  function swing(slam) { const r = reach() * (slam ? 1.22 : 1), n = dmg() * (slam ? 1.7 : 1);
    if (slam) { snd('slam'); fx.at(P.z).slam(P.x, 0); fx.ring(P.x, .05, r, '#ffd23f'); } let c = 0;
    for (const e of E) { const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || .01;
      if (!e.pure && d < r + e.r * .8) { hitE(e, n, dx / d * (slam ? 11 : 6.5), dz / d * (slam ? 11 : 6.5)); c++; } }
    // ฟาดลูกพลังของศัตรูให้แตกได้
    for (const q of shots) if (Math.hypot(q.x - P.x, q.z - P.z) < r + .3) { q.life = 0; fx.at(q.z).pop(q.x, .6, 4); }
    wise.swing(r); if (c) { snd('hit'); st.stop = slam ? .06 : .03; } }
  // ท่าใหญ่: คลื่นดาวกวาดทั้งจอ
  function burst() { P.big = 0; P.bigT = .9; snd('perfect'); snd('slam');
    for (let i = 0; i < 3; i++) { const c = ['#ffb400', '#ff5fa0', '#2fa8f0'][i]; fx.at(P.z).ring(P.x, .06 + i * .02, 5 + i * 3.2, c, .45 + i * .14, c); }
    fx.win(P.x, 0);
    for (const e of E) { const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || .01;
      if (d < view.w * 1.5 + 2) later(d * .045, () => hitE(e, e.boss ? 26 + st.t / 12 : 14 * RULE.hp(st.t / 60), dx / d * 12, dz / d * 12)); }
    shots.forEach(q => q.life = 0); }

  // ── พลังที่ทำงานเอง ──
  const near = (list, far) => { let b = null, q = far ? 0 : 1e9; const lim = view.w * 1.25;
    for (const e of list) { if (e.pure) continue; const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < lim && (far ? d > q : d < q)) { q = d; b = e; } }
    return b; };
  const line = (x, z, a, len, w, f) => { const ux = S(a), uz = C(a);
    for (const e of E) { if (e.pure) continue; const dx = e.x - x, dz = e.z - z, u = dx * ux + dz * uz;
      if (u > -.4 && u < len && Math.abs(dx * uz - dz * ux) < w + e.r) f(e, ux, uz); } };
  function powers(dt, t) {
    const tick = (k, s) => { const p = pw[k] || guest[k]; if (!p || p.lock || (p.t -= dt * (boost[k] > 0 ? 1.4 : 1)) > 0) return 0; p.t = s; return p.lv; };
    let n;
    const any = E.some(e => !e.pure && Math.hypot(e.x - P.x, e.z - P.z) < view.w * 1.1);
    if (!any) { for (const k in pw) if (pw[k].t !== undefined) pw[k].t = Math.max(pw[k].t, .15); }
    if (n = tick('horn', lv('horn') > 2 ? 2.1 : 3.1)) { const r = [0, 3.2, 4.1, 4.5][n]; snd('horn'); friend('horn');
      fx.at(P.z).ring(P.x, .08, r, '#ff7fd0', .5); later(.12, () => fx.at(P.z).ring(P.x, .1, r * .75, '#ffd23f', .45));
      for (const e of E) { const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz) || .01;
        if (!e.pure && d < r + e.r) hitE(e, [0, 1.6, 3, 3.6][n] * pace() * strong('horn'), dx / d * 13, dz / d * 13, true); } }
    if (n = tick('goo', 5)) { friend('goo'); snd('splash');
      for (let i = 0; i < (n > 2 ? 2 : 1); i++) { const e = pickOne(E.filter(q => !q.pure && Math.hypot(q.x - P.x, q.z - P.z) < 6)) || P;
        goos.push({ x: e.x, z: e.z, r: n > 1 ? 2.5 : 1.9, t: 4.6 }); } }
    if (n = tick('jet', 2.9)) { friend('jet'); snd('geyser'); const e = near(E); const a = e ? Math.atan2(e.x - P.x, e.z - P.z) : P.a;
      for (let i = 0; i < (n > 2 ? 2 : 1); i++) { const w = a + i * PI, len = n > 1 ? 9 : 6.8, j = jets[i];
        Object.assign(j, { t: .55, visible: true, len, n: 2.6 * n * strong('jet') }); j.position.set(P.x, .55, P.z); j.rotation.y = w; j.hit = new Set();
        j.a = w; } }
    if (n = tick('ray', 2)) { friend('ray'); snd('zap'); let e = near(E, true);
      for (let i = 0; i < (n > 2 ? 2 : 1); i++) { const w = i ? near(E) : e; if (!w) break;
        const a = Math.atan2(w.x - P.x, w.z - P.z), g = rays[i], len = view.w * 1.5; Object.assign(g, { t: .3, visible: true, len });
        g.position.set(P.x, .7, P.z); g.rotation.y = a;
      line(P.x, P.z, a, len, .3,
        (q, ux, uz) => { hitE(q, (n > 1 ? 6.5 : 4) * pace() * strong('ray'), ux * 4, uz * 4, true); fx.at(q.z).pop(q.x, .8, 2, ['#ffffff', '#ff7ad0']); }); } }
    if (n = tick('bolt', 2.5)) { friend('bolt'); snd('zap'); const l = E.filter(e => !e.pure && Math.hypot(e.x - P.x, e.z - P.z) < view.w * 1.1);
      for (let i = 0; i < n && l.length; i++) { const e = l.splice(Math.random() * l.length | 0, 1)[0], b = bolts[i]; b.t = .3; b.visible = true;
        b.position.set(e.x, 0, e.z); b.scale.x = Math.random() < .5 ? 1 : -1;
      fx.at(e.z).ring(e.x, .06, 1.6, '#fff3a0', .4);
      for (const q of E) { const d = Math.hypot(q.x - e.x, q.z - e.z); if (!q.pure && d < 1.4 + q.r) hitE(q, 5 * pace() * strong('bolt'), 0, 0, true); } } }
    // ดาวหมุน
    n = pw.orbit && pw.orbit.lock ? 0 : lv('orbit');
    for (let i = 0; i < n + 1 && n; i++) { const a = t * 2.7 + i / (n + 1) * PI * 2, x = P.x + C(a) * 2.35, z = P.z + S(a) * 2.35;
      lay(starM, i, x, .65, z, 1, -a * 2);
      for (const e of E) if (!e.pure && (e.star || 0) < st.t && Math.hypot(e.x - x, e.z - z) < e.r + .45) { e.star = st.t + .5;
        hitE(e, (1.3 + n * .5) * pace(), (e.x - P.x) * 2, (e.z - P.z) * 2, true); fx.at(z).pop(x, .7, 2, ['#ffd23f', '#ffffff']); } }
        done(starM, n ? n + 1 : 0);
    for (const k in boost) if ((boost[k] -= dt) <= 0) { delete boost[k];
      if (guest[k]) { delete guest[k]; if (!pw[k]) { if (pals[k]) pals[k].bye = 1; } } hud.powers(); }
    goos = goos.filter(g => { g.t -= dt;
      for (const e of E) if (!e.pure && Math.hypot(e.x - g.x, e.z - g.z) < g.r + e.r * .5) { e.slow = .3;
        if ((e.goo || 0) < st.t) { e.goo = st.t + .8; hitE(e, 1.1 * pace() * strong('goo'), 0, 0, true); } }
      return g.t > 0; });
    jets.forEach(j => { if (!(j.t > 0)) return; j.t -= dt; j.position.set(P.x, .55, P.z); const k = 1 - j.t / .55, len = j.len * Math.min(1, k * 2.4);
      line(P.x, P.z, j.a, len, .65,
        (e, ux, uz) => { if (j.hit.has(e)) return; j.hit.add(e); hitE(e, j.n * pace(), ux * 15, uz * 15, true);
          fx.at(e.z).pop(e.x, .6, 3, ['#7fd8ff', '#ffffff']); }); }); }
  const pace = () => 1 + Math.max(0, st.t / 60 - 2) * .16; // พลังเสริมแรงขึ้นตามเวลาเล็กน้อย ไม่ให้ไร้ผลตอนศัตรูอึดขึ้น
  // เพื่อนตัวเล็กเดินตาม และกระโดดตอนใช้พลัง
  const pals = {}; const friend = k => { if (pals[k]) pals[k].hop = 1; };

  // ── ของที่เก็บได้ ──
  function loot(dt) { const m = [1.55, 2.7, 4.1, 7.5][lv('magnet')];
    gems = gems.filter(g => { const dx = P.x - g.x, dz = P.z - g.z, d = Math.hypot(dx, dz) || .01; g.t += dt; g.y += (.32 - g.y) * Math.min(1, dt * 6);
      if (g.go || d < m) { g.go = Math.min(16, (g.go || 3) + dt * 30); g.x += dx / d * g.go * dt; g.z += dz / d * g.go * dt; }
      if (d < .6 && !st.over) { st.xp += g.v; snd('star'); return false; } return d < 60; });
    drops = drops.filter(h => { h.t += dt; const d = Math.hypot(P.x - h.x, P.z - h.z);
      if (d < .95 && !st.over && P.hp < P.max) { P.hp++; hud.hp(); snd('gem'); fx.at(h.z).love(h.x, .4); return false; } return h.t < 40; });
    if ((st.heart -= dt) <= 0) { st.heart = 38; const a = rnd(0, 6.3); if (P.hp < P.max) drop(P.x + C(a) * 4.5, P.z + S(a) * 4); }
    shots = shots.filter(q => { q.x += q.vx * dt; q.z += q.vz * dt; q.life -= dt;
      if (q.life > 0 && Math.hypot(q.x - P.x, q.z - P.z) < .58) { hurt(q.x, q.z); return P.dodge > 0; } return q.life > 0; });
    const need = RULE.xp(st.lv);
    if (st.xp >= need && !st.over && !card.length) { st.xp -= need; st.lv++;
      if (Object.keys(C6.powers).every(k => lv(k) > 2)) { P.big = Math.min(1, P.big + .3); snd('right'); fx.at(P.z).ready(P.x, .8); } else offer(); } }

  // ── เลือกพลัง ──
  function offer() {
    const all = Object.keys(C6.powers).filter(k => lv(k) < 3), w = k => C6.powers[k].pal && !lv(k) ? (st.lv < 5 ? 3 : 1.6) : lv(k) ? 1.8 : 1, out = [];
    let l = all.slice();
    while (out.length < 3 && l.length) { let r = Math.random() * l.reduce((a, k) => a + w(k), 0), k = l[0];
      for (const q of l) { k = q; if ((r -= w(q)) <= 0) break; } out.push(k); l = l.filter(q => q !== k); }
    // รอบแรกของการเลือกต้องมีเพื่อนอย่างน้อย 1 ตัวเสมอ
    if (st.lv < 4 && !out.some(k => C6.powers[k] && C6.powers[k].pal)) { const p = all.filter(k => C6.powers[k].pal && !lv(k));
      if (p.length) out[0] = pickOne(p); }
    const ex = Object.keys(C6.extras); while (out.length < 3) { const k = ex.splice(Math.random() * ex.length | 0, 1)[0]; out.push('+' + k); }
    card = out; pickT = .45; plan(); snd('right'); keys.clear(); hud.cards(); ui.open('spick'); if (document.activeElement) document.activeElement.blur(); }
  function choose(i) { if (ui.screen !== 'spick' || pickT > 0 || !card[i]) return; const k = card[i]; card = []; snd('unlock');
    if (k === '+heal') P.hp = Math.min(P.max, P.hp + 2); else if (k === '+full') P.big = 1; else if (k === '+calm') st.calm = 4; else {
      const p = pw[k] || (pw[k] = { lv: 0, t: .4 }); p.lv++; if (k === 'life') { P.max++; P.hp = Math.min(P.max, P.hp + 1); } const f = C6.powers[k].pal;
      if (f && (!pals[k] || pals[k].bye)) pals[k] = { id: f, x: P.x, z: P.z, hop: 1, a: 0 }; }
    hud.hp(); hud.powers(); ui.open(null); keys.clear(); press.clear(); P.inv = Math.max(P.inv, .6); fx.at(P.z).ready(P.x, .8); }

  // ── วาด ──
  function draw(dt, t) {
    herd.begin(); let n = 0; const low = !R.shadowMap.enabled, sh = (x, z, s) => { if (n < 124) lay(shade, n++, x, .012, z, s); };
    let c = 0; crowns.forEach(o => o.visible = false);
    for (const e of E) {
      const hop = Math.abs(S(e.t * (e.pure ? 11 : 6.5))), k = e.pop === undefined ? 1 : e.pop, calm = st.calm > 0 || st.over,
        warn = e.st === 'warn' || e.st === 'slam';
      let s = e.s * (.25 + .75 * k), y = e.fly ? e.fly + S(e.t * 3) * .1 : calm ? 0 : hop * .13, sq = 1 + (calm ? 0 : S(e.t * 13) * .045);
      if (e.pure) { s *= Math.min(1, e.pure * 2.4); y = hop * .55; } if (warn) { sq = .82 + S(e.t * 40) * .04; y *= .3; }
      if (e.way === 'roll' && !e.pure && e.wait <= 0) herd.put(e.id, false, e.x, .5, e.z, e.a, s, 1, 0, e.lit * 1.6); else
        herd.put(e.id, !!e.pure, e.x, y, e.z, e.a, s, sq, e.st === 'dash' ? .4 : e.pure ? .1 : 0, e.lit * 1.6 + (warn ? .5 + S(t * 26) * .4 : 0));
          sh(e.x, e.z, e.r * 2.7 * k * (e.fly ? .8 : 1));
      if (e.boss && !e.pure && c < 2) { const o = crowns[c++]; o.visible = true; o.position.set(e.x, y + (e.id === 'chief' ? 2.75 : 1.42 * e.s) + .1, e.z);
        o.scale.setScalar(.95); o.rotation.y = e.a; } }
    let i = 0;
    for (const k in pals) { const f = pals[k];
      // เพื่อนชั่วคราวหมดเวลา: โบกมือแล้วกระโดดออกไป ไม่หายวับ
      if (f.bye) { const u = 1 - f.bye, go = Math.max(0, u - .35) / .65, s = f.x >= P.x ? 1 : -1; f.bye -= dt / 1.3;
        if (f.bye <= 0) { delete pals[k]; continue; } const x = f.x + s * go * go * 7, z = f.z - go * 1.5;
        herd.put(f.id, true, x, go ? S(go * PI) * 2.2 : Math.abs(S(u * 27)) * .25, z, go ? s * 1.3 : S(u * 27) * .35, .3 * (1 - go * go * .75));
        sh(x, z, .85 * (1 - go)); continue; }
      const a = P.a + PI + (i - (Object.keys(pals).length - 1) / 2) * .62, w = 2, x = P.x + S(a) * w, z = P.z + C(a) * w;
      i++; const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz), q = Math.min(1, dt * (d > 5 ? 20 : 4.5)); f.x += dx * q; f.z += dz * q;
      if (d > .25) f.a = Math.atan2(dx, dz); else f.a = P.a;
      f.hop = Math.max(0, f.hop - dt * 2); herd.put(f.id, true, f.x, S(f.hop * PI) * 1.1 + Math.abs(S(t * 7 + i)) * .08, f.z, f.a, .27 + f.hop * .08);
      sh(f.x, f.z, .85); }
    wise.draw(t, (id, pure, x, y, z, a, s) => herd.put(id, pure, x, y, z, a, s), sh); herd.end(); sh(P.x, P.z, 1.35); done(shade, n);
    gems.forEach((g, j) => lay(gemM, j, g.x, g.y + S(g.t * 3) * .05, g.z, g.v > 6 ? 1.6 : g.v > 1 ? 1.2 : 1, g.t * 2,
      g.v > 6 ? '#ffd23f' : g.v > 1 ? '#ff7fc8' : '#35c8ff'));
    wise.bait.forEach((g, j) => lay(gemM, gems.length + j, g.x, .45 + S(t * 3 + j) * .06, g.z, 1.5, t * 2 + j, '#ffd23f'));
    done(gemM, gems.length + wise.bait.length);
    shots.forEach((q, j) => lay(shotM, j, q.x, .6, q.z, 1 + S(t * 20 + j) * .12, 0, '#ff5f8a')); done(shotM, shots.length);
    hearts.forEach((h, j) => { const d = drops[j]; h.visible = !!d && (d.t < 34 || S(d.t * 12) > 0);
      if (d) { h.position.set(d.x, .75 + S(t * 3) * .1, d.z); h.rotation.set(-.6, S(t * 2) * .5, 0); } });
    zones.forEach((z, j) => { zoneA[j].visible = zoneB[j].visible = true; zoneA[j].position.set(z.x, .02, z.z); zoneB[j].position.set(z.x, .025, z.z);
      zoneA[j].scale.setScalar(z.r); zoneB[j].scale.setScalar(z.r * Math.min(1, z.t / z.d)); });
    for (let j = zones.length; j < 6; j++) zoneA[j].visible = zoneB[j].visible = false;
    lane.forEach(l => { if (l.t > 0) l.t -= dt; l.visible = l.t > 0; l.material.opacity = .2 + Math.abs(S(t * 9)) * .16; });
    gooM.forEach((m, j) => { const g = goos[j]; m.visible = !!g;
      if (g) { m.position.x = g.x; m.position.z = g.z; m.scale.setScalar(g.r * Math.min(1, (4.6 - g.t) * 5, g.t * 3)); } });
    const beam = (g, d, w, a, b) => { if (!(g.t > 0)) { g.visible = false; return; } const k = g.t / d;
      g.children[0].scale.set(w * a(k), w * .5 * a(k), g.len * b(k)); g.children[1].scale.set(w * .42 * a(k), w * .6 * a(k), g.len * b(k)); };
    rays.forEach(g => { if (g.t > 0) g.t -= dt; g.position.set(P.x, .7, P.z); beam(g, .3, .46, k => Math.sqrt(k), () => 1); });
    jets.forEach(g => beam(g, .55, 1.15, k => Math.min(1, k * 3) * (1 + S(t * 50) * .1), k => Math.min(1, (1 - k) * 2.4)));
    bolts.forEach(b => { if (!(b.t > 0)) { b.visible = false; return; } b.t -= dt; b.material.opacity = Math.min(1, b.t * 6); });
    const p = P.pose || 'idle', kk = P.atk > 0 ? 1 - P.atk / P.dur : 0; hero.root.position.set(P.x, 0, P.z); hero.root.rotation.y = P.a;
    hero.pose(t, p, kk, Math.min(1, dt * 22), dt);
    fade(P.fade > 0 && P.dodge <= 0 ? makeFade.wave(1.5 - P.fade) : 1); fx.update(dt); }
  function camera(dt) { const f = Math.min(1, dt * 6); cx += (P.x + P.vx * .12 - cx) * f; cz += (P.z + P.vz * .1 - cz) * f;
    const k = view.k, s = fx.shake * .8; cam.position.set(cx + rnd(-.5, .5) * s, 17 * k + rnd(-.5, .5) * s, cz + 13 * k); cam.lookAt(cx, 0, cz + view.look);
    sun.position.set(P.x - 4, 12, P.z + 5); sun.target.position.set(P.x, 0, P.z); }
  function fit() { const h = Math.tan(cam.fov * PI / 360) * 21.4, k = view.k = Math.max(1, 4.7 / (h * cam.aspect)); view.w = h * k * cam.aspect;
    view.n = 9 * k; view.s = 6 * k; view.look = cam.aspect < .8 ? 1.6 * k : -.35; }

  // ── หน้าจอ ──
  const put = (id, html) => { const e = $(id); if (e.dataset.v !== html) { e.dataset.v = html; e.innerHTML = html; } },
    heart = $('hp').firstElementChild.outerHTML;
  let sayT = 0;
  function say(s, kind = '') { put('sSay', s); $('sSay').className = kind; $('sSay').hidden = false; sayT = 2.6; }
  const art = {},
    ICON = { orbit: '<path d="M20 5l4.600 9.400 10.400 1.500-7.500 7.300 1.800 10.300L20 28.600l-9.300 4.900 1.800-10.300L5 15.900l10.400-1.500z" fill="#ffc21c"/>',
    tail: '<path d="M8 33C6 20 14 12 24 13" stroke="#1f6fd0" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M24 13l3-9 8 6-4 9z" fill="#7fe3ff" stroke="#1fa2e8" stroke-width="2"/>',
    fast: '<path d="M10 8h11v14l12 4v7H10z" fill="#2fbf66"/><path d="M2 14h6M0 21h7M3 28h5" stroke="#8fd8a8" stroke-width="3" stroke-linecap="round"/>',
    magnet: '<path d="M8 6v13a12 12 0 0 0 24 0V6h-8v13a4 4 0 0 1-8 0V6z" fill="#e0455c"/><path d="M8 6h8v6H8zM24 6h8v6h-8z" fill="#dfe6f2"/>',
    life: '<path d="M20 35C8 26 4 20 4 13c0-5 4-9 9-9 3 0 6 2 7 5 1-3 4-5 7-5 5 0 9 4 9 9 0 7-4 13-16 22z" fill="#ff1f3d"/>',
    heal: '<path d="M20 35C8 26 4 20 4 13c0-5 4-9 9-9 3 0 6 2 7 5 1-3 4-5 7-5 5 0 9 4 9 9 0 7-4 13-16 22z" fill="#ff1f3d"/><path d="M20 12v13M13.500 18.500h13" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
    full: '<path d="M22 2L7 23h10l-3 15 17-22H20z" fill="#ffc21c" stroke="#c98a00" stroke-width="1.500"/>',
      calm: '<path d="M4 14h20a5 5 0 1 0-5-5M4 22h28a5 5 0 1 1-5 5M4 30h13" stroke="#1fa2e8" stroke-width="4" fill="none" stroke-linecap="round"/>' },
    pic = k => art[k] ? `<img src="${art[k]}" alt="">` : `<svg viewBox="0 0 40 40" aria-hidden="true">${ICON[k]}</svg>`;
  // หน้าเลือกพลัง: กราฟแท่งบอกฝูงต่อไป (นับจากแผนจริง)
  const chart = () => { const n = {}; st.plan.forEach(i => { n[i] = (n[i] || 0) + 1; }); const l = Object.entries(n).sort((a, b) => b[1] - a[1]);
    return `<h4>${C6.next1}<small>${C6.nextHow}</small></h4>` +
      l.map(([id, c]) => `<div><img src="${art[id]}" alt=""><span><b>${C6.foes[id][0]} ${c}</b><small>${C6.foes[id][1]}</small><i style="width:${c / l[0][1] * 100}%"></i></span></div>`).join(''); };
  const hud = {
    hp() { put('sHp', Array.from({ length: P.max }, (_, i) => i < P.hp ? heart : heart.replace('<svg', '<svg class="off"')).join(''));
      $('sHp').classList.toggle('low', P.hp === 1); $('sHp').classList.toggle('many', P.max > 6);
      $('sHp').setAttribute('aria-label', `หัวใจ ${P.hp} จาก ${P.max} ดวง`); },
    powers() {
      put('sPow',
        [...Object.keys(pw),
          ...Object.keys(guest).filter(k => !pw[k])].map(k => `<li class="${pw[k] && pw[k].lock ? 'lock' : boost[k] > 0 ? 'up' : ''}" style="--c:${C6.powers[k].c}">${pic(k)}<i>${'<b></b>'.repeat(lv(k))}</i></li>`).join('')); },
    cards() { put('sNext', chart());
      put('sCards', card.map((k, i) => { const x = k[0] === '+', id = x ? k.slice(1) : k, d = x ? C6.extras[id] : C6.powers[id], n = x ? 0 : lv(id);
      return `<button data-i="${i}" style="--c:${d.c}"><em>${x ? C6.more : n ? C6.up.replace('{a}', n).replace('{b}', n + 1) : C6.isNew}</em>${pic(id)}<h3>${d.n}</h3><p>${x ? d.t : d.t[n]}</p>${!x && d.q && !n ? `<q>${d.q}</q>` : ''}<kbd class="kb">${i + 1}</kbd></button>`; }).join('')); },
    tick(dt) { put('sTime', mmss(st.t)); put('sBest', st.best ? C6.bestNow.replace('{t}', mmss(st.best)) : '');
      put('sSaved', C6.saved.replace('{n}', st.saved)); $('sXp').style.width = Math.min(100, st.xp / RULE.xp(st.lv) * 100) + '%';
      $('sBig').firstElementChild.style.width = P.big * 100 + '%'; const on = P.big >= 1; $('sGauge').classList.toggle('on', on);
      $('pad').querySelector('[data-k=j]').classList.toggle('full', on); put('sBigT', on ? ui.keyed(C6.bigOn) : C6.big);
      const b = bossE(); $('sBoss').hidden = !b; if (b) $('sBoss').firstElementChild.style.width = Math.max(0, b.hp / b.max) * 100 + '%';
      if (sayT > 0 && (sayT -= dt) <= 0) $('sSay').hidden = true;
      const T6 = C6.tips; if (st.tip === 'move' && st.moved > .8) st.tip = 'hit'; if (st.tip === 'hit' && st.saved > 1) st.tip = 'gem';
      if (st.tip === 'gem' && st.lv > 1) st.tip = 'roll'; if (st.tip === 'roll' && (st.rolled || st.t > 60)) st.tip = '';
      const ring = st.tip === 'roll' && E.filter(e => !e.pure && Math.hypot(e.x - P.x, e.z - P.z) < 2.6).length < 3,
        tip = st.tip && !ring && !(st.best > 90) ? st.tip === 'move' && document.body.classList.contains('touch') ? T6.moveT : T6[st.tip] : '';
      $('sTip').hidden = !tip; if (tip) put('sTip', ui.keyed(tip)); } };
  const MEDN = { gold: 'ทอง', silver: 'เงิน', bronze: 'ทองแดง' };
  function finish() {
    const sec = Math.floor(st.t), old = Save.storm().best, rec = Save.stormEnd(sec, st.saved), all5 = st.by.every(b => b[0] > 0),
      badge = all5 && !Save.storm().badge, m = medalOf(sec), best = Save.storm().best,
      up = MED.slice().reverse().find(q => q[1] > best);
    st.done = true; st.best = best; put('seH', C6.over);
    put('seSum',
      `${m ? ui.medal(m) + `<h3>เหรียญ${MEDN[m]}</h3>` : ''}<p>${C6.time}</p><strong>${mmss(sec)}</strong>${rec && old ? `<b class="rec">${C6.record}</b>` : best > sec ? `<p>${C6.bestNow.replace('{t}', mmss(best))}</p>` : ''}<p>${C6.saved.replace('{n}', st.saved)}</p>`);
    put('seNext', up ? C6.next.replace('{t}', mmss(up[1] - best)).replace('{m}', MEDN[up[0]]) : C6.top); if (badge) Save.stormPut({ badge: true });
    // รู้ทันกี่ครั้ง และ 5 เรื่อง: กดรูปไปอ่านเรื่องนั้นในสมุดความรู้
    { const W = C6.wise, open = wise.open();
      put('seWise',
        `<p>${st.total ? W.end.replace('{a}', `<b>${st.right}</b>`).replace('{b}', st.total) : W.none}</p>${badge ? `<em>${W.badge}</em>` : ''}<div>${W.topics.map((q, i) => { const [y, n] = st.by[i], on = open.includes(i);
      return `<button data-i="${i}" class="${!on ? 'off' : n ? 'n' : y ? 'y' : ''}"${on ? '' : ' disabled'}><img src="${art[q.pal]}" alt=""><i>${!on ? '' : n ? '✗' : y ? '✓' : ''}</i><small>${on ? q.n.replace('เหมาะสม', 'เหมาะ\u2060สม') : W.need.replace('{n}', i + 1)}</small></button>`; }).join('')}</div>`); }
    if (rec || badge) snd('fanfare'); keys.clear();
    ui.open('send'); }

  // ── ทีละเฟรม ──
  function step(dt, t) { if (st.done) return; fxn = 0; sing -= dt; if (st.stop > 0) { st.stop -= dt; draw(dt * .15, t); press.clear(); return; }
    if (st.over) { st.over += dt; dt *= .4; if (st.over > 1.5) { finish(); return; } } else { st.t += dt; st.calm = Math.max(0, st.calm - dt); spawn(dt); }
    for (const j of jobs.slice()) if ((j.s -= dt) <= 0) { jobs.splice(jobs.indexOf(j), 1); j.f(); }
    move(dt); foes(dt, t); for (const z of zones.slice()) if ((z.t += dt) >= z.d) { zones.splice(zones.indexOf(z), 1); z.fn(z); }
    if (!st.over) { powers(dt, t); wise.tick(dt); }
    loot(dt);
    const z = Math.floor(st.t / 60); if (z !== st.zone) { st.zone = z; paintZone(z % 5); say(z < 5 ? C6.zones[z] : C6.storm); snd('checkpoint'); }
    const m = medalOf(st.t); if (m && m !== st.won) { st.won = m; say(C6.medal[m], 'good'); snd('fanfare'); }
    draw(dt, t); ground(dt); hud.tick(dt); press.clear(); }
  // โมเดลทุกตัวอบครั้งเดียวตอนเข้าโหมดครั้งแรก (ราวครึ่งวินาที) จะได้ไม่กระตุกกลางเกม
  function load() { if (loaded) return; loaded = true;
    for (const id of new Set([...Object.keys(KIND), ...CHIEF])) { herd.load(id, false); herd.load(id, true); }
    const s = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 40), h = Herd.make(s, 1); s.add(new T.HemisphereLight('#ffffff', '#f0c8e6', 2.2));
    const d = new T.DirectionalLight('#fff1d6', 2.2); d.position.set(-3, 5, 6); s.add(d);
    const old = R.getClearColor(new T.Color()), al = R.getClearAlpha(), sh = R.shadowMap.enabled; R.setPixelRatio(1); R.setSize(180, 180, false);
    for (const [k, id, pure] of [...Object.entries(C6.powers).filter(q => q[1].pal).map(([k, p]) => [k, p.pal, true]),
      ...Object.keys(C6.foes).map(k => [k, k, false])]) { herd.load(id, pure);
      h.begin(); h.put(id, pure, 0, 0, 0, .25, 1); h.end(); const b = new T.Box3();
      h.pool[id + (pure ? '+' : '')].list.forEach(m => { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); });
      b.max.y = Math.min(b.max.y, pure ? 9 : 2.1); b.max.x = Math.min(b.max.x, 1.1); b.min.x = Math.max(b.min.x, -1.1);
      const y = (b.min.y + b.max.y) / 2, r = Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) * .86) / 2; s.background = new T.Color('#eef4ff');
      c.position.set(0, y + r * .5, r / Math.tan(13 * PI / 180) * 1.12 + 1); c.lookAt(0, y, 0); R.render(s, c);
      const v = document.createElement('canvas'); v.width = v.height = 180; v.getContext('2d').drawImage(R.domElement, 0, 0, 180, 180);
      art[k] = v.toDataURL('image/jpeg', .85); }
    R.setClearColor(old, al); R.shadowMap.enabled = sh; resize();
    fade(.9); R.compile(scene, cam); fade(1); // เตรียมวัสดุแบบจางไว้ก่อน ไม่ให้กระตุกตอนโดนครั้งแรก
  }
  const wise = makeWise({ scene, P, fx, snd, ui, cam, view, rnd, pickOne, add, gem, live, cap, mark, hurt, say, later: (s, f) => later(s, f),
    boss: () => bossE(), card: () => card.length, palName: k => C6.powers[k].n,
    boost(k, s) { boost[k] = s; if (!pw[k]) guest[k] = guest[k] || { lv: 1, t: .4 };
      if (!pals[k]) pals[k] = { id: C6.powers[k].pal, x: P.x, z: P.z, hop: 1, a: 0 }; pals[k].hop = 1; pals[k].bye = 0; hud.powers(); },
    // กล่องหลอกล็อกพลังเพื่อนก่อน ถ้ายังไม่มีเพื่อนจึงล็อกดาวหมุน
    lockPal() { const l = Object.keys(pw).filter(k => C6.powers[k].pal), k = l.length ? pickOne(l) : pw.orbit ? 'orbit' : null;
      if (k) { pw[k].lock = true; hud.powers(); } return k; },
      unlock(k) { if (pw[k]) pw[k].lock = false; hud.powers(); },
    cheer() { for (const k in pals) pals[k].hop = 1; snd('fanfare'); fx.at(P.z).ring(P.x, .1, 11, '#ffd23f', .7, '#ffd23f');
      E.forEach(e => { if (Math.hypot(e.x - P.x, e.z - P.z) < view.w * 1.3 + 2) hitE(e, e.boss ? 20 : 9 * RULE.hp(st.t / 60), 0, 0, true); }); } });
  const api = { RULE, wise, plan, pals, draw, KIND, scene, load, fit, camera, step, choose, finish, medalOf, art,
    start() { load(); jobs = []; zones.length = 0; for (const k in pals) delete pals[k]; fresh(); fit(); hud.hp(); hud.powers(); $('sSay').hidden = true;
      keys.clear(); press.clear(); stick = null; ui.open(null); camera(1); draw(.016, 0); ground(.016); hud.tick(0); },
    tick(dt, t, hold) { if (ui.screen === 'spick') pickT -= dt; if (!ui.screen && !hold) step(dt, t); },
    show(dt) { camera(dt); wise.labels(dt); R.render(scene, cam); },
    key(e) { if (ui.screen === 'spick') { const n = /^(?:Digit|Numpad)([123])$/.exec(e.code); if (n && !e.repeat) choose(n[1] - 1); return true; }
      return false; },
    pause(on) { if (st.done || st.over) return; snd('click'); ui.open(on ? 'spause' : null); keys.clear(); press.clear(); },
    quit() { st.over = 2; finish(); }, music: () => ui.screen === 'send' ? 'win' : st.t >= 300 ? 'boss' : ['field', 'candy', 'lake', 'cave', 'sky'][zone],
    low(n) { wantLow = n; }, set stick(v) { stick = v; }, get stick() { return stick; }, P, get st() { return st; }, get E() { return E; },
      get gems() { return gems; }, get shots() { return shots; }, get drops() { return drops; }, get zones() { return zones; }, get lanes() { return lane; },
    get card() { return card; }, get pw() { return pw; }, get zone() { return zone; }, view, add, hitE, chief, candies, hurt,
      give(k, n = 1) { const p = pw[k] || (pw[k] = { lv: 0, t: .4 }); p.lv = n; if (k === 'life') { P.max = P.hp = 5 + n; hud.hp(); }
        const f = C6.powers[k].pal; if (f) pals[k] = { id: f, x: P.x, z: P.z, hop: 1, a: 0 }; hud.powers(); } };
  $('seWise').onclick = e => { const b = e.target.closest('button'); if (b) { snd('page'); ui.openBook(+b.dataset.i + 1); } };
  $('sCards').onclick = e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i); };
  $('spOn').onclick = () => api.pause(false); $('spQuit').onclick = () => api.quit(); $('seAgain').onclick = () => api.start();
  $('spHome').onclick = $('seHome').onclick = () => location.reload();
  $('sPause').onclick = () => api.pause(true); return api;
}
