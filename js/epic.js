/* ฉากอลังการของบอส ใช้ร่วมกันทุกด่าน (ผู้ใช้กำหนด: ไล่จากด่าน 1 น้อย ถึงด่าน 5 มาก และห้ามกระทบความลื่น)
   ขึ้นเฉพาะหลังตีสำเร็จ ตอนที่เด็กไม่ต้องหลบหรืออ่าน; แสงทั้งชุดคือแผ่นเดียว (วาด 1 ครั้ง) ส่วนดาว กลีบดอก ลูกอม ใช้ถังอนุภาคเดิมของ vfx.js
   ทุกชิ้นค่อย ๆ สว่างแล้วค่อย ๆ จาง ห้ามกะพริบ; เครื่องช้า (fx.low) ลดอนุภาคครึ่งหนึ่งและตัดแสงเรือง */
function makeEpic(scene, fx) {
  const T = THREE, el = document.getElementById('epic'), name = el.querySelector('b'), tagEl = el.querySelector('p'), prep = []; let warm = 0;
  const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    hue = 'vec3 hue(float h){ return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.)*.75+.25; }',
    mk = (u, body, geo) => { const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: vs,
        uniforms: Object.fromEntries(Object.entries(u).map(([k, q]) => [k, { value: q }])),
        fragmentShader: `varying vec2 v; uniform vec3 c; uniform float ${Object.keys(u).filter(k => k !== 'c').join()}; ${hue}
void main(){ ${body} if(gl_FragColor.a<.004) discard;\n#include <colorspace_fragment>\n}` }));
      m.frustumCulled = false; m.renderOrder = 3; scene.add(m); return m; };
  // แสงพุ่งรอบจุด: k = เวลา 0-1, n = จำนวนเส้น, rb = สีรุ้ง, g = แสงเรืองตรงกลาง
  const rays = mk({ c: new T.Color(), k: 0, n: 12, s: 0, rb: 0, g: 1 },
    `vec2 p = v*2.-1.; float r = length(p), a = atan(p.y,p.x)+s, e = .25+.75*(1.-pow(1.-min(1.,k*2.2),3.));
     float b = pow(abs(cos(a*n*.5)),9.)*(.72+.28*cos(a*3.+1.)), f = smoothstep(0.,.1,k)*(1.-smoothstep(.5,1.,k));
     float q = b*(1.-smoothstep(e*.35,e,r)), o = g*exp(-r*r*mix(38.,110.,rb)); vec3 h = mix(c,hue(a/6.2832+.5),rb);
     gl_FragColor = vec4(mix(h,vec3(1.),clamp(exp(-r*r*mix(14.,90.,rb))*.9+o,0.,1.)), clamp(q*.8+o,0.,1.)*f);`, new T.PlaneGeometry(2, 2));
  // หางแสงของสิ่งที่พุ่ง (ดาวตก) หัวมน จางไปทางท้าย
  const tail = mk({ c: new T.Color(), a: 1, s: 0 },
    `float hd = sqrt(max(.0001,1.-pow(clamp((v.x-.88)/.12,0.,1.),2.))), y = abs(v.y*2.-1.)/hd, w = .9+.1*sin(v.x*18.-s*22.);
     gl_FragColor = vec4(mix(c,vec3(1.),(1.-smoothstep(0.,.7,y))*.9*w), (1.-smoothstep(.72,1.,y))*pow(v.x,1.5)*a*.92);`,
    new T.PlaneGeometry(1, 1).translate(-.5, 0, 0));
  // ลำแสงเกลียวสายรุ้ง 6 สี (ผู้ใช้เลือกแบบนี้ รุ่น 7.5) แผ่นเดียว ไหลด้วย shader: h = หัวที่พุ่งไป q = ท้ายที่วิ่งตาม L = ยาวต่อกว้าง
  const HUE = ['#ff5f8f', '#ff9d3c', '#ffd93b', '#5fe08a', '#4fc4ff', '#a98bff'].map(c => new T.Color(c));
  const flow = new T.Mesh(new T.PlaneGeometry(1, 1).translate(.5, 0, 0),
    new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: vs,
    uniforms: { hs: { value: HUE }, t: { value: 0 }, h: { value: 0 }, q: { value: 0 }, L: { value: 4 } },
    fragmentShader: `varying vec2 v; uniform vec3 hs[6]; uniform float t,h,q,L; void main(){
      float x = v.x, y = (v.y*2.-1.)*1.5, e = .16+.84*smoothstep(0.,.2,x); float ch = clamp((x-(h-.07))/.07,0.,1.), ct = clamp(((q+.14*step(.001,q))-x)/.14,0.,1.);
      e *= sqrt(max(0.,1.-ch*ch))*(1.-ct*ct); if (e < .01) discard; vec3 col = vec3(0.); float a = 0., X = x*L;
      float best = -2.; for (int i = 0; i < 6; i++) { float p = float(i)*1.0472+X*1.55-t*8.5, z = cos(p), c = sin(p)*.66*e, d = abs(y-c)/(.36*e);
        if (d < 1. && z > best) { best = z; float s = 1.-d*d; col = hs[i]*(.72+.28*z)*(.8+.2*s)+vec3(.34)*s*s*max(0.,z); a = max(a, smoothstep(1.,.86,d)); } }
      float glow = .42*exp(-max(0.,abs(y)-.8*e)*4.5)*smoothstep(1.5,1.1,abs(y)); vec3 gc = mix(vec3(1.,.75,.95),vec3(1.),.4);
      gl_FragColor = vec4(mix(gc,col,a), max(a,glow*(1.-a))); if (gl_FragColor.a < .004) discard;\n#include <colorspace_fragment>\n}` }));
  flow.frustumCulled = false; flow.renderOrder = 3; scene.add(flow); let flowOn = false;
  const R = { t: 9, d: 1 }; let tailOn = false, tt = 0, slowT = 0, slowTo = 1, lookT = 0, look = null, clock = 0;
  const E = {
    rate: 1, hold: 0, name: '',
    // วัตถุที่เตรียมวาดไว้ตั้งแต่เปิดด่าน ไม่ให้กระตุกตอนใช้ครั้งแรก
    prep(...o) { o.forEach(m => { m.visible = true; m.traverse(q => { q.frustumCulled = false; }); prep.push(m); }); },
    rays(x, y, w, o = {}) { const u = rays.material.uniforms; R.t = 0; R.d = o.d || .8; u.c.value.set(o.c || '#fff3c0'); u.n.value = o.n || 12;
      u.rb.value = o.rb ? 1 : 0;
      u.s.value = o.s === undefined ? .2 : o.s; u.g.value = fx.low ? 0 : o.glow === undefined ? 1 : o.glow; u.k.value = 0;
      rays.position.set(x, y, o.z === undefined ? -.9 : o.z); rays.scale.setScalar(w); },
    // เรียกทุกเฟรมที่ยังพุ่งอยู่: หัวอยู่ที่ x,y หันไปทาง a ยาว l กว้าง w
    tail(x, y, a, l, w, o = {}) { const u = tail.material.uniforms; tailOn = true; u.c.value.set(o.c || '#5fe4ff'); u.a.value = o.a === undefined ? 1 : o.a;
      u.s.value = clock; tail.position.set(x, y, o.z === undefined ? -.2 : o.z); tail.rotation.z = a;
      tail.scale.set(l, w, 1); },
    flow(x0, y0, x1, y1, w, h, q, z = .7) { const u = flow.material.uniforms, l = Math.hypot(x1 - x0, y1 - y0); flowOn = true; flow.position.set(x0, y0, z);
      flow.rotation.z = Math.atan2(y1 - y0, x1 - x0); flow.scale.set(l, w * 1.5, 1); u.L.value = l / w * 2; u.t.value = clock; u.h.value = h; u.q.value = q; },
    slow(s, rate = .4) { slowT = s; slowTo = rate; },
    freeze(s) { E.hold = Math.max(E.hold, s); },
    title(s, d = 1.6, bars) { E.name = s || ''; if (s) name.textContent = s; tt = d; el.classList.toggle('name', !!s); el.classList.toggle('bars', !!bars);
      document.body.classList.toggle('epic', !!bars); document.body.classList.toggle('said', !!s); },
    // ป้ายชื่อบอสตอนเปิดตัว: { nick, name, col }; ไม่ส่ง = เก็บป้าย
    card(c) { el.classList.toggle('card', !!c); if (!c) return; el.style.setProperty('--c', c.col); tagEl.children[0].textContent = c.nick;
      tagEl.children[1].textContent = c.name; },
    look(x, y, zoom, d) { look = [x, y, zoom]; lookT = d; },
    cam(k) { if (lookT <= 0 || !look) return k; const b = k || [0, 15.5, 1.25]; return [look[0], b[1] * look[2], b[2], look[1]]; },
    clear() { R.t = 9; slowT = lookT = E.hold = 0; E.card(null); if (tt > 0) { tt = 0; E.title('', 0); } },
    tick(dt) { clock += dt; if (warm < 3 && ++warm) prep.forEach(m => { m.visible = warm < 3; });
      R.t += dt; const k = Math.min(1, R.t / R.d); rays.visible = k < 1 || warm < 3; rays.material.uniforms.k.value = k;
      tail.visible = tailOn || warm < 3; tailOn = false; flow.visible = flowOn || warm < 3; flowOn = false; lookT -= dt;
      if (tt > 0 && (tt -= dt) <= 0) E.title('', 0); },
    // เวลาจริงของจอ: เข้าและออกจากภาพช้าแบบนุ่ม ไม่เปลี่ยนในเฟรมเดียว
    frame(raw) { slowT -= raw; const to = slowT > 0 ? slowTo : 1; E.rate += (to - E.rate) * (1 - Math.exp(-raw * (to < 1 ? 22 : 7)));
      if (E.rate > .985) E.rate = 1; },
    warm: () => [rays, tail, flow, ...prep], get busy() { return tt > 0; }
  };
  rays.scale.setScalar(.001); tail.scale.setScalar(.001); flow.scale.setScalar(.001); return E;
}
