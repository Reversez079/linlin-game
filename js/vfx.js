/* ระบบ VFX: อนุภาคแบบ instanced + แผ่นเอฟเฟกต์ shader ที่นำกลับมาใช้ซ้ำ */
function makeVFX(scene) {
  const T = THREE, S = Math.sin, C = Math.cos, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), col = c => new T.Color(c), D = new T.Object3D(),
    tmp = new T.Color();
  const RB = ['#ff5f8a', '#ff9a3c', '#ffd23f', '#4fd98a', '#3fb8ff', '#9a7bff'], ICE = ['#ffffff', '#9ff1ff', '#3fd0ff', '#ffd23f'];
  let Z = 0; // ความลึกที่วาดเอฟเฟกต์ (0 เสมอในด่านปกติ; โหมดศึกพายุดาวเดินได้ลึกเข้าไปในฉากจึงตั้งผ่าน fx.at)
  class Pool { constructor(geo, mat, n) { this.m = new T.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.m.renderOrder = 6;
    this.p = Array.from({ length: n }, () => ({ life: 0 })); this.i = 0;
    for (let i = 0; i < n; i++) { D.scale.setScalar(0); D.updateMatrix(); this.m.setMatrixAt(i, D.matrix); this.m.setColorAt(i, tmp.set('#fff')); }
    scene.add(this.m); }
    emit(o) { const i = this.i = (this.i + 1) % this.p.length, p = this.p[i];
      Object.assign(p,
        { x: 0, y: 0, z: .3, vx: 0, vy: 0, vz: 0, g: 0, drag: 0, size: .15, rot: rnd(0, 6), spin: rnd(-6, 6), age: 0, life: .6, sx: 1, sy: 1, orbit: 0,
          grow: 0, face: 0, delay: 0 },
        o);
      p.z += Z; p.max = p.life; this.m.setColorAt(i, tmp.set(p.color || '#ffffff')); this.m.instanceColor.needsUpdate = true; }
    update(dt) { let any = false;
      this.p.forEach((p, i) => { if (p.life <= 0 && !p.on) return; any = true; if (p.delay > 0) { p.delay -= dt; p.on = 1; return; } p.life -= dt;
        p.age += dt; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy = p.vy * d - p.g * dt; p.vz *= d; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
        p.rot += p.spin * dt;
        const k = Math.max(0, p.life / p.max),
          s = p.life > 0 ? p.size * Math.min(1, p.age / .07) * (p.grow ? (1 + p.grow * (1 - k)) * Math.min(1, k * 2.2) : Math.pow(k, .55)) : 0;
        D.position.set(p.x, p.y, p.z); D.rotation.set(0, p.face, p.align ? Math.atan2(p.vy, p.vx) - PI / 2 : p.rot); D.scale.set(s * p.sx, s * p.sy, s);
        D.updateMatrix(); this.m.setMatrixAt(i, D.matrix); p.on = p.life > 0; });
      if (any) this.m.instanceMatrix.needsUpdate = true; } }
  const ext = (pts, d, b) => {
    const e = new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(...q))),
      { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 });
    e.translate(0, 0, -d / 2); return e; },
    crv = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(q[0], q[1], 0)), true).getPoints(20).map(q => [q.x, q.y]);
  const basic = (o = {}) => new T.MeshBasicMaterial({ transparent: true, ...o }),
    lit = () => new T.MeshStandardMaterial({ roughness: .3, emissive: '#ffffff', emissiveIntensity: .12 });
  const P = { star: new Pool(ext(Clay.starPts(.8), .16, .18), lit(), 160),
    dot: new Pool(new T.SphereGeometry(1, 12, 10), basic({ opacity: .92, depthWrite: false }), 160),
    streak: new Pool(new T.CapsuleGeometry(.12, 1.6, 3, 8), basic({ depthWrite: false }), 120),
    heart: new Pool(ext(crv([[0, -.8], [-.75, -.05], [-.75, .5], [-.35, .68], [0, .35], [.35, .68], [.75, .5], [.75, -.05]]), .2, .16), lit(), 40),
    drop: new Pool(new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ roughness: .1, transparent: true, opacity: .9 }), 60),
    petal: new Pool(new T.SphereGeometry(1, 10, 6).scale(1, .5, .18), lit(), 60) };
  // ── แผ่น shader ──
  const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
  const FR = {
    ring: 'vec2 p = v*2.-1.; float r = length(p), e = 1.-pow(1.-k,3.), w = mix(.24,.015,e), R = mix(.15,.95,e)-w; float a = smoothstep(w,w*.35,abs(r-R)); gl_FragColor = vec4(mix(b,c,smoothstep(0.,w,abs(r-R))), a*(1.-k*k));',
    burst: 'vec2 p = v*2.-1.; float r = length(p), a = atan(p.y,p.x)+s, e = 1.-pow(1.-k,3.); float sp = pow(abs(cos(a*n*.5)),1.7); float R = mix(.5,.98,sp)*mix(.4,1.,e); float hole = smoothstep(.35,1.,k)*R*.95; float q = smoothstep(R,R*.86,r)*smoothstep(hole-.12,hole,r+.001); gl_FragColor = vec4(mix(b,c,smoothstep(.45,.8,r/R)), q*(1.-k*k*k)*.95);',
    arc: 'float h = min(1.,k*2.1)*1.15; float t = max(0.,k-.3)*1.55; float a = smoothstep(t-.02,t+.35,v.x)*smoothstep(h,h-.05,v.x); float w = sin(pow(clamp((v.x-t)/max(.05,h-t),0.,1.),1.7)*3.1416); float q = smoothstep(1.-w*.95,1.-w*.95+.16,v.y)*smoothstep(1.,.95,v.y); gl_FragColor = vec4(mix(c,b,smoothstep(.55,.95,v.y)), a*q*(1.-smoothstep(.7,1.,k)));',
    pillar: 'float e = smoothstep(0.,.18,k)*(1.-smoothstep(.55,1.,k)); float st = .75+.25*sin(v.x*50.+k*20.)*sin(v.x*23.); float a = pow(1.-v.y,1.3)*st; gl_FragColor = vec4(mix(c,b,.35+.4*(1.-v.y)), a*e*.5);',
    ribbon: 'float n5 = floor(v.y*5.); vec3 q = n5<1.?vec3(.95,.12,.28):n5<2.?vec3(1.,.42,.05):n5<3.?vec3(1.,.7,.06):n5<4.?vec3(.08,.72,.42):vec3(.05,.45,1.); float a = pow(1.-v.x,.6)*smoothstep(0.,.05,v.y)*smoothstep(1.,.95,v.y); gl_FragColor = vec4(mix(q,vec3(1.),.12), a*.9);'
  };
  const mk = f => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { k: { value: 0 }, c: { value: col('#fff') }, b: { value: col('#fff') }, s: { value: 0 }, n: { value: 8 } }, vertexShader: vs,
    fragmentShader: `varying vec2 v; uniform float k,s,n; uniform vec3 c,b; void main(){ ${FR[f]} if(gl_FragColor.a<.004) discard;\n#include <colorspace_fragment>\n}` });
  const arcGeo = span => { const n = 48, g = new T.BufferGeometry(), p = [], u = [], ix = [];
    for (let i = 0; i <= n; i++) { const a = span * i / n; for (const [j, r] of [[0, .35], [1, 1]]) { p.push(C(a) * r, S(a) * r, 0); u.push(i / n, j); }
      if (i < n) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; };
  const geos = { ring: new T.PlaneGeometry(2, 2), burst: new T.PlaneGeometry(2, 2), arc: arcGeo(3.6), full: arcGeo(6.6),
    pillar: new T.CylinderGeometry(1, 1, 1, 32, 1, true).translate(0, .5, 0) },
    free = {}, live = [];
  function sheet(kind, o) { if (kind === 'burst') o.w *= .72; const g = o.geo || kind, id = kind + g;
    const m = (free[id] = free[id] || []).pop() ||
      (() => { const q = new T.Mesh(geos[g], mk(kind)); q.renderOrder = 5; q.frustumCulled = false; scene.add(q); return q; })();
    const u = m.material.uniforms; u.c.value.set(o.c || '#fff'); u.b.value.set(o.b || '#ffffff'); u.s.value = o.s === undefined ? rnd(0, 6) : o.s;
    u.n.value = o.n || 8; u.k.value = 0; m.position.set(o.x, o.y, (o.z === undefined ? .4 : o.z) + Z); m.rotation.set(...(o.r || [0, 0, 0]));
    m.scale.set(o.w * (o.flip || 1), o.h || o.w, o.w); m.visible = !o.delay; m.material.depthTest = !!o.r;
    live.push({ m, id, t: -(o.delay || 0), d: o.d || .4, follow: o.follow }); return m; }
  const balls = [];
  const ribbon = (() => { const N = 30, g = new T.BufferGeometry(), p = new Float32Array(N * 6), u = new Float32Array(N * 4), ix = [];
    for (let i = 0; i < N - 1; i++) { const q = i * 2; ix.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(ix); const m = new T.Mesh(g, mk('ribbon')); m.frustumCulled = false; m.renderOrder = 4;
    scene.add(m); const h = [];
    return { add(x, y) { h.unshift([x, y, 0]); if (h.length > N) h.pop(); },
      update(dt) { h.forEach(q => q[2] += dt); while (h.length && h[h.length - 1][2] > .42) h.pop(); m.visible = h.length > 1; if (!m.visible) return;
        for (let i = 0; i < N; i++) { const q = h[Math.min(i, h.length - 1)], w = .46 * (1 - q[2] * 1.1), y = q[1] + .56 + S(q[2] * 18 + q[0] * 2) * .03;
          p.set([q[0], y - w, -.12, q[0], y + w, -.12], i * 6); u.set([Math.min(1, q[2] / .42), 0, Math.min(1, q[2] / .42), 1], i * 4); }
        g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; } }; })();
  const fan = (pool, n, o, a0, a1, v0, v1, cols) => {
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * ((i + Math.random() * .7) / n), v = rnd(v0, v1);
      pool.emit({ ...o, vx: C(a) * v + (o.vx || 0), vy: S(a) * v, vz: rnd(-.6, 1.6), color: cols[i % cols.length], size: (o.size || .15) * rnd(.7, 1.25),
        life: (o.life || .5) * rnd(.8, 1.2) }); } };
  const flat = [-PI / 2, 0, 0]; let shake = 0;
  const fx = {
    at(z) { Z = z; return fx; },
    // เตรียมเอฟเฟกต์ทุกชนิดไว้ตั้งแต่เปิดเกม ไม่ให้เครื่องสะดุดตอนใช้ครั้งแรกกลางการสู้
    warm: () => ['ring', 'burst', 'arc', 'pillar'].map(k => sheet(k, { x: 0, y: -99, w: .01, d: .01 })),
    // วงแหวนราบบนพื้นและประกายเล็ก ๆ (โหมดศึกพายุดาว)
    ring(x, y, w, c, d = .45, b = '#ffffff') { sheet('ring', { x, y, z: 0, r: flat, w, d, c, b }); },
    // ฟาดหางเป็นวงรอบตัว กว้าง w (โหมดศึกพายุดาว)
    sweep(x, y, w, f, c = '#1fc4ff', c2 = '#8f7bff') {
      sheet('arc', { geo: 'full', x, y: y + .5, z: 0, r: [-1.5, 0, f > 0 ? 2.2 : .94], w, flip: f, d: .36, c });
      sheet('arc', { geo: 'full', x, y: y + .56, z: 0, r: [-1.5, 0, f > 0 ? 2.2 : .94], w: w * .78, flip: f, d: .32, c: c2, delay: .03 }); },
    pop(x, y, n = 5, cols = RB) { fan(P.star, n, { x, y, g: 6, drag: 2, size: .13, life: .5 }, 0, 6.28, 2, 4.5, cols); },
    // ฉากอลังการของบอส: พ่นรอบจุดเดียว / โปรยจากฟ้า (ใช้ถังเดิม จึงไม่เพิ่มจำนวนครั้งที่วาด); เครื่องช้าลดเหลือครึ่งเดียว
    low: 0,
    spray(kind, n, o, v, cols, a0 = 0, a1 = 6.28) { fan(P[kind], fx.low ? Math.ceil(n / 2) : n, o, a0, a1, v[0], v[1], cols); },
    fall(x, y, w, n, d, cols, kinds = ['star', 'petal']) { if (fx.low) n = Math.ceil(n / 2);
      for (let i = 0; i < n; i++) P[kinds[i % kinds.length]].emit({ x: x + rnd(-w, w) / 2, y: y + rnd(0, 1.5), z: rnd(-2.2, .8), vx: rnd(-.4, .4),
        vy: rnd(-2.6, -1.4),
        g: .8, drag: .4, size: rnd(.17, .3), life: rnd(2, 2.9), delay: .01 + i / n * d, color: cols[i % cols.length] }); },
    love(x, y) {
      for (let i = 0; i < 2; i++) P.heart.emit({ x: x + rnd(-.3, .3), y: y + .4, vx: rnd(-.6, .6), vy: rnd(1.8, 2.8), drag: .8, spin: rnd(-1, 1),
        rot: rnd(-.3, .3),
      size: .17, life: .9, delay: i * .08, color: ['#ff5f8a', '#ff9ac4'][i] }); },
    step(x, y, f) {
      fan(P.dot, 2, { x: x - f * .25, y: y + .1, g: -1, drag: 3, size: .13, life: .4, grow: .6 }, PI * .6, PI * .95, .5, 1.5, ['#ffffff', '#fff3d0']);
      if (Math.random() < .5) P.star.emit({ x: x - f * .3, y: y + .15, vx: -f * 1.2, vy: 1.8, g: 6, size: .07, life: .4, color: '#ffd23f' }); },
    jump(x, y) { sheet('ring', { x, y: y + .04, z: .1, r: flat, w: 1.05, d: .38, c: '#fff1b8' });
      fan(P.dot, 9, { x, y: y + .1, drag: 4, size: .16, life: .42, grow: .5 }, 0, PI, 1.5, 3, ['#ffffff', '#f4fbff']); },
    djump(x, y) { sheet('ring', { x, y: y + .25, z: 0, r: [-1.25, 0, 0], w: 1.25, d: .42, c: '#3fd0ff' });
      sheet('ring', { x, y: y + .1, z: 0, r: [-1.25, 0, 0], w: .85, d: .42, c: '#ffd23f', delay: .07 });
      fan(P.star, 10, { x, y: y + .4, g: 7, drag: 1, size: .14, life: .6 }, PI * 1.05, PI * 1.95, 2, 4, ICE); },
    shield(x, y) { sheet('ring', { x, y, w: 2, d: .4, c: '#ffd23f', b: '#fff6cf' });
      fan(P.star, 14, { x, y, g: 5, drag: 2, size: .15, life: .55 }, 0, PI * 2, 2.5, 5, ['#ffd23f', '#fff1b8', '#ffffff']); },
    land(x, y, big) { sheet('ring', { x, y: y + .04, z: .1, r: flat, w: big ? 1.6 : 1.0, d: .36, c: '#ffffff' });
      for (const s of [-1,
        1]) for (let i = 0; i < (big ? 6 :
          3); i++) P.dot.emit({ x: x + s * .25, y: y + .1, vx: s * rnd(1.5, big ? 5 : 3), vy: rnd(.3, 1.2), drag: 4, size: rnd(.12, .2), life: .45, grow: .5,
            color: '#ffffff' }); },
    rollStart(x, y, f) { sheet('burst', { x: x - f * .3, y: y + .6, w: .95, d: .25, c: '#7feaff', n: 9 });
      fan(P.dot, 7, { x, y: y + .15, drag: 4, size: .17, life: .4, grow: .5 }, f > 0 ? PI * .7 : 0, f > 0 ? PI : PI * .3, 2, 4.5, ['#ffffff']); },
    roll(x, y, f) { ribbon.add(x, y);
      if (Math.random() < .55) P.star.emit({ x: x - f * .35, y: y + rnd(.2, 1), vx: -f * rnd(1, 3), vy: rnd(-.5, 1.6), drag: 2, size: rnd(.07, .13),
        life: .45, color: RB[Math.random() * 6 | 0] }); },
    perfect(x, y) { sheet('ring', { x, y: y + .7, w: 3.2, d: .7, c: '#5fe4ff', b: '#ffffff' });
      sheet('ring', { x, y: y + .7, w: 2.1, d: .6, c: '#ffd23f', delay: .08 }); sheet('burst', { x, y: y + .7, w: 1.7, d: .4, c: '#3fd0ff', n: 12 });
      for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2;
        P.streak.emit({ x: x + C(a) * .5, y: y + .7 + S(a) * .5, vx: C(a) * 7, vy: S(a) * 7, drag: 5, align: 1, size: .24, life: .5,
          color: i % 2 ? '#ffffff' : '#7feaff' }); } },
    slash(n, x, y, f) {
      if (n === 1) { sheet('arc', { geo: 'full', x, y: y + .55, z: 0, r: [-1.2, 0, f > 0 ? 2.2 : .94], w: 1.75, flip: f, d: .34, c: '#1fc4ff' });
        sheet('arc', { geo: 'full', x, y: y + .62, z: 0, r: [-1.2, 0, f > 0 ? 2.2 : .94], w: 1.35, flip: f, d: .3, c: '#8f7bff', delay: .03 }); }
      if (n === 2) { sheet('arc', { x: x + f * .15, y: y + .85, z: .35, r: [0, 0, f * -1.5], w: 1.9, flip: f, d: .36, c: '#ff5fa8' });
        sheet('arc', { x: x + f * .15, y: y + .85, z: .3, r: [0, 0, f * -1.4], w: 1.45, flip: f, d: .32, c: '#ffb03f', delay: .04 }); }
      if (n === 3) { const m = sheet('arc', { x: x + f * .1, y: y + 1.0, z: .35, r: [0, 0, f * 1.05], w: 2.1, flip: f, d: .34, c: '#ffc21c' });
        m.scale.y *= -1; m.rotation.z = f * 2.5; }
      fan(P.star, 5, { x: x + f * .9, y: y + .8, drag: 2, size: .1, life: .4 }, f > 0 ? -1 : PI - 1, f > 0 ? 1 : PI + 1, 2, 4, ICE); },
    slam(x, y) { sheet('ring', { x, y: y + .05, z: .1, r: flat, w: 2.6, d: .55, c: '#ffc21c' });
      sheet('ring', { x, y: y + .06, z: .1, r: flat, w: 1.8, d: .5, c: '#3fd0ff', delay: .06 });
      sheet('burst', { x, y: y + .35, w: 1.5, d: .32, c: '#ffc21c', n: 10 });
      fan(P.star, 14, { x, y: y + .2, g: 12, size: .2, life: .75 }, .25, PI - .25, 4, 8, ['#ffd23f', '#ffffff', '#7feaff']);
      for (const s of [-1,
        1]) for (let i = 0; i < 6; i++) P.dot.emit({ x: x + s * .3, y: y + .12, vx: s * rnd(2, 6), vy: rnd(.4, 1.6), drag: 3.5, size: rnd(.16, .28),
          life: .55, grow: .5, color: '#fff6de' });
      shake = Math.max(shake, .22); },
    charge(x, y, lv) { const a = rnd(0, 6.3), r = rnd(.9, 1.5);
      P.streak.emit({ x: x + C(a) * r, y: y + S(a) * r, vx: -C(a) * r * 3.4, vy: -S(a) * r * 3.4, align: 1, size: .13, life: .28,
        color: lv >= 1 ? RB[Math.random() * 6 | 0] : '#9ff1ff' });
      if (Math.random() < .35) P.dot.emit({ x: x + rnd(-.5, .5), y: y - .7, vy: 2, size: .05, life: .5, color: '#ffffff' }); },
    ready(x, y) { sheet('ring', { x, y, w: 1.3, d: .4, c: '#ffd23f' }); sheet('burst', { x, y, w: .9, d: .3, c: '#ffd23f', n: 8 });
      fan(P.star, 8, { x, y, drag: 3, size: .11, life: .45 }, 0, 6.28, 2, 4, ['#ffd23f', '#ffffff']); },
    shoot(x, y, f) { sheet('burst', { x: x + f * .7, y: y + .75, w: 1.35, d: .3, c: '#3fd0ff', n: 10 });
      sheet('ring', { x: x + f * .7, y: y + .75, r: [0, f * 1.1, 0], w: 1.3, d: .4, c: '#ffffff', b: '#7feaff' }); const g = new T.Group();
      Clay.star(g, .55, Clay.mat('#ffd23f', { glow: .5, rough: .2 }), 0, 0, 0); Clay.glow(g, 2.6, '#5fe4ff', 0, 0, -.1, .8);
      g.position.set(x + f * .8, y + .75, .1); scene.add(g); const b = { g, f, life: 1.1, x: x + f * .8, y: y + .75 }; balls.push(b);
      shake = Math.max(shake, .1); return b; },
    hit(x, y, f, big) { sheet('burst', { x, y, z: .7, w: big ? 1.5 : 1.0, d: .24, c: big ? '#ff8a1c' : '#ffc21c', n: big ? 11 : 7 });
      sheet('ring', { x, y, z: .65, w: big ? 1.5 : .95, d: .3, c: '#ffffff', b: '#ffffff' });
      fan(P.star, big ? 10 : 6, { x, y, z: .7, vx: f * 2, g: 9, size: big ? .18 : .13, life: .5 }, 0, 6.28, 2.5, 5, ['#ffd23f', '#ffffff', '#ff7fb0']);
      fan(P.streak, 6, { x, y, z: .7, drag: 6, align: 1, size: .18, life: .25 }, 0, 6.28, 6, 9, ['#ffffff', '#ffe89a']);
      shake = Math.max(shake, big ? .16 : .07); },
    purify(x, y) { sheet('pillar', { x, y, z: 0, w: .85, h: 4.2, d: 1.1, c: '#ffd23f', b: '#ffffff' });
      for (let i = 0; i < 3; i++) sheet('ring',
        { x, y: y + .06 + i * .35, z: 0, r: [-1.45, 0, 0], w: 1.5 - i * .25, d: .7, c: ['#ff7fb0', '#ffd23f', '#5fe4ff'][i], delay: i * .12 });
      for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2;
        P.heart.emit({ x: x + C(a) * .55, y: y + .2 + i * .04, z: S(a) * .5, vx: C(a) * .7, vy: rnd(1.6, 3), drag: .8, spin: rnd(-1.5, 1.5),
          rot: rnd(-.3, .3), size: rnd(.12, .2), life: 1.15, delay: i * .03, color: ['#ff5f8a', '#ff9ac4', '#ffffff'][i % 3] }); }
      fan(P.star, 16, { x, y: y + .7, g: 3, drag: 1.4, size: .15, life: .95 }, 0, 6.28, 2, 5, RB);
      for (let i = 0; i < 8; i++) P.dot.emit({ x: x + rnd(-.5, .5), y: y + rnd(.2, 1), vx: rnd(-2.5, 2.5), vy: rnd(1, 3), drag: 2, size: rnd(.12, .22),
        life: .6, color: '#a45cf0' }); },
    star(x, y) { sheet('ring', { x, y, w: .6, d: .3, c: '#ffd23f' });
      fan(P.star, 6, { x, y, drag: 3, size: .09, life: .42 }, 0, 6.28, 2, 3.4, ['#ffd23f', '#ffffff']); },
    gem(x, y, c = '#3fd0ff') { sheet('burst', { x, y, w: 1.7, d: .55, c, n: 8 }); sheet('ring', { x, y, w: 1.7, d: .6, c });
      sheet('ring', { x, y, w: 1.1, d: .5, c: '#ffffff', delay: .1 });
      for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2;
        P.star.emit({ x: x + C(a) * .3, y: y + S(a) * .3, vx: C(a) * 4, vy: S(a) * 4, drag: 3.2, size: i % 2 ? .19 : .11, life: .8,
          color: i % 2 ? c : '#ffffff' }); } },
    bounce(x, y) {
      for (let i = 0; i < 3; i++) sheet('ring',
        { x, y: y + .1 + i * .45, z: 0, r: [-1.3, 0, 0], w: 1.35 - i * .25, d: .45, c: ['#ffa23c', '#ffd23f', '#ffffff'][i], delay: i * .06 });
      fan(P.petal, 14, { x, y: y + .1, g: 5, drag: 1, size: .17, life: .9 }, .4, PI - .4, 3, 6.5, ['#ffa23c', '#ffd27a', '#ff7fb0']);
      fan(P.streak, 6, { x, y: y + .3, align: 1, drag: 2, size: .22, life: .35 }, 1.2, 1.95, 6, 10, ['#ffffff', '#fff0b8']); },
    glide(x, y, f) {
      if (Math.random() < .4) P.streak.emit({ x: x + f * rnd(-.2, 1), y: y + rnd(0, 1.5), z: rnd(-.5, .7), vx: -f * rnd(5, 8), align: 1, size: .15, sx: .6,
        life: .35, color: '#ffffff' });
      if (Math.random() < .12) P.petal.emit({ x: x - f * .5, y: y + rnd(.4, 1.2), vx: -f * 1.5, vy: .3, g: 1, size: .1, life: .8, color: '#7feaff' }); },
    splash(x, y) {
      for (let i = 0; i < 3; i++) sheet('ring', { x, y: y + .03, z: .2, r: flat, w: 1 + i * .55, d: .8, c: '#ffffff', b: '#bfeeff', delay: i * .1 });
      fan(P.drop, 20, { x, y, g: 13, size: .14, life: .9 }, .5, PI - .5, 4, 8.5, ['#7fd8ff', '#ffffff', '#4fc3ff']);
      fan(P.dot, 8, { x, y: y + .1, drag: 3, size: .2, life: .5, grow: .4 }, 0, PI, 1, 3, ['#ffffff']); },
    hurt(x, y) { sheet('burst', { x, y: y + .7, z: .7, w: 1.5, d: .3, c: '#ff3f6a', n: 9 });
      sheet('ring', { x, y: y + .7, z: .6, w: 1.6, d: .4, c: '#ff3f6a' });
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2;
        P.star.emit({ x: x + C(a) * .5, y: y + 1.6 + S(a) * .15, vx: C(a + 1.6) * 1.5, vy: .4, g: .5, size: .14, life: .8, color: '#ffd23f' }); }
      shake = Math.max(shake, .18); },
    warn(x, y) { for (let i = 0; i < 3; i++) sheet('ring', { x, y: y + .05, z: .1, r: flat, w: 1.25, d: .5, c: '#ff3f6a', b: '#ff9ab0', delay: i * .28 }); },
    spawn(x, y) { sheet('pillar', { x, y, z: 0, w: .7, h: 5, d: .8, c: '#3fd0ff', b: '#ffffff' });
      sheet('ring', { x, y: y + .05, z: 0, r: flat, w: 1.5, d: .6, c: '#3fd0ff' });
      for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2;
        P.star.emit({ x: x + C(a) * .7, y: y + .1, z: S(a) * .6, vy: rnd(2, 4), drag: 1, size: .11, life: .8, delay: i * .025, color: ICE[i % 4] }); } },
    win(x, y) {
      for (let j = 0; j < 3; j++) { const X = x + (j - 1) * 1.7, Y = y + 2.4 + (j % 2) * .7;
        sheet('burst', { x: X, y: Y, z: -.4, w: 1.2, d: .55, c: RB[j * 2], n: 12, delay: j * .22 });
        for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2;
          P[i % 2 ? 'star' : 'petal'].emit({ x: X, y: Y, z: -.3, vx: C(a) * 3.8, vy: S(a) * 3.8 + 1, g: 4, drag: 1.4, size: .15, life: 1.2, delay: j * .22,
            color: RB[(i + j) % 6] }); } } },
    update(dt) { Object.values(P).forEach(p => p.update(dt)); ribbon.update(dt); shake = Math.max(0, shake - dt * .8);
      for (let i = live.length - 1; i >= 0; i--) { const q = live[i]; q.t += dt; q.m.visible = q.t >= 0;
        q.m.material.uniforms.k.value = Math.max(0, Math.min(1, q.t / q.d)); if (q.t >= q.d) { q.m.visible = false; free[q.id].push(q.m); live.splice(i, 1); } }
      for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.life -= dt; b.x += b.f * 12 * dt; b.g.position.x = b.x;
        b.g.children[0].rotation.z -= b.f * dt * 14;
        for (let j = 0; j < 2; j++) P[j ? 'star' : 'dot'].emit({ x: b.x - b.f * .3, y: b.y + rnd(-.35, .35), vx: -b.f * rnd(0, 2), vy: rnd(-.6, .6),
          size: rnd(.08, .18), life: .4, color: RB[Math.random() * 6 | 0] });
        if (b.life <= 0 || b.dead) { if (!b.dead) fx.star(b.x, b.y); scene.remove(b.g); balls.splice(i, 1); } } },
    clear() { live.forEach(q => { q.m.visible = false; free[q.id].push(q.m); }); live.length = 0;
      Object.values(P).forEach(q => { q.p.forEach(e => { e.life = 0; e.delay = 0; e.on = 1; e.size = 0; }); }); balls.forEach(b => scene.remove(b.g));
      balls.length = 0; },
      balls, get shake() { return shake; }
  };
  return fx;
}
