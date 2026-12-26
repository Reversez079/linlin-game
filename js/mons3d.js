/* มอนสเตอร์ 11 + บอส 5 แบบ 3 มิติ. แต่ละตัวคืน {faces, tick(t,st), fly, bad:[ของที่หายไปเมื่อหายคำสาป]} */
const Cast = (() => {
  const { T, G, B, cap, tor, lathe, puff, tube, star, starPts, rrect, crystal, canvas, face, glow, mat, put } = Clay, S = Math.sin, C = Math.cos, PI = Math.PI;
  const GOLD = '#ffc02e', CREAM = '#fff1d8', INK = '#4a2c5e';
  const heart = [[0, -.5], [-.42, -.1], [-.46, .25], [-.2, .42], [0, .22], [.2, .42], [.46, .25], [.42, -.1]];
  const leafP = [[0, 0], [-.17, .3], [-.12, .65], [0, .95], [.12, .65], [.17, .3]];
  const leaf = (p, s, x, y, z, rx, ry, rz, col = '#52c75a') => { const l = puff(p, leafP, .02, .05, col, x, y, z, rx, ry, rz); l.scale.setScalar(s);
    return l; };
  const env = (p, s, x, y, z) => { const g = G(p, x, y, z); g.scale.setScalar(s); puff(g, rrect(.9, .6, .08), .06, .05, '#fff6e6', 0, 0, 0, 0, 0, 0, false);
    puff(g, [[-.43, .29], [.43, .29], [0, -.06]], .02, .025, '#ffd2b0', 0, 0, .1, 0, 0, 0, false); B(g, .11, '#ff4f7c', 0, -.03, .15, 1, 1, .5); return g; };
  const crown = (p, s, x, y, z) => { const g = G(p, x, y, z); g.scale.setScalar(s); const m = mat(GOLD, { rough: .25, metal: .25 });
    tor(g, .5, .09, m, 0, 0, 0, PI / 2);
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2 + PI / 2, q = G(g, C(a) * .5, 0, S(a) * .5); q.rotation.y = -a + PI / 2;
      const h = i === 0 ? .62 : .46; lathe(q, [[.19, 0], [.17, .1], [.06, h * .75], [0, h]], m, 0, 0, 0, .16); B(q, .075, '#fff2c0', 0, h, .07);
      B(q, .075, ['#ff4f7c', '#4fc8ff'][i % 2], 0, .03, .08); }
    return g; };
  const wingBat = d => [[0, .1], [.3, .55], [.95, .62], [.82, .3], [.9, -.02], [.62, .1], [.5, -.18], [.3, .02], [.08, -.2]].map(q => [q[0] * d, q[1]]);
  const belly = (p, r, col, sx, sy, sz, a) => put(p, Clay.geo('by' + a, () => new T.SphereGeometry(1.007, 44, 20, 0, PI * 2, a, PI - a)), col, 0, 0,
    0).scale.set(r * sx,
    r * sy, r * sz);
  const horn = (p, s, col, x, y, z, rx, ry, rz) => { const g = G(p, x, y, z); g.rotation.set(rx || 0, ry || 0, rz || 0); g.scale.setScalar(s);
    lathe(g, [[0, 0], [.1, .02], [.13, .25], [.24, .5], [.44, .68], [.47, .72], [.4, .7], [.2, .5], [0, .35]], mat(col, { two: 1 })); return g; };
  const feet = (p, col, g = .22, s = .17) => { const f = [-1, 1].map(d => B(p, s, col, d * g, s * .55, .1, 1, .62, 1.25));
    return t => f.forEach((m, i) => m.position.y = s * .55 + Math.max(0, S(t * 8 + i * PI)) * .08); };
  const plane = (p, s, x, y, z) => { const g = G(p, x, y, z); g.scale.setScalar(s);
    for (const d of [-1,
      1]) puff(g, [[0, 0], [.5, -.42], [0, -.3]].map(q => [q[0] * d, q[1]]), .01, .012, '#ffffff', 0, 0, 0, -PI / 2 + .1, 0, 0, false).position.z = -.5;
    const k = puff(g, [[0, 0], [-.7, 0], [-.7, -.18]], .01, .012, '#ffc6db', 0, 0, .5, 0, -PI / 2, 0, false); k.position.z = .4; return g; };
  const swirl = () => canvas(512, 256,
    c => { c.fillStyle = '#ff86b6'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#fff';
      for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.bezierCurveTo(i * 64 + 40, 90, i * 64 - 20, 170, i * 64 + 40, 256);
        c.lineTo(i * 64 + 72, 256); c.bezierCurveTo(i * 64 + 12, 170, i * 64 + 72, 90, i * 64 + 32, 0); c.fill(); } });
  const defs = {
    mushroom: [1, 'เห็ดโทรโข่ง', 0,
      p => { const f = feet(p, '#e8a070'); B(p, .42, CREAM, 0, .48, 0, 1, .98, 1);
        const fc = face(p, .42, 0, .48, 0, 1, .98, 1, { s: 38, iris: '#d9407c', gap: 1.45, dy: 6 }); const cp = G(p, 0, .72, 0);
        lathe(cp, [[.3, -.04], [.62, -.06], [.74, .05], [.66, .34], [.38, .6], [0, .68]], '#ff5a72');
        lathe(cp, [[0, .02], [.4, 0], [.66, -.03]], mat('#ffd9c0', { two: 1 }));
      [[0, .95, .3], [.9, .55, .2], [-.95, .6, .22], [.45, .12, .13], [-.42, .1, .14], [2, .5, .2], [3.3, .6, .24], [4.3, .45, .18]].forEach(([a, h, r]) => {
        const y = h * .6, R = .71 * Math.sqrt(Math.max(.05, 1 - (y / .69) ** 2)) + .015, q = G(cp, S(a) * R, y + .03, C(a) * R);
        q.lookAt(new T.Vector3(S(a) * R * 3, y * 3.6, C(a) * R * 3)); q.rotation.set(-Math.asin(Math.min(.98, y / .75)), a, 0, 'YXZ');
        B(q, r * .72, '#fff6e2', 0, 0, -.02, 1, 1, .3); });
      leaf(cp, .42, 0, .64, 0, .3, .4, -.7, '#7fdc6a'); leaf(cp, .3, 0, .64, 0, .1, 0, .7, '#7fdc6a');
      const h = horn(p, .62, GOLD, .16, .32, .36, PI / 2, 0, .0); B(h, .3, '#ff8a4c', 0, .5, 0, 1, .4, 1);
      const rg = [0, 1, 2].map(i => {
        const m = tor(p, .3, .035, new T.MeshBasicMaterial({ color: ['#ffd23f', '#ff7fb0', '#5fc8ff'][i], transparent: true, depthWrite: false }), .16, .32, 1);
        m.castShadow = false; return m; });
      return { faces: [fc], bad: [h, ...rg],
        tick(t, st) { f(t); cp.rotation.z = S(t * 3) * .04; h.scale.setScalar(st === 'attack' ? .78 + S(t * 25) * .04 : .62);
          rg.forEach((m, i) => { const q = (t * 1.6 + i / 3) % 1; m.visible = st === 'attack'; m.position.z = .9 + q * 1.4; m.scale.setScalar(.6 + q * 1.5);
            m.material.opacity = 1 - q; }); } }; }],
    // ตัวใหญ่ หมวกม่วง มีโล่ทองด้านหน้า
    chief: [1, 'เห็ดหัวหน้า', 0,
      p => { const q = G(p); q.scale.setScalar(1.5); const m = defs.mushroom[3](q), red = mat('#ff5a72'), pur = mat('#7d4fe0');
        q.traverse(o => { if (o.material === red) o.material = pur; }); const sh = G(p, -.12, .74, 1.0);
        lathe(sh, [[0, -.1], [.6, -.08], [.68, 0], [.6, .09], [0, .16]], mat(GOLD, { rough: .3, metal: .2 }), 0, 0, 0, PI / 2);
        lathe(sh, [[0, .1], [.44, .12], [.46, .16], [0, .2]], '#ff6f91', 0, 0, 0, PI / 2); star(sh, .26, '#fff6d8', 0, 0, .24);
      return { faces: m.faces, bad: [m.bad[0], sh],
        tick(t, st) { m.tick(t, st === 'attack' ? 'idle' : st);
          sh.position.set(st === 'attack' ? 0 : -.12, .74 + S(t * 3) * .03, st === 'attack' ? 1.25 : st === 'hurt' ? .7 : 1.0);
          sh.rotation.x = st === 'hurt' ? .9 : 0; if (st === 'hurt') sh.position.y = .3; } }; }],
    bee: [1, 'ผึ้งซุบซิบ', .75,
      p => { const g = G(p, 0, .5, 0); B(g, .5, '#ffc928', 0, 0, 0, 1, .95, 1.12);
        for (const [a, l] of [[1.45, .3], [2.05, .32]]) {
          const m = put(g, Clay.geo('bd' + a, () => new T.SphereGeometry(1.012, 36, 8, 0, PI * 2, a, l)), '#6d4470', 0, 0, 0, PI / 2);
          m.scale.set(.5, .56, .475); }
        lathe(g, [[.12, 0], [.08, .12], [0, .3]], '#6d4470', 0, 0, -.53, -PI / 2);
        const fc = face(g, .5, 0, 0, 0, 1, .95, 1.12, { s: 36, iris: '#e0801c', gap: 1.5 });
      for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; B(g, .1, '#fff3cf', C(a) * .47, S(a) * .45, .1); }
      const w = [-1, 1].map(d => { const q = G(g, d * .16, .4, -.12);
        puff(q, [[0, 0], [.12, .4], [.42, .62], [.62, .4], [.4, .08]].map(v => [v[0] * d, v[1]]), .01, .025, mat('#d2f5ff', { op: .82, two: 1, rough: .2 }));
        return q; });
      for (const d of [-1, 1]) { tube(g, [[d * .12, .44, .15], [d * .17, .64, .2], [d * .26, .74, .28]], .024, '#6d4470');
        B(g, .075, '#ff7fae', d * .26, .75, .28); }
      const b = G(g, .72, .42, .35); B(b, .2, '#ffffff', 0, 0, 0, 1.35, 1, .55); B(b, .12, '#ffffff', -.2, .06, 0, 1, 1, .6);
      B(b, .12, '#ffffff', .2, .05, 0, 1, 1, .6); B(b, .06, '#ffffff', -.24, -.2, 0); for (let i = -1; i < 2; i++) B(b, .035, '#b45ad0', i * .11, .02, .12);
      for (const d of [-1, 1]) B(g, .11, '#fff3cf', d * .3, -.25, .42);
      return { faces: [fc], bad: [b],
        tick(t, st) { w[0].rotation.y = -.3 + S(t * 40) * .5; w[1].rotation.y = .3 - S(t * 40) * .5;
          b.scale.setScalar(st === 'attack' ? 1.4 : 1 + S(t * 4) * .06); g.rotation.x = st === 'attack' ? .35 : 0; } }; }],
    jelly: [2, 'เยลลี่หน้ากาก', 0,
      p => { const g = G(p); lathe(g, [[0, .02], [.5, .02], [.6, .12], [.52, .42], [.42, .78], [.26, .94], [0, .98]], mat('#ff7dbd', { op: .9, rough: .12 }));
        B(g, .2, '#ffc2e2', .15, .45, -.1); const cr = lathe(g, [[.47, .7], [.5, .74], [.44, .88], [.28, 1.02], [0, 1.06]], CREAM);
        for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; B(g, .12, CREAM, C(a) * .4, .72 - (i % 3) * .05, S(a) * .4, 1, 1.15, .8); }
        B(g, .14, '#ff3f64', 0, 1.15, 0); tube(g, [[0, 1.26, 0], [.04, 1.38, 0], [.14, 1.44, 0]], .02, '#5aa34a');
      const fc = face(g, .6, 0, .46, .02, .98, .95, 1.0, { s: 29, iris: '#a03ad0', gap: 1.5, dy: 0, span: 1.5 }); const m = G(p, .55, .5, .45);
      cap(m, .025, .5, '#d9954f', 0, -.35, 0); puff(m, [[-.26, .16], [0, .26], [.26, .16], [.27, -.06], [0, -.28], [-.27, -.06]], .03, .05, '#fffdf6');
      const mt = canvas(256, 256, c => { K.use(c); K.face(128, 110, 34, 'happy', { gap: 1.6 }); });
      put(m, new T.PlaneGeometry(.58, .58), new T.MeshBasicMaterial({ map: mt, transparent: true }), 0, 0, .075).castShadow = false;
      star(m, .08, GOLD, .22, .2, .05);
      return { faces: [fc], bad: [m],
        tick(t, st) { const j = S(t * 7) * .05; g.scale.set(1 + j, 1 - j, 1 + j); m.position.set(st === 'idle' ? .42 : .75, .55 + S(t * 3) * .03, .55);
          m.rotation.z = st === 'idle' ? 0 : -.5; } }; }],
    candy: [2, 'ลูกอมล่อใจ', .7,
      p => { const g = G(p, 0, .45, 0), r = G(g); const ball = B(r, .46, new T.MeshStandardMaterial({ map: swirl(), roughness: .18 }), 0, 0, 0);
        ball.rotation.set(PI / 2, 0, 0);
        for (const d of [-1, 1]) { const w = G(r, d * .42, 0, 0);
          for (let i = 0; i < 7; i++) puff(w, [[0, -.05], [.44, -.13], [.52, 0], [.44, .13], [0, .05]].map(q => [q[0] * d, q[1]]), .01, .025,
            mat('#7fd8ff', { rough: .2 }), 0, 0, 0, i / 7 * PI * 2, 0, 0).rotation.z = 0;
          for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; w.children[i].rotation.set(0, 0, 0); w.children[i].rotation.set(a, 0, 0);
            w.children[i].position.set(0, C(a) * .1, S(a) * .1); }
          tor(w, .1, .05, '#fff3d6', d * .04, 0, 0, 0, PI / 2); }
      const fc = face(g, .47, 0, 0, 0, 1, 1, 1, { s: 38, iris: '#f0357a', gap: 1.45 }); const h = G(p, .1, 1.05, .1);
      tube(h, [[-.1, -.12, 0], [-.05, .18, 0], [.25, .25, 0], [.42, .02, 0]], .018, '#ffffff'); const ht = puff(h, heart, .06, .09, '#ff3f6e', .42, -.14, 0);
      ht.scale.setScalar(.34);
      return { faces: [fc], bad: [h], tick(t, st) { r.rotation.z = st === 'attack' ? t * 12 : S(t * 2.4) * .15; ht.rotation.y = S(t * 3) * .5; } }; }],
    // สายไหมตัวกลมซ่อนหลังหน้ากากยิ้ม; ตอนจะโฉบหน้ากากเลื่อนขึ้นเผยหน้าจริง
    mask: [2, 'หน้ากากจอมหลอก', .75,
      p => { const g = G(p, 0, .5, 0), A = '#8fd3ff', Bp = '#c3b2ff'; B(g, .44, A, 0, 0, 0);
        for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; B(g, .21 + i % 2 * .04, i % 2 ? A : Bp, C(a) * .36, S(a) * .36, -.1); }
        B(g, .3, Bp, 0, .05, -.34); B(g, .2, A, 0, -.02, -.62);
        const cone = lathe(g, [[0, 0], [.09, .12], [.13, .34], [0, .36]], '#fff3d6', 0, -.82, -.02),
          fc = face(g, .47, 0, 0, .02, 1, 1, 1, { s: 38, iris: '#7a4fe0', gap: 1.45 });
      const m = G(g, 0, 0, .56); puff(m, [[0, -.44], [-.4, -.14], [-.47, .2], [-.22, .38], [0, .33], [.22, .38], [.47, .2], [.4, -.14]], .05, .05, '#fff8fb');
      const mt = canvas(256, 256, c => { K.use(c); K.face(128, 118, 36, 'happy', { gap: 1.6 }); });
      put(m, new T.PlaneGeometry(.84, .84), new T.MeshBasicMaterial({ map: mt, transparent: true }), 0, .02, .1).castShadow = false;
      star(m, .09, GOLD, .34, .3, .07);
      const rb = [-1, 1].map(d => { const q = G(m, d * .44, .08, 0);
        puff(q, [[0, .05], [.32, .1], [.5, -.12], [.34, -.06], [0, -.05]].map(v => [v[0] * d, v[1]]), .01, .025, '#ff5f9f'); return q; });
      return { faces: [fc], bad: [m],
        tick(t, st) { const up = st === 'warn' || st === 'attack' || st === 'hurt'; m.position.y += ((up ? .5 : 0) - m.position.y) * .25;
          m.rotation.x += ((up ? -.7 : 0) - m.rotation.x) * .25; m.rotation.z = S(t * 2.4) * .08; rb.forEach((q, i) => q.rotation.z = S(t * 7 + i * 2) * .3);
          g.rotation.z = st === 'attack' ? S(t * 16) * .15 : S(t * 1.8) * .06; cone.rotation.z = S(t * 3) * .06; } }; }],
    angler: [3, 'ปลาคันเบ็ด', .6,
      p => { const g = G(p, 0, .5, 0); B(g, .52, '#2fbdb8', 0, 0, 0, .92, .95, 1.1); belly(g, .52, '#e2fff0', .92, .95, 1.1, 1.8); const O = '#ff9d3c';
        const tail = G(g, 0, 0, -.52); puff(tail, [[0, 0], [-.34, .36], [-.44, .3], [-.32, 0], [-.44, -.3], [-.34, -.36]], .03, .05, O, 0, 0, 0, 0, -PI / 2);
        puff(g, [[-.22, 0], [-.18, .24], [.02, .36], [.22, .06]], .03, .05, O, 0, .44, -.08, 0, -PI / 2);
        const fin = [-1, 1].map(d => { const q = G(g, d * .45, -.1, 0);
          puff(q, [[0, .08], [.3, .06], [.36, -.14], [.05, -.1]].map(v => [v[0] * d, v[1]]), .02, .04, O); return q; });
      const fc = face(g, .53, 0, 0, 0, .92, .95, 1.1, { s: 34, iris: '#ff7a2c', gap: 1.6, dy: -18, mouth: 0, teeth: 1, span: 1.8 });
      tube(g, [[0, .48, .1], [0, .85, .25], [0, .98, .6], [0, .8, .82]], .03, '#b87a3c');
      const l = G(g, 0, .6, .84), e = env(l, .42, 0, 0, 0), gl = glow(l, 1, '#ffe066', 0, 0, -.05, .7), st2 = star(l, .16, GOLD, 0, 0, 0);
      return { faces: [fc], bad: [e, gl], good: [st2], lure: l,
        tick(t, st) { tail.rotation.y = S(t * 8) * .4; fin.forEach((f, i) => f.rotation.z = S(t * 9) * .4 * (i ? 1 : -1)); l.position.y = .6 + S(t * 3) * .05;
          g.scale.setScalar(st === 'attack' ? 1.08 + S(t * 24) * .06 : 1); } }; }],
    crab: [3, 'ปูซองจดหมาย', 0,
      p => { const R = '#ff6a4d', b = G(p, 0, .5, 0); puff(b, rrect(1, .62, .14), .34, .1, '#fff3dd', 0, 0, 0, 0, 0, 0, false);
        const flap = G(b, 0, .31, .29);
        puff(flap, [[-.48, 0], [.48, 0], [.06, -.37], [-.06, -.37]], .03, .04, '#ffc9a3', 0, 0, 0, 0, 0, 0, false); // ฝาซอง เปิดตอนมึน
        const seal = B(flap, .13, '#ff3f6e', 0, -.36, .08, 1, 1, .45), sg = B(flap, .13, '#4fcf86', 0, -.36, .085, 1, 1, .45);
        star(flap, .07, '#ffffff', 0, -.36, .14);
      const legs = [];
      for (const d of [-1,
        1]) for (let i = 0; i < 3; i++) { const l = G(p, d * .5, .4, -.2 + i * .2); cap(l, .06, .16, R, d * .1, .02, 0, 0, 0, d * -1.1);
          cap(l, .05, .2, R, d * .24, -.17, 0, 0, 0, d * .25); legs.push(l); }
      const claw = [-1, 1].map(d => { const q = G(p, d * .62, .55, .2); cap(q, .07, .2, R, d * .08, .1, 0, 0, 0, d * -.6); const c = G(q, d * .2, .32, 0);
        puff(c, [[-.1, -.12], [-.24, .1], [-.14, .36], [-.05, .12], [.05, .1], [.12, .36], [.24, .1], [.1, -.12]], .1, .06, R); return q; });
      const br = [],
        ey = [-1, 1].map(d => { cap(b, .05, .16, R, d * .17, .42, .1); const q = G(b, d * .17, .62, .1); B(q, .15, '#ffffff', 0, 0, 0);
          B(q, .085, '#3a2048', 0, 0, .115, .85, 1.1, .6); B(q, .028, '#ffffff', -.025, .04, .165);
          br.push(cap(q, .025, .16, INK, 0, .15, .1, 0, 0, PI / 2 + d * .4)); return q; });
      return { faces: [], bad: [seal, ...br], good: [sg],
        tick(t, st) { legs.forEach((l, i) => l.rotation.z = S(t * 12 + i * 2) * .14);
          claw.forEach((c, i) => { const d = i ? 1 : -1; c.rotation.z = (st === 'attack' ? -.5 + S(t * 20) * .3 : st === 'warn' ? .25 : S(t * 3) * .08) * d;
            c.position.y = st === 'warn' ? .75 : .55; });
          b.position.y = .5 + Math.abs(S(t * 6)) * .03; flap.rotation.x += ((st === 'hurt' ? -2.5 : 0) - flap.rotation.x) * .25; } }; }],
    /* กล่องรางวัลปลอม: เหมือนกล่องของขวัญจริง (giftBox) แต่มีเบ็ดกับสายโผล่จากฝา เข้าใกล้แล้วฝาเปิดงับ; shy = ไม่มีออร่าตอนแอบอยู่ */
    gift: [3, 'กล่องรางวัลปลอม', 0,
      p => { const g = G(p), au = mat(GOLD, { rough: .2, metal: .3 }), top = giftBox(g, '#ff8fbd', 1), jaw = G(g, 0, 1.02, -.55);
        top.position.set(0, 0, .55); jaw.add(top);
        const fc = face(g, .62, 0, .52, .12, 1, .8, .86, { s: 40, iris: '#e8337a', gap: 1.5, dy: -14 }), teeth = G(g, 0, 1.0, .52), up = G(jaw, 0, .02, 1.12);
        for (let i = 0; i < 5; i++) { lathe(teeth, [[.11, 0], [.08, .1], [0, .24]], '#ffffff', -.48 + i * .24, 0, 0);
          lathe(up, [[.11, 0], [.08, -.1], [0, -.24]], '#ffffff', -.48 + i * .24, 0, 0); }
        const hk = G(g, .62, 1.2, .3); tube(hk, [[-.3, -.1, 0], [-.05, .16, 0], [.16, .1, 0], [.2, -.16, 0], [.08, -.34, 0], [-.08, -.24, 0]], .045, au);
        lathe(hk, [[0, 0], [.09, .02], [0, .18]], au, -.09, -.25, 0);
        const ln = cap(g, .012, 1.5, '#ffffff', .32, 1.9, .3, 0, 0, .04);
        return { faces: [fc], bad: [hk, ln], good: [star(g, .2, GOLD, 0, 1.95, 0)], shy: 1,
          tick(t, st) { const op = st === 'attack' ? 1 : st === 'warn' ? .35 : st === 'hurt' ? .5 : st === 'pure' ? .25 : 0;
            jaw.rotation.x += (-op - jaw.rotation.x) * .35; teeth.visible = up.visible = !['idle', 'pure'].includes(st);
            fc.visible = st !== 'idle'; hk.rotation.z = S(t * 3) * .12; g.scale.setScalar(st === 'attack' ? 1.12 : 1);
            g.rotation.z = st === 'warn' ? S(t * 46) * .06 : 0; } }; }],
    mole: [4, 'ตุ่นก๊อปปี้', 0,
      p => { const V = '#8d6be8', f = feet(p, '#ff9c8c', .26, .2); lathe(p, [[0, .06], [.46, .08], [.58, .3], [.52, .66], [.3, .96], [0, 1.02]], V);
        B(p, .33, '#eddcff', 0, .36, .33, 1, .95, .9);
        const fc = face(p, .56, 0, .56, 0, .98, .95, 1, { s: 27, iris: '#5a30c0', gap: 1.7, my: 2, dy: 4, span: 1.6 });
        B(p, .13, '#ff6f92', 0, .54, .58, 1.15, .9, .9); B(p, .035, '#ffffff', -.04, .59, .69);
      const gg = G(p, 0, .88, .28); gg.rotation.x = -.35;
      for (const d of [-1, 1]) { tor(gg, .16, .05, mat(GOLD, { rough: .25 }), d * .18, 0, .12);
        B(gg, .15, mat('#7fe0ff', { rough: .08, glow: .15 }), d * .18, 0, .11, 1, 1, .4); }
      tor(p, .45, .05, '#7a4a30', 0, .82, 0, PI / 2 + .1);
      const a = G(p, .5, .5, .15); cap(a, .09, .2, V, .06, 0, .12, 1.2); const s = G(a, .1, 0, .34); s.rotation.x = .2;
      cap(s, .07, .16, '#ff5a50', 0, .14, 0); B(s, .1, '#ff5a50', 0, .3, 0);
      puff(s, rrect(.36, .3, .06), .08, .03, '#ff5a50', 0, -.03, 0, PI / 2, 0, 0, false);
      puff(s, rrect(.34, .28, .05), .03, .02, '#6a2a9a', 0, -.12, 0, PI / 2, 0, 0, false); const b = G(p, -.52, .5, .1); cap(b, .09, .2, V, -.04, 0, .1, 1.2);
      const pp = G(b, -.08, .1, .32);
      for (let i = 0; i < 3; i++) {
        const q = puff(pp, rrect(.4, .5, .04), .012, .012, i ? '#fff8ea' : '#ffffff', i * -.05, i * .03, i * -.05, 0, 0, i * .12, false);
        if (!i) for (let j = 0; j < 3; j++) cap(q, .014, .2, '#c08ad8', 0, .12 - j * .11, .025, 0, 0, PI / 2); }
      return { faces: [fc], bad: [s, pp],
        tick(t, st) { f(t); a.rotation.x = st === 'warn' ? -1.5 : st === 'attack' ? .3 + S(t * 14) * .4 : S(t * 3) * .1;
          pp.rotation.z = S(t * 2.5) * .1; } }; }],
    bat: [4, 'ค้างคาวกุญแจ', .85,
      p => { const V = '#7a5cf0', g = G(p, 0, .5, 0); B(g, .44, V, 0, 0, 0);
        const fc = face(g, .44, 0, 0, 0, 1, 1, 1, { s: 38, iris: '#ff9d1c', gap: 1.45, dy: -14 });
        for (const d of [-1, 1]) { lathe(g, [[0, 0], [.16, .03], [.14, .22], [0, .46]], V, d * .24, .3, 0, 0, 0, d * -.35);
          lathe(g, [[0, 0], [.09, .03], [.08, .16], [0, .32]], '#ff9fd0', d * .25, .34, .085, .06, 0, d * -.35); }
        const w = [-1, 1].map(d => { const q = G(g, d * .36, 0, -.05); puff(q, wingBat(d), .02, .04, '#5f45d0'); return q; });
      const l = G(g, 0, -.28, .4), au = mat(GOLD, { rough: .22, metal: .3 }); puff(l, rrect(.26, .24, .05), .06, .04, au, 0, 0, 0, 0, 0, 0, false);
      tor(l, .08, .028, au, 0, .15, 0, 0, 0, 0, PI); B(l, .035, INK, 0, .02, .07); cap(l, .014, .05, INK, 0, -.03, .075); const k = G(g, 0, -.42, -.05);
      tor(k, .09, .035, au, 0, -.1, 0); cap(k, .035, .34, au, 0, -.36, 0); cap(k, .03, .08, au, .08, -.42, 0, 0, 0, PI / 2);
      cap(k, .03, .08, au, .08, -.52, 0, 0, 0, PI / 2);
      return { faces: [fc], bad: [],
        tick(t, st) { const f = S(t * (st === 'attack' ? 22 : 12)) * .55; w[0].rotation.y = f; w[1].rotation.y = -f;
          k.rotation.x = st === 'attack' ? -1.4 : S(t * 4) * .2; } }; }],
    spider: [4, 'แมงมุมดักสาย', 0,
      p => { const V = '#a06be8', g = G(p, 0, .62, 0); B(g, .46, V, 0, 0, 0); B(g, .4, '#7f4fd0', 0, .14, -.42, 1.05, 1, 1.05);
        for (const [x, y] of [[-.16, .42], [.16, .42], [0, .56]]) B(g, .08, '#ffc2e6', x, y, -.36, 1, .6, 1);
        const fc = face(g, .46, 0, 0, 0, 1, 1, 1, { s: 36, iris: '#ff8a3c', gap: 1.45, dy: -12 }),
          line = cap(p, .018, 9, '#ffffff', 0, 5.6, -.2); line.castShadow = false;
        const legs = [-1, 1].flatMap(d => [0, 1, 2].map(i => { const q = G(g, d * .34, -.04 - i * .07, .16 - i * .2);
          tube(q, [[0, 0, 0], [d * .3, .2, 0], [d * .5, .04, 0], [d * .56, -.36, 0]], .06, '#7f4fd0', .4); B(q, .085, '#ffb3d9', d * .56, -.4, 0);
          return [q, d, i]; }));
        const w = G(g, 0, -.5, .3); tor(w, .2, .02, '#ffffff', 0, 0, 0); tor(w, .11, .02, '#ffffff', 0, 0, 0);
        for (let i = 0; i < 3; i++) cap(w, .012, .4, '#ffffff', 0, 0, 0, 0, 0, i * PI / 3);
        return { faces: [fc], bad: [w], good: [star(g, .18, GOLD, 0, .62, .1)],
          tick(t, st) { line.visible = !['pure', 'hurt'].includes(st); w.rotation.z = S(t * 2) * .2;
            legs.forEach(([q, d, i]) => { q.rotation.z = d * (S(t * (st === 'warn' ? 26 : 5) + i * 1.3) * .12 + (st === 'attack' ? .5 : 0)); }); } }; }],
    cloud: [5, 'เมฆส่งต่อ', .65,
      p => { const g = G(p, 0, .5, 0), m = mat('#c4b8f5', { rough: .8 }).clone(); m.onBeforeCompile = mat('#fff').onBeforeCompile;
        [[0, 0, 0, .44], [-.42, -.08, -.02, .3], [.42, -.07, -.02, .29], [-.2, .28, -.05, .32], [.2, .33, -.08, .34], [0, -.05, -.3, .36],
          [.3, -.16, .16, .22], [-.3, -.17, .16, .22]].forEach(q => B(g, q[3], m, q[0], q[1], q[2]));
        const fc = face(g, .45, 0, 0, 0, 1, 1, 1, { s: 38, iris: '#2f78e0', gap: 1.5 });
        const dr = [-1, 0, 1].map(i => lathe(g, [[0, -.09], [.07, -.03], [.05, .05], [0, .13]], mat('#6fc4ff', { rough: .1 }), i * .22, -.55, .05));
      const a = [plane(p, .72, .75, .62, .3), plane(p, .62, -.72, .8, .1), plane(p, .6, .5, 1.15, 0)];
      return { faces: [fc], bad: a,
        tick(t, st) { m.color.set(st === 'pure' ? '#ffffff' : st === 'idle' ? '#c4b8f5' : '#a896ec');
          dr.forEach((d, i) => d.position.y = -.55 + S(t * 4 + i) * .04);
          a.forEach((q, i) => {
            if (st === 'attack') { const k = (t * 1.3 + i / 3) % 1; q.position.set((i - 1) * .35, .5 + k * .2, .4 + k * 2.4);
              q.rotation.set(0, 0, 0); } else { const n = t * 1.2 + i * 2.1; q.position.set(C(n) * .85, .65 + S(n * 2) * .15, S(n) * .7);
              q.rotation.set(.75, -n, .3, 'XYZ'); } }); } }; }],
    owl: [5, 'นกฮูกหลับตา', 0,
      p => { const N = '#c98450', f = feet(p, '#ffa62e', .2, .14);
        lathe(p, [[0, .05], [.42, .08], [.54, .34], [.5, .72], [.42, 1.0], [.2, 1.12], [0, 1.14]], N); B(p, .31, '#fff0d2', 0, .36, .31, 1, 1, .9);
        for (const d of [-1, 1]) { lathe(p, [[0, 0], [.13, .03], [.09, .16], [0, .3]], N, d * .3, .98, .02, 0, 0, d * -.45);
          B(p, .23, '#fff6e4', d * .19, .78, .32, 1, 1, .62); }
        const fc = face(p, .5, 0, .76, .04, 1.02, 1, 1, { s: 34, iris: '#e07a1c', gap: 1.72, mouth: 0, blush: 0, span: 1.7, dy: 4 });
        lathe(p, [[0, -.12], [.05, -.04], [.08, .04], [0, .08]], '#ff9d1c', 0, .7, .54, .35);
      const w = [-1, 1].map(d => { const q = G(p, d * .47, .72, 0);
        puff(q, [[-.1, .06], [.12, .0], [.16, -.3], [.02, -.55], [-.14, -.3]].map(v => [v[0] * d, v[1]]), .08, .06, '#a8693c', 0, 0, 0, 0, d * .9, 0);
        return q; });
      const h = G(p, 0, 1.0, 0); h.rotation.z = -.12; lathe(h, [[.44, -.02], [.45, .06], [.34, .26], [.16, .42], [.0, .46]], '#4f78f0');
      tor(h, .43, .075, '#fff3d6', 0, 0, 0, PI / 2); tube(h, [[0, .4, 0], [.2, .52, .02], [.42, .42, .06], [.52, .18, .1]], .13, '#4f78f0', .45);
      B(h, .11, '#fff3d6', .53, .1, .1); star(h, .08, '#ffe07a', .06, .2, .37, -.6); star(h, .07, '#ffe07a', -.2, .16, .33, -.5, -.5);
      const e = env(p, .42, 0, .3, .62);
      return { faces: [fc], bad: [e], sleepy: 1,
        tick(t, st) { f(t); const k = st === 'attack' ? S(t * 18) * .6 + .6 : .06 + S(t * 2) * .05; w[0].rotation.z = -k; w[1].rotation.z = k;
          h.rotation.x = S(t * 2) * .04; } }; }],
    // ───── บอส ─────
    flower: [1, 'ราชาดอกลำโพง', 0,
      p => { const GR = '#4fbf57'; lathe(p, [[0, .05], [.95, .08], [1.15, .5], [.95, 1.15], [.55, 1.6], [0, 1.7]], '#66cc5c');
        for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, l = G(p, 0, .15, 0); l.rotation.y = a;
          leaf(l, 1.15, 0, 0, .85, 1.0, 0, 0, i % 2 ? '#3fae50' : GR); }
        for (let i = 0; i < 9; i++) { const a = -.9 + i * .225; B(p, .1, mat(GOLD, { rough: .25 }), S(a) * 1.0, 1.12 - C(a * 1.6) * .16, C(a) * 1.02); }
      const arms = [-1, 1].map(d => { const a = G(p, d * .75, 1.1, .1);
        tube(a, [[0, 0, 0], [d * .55, -.25, .1], [d * .95, .1, .15], [d * 1.05, .7, .15]], .14, GR, .75); leaf(a, .5, d * .6, -.2, .1, 0, 0, d * -1.1);
        horn(a, 1.0, d > 0 ? '#ff9a3c' : '#c77dff', d * 1.05, .65, .15, .5, 0, d * -.25); return a; });
      const h = G(p, 0, 2.45, .1);
      for (let k = 0; k < 2; k++) for (let i = 0; i < 11; i++) { const a = (i + k * .5) / 11 * PI * 2;
        puff(h, [[0, .2], [-.34, .75], [-.3, 1.22], [0, 1.4], [.3, 1.22], [.34, .75]], .05, .07, k ? '#ff9ecb' : '#ff5f9f', 0, 0, k ? .06 : -.12, .12, 0,
          a).scale.setScalar(k ?
          .82 : .95); }
      B(h, .85, '#ffd08a', 0, 0, .1, 1, .96, .55); const fc = face(h, .85, 0, 0, .1, 1, .96, .55, { s: 34, iris: '#e02f62', gap: 1.6, span: 2.1 });
      crown(h, .95, 0, 1.18, .05).rotation.x = .12;
      return { faces: [fc], bad: [],
        tick(t, st) { h.rotation.z = S(t * 1.5) * .05; h.rotation.x = st === 'attack' ? .18 : 0;
          arms.forEach((a, i) => { a.rotation.z = (st === 'warn' || st === 'attack' ? .35 : 0) * (i ? 1 : -1) + S(t * 2 + i * 2) * .08; }); } }; }],
    custard: [2, 'มาดามคัสตาร์ดพันหน้า', 0,
      p => { const CA = '#b85a28', Y = '#ffd766';
        lathe(p, [[0, .03], [1.15, .03], [1.25, .15], [1.05, .7], [.75, 1.45], [.45, 1.75], [0, 1.8]], mat(Y, { rough: .25 }));
        lathe(p, [[1.16, .02], [1.27, .08], [1.28, .22], [1.18, .36]], '#fff3d0');
        for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; B(p, .2, '#fff3d0', C(a) * 1.13, .36, S(a) * 1.13);
          if (i % 2) star(p, .13, '#ff7fae', S(a) * 1.03, .72, C(a) * 1.03, -.3, a); }
        lathe(p, [[.8, 1.38], [.82, 1.46], [.55, 1.78], [0, 1.86]], mat(CA, { rough: .12 }));
        for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2, l = [.3, .55, .2, .42][i % 4];
          cap(p, .12, l, mat(CA, { rough: .12 }), S(a) * (.8 + l * .16), 1.36 - l / 2, C(a) * (.8 + l * .16), -.3 * C(a), 0, .3 * S(a)); }
      const h = G(p, 0, 2.4, .05); B(h, .68, '#ffe6c8', 0, 0, 0, 1.02, .95, 1);
      const fc = face(h, .68, 0, 0, 0, 1.02, .95, 1, { s: 35, iris: '#a03a86', gap: 1.5, dy: 10 }), H = mat(CA, { rough: .2 });
      B(h, .74, H, 0, .12, -.17, 1.04, 1, .95);
      for (const [x, y, z, r] of [[-.42, .42, .36, .28], [.02, .54, .42, .32], [.44, .42, .35, .28], [-.72, -.02, .05, .27], [.72, -.02, .05, .27],
        [-.7, -.35, 0, .2], [.7, -.35, 0, .2]]) B(h, r, H, x, y, z);
      lathe(h, [[0, .6], [.42, .66], [.44, .8], [.28, .98], [.1, 1.14], [0, 1.18]], '#fff8e8'); B(h, .2, mat('#ff2f58', { rough: .12 }), 0, 1.3, 0);
      tube(h, [[0, 1.45, 0], [.05, 1.64, 0], [.22, 1.72, 0]], .028, '#5aa34a');
      const A = [-1, 1].map(d => { const a = G(p, d * .62, 1.62, .15); tube(a, [[0, 0, 0], [d * .42, -.12, .2], [d * .62, .3, .35]], .11, '#ffe6c8');
        B(a, .14, '#ffe6c8', d * .63, .36, .36); return a; });
      const fan = G(A[1], .63, .42, .42);
      for (let i = 0; i < 6; i++) puff(fan, leafP, .02, .035, i % 2 ? '#ffc2dc' : '#ff6fa8', 0, 0, i * .01, 0, 0, 1 - i * .4).scale.setScalar(.85);
      const mk = [0, 1, 2].map(i => { const m = G(p);
        puff(m, [[-.32, .2], [0, .32], [.32, .2], [.33, -.08], [0, -.36], [-.33, -.08]], .04, .06, ['#fffaf2', '#cdeeff', '#ffd9ea'][i]);
        const mt = canvas(256, 256, c => { K.use(c); K.face(128, 110, 34, ['happy', 'cute', 'angry'][i], { gap: 1.55 }); });
        put(m, new T.PlaneGeometry(.72, .72), new T.MeshBasicMaterial({ map: mt, transparent: true }), 0, 0, .1).castShadow = false; return m; });
      return { faces: [fc], bad: mk,
        tick(t, st) { h.rotation.z = S(t * 1.6) * .05; fan.rotation.z = S(t * 5) * .25; A[1].rotation.z = st === 'attack' ? .5 : 0;
          mk.forEach((m, i) => { const a = t * (st === 'attack' ? 3 : .6) + i * 2.09;
            m.position.set(S(a) * 1.75, 2.3 + S(t * 2 + i) * .15 + i * .15, C(a) * 1.0); m.rotation.y = S(a) * .3; }); } }; }],
    whale: [3, 'วาฬเบ็ดทอง', .15,
      p => { const g = G(p, 0, 1.25, 0), Bl = '#4a9dff'; B(g, 1.3, Bl, 0, 0, 0, 1, .92, 1.2); belly(g, 1.3, '#f2fbff', 1, .92, 1.2, 1.86);
        const fc = face(g, 1.31, 0, 0, 0, 1, .92, 1.2, { s: 27, iris: '#0f7ad0', gap: 1.9, dy: -18, my: 1.5, span: 1.5 }); const tl = G(g, 0, .1, -1.35);
        tube(tl, [[0, 0, .3], [0, .2, -.2], [0, .6, -.5]], .38, Bl, .45);
        puff(tl, [[0, 0], [-.35, .15], [-.8, .5], [-.55, .62], [0, .34], [.55, .62], [.8, .5], [.35, .15]], .08, .1, Bl, 0, .55, -.5, -.6);
      const fin = [-1, 1].map(d => { const q = G(g, d * 1.15, -.35, .35);
        puff(q, [[0, .2], [.5, 0], [.75, -.42], [.3, -.38], [0, -.15]].map(v => [v[0] * d, v[1]]), .08, .08, '#3b86e8', 0, 0, 0, 0, d * -.5); return q; });
      const c = G(g, 0, 1.1, .25); c.rotation.x = .15; lathe(c, [[.52, 0], [.62, .3], [.5, .46], [0, .52]], '#ffffff');
      tor(c, .53, .1, '#2f4fc0', 0, .04, 0, PI / 2); puff(c, [[-.5, 0], [-.35, .32], [.35, .32], [.5, 0]], .03, .05, '#24399a', 0, 0, .42, PI / 2 + .2);
      star(c, .17, GOLD, 0, .26, .58, -.1);
      const au = mat(GOLD, { rough: .2, metal: .3 }), rd = G(g, .5, 1.0, .2);
      tube(rd, [[0, 0, 0], [.35, .8, .3], [.75, 1.05, .8], [1.0, .8, 1.2]], .06, au, .5); const ln = G(rd, 1.0, .8, 1.2);
      cap(ln, .012, .9, '#ffffff', 0, -.45, 0); tube(ln, [[0, -.9, 0], [0, -1.35, 0], [-.12, -1.58, 0], [-.34, -1.5, 0], [-.38, -1.3, 0]], .065, au);
      lathe(ln, [[0, 0], [.1, .02], [0, .2]], au, -.38, -1.33, 0); glow(ln, 1.3, '#ffe066', -.15, -1.3, -.1, .5);
      const bb = Array.from({ length: 6 }, () => B(g, .12, mat('#d6f4ff', { op: .55, rough: .05 }), 0, 0, 0));
      return { faces: [fc], bad: [],
        tick(t, st) { tl.rotation.x = S(t * 2.5) * .2; fin.forEach((f, i) => f.rotation.z = S(t * 3) * .25 * (i ? 1 : -1)); ln.rotation.z = S(t * 2) * .2;
          rd.rotation.x = st === 'attack' ? .5 : st === 'warn' ? -.3 : 0;
          bb.forEach((b, i) => { const q = (t * .45 + i / 6) % 1; b.position.set(S(i * 2 + t) * .35, 1.7 + q * 1.2, 0);
            b.scale.setScalar(.06 + q * .1); }); } }; }],
    dragon: [4, 'มังกรผลึกปลอม', 0,
      p => { const D = '#3fc9a4', Pk = '#ff93bd', b = G(p); lathe(b, [[0, .1], [.72, .12], [.98, .55], [.85, 1.15], [.52, 1.7], [0, 1.85]], D);
        B(b, .66, '#fff0cc', 0, .8, .5, .95, 1.12, .85);
        for (let i = 0; i < 4; i++) tube(b,
          [-.36, -.18, 0, .18, .36].map(x => { const y = .38 + i * .28, k = Math.sqrt(Math.max(.02, 1 - (x / .63) ** 2 - ((y - .8) / .74) ** 2));
            return [x, y, .505 + .561 * k]; }),
          .022, '#f0c98a');
        for (const d of [-1, 1]) { B(b, .4, D, d * .58, .22, .3, 1, .62, 1.3); for (let i = -1; i < 2; i++) B(b, .09, '#fff6e0', d * .58 + i * .18, .14, .8); }
        const tail = G(b, 0, .45, -.75); tube(tail, [[0, 0, 0], [-.5, -.18, -.5], [-1.1, -.1, -.5], [-1.45, .4, -.25]], .38, D, .25);
        crystal(tail, .42, '#ff7fbf', -1.47, .62, -.23, 0, 0, .3);
      const w = [-1, 1].map(d => { const q = G(b, d * .45, 1.4, -.5); puff(q, wingBat(d), .03, .06, Pk).scale.setScalar(1.5); return q; }),
        ar = [-1, 1].map(d => { const a = G(b, d * .72, 1.25, .2); cap(a, .15, .32, D, d * .06, -.18, .16, -.8); B(a, .17, D, d * .05, -.3, .42); return a; });
      const h = G(b, 0, 2.3, .12); B(h, .86, D, 0, 0, 0, 1.05, .9, .95); B(h, .5, '#b8f5dc', 0, -.27, .5, 1.15, .68, .9);
      for (const d of [-1, 1]) { B(h, .045, '#1f7a66', d * .13, -.12, .93, 1, .7, .5);
        puff(h, [[0, .14], [.5, .34], [.62, .1], [.4, -.06], [0, -.14]].map(v => [v[0] * d, v[1]]), .04, .06, Pk, d * .82, .05, -.05, 0, d * -.3); }
      const fc = face(h, .87, 0, 0, 0, 1.05, .9, .95, { s: 30, iris: '#f0701c', gap: 2.0, mouth: 0, dy: -22, span: 1.9 });
      const mo = put(h, new T.PlaneGeometry(.5, .25),
        new T.MeshBasicMaterial({ map: canvas(200, 100,
          c => { K.use(c); K.line('M50,30 Q100,85 150,30', INK, 11); K.fill('M118,58 L140,42 L138,74Z', '#fff'); }),
          transparent: true, depthWrite: false }),
        0, -.36, .965, .25);
      mo.castShadow = false;
      const cr = [[-.48, .72, .05, .42, '#6fa8ff', .5], [-.12, .88, .0, .62, '#ff6fb5', .1], [.28, .82, .02, .5, '#ffc933', -.28],
        [.6, .58, -.02, .36, '#a981ff', -.65]].map(q => crystal(h, q[3], q[4], q[0], q[1], q[2], 0, 0, q[5]));
      for (const [x, y, r] of [[-.33, .58, .3], [.3, .6, -.35]]) puff(h, rrect(.36, .13, .02), .01, .015, '#fff3b8', x, y, .62, -.75, 0, r, false);
      const sg = G(b, .42, .78, 1.02); puff(sg, rrect(.62, .4, .05), .03, .03, '#fffaf0', 0, 0, 0, 0, .2, -.1, false);
      const mt = canvas(256, 160, c => { c.font = '500 58px Mitr'; c.textAlign = 'center'; c.fillStyle = '#e0356a'; c.fillText('ของแท้?', 128, 98); });
      const sp = put(sg, new T.PlaneGeometry(.6, .38), new T.MeshBasicMaterial({ map: mt, transparent: true }), .01, 0, .055, 0, .2, -.1);
      sp.castShadow = false;
      return { faces: [fc], bad: [sg], gems: cr,
        tick(t, st) { const f = S(t * 3) * .25; w[0].rotation.y = .3 + f; w[1].rotation.y = -.3 - f; h.rotation.z = S(t * 1.6) * .05;
          h.rotation.x = st === 'attack' ? .2 : st === 'warn' ? -.2 : 0; tail.rotation.y = S(t * 2) * .15;
          ar.forEach(a => a.rotation.x = st === 'idle' || st === 'pure' ? S(t * 3) * .06 : -1.1);
          cr.forEach((c, i) => c.rotation.x = S(t * 5 + i) * .05); } }; }],
    storm: [5, 'ราชาเมฆดำ', .35,
      p => { const g = G(p, 0, 1.5, 0), m = mat('#7360dc', { rough: .75 }).clone(); m.onBeforeCompile = mat('#fff').onBeforeCompile;
        [[0, 0, 0, 1.0], [-.95, -.1, -.1, .68], [.95, -.1, -.1, .68], [-.55, .68, -.15, .72], [.55, .72, -.15, .74], [0, .95, -.2, .72], [0, -.1, -.7, .85],
          [-.7, -.4, .2, .5], [.7, -.4, .2, .5]].forEach(q => B(g, q[3], m, q[0], q[1], q[2]));
        const fc = face(g, 1.01, 0, 0, 0, 1, 1, 1, { s: 32, iris: '#ffc21c', gap: 1.6, dy: -6, span: 1.8 });
        for (let i = 0; i < 9; i++) { const a = -1.25 + i * .31; B(g, .27, '#fbf6ff', S(a) * 1.0, -.72 - C(a) * .1, C(a) * .85); }
        crown(g, 1.15, 0, 1.55, -.12).rotation.x = .1;
      const cg = new T.CylinderGeometry(.95, 1.55, 1.5, 48, 6, true); const cp = put(g, cg, mat('#ff4f8a', { two: 1 }), 0, -1.05, -.25); cp.scale.z = .75;
      const base = cg.attributes.position.array.slice();
      const hd = [-1, 1].map(d => { const h = G(g, d * 1.75, .05, .5); B(h, .34, m, 0, 0, 0); B(h, .2, m, d * -.22, -.12, 0); B(h, .19, m, d * .12, -.2, .1);
        puff(h, [[.08, .75], [-.3, .1], [-.04, .1], [-.16, -.4], [.34, .24], [.06, .24], [.26, .75]], .06, .05, mat('#ffd21c', { glow: .3 }), 0, .3, .25, 0,
          0, 0, false);
        return h; });
      const up = [0, 0],
        orb = ['#ff5f7a', '#ff7fd0', '#2fd0c8', '#ffa62e', '#6fb8ff'].map(col => { const o = G(g); B(o, .17, mat(col, { glow: .35, rough: .1 }), 0, 0, 0);
        star(o, .09, '#ffffff', 0, 0, .15); glow(o, .85, col, 0, 0, -.05, .55); return o; });
      return { faces: [fc], bad: orb,
        tick(t, st) { m.color.set(st === 'pure' ? '#f4f0ff' : '#7360dc'); const q = cg.attributes.position;
          for (let i = 0; i < q.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], k = (.75 - y) / 1.5, a = Math.atan2(z, x);
            const w = 1 + S(a * 8 + t * 3) * .07 * k; q.setXYZ(i, x * w, y + S(a * 8) * .1 * k, z * w); }
          q.needsUpdate = true; cg.computeVertexNormals();
          hd.forEach((h, i) => { up[i] += ((st === 'warn' ? .7 : 0) - up[i]) * .2; h.position.y = .05 + S(t * 2 + i * 2) * .1 + up[i];
            h.rotation.x = st === 'attack' ? S(t * 14) * .5 : 0; });
          orb.forEach((o, i) => { const a = t * .9 + i * 1.2566; o.position.set(C(a) * 2.0, .7 + S(a * 2) * .1, S(a) * 1.5); }); } }; }]
  };
  /* กล่องของขวัญ ใช้ทั้งกล่องจริงและกล่องปลอม; split = แยกฝาคืนมาเป็นกลุ่ม */
  function giftBox(p, col, split) { const b = G(p); puff(b, rrect(1.24, .95, .1), 1.1, .06, col, 0, .52, 0, 0, 0, 0, false);
    put(b, new T.BoxGeometry(.24, 1.08, 1.27), '#fff6fb', 0, .54, 0); Clay.bake(b);
    const l = G(p); puff(l, rrect(1.42, .26, .1), 1.28, .05, '#ffd23f', 0, 1.13, 0, 0, 0, 0, false);
    put(l, new T.BoxGeometry(.24, .3, 1.42), '#fff6fb', 0, 1.13, 0);
    for (const d of [-1, 1]) { const q = B(l, .22, '#ff4f7f', d * .22, 1.39, 0, 1.2, .75, .7); q.rotation.z = d * .4; } B(l, .12, '#e8337a', 0, 1.37, .06);
    Clay.bake(l);
    if (split) l.children.forEach(c => c.position.y -= 1.02); return l; }
  function make(id) {
    const [world, name, fly, build] = defs[id], root = new T.Group(), body = G(root, 0, 0, 0), m = build(body),
      boss = world && ['flower', 'custard', 'whale', 'dragon', 'storm'].includes(id);
    const aura = Array.from({ length: boss ? 7 : 4 }, () => { const s = glow(root, 1, '#a45cf0', 0, 0, -.3, .3); return s; }), H = boss ? 3 : 1.1;
    const warn = G(root, 0, (boss ? 4.15 : 1.55) + fly, 0); const wm = mat('#ff2f5a', { glow: .5 });
    lathe(warn, [[0, .08], [.07, .12], [.12, .42], [0, .5]], wm); B(warn, .075, wm, 0, 0, 0); if (boss) warn.scale.setScalar(1.6);
    const o = { root, body, id, world, name, fly, boss, H, lure: m.lure, gems: m.gems, tick(t, st) {
      m.tick(t, st); const mood = { idle: 'bad', warn: 'angry', attack: 'angry', hurt: 'hurt', pure: 'happy' }[st];
      m.faces.forEach(f => f.mood(m.sleepy ? (st === 'pure' ? 'cute' : st === 'hurt' ? 'hurt' : 'sleep') : mood));
      m.bad.forEach(b => { if (st === 'pure') b.visible = false; else if (!(id === 'mushroom' && b !== m.bad[0])) b.visible = true; });
      (m.good || []).forEach(b => b.visible = st === 'pure');
      const br = S(t * 4) * .02; let sx = 1 - br, sy = 1 + br * 1.3; if (st === 'warn') { sx = 1.1; sy = .86; } if (st === 'hurt') { sx = 1.12; sy = .85; }
      body.scale.set(sx, sy, sx);
      body.position.set(st === 'warn' ? S(t * 50) * .025 : 0, fly + (fly ? S(t * 3) * .08 : 0) + (st === 'pure' && !boss ? Math.abs(S(t * 5)) * .15 : 0), 0);
      body.rotation.x = st === 'attack' ? .14 : st === 'hurt' ? -.2 : 0;
      warn.visible = st === 'warn'; warn.scale.setScalar((boss ? 1.6 : 1) * (1 + S(t * 16) * .12));
      aura.forEach((s, i) => { const q = (t * .4 + i / aura.length) % 1; s.visible = st !== 'pure' && !(m.shy && st === 'idle');
        s.position.set(S(i * 2.6 + t) * H * .45, fly + q * H * 1.1, -H * .3); s.scale.setScalar(H * .75); s.material.opacity = S(q * PI) * .3;
        s.material.color.set(st === 'warn' ? '#ff3f6a' : '#a45cf0'); }); } };
    o.tick(0, 'idle'); return o;
  }
  return { defs, make, leaf, crown, giftBox, envelope: env };
})();
