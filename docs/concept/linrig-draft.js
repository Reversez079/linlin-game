/* ร่าง: ลิ่นลิ่นตามภาพปก ใช้ข้อต่อและท่าทางเดิม */
function pillow(pts, rad, yaw, pitch, th, o = {}) { // แผ่นนูนขอบมนหุ้มตามผิวทรงไข่
  const T = THREE, n = o.n || 8, m = o.m || 44,
    c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), true, 'centripetal').getPoints(m).slice(0, m),
    ar = c.reduce((q, a, i) => { const b = c[(i + 1) % c.length]; return q + a.x * b.y - b.x * a.y; }, 0),
    pos = [], idx = [], e = new T.Euler(-pitch, yaw, 0, 'YXZ'), v = new T.Vector3();
  if (ar < 0) c.reverse();
  const at = (x, y, h) => { const a = Math.hypot(x, y) || 1e-6, s = Math.sin(a) / a; v.set(x * s, y * s, Math.cos(a)).applyEuler(e); const k = 1 + h;
    pos.push(v.x * rad[0] * k, v.y * rad[1] * k, v.z * rad[2] * k); };
  at(0, 0, th);
  for (let i = 1; i <= n; i++) { const r = 1 - (1 - i / n) ** 2, h = i === n ? -.03 : th * Math.pow(1 - r ** 6, .5);
    for (const p of c) at(p.x * r, p.y * r, h); }
  for (let j = 0; j < m; j++) idx.push(0, 1 + j, 1 + (j + 1) % m);
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const a = 1 + i * m + j, b = 1 + i * m + (j + 1) % m; idx.push(a, a + m, b, b, a + m, b + m); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.setIndex(idx); g.computeVertexNormals(); return g; }
function facet(P, F) { const T = THREE, p = []; F.forEach(f => f.forEach(i => p.push(...P[i]))); const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.computeVertexNormals(); return g; }
function makeLinRig2() {
  const { T, G, B, cap, tor, puff, star, face, glow, mat, put } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
  const LIGHT = '#34c0dc', SKY = '#2590e4', ROY = '#1d62c4', DEEP = '#1a4a9c', SKIN = '#ffe3cb', BELLY = '#f8deb2', LINE = '#e2c491', SCARF = '#ff7420',
    GOLD = '#ffc21f', CLAW = '#fff6e2',
    GEM = '#46b4f6', M = (c, r = .5) => mat(c, { rough: r });
  const spikeG = facet([[0, .5, 0], [-.44, .12, 0], [.44, .12, 0], [0, -.62, .05], [0, .1, .2], [0, .05, -.08]],
    [[0, 1, 4], [0, 4, 2], [1, 3, 4], [4, 3, 2], [0, 5, 1], [0, 2, 5], [1, 5, 3], [5, 2, 3]]);
  function spike(par, pos, n, dir, s, col, tilt = .3, sx = 1) { const z = n.clone().normalize(), y = dir.clone().negate();
    y.addScaledVector(z, -y.dot(z)).normalize();
    const m = put(par, spikeG, M(col, .6)); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); m.position.copy(pos);
    m.rotateX(-tilt); m.scale.set(s * sx, s, s * 1.15); return m; }
  const plate = (par, rad, yaw, pitch, pts, th, col, r = .5, o) => put(par, pillow(pts, rad, yaw, pitch, th, o), M(col, r));
  const mx = (a, b, k) => K.mix(a, b, Math.max(0, Math.min(1, k)));
  const root = new T.Group(), spin = G(root), piv = G(spin, 0, .62, 0), lean = G(piv, 0, -.62, 0);
  // ── ลำตัว ──
  const TR = [.4, .43, .37], tb = G(lean, 0, .5, 0); B(tb, 1, M(SKY), 0, 0, 0, ...TR);
  plate(tb, TR, 0, -.1, [[0, 1.15], [.62, .75], [.8, 0], [.66, -.7], [0, -1.1], [-.66, -.7], [-.8, 0], [-.62, .75]], .035, BELLY, .6);
  for (let i = 0; i < 5; i++) { const y = .13 - i * .115, r = Math.sqrt(Math.max(.05, 1 - (y / TR[1]) ** 2)), w = [.62, .74, .78, .74, .6][i], P = [];
    for (let j = -6; j <= 6; j++) { const a = j / 6 * w; P.push([S(a) * r * TR[0] * 1.045, y - .025 * (1 - (j / 6) ** 2), C(a) * r * TR[2] * 1.045]); }
    Clay.tube(tb, P, .0085, M(LINE, .7)); }
  for (let j = 0; j < 4; j++) { const th = .95 + j * .4, n = [3, 4, 3, 4][j];
    for (let i = 0; i < n; i++) { const ph = PI + (i - (n - 1) / 2) * .66, d = V(S(th) * S(ph), C(th), S(th) * C(ph));
    spike(tb, V(d.x * .39, d.y * .42, d.z * .36), d, V(C(th) * S(ph), -S(th), C(th) * C(ph)), .56, mx(ROY, DEEP, j * .25), .24); } }
  // ผ้าพันคอ
  const sr = tor(tb, .285, .085, M(SCARF, .7), 0, .37, .02, PI / 2 + .14); sr.scale.set(1.08, 1, 1.1);
  plate(tb, [.44, .47, .42], 0, .62, [[-.82, .2], [-.4, .34], [0, .38], [.4, .34], [.82, .2], [.5, -.12], [.12, -.42], [-.1, -.44], [-.5, -.12]], .06, SCARF,
    .7);
  star(tb, .135, M(GOLD, .3), .02, .16, .435, -.3, 0, .12); const kn = B(tb, .1, M(SCARF, .7), .2, .36, -.24, 1, .9, 1);
  const sc = [[0, 1], [.4, .8]].map(([d, l]) => { const q = G(lean, .2, .88, -.27);
    puff(q, [[.02, .05], [.25, .14], [.5, .1], [.62, -.1], [.3, -.1], [0, -.07]].map(v => [v[0] * l, v[1]]), .008, .02, M(SCARF, .7), 0, 0, 0, 0, PI / 2, 0);
    return q; });
  // ── ขา แขน ──
  const claw = (p, x, y, z, s, rx = 0) => { const c = B(p, s, M(CLAW, .35), x, y, z, .92, .95, 1.35); c.rotation.x = rx; };
  const leg = s => { const l = G(lean, s * .2, .3, .02); B(l, .185, M(SKY), s * .02, -.03, .02, .95, 1.05, 1); B(l, .165, M(ROY), 0, -.17, .07, 1.02, .8, 1.35);
    tor(l, .125, .03, M(LIGHT), 0, -.1, .03, PI / 2 + .25).scale.set(1.05, 1.15, 1);
    for (const d of [-1, 0, 1]) claw(l, d * .085, -.2, .27 - Math.abs(d) * .03, .05); return l; },
      legL = leg(1), legR = leg(-1);
  const arm = s => { const a = G(lean, s * .37, .74, .08); cap(a, .11, .14, M(SKY), 0, -.09, 0); tor(a, .095, .032, M(LIGHT), 0, -.17, 0, PI / 2);
    B(a, .14, M(ROY), 0, -.27, .01, 1, 1.05, 1);
    for (const d of [-1, 0, 1]) { const c = B(a, .042, M(CLAW, .35), d * .075, -.385 + Math.abs(d) * .018, .045, .95, 1.3, 1); c.rotation.z = -d * .25; }
    return a; },
      armL = arm(1), armR = arm(-1);
  // ── หัว ──
  const head = G(lean, 0, .92, .04), hs = G(head, 0, .37, 0), HR = [.555, .5, .5]; B(hs, 1, M(SKIN, .62), 0, 0, 0, ...HR);
  const ring = (r, n = 16) => Array.from({ length: n }, (_, i) => [S(i / n * PI * 2) * r, C(i / n * PI * 2) * r]), H1 = HR.map(v => v * 1.02),
    H2 = HR.map(v => v * 1.05), H3 = HR.map(v => v * 1.075);
  plate(hs, H1, PI, .28, ring(2.02), .05, SKY, .5, { n: 14, m: 60 });
  for (const s of [-1, 1]) { const f = p => p.map(q => [q[0] * s, q[1]]);
    plate(hs, H1, s * 1.3, -.42, f([[-.34, .1], [-.12, .4], [.3, .42], [.5, 0], [.3, -.42], [-.1, -.4]]), .055, LIGHT);
    plate(hs, H2, s * 1.2, .16, f([[-.42, -.16], [-.3, .28], [.1, .5], [.52, .3], [.5, -.22], [.05, -.42]]), .055, LIGHT);
    plate(hs, H2, s * .72, .72, f([[-.5, -.02], [-.3, .36], [.2, .5], [.6, .1], [.42, -.34], [-.12, -.36]]), .06, LIGHT);
    plate(hs, H3, s * 1.18, .98, f([[-.5, -.1], [-.26, .42], [.3, .46], [.62, 0], [.3, -.42], [-.2, -.4]]), .055, SKY); }
  plate(hs, H3, 0, .98, [[0, -.6], [.24, -.34], [.52, -.14], [.5, .34], [.22, .62], [0, .68], [-.22, .62], [-.5, .34], [-.52, -.14], [-.24, -.34]], .075, SKY,
    .45);
  plate(hs, H3.map(v => v * 1.06), 0, .84, ring(1, 14).map(q => [q[0] * .15, q[1] * .24]), .1, '#f7a90e', .2);
  for (const [th, n, w, s, k] of [[1.42, 8, 2.3, .5, 0], [1.82, 9, 2.45, .58, .35], [2.24, 7, 2.5, .6, .7],
    [2.7, 4, 2.2, .56, 1]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2 * w, d = V(S(th) * S(a), S(th) * C(a), C(th));
    if (C(a) > (th < 1.6 ? .3 : th < 1.9 ? .82 : 2)) continue;
    spike(hs, V(d.x * HR[0] * 1.06, d.y * HR[1] * 1.06, d.z * HR[2] * 1.06), d, V(C(th) * S(a), C(th) * C(a) - .5, -S(th)), s, mx(SKY, DEEP, .35 + k * .65),
      .3, 1.12); }
  B(hs, .032, M('#f58a8a', .4), 0, -.075, .497, 1.25, .85, .7);
  // หน้า: วาดเองทั้งหมด
  const tex = {}, fm = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), sp = 1.95,
    fmesh = put(hs, new T.SphereGeometry(1.008, 34, 28, PI / 2 - sp / 2 + PI, sp, PI / 2 - sp / 2, sp), fm); fmesh.rotation.y = PI; fmesh.scale.set(...HR);
      fmesh.castShadow = fmesh.receiveShadow = false; fmesh.renderOrder = 2;
  const draw = md => Clay.canvas(1024, 1024,
    x => { const el = (a, b, rx, ry, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, 7); x.fill(); };
    const eye = (cx, s) => { const cy = 512; x.save(); x.translate(cx, cy); x.scale(1.32, 1.32);
      const g = x.createLinearGradient(0, -100, 0, 105); g.addColorStop(0, '#1b1040'); g.addColorStop(.5, '#2d1c6b'); g.addColorStop(1, '#8a63d8');
      el(0, 0, 76, 104, '#1a0f38'); el(0, 6, 66, 92, g);
      const g2 = x.createRadialGradient(0, 62, 4, 0, 62, 52); g2.addColorStop(0, '#c9a6ffcc'); g2.addColorStop(1, '#c9a6ff00'); el(0, 58, 50, 34, g2);
      el(0, 10, 34, 48, '#150b30');
      el(24, -42, 27, 33, '#ffffff', .2); el(-28, 34, 12, 14, '#ffffffdd'); x.restore(); },
      arc = (cx, up, w = 62) => { x.strokeStyle = '#2a1a48'; x.lineWidth = 20; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - w, 512 + (up ? 18 : -10));
        x.quadraticCurveTo(cx, 512 + (up ? -56 : 52), cx + w, 512 + (up ? 18 : -10)); x.stroke(); };
    for (const s of [-1, 1]) { const g = x.createRadialGradient(512 + s * 318, 662, 6, 512 + s * 318, 662, 74); g.addColorStop(0, '#ff8f8fd8');
      g.addColorStop(.6, '#ff9c98a0'); g.addColorStop(1, '#ffa8a000'); el(512 + s * 318, 662, 78, 56, g); }
    const L = 512 - 200, Rr = 512 + 200;
    if (md === 'sleep') { arc(L, 0);
      arc(Rr, 0); } else if (md === 'joy') { arc(L, 1);
        arc(Rr, 1); } else if (md === 'hurt') { x.strokeStyle = '#2a1a48'; x.lineWidth = 20; x.lineCap = x.lineJoin = 'round';
      for (const s of [-1, 1]) { const c = 512 + s * 190; x.beginPath(); x.moveTo(c + s * 52, 458); x.lineTo(c - s * 40, 508); x.lineTo(c + s * 52, 556);
        x.stroke(); } }
    else { eye(L);
      if (md === 'wink') { x.strokeStyle = '#2a1a48'; x.lineWidth = 20; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(Rr + 60, 462);
        x.quadraticCurveTo(Rr, 490, Rr - 58, 512); x.quadraticCurveTo(Rr, 528, Rr + 52, 566); x.stroke(); } else eye(Rr); }
    if (md === 'angry') for (const s of [-1, 1]) { x.strokeStyle = '#2a1a48'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath();
      x.moveTo(512 + s * 270, 352); x.lineTo(512 + s * 118, 402); x.stroke(); }
    const open = { happy: 1, wink: 1, joy: 1, wow: .8, angry: .7, hurt: .7 }[md];
    if (open) { x.beginPath(); x.moveTo(424, 652); x.quadraticCurveTo(512, 690, 600, 652); x.quadraticCurveTo(606, 652 + 150 * open, 512, 654 + 150 * open);
      x.quadraticCurveTo(418, 652 + 150 * open, 424, 652); x.closePath();
      x.fillStyle = '#7c1f38'; x.fill(); x.save(); x.clip(); el(512, 660 + 146 * open, 62, 50 * open, '#ff7d8c'); x.restore(); }
    else { x.strokeStyle = '#3a2248'; x.lineWidth = 13; x.lineCap = 'round'; x.beginPath(); x.moveTo(452, 660); x.quadraticCurveTo(484, 700, 512, 668);
      x.quadraticCurveTo(540, 700, 572, 660); x.stroke(); } });
  const fc = { mood(m) { if (this.force) m = this.force; if (this.cur === m) return; this.cur = m; fm.map = tex[m] || (tex[m] = draw(m));
    fm.needsUpdate = true; } },
    moods = {}, setMouth = () => {};
  // ── หาง ──
  const N = 8, seg = .18, tail = []; let par = G(lean, 0, .36, -.22);
  for (let i = 0; i < N; i++) { const b = G(par, 0, 0, i ? -seg : 0), m = G(b);
    for (let h = 0; h < 2; h++) { const kk = (i + h / 2) / N, r = .25 * (1 - kk * .62), z = -h * seg / 2; B(m, r, M(mx(ROY, SKY, kk)), 0, 0, z, 1, 1, 1.05);
      B(m, r * .93, M(BELLY, .6), 0, -r * .16, z, .94, .96, 1.1);
      if ((i || h) && !(i === 7 && h)) { if (h) continue; const n = 3;
        for (let j = 0; j < n; j++) { const a = PI / 2 + (j - (n - 1) / 2) * .95, d = V(C(a), S(a), 0);
          spike(m, d.clone().multiplyScalar(r * .97).add(V(0, 0, z)), d, V(0, 0, -1), .6 * (1 - kk * .45), mx(DEEP, SKY, kk * .9), .14, .95); } } }
    tail.push(b); par = b; }
  const tip = G(par, 0, 0, -seg - .02); tip.rotation.x = -PI / 2;
  const P6 = [], F6 = []; const rr = [[-.3, .12], [.02, .27], [.5, .2]];
  rr.forEach(([y, r], q) => { for (let j = 0; j < 6; j++) P6.push([C((j + q * .5) / 6 * PI * 2) * r, y, S((j + q * .5) / 6 * PI * 2) * r]); });
  P6.push([.03, .98, 0]);
  for (let q = 0; q < 2; q++) for (let j = 0; j < 6; j++) { const a = q * 6 + j, b = q * 6 + (j + 1) % 6, c = a + 6, d = b + 6; F6.push([a, c, b], [b, c, d]); }
  for (let j = 0; j < 6; j++) F6.push([12 + j, 18, 12 + (j + 1) % 6]);
  const crG = facet(P6, F6), cr = put(tip, crG, mat(GEM, { rough: .15, glow: .12 })); cr.scale.setScalar(.62);
  const cm = [cr], gl = glow(tip, .7, '#5fc4ff', 0, .15, 0, .35);
  // ── ปีก และร่างลูกบอล ──
  const wings = [-1, 1].map(s => { const w = G(lean, s * .3, .76, -.16), m = G(w);
    for (let i = 0; i < 4; i++) { const q = G(m, 0, -i * .05, 0); q.rotation.set(.35, s * -.25, s * (1.95 - i * .42));
      const e = put(q, spikeG, M(mx(LIGHT, ROY, i * .3), .4), 0, -.5 + i * .03, 0); e.scale.set(.95 - i * .06, 1.2 - i * .13, .7); }
    return w; });
  const ball = G(piv, 0, -.06, 0), bi = G(ball); bi.rotation.z = PI / 2; B(bi, .48, M(ROY), 0, 0, 0);
  [[.35, 5], [.8, 9], [1.25, 12], [1.7, 12], [2.15, 10], [2.6, 6]].forEach(([th, n], j) => {
    for (let i = 0; i < n; i++) { const ph = (i + (j % 2) * .5) / n * PI * 2, d = V(S(th) * S(ph), C(th), S(th) * C(ph));
    spike(bi, d.clone().multiplyScalar(.49), d, V(C(th) * S(ph), -S(th), C(th) * C(ph)), .37, mx(SKY, DEEP, j / 5), .22, 1.1); } });
      tor(bi, .5, .06, M(SCARF, .7), 0, 0, 0, .5);

  { const keep = tb.position.clone(); [tb, legL, legR, armL, armR, hs, bi].forEach(Clay.bakeVC); tail.forEach(b => Clay.bakeVC(b.children[0]));
    wings.forEach(w => Clay.bakeVC(w.children[0])); }
  const L = (o, k, v, q) => o[k] += (v - o[k]) * q, ease = k => 1 - Math.pow(1 - Math.min(1, k), 3);
  let wg = 0, sw = 0;
  function pose(t, st, k = 0, q = 1, dt = .016) {
    let ln = 0, y = 0, aL = [-.2, 0, .4], aR = [-.2, 0, -.4], lL = 0, lR = 0, hx = 0, hz = S(t * 1.7) * .03, md = (t % 3.8) < .13 ? 'sleep' : 'cute',
      wing = 0, fx = 0, fy = 0, sq = 1 + S(t * 2.6) * .015, scf = .15, ph = 2.2, sway = .13, curl = [-.18, -.02, .08, .22, .34, .38, .32, .22], side = 0,
      roll = st === 'dodge';
    if (st === 'idle' || st === 'win') side = 1;
    if (st === 'run') { const s = t * 14; ln = .24; y = Math.abs(S(s)) * .08; lL = S(s) * 1.1; lR = -lL; aL = [S(s) * -1 - .2, 0, .35];
      aR = [S(s) - .2, 0, -.35]; hx = -.18; md = 'happy'; sway = .1; ph = 13; curl = [.05, .08, .1, .14, .16, .16, .14, .1]; scf = 1.1; }
    if (st === 'jump') { ln = .08; lL = -.7; lR = .3; aL = [-2.5, 0, .5]; aR = [-2.2, 0, -.5]; hx = -.22; md = 'happy';
      curl = [-.5, -.25, -.15, -.05, .05, .1, .1, .1]; sq = 1.08; scf = -.3; }
    if (st === 'fall') { aL = [-1.4, 0, 1.3]; aR = [-1.4, 0, -1.3]; lL = -.3; lR = .25; md = 'wow'; curl = [.45, .3, .25, .2, .12, .1, .05, 0]; scf = 1.4; }
    if (st === 'glide') { ln = .5; aL = [-.6, 0, 1.9]; aR = [-.6, 0, -1.9]; lL = .6; lR = .85; hx = -.45; md = 'happy'; wing = 1 + S(t * 9) * .07;
      y = S(t * 4) * .05; curl = [.1, .05, .05, .08, .08, .08, .08, .05]; sway = .16; ph = 4; scf = 1.3; }
    if (st === 'hit1') { const e = ease(k * 1.35); fy = -e * PI * 2; curl = curl.map(() => -.02); aL = [-1.2, 0, 1]; aR = [-1.2, 0, -1]; lL = -.3; lR = .3;
      md = 'angry'; sway = 0; ln = .1; }
    if (st === 'hit2') { const e = ease(k * 1.25); fx = -e * PI * 2; y = S(Math.min(1, k * 1.25) * PI) * .55; curl = curl.map((_, i) => .1 - i * .02);
      aL = [-2, 0, .7]; aR = [-2, 0, -.7]; lL = -.8; lR = -.6; md = 'angry'; sway = 0; }
    if (st === 'hit3') { const a = Math.min(1, k / .5), e = a * a * (3 - 2 * a); fx = e * PI * 2; y = S(a * PI) * 1.0;
      curl = k < .5 ? curl.map(() => .14) : curl.map(() => -.03); aL = [-2.4, 0, .6]; aR = [-2.4, 0, -.6]; lL = -.7; lR = -.7;
      if (k >= .5) { sq = 1 - .22 * Math.max(0, 1 - (k - .5) * 5); lL = -.3; lR = .3; } md = 'angry'; sway = 0; }
    if (st === 'charge') { ln = .18; y = -.03; aL = [-1.1, 0, .9]; aR = [-1.1, 0, -.9]; lL = -.35; lR = .35; hx = -.1; md = 'angry';
      curl = [.25, .3, .36, .4, .4, .34, .26, .18]; sway = .02; ph = 60; sq = .94 + S(t * 50) * .012; scf = .7; }
    if (st === 'shoot') { const e = ease(k * 1.6); ln = -.2 + e * .55; curl = curl.map(() => .42 - e * .1); aL = [-1.7, 0, .4]; aR = [-1.7, 0, -.4]; lL = -.5;
      lR = .5; md = 'angry'; sway = 0; }
    if (st === 'hurt') { ln = -.45; aL = [-1.8, 0, 1]; aR = [-1.8, 0, -1]; lL = -.9; lR = -.4; md = 'hurt'; curl = curl.map(() => -.1); }
    if (st === 'win') { y = Math.abs(S(t * 6)) * .25; aL = [-2.8, 0, .4]; aR = [-2.8, 0, -.4]; md = 'happy'; ph = 9; sway = .28; hz = S(t * 6) * .12; }
    const snap = st[0] === 'h' && st !== 'hurt';
    L(lean.rotation, 'x', ln, q); piv.rotation.x = fx; piv.rotation.y = fy; if (snap) piv.position.y = .62 + y; else L(piv.position, 'y', .62 + y, q);
    lean.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
    [[armL, aL], [armR, aR]].forEach(([a, r]) => ['x', 'y', 'z'].forEach((n, i) => L(a.rotation, n, r[i], q))); L(legL.rotation, 'x', lL, q);
    L(legR.rotation, 'x', lR, q); L(head.rotation, 'x', hx, q); head.rotation.z = hz;
    head.rotation.y = -(Math.abs(spin.rotation.y) + (root.userData.show ? root.rotation.y : 0)) * (snap ? 0 : .4);
    sw += dt * ph;
    tail.forEach((b, i) => { L(b.rotation, 'x', curl[i], Math.min(1, q * 1.3));
      L(b.rotation, 'y', S(sw - i * .55) * sway * (.4 + i * .14) + side * [.42, .32, .2, .06, 0, 0, 0, 0][i], Math.min(1, q * 1.3)); });
    sc.forEach((s, i) => { L(s.rotation, 'x', scf - .5 + S(t * (st === 'run' ? 16 : 4) + i) * .13 + i * .25, q); s.rotation.y = i * .3 - .1; }); fc.mood(md);
    setMouth(moods[md]);
    wg += (wing - wg) * Math.min(1, q * .8); wings.forEach(w => { w.visible = wg > .05; w.scale.setScalar(Math.max(.01, wg)); });
    wings[0].rotation.z = S(t * 9) * .12; wings[1].rotation.z = -S(t * 9) * .12;
    lean.visible = !roll; ball.visible = roll; if (roll) { ball.rotation.x = t * 24; } const ch = st === 'charge' ? 1 : 0;
    gl.scale.setScalar(.8 + ch * (.9 + S(t * 30) * .2)); cm[0].rotation.y = .3; tip.scale.setScalar(1 + ch * .25);
  }
  pose(0, 'idle'); return { root, spin, pose, tip, fc };
}
