/* ลิ่นลิ่น: โมเดลจริงในเกม ขยับได้ทุกข้อ. จุดอ้างอิงกลางเท้า หันหน้า +z */
function makeLinRig() {
  const { T, G, B, cap, tor, lathe, puff, star, crystal, face, glow, mat, put, bakeVC } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI,
    V = (x, y, z) => new T.Vector3(x, y, z);
  const A = '#14bcd2', Bc = '#2a58e8', SKIN = '#ffe9c8', LIMB = '#1299c4', SCARF = '#ff7a2e', GEM = '#7feaff', GOLD = '#ffc42e', INK = '#3f2b55',
    mix = k => K.mix(A, Bc, Math.max(0, Math.min(1, k)));
  const shield = [[0, -.62], [-.3, -.36], [-.42, .02], [-.36, .36], [0, .46], [.36, .36], [.42, .02], [.3, -.36]];
  const sGeo = Clay.geo.linScale || (
    Clay.geo.linScale = (() => {
      const c = new T.CatmullRomCurve3(shield.map(q => V(q[0], q[1], 0)), true).getPoints(16).map(q => new T.Vector2(q.x, q.y)),
        e = new T.ExtrudeGeometry(new T.Shape(c), { depth: .05, bevelEnabled: true, bevelSize: .09, bevelThickness: .09, bevelSegments: 2, curveSegments: 4 });
      e.translate(0, 0, -.025); return e; })());
  function scale(par, pos, n, dir, s, col, tilt = .16) { const z = n.clone().normalize(), y = dir.clone().negate();
    y.addScaledVector(z, -y.dot(z)).normalize(); const m = put(par, sGeo, mat(col, { rough: .28 }));
    m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); m.position.copy(pos); m.rotateX(tilt);
    m.scale.set(s, s, s * .8); }
  function coat(par, r, rows, skip, col) {
    rows.forEach(([th, n, s], j) => {
      for (let i = 0; i < n; i++) { const ph = (i + (j % 2) * .5) / n * PI * 2; if (skip(ph, th)) continue; const d = V(S(th) * S(ph), C(th), S(th) * C(ph));
        scale(par, d.clone().multiply(r), d.clone().divide(r), V(C(th) * S(ph), -S(th), C(th) * C(ph)), s, col(j / rows.length)); } }); }
  const root = new T.Group(), spin = G(root), piv = G(spin, 0, .62, 0), lean = G(piv, 0, -.62, 0);
  // ลำตัว
  const tor0 = G(lean); B(tor0, .4, SKIN, 0, .5, 0, 1.04, 1.06, .98);
  coat(G(tor0, 0, .5, -.01), V(.44, .45, .41), [[.5, 9, .25], [.85, 13, .27], [1.2, 16, .28], [1.55, 17, .28], [1.9, 16, .27]], ph => C(ph) > .12,
    k => mix(.12 + k * .35));
  for (let i = 0; i < 3; i++) { const y = .62 - i * .13, w = [.2, .23, .2][i];
    Clay.tube(tor0, [-1, -.5, 0, .5, 1].map(q => [q * w, y - .02 * (1 - q * q), .4 * Math.sqrt(1 - (q * w / .42) ** 2 - ((y - .5) / .43) ** 2) + .003]), .009,
      '#eec795'); }
  tor(tor0, .27, .095, SCARF, 0, .9, .03, PI / 2 + .1); B(tor0, .11, SCARF, .16, .88, -.25, 1, .9, 1); star(tor0, .11, GOLD, 0, .835, .36, -.2); bakeVC(tor0);
  const sc = [[0, 1], [.4, .8]].map(([d, l]) => { const q = G(lean, .16, .88, -.3);
    puff(q, [[.02, .05], [.25, .12], [.52, .06], [.6, -.12], [.3, -.08], [0, -.06]].map(v => [v[0] * l, v[1]]), .02, .03, SCARF, 0, 0, 0, 0, PI / 2, 0);
    return q; });
  // ขา แขน
  const leg = s => { const l = G(lean, s * .21, .29, .02); cap(l, .12, .06, LIMB, 0, -.08, 0); B(l, .15, LIMB, 0, -.18, .06, 1, .72, 1.3);
    for (const d of [-1, 0, 1]) B(l, .042, '#fff8e6', d * .075, -.215, .24 - Math.abs(d) * .02, 1, .9, 1.35); return bakeVC(l); },
    legL = leg(1), legR = leg(-1);
  const arm = s => { const a = G(lean, s * .4, .72, .13); cap(a, .1, .16, LIMB, 0, -.11, 0); B(a, .135, LIMB, 0, -.27, .01);
    for (const d of [-1, 0, 1]) B(a, .038, '#fff8e6', d * .066, -.36, .06, 1, 1.3, 1);
    scale(a, V(s * .06, -.03, 0), V(s, .3, .15), V(0, -1, 0), .3, mix(.2), .12); return bakeVC(a); },
    armL = arm(1), armR = arm(-1);
  // หัว
  const head = G(lean, 0, .92, .06), hs = G(head, 0, .34, 0); B(hs, .47, SKIN, 0, 0, 0, 1.08, .94, 1);
  lathe(hs, [[0, 0], [.185, .02], [.155, .12], [.115, .21], [.085, .265], [0, .285]], SKIN, 0, -.075, .4, PI / 2 - .1);
  B(hs, .07, INK, 0, -.038, .68, 1.2, .9, .8); B(hs, .02, '#ffffff', -.024, -.008, .728);
  const cg = G(hs, 0, .015, -.02);
  coat(cg, V(.525, .48, .5), [[.22, 5, .27], [.52, 10, .28], [.84, 14, .285], [1.16, 17, .29], [1.48, 18, .29], [1.8, 17, .28], [2.12, 14, .26]],
    (ph, th) => C(ph) > (th < .9 ? 2 : th < 1.3 ? .5 : th < 1.6 ? .3 : .2), k => mix(k * .25));
  B(cg, .485, mix(.05), 0, .035, -.06, 1.04, .97, .98);
  for (const [x, y, z, s] of [[-.2, .37, .345, .27], [.2, .37, .345, .27],
    [0, .385, .375, .34]]) scale(cg, V(x, y, z), V(x * 1.2, .72, .7), V(x * .3, -.7, .72), s, x ? mix(.06) : GOLD, .06);
  for (const s of [-1, 1]) { B(hs, .13, mix(.1), s * .53, .1, .1, .7, 1, .8); B(hs, .08, '#ffb48a', s * .56, .1, .155, .7, 1, .7); } bakeVC(hs);
  const mt = {}, mouthM = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }),
    mouth = put(hs, new T.PlaneGeometry(.33, .22), mouthM, 0, -.29, .425, .45);
  mouth.castShadow = mouth.receiveShadow = false;
  const setMouth = k => {
    if (!mt[k]) mt[k] = Clay.canvas(260, 170,
      x => { K.use(x);
        if (k === 'open') { K.fill('M60,34 Q130,56 200,34 Q190,136 130,136 Q70,136 60,34Z', '#8a2c50');
          K.fill(K.E([130, 116, 38, 22]), '#ff8fa6'); } else if (k === 'grr') { K.fill('M62,46 Q130,62 198,40 Q184,110 130,108 Q76,108 62,46Z', '#8a2c50');
            K.fill('M150,54 L178,50 L166,80Z', '#fff'); } else K.line('M62,50 Q130,118 198,50', '#4a2c5e', 15); });
    if (mouthM.map !== mt[k]) { mouthM.map = mt[k]; mouthM.needsUpdate = true; } };
  setMouth('smile');
  const fc = face(hs, .47, 0, 0, 0, 1.08, .94, 1, { s: 37, iris: '#e06a10', gap: 2.1, dy: -6, mouth: 0, span: 1.95 });
  const moods = { cute: 'smile', sleep: 'smile', happy: 'open', wow: 'open', angry: 'grr', hurt: 'grr' };
  // หาง 8 ข้อ
  const N = 8, seg = .185, tail = []; let par = G(lean, 0, .4, -.24);
  for (let i = 0; i < N; i++) { const b = G(par, 0, 0, i ? -seg : 0), k = i / N, m = G(b);
    for (let h = 0; h < 2; h++) { const kk = (i + h / 2) / N, r = .26 * (1 - kk * .68), z = -h * seg / 2; B(m, r, mix(.35 + kk * .6), 0, 0, z, 1, 1, .9);
      const n = i > 5 ? 5 : 7;
      if (i ||
        h) for (let j = 0; j < n; j++) { const a = (j + ((i * 2 + h) % 2) * .5) / n * PI * 2, d = V(C(a), S(a), 0);
          scale(m, d.clone().multiplyScalar(r * 1.02).add(V(0, 0, z)), d, V(0, 0, -1), .31 * (1 - kk * .52), mix(.35 + kk * .6), .22); } }
    bakeVC(m); tail.push(b); par = b; }
  const tip = G(par, 0, 0, -seg - .06); tip.rotation.x = -PI / 2;
  const cm = [crystal(tip, .34, GEM, 0, .12, 0), crystal(tip, .2, GEM, .12, .02, .04, 0, 0, -.6), crystal(tip, .2, GEM, -.12, .02, -.04, 0, 0, .6)],
    gl = glow(tip, .8, '#5fe4ff', 0, .12, 0, .5);
  // เกล็ดปีก + ร่างลูกบอล
  const wings = [-1, 1].map(s => { const w = G(lean, s * .3, .76, -.16), m = G(w);
    for (let i = 0; i < 4; i++) { const q = G(m, 0, -i * .05, 0); q.rotation.set(.35, s * -.25, s * (1.95 - i * .42));
      const e = put(q, sGeo, mat(mix(.1 + i * .22), { rough: .28 }), 0, -.5 + i * .03, 0); e.scale.set(.66 - i * .05, 1.12 - i * .13, .7); }
    bakeVC(m); return w; });
  const ball = G(piv, 0, -.06, 0), bi = G(ball); bi.rotation.z = PI / 2; B(bi, .5, mix(.4), 0, 0, 0);
  coat(bi, V(.52, .52, .52), [[.3, 5, .34], [.72, 9, .36], [1.15, 12, .37], [1.6, 13, .38], [2.05, 12, .37], [2.5, 8, .36]], () => false, k => mix(k));
  tor(bi, .5, .07, SCARF, 0, 0, 0, .5); bakeVC(bi); crystal(ball, .3, GEM, 0, .5, .32, .6);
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
    gl.scale.setScalar(.8 + ch * (.9 + S(t * 30) * .2)); cm[0].rotation.y = t * 2; tip.scale.setScalar(1 + ch * .25);
  }
  pose(0, 'idle'); return { root, spin, pose, tip };
}
