/* ฉากอลังการของบอส ใช้ร่วมกันทุกด่าน (ผู้ใช้กำหนด: ไล่จากด่าน 1 น้อย ถึงด่าน 5 มาก และห้ามกระทบความลื่น)
   ขึ้นเฉพาะหลังตีสำเร็จ ตอนที่เด็กไม่ต้องหลบหรืออ่าน; แสงทั้งชุดคือแผ่นเดียว (วาด 1 ครั้ง) ส่วนดาว กลีบดอก ลูกอม ใช้ถังอนุภาคเดิมของ vfx.js
   ทุกชิ้นค่อย ๆ สว่างแล้วค่อย ๆ จาง ห้ามกะพริบ; เครื่องช้า (fx.low) ลดอนุภาคครึ่งหนึ่งและตัดแสงเรือง */
function makeEpic(scene, fx) {
  const T = THREE, el = document.getElementById('epic'), name = el.querySelector('b'), prep = []; let warm = 0;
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
  // หางแสงของสิ่งที่พุ่ง (ดาวตก) และลำแสงสายรุ้ง (e = 1 เข้มเท่ากันทั้งเส้น)
  const tail = mk({ c: new T.Color(), a: 1, e: 0, rb: 0, s: 0 },
    `float hd = sqrt(max(.0001,1.-pow(clamp((v.x-.88)/.12,0.,1.),2.)))*mix(1.,.35+.65*smoothstep(0.,.45,v.x),rb), y = abs(v.y*2.-1.)/hd, l = mix(pow(v.x,1.5),1.,e); vec3 h = mix(c,hue(floor(clamp((v.y-.5)/hd+.5,0.,.99)*6.)/6.),rb);
     float w = .9+.1*sin(v.x*18.-s*22.); gl_FragColor = vec4(mix(h,vec3(1.),(1.-smoothstep(0.,mix(.7,.45,rb),y))*mix(.9,.75,rb)*w), (1.-smoothstep(.72,1.,y))*l*a*.92);`,
    new T.PlaneGeometry(1, 1).translate(-.5, 0, 0));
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
      u.e.value = u.rb.value = o.rb ? 1 : 0; u.s.value = clock; tail.position.set(x, y, o.z === undefined ? -.2 : o.z); tail.rotation.z = a;
      tail.scale.set(l, w, 1); },
    slow(s, rate = .4) { slowT = s; slowTo = rate; },
    freeze(s) { E.hold = Math.max(E.hold, s); },
    title(s, d = 1.6, bars) { E.name = name.textContent = s || ''; tt = d; el.classList.toggle('name', !!s); el.classList.toggle('bars', !!bars);
      document.body.classList.toggle('epic', !!bars); document.body.classList.toggle('said', !!s); },
    look(x, y, zoom, d) { look = [x, y, zoom]; lookT = d; },
    cam(k) { if (lookT <= 0 || !look) return k; const b = k || [0, 15.5, 1.25]; return [look[0], b[1] * look[2], b[2], look[1]]; },
    clear() { R.t = 9; slowT = lookT = E.hold = 0; if (tt > 0) { tt = 0; E.title('', 0); } },
    tick(dt) { clock += dt; if (warm < 3 && ++warm) prep.forEach(m => { m.visible = warm < 3; });
      R.t += dt; const k = Math.min(1, R.t / R.d); rays.visible = k < 1 || warm < 3; rays.material.uniforms.k.value = k;
      tail.visible = tailOn || warm < 3; tailOn = false; lookT -= dt; if (tt > 0 && (tt -= dt) <= 0) E.title('', 0); },
    // เวลาจริงของจอ: เข้าและออกจากภาพช้าแบบนุ่ม ไม่เปลี่ยนในเฟรมเดียว
    frame(raw) { slowT -= raw; const to = slowT > 0 ? slowTo : 1; E.rate += (to - E.rate) * (1 - Math.exp(-raw * (to < 1 ? 22 : 7)));
      if (E.rate > .985) E.rate = 1; },
    warm: () => [rays, tail, ...prep], get busy() { return tt > 0; }
  };
  rays.scale.setScalar(.001); tail.scale.setScalar(.001); return E;
}
