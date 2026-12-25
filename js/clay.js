/* ดินน้ำมัน 3 มิติ: วัสดุนุ่มมีแสงขอบ + รูปทรงพื้นฐาน + ใบหน้า */
const Clay = (() => {
  const T = THREE, geo = {}, mats = {}, tex = {};
  const rim = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>',
      `float rimK = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.6); gl_FragColor.rgb += rimK * 0.26 * vec3(1.0, 0.96, 0.98);\n#include <dithering_fragment>`); };
  function mat(col, o = {}) {
    const k = col + JSON.stringify(o); if (mats[k]) return mats[k];
    const m = new T.MeshStandardMaterial({ color: col, roughness: o.rough === undefined ? .5 : o.rough, metalness: o.metal || 0,
      side: o.two ? T.DoubleSide : T.FrontSide, transparent: !!o.op, opacity: o.op || 1, depthWrite: !o.op || o.op > .8 });
    if (o.glow) { m.emissive = new T.Color(col); m.emissiveIntensity = o.glow; } m.onBeforeCompile = rim; return mats[k] = m;
  }
  const g = (k, f) => geo[k] || (geo[k] = f());
  function put(p, ge, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const o = new T.Mesh(ge, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz); o.castShadow = !(o.material.transparent); o.receiveShadow = true; p.add(o); return o; }
  const G = (p, x = 0, y = 0, z = 0) => { const o = new T.Group(); o.position.set(x, y, z); p.add(o); return o; };
  const B = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const o = put(p, g(r > .3 ? 'B' : 'b', () => new T.SphereGeometry(1, r > .3 ? 36 : 18, r > .3 ? 26 : 14)), m, x, y, z); o.scale.set(r * sx, r * sy, r * sz);
    return o; };
  const cap = (p, r, l, m, x, y, z, rx, ry, rz) => put(p, g('c' + r + '_' + l, () => new T.CapsuleGeometry(r, l, 6, 14)), m, x, y, z, rx, ry, rz);
  const tor = (p, R, r, m, x, y, z, rx, ry, rz, arc = Math.PI * 2) => put(p, g(['t', R, r, arc].join(), () => new T.TorusGeometry(R, r, 12, 36, arc)), m, x,
    y, z, rx, ry, rz);
  /* กลึงจากเส้นโค้ง [รัศมี, สูง] */
  const lathe = (p, pts, m, x, y, z, rx, ry, rz) => put(p,
    g('l' + pts,
      () => new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(q[0], q[1], 0))).getPoints(28).map(v => new T.Vector2(Math.max(.0001, v.x),
        v.y)),
        36)),
    m, x, y, z, rx, ry, rz);
  /* แผ่นพองขอบมนจากจุดรอบรูป */
  const puff = (p, pts, d, bev, m, x, y, z, rx, ry, rz, smooth = true) => put(p,
    g('p' + pts + d + bev + smooth,
      () => { const v = pts.map(q => new T.Vector3(q[0], q[1], 0));
        const c = smooth ? new T.CatmullRomCurve3(v, true).getPoints(48).map(q => new T.Vector2(q.x, q.y)) : v.map(q => new T.Vector2(q.x, q.y));
        const e = new T.ExtrudeGeometry(new T.Shape(c),
          { depth: d, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 5, curveSegments: 10 });
        e.translate(0, 0, -d / 2); return e; }),
    m, x, y, z, rx, ry, rz);
  const tube = (p, pts, r, m, taper) => put(p,
    g('u' + pts + r + (taper || ''),
      () => { const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n = 28, e = new T.TubeGeometry(c, n, r, 12);
        if (taper) { const a = e.attributes.position;
          for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), k = 1 + (taper - 1) * i / n;
            for (let j = 0; j <= 12; j++) { const w = i * 13 + j;
              a.setXYZ(w, q.x + (a.getX(w) - q.x) * k, q.y + (a.getY(w) - q.y) * k, q.z + (a.getZ(w) - q.z) * k); } }
          e.computeVertexNormals(); }
        return e; }),
    m);
  const starPts = (r, k = .55, n = 5) => Array.from({ length: n * 2 },
    (_, i) => { const a = Math.PI / 2 + i * Math.PI / n, q = i & 1 ? r * k : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
  const star = (p, r, m, x, y, z, rx, ry, rz) => puff(p, starPts(r * .82), r * .16, r * .2, m || '#ffc933', x, y, z, rx, ry, rz, false);
  const rrect = (w, h, r) => { const o = [];
    for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2],
      [w / 2 - r, -h / 2 + r, 3]]) for (let i = 0; i <= 5; i++) { const t = (a + i / 5) * Math.PI / 2; o.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    return o; };
  const crystal = (p, s, col, x, y, z, rx, ry, rz) => {
    const o = put(p,
      g('cr',
        () => {
          const e = new T.CylinderGeometry(.42, .5, .8, 6).toNonIndexed(), a = new T.ConeGeometry(.42, .6, 6).toNonIndexed().translate(0, .7, 0),
            b = new T.ConeGeometry(.5, .5, 6).toNonIndexed().rotateX(Math.PI).translate(0, -.65, 0),
            pos = [...e.attributes.position.array, ...a.attributes.position.array, ...b.attributes.position.array], r = new T.BufferGeometry();
          r.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); r.computeVertexNormals(); return r; }),
      mat(col, { rough: .12, glow: .28 }), x, y, z, rx, ry, rz);
    o.scale.setScalar(s); return o; };
  const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'));
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  /* ใบหน้าเป็นภาพโปร่งใสแปะตามความโค้งของหัว */
  function face(p, r, x, y, z, sx, sy, sz, o = {}) {
    const span = o.span || 1.7, m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const me = put(p, g('f' + span, () => new T.SphereGeometry(1.012, 30, 24, Math.PI / 2 - span / 2, span, Math.PI / 2 - span / 2, span)), m, x, y, z);
    me.scale.set(r * sx, r * sy, r * sz); me.castShadow = me.receiveShadow = false; me.renderOrder = 2;
    const key = JSON.stringify(o);
    me.mood = mood => { const k = key + mood; if (me.cur === k) return; me.cur = k;
      m.map = tex[k] || (
        tex[k] = canvas(320, 320,
          c => { K.use(c);
            K.face(160 + (o.dx || 0), 150 + (o.dy || 0), o.s || 30, mood, { iris: o.iris, gap: o.gap, my: o.my, mouth: o.mouth, blush: o.blush });
      if (o.teeth && mood !== 'happy' && mood !== 'hurt') {
        K.body(K.P('M86,206 Q160,190 234,206 Q226,262 160,264 Q94,262 86,206Z'), '#8a2c50', [86, 195, 150, 70], { line: 3, gloss: 0 });
        for (let i = 0; i < 5; i++) K.fill(`M${98 + i * 25},201 l24,0 l-12,24Z`, '#fff'); } }));
        m.needsUpdate = true; };
    me.mood('cute'); return me;
  }
  /* เฉดไล่สีบนล่างด้วยสีจุด */
  const shadowTex = () => tex.sh || (
    tex.sh = canvas(64, 64,
      c => { const q = c.createRadialGradient(32, 32, 4, 32, 32, 31); q.addColorStop(0, 'rgba(60,30,110,.5)'); q.addColorStop(1, 'rgba(60,30,110,0)');
        c.fillStyle = q; c.fillRect(0, 0, 64, 64); }));
  const glowTex = () => tex.gl || (
    tex.gl = canvas(128, 128,
      c => { const q = c.createRadialGradient(64, 64, 2, 64, 64, 63); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.35, 'rgba(255,255,255,.4)');
        q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }));
  const glow = (p, s, col, x, y, z, op = .7) => {
    const o = new T.Sprite(new T.SpriteMaterial({ map: glowTex(), color: col, transparent: true, opacity: op, depthWrite: false })); o.scale.setScalar(s);
    o.position.set(x, y, z); p.add(o); return o; };
  /* รวมชิ้นส่วนที่ใช้วัสดุเดียวกันเป็นชิ้นเดียว ลดภาระเครื่อง */
  function bake(root) {
    root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = new Map(), kill = [];
    root.traverse(o => {
      if (o.isMesh && !o.isInstancedMesh && !o.material.map) { const k = o.material.uuid + o.castShadow; if (!by.has(k)) by.set(k, []); by.get(k).push(o);
        kill.push(o); } });
    for (const list of by.values()) { const P = [], N = [], I = []; let off = 0;
      for (const o of list) { const g2 = o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)), a = g2.attributes;
        for (const v of a.position.array) P.push(v); for (const v of a.normal.array) N.push(v); const n = a.position.count;
        if (g2.index) for (const v of g2.index.array) I.push(v + off); else for (let i = 0; i < n; i++) I.push(i + off); off += n; }
      const g3 = new T.BufferGeometry(); g3.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g3.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g3.setIndex(I); const m = new T.Mesh(g3, list[0].material);
      m.castShadow = list[0].castShadow; m.receiveShadow = true; list.baked = m; }
    kill.forEach(o => o.removeFromParent()); for (const l of by.values()) root.add(l.baked); return root;
  }
  /* รวมทุกสีเป็นชิ้นเดียวด้วยสีประจำจุด: ใช้กับตัวละครที่มีชิ้นส่วนเยอะ */
  const vcm = {};
  function bakeVC(root) {
    root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), by = {}, kill = [];
    root.traverse(o => {
      if (o.isMesh && !o.material.map && !o.material.transparent && !(o.material.emissive && o.material.emissive.getHex())) { const k = o.material.roughness;
        (by[k] = by[k] || []).push(o); kill.push(o); } });
    const out = Object.entries(by).map(([k, list]) => { const P = [], N = [], Q = [], I = []; let off = 0;
      for (const o of list) {
        const e = o.geometry.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)), n = e.attributes.position.count, c = o.material.color;
        for (const v of e.attributes.position.array) P.push(v); for (const v of e.attributes.normal.array) N.push(v);
        for (let i = 0; i < n; i++) Q.push(c.r, c.g, c.b);
        if (e.index) for (const v of e.index.array) I.push(v + off); else for (let i = 0; i < n; i++) I.push(i + off); off += n; }
      const g3 = new T.BufferGeometry(); g3.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g3.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g3.setAttribute('color', new T.Float32BufferAttribute(Q, 3)); g3.setIndex(I);
      if (!vcm[k]) { vcm[k] = new T.MeshStandardMaterial({ vertexColors: true, roughness: +k }); vcm[k].onBeforeCompile = rim; }
      const m = new T.Mesh(g3, vcm[k]); m.castShadow = m.receiveShadow = true; return m; });
    kill.forEach(o => o.removeFromParent()); out.forEach(m => root.add(m)); return root;
  }
  return { bakeVC, bake, T, mat, put, G, B, cap, tor, lathe, puff, tube, star, starPts, rrect, crystal, canvas, face, glow, shadowTex, geo: g };
})();
