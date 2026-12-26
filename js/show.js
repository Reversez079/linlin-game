/* ฉากเปิดตัว ท่าปิดรอบ และฉากชนะของบอสด่าน 1-4 (รุ่น 7.6 ผู้ใช้เลือก "ชุดเต็ม"; ด่าน 5 มีของตัวเองใน level5.js)
   ฉากหนึ่ง = { d: ยาวกี่วินาที, on: ของที่ใช้, go(): เริ่ม, f(q, dt): ทุกเฟรม q = เวลาในฉาก, skip: กดข้ามแล้วเร่งไปถึงวินาทีนี้, stay: จบแล้วภาพค้าง }
   ใน f เรียก K(...) วางบอส และ H(...) วางลิ่นลิ่น; เข้าและออกจากฉากค่อย ๆ เลื่อนให้เอง ไม่กระโดด
   ของทุกชิ้นสร้างและเตรียมวาดตั้งแต่เปิดด่าน ชิ้นที่ซ้ำกันวาดครั้งเดียว (InstancedMesh) รวมแล้วไม่เกิน 10 ครั้งต่อเฟรม ไม่เพิ่มไฟหรือเงา */
function makeShow({ scene, P, L, fx, epic, boss, lv, BX, Y = 0, own = '', TX }) {
  const { T, G, B } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI, king = boss.m.root, snd = Sound.play,
    cl = k => Math.max(0, Math.min(1, k)), ez = k => { k = cl(k); return k * k * (3 - 2 * k); }, lp = (a, b, k) => a + (b - a) * k,
    pop = k => { k = cl(k); return k ? 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 : 0; }; // เด้งเกินนิดหนึ่งแล้วเข้าที่
  // ── ของใช้ร่วม ──
  const basic = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false, side: T.DoubleSide }),
    keep = o => { o.traverse(m => { m.castShadow = m.receiveShadow = false; m.frustumCulled = false; }); o.scale.setScalar(.001); scene.add(o); epic.prep(o);
      return o; },
    solid = (geo, mat) => new T.Mesh(geo, mat), O = new T.Object3D();
  O.rotation.order = 'YXZ';
  const many = (geo, mat, n, cols) => { const m = new T.InstancedMesh(geo, mat, n); if (cols) for (let i = 0; i < n; i++) {
      m.setColorAt(i, new T.Color(cols[i % cols.length])); }
    m.put = (i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0, sy = s, sz = s) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(s, sy, sz);
      O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.instanceMatrix.needsUpdate = true; };
    return m; },
    baked = (f, cell = .03) => { const g = new T.Group(); f(g); return Herd.bake(g, cell); },
    cast = (id, st) => { const m = Cast.make(id); m.tick(.4, st); m.root.children.forEach(c => { if (c !== m.body) c.visible = false; });
      return Herd.bake(m.root, .06).map(p => { const q = keep(many(p.geo, p.mat, 4)); q.renderOrder = p.top ? 3 : 2; return q; }); },
    glow = (s, c) => { const g = Clay.glow(scene, s, c, 0, 0, 0, 0); g.material.fog = false; g.s0 = s; return keep(g); },
    lamp = (g, x, y, z, o, sy = 1) => { g.position.set(x, y, z); g.scale.set(g.s0, g.s0 * sy, 1); g.material.opacity = cl(o); g.visible = o > .01; };
  // หรี่ฉาก: ลดไฟเดิมของด่าน และมีม่านสีเข้มหลังตัวละคร
  const lights = [], veil = keep(solid(new T.PlaneGeometry(90, 60), basic('#0a0628', 0))); veil.renderOrder = 1; veil.position.set(BX - 7, Y + 4, -6.5);
  scene.traverse(o => { if (o.isLight) lights.push([o, o.intensity]); });
  const lit = (k, c, o = 0) => { lights.forEach(([l, i]) => { l.intensity = i * k; }); World.dark = k; if (c) veil.material.color.set(c);
    veil.material.opacity = o; veil.visible = o > .01; veil.scale.setScalar(1); };
  // ── ตัวเล่นฉาก ──
  const base = { p: king.position.clone(), s: king.scale.clone() }, from = { p: new T.Vector3(), s: new T.Vector3(), r: new T.Vector3() },
    v3 = new T.Vector3(), did = {}; let seg = null, q = 0, was = 0, then = null, hit = null, blend = 9, out = 9, fast = false, hold = false, x0 = 0, y0 = 0;
  const snap = () => { from.p.copy(king.position); from.s.copy(king.scale); from.r.set(king.rotation.x, king.rotation.y, king.rotation.z); },
    mix = (k, p, s, rx, ry, rz) => { king.position.lerpVectors(from.p, p, k); king.scale.lerpVectors(from.s, s, k);
      king.rotation.set(lp(from.r.x, rx, k), lp(from.r.y, ry, k), lp(from.r.z, rz, k)); };
  const p3 = new T.Vector3(), s3 = new T.Vector3();
  // วางบอส: sq = แบนลง (ยืดออกข้าง)
  const K = (x, y, z, s, st, ry = -.45, rz = 0, sq = 0, rx = 0) => { boss.st = st; king.visible = s > .02; p3.set(x, Y + y, z);
    s3.set(s * (1 + sq * .35), s * (1 - sq * .4), s * (1 + sq * .35)); mix(ez(blend / .22), p3, s3, rx, ry, rz); };
  const H = (x, y, st, k = 0, z = 0, rz = 0) => { if (hold || !L.act) return; const g = ez(q / .25); P.x = x; P.y = lp(y0, Y, g) + y * (y0 > Y ? g : 1);
    Object.assign(L.act, { st, k, z, rz }); };
  const at = (t, f) => { if (q >= t && !did[t]) { did[t] = 1; f(); } }, bang = () => { if (hit) { const f = hit; hit = null; f(); } };
  const hide = s => s.on.forEach(o => { o.visible = false; });
  function play(id, f, onHit) { if (seg) hide(seg); snap(); seg = A[id]; blend = king.visible ? 0 : 9; out = 9; q = was = 0; fast = hold = false; then = f;
    hit = onHit;
    x0 = P.x; y0 = P.y; for (const k in did) delete did[k]; if (id === 'intro') E.seen = true;
    seg.on.forEach(o => { o.visible = true; }); L.act = { st: 'idle' }; epic.title(id === 'fin' ? TX.fin : '', seg.d + .1, true);
    const [x, y, z] = seg.cam; epic.look(x, Y + y, z, seg.d + .3); seg.go && seg.go(); seg.f(0, 0); }
  function done() { const s = seg, f = then; bang(); L.act = null; epic.title('', 0); epic.card(null); epic.look(0, 0, 1, 0); lit(1); hold = !!s.stay;
    if (!hold) { hide(s); seg = null; snap(); out = 0; king.rotation.x = 0; } if (f) f(); }
  const E = { seen: false,
    get on() { return !!seg && !hold; }, get id() { return Object.keys(A).find(k => A[k] === seg) || ''; }, get q() { return q; }, play,
    // บอสยังไม่ปรากฏตัวจนกว่าจะเล่นฉากเปิดตัว
    get hidden() { return !E.seen && boss.phase === 'wait' && !boss.round; },
    stop() { if (seg) hide(seg); if (seg || out < 9) { king.position.copy(base.p); king.scale.copy(base.s); king.rotation.x = 0; }
      if (seg && !hold) { L.act = null; epic.title('', 0); epic.card(null); epic.look(0, 0, 1, 0); lit(1); } seg = null; hold = false; out = 9; },
    // เรียกหลังด่านวางบอสของเฟรมนี้แล้ว; own = แกนที่ด่านคุมเอง (p ตำแหน่ง s ขนาดแนวตั้ง)
    step(dt, busy) {
      if (seg) { if (busy && !hold) return; blend += dt;
        if (seg.skip && !fast && q > .8 && q < seg.skip && L.act && L.act.any) fast = true;
        was = q; q += dt * (fast && q < seg.skip ? 5 : 1); const s = seg; s.f(q, dt); if (seg === s && !hold && q >= s.d) done(); return; }
      if (out < .4) { out += dt; const k = ez(out / .4); v3.copy(king.position); if (own.includes('p')) p3.copy(v3); else p3.set(v3.x, base.p.y, base.p.z);
        s3.copy(base.s); if (own.includes('s')) s3.y = king.scale.y; mix(k, p3, s3, 0, king.rotation.y, king.rotation.z); } } };
  const every = (n, f) => { if (Math.floor(q * n) !== Math.floor(was * n)) f(); },
    spray = (kind, n, x, y, v, cols, size, a0, a1, o) => fx.spray(kind, n, { x: BX + x, y: Y + y, z: 1, g: 3, drag: 1, size, life: 1.6, ...o }, v, cols, a0,
      a1),
    rays = (x, y, w, o) => epic.rays(BX + x, Y + y, w, { d: .8, z: -2.5, glow: 0, ...o }), card = t => at(t, () => epic.card(TX)),
    uncard = t => at(t, () => epic.card(null));
  const A = {};

  // ── ด่าน 1: ดอกตูมยักษ์ผุดจากดิน / พายุกลีบดอก / ทุ่งดอกไม้บาน ──
  if (lv === 1) {
    const PET = ['#ff8ab8', '#ffd23f', '#ffffff', '#ffb0d0'], bud = new T.Group(), leaf = baked(g => { for (let i = 0; i < 8; i++) { const a = i * .785;
        B(g, .75, '#4fb556', C(a) * 1.15, .8, S(a) * 1.15, 1.1, .8, 1.1); } })[0], pet = baked(g => B(g, 1.25, '#ffffff', .2, 2.2, 0, .75, 1.75, .75))[0],
      petals = many(pet.geo, pet.mat, 7, ['#ff7fae', '#ff9cc2']), dirt = ['#c9813f', '#e0a060'];
    bud.add(solid(leaf.geo, leaf.mat), petals); keep(bud);
    const rings = [0, 1, 2].map(() => keep(solid(new T.TorusGeometry(1, .07, 8, 40), basic('#ffffff', 0))));
    A.intro = { d: 3.6, skip: 3, cam: [BX - 6, 0, .95], on: [veil, bud, ...rings], go() { snd('slam'); },
      f(q) { const u = ez(q), o = ez((q - 1.25) / .45), d = ez(q / .3) * (1 - ez((q - 1.2) / .3)), w = ez((q - 1) / .2), s = 1 - ez((q - 1.5) / .5);
        lit(1 - .35 * d, '#5a4a9e', .32 * d); bud.visible = s > .02; bud.rotation.z = .05 * S(q * 9) * (1 - o);
        bud.position.set(BX - 5 + (q < 1.25 ? S(q * 55) * .06 : 0), -6 + 5.7 * u, -1.2);
        bud.scale.set(1 + .12 * w, Math.max(.001, s) * (1 - .1 * w), 1 + .12 * w);
        for (let i = 0; i < 7; i++) { const a = i * .9; petals.put(i, C(a) * .35, .3, S(a) * .35, 1, 0, -a, .1 - 1.6 * o); }
        if (q < 1) every(10, () => { fx.spray('dot', 3, { x: BX - 5, y: .2, z: 1, g: 6, drag: 1, size: .3, life: .9 }, [1.5, 5], dirt, .2, 2.94); });
        at(.5, () => snd('thud')); at(1.25, () => { snd('spread'); rays(-4.4, 3, 26, { c: '#ffd0e4', d: 1.6, z: -4 });
          spray('petal', 60, -5, 2, [6, 14], PET, .3); }); at(1.8, () => { snd('horn'); snd('laugh'); }); card(1.6); uncard(3);
        const m = ez((q - 3) / .5); K(lp(BX - 4.4, BX, m), S(m * PI) * 1.6, lp(-1.6, 0, m), lp(1.45, 1, m) * pop((q - 1.25) / .45),
          q > 1.7 && q < 2.9 ? 'attack' : 'idle', lp(-.2, -.45, m)); at(3.5, () => { fx.slam(BX, 0); snd('thud'); });
        rings.forEach((r, i) => { const k = cl((q - 1.8 - i * .2) / .8), z = .4 + k * 4.2; r.visible = k > 0 && k < 1;
          r.position.set(BX - 6.8 - k * 3, 2.6, .4);
          r.rotation.y = -.5; r.scale.set(z, z, z); r.material.opacity = .75 * (1 - k); });
        H(x0, 0, q > .2 && q < 2.9 ? 'hurt' : 'idle'); } };
    const N = 76, storm = keep(many(new T.SphereGeometry(.2, 10, 7), Clay.mat('#ffffff'), N, ['#ff8ab8', '#ffd23f', '#ffffff', '#ff5f9e', '#ffb0d0']));
    for (let i = 0; i < N; i++) { const k = i / N, a = k * PI * 9, r = 1.4 + k * 2.3;
      storm.put(i, C(a) * r, .3 + k * 4.2 + S(i * 7) * .25, S(a) * r * .7, 1.2, i, a, i * 2, .7,
      .35); }
    A.fin = { d: 1.9, cam: [BX - 4.5, .3, .86], on: [storm], go() { snd('roll'); snd('wind'); },
      f(q) { const u = ez(q / .35), v = ez((q - 1.2) / .4), a = q * 11, on = q > .25 && q < 1.25, j = ez((q - 1.25) / .45); storm.visible = v < .98;
        storm.position.set(BX - .6, 0, -.2); storm.rotation.y = -q * 8; storm.scale.setScalar(Math.max(.01, u * (1 + v * .8) * (1 - v * .6)));
        if (q <= .25) H(lp(x0, BX - 3.2, q / .25), 1.1 * q / .25, 'dodge'); else if (on) { const y = 1.1 + S(q * 3) * 1.2;
          H(BX - .6 + C(PI + a) * 2.6, y, 'dodge', .5,
          S(PI + a) * 1.6); fx.spray('star', 1, { x: P.x, y: P.y + .5, z: L.act.z, g: 0, drag: 2, size: .2, life: .5 }, [0, 1], ['#ffd23f', '#ffffff']); }
        else H(lp(BX - 3, BX - 6, j), 1.6 * (1 - j * j) + S(j * PI) * .8, j < 1 ? 'fall' : 'win'); at(.7, () => snd('swing'));
        at(1.2,
          () => { bang(); epic.freeze(.08); snd('king'); snd('spread'); rays(-.6, 2, 18, { c: '#ffd0e4' }); spray('petal', 50, -.6, 2, [6, 13], PET, .3); });
        K(BX - .4 * u + v * .9, S(v * PI) * .8, 0, 1.05, 'hurt', -.45 + (on ? S(q * 20) * .5 : 0), -.22 * u * (1 - ez((q - 1.6) / .3))); } };
    const beds = [];
    ['#ff8ec0', '#ffd45c'].forEach((c, j) => baked(g => { Clay.cap(g, .05, .5, '#58b84a', 0, .3, 0);
      for (let i = 0; i < 6; i++) B(g, .17, c, C(i * 1.047) * .22, .72 + S(i * 1.047) * .22, 0, 1, 1, .5);
      B(g, .15, j ? '#ff9a3c' : '#ffe27a', 0, .72, .08); }).forEach(p => beds.push([keep(many(p.geo, p.mat, 13)), j])));
    A.win = { d: 2.4, stay: true, cam: [BX - 6, 0, .95], on: beds.map(b => b[0]),
      go() { rays(-6, 9, 40, { c: '#fff3bd', n: 14, d: 3, z: -9 }); fx.fall(BX - 6, 7, 18, 50, .9, PET, ['petal']); },
      f(q) { beds.forEach(([m, j]) => { m.scale.setScalar(1); for (let i = 0; i < 13; i++) { const n = i * 2 + j, x = BX - 15 + n * .72, k = .9 + n % 4 * .22;
            m.put(i, x, 0, n % 3 === 1 && n < 19 ? 1.6 : -1.3 - n % 2 * .9, Math.max(.001, k * pop((q - .15 - Math.abs(x - BX + 5) * .12) / .4)), 0, 0,
              S(q * 2 + x) * .05); } });
        K(BX - 2.2, Math.abs(S(q * 5)) * .12 * (hold ? .4 : 1), -.6, 1.12, 'pure', -.15, S(q * 5) * .04); H(lp(x0, BX - 6.2, ez(q / .3)), 0, 'win'); } };
  }

  // ── ด่าน 2: เวทีละคร / เชอร์รี่ยักษ์ถล่ม / โค้งคำนับ ──
  if (lv === 2) {
    const CANDY = ['#ff6fa8', '#ffd23f', '#7fe0d0', '#b79bf5', '#ff9a5a'], MX = BX - 5.8,
      cloth = keep(many(new T.CylinderGeometry(.62, .72, 13, 14), Clay.mat('#ffffff', { rough: .6 }), 18, ['#e94a78', '#d8315f'])),
      drape = f => { cloth.scale.setScalar(1);
        for (let i = 0; i < 18; i++) { const n = i >> 1, d = i % 2 ? 1 : -1; cloth.put(i, MX + d * (f + n * 1.02), Y + 4.5,
        -3.6 - n % 2 * .25); } },
      cone = keep(solid(new T.ConeGeometry(3.4, 10, 40, 1, true), basic('#fff6cf', 0))), spot = keep(solid(new T.CircleGeometry(3.3, 40), basic('#fff6cf', 0))),
      masks = cast('mask', 'idle'), pals = [...cast('mask', 'pure').map(m => [m, 'mask']), ...cast('jelly', 'pure').map(m => [m, 'jelly'])];
    for (let i = 0; i < 18; i++) cloth.setColorAt(i, new T.Color((i >> 1) % 2 ? '#d8315f' : '#e94a78'));
    cone.position.set(MX, Y + 5, -1.4); spot.position.set(MX, Y + .05, -.6); spot.rotation.x = -PI / 2;
    A.intro = { d: 3.9, skip: 3.2, cam: [BX - 6.3, 0, .95], on: [veil, cloth, cone, spot, ...masks], go() { snd('wind'); },
      f(q) { const c = ez(q / .6), o = ez((q - 1.6) / .55), z = ez((q - 3.2) / .6), d = c * (1 - o), sp = ez((q - .65) / .2) * (1 - ez((q - 1.4) / .2));
        lit(1 - .55 * d, '#2a1650', .62 * d + .2 * o * (1 - z)); drape(lp(lp(12, .5, c), 6.2, o) + z * 9); cone.scale.setScalar(1); spot.scale.set(1, .4, 1);
        cone.material.opacity = .26 * sp; spot.material.opacity = .6 * sp; cone.visible = spot.visible = sp > .01;
        const mi = ez((q - .7) / .5), mo = ez((q - 2.9) / .5);
        masks.forEach(m => { m.scale.setScalar(1); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + q * 2.2,
            r = lp(1.8, 4.6, o); m.put(i, MX + C(a) * r, Y + 1.6 + (1 - mi) * 7 + mo * 9 + S(a) * .9, -1.4 + S(a) * 1.1, .75, 0, S(a) * .3); } });
        at(.65, () => snd('click')); at(1.6, () => { snd('spread'); snd('laugh'); rays(-5.6, 3, 26, { c: '#ffd9ec', d: 1.6, z: -3.2 });
          spray('dot', 55, -5.6, .8, [7, 15], CANDY, .22, .2, 2.94); }); card(1.95); uncard(3.2);
        const m = ez((q - 3.2) / .55); K(lp(BX - 5.6, BX, m), S(m * PI) * 1.6, lp(-1.3, 0, m), lp(1.42, 1, m) * pop((q - 1.6) / .45),
          q > 2 && q < 3.1 ? 'attack' : 'idle', lp(-.15, -.45, m)); at(3.72, () => { fx.slam(BX, Y); snd('thud'); });
        H(x0, 0, q > 1.6 && q < 3.1 ? 'hurt' : 'idle'); } };
    const ch = new T.Group(); B(ch, 1.25, Clay.mat('#e8264f', { rough: .2 }), 0, 0, 0); B(ch, .3, '#ffb3c4', -.45, .55, .95);
    Clay.cap(ch, .07, 1.3, '#4f8f3a', .1, 1.6, 0, 0, 0, -.25); keep(ch);
    A.fin = { d: 1.9, cam: [BX - 4.5, 1.15, .86], on: [ch], go() { snd('jump'); snd('charge'); },
      f(q) { const T0 = .8, k = cl((q - .55) / (T0 - .55)), b = cl((q - T0) / .6), cy = q < T0 ? lp(4.5, 2.3, k * k) : lp(2.3, .8, b * b) + S(b * PI) * 2.4;
        ch.position.set(BX - .5 - b * 3.4, Y + cy, .2 + b * .8); ch.rotation.z = b * 4;
        ch.scale.setScalar(Math.max(.01, .95 * pop(q / .45) * (1 - ez((q - 1.45) / .35)))); ch.visible = q < 1.8;
        if (q < .55) { const j = ez(q / .5); H(lp(x0, BX - 1.6, j), 5.6 * j, 'jump'); } else if (q < T0) H(lp(BX - 1.6, BX - 1.3, k), cy + 1.1, 'hit3', .5);
        else { const w = cl((q - T0) / .6); H(lp(BX - 1.3, BX - 6.5, w), lp(3.4, 0, w * w) + S(w * PI) * 1.4, w < 1 ? 'dodge' : 'win'); }
        at(.5, () => snd('swing')); at(T0, () => { bang(); epic.freeze(.1); snd('king'); snd('slam'); rays(-.6, 2, 18, { c: '#ffe08a' }); fx.slam(BX - .6, Y);
          spray('dot', 46, -.6, 1.4, [6, 14], CANDY, .24); spray('star', 18, -.6, 2, [5, 10], ['#ffd23f', '#ffffff'], .24); }); at(1.5, () => snd('pop'));
        K(BX, 0, 0, 1, q < .5 ? 'idle' : 'hurt', -.45, 0, q < T0 ? 0 : q < 1.15 ? ez((q - T0) / .05) : 1 - pop((q - 1.15) / .4)); } };
    A.win = { d: 2.4, stay: true, cam: [BX - 6.3, 0, .95], on: [cloth, ...pals.map(p => p[0])],
      go() { rays(-6, 7, 40, { c: '#fff0c0', n: 14, d: 3, z: -9 }); fx.fall(BX - 6.3, Y + 7, 18, 80, 1, CANDY, ['dot', 'petal', 'star']); },
      f(q) { const b = ez((q - .5) / .4) * (1 - ez((q - 1.3) / .4)), s = pop((q - .1) / .4); drape(lp(14, 6.2, ez(q / .6)));
        pals.forEach(([m, id]) => { m.scale.setScalar(1); m.count = 2; const k = id === 'mask';
          for (let i = 0; i < 2; i++) m.put(i, BX + (k ? i ? -1.3 : -9.3 : i ? -2.6 : -7.8),
          Y + (k ? .3 + S(q * 3 + i) * .12 : 0), k ? -.9 : -.6, Math.max(.001, (k ? .8 : .9) * s), .55 * b, .1); });
        K(BX - 5.2, Math.abs(S(q * 5)) * .06, -1, 1.25, 'pure', -.1, 0, 0, .5 * b); H(lp(x0, BX - 11.2, ez(q / .4)), 0, 'win'); } };
  }

  // ── ด่าน 3: เงายักษ์จากทะเล / ดาวตกกลางทะเล / กระโดดใต้สายรุ้ง ──
  if (lv === 3) {
    const SEA = ['#ffffff', '#bff0ff', '#7fd8ff', '#ffd23f'], gold = glow(7, '#ffd23f'), aura = glow(3.4, '#8fe8ff'), mail = baked(g => {
      g.add(new T.Mesh(new T.BoxGeometry(1.15, .78, .06), Clay.mat('#fffdf5')));
      const f = new T.Mesh(new T.ConeGeometry(.52, .4, 3), Clay.mat('#ffd9e4')); f.rotation.z = PI; f.scale.z = .1; f.position.set(0, .2, .05); g.add(f);
      B(g, .13, '#e8264f', 0, 0, .08, 1, 1, .5); })[0], cards = keep(many(mail.geo, mail.mat, 9)),
      splash = (x, y, n, z = 1) => { spray('drop', n, x, y, [6, 14], SEA, .27, .7, 2.44, { z, g: 7 }); snd('geyser'); };
    A.intro = { d: 4.1, skip: 3.3, cam: [BX - 7.4, .5, 1], on: [veil, gold, aura, cards], go() { snd('curse'); },
      f(q) { const d = ez(q / .5) * (1 - ez((q - 1.75) / .35)), u = ez((q - .35) / .8), dn = ez((q - 1.55) / .4), m = ez((q - 3.3) / .6);
        lit(1 - .7 * d, '#0b1d55', .72 * d); lamp(aura, x0, 1, -.4, .7 * d); lamp(gold, BX - 3.2, lp(-3, 4.6, u) - dn * 7, -4.6, u * (1 - dn));
        if (q < 1.95) K(BX - 6.6, lp(-10, -2.5, u) - dn * 8, -6.2, 2.9, q > 1 ? 'attack' : 'idle', -.15, S(q * 2) * .03);
        else if (q < 3.25) { const k = (q - 1.95) / 1.3; blend = 9; // ดำอยู่ใต้น้ำแล้วโผล่อีกฝั่ง
          K(lp(BX - 15, BX - .2, k), -4 + S(k * PI) * 5.6 + k * 2, -4.2 + k * 3.4, 1.75, 'attack', .55 - .8 * ez((k - .5) * 2), C(k * PI) * .65); }
        else K(lp(BX - .2, BX, m), lp(-2.6, -.95, pop((q - 3.3) / .6)), lp(-.8, -.4, m), lp(1.75, 1, ez((q - 3.25) / .25)), 'idle', lp(-.25, -.55, m),
          lp(-.65, 0, ez((q - 3.25) / .3)));
        at(.5, () => spray('drop', 26, -6.6, .4, [2, 6], SEA, .25, .5, 2.64, { z: -3 })); at(1, () => snd('laugh'));
        at(1.98, () => { splash(-14.6, -.5, 45, -1.5); rays(-7, 4, 30, { c: '#cdf3ff', d: 1.3, z: -7 }); }); at(3.15, () => splash(-.4, -.4, 60));
        card(2.2); uncard(3.5); cards.scale.setScalar(1);
        for (let i = 0; i < 9; i++) { const k = (q - 2.1 - i * .1) / 1.3, on = k > 0 && k < 1;
          cards.put(i, BX - 12 + i * 1.45 + S(q * 3 + i) * .4, 6.4 - k * 6.4,
          .8 - i % 3 * 1.2, on ? Math.min(1, (1 - k) * 5) * .8 : .001, .2, i % 2 ? .5 : -.4, S(q * 4 + i) * .6); }
        H(x0, 0, q > .6 && q < 3.3 ? 'hurt' : 'idle'); } };
    const pipe = keep(solid(new T.CylinderGeometry(.62, 1, 1, 22, 1, true), basic('#dff7ff', .72))),
      foam = keep(many(new T.SphereGeometry(.5, 14, 10), Clay.mat('#ffffff'), 9)), halo = glow(5, '#fff2a8'), big = new T.Group();
    Clay.star(big, 1.25, Clay.mat('#ffd23f', { glow: .6 }), 0, 0, 0); keep(big);
    A.fin = { d: 2.2, cam: [BX - 5.6, 1, .95], on: [pipe, foam, big, halo], go() { snd('geyser'); snd('charge'); },
      f(q) {
        const x = Math.max(BX - 12, Math.min(BX - 7, x0)), u = ez(q / .5) * (1 - ez((q - 1.45) / .5)), h = 3.3 * u, k = cl((q - .95) / .28), e = k * k,
          v = q - 1.23,
          w = cl(v / .9), px = lp(x0, x, ez(q / .2)); pipe.scale.set(1, h + 1, 1); pipe.position.set(px, (h - 1) / 2, -.4);
            pipe.visible = foam.visible = u > .02;
        foam.scale.setScalar(1); for (let i = 0; i < 9; i++) foam.put(i, px + C(i * .7 + q * 3) * .75, h - .35 + S(i * 1.7 + q * 9) * .2, -.1, 1, 0, 0, 0, .8);
        const sx = lp(x + .6, BX - .6, e), sy = lp(h + 2.3, .8, e), on = q > .45 && k < 1; big.visible = on; big.position.set(sx, sy, .6);
        big.rotation.z = -q * 6;
        big.scale.setScalar(Math.max(.01, pop((q - .45) / .4))); lamp(halo, sx, sy, .3, on ? .9 * cl((q - .45) / .3) : 0);
        if (k > 0 && k < 1) epic.tail(sx, sy, Math.atan2(-h - 1.5, BX - .6 - x - .6), 8 * Math.min(1, k * 2), 2.6, { c: '#7fd8ff', z: .2 });
        at(.95, () => { snd('shoot'); snd('swing'); });
        at(1.23, () => { bang(); epic.slow(.3, .4); snd('perfect'); rays(-.6, 1.2, 20, { c: '#cdf3ff' }); splash(0, .5, 50);
          spray('star', 24, -.6, 1.4, [5, 10], ['#ffd23f', '#ffffff', '#7fd8ff'], .26); });
        K(BX + (v > 0 ? .8 * ez(v / .3) * (1 - ez((v - .6) / .35)) : 0), -.95 - (v > 0 ? 1.3 * S(w * PI) : 0), -.4, 1, v > 0 ? 'hurt' : 'idle', -.55,
          v > 0 ? -.3 * S(w * PI) : 0); H(px, h, q > .9 && q < 1.4 ? 'shoot' : q > 1.95 ? 'win' : 'idle', .4); } };
    A.win = { d: 2.5, cam: [BX - 7.4, .6, 1], on: [], go() { fx.fall(BX - 7, 8, 18, 60, 1, SEA, ['star', 'dot']); },
      f(q) { const k = cl((q - .6) / 1.5); at(.05, () => splash(0, -.6, 24)); at(.62, () => splash(-14, -.5, 36, -1.5)); at(1.95, () => splash(0, -.5, 45));
        if (q < .55) K(BX, lp(-.95, -7, ez(q / .5)), -.4, 1, 'pure', -.4); else if (k < 1) { blend = 9;
          K(lp(BX - 14.5, BX + .2, k), -4 + S(k * PI) * 6 + k * 1.6, -3.6, 1.6, 'pure',
          .45 - .7 * k, C(k * PI) * .65); } else K(BX + .2, lp(-2.4, -.95, pop((q - 2.1) / .4)), lp(-3.6, -.4, ez((q - 2.1) / .4)),
            lp(1.6, 1, ez((q - 2.1) / .4)), 'pure',
          -.25, lp(-.65, 0, ez((q - 2.1) / .3))); H(lp(x0, BX - 10.6, ez(q / .4)), 0, 'win'); } };
  }

  // ── ด่าน 4: ตาในความมืด / แสงสะท้อนพันสี / แสงกลับคืนถ้ำ ──
  if (lv === 4) {
    const GEM = ['#ff8ad0', '#5fd8ff', '#ffd23f', '#ffffff', '#b79bf5'], TINT = ['#ff8ad0', '#5fd8ff', '#ffd66b', '#8ff0b8', '#b79bf5'],
      rock = baked(g => [[0, 2.1, 0], [-.45, 1.3, .35], [.5, 1.5, -.32]].forEach(([x, h, z]) => {
        const m = new T.Mesh(new T.ConeGeometry(.34, h, 6), Clay.mat('#ffffff'));
        m.position.set(x, h / 2 - .1, 0); m.rotation.z = z; g.add(m); }), .01)[0], wild = keep(many(rock.geo, rock.mat, 6, TINT)),
      eyes = [-1, 1].map(() => glow(1.3, '#ff5f7a')), crown = ['#ff6fb0', '#ffd23f', '#5fd8ff'].map(c => glow(3.4, c)), aura = glow(4, '#8fe8ff'),
      CR = [[-6.7, 5.7], [-6.05, 6.1], [-5.4, 5.8]], grow = (l, f) => { wild.scale.setScalar(1); wild.count = l.length;
        l.forEach(([x, s, y, r], i) => wild.put(i, BX + x, y || 0, -.9, Math.max(.001, s * f(i)), 0, 0, r || 0)); },
      I1 = [[-11, 1.5], [-9.7, 1], [-2.2, 1.2], [-1, 1.8], [.2, 1.2], [-12, .8]], I2 = [[-10.2, 1, 6.4, PI], [-7.4, .9, -.1], [-4.4, 1, 6.8, PI]],
      I3 = [[-11.2, 1], [-12.6, 1.3], [-14, 1.5], [-6.6, .8], [-.4, 1.1], [1, 1.6]];
    A.intro = { d: 4, skip: 3.4, cam: [BX - 6.8, 0, .95], on: [veil, wild, ...eyes, ...crown, aura], go() { snd('curse'); },
      f(q) { const d = ez(q / .55) * (1 - ez((q - 2) / .18)), z = ez((q - 3.4) / .45), m = ez((q - 3.4) / .55), wink = q > 1.15 && q < 1.27 ? .08 : 1;
        lit(1 - .965 * d, q < 2 ? '#070420' : '#24145c', Math.max(.93 * d, q > 1 ? .4 * (1 - ez((q - 3.2) / .6)) : 0)); lamp(aura, x0, 1, -.4, .9 * d);
        eyes.forEach((e, i) => lamp(e, BX - 6.25 + (i ? .5 : -.5), 3.9, 1.2, ez((q - .7) / .2) * (1 - ez((q - 1.95) / .15)), wink));
        crown.forEach((e, i) => lamp(e, BX + CR[i][0], CR[i][1], .5, ez((q - 1.3 - i * .18) / .15) * (1 - ez((q - 2) / .3))));
        [1.3, 1.48, 1.66].forEach((t, i) => at(t, () => snd('turn' + (i + 1)))); at(.7, () => snd('thud'));
        at(2, () => { snd('shatter'); snd('slam'); rays(-6, 5, 32, { rb: 1, n: 11, d: 1.6, z: -4, s: .5 }); spray('star', 46, -6, 4, [7, 15], GEM, .24); });
        at(2.2, () => snd('laugh')); card(2.35); uncard(3.4); grow(I1, i => pop((q - 2 - i * .06) / .35) * (1 - z));
        at(3.9, () => { fx.slam(BX, 0); snd('thud'); });
        K(lp(BX - 6, BX, m), S(m * PI) * 1.8, lp(-2.4, -.5, m), (q < .6 ? .01 : 1) * lp(1.6, 1.12, m) * (1 + .06 * S(cl((q - 2) / .4) * PI)),
          q > 2 && q < 3.3 ? 'attack' : 'idle', lp(-.2, -.6, m)); H(x0, 0, q > .7 && q < 3.3 ? 'hurt' : 'idle'); } };
    const PZ = [[-12.6, 1], [-10.2, 5.4], [-7.4, 1.2], [-4.4, 5.8], [-.4, 2.4]],
      ray = keep(many(new T.PlaneGeometry(1, 1).translate(.5, 0, 0), new T.ShaderMaterial({
      transparent: true, depthWrite: false, side: T.DoubleSide,
      vertexShader: `varying vec2 v; varying vec3 c; void main(){ v = uv; c = instanceColor;
        gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 v; varying vec3 c; void main(){ float y = abs(v.y*2.-1.), w = 1.-smoothstep(.12,.34,y),
        a = (1.-smoothstep(.5,.62,y))*.75+(1.-y)*.3;
        gl_FragColor = vec4(mix(c,vec3(1.),w), clamp(a,0.,1.)); if (gl_FragColor.a < .01) discard;\n#include <colorspace_fragment>\n}` }), 4,
      ['#ff6fb0', '#ffd23f', '#5fe08a', '#5fd8ff'])); ray.renderOrder = 3;
    A.fin = { d: 2.4, cam: [BX - 6, .4, .95], on: [veil, wild, ray], go() { snd('charge'); },
      f(q) { const d = ez(q / .3) * (1 - ez((q - 1.9) / .4)), off = 1 - ez((q - 1.55) / .4), v = q - 1.13; lit(1 - .45 * d, '#1a0d4a', .6 * d);
        ray.scale.setScalar(1); ray.visible = q > .45 && off > .02;
        for (let i = 0; i < 4; i++) { const [x, y] = PZ[i], [a, b] = PZ[i + 1], k = cl((q - .45 - i * .17) / .17);
          ray.put(i, BX + x, y, .3, Math.max(.001, k * Math.hypot(a - x, b - y)), 0, 0, Math.atan2(b - y, a - x),
            Math.max(.001, off * (1 + .1 * S(q * 14 + i)))); }
        grow(I2, i => pop((q - .1 - i * .08) / .3) * (1 - ez((q - 1.9) / .3))); at(.42, () => snd('shoot'));
        [0, 1, 2].forEach(i => at(.62 + i * .17, () => { snd('turn' + (i + 2)); spray('star', 9, PZ[i + 1][0], PZ[i + 1][1], [3, 7], GEM, .22); }));
        at(1.13,
          () => { bang(); epic.slow(.4, .35); snd('perfect'); snd('king'); rays(-.4, 2.6, 22, { rb: 1, n: 10, d: 1 });
            spray('star', 46, -.4, 2.6, [7, 14], GEM, .26); });
        K(BX + (v > 0 ? .7 * ez(v / .35) * (1 - ez((v - .7) / .4)) : 0), v > 0 ? S(cl(v / .6) * PI) * .8 : 0, -.5, 1.12, v > 0 ? 'hurt' : 'idle', -.6,
          v > 0 ? -.22 * S(cl(v) * PI) : 0); H(lp(x0, BX - 13.4, ez(q / .35)), 0, q < .4 ? 'charge' : q < 1.6 ? 'shoot' : 'win', .4); } };
    A.win = { d: 2.5, stay: true, cam: [BX - 6.8, 0, .95], on: [veil, wild],
      go() { rays(-4.4, 5.4, 40, { rb: 1, n: 14, d: 3, z: -5 }); fx.fall(BX - 6.6, 7, 18, 60, 1, GEM, ['star', 'dot']); },
      f(q) { if (!hold) lit(1, '#24145c', .45 * ez(q / .2) * (1 - ez((q - .3) / .9))); grow(I3, i => pop((q - .2 - i % 3 * .15) / .4));
        K(BX - 3.4, Math.abs(S(q * 4)) * .15 * (hold ? .4 : 1), -1.2, 1.35, 'pure', -.15, S(q * 4) * .03); H(lp(x0, BX - 9.6, ez(q / .4)), 0, 'win'); } };
  }
  return E;
}
