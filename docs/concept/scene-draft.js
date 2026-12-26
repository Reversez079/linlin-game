/* ฉาก concept ด่าน 1 สไตล์ภาพปก */
const { G, B, cap, tor, puff, star, mat, put, canvas } = Clay, PI = Math.PI, S = Math.sin, C = Math.cos, M = (c, r = .6, o = {}) => mat(c, { rough: r, ...o });
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
const O = new T.Object3D();
const N3 = (x, y, z) => S(x * 1.7 + 1.3) * S(y * 2.1 + .4) * S(z * 1.9 + 2.2) + .5 * S(x * 3.9 + 4) * S(y * 4.3) * S(z * 3.7 + 1);
function blob(r, amp, det = 24) { const g = new T.SphereGeometry(1, det, Math.round(det * .7)), p = g.attributes.position, k = rnd() * 50;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + amp * N3(x * 2 + k, y * 2, z * 2 + k);
    p.setXYZ(i, x * q * r[0], y * q * r[1], z * q * r[2]); }
  g.computeVertexNormals(); return g; }
// หน้ายิ้มแปะผิวโค้ง
const FT = {};
function smile(p, r, sc, x, y, z, kind = 'joy', dark = '#3a2036') { const k = kind + dark;
  const t = FT[k] || (FT[k] = canvas(512, 512, c => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = dark;
  for (const s of [-1, 1]) { const cx = 256 + s * 82;
    if (kind === 'joy') { c.lineWidth = 15; c.beginPath(); c.moveTo(cx - 32, 246); c.quadraticCurveTo(cx, 196, cx + 32, 246); c.stroke(); }
    else { c.fillStyle = dark; c.beginPath(); c.ellipse(cx, 232, 23, 33, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath();
      c.ellipse(cx + 7, 219, 9, 11, 0, 0, 7); c.fill(); }
    const g = c.createRadialGradient(256 + s * 142, 290, 2, 256 + s * 142, 290, 34); g.addColorStop(0, '#ff7f93d0'); g.addColorStop(1, '#ff7f9300');
    c.fillStyle = g; c.fillRect(0, 200, 512, 200); }
  c.fillStyle = '#8a2036'; c.beginPath(); c.moveTo(214, 268); c.quadraticCurveTo(256, 284, 298, 268); c.quadraticCurveTo(296, 334, 256, 336);
  c.quadraticCurveTo(216, 334, 214, 268); c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8090'; c.beginPath(); c.ellipse(256, 334, 30, 24, 0, 0, 7);
  c.fill(); c.restore(); }));
  const sp = 1.9,
    m = put(p, Clay.geo.sm || (Clay.geo.sm = new T.SphereGeometry(1.012, 28, 22, 1.5 * PI - sp / 2, sp, PI / 2 - sp / 2, sp)),
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), x, y, z, 0, PI, 0);
  m.scale.set(r * sc[0], r * sc[1], r * sc[2]); m.castShadow = false; m.receiveShadow = false; return m; }
// หญ้า ใบเรียวโค้ง วาดทีเดียวทั้งผืน
const bladeG = (() => { const p = [], id = [], n = 4;
  for (let i = 0; i <= n; i++) { const k = i / n, w = .5 * (1 - k) ** .7 * (1 - .25 * (1 - k)), z = k * k * .55;
    p.push(-w, k, z, 0, k, z + .12 * (1 - k), w, k, z); }
  for (let i = 0; i < n; i++) { const a = i * 3; for (const [q, s] of [[a, a + 1], [a + 1, a + 2]]) id.push(q, s, q + 3, s, s + 3, q + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(id); g.computeVertexNormals(); return g; })();
const grassM = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .75, side: T.DoubleSide });
grassM.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>',
    '#include <begin_vertex>\nvH = position.y;').replace('#include <beginnormal_vertex>',
    'vec3 objectNormal = normalize(vec3(normal.x*.3, 1.2, .5));');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <color_fragment>',
    '#include <color_fragment>\ndiffuseColor.rgb *= mix(vec3(.42,.62,.45), vec3(1.12,1.1,.82), smoothstep(0.,1.,vH));').replace('faceDirection',
    '1.0'); };
const GC = ['#6fcf3f', '#5cc23c', '#86da4a', '#4bb542', '#9be356'].map(c => new T.Color(c));
function grass(par, list) { const m = new T.InstancedMesh(bladeG, grassM, list.length);
  list.forEach((q, i) => { O.position.set(q[0], q[1], q[2]); O.rotation.set(q[5] || 0, q[4], 0, 'YXZ'); O.scale.set(q[3] * .34 * (q[6] || 1), q[3], q[3]);
    O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, GC[Math.floor(rnd() * GC.length)]); });
  m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; par.add(m); return m; }
const tuft = (L, x, y, z, s, n = 9) => {
  for (let i = 0; i < n; i++) { const a = rnd() * PI * 2, d = rnd() * .13 * s;
    L.push([x + C(a) * d, y - .02, z + S(a) * d, s * rr(.7, 1.15), -a + PI / 2, .1 + rnd() * .35, 1.3]); } };
function flower(p, x, y, z, s, c, core = '#ffc531', n = 6) { const g = G(p, x, y, z), h = rr(.3, .5) * s; cap(g, .018 * s, h, M('#4fae3e'), 0, h / 2, 0);
  const f = G(g, 0, h + .02, .02); f.rotation.x = .75; f.rotation.y = rr(-.4, .4);
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2; B(f, .085 * s, M(c, .65), C(a) * .095 * s, 0, S(a) * .095 * s, 1.05, .45, 1.05); }
  B(f, .06 * s, M(core, .6), 0, .03 * s, 0, 1, .7, 1); return g; }
// หินลอยฟ้าเหลี่ยม ๆ ไล่สี
function rock(par, x, y, z, w, h, d, cols = ['#b79a86', '#8d7392', '#5f5488']) { const n = 18, k = 7, P = [], F = [], K0 = rnd() * 40;
  for (let j = 0; j <= k; j++) for (let i = 0; i < n; i++) {
    const t = j / k, a = i / n * PI * 2, q = (1 - t ** 1.5 * .93) * (1 + .2 * N3(C(a) * 2 + K0, t * 5, S(a) * 2)) * (j && j < k ? rr(.9, 1.1) : 1);
    P.push([C(a) * q * w, -t * h * (1 + .12 * S(a * 3 + K0)), S(a) * q * d]); }
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; F.push([a, b, a + n], [b, b + n, a + n]); }
  const g = facet(P, F), pos = g.attributes.position, c = [], A = cols.map(q => new T.Color(q)), t0 = new T.Color();
  for (let i = 0; i < pos.count; i += 3) { const t = Math.min(1, -(pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3 / h), f = rr(.9, 1.1);
    t < .45 ? t0.copy(A[0]).lerp(A[1], t / .45) : t0.copy(A[1]).lerp(A[2], (t - .45) / .55); for (let q = 0; q < 3; q++) c.push(t0.r * f, t0.g * f, t0.b * f); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return put(par, g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 }), x, y, z); }
function island(par, x, y, z, w, d, h, o = {}) { const g = G(par, x, y, z); rock(g, 0, -.12, 0, w * .95, h, d * .95);
  put(g, blob([w * 1.04, .26, d * 1.04], .1, 30), M('#69c545', .8), 0, -.08, 0);
  for (let i = 0; i < w * 9; i++) { const a = i / (w * 9) * PI * 2; if (S(a) < -.4) continue;
    B(g, rr(.13, .22), M(rnd() < .5 ? '#5dbb40' : '#72cd49', .8), C(a) * w * .98, -.2 - rnd() * .1, S(a) * d * .98, 1.1, 1.25, .8); }
  const L = [];
  for (let i = 0; i < w * d * (o.g || 60); i++) { const a = rnd() * PI * 2, q = Math.sqrt(rnd());
    L.push([C(a) * q * w, .1 * (1 - q * q) + .02, S(a) * q * d, rr(.14, .26) * (o.gs || 1), rr(-1, 1), rr(.1, .5), 1.4]); }
  grass(g, L); return g; }
const LEAF = ['#4fb648', '#66c84c', '#3fa653', '#85d957'];
function bush(par, x, y, z, s, cols = LEAF) { const g = G(par, x, y, z);
  for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2;
    put(g, blob([.5, .46, .46], .16, 18), M(cols[i % cols.length], .85), C(a) * .5 * (i ? 1 : 0), .3 + (i ? S(a * 2) * .1 : .32), S(a) * .3); }
  g.scale.setScalar(s); return g; }
function tree(par, x, y, z, s, cols) { const g = G(par, x, y, z); Clay.tube(g, [[0, -.1, 0], [.06, .5, 0], [-.03, 1, 0]], .13, M('#a3714a', .8), .6);
  const b = bush(g, 0, .75, 0, 1.15, cols); bush(g, .12, 1.3, 0, .8, cols); g.scale.setScalar(s); return g; }
function cloud(par, x, y, z, s, n = 9, op) { const g = G(par, x, y, z), m = M('#ffffff', .95, { glow: .22 });
  for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, r = (1 - t * t * .75) * rr(.55, .9);
    B(g, r, m, t * 1.7, r * .45 + rr(-.1, .1), rr(-.3, .3), 1.1, .95, .9); }
  g.traverse(q => { q.castShadow = false; }); g.scale.setScalar(s); return g; }
function gem(par, x, y, z, s, c = '#59d4ff', rz = 0) {
  const g = G(par, x, y, z),
    m = put(g,
      Clay.geo.gm || (
        Clay.geo.gm = (() => { const P = [], F = [], R3 = [[-.75, .12], [-.35, .34], [.35, .28]];
          R3.forEach(([yy, r], q) => { for (let j = 0; j < 6; j++) P.push([C((j + q * .5) / 6 * PI * 2) * r, yy, S((j + q * .5) / 6 * PI * 2) * r]); });
          P.push([0, 1, 0], [0, -1, 0]);
  for (let q = 0; q < 2; q++) for (let j = 0; j < 6; j++) { const a = q * 6 + j, b = q * 6 + (j + 1) % 6; F.push([a, a + 6, b], [b, a + 6, b + 6]); }
  for (let j = 0; j < 6; j++) F.push([12 + j, 18, 12 + (j + 1) % 6], [j, (j + 1) % 6, 19]); return facet(P, F); })()),
    mat(c, { rough: .1, glow: .28 }));
    g.scale.setScalar(s); g.rotation.z = rz; return g; }
const spots = (g, r, R2, y0, ys, list) => list.forEach(([a, b, s]) => { const d = new T.Vector3(S(a) * C(b), S(b), C(a) * C(b));
  const m = B(g, s, M('#fff7ec', .55), d.x * R2, y0 + d.y * R2 * ys, d.z * R2, 1, 1, .3); m.lookAt(m.getWorldPosition(new T.Vector3()).add(d)); });
function shroom(par, x, y, z, s, kind, ry = 0) { const g = G(par, x, y, z); B(g, .4, M('#ffeedd', .7), 0, .42, 0, 1.05, 1.15, 1);
  smile(g, .4, [1.05, 1.15, 1], 0, .33, .005, kind); const cp = new T.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI * .56);
  const m = put(g, cp, M('#ea3a34', .38), 0, .74, 0); m.scale.set(.68, .55, .64); tor(g, .6, .06, M('#ffe3cf', .7), 0, .68, -.02, PI / 2);
  spots(g, 0, .655, .74, .84, [[.1, .75, .13], [-.75, .5, .11], [.8, .42, .12], [0, .25, .075], [1.7, .6, .12], [-1.7, .6, .12], [-.35, 1.25, .1]]);
  g.rotation.y = ry; g.scale.setScalar(s); return g; }
function house(par, x, y, z, s) { const g = G(par, x, y, z);
  const st = put(g, new T.LatheGeometry([[.0, 0], [.62, 0], [.6, .3], [.5, .7], [.46, 1], [0, 1.02]].map(q => new T.Vector2(...q)), 40), M('#ffeed8', .75));
  const m = put(g, new T.SphereGeometry(1, 48, 24, 0, PI * 2, 0, PI * .55), M('#e63b36', .4), 0, .92, 0); m.scale.set(1.15, .85, 1.1);
  tor(g, 1.08, .08, M('#ffd9bd', .7), 0, .8, 0, PI / 2);
  spots(g, 0, 1.12, .92, .75, [[.1, .7, .2], [-.8, .45, .17], [.85, .4, .18], [.1, .15, .1], [-.5, 1.15, .15]]);
  puff(g, [[-.2, 0], [-.2, .36], [0, .52], [.2, .36], [.2, 0]], .04, .03, M('#9b5f34', .7), 0, .06, .6); B(g, .025, M('#ffc531', .3), .11, .27, .68);
  puff(g, [[-.27, -.02], [-.27, .4], [0, .62], [.27, .4], [.27, -.02]], .02, .03, M('#d9a066', .7), 0, .05, .56);
  for (const q of [-1, 1]) { B(g, .12, M('#8fe0ff', .2, { glow: .3 }), q * .4, .66, .37, 1, 1, .4); } cap(g, .1, .3, M('#ffe3cf', .8), .55, 1.75, 0);
  g.scale.setScalar(s); return g; }
function bee(par, x, y, z, s, ry) { const g = G(par, x, y, z), b = G(g);
  const cv = canvas(256, 64, c => { c.fillStyle = '#ffc93c'; c.fillRect(0, 0, 256, 64); }); B(b, .5, M('#ffca3a', .55), 0, 0, 0, .98, .92, 1.12);
  for (const [zz, r] of [[-.12, .497], [-.36, .43]]) { const t = tor(b, r * .93, .062, M('#5b3524', .6), 0, 0, zz); t.scale.set(1, .94, 1.4); }
  B(b, .1, M('#5b3524', .5), 0, 0, -.6, .7, .7, 1.3);
  smile(b, .5, [.98, .92, 1.12], 0, .02, .01, 'joy', '#4a2a1c');
  for (const q of [-1, 1]) { Clay.tube(b, [[q * .14, .4, .22], [q * .2, .58, .3], [q * .26, .7, .34]], .022, M('#5b3524'));
    B(b, .085, M('#ff7fa8', .4), q * .27, .74, .35); const w = B(b, .34, mat('#ffffff', { rough: .2, op: .82, glow: .25 }), q * .38, .5, -.25, .62, 1, .18);
    w.rotation.z = -q * .7; for (const f of [0]) B(b, .06, M('#5b3524'), q * .18, -.46, .1, 1, 1, 1); }
  g.rotation.y = ry; g.scale.setScalar(s); return g; }
function king(par, x, y, z, s, ry) { const g = G(par, x, y, z), R0 = [.5, .46, .44];
  for (const [n, q, w, zz, c] of [[9, .62, .33, -.18, '#ff7fb2'],
    [8, .5, .3, -.02, '#ff9cc4']]) for (let i = 0; i < n; i++) {
      const a = (i + (n === 8 ? .5 : 0)) / n * PI * 2, m = B(g, w, M(c, .6), C(a) * q, S(a) * q * .95, zz, 1.15, .95, .42); m.rotation.z = a; }
  B(g, 1, M('#ffd9c9', .62), 0, 0, .06, ...R0);
  plateX(g, R0, 0, 1.05, [[0, -.42], [.5, -.2], [.9, .1], [.6, .6], [0, .8], [-.6, .6], [-.9, .1], [-.5, -.2]], .07, '#ff86b6');
  smile(g, 1, R0, 0, 0, .06, 'joy');
  const cr = G(g, .05, .52, .1); cr.rotation.z = -.12; tor(cr, .2, .04, M('#ffc21f', .25), 0, .02, 0, PI / 2);
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3;
    const c = put(cr, new T.ConeGeometry(.075, .24, 4), M('#ffc21f', .25), S(a) * .2, .14, C(a) * .2);
    B(cr, .035, M('#ffdf6a', .2), S(a) * .2, .28, C(a) * .2); }
  B(cr, .05, M('#a55cf0', .2), 0, .05, .24);
  for (let i = 0; i < 5; i++) { const a = (i / 4 - .5) * 2.2;
    const l = B(g, .24, M(i % 2 ? '#4fb648' : '#69c94e', .7), S(a) * .34, -.62 - C(a) * .08, .08, .5, 1.25, .3); l.rotation.z = a * .7; }
  for (const q of [-1, 1]) B(g, .1, M('#ffd44a', .5), q * .5, -.38, .3); g.rotation.y = ry; g.scale.setScalar(s); return g; }
const plateX = (p, rad, yaw, pitch, pts, th, col) => put(p, pillow(pts, rad, yaw, pitch, th), M(col, .6), 0, 0, .06);
function seedling(par, x, y, z, s) { const g = G(par, x, y, z);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2;
    B(g, .3, M('#ffffff', .95, { glow: .15 }), C(a) * .42, -.2 + S(a) * .06, S(a) * .3 + .05, 1, .85, .9); }
  B(g, .42, M('#ffe9a3', .65), 0, .12, 0, 1.08, .92, .95); smile(g, .42, [1.08, .92, .95], 0, .12, 0);
  for (const q of [-1, 1]) { const l = B(g, .19, M('#66c84c', .6), q * .17, .68, 0, 1.15, .4, .6); l.rotation.z = q * .45; }
  cap(g, .022, .14, M('#4fae3e'), 0, .56, 0); g.scale.setScalar(s); return g; }
function castle(par, x, y, z, s) {
  const g = G(par, x, y, z), W1 = M('#fbeef8', .7), RF = M('#8b5fe0', .5),
    tw = (a, b, c, r, h) => { put(g, new T.CylinderGeometry(r, r * 1.08, h, 20), W1, a, b + h / 2, c);
      tor(g, r * 1.05, r * .12, M('#e3cdf2', .7), a, b + h, c, PI / 2); put(g, new T.ConeGeometry(r * 1.3, r * 3, 20), RF, a, b + h + r * 1.5, c);
      B(g, r * .18, M('#ffd23f', .3), a, b + h + r * 3.05, c); B(g, r * .3, M('#7aa7ff', .3, { glow: .3 }), a, b + h * .72, c + r * .95, .8, 1.4, .4); };
  put(g, new T.BoxGeometry(2.4, .9, 1), W1, 0, .45, 0); for (let i = 0; i < 7; i++) put(g, new T.BoxGeometry(.2, .18, 1.05), W1, -1.08 + i * .36, .98, 0);
  tw(0, .3, .1, .42, 1.8); tw(-.75, .2, .1, .28, 1.25); tw(.75, .2, .1, .28, 1.35); tw(-1.25, 0, .25, .24, .95); tw(1.25, 0, .25, .24, .95);
  puff(g, [[-.22, 0], [-.22, .38], [0, .56], [.22, .38], [.22, 0]], .03, .02, M('#8a5a3c', .7), 0, 0, .52);
  for (const [a, b, r] of [[-1.7, -.2, .7], [-.9, -.35, .85], [0, -.4, .95], [.9, -.35, .85],
    [1.7, -.2, .7]]) B(g, r, M('#ffffff', .95, { glow: .25 }), a, b, .5, 1.15, .7, .8);
  g.scale.setScalar(s); return g; }
function cake(par, x, y, z, s) { const g = G(par, x, y, z), P2 = ['#ffb3cf', '#fff1f4', '#ff93bd'];
  [[1.1, .55, 0], [.8, .5, .55], [.5, .45, 1.05]].forEach(([r, h, b], i) => {
    const m = put(g, new T.CylinderGeometry(r, r, h, 40), M(P2[i], .7), 0, b + h / 2, 0); tor(g, r * .97, .09, M('#fff8fa', .6), 0, b + h, 0, PI / 2);
    for (let j = 0; j < r * 14; j++) { const a = j / Math.floor(r * 14) * PI * 2;
      B(g, .085, M('#ff5f98', .45), S(a) * r, b + h - .07, C(a) * r, 1, rr(1, 2), .6); } });
  B(g, .16, M('#ec2f4e', .25), 0, 1.66, 0); g.scale.setScalar(s); return g; }
function fall(par, x, y, z, w, h) {
  const t = canvas(64, 256,
    c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#e9fbffee'); g.addColorStop(.6, '#a9e6ffd0'); g.addColorStop(1, '#ffffff00');
      c.fillStyle = g; c.fillRect(0, 0, 64, 256); c.globalCompositeOperation = 'source-atop';
      for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffffa0' : '#6fc9f570'; c.fillRect(rnd() * 64, 0, 1 + rnd() * 3, 256); } });
  const g = new T.CylinderGeometry(w, w * 1.15, h, 20, 1, true, -PI / 2, PI),
    m = put(par, g, new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: T.DoubleSide }), x, y - h / 2, z);
  m.scale.z = .3; m.castShadow = false; return m; }
function rainbow(par, x, y, z, R0, w, op = .75) {
  const m = new T.Mesh(new T.RingGeometry(R0, R0 + w, 96, 1, 0, PI),
    new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { a: { value: R0 }, b: { value: w }, o: { value: op } },
      vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 p; uniform float a,b,o; vec3 q(float t){ vec3 c0=vec3(.62,.45,.98),c1=vec3(.33,.72,1.),c2=vec3(.5,.93,.68),c3=vec3(1.,.93,.45),c4=vec3(1.,.66,.4),c5=vec3(1.,.45,.68); t*=5.; return t<1.?mix(c0,c1,t):t<2.?mix(c1,c2,t-1.):t<3.?mix(c2,c3,t-2.):t<4.?mix(c3,c4,t-3.):mix(c4,c5,t-4.); } void main(){ float t=(length(p)-a)/b; gl_FragColor=vec4(q(t), o*smoothstep(0.,.18,t)*smoothstep(1.,.82,t)*smoothstep(0.,.35,p.y/a)); }` }));
    m.position.set(x, y, z); par.add(m); }
