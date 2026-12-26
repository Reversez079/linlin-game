/* การควบคุม ฟิสิกส์ การต่อสู้ กล้อง / หน้าดูตัวละคร / ดู VFX */
(() => {
  const { T, G } = Clay, $ = i => document.getElementById(i), S = Math.sin, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = new T.WebGLRenderer({ canvas: $('view'), antialias: true, preserveDrawingBuffer: !!window.SHOT }); R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  const TALL = 40; let low = 0, slowF = 0; const cam = new T.PerspectiveCamera(30, 16 / 9, .1, 160);
  const scene = new T.Scene(), setSun = World.lights(scene), W = World.build(scene), hero = makeLinRig(), fade = makeFade(hero.root), fairy = makeFairy(),
    fx0 = makeVFX(scene),
    fx = Sound.wrap(fx0), epic = makeEpic(scene, fx0);
  scene.add(hero.root, fairy.root); const ui = makeUI(); let mode = 'play', storm = null;
  const blob = r => {
    const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: Clay.shadowTex(), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); scene.add(m); return m; },
    hs = blob(1.3);
  const mons = [...World.mons, ...World.extras].map(([id, x, lo = x - 2.4, hi = x + 2.4, y0 = 0], i) => { const m = Cast.make(id); scene.add(m.root);
    return Object.assign(m,
      { x, y0, home: x, lo, hi, alt: 0, i, up: false, turn: 0, dives: 0, dir: -1, st: i < World.mons.length ? 'idle' : 'pure', extra: i >= World.mons.length,
        hp: id === 'chief' ? 6 : 3, tm: i % 3 * .4, z: i < World.mons.length ? 0 : -1.25, sh: blob(id === 'chief' ? 1.9 : 1.2) }); });
  const P = { x: 0, y: 0, vx: 0, vy: 0, face: 1, yaw: 1, ground: true, jumps: 0, atk: 0, combo: 0, comboT: 0, dodge: 0, dcd: 0, hurt: 0, inv: 0, fade: 0,
    safe: 0,
    coy: 0, buf: 0, hold: 0, shoot: 0, stepT: 0, kn: 0, gt: 1.3, on: -1, hp: 5, arm: 0 };
  let slow = 0, stop = 0, hit = new Set();
  const topAt = (x, y = P.y) => World.topOf(x, y); // ด่านที่มีหลายชั้นต้องบอกด้วยว่าอยู่สูงแค่ไหน
  const keys = new Set(), press = new Set(),
    map = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'j', KeyW: 'j', ArrowUp: 'j', KeyJ: 'a', KeyZ: 'a', KeyL: 'd', KeyX: 'd',
      ShiftLeft: 'd', KeyE: 'e' };
  addEventListener('keydown', e => {
    if (e.code === 'KeyM' && !e.repeat) { Sound.change({ mute: !Sound.set.mute }); return; } if (mode !== 'play' && mode !== 'storm') return;
    if (e.code === 'Escape' && ui.sub) { ui.back(); return; }
    if (mode === 'storm') { if (storm.key(e)) return;
      if (e.code === 'Escape') { if (!e.repeat && ui.screen !== 'send') storm.pause(ui.screen !== 'spause'); return; }
      const k = { KeyW: 'u', ArrowUp: 'u', KeyS: 'n', ArrowDown: 'n' }[e.code] || map[e.code]; if (!k || ui.screen) return; e.preventDefault();
      if (demo.drive) return;
      if (document.activeElement) document.activeElement.blur(); if (!e.repeat) press.add(k); keys.add(k); return; }
    if (e.code === 'Escape' && !e.repeat && ui.screen !== 'title' && ui.screen !== 'end') { pause(ui.screen !== 'pause'); return; } if (ui.screen) return;
    if (ui.talking && ['KeyE', 'Space', 'Enter'].includes(e.code)) { e.preventDefault(); if (!e.repeat) ui.next(); return; }
    const k = map[e.code]; if (!k) return; e.preventDefault(); if (demo.drive) return; if (document.activeElement) document.activeElement.blur();
    if (!e.repeat) press.add(k); keys.add(k); });
  addEventListener('keyup',
    e => { keys.delete(map[e.code]); if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.delete('u');
      if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.delete('n'); });
      addEventListener('blur', () => keys.clear());
  // ── ปุ่มบนจอ (โทรศัพท์และแท็บเล็ต) ──
  /* แสดงเมื่อเครื่องใช้นิ้วเป็นหลัก กดคีย์บอร์ดเมื่อไรปุ่มจะหาย และกลับมาเมื่อแตะจออีกครั้ง คอมที่ใช้เมาส์จึงไม่เห็นปุ่มเลย */
  const coarse = matchMedia('(pointer:coarse)'), upright = matchMedia('(orientation:portrait)'), touching = () => document.body.classList.contains('touch'),
    watch = (q, f) => q.addEventListener ? q.addEventListener('change', f) : q.addListener(f),
    setTouch = on => { if (touching() === on) return; document.body.classList.toggle('touch', on); keys.clear(); W.refresh(); size(); };
  // ตั้งค่าเองในหน้าหยุดพัก: pad = ปุ่มบนจอ auto/on/off, gfx = ภาพ auto/high/low
  const view = { pad: 'auto', gfx: 'auto' };
  try { const v = JSON.parse(localStorage.getItem('linlin-view')) || {}; if (['on', 'off'].includes(v.pad)) view.pad = v.pad;
    if (['high', 'low'].includes(v.gfx)) view.gfx = v.gfx; } catch (e) { }
  let finger = coarse.matches;
  const applyPad = () => setTouch(view.pad === 'on' || view.pad === 'auto' && finger), byFinger = on => { finger = on; applyPad(); };
  watch(coarse, () => byFinger(coarse.matches)); addEventListener('keydown', e => { if (map[e.code]) { typed = true; byFinger(false); } }, true);
  addEventListener('contextmenu', e => { if (touching()) e.preventDefault(); });
  // จอสัมผัสที่ต่อกับคอม (เช่น กระดานหน้าห้อง): ไม่ขึ้นปุ่มเอง แต่บอกว่าเปิดได้ที่ไหน
  let typed = false, told = false;
  addEventListener('pointerdown',
    e => { if (e.pointerType !== 'touch') return;
      if (coarse.matches) byFinger(true); else if (!typed && !told && !touching() && !ui.screen && !ui.talking) { told = true; ui.toast(Content.padHow, 5); } },
    true);
  const syncOpts = () => document.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', view[b.dataset.set] === b.dataset.v));
  document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { view[b.dataset.set] = b.dataset.v;
    try { localStorage.setItem('linlin-view', JSON.stringify(view)); } catch (e) { }
    if (b.dataset.set === 'gfx') { slowF = 0; quality(view.gfx === 'low' ? 2 : 0); } else applyPad(); syncOpts(); });
  /* ห้ามซูมหน้าเว็บด้วยนิ้ว ไม่ว่าจะเปิดปุ่มบนจอหรือไม่ (บางเบราว์เซอร์ไม่ฟัง user-scalable=no)
     finger1 = แตะครั้งล่าสุดด้วยนิ้ว; การซูมด้วยแทร็กแพดหรือ Ctrl + บนคอมยังใช้ได้ */
  let finger1 = coarse.matches; addEventListener('pointerdown', e => { finger1 = e.pointerType === 'touch'; }, true);
  addEventListener('touchstart', () => { finger1 = true; }, { capture: true, passive: true });
  addEventListener('wheel', e => { if (e.ctrlKey) finger1 = false; }, { capture: true, passive: true });
  for (const k of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(k, e => { if (finger1) e.preventDefault(); }, { passive: false });
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  document.addEventListener('dblclick', e => { if (finger1) e.preventDefault(); });
  let tapT = 0;
  document.addEventListener('touchend',
    e => { const t = e.target.closest ? e.target.closest('button:not([data-k]),input,#talk,#explain,.screen,#who,#bar,#dev') : 0;
      if (!t && e.timeStamp - tapT < 350 && e.cancelable) e.preventDefault(); tapT = e.timeStamp; },
    { passive: false });
  /* ถ้ายังถูกซูมอยู่ดี: ย่อและเลื่อนทั้งเกมกลับมาพอดีจอเอง (fit) โดยไม่รอเบราว์เซอร์ พร้อมขอให้เบราว์เซอร์ย่อกลับ 1 ครั้ง
     ถ้าวัดแล้วยังไม่พอดี จึงขึ้นปุ่มโหลดใหม่ ซึ่งอยู่นอก body เพื่อไม่ให้ถูกย่อไปด้วย */
  const vv = window.visualViewport, meta = document.querySelector('meta[name=viewport]'), META = meta.content, zb = $('zoomed');
  document.documentElement.append(zb);
  let mine = false, fixT = 0; const fit = () => {
    if (!vv) return; const s = vv.scale, b = document.body.style;
    if (s < 1.01) { if (mine) { mine = false; clearTimeout(fixT); meta.content = META; b.transform = b.transformOrigin = ''; zb.hidden = true; } return; }
    if (!mine) { if (!finger1) return; mine = true; meta.content = META.replace('initial-scale=1', 'initial-scale=1.001,minimum-scale=1');
      fixT = setTimeout(() => { meta.content = META; fixT = setTimeout(check, 400); }, 250); }
    b.transformOrigin = '0 0'; b.transform = `translate(${vv.pageLeft}px,${vv.pageTop}px) scale(${1 / s})`; if (!zb.hidden) check();
  },
    check = () => { if (!mine) return; const r = document.body.getBoundingClientRect(), far = (a, b) => Math.abs(a - b) > vv.width * .04;
      zb.hidden = !(far(r.left, vv.offsetLeft) || far(r.top, vv.offsetTop) || far(r.width, vv.width));
      if (!zb.hidden) { zb.style.left = vv.offsetLeft + vv.width / 2 + 'px'; zb.style.top = vv.offsetTop + vv.height / 2 + 'px';
        zb.style.transform = `translate(-50%,-50%) scale(${1 / vv.scale})`; } };
  // บางเครื่องแจ้งขนาดจอช้าหลังหมุน เข้าออกเต็มจอ หรือแถบเบราว์เซอร์เลื่อน จึงวัดซ้ำอีกครั้งหลังนิ่งแล้ว
  const again = () => [80, 400,
    1000].forEach(ms => setTimeout(() => { if (!mine && (!vv || vv.scale < 1.01) && (scrollX || scrollY)) scrollTo(0, 0); fit();
      if (sized !== measure()) size(); },
    ms));
  if (vv) { vv.addEventListener('resize', () => { fit(); again(); }); vv.addEventListener('scroll', fit); }
  for (const k of ['orientationchange', 'pageshow']) addEventListener(k, again);
  for (const k of ['fullscreenchange', 'webkitfullscreenchange', 'visibilitychange']) document.addEventListener(k, again);
  const hold = (e, b) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } },
    padB = k => document.querySelector(`#pad [data-k=${k}]`),
    down = (k, on) => { if (demo.drive) return; if (on && !keys.has(k)) press.add(k); on ? keys.add(k) : keys.delete(k); padB(k).classList.toggle('on', on); };
  for (const k of ['e', 'd', 'a', 'j']) { const b = padB(k); b.onpointerdown = e => { hold(e, b); down(k, true); };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => down(k, false); }
  // ปุ่มเดินเป็นแถบเดียว เลื่อนนิ้วสลับซ้ายขวาได้โดยไม่ต้องยก
  { const mv = document.querySelector('#pad .mv'); let on = false;
    const go = e => { const l = padB('l').getBoundingClientRect(), r = padB('r').getBoundingClientRect(), left = e.clientX < (l.right + r.left) / 2;
      down('l', left); down('r', !left); };
    mv.onpointerdown = e => { hold(e, mv); on = true; go(e); }; mv.onpointermove = e => { if (on) go(e); };
    mv.onpointerup = mv.onpointercancel = mv.onlostpointercapture = () => { on = false; down('l', false); down('r', false); }; }
  // ก้านเดินทุกทิศของโหมดศึกพายุดาว: วางนิ้วตรงไหนในวงก็ได้ ทิศ = นิ้วห่างจากกลางวง
  { const sk = $('stick'), nub = sk.firstElementChild; let on = false;
    const go = e => {
      const b = sk.getBoundingClientRect(), r = b.width / 2, x = (e.clientX - b.left - r) / (r * .62), y = (e.clientY - b.top - r) / (r * .62),
        q = Math.max(1, Math.hypot(x, y));
      if (demo.drive) return; storm.stick = [x / q, y / q]; nub.style.transform = `translate(${x / q * 62}%,${y / q * 62}%)`; };
    sk.onpointerdown = e => { hold(e, sk); on = true; go(e); }; sk.onpointermove = e => { if (on) go(e); };
    sk.onpointerup = sk.onpointercancel = sk.onlostpointercapture = () => { if (!on) return; on = false; if (storm) storm.stick = null;
      nub.style.transform = ''; }; }
  // เปิดในแนวตั้ง: แนะนำแนวนอนก่อน แต่เลือกเล่นแนวตั้งต่อได้ และไม่ถามซ้ำจนกว่าจะปิดหน้าเกม
  const B0 = document.body.classList, asked = () => touching() && upright.matches && !B0.contains('upok');
  try { if (sessionStorage.getItem('linlin-upright')) B0.add('upok'); } catch (e) { }
  $('upBtn').onclick = () => { B0.add('upok'); try { sessionStorage.setItem('linlin-upright', 1); } catch (e) { } };
  const full = () => { const d = document, el = d.documentElement; if (d.fullscreenElement) { d.exitFullscreen(); return; }
    const f = el.requestFullscreen || el.webkitRequestFullscreen; if (!f) return;
    Promise.resolve(f.call(el)).then(() => !(upright.matches && B0.contains('upok')) && screen.orientation && screen.orientation.lock &&
      screen.orientation.lock('landscape')).catch(() => { }); };
  document.querySelectorAll('#fs,.fs').forEach(b => { b.onclick = full;
    if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) b.remove(); });
  const project = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam), b = $('stage');
    return [(v.x + 1) / 2 * b.clientWidth, (1 - v.y) / 2 * b.clientHeight]; };
  const L = [0, makeLevel1, makeLevel2, makeLevel3, makeLevel4, makeLevel5][LEVEL]({ scene, W, P, fx: fx0, mons, ui, topAt, keys, project, epic }),
    pause = on => { if (L.over) return; Sound.play('click'); $('restart').hidden = !!(L.hunt || L.train); ui.open(on ? 'pause' : null); keys.clear();
      press.clear(); };
  /* เสียหัวใจ 1 ดวง (หัวใจเกราะรับแทนก่อน) ถ้าหมดให้กลับจุดพัก */
  const harm = () => { if (P.arm) P.arm = 0; else P.hp--; ui.hp(P.hp, P.arm); if (P.hp <= 0) L.faint(); };
  /* โดนโจมตีจากตำแหน่ง x: เสียหัวใจ แล้วไม่โดนซ้ำ 1.5 วินาที */
  const hurt = x => { if (P.inv > 0 || L.down > 0) return; P.hurt = .35; P.kn = 1.6; P.inv = P.fade = 1.5; P.di = false; P.vx = (x > P.x ? -1 : 1) * 5;
    P.vy = 4;
    P.hold = 0; P.charging = false; fx.hurt(P.x, P.y); harm(); };
  /* หนามผลึก: กลิ้งทะลุไม่ได้ ต้องพุ่งผ่านตอนหนามหด (P.di = อมตะเพราะกำลังกลิ้ง ไม่นับ) โดนแล้วกระเด็นกลับทางเดิม */
  const thorns = () => {
    for (const b of W.beds) if (b.hot && Math.abs(P.x - b.x) < b.w + .3 && P.y < 1.4 && !(P.inv > .46 || P.inv > 0 && !P.di) && L.down <= 0) { P.inv = 0;
      P.dodge = 0; hurt(P.x + P.face * .1); L.miss('thorn'); } };
  const calm = (m, n, big) => { if (m.st === 'pure') return; const gy = topAt(m.x, m.y0), y = gy + .7 + m.fly + m.alt; if (m.st === 'rest') m.left = m.tm;
    m.hp -= n; m.st = 'hurt'; m.tm = .35; fx.hit(m.x, y, P.face, big); stop = big ? .09 : .05;
    m.x = air(m, cl(m.x + P.face * .3, Math.min(m.lo, m.x), Math.max(m.hi, m.x))); if (m.hp <= 0) { m.st = 'pure'; fx.purify(m.x, gy); L.onPure(); } };
  // ── ศัตรู ──
  // ตัวที่บินได้ไปถึง x นี้ได้แค่ไหนโดยไม่ทะลุแท่นหรือเนิน (fly.js)
  const air = (m, x) => m.fly ? Fly.move(World, topAt(m.x, m.y0), m.x, x) : x;
  // เห็ด: เดินเข้าหาแล้วปล่อยคลื่นเสียงไปตามพื้น / ผึ้ง: บินสูง โฉบ 2 ครั้งแล้วมึน / เห็ดหัวหน้า: โล่กันด้านหน้า พุ่งชนแล้วเหนื่อย
  /* จัดคิวไม่ให้แออัด: ศัตรูที่ยังสู้ได้ออกมาพร้อมกันไม่เกิน 2 ตัวต่อจอ (เห็ดหัวหน้านับเป็น 2 จึงสู้ตัวต่อตัว)
     ปกติออกมาก่อนเข้าจอ ถ้าคิวเต็มจะรอจนช่วยตัวก่อนหน้าเสร็จแล้วค่อยโผล่ */
  const cost = m => m.id === 'chief' ? 2 : 1; function roster() {
    const E = Math.max(9, 5 * cam.aspect), live = mons.filter(m => !m.extra && m.st !== 'pure' && m.id !== 'gift');
    let n = 0; // กล่องปลอมวางอยู่ตลอด ไม่เข้าคิว
    for (const m of live) if (m.up) { if (Math.abs(m.x - cx) > E + 1.5 || Math.abs(P.y - m.y0) > 7) m.up = false; else n += cost(m); }
    for (const m of live.filter(m => !m.up && Math.abs(m.home - cx) < E &&
      Math.abs(P.y - m.y0) < 7).sort((a, b) => Math.abs(a.home - P.x) - Math.abs(b.home - P.x) ||
      a.i - b.i)) {
      if (n + cost(m) > 2) continue; n += cost(m); const x = Math.abs(m.home - P.x) > 2.5 ? m.home : P.x > (m.lo + m.hi) / 2 ? m.lo : m.hi;
      Object.assign(m, { up: true, awake: false, pop: 0, x: m.fly ? Fly.move(World, topAt(m.home, m.y0), m.home, x) : x, st: 'idle', tm: .8, alt: 0 });
      if (Math.abs(x - cx) < E * .8) { fx0.land(x, topAt(x, m.y0), true); Sound.play('curse'); } }
  }
  const waves = [], WARN = .7, ready = () => mons.filter(m => m.st === 'warn' || m.st === 'attack').length < 2; // โจมตีพร้อมกันไม่เกิน 2 ตัว
  const toot = m => { const g = G(scene, m.x + m.dir * .5, topAt(m.x, m.y0), 0);
    [['#ff5a72', .58], ['#ffd23f', .38], ['#5fc8ff', .19]].forEach(([c, r]) => Clay.tor(g, r, .085, Clay.mat(c, { glow: .4 }), 0, 0, 0, 0, 0, 0, Math.PI));
    waves.push({ g, x: m.x + m.dir * .5, dir: m.dir, gy: topAt(m.x, m.y0), lo: m.lo - 3, hi: m.hi + 3, life: 1.2 }); },
    clearWaves = () => { waves.forEach(w => scene.remove(w.g)); waves.length = 0; };
  const waveStep = (dt, t) => {
    for (let i = waves.length - 1; i >= 0; i--) { const w = waves[i]; w.x += w.dir * 5.8 * dt; w.life -= dt; w.g.position.x = w.x;
      w.g.scale.setScalar(Math.min(1, w.life * 5) * (1 + S(t * 20) * .07) + .001);
      if (Math.abs(w.x - P.x) < .5 && P.y - w.gy < .65 && P.y - w.gy > -.4) hurt(w.x);
      if (w.life <= 0 || w.x < w.lo || w.x > w.hi || Math.abs(topAt(w.x, w.gy) - w.gy) > .05) { scene.remove(w.g); waves.splice(i, 1); } } };
  function mind(m, dt, t, d, gy) {
    const to = d > 0 ? -1 : 1, far = Math.abs(d), spot = far < 7 && topAt(P.x) > -9 && Math.abs(P.y - gy) < 3.4 && P.x > m.lo - 3 && P.x < m.hi + 3,
      sees = m.awake = spot && (m.awake || P.ground), bee = m.id === 'bee', chief = m.id === 'chief',
      go = v => { const x = cl(m.x + v * dt, Math.min(m.lo, m.x), Math.max(m.hi, m.x)), to = air(m, x); if (to !== x && !sees) m.dir = -m.dir; m.x = to; },
      set = (s, k) => { m.st = s; m.tm = k; };
    if (m.st === 'idle') {
      m.dives = 0; if (bee) m.alt += (1.35 - m.alt) * Math.min(1, dt * 4);
      if (!sees) { if (m.x > Math.min(m.home + 1.6, m.hi - .05)) m.dir = -1; if (m.x < Math.max(m.home - 1.6, m.lo + .05)) m.dir = 1; go(m.dir * .9); return; }
      if (chief) { if (m.dir !== to && (m.turn += dt) > .8) { m.dir = to; m.turn = 0; } } else m.dir = to;
      if (far > (bee ? 2.8 : 2.4)) go(m.dir * (chief ? 1.3 : 1.8));
      if (m.tm < 0 && m.dir === to && far < (bee ? 4.4 : 5) && ready()) { set('warn', WARN); fx.warn(m.x, gy); }
    } else if (m.st === 'warn') {
      if (m.tm < 0) { set('attack', bee ? .62 : chief ? .75 : .5); if (!chief) m.dir = to;
        if (bee) { m.from = m.x; m.goal = cl(P.x + m.dir * 1.5, m.lo - 2, m.hi + 2); if (topAt(m.goal, m.y0) !== gy) m.goal = cl(m.goal, m.lo, m.hi);
          m.goal = air(m, m.goal); m.a0 = m.alt; Sound.play('buzz'); } else { Sound.play('horn'); if (!chief) toot(m); } }
    } else if (m.st === 'attack') {
      if (bee) { const k = cl(1 - m.tm / .62, 0, 1); m.x = m.from + (m.goal - m.from) * k; m.alt = 1.35 * (2 * k - 1) ** 2;
        if (far < .85 && m.alt < .7 && P.y - gy < 1.5) hurt(m.x); }
      if (chief) { go(m.dir * 5.4); if (far < (1.25) && P.y - gy < (1.7)) hurt(m.x); }
      if (m.tm < 0) {
        if (bee && ++m.dives < 2) { set('warn', .5);
          fx.warn(m.x, gy); } else if (bee || chief) { set('rest', chief ? 1.6 : 1.9); Sound.play('stun'); } else set('idle', 1.3); }
    } else if (m.st === 'rest') { if (bee) m.alt += (0 - m.alt) * Math.min(1, dt * 8);
      if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx0.charge(m.x, gy + (chief ? 2.3 : 1.9), 1); if (m.tm < 0) set('idle', .6); }
    else if (m.st === 'hurt') { if (bee) m.alt += (0 - m.alt) * Math.min(1, dt * 8);
      if (m.tm < 0) { if (bee || m.left > .2) set('rest', Math.max(m.left || 0, .5)); else set('idle', .5); m.left = 0; } }
  }
  /* ศัตรูด่าน 2
     เยลลี่หน้ากาก: ทำเป็นมิตร เผยหน้าจริง (เตือน) แล้วกระโดดทับจุดที่ผู้เล่นยืน ให้กลิ้งลอดใต้ตัว แล้วตีตอนมันแบน
     ลูกอมล่อใจ: ลอยห้อยหัวใจปลอม พอเข้าใกล้ทิ้งตัวกลิ้งไปตามพื้น ให้กระโดดข้าม แล้วตีตอนมึน
     หน้ากากจอมหลอก: ลอยสูง โฉบลงมาครั้งเดียว ให้กลิ้งหลบ แล้วตีตอนมึน (ซ้อมก่อนเจอหน้ากากโฉบของบอสรอบ 3) */
  const HOP = .8, ROLL = 7, DIVE = .66, DIG = 1.25,
    near2 = (m, d, gy) => !P.swim && Math.abs(d) < 7 && Math.abs(P.y - gy) < 3.4 && P.x > m.lo - 3.5 && P.x < m.hi + 3.5,
    set2 = (m, s, k) => { m.st = s; m.tm = k; };
  const reachTo = (m, gy, x) => { x = cl(x, m.lo - 2.6, m.hi + 2.6); if (topAt(x, m.y0) !== gy) x = cl(x, m.lo, m.hi);
    return Fly.move(World, gy, m.x, x, .75); };
  const dizzy = (m, gy, t, dt, s) => { if (Math.floor(t * 5) !== Math.floor((t - dt) * 5)) fx0.charge(m.x, gy + 1.7, 1); if (m.tm < 0) set2(m, 'idle', s); };
  const stroll = (m, dt, d, sees, v, stay) => { const w = v2 => { m.x = air(m, cl(m.x + v2 * dt, Math.min(m.lo, m.x), Math.max(m.hi, m.x))); };
    if (!sees) { if (m.x > Math.min(m.home + 1.6, m.hi - .05)) m.dir = -1; if (m.x < Math.max(m.home - 1.6, m.lo + .05)) m.dir = 1; w(m.dir * .8); return; }
    m.dir = d > 0 ? -1 : 1; if (Math.abs(d) > stay) w(m.dir * v); };
  const BRAIN = {
    /* ศัตรูด่าน 4
       ค้างคาวกุญแจ: โฉบลงมาครั้งเดียวแบบเดียวกับหน้ากากจอมหลอก ให้กลิ้งหลบ แล้วตีตอนมึน
       ตุ่นก๊อปปี้: มุดดินตามเท้าผู้เล่น แล้วหยุดสั่นเตือนก่อนโผล่ ให้เดินหนี แล้วตีตอนโผล่ (ใต้ดินตีไม่เข้า)
       แมงมุมดักสาย: ห้อยสูงตามผู้เล่น สั่นเตือนแล้วหย่อนลงมา ให้เดินออก แล้วตีตอนอยู่บนพื้น (slow = ตัวแรก หย่อนช้าให้หัดหลบ) */
    bat: (...a) => BRAIN.mask(...a),
    mole(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground), down = m.st === 'attack' && !m.out;
      m.alt += ((down ? -1.7 : 0) - m.alt) * Math.min(1, dt * (m.out ? 22 : 9));
      if (m.st === 'idle') { m.out = false; stroll(m, dt, d, sees, 1.4, 3);
        if (sees && m.tm < 0 && Math.abs(d) < 5.2 && ready()) { set2(m, 'warn', .5); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') { if (m.tm < 0) { set2(m, 'attack', DIG); m.out = false; m.from = m.x; m.goal = m.x; Sound.play('drop'); } }
      else if (m.st === 'attack') { const k = 1 - m.tm / DIG;
        if (!m.out) {
          if (k < .55) { m.goal = reachTo(m, gy, P.x); m.x += cl(m.goal - m.x, -7.5 * dt, 7.5 * dt);
            m.told = false; } else if (!m.told) { m.told = true; fx.warn(m.x, gy); }
          if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) fx0.step(m.x, gy, m.dir);
          if (m.tm < 0) { m.out = true; m.tm = .3; fx0.land(m.x, gy, true); Sound.play('thud');
            if (Math.abs(m.x - P.x) < 1 && P.y - gy < 1.3) hurt(m.x); } }
        else if (m.tm < 0) { set2(m, 'rest', 1.9); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .8);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
    },
    spider(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground), low = ['attack', 'rest', 'hurt'].includes(m.st);
      if (m.st !== 'attack') m.alt += ((low ? 0 : 2.5) - m.alt) * Math.min(1, dt * 5);
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.7, .6);
        if (sees && m.tm < 0 && Math.abs(d) < 3.4 && m.alt > 2 && ready()) { set2(m, 'warn', m.slow ? 1.6 : WARN); m.goal = reachTo(m, gy, P.x);
          fx.warn(m.goal, gy); } }
      else if (m.st === 'warn') { m.x += (m.goal - m.x) * Math.min(1, dt * 9);
        if (m.tm < 0) { set2(m, 'attack', m.slow ? .5 : .26); m.a0 = m.alt; Sound.play('swing'); } }
      else if (m.st === 'attack') { const k = cl(1 - m.tm / (m.slow ? .5 : .26), 0, 1); m.alt = m.a0 * (1 - k * k);
        if (m.tm < 0) { m.alt = 0; fx0.land(m.x, gy, true); Sound.play('thud'); if (Math.abs(m.x - P.x) < 1 && P.y - gy < 1.2) hurt(m.x); set2(m, 'rest', 2);
          Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .8);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
    },
    jelly(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground), flat = m.st === 'rest' ? .5 : m.st === 'warn' ? .8 + S(t * 40) * .04 : 1;
      m.root.scale.y += (flat * m.root.scale.x - m.root.scale.y) * Math.min(1, dt * 14);
      if (m.st !== 'attack') m.alt += (0 - m.alt) * Math.min(1, dt * 12);
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.5, 2.6);
        if (sees && m.tm < 0 && Math.abs(d) < 5 && ready()) { set2(m, 'warn', WARN); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') {
        if (m.tm < 0) { set2(m, 'attack', HOP); m.dir = d > 0 ? -1 : 1; m.from = m.x; m.goal = reachTo(m, gy, P.x); fx.warn(m.goal, gy); Sound.play('jump'); } }
      else if (m.st === 'attack') { const k = cl(1 - m.tm / HOP, 0, 1); m.x = m.from + (m.goal - m.from) * k; m.alt = 2.7 * 4 * k * (1 - k);
        if (m.tm < 0) { m.alt = 0; fx0.land(m.x, gy, true); Sound.play('thud'); if (Math.abs(m.x - P.x) < 1.15 && P.y - gy < 1) hurt(m.x);
          set2(m, 'rest', 1.9); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .7);
      else if (m.st === 'hurt' && m.tm < 0) { if (m.left > .2) set2(m, 'rest', m.left); else set2(m, 'idle', .3); m.left = 0; }
    },
    candy(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground), low = ['attack', 'rest', 'hurt'].includes(m.st);
      m.alt += ((low ? -.62 : .5 + S(t * 2.2) * .12) - m.alt) * Math.min(1, dt * (low ? 14 : 5));
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.4, 3.2);
        if (sees && m.tm < 0 && Math.abs(d) < 5.4 && ready()) { set2(m, 'warn', WARN); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') {
        if (m.tm < 0) { m.dir = d > 0 ? -1 : 1; m.from = m.x; m.goal = reachTo(m, gy, m.x + m.dir * 7.5); m.dur = Math.max(.3, Math.abs(m.goal - m.x) / ROLL);
          /* เร็วคงที่ ไม่งั้นระยะสั้นจะกลิ้งช้าค้างใต้ตัวจนกระโดดข้ามไม่พ้น */ set2(m, 'attack', m.dur); Sound.play('roll'); } }
      else if (m.st === 'attack') { const k = cl(1 - m.tm / m.dur, 0, 1); m.x = m.from + (m.goal - m.from) * k;
        if (Math.abs(m.x - P.x) < .75 && P.y - gy < .8 && k > .06) hurt(m.x); if (m.tm < 0) { set2(m, 'rest', 1.9); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .8);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
    },
    mask(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground);
      if (m.st !== 'attack') m.alt += ((['rest', 'hurt'].includes(m.st) ? -.3 : 1.35) - m.alt) * Math.min(1, dt * (m.st === 'idle' ? 4 : 9));
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.6, 2.8);
        if (sees && m.tm < 0 && Math.abs(d) < 4.6 && ready()) { set2(m, 'warn', WARN); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') {
        if (m.tm < 0) { m.dir = d > 0 ? -1 : 1; m.from = m.x; m.goal = reachTo(m, gy, P.x + m.dir * 1.6); set2(m, 'attack', DIVE); Sound.play('buzz'); } }
      else if (m.st === 'attack') { const k = cl(1 - m.tm / DIVE, 0, 1); m.x = m.from + (m.goal - m.from) * k; m.alt = 1.35 - 1.45 * S(k * Math.PI);
        if (Math.abs(m.x - P.x) < .8 && m.alt < .6 && P.y - gy < 1.5) hurt(m.x); if (m.tm < 0) { set2(m, 'rest', 1.9); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .8);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
    },
    /* ศัตรูด่าน 3
       ปลาคันเบ็ด: เหวี่ยงจดหมายล่อออกไปข้างหน้าครั้งเดียว โดนเฉพาะขาออก ให้กลิ้งลอดหรือกระโดดข้าม แล้วตีตอนสายพัน
       ปูซองจดหมาย: ปิดซองอยู่ตีไม่เข้า พุ่งมาหนีบ ให้กระโดดข้าม แล้วตีตอนซองเปิด (ดาวทะลุซองได้)
       กล่องรางวัลปลอม: อยู่นิ่งเหมือนกล่องของขวัญ เข้าใกล้แล้วสั่นเตือนครู่หนึ่งก่อนงับ ยิงดาวจากไกลปลอดภัย */
    angler(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground), L0 = m.cast || (m.cast = lure(m)); L0.g.visible = m.st === 'attack' && m.root.visible;
      m.lure.visible = !['attack', 'rest'].includes(m.st);
      if (m.st !== 'attack') m.alt += ((['rest', 'hurt'].includes(m.st) ? -.3 : .35) - m.alt) * Math.min(1, dt * 7);
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.5, 3);
        if (sees && m.tm < 0 && Math.abs(d) < 4.9 && ready()) { set2(m, 'warn', WARN); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') { if (m.tm < 0) { m.dir = d > 0 ? -1 : 1; m.from = m.x; set2(m, 'attack', CAST); Sound.play('swing'); } }
      else if (m.st === 'attack') {
        const k = cl(1 - m.tm / CAST, 0, 1), out = Math.min(1, k / .62), x = m.x + m.dir * (.5 + 5.6 * (k < .62 ? out : 1 - (k - .62) / .38)),
          y = gy + .95 + (1 - out) * 1.2 + (k > .62 ? .5 : 0);
        L0.set(m.x + m.dir * .45, gy + m.alt + 1.9, x, y, t); if (k < .62 && k > .04 && Math.abs(x - P.x) < .6 && P.y - gy < 1.35) hurt(x);
        if (m.tm < 0) { set2(m, 'rest', 1.9); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .8);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
    },
    crab(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground);
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.7, 3);
        if (sees && m.tm < 0 && Math.abs(d) < 5.4 && ready()) { set2(m, 'warn', WARN); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') {
        if (m.tm < 0) { m.dir = d > 0 ? -1 : 1; m.from = m.x; m.goal = reachTo(m, gy, m.x + m.dir * 7.5); // ไม่พุ่งเข้าไปในทางดำน้ำ
          if (m.x > World.AT.pop && m.goal < World.AT.pop + .5) m.goal = World.AT.pop + .5; m.dur = Math.max(.3, Math.abs(m.goal - m.x) / ROLL);
          set2(m, 'attack', m.dur); Sound.play('roll'); } }
      else if (m.st === 'attack') { const k = cl(1 - m.tm / m.dur, 0, 1); m.x = m.from + (m.goal - m.from) * k;
        if (Math.abs(m.x - P.x) < .8 && P.y - gy < .85 && k > .06) hurt(m.x);
        if (m.tm < 0) { set2(m, 'rest', 2); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .8);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
    },
    gift(m, dt, t, d, gy) { const far = Math.abs(d), on = Math.abs(P.y - gy) < 1.4; m.up = true;
      if (m.st === 'idle') { m.dir = d > 0 ? -1 : 1; if (m.tm < 0 && far < 1.7 && on) { set2(m, 'warn', .5); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') { if (m.tm < 0) { set2(m, 'attack', .35); Sound.play('block'); if (far < 1.75 && on) hurt(m.x); } }
      else if (m.st === 'attack') { if (m.tm < 0) { set2(m, 'rest', 2.1); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, 1.2);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .8)); m.left = 0; }
    }
  };
  /* ศัตรูด่าน 5
     เมฆส่งต่อ: ปาจดหมายโค้งใส่จุดที่ผู้เล่นยืน (วงแดง) ให้เดินหนี แล้วตีตอนพัก; ปล่อยไว้นานจะแยกร่าง ปาทีละ 2 ฉบับ
     นกฮูกหลับตา: พุ่งชนไปข้างหน้าโดยไม่มอง ให้กลิ้งหลบหรือกระโดดข้าม แล้วตีตอนมึน */
  Object.assign(BRAIN, {
    cloud(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground), mail = m.mail || (m.mail = [0, 1].map(() => { const g = G(scene);
        Cast.envelope(g, .7, 0, 0, 0); g.visible = false; return { g, x: 0 }; }));
      m.long = sees && !m.extra ? (m.long || 0) + dt : Math.max(0, (m.long || 0) - dt);
      if (m.long > 9 && !m.twin && m.st === 'idle') { m.twin = Cast.make('cloud'); scene.add(m.twin.root); fx0.djump(m.x, gy + 1); Sound.play('spread'); }
      if (m.twin) { const o = m.twin.root; o.visible = m.root.visible; o.scale.copy(m.root.scale).multiplyScalar(.8);
        o.position.set(m.x + (m.x > (m.lo + m.hi) / 2 ? -1.15 : 1.15), gy + m.alt + .25, m.z - .5); o.rotation.y = m.yaw || 0;
        m.twin.tick(t + 2, m.st === 'rest' ? 'hurt' : m.st); }
      if (m.st !== 'attack') { mail.forEach(q => q.g.visible = false);
        m.alt += ((['rest', 'hurt'].includes(m.st) ? -.35 : .15) - m.alt) * Math.min(1, dt * 7); }
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.3, 3.4);
        if (sees && m.tm < 0 && Math.abs(d) < 5.8 && ready()) { set2(m, 'warn', WARN); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') { if (m.tm < 0) { set2(m, 'attack', MAIL); m.dir = d > 0 ? -1 : 1; m.from = m.x;
        mail.forEach((q, i) => { q.on = !i || !!m.twin; q.x = i ? P.x + (P.x > m.x ? 2.3 : -2.3) : P.x; if (topAt(q.x, gy) !== gy) q.on = q.on && !i;
          if (q.on) fx.warn(q.x, gy); });
        Sound.play('swing'); } }
      else if (m.st === 'attack') { const k = cl(1 - m.tm / MAIL, 0, 1);
        mail.forEach(q => { q.g.visible = q.on && m.root.visible;
          q.g.position.set(m.from + (q.x - m.from) * k, gy + 1.2 * (1 - k) + .3 + 2.3 * 4 * k * (1 - k), .15); q.g.rotation.z = k * 9 * -m.dir;
          if (q.on && k > .86 && Math.abs(q.x - P.x) < .85 && P.y - gy < 1.1) hurt(q.x); });
        if (m.tm < 0) { mail.forEach(q => { if (q.on) fx0.land(q.x, gy); }); set2(m, 'rest', 2); Sound.play('thud'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .9);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
      if (m.st === 'pure' && m.twin) { scene.remove(m.twin.root); m.twin = null; m.long = 0; }
    },
    owl(m, dt, t, d, gy) {
      const sees = m.awake = near2(m, d, gy) && (m.awake || P.ground);
      if (m.st === 'idle') { stroll(m, dt, d, sees, 1.5, 3.4);
        if (sees && m.tm < 0 && Math.abs(d) < 5.6 && ready()) { set2(m, 'warn', WARN); fx.warn(m.x, gy); } }
      else if (m.st === 'warn') { m.dir = d > 0 ? -1 : 1; if (m.tm < 0) { m.from = m.x; m.goal = reachTo(m, gy, m.x + m.dir * 7.5);
        m.dur = Math.max(.3, Math.abs(m.goal - m.x) / 8.5); set2(m, 'attack', m.dur); Sound.play('roll'); } }
      else if (m.st === 'attack') { const k = cl(1 - m.tm / m.dur, 0, 1); m.x = m.from + (m.goal - m.from) * k;
        if (Math.floor(t * 12) !== Math.floor((t - dt) * 12)) fx0.step(m.x, gy, m.dir);
        if (Math.abs(m.x - P.x) < .8 && P.y - gy < 1 && k > .06) hurt(m.x);
        if (m.tm < 0) { fx0.land(m.x, gy, true); set2(m, 'rest', 2.1); Sound.play('stun'); } }
      else if (m.st === 'rest') dizzy(m, gy, t, dt, .8);
      else if (m.st === 'hurt' && m.tm < 0) { set2(m, 'rest', Math.max(m.left || 0, .5)); m.left = 0; }
    }
  });
  const MAIL = .95;
  // จดหมายล่อของปลาคันเบ็ดกับสายเบ็ด
  const CAST = .95,
    lure = () => { const g = G(scene), e = Cast.envelope(g, .75, 0, 0, 0), ln = Clay.put(g, new T.CylinderGeometry(.02, .02, 1, 6), '#ffffff', 0, 0, 0);
      ln.castShadow = false;
    Clay.tube(e, [[0, -.25, .1], [0, -.6, .1], [-.2, -.82, .1], [-.45, -.7, .1], [-.46, -.45, .1]], .07, '#ffc02e');
    Clay.glow(e, 1.8, '#ffe066', 0, 0, -.2, .5);
    return { g,
      set(x0, y0, x, y, t) { e.position.set(x, y, .15); e.rotation.z = S(t * 20) * .25; const dx = x - x0, dy = y - y0;
        ln.position.set(x0 + dx / 2, y0 + dy / 2, .1);
      ln.scale.y = Math.hypot(dx, dy); ln.rotation.z = Math.atan2(dy, dx) - Math.PI / 2; } }; };
  // โล่ของเห็ดหัวหน้ากันการฟาดจากด้านหน้า ยกเว้นตอนเหนื่อย; ปูปิดซองกันทุกด้าน; ดาวทะลุโล่ได้
  const guarded = m => m.st !== 'rest' && m.st !== 'hurt' && (
    m.id === 'crab' || m.id === 'mole' && m.st === 'attack' && !m.out || m.id === 'chief' && (P.x - m.x) * m.dir > 0);
  let guardT = 0;
  L.clear = () => { clearWaves();
    mons.forEach(m => { if (m.cast) m.cast.g.visible = false; if (m.mail) m.mail.forEach(q => q.g.visible = false); m.long = 0;
      if (m.twin) { scene.remove(m.twin.root); m.twin = null; }
      if (m.st !== 'pure') Object.assign(m, { st: 'idle', tm: 1, x: m.home, alt: 0, up: false }); }); };
  /* ข้างเนิน: ตรวจทุกเฟรมว่าตัวเกยเนินที่สูงกว่าเท้าไหม (ไม่ใช่แค่ตอนเริ่มแตะ ไม่งั้นเกยมุมแล้วเดินทะลุตกแมพ)
     เท้าใกล้ขอบบน = ดันขึ้นไปยืน; นอกนั้นดันออกมาข้างผนัง BODY = ระยะจากกลางตัวถึงผนัง */
  const BODY = .6, TOP = 1.5,
    cliff = (ox, oy, dir) => {
      for (const [a, b, h, low = -99] of World.grounds) { if (P.y + TOP <= low) continue;
        if (oy + TOP <= low + .05) { if (P.x > a && P.x < b) { P.y = low - TOP; P.vy = Math.min(0, P.vy); } continue; }
        if (h <= P.y + .3 || P.x + BODY <= a - .15 || P.x - BODY >= b + .15) continue;
    const left = ox <= a ? true : ox >= b ? false : P.x - a < b - P.x, s = left ? 1 : -1;
    if (P.vy <= 0 && h - P.y < .6 && dir === s && P.hurt <= 0) { P.x = left ? Math.max(P.x, a + .05) : Math.min(P.x, b - .05); P.y = h; P.vy = 0; return h; }
    P.x = left ? a - .15 - BODY : b + .15 + BODY; if (P.vx * s > 0) P.vx = 0; } return oy; };
  const inWater = x => World.gaps.some(([a, b, h = 0]) => x > a - 1 && x < b + 1 && World.base(P.y, P.x) === h);
  /* ดำน้ำในฟอง (ด่าน 3): กดกระโดดค้าง = ลอยขึ้น ปล่อย = จมลงช้า ๆ ท่าอื่นใช้ไม่ได้จนกว่าฟองจะแตก; P.sv = ความเร็วขึ้นลงในน้ำ */
  const swim = (dt, dir) => { const up = keys.has('j') && P.hurt <= 0; P.sv += cl((up ? 3.9 : -3.1) - P.sv, -dt * 18, dt * 16); P.vy = P.sv; P.jumps = 2;
    P.gl = false;
    P.vx += cl((P.hurt > 0 ? P.vx : dir * 4.5) - P.vx, -dt * 16, dt * 16); };
  function step(dt, t) {
    if (epic.hold > 0) { stop = Math.max(stop, epic.hold); epic.hold = 0; }
    if (stop > 0) { stop -= dt; fx.update(dt * .3); return; }
    // ระหว่างบทพูดหรือตอนล้ม ผู้เล่นหยุดและศัตรูไม่โจมตี
    const busy = !!ui.screen || ui.talking || L.down > 0; if (busy) { press.clear(); keys.clear(); P.hold = 0; P.charging = false; }
    { const s = !!World.swimAt && World.swimAt(P.x, P.y, P.vy);
      if (s !== !!P.swim) { P.swim = s; P.sv = s ? Math.max(-3, P.vy * .4) : 0; P.dodge = P.atk = P.shoot = 0; if (L.swim) L.swim(s); }
      // ขี่วาฬบิน (บอสด่าน 5): ท่าเดียวกับดำน้ำ แต่กดโจมตี (ค้างได้) = ยิงดาวทันที
      if (s && World.ride) { P.rs = Math.max(0, (P.rs || 0) - dt); P.face = 1;
        if (!L.act && (press.has('a') || keys.has('a')) && P.rs <= 0 && P.hurt <= 0) { P.rs = .3; P.shoot = .2; fx.shoot(P.x, P.y, 1); } }
      if (s && !L.act) { press.delete('a'); press.delete('d'); press.delete('j'); if (!World.ride) keys.delete('a'); else P.hold = 0; } }
    // ดันลำแสง (บอสด่าน 5): กดค้างหรือกดซ้ำก็ดันได้ ตัวยืนอยู่กับที่
    if (L.mash) { L.mash(press.has('a'), keys.has('a')); press.clear(); for (const k of keys) if (k !== 'a') keys.delete(k);
      P.vx = 0; P.hold = 0; P.charging = false; P.shoot = .2; P.face = 1; }
    // ฉากท่าใหญ่ (บอสด่าน 5): ด่านเป็นคนขยับตัวละครเอง ปุ่มที่กดส่งไปให้ด่านตัดสิน
    if (L.act) { Object.assign(L.act, { tap: press.has('a'), held: keys.has('a'), any: press.size > 0 }); press.clear();
      for (const k of keys) if (k !== 'a') keys.delete(k); P.vx = P.vy = P.hold = P.atk = P.dodge = P.shoot = P.hurt = 0; P.charging = false;
      P.face = L.act.face || 1;
      P.inv = Math.max(P.inv, .4); }
    if (press.has('e')) L.use = true; W.movePads(dt); { const q = World.pads[P.on]; if (q && q.dx) P.x += q.dx; if (q && q.dy) P.y += q.dy; } P.on = -1;
    guardT -= dt;
    const dir = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0);
    for (const k of ['dodge', 'dcd', 'hurt', 'kn', 'inv', 'comboT', 'coy', 'buf', 'shoot', 'fade']) P[k] = Math.max(0, P[k] - dt);
    if (P.atk > 0) P.atk -= dt; else P.kind = 0;
    // กลิ้งบนพื้นจบแล้วหยุดไว ไม่ไถลต่อ
    if (P.dodge > 0) P.rolling = true; else if (P.rolling) { P.rolling = false; if (P.ground) P.vx = dir * P.face > 0 ? P.face * 5.6 : 0; }
    if (press.has('j')) P.buf = .13;
    if (press.has('d') && P.dcd <= 0 && (P.ground || !P.ad)) {
      if (!P.ground) { P.ad = true; P.vy = 0; P.jumps = Math.max(1, P.jumps); } else P.rl = P.x < World.roll; P.di = P.inv < .46; P.dodge = .36; P.dcd = .7;
      P.inv = Math.max(P.inv, .46); P.hold = 0; P.atk = 0; if (dir) P.face = dir; fx.rollStart(P.x, P.y, P.face);
      if (mons.some(m => (m.st === 'attack' || m.st === 'warn' && m.tm < .2) && Math.abs(m.x - P.x) < 2.6)) { slow = .75; fx.perfect(P.x, P.y); } }
    if (press.has('a') && P.atk < .12 && P.shoot <= 0 && P.dodge <= 0) { P.combo = P.comboT > 0 ? P.combo % 3 + 1 : 1; P.dur = P.combo === 3 ? .52 : .34;
      P.atk = P.dur; P.kind = P.combo; P.comboT = P.dur + .38; P.slam = false; hit = new Set();
      const m = mons.filter(m => m.st !== 'pure' && (m.up || m.extra) && Math.abs(m.x - P.x) < 3 &&
        m.alt < 1).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
      if (m) P.face = m.x > P.x ? 1 : -1; P.vx = P.face * (P.combo === 3 ? 5 : 3); fx.slash(P.combo, P.x, P.y, P.face); }
    // กดโจมตีค้าง = ชาร์จดาว
    if (keys.has('a') && !L.act && P.dodge <= 0 && P.hurt <= 0 && !(P.swim && World.ride)) { const b = P.hold; P.hold += dt;
      if (P.hold > .45 && P.atk <= 0) { P.charging = true; const lv = P.hold > 1.15 ? 1 : 0; fx.charge(P.x - P.face * .25, P.y + 1.25, lv);
        if (b <= 1.15 && P.hold > 1.15) fx.ready(P.x - P.face * .25, P.y + 1.3); } } else {
      if (P.charging && P.hold > 1.15 && P.hurt <= 0) { P.shoot = .4; fx.shoot(P.x, P.y, P.face); P.vx = -P.face * 3; } P.hold = 0; P.charging = false; }
    const tv = P.hurt > 0 ? P.vx : dir * (P.charging ? 1.8 : 5.6), ac = P.ground ? (dir ? 34 : 42) : 24;
    if (P.dodge > 0) P.vx = P.face * 12; else if (P.atk > 0 || P.shoot > 0) P.vx *= Math.pow(.02, dt); else P.vx += cl(tv - P.vx, -ac * dt, ac * dt);
    if (dir && P.atk <= 0 && P.dodge <= 0 && P.shoot <= 0) P.face = dir;
    if (P.ground) { P.coy = .1; P.jumps = 0; P.ad = false; }
    // กระโดดครั้งที่สอง: ชดเชยให้ถึงความสูงเดิมเสมอ แม้กดรีบ (jt = เวลาตั้งแต่กระโดดครั้งแรก, jy = พื้นที่กระโดดขึ้นมา)
    P.jt = (P.jt || 0) + dt;
    if (P.buf > 0 && (P.coy > 0 || P.jumps < 2)) { const first = P.coy > 0; if (first) { P.jt = 0; P.jy = P.y; }
      P.vy = first ? 9.6 : P.jt < .5 && P.y >= P.jy ? Math.max(8.6, Math.sqrt(48 * Math.max(0, 3.35 - (P.y - P.jy)))) : 8.6; P.jumps = first ? 1 : 2;
      P.buf = P.coy = 0;
      P.ground = false; if (P.dodge > 0) { P.dodge = 0; P.vx = cl(P.vx, -6.5, 6.5); } first ? fx.jump(P.x, P.y) : fx.djump(P.x, P.y); }
    // ลำลม: ลอยอยู่ในลำลมแล้วกด Space ค้าง ลมจะยกตัวขึ้น และร่อนต่อได้เต็มเวลา
    const wd = !P.ground && P.dodge <= 0 && P.hurt <= 0 && keys.has('j') && W.winds.find(w => Math.abs(P.x - w.x) < w.r + .15 && P.y > w.y0 && P.y < w.y1 + .3);
    if (wd) { P.jumps = 2; P.gt = 1.3; P.ad = false; P.vy += (cl((wd.y1 - P.y) * 3, 0, 6) - P.vy) * Math.min(1, dt * 7); Sound.play('wind'); }
    if (P.ground) P.gt = 1.3; P.gl = !!wd || keys.has('j') && P.vy < 0 && !P.ground && P.jumps >= 2 && P.gt > 0; if (P.gl && !wd) P.gt -= dt;
    if (!keys.has('j') && P.vy > 4 && P.jumps === 1 && !P.bounced) P.vy = 4; if (P.vy < 0) P.bounced = false;
    if (P.dodge <= 0 && !wd) P.vy -= (P.gl ? 5 : 24) * dt;
    P.vy = Math.max(P.vy, P.gl ? -1.6 : -15);
    if (P.swim) swim(dt, dir); const ox = P.x; let oy = P.y; const was = P.ground, fv = P.vy; P.x = cl(P.x + P.vx * dt, World.minX, World.maxX); L.walls(ox);
    oy = cliff(ox, oy, dir);
    P.y += P.vy * dt; P.ground = false; if (P.swim) World.fit(P, ox, dir); const g = topAt(P.x);
    if (P.vy <= 0 && P.y <= g && oy >= g - .35) { P.y = g; P.vy = 0; P.ground = true;
      if ([-1.3, 1.3].every(d => topAt(P.x + d) > -9)) { P.safe = P.x; P.safeY = g; } }
    if (P.ground && P.y <= g + .01 &&
      P.dodge <= 0) World.pads.forEach((q, i) => {
        if (q[4] && q[1] > g && q[1] < g + .5 && Math.abs(P.x - q[0]) < q[2] * .75) { P.y = q[1]; P.ground = false; P.vy = -1; } });
    if (P.vy <= 0) World.pads.forEach((q, i) => {
      if (!q.off && Math.abs(P.x - q[0]) < q[2] * 1.02 && (oy >= q[1] - .02 || q[4] && P.y === q[1]) && P.y <= q[1]) { P.y = q[1];
        if (q[4]) { P.vy = q[4]; P.jumps = 1; P.gt = 1.3; P.bounced = true; P.ad = false; fx.bounce(P.x, P.y); W.squash(i); } else { P.vy = 0;
          if (!was) W.squash(i); P.ground = true; P.on = i; if (q[5] === 'leaf' && !q.k) q.k = .001; } } });
    if (!was && P.ground) fx.land(P.x, P.y, fv < -11); const b0 = World.base(P.y, P.x), wet = inWater(P.x);
    if (P.y < b0 - 1.3 && oy >= b0 - 1.3 && (wet || !World.floors)) fx.splash(P.x, b0 - 1.15);
    if (P.y < b0 - World.drop && (wet || !World.floors)) { P.x = P.safe; P.y = topAt(P.safe, P.safeY); P.vx = P.vy = 0; fx.spawn(P.x, P.y);
      if (L.down <= 0 && wet) L.fell(harm); P.kn = 0; }
    thorns();
    W.stars.forEach((s, i) => {
      if (!s.own && s.visible && Math.hypot(s.position.x - P.x, s.position.y - P.y - .8) < .85) { s.visible = false; s.own = true;
        fx.star(s.position.x, s.position.y); L.star(i); } });
    const kk = P.atk > 0 ? 1 - P.atk / P.dur : 0; if (P.kind === 3 && kk > .5 && !P.slam) { P.slam = true; fx.slam(P.x + P.face * .5, P.y); }
    // สิ่งของในด่านที่ฟาดหรือยิงได้ (หุ่นฝึก กระดานโหวต ใบประกาศ บอส): ฟาด 1 ครั้งโดนใบประกาศได้ใบเดียว คือใบที่ใกล้ที่สุด
    if (P.atk > 0 && kk < .88 && (
      P.kind !== 3 ||
        P.slam)) for (const g of L.targets.filter(g => g.on() && !hit.has(g) && Math.abs(g.x - P.x) < g.r && P.y < g.y + 1.6 &&
          P.y > g.y - 6).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))) {
        if (g.solo && hit.has('solo')) continue; if (g.solo) hit.add('solo'); hit.add(g); stop = .05; g.hit(P.kind === 3 ? 2 : 1, P.kind === 3); }
    for (const b of fx.balls) for (const g of L.targets) if (!b.dead && g.ball && g.on() && Math.abs(b.x - g.x) < g.ball &&
      (g.band ? Math.abs(b.y - g.y) < g.band : b.y < g.y + 1.6 && b.y > g.y - 6)) {
      b.dead = true; stop = .09; g.hit(3, true); }
    const reach = P.kind === 3 ? 2.4 : P.kind === 1 ? 1.9 : 1.8; if (!busy) roster();
    for (const m of mons) { const d = m.x - P.x, gy = topAt(m.x, m.y0);
      if (!(m.root.visible = m.sh.visible = Math.abs(d) < 18 && Math.abs(P.y - m.y0) < 9 &&
        !!(m.up || m.id === 'gift' || m.extra || m.st === 'pure'))) { if (m.twin) m.twin.root.visible = false;
          if (m.mail) m.mail.forEach(q => q.g.visible = false); continue; }
      if (!m.extra) { m.pop = Math.min(1, (m.pop === undefined ? 1 : m.pop) + dt * 4);
        { const s = .2 + .8 * m.pop; if (m.id !== 'jelly' || m.pop < 1 || m.st === 'pure') m.root.scale.setScalar(s); }
        m.z += ((m.st === 'pure' ? -1.75 : 0) - m.z) * Math.min(1, dt * 3); }
      if (busy) { m.tick(t + m.home, m.st === 'pure' ? 'pure' : 'idle'); continue; } m.tm -= dt; const up = m.fly + m.alt;
      if (P.atk > 0 && kk < .88 && (P.kind !== 3 || P.slam) && !hit.has(m) && (P.kind !== 2 || d * P.face > -.5) && Math.abs(d) < reach &&
        Math.abs(gy + up - P.y) < 1.8 &&
        m.st !== 'pure') {
        hit.add(m);
        if (guarded(m)) { fx0.djump(m.x + m.dir * .9, gy + .8); Sound.play('block'); P.vx = m.dir * 6;
          if (guardT <= 0) { ui.toast(Lv.guard || Content.guard); guardT = 3; } } else calm(m, P.kind === 3 ? 2 : 1, P.kind === 3); }
      for (const b of fx.balls) if (!b.dead && m.st !== 'pure' && Math.abs(b.x - m.x) < .9 && Math.abs(b.y - gy - .6 - up) < 1.8) { b.dead = true;
        calm(m, 3, true); }
      (BRAIN[m.id] || mind)(m, dt, t, d, gy); m.x = air(m, m.x); if (m.st === 'pure') m.alt += (0 - m.alt) * Math.min(1, dt * 5);
      m.root.position.set(m.x, gy + m.alt, m.z); m.yaw = (m.yaw || 0) + ((m.st === 'pure' ? .15 : m.dir * .95) - (m.yaw || 0)) * Math.min(1, dt * 8);
      m.root.rotation.y = m.yaw; m.tick(t + m.home, m.st === 'rest' ? 'hurt' : m.st); m.sh.position.set(m.x, gy + .02, m.z + .05); }
    if (!busy) waveStep(dt, t); press.clear(); L.step(dt, t, busy, hurt); epic.tick(dt); Ally.tick(dt); P.cheer = Math.max(0, (P.cheer || 0) - dt);
    const st = L.act ? L.act.st || 'idle' : P.hurt > 0 || L.down > 0 ? 'hurt' : P.swim && World.ride ? P.shoot > 0 ? 'shoot' : 'idle' :
      P.dodge > 0 ? 'dodge' :
        P.shoot > 0 ? 'shoot' :
          P.atk > 0 ? 'hit' + P.kind :
            P.charging ? 'charge' : !P.ground ? (P.gl ? 'glide' : P.vy > 0 ? 'jump' : 'fall') : Math.abs(P.vx) > .6 ? 'run' : P.cheer > 0 ? 'win' : 'idle';
    P.st = st;
    if (st === 'run') { P.stepT -= dt; if (P.stepT < 0) { P.stepT = .13; fx.step(P.x, P.y, P.face); } } if (st === 'dodge') fx.roll(P.x, P.y, P.face);
    if (st === 'glide') fx.glide(P.x, P.y, P.face);
    P.yaw += ((st === 'idle' || st === 'win' ? .5 : 1.12) * P.face - P.yaw) * Math.min(1, dt * 14); hero.root.position.set(P.x, P.y, L.act && L.act.z || 0);
    hero.root.rotation.z = L.act && L.act.rz || 0;
    hero.root.scale.x = P.yaw < 0 ? -1 : 1; hero.spin.rotation.y = Math.abs(P.yaw);
    hero.pose(t, st, L.act ? L.act.k || 0 : P.shoot > 0 ? 1 - P.shoot / .4 : kk, Math.min(1, dt * 22), dt);
    // โดนโจมตี ตกน้ำ หรือเพิ่งกลับมา: ตัวจางลงนุ่ม ๆ 2 ครั้ง ไม่หายไป; โล่ของภูตแสงกันให้ (P.fade = 0) ไม่จาง
    fade(P.fade > 0 && P.dodge <= 0 ? makeFade.wave(1.5 - P.fade) : 1);
    let sy = topAt(P.x); World.pads.forEach(q => { if (!q.off && Math.abs(P.x - q[0]) < q[2] && P.y >= q[1] - .05) sy = Math.max(sy, q[1]); });
    hs.position.set(P.x, sy + .025, .05); hs.scale.setScalar(1.35 - Math.min(.8, (P.y - sy) * .15));
    const low2 = L.quiet(), [ax, ay] = L.guide ? [L.guide[0], L.guide[1] + S(t * 3) * .1] :
      [P.x + P.face * (low2 ? -1.2 : 1.1), P.y + (low2 ? 1.25 : 2.1) + S(t * 3) * .12]; // L.guide = จุดที่ให้ภูตแสงบินไปชี้
    fairy.root.position.x += (ax - fairy.root.position.x) * dt * 4; fairy.root.position.y += (ay - fairy.root.position.y) * dt * 4;
    { const f = fairy.root.position, over = World.pads.some(q => Math.abs(f.x - q[0]) < q[2] * 1.15 + .5 && f.y > q[1] - 1.4 && f.y < q[1] + .6);
      f.z += ((over ? 2.1 : .5) - f.z) * Math.min(1, dt * 9); }
    fairy.root.rotation.y = P.face * .5; fairy.tick(t); fx.update(dt); W.tick(t, cx, dt); ui.tick(dt);
  }
  let cx = 0, cy = 0; let cz = 15.5, cw = 1.25, home = 0;
  function playCam(dt) { const k = epic.cam(L.cam());
    if (L.snap) { L.snap = false; cx = k ? k[0] : cl(P.x, ...World.camX); cy = LEVEL === 5 ? World.camY(P.x, P.y) : 0;
      fairy.root.position.set(P.x + 1, P.y + 2, .5); } // ผ่านประตูย้ายห้อง (ด่าน 4) กล้องตามไปทันที
    cx += ((k ? k[0] : cl(P.x + P.face * (W.tall ? 1.9 : 1.4), ...World.camX)) - cx) * Math.min(1, dt * (k ? 2.2 : 3.5));
    cy += ((k && k[3] !== undefined ? k[3] : World.camY(P.x, P.y) * (k ? .3 : 1)) - cy) * Math.min(1, dt * (Math.abs(P.vy) > 14 ? 9 : 3));
    cz += ((k ? k[1] : 15.5) - cz) * Math.min(1, dt * 2.5); cw += ((k ? k[2] : 1.25) - cw) * Math.min(1, dt * 2.5);
    let z = Math.max(cz, cz * 1.62 / cam.aspect), up = 0; const s = fx.shake;
    // แนวตั้ง: มุมกล้องกว้างขึ้นแทนการถอยไกล และเลื่อนพื้นลงล่าง ให้เห็นท้องฟ้าแทนดิน; cw = ความกว้างของภาพเทียบกับแนวนอน
    if (W.tall) { const half = cz * .268 * cw / cam.aspect; z = half / Math.tan(TALL * Math.PI / 360); up = Math.max(0, half - 5); }
    cam.position.set(cx + (Math.random() - .5) * s, cy + 4.1 + up + (Math.random() - .5) * s, z); cam.lookAt(cx, cy + 1.95 + up, 0);
    // หน้าแรก: กล้องเข้าใกล้ ลิ่นลิ่นอยู่ขวา เมนูอยู่ซ้าย (แนวตั้ง: ลิ่นลิ่นอยู่บน เมนูอยู่ล่าง) เริ่มเล่นแล้วค่อย ๆ ถอยออก
    home = ui.atTitle ? 1 : Math.max(0, home - dt * 1.3);
    if (home > 0) {
      const k = home * home * (3 - 2 * home), tall = cam.aspect < 1, f = Math.tan(cam.fov * Math.PI / 360), d = tall ? 3.9 / f : 2.55 / f,
        x = P.x - (tall ? 0 : 2.55 * cam.aspect * .5), y = P.y + (tall ? -1.15 : 1.15),
        to = cam.position.clone().lerp(new T.Vector3(x, y + (tall ? 3 : .75), d), k), at = new T.Vector3(cx, cy + 1.95 + up, 0).lerp(new T.Vector3(x, y, 0), k);
      cam.position.copy(to); cam.lookAt(at); }
    setSun(cx, cy); }
  // ── ห้องโชว์ ──
  const show = new T.Scene();
  show.background = Clay.canvas(8, 256,
    c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#6fc4ff'); g.addColorStop(1, '#dff3ff'); c.fillStyle = g;
      c.fillRect(0, 0, 8, 256); });
  show.add(new T.HemisphereLight('#ffffff', '#f0b8dc', 1.9)); const key = new T.DirectionalLight('#fff1d6', 2.5); key.position.set(-4, 8, 8);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3 });
  key.shadow.bias = -.0006; key.shadow.normalBias = .03; key.shadow.radius = 5; show.add(key);
  const ped = G(show); Clay.lathe(ped, [[0, -.36], [1, -.36], [1.1, -.3], [1.1, -.08], [1, 0], [0, 0]], '#7fdc6f');
  Clay.lathe(ped, [[0, -1.3], [.7, -1.1], [1.0, -.7], [1.05, -.3]], '#e0a064'); const cast = {}, H2 = makeLinRig(), fx2 = makeVFX(show);
  H2.root.userData.show = 1; cast.hero = { root: H2.root, H: 1.6, fly: 0, hero: 1, tick: (t, s) => H2.pose(t, s, (t * 1.5) % 1, 1) };
  let cur = 'hero', st = 'idle', spin = 0, drag = null;
  const pick = id => { if (!cast[id]) cast[id] = Cast.make(id);
    Object.entries(cast).forEach(([k, c]) => { if (k === id) show.add(c.root); else show.remove(c.root); }); cur = id; };
  function showFrame(t, yaw) { const c = cast[cur]; c.tick(t, st); c.root.position.x = 0;
    c.root.rotation.y = yaw === undefined ? .35 + S(t * .6) * .5 + spin : yaw;
    if (c.hero) { H2.spin.rotation.y = 0; H2.root.position.y = st === 'jump' || st === 'glide' || st === 'fall' ? .35 : 0; }
    const h = c.boss ? 4.3 : c.hero ? 2.1 : 1.65 + c.fly * .75; ped.scale.setScalar(c.boss ? 2.2 : 1.1);
    const d = (h * (c.boss ? 1.32 : 1.55)) / 2 / Math.tan(cam.fov * Math.PI / 360) * Math.max(1, 1.15 / cam.aspect); cam.position.set(0, h * .62, d);
    cam.lookAt(0, h * .46, 0); }
  // ── รายการ VFX: [ชื่อ, คำอธิบาย, ท่า, เวลาเล่น, ฟังก์ชัน(เวลา, เวลาก่อนหน้า)] ──
  const at = (a, b, k) => b < k && a >= k, X = -.6; let dummy = null;
  const mon = s => { if (!dummy) { dummy = Cast.make('mushroom'); } if (dummy.root.parent !== show) show.add(dummy.root); dummy.root.position.set(1.05, 0, 0);
    dummy.root.rotation.y = -.7; dummy.want = s; };
  const VF = { slash1: ['ฟาดหาง 1', 'หมุนตัวฟาดรอบทิศ', 'hit1', .34, (a, b) => at(a, b, 0) && fx2.slash(1, X, 0, 1)],
    slash2: ['ฟาดหาง 2', 'ตีลังกาเสยขึ้น', 'hit2', .34, (a, b) => at(a, b, 0) && fx2.slash(2, X, 0, 1)],
    slam: ['กระแทกพื้น', 'จบคอมโบ คลื่นดาวกระจาย', 'hit3', .52, (a, b) => { if (at(a, b, 0)) fx2.slash(3, X, 0, 1); if (at(a, b, .26)) fx2.slam(X + .5, 0); }],
    charge: ['ชาร์จและยิงดาว', 'กดโจมตีค้าง ปล่อยเมื่อวงทองขึ้น', a => a < 1.3 ? 'charge' : a < 1.7 ? 'shoot' : 'idle', 1.7,
      (a, b) => { if (a < 1.3) fx2.charge(X - .3, 1.3, a > .9); if (at(a, b, .9)) fx2.ready(X - .3, 1.35); if (at(a, b, 1.3)) fx2.shoot(X, 0, 1); }],
    roll: ['กลิ้งหลบ', 'ริบบิ้นสายรุ้ง', 'dodge', .5, (a, b) => { if (at(a, b, 0)) fx2.rollStart(-2.2, 0, 1); }],
    perfect: ['หลบพอดีจังหวะ', 'โลกช้าลง วงแสงแผ่ออก', 'dodge', .45, (a, b) => at(a, b, 0) && fx2.perfect(X, 0)],
    jump: ['กระโดดและลงพื้น', 'วงฝุ่นนุ่ม', 'jump', .8, (a, b) => { if (at(a, b, 0)) fx2.jump(X, 0); if (at(a, b, .8)) fx2.land(X, 0, true); }],
    djump: ['กระโดดสองชั้น', 'วงผลึกกลางอากาศ', 'jump', .8, (a, b) => { if (at(a, b, .3)) fx2.djump(X, .75); if (at(a, b, .8)) fx2.land(X, 0); }],
    glide: ['ร่อน', 'เส้นลมและเศษผลึก', 'glide', 2, a => a < 2 && fx2.glide(X, .5, 1)],
    run: ['ฝุ่นวิ่ง', 'ดาวเล็กที่เท้า', 'run', 2, (a, b) => Math.floor(a / .13) !== Math.floor(b / .13) && a < 2 && fx2.step(X, 0, 1)],
    hit: ['ตีโดน', 'ประกายปะทะ', 'hit1', .34,
      (a, b) => { mon(a > .1 && a < .5 ? 'hurt' : 'idle'); if (at(a, b, 0)) fx2.slash(1, X, 0, 1); if (at(a, b, .1)) fx2.hit(.9, .7, 1, true); }],
    purify: ['หายคำสาป', 'เสาแสง หัวใจ และดาว', 'win', 2, (a, b) => { mon(a > .1 ? 'pure' : 'hurt'); if (at(a, b, .1)) fx2.purify(1.05, 0); }],
    warn: ['เตือนก่อนโจมตี', 'วงแดงใต้ศัตรู', 'idle', 1,
      (a, b) => { mon(a < .95 ? 'warn' : a < 1.7 ? 'attack' : 'idle'); if (at(a, b, 0)) fx2.warn(1.05, 0); }],
    hurt: ['โดนโจมตี', 'แสงแดงและดาวหมุน', 'hurt', .5, (a, b) => at(a, b, 0) && fx2.hurt(X, 0)],
    star: ['เก็บดาว', 'ประกายทอง', 'win', .8, (a, b) => at(a, b, 0) && fx2.star(X + .2, 2.0)],
    gem: ['เก็บผลึก', 'แสงแฉกและวงคลื่น', 'win', 1.2, (a, b) => at(a, b, 0) && fx2.gem(X + .2, 2.0, '#ff6fb5')],
    bounce: ['แท่นเด้ง', 'กลีบดอกไม้พุ่ง', 'jump', .8, (a, b) => at(a, b, 0) && fx2.bounce(X, 0)],
    splash: ['ตกน้ำ', 'น้ำกระเซ็น', 'fall', .5, (a, b) => at(a, b, 0) && fx2.splash(X, .1)],
    spawn: ['เกิดใหม่', 'เสาแสงฟ้า', 'win', 1, (a, b) => at(a, b, 0) && fx2.spawn(X, 0)],
    win: ['ฉลองชัยชนะ', 'พลุดาวและกลีบดอกไม้', 'win', 2, (a, b) => at(a, b, 0) && fx2.win(0, 0)] };
  let vf = 'slam', va = 0, vb = -1; const setV = id => { vf = id; va = 0; vb = -1; fx2.clear(); if (dummy) show.remove(dummy.root); };
  function vfxFrame(dt, t) { const e = VF[vf]; if (va > 2.5) { va = 0; vb = -1; } e[4](va, vb);
    const s = va < e[3] ? (typeof e[2] === 'function' ? e[2](va) : e[2]) : 'idle', k = Math.min(1, va / e[3]); let x = X, y = 0;
    if (vf === 'roll') { x = va < .5 ? -2.2 + va * 7.4 : 1.5; if (va < .5) fx2.roll(x, 0, 1); }
    if (['jump', 'djump', 'bounce'].includes(vf)) { y = va < .8 ? S(va / .8 * Math.PI) * (vf === 'bounce' ? 1.4 : .9) : 0; }
    if (vf === 'glide' && va < 2) y = .5 + S(t * 4) * .08;
    H2.root.position.set(x, y, 0); H2.root.rotation.y = 0;
    H2.spin.rotation.y += ((s === 'idle' || s === 'win' ? .45 : 1.12) - H2.spin.rotation.y) * Math.min(1, dt * 16);
    H2.pose(t, s, k, Math.min(1, dt * 22), dt); if (dummy && dummy.root.parent) dummy.tick(t, dummy.want || 'idle'); fx2.update(dt); vb = va; va += dt;
    ped.scale.setScalar(3.1); const w = Math.max(1, 1.5 / cam.aspect), q = fx2.shake;
    cam.position.set((Math.random() - .5) * q, 2.2 + (Math.random() - .5) * q, 8.6 * w); cam.lookAt(0, 1.05, 0); }
  // ── หน้าจอ ──
  const setMode = m => { mode = m; document.body.dataset.mode = m;
    document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); fx2.clear(); if (dummy) show.remove(dummy.root);
    if (m === 'show') pick(cur); if (m === 'vfx') { pick('hero'); setV(vf); } if (m !== 'play' && m !== 'storm') menu(); keys.clear(); size();
    const P6 = { a: 'ฟาด', d: 'กลิ้ง', j: 'ท่าใหญ่' }; if (m === 'storm') for (const k in P6) padB(k).textContent = P6[k]; };
  /* โหมดพิเศษศึกพายุดาว: อยู่ในหน้าเดียวกัน มีฉากของตัวเอง (storm.js) ออกจากโหมดด้วยการโหลดหน้าใหม่ */
  const toStorm = () => { if (!Save.stormOpen() && !Boot.dev) { Sound.play('locked'); return; } Save.forget(); ui.open(null); setMode('storm');
    if (!storm) storm = makeStorm({ R, ui, cam, keys, press, resize: size }); storm.low(low); storm.start(); size(); };
  // เมนูหลัก หยุดเกม และจบด่าน
  /* how: new = เริ่มใหม่, go = เล่นต่อจากที่บันทึก, hunt=ช่วง = เก็บดาว, train=ด่าน = ฝึกปุ่มที่ลานฝึกแล้วไปด่านนั้น
     ถ้ายังอยู่หน้าแรกเริ่มได้เลย ถ้าเล่นไปแล้วให้โหลดหน้าใหม่ ฉากจะได้เริ่มสะอาด (ส่งปลายทางผ่าน Boot ใน save.js) */
  const go = how => { const [k, v] = how.split('='), s = k === 'go' ? L.saved() : k === 'new' ? null : { [k]: +v }; Save.forget(); ui.open(null);
    if (k !== 'hunt') Save.last(k === 'train' ? +v : LEVEL); epic.clear(); L.start(s); };
  const jump = (lv, how) => Save.forget() || Boot.go(`lv=${lv}&${how}`), travel = (lv, how = 'new') => {
    if (how === 'new' && lv > 1 && !Save.trained()) { ui.train(lv, () => travel(1, 'train=' + lv), () => { Save.trained(true); travel(lv); }); return; }
    if (how === 'new') Save.erase(lv); if (ui.atTitle && lv === LEVEL) go(how); else jump(lv, how);
  }, anew = lv => ui.confirm(lv, () => travel(lv));
  ui.setProgress(Save.progress());
  {
    const C6 = Content6, on = Save.stormOpen() || !!Boot.dev, b = Save.storm().best, W6 = C6.wipe,
      mm = s => `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    $('stormT').textContent = C6.name; $('stormS').textContent = on ? b ? C6.best.replace('{t}', mm(b)) : C6.first : C6.lock;
    $('storm').classList.toggle('shut', !on); $('stormB').toggleAttribute('hidden', !Save.storm().badge);
    $('storm').onclick = $('endStorm').onclick = toStorm;
    // ล้างข้อมูลให้นักเรียนคนใหม่: ปุ่มขึ้นเมื่อเครื่องนี้มีข้อมูลเก่า ล้างแล้วเปลี่ยนเป็นปุ่มเอากลับคืนจนกว่าจะเริ่มเล่น
    const un = Save.canUndo(); $('wipeBtn').hidden = un || !Save.used(); $('wiped').hidden = !un; $('wipeBtn').onclick = () => {
      const n = Object.keys(Save.worlds).reduce((a, l) => a + Save.total(+l).have, 0), p = Save.progress().passed.length,
        l = [W6.stars.replace('{n}', n), W6.medals.replace('{n}', p)];
      if (Object.keys(Save.worlds).some(k => Save.busy(+k))) l.push(W6.saves); if (b) l.push(W6.best.replace('{t}', mm(b)));
      $('wpList').innerHTML = l.map(s => `<li>${s}</li>`).join(''); ui.open('wipe'); };
    $('undo').onclick = () => { Save.undo(); location.reload(); };
    const y = $('wpYes'); let tm = 0; const off = () => { clearTimeout(tm); tm = 0; y.classList.remove('on'); },
      down = e => { if (e.type === 'keydown' && !['Enter', 'Space'].includes(e.code)) return; e.preventDefault(); if (tm) return; y.classList.add('on');
        tm = setTimeout(() => { off(); Save.wipe(); Sound.play('unlock'); location.reload(); }, 2000); };
    y.onpointerdown = down; y.onkeydown = down; for (const k of ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur']) y.addEventListener(k, off);
    y.onclick = e => e.preventDefault(); }
  { const s = L.saved(), on = !!s && !s.done; $('cont').hidden = !on; $('new').hidden = on;
    $('newT').textContent = Save.progress().passed.includes(LEVEL) ? 'เล่นอีกครั้ง' : 'เริ่มเล่น'; }
  $('cont').onclick = () => go('go'); $('new').onclick = () => travel(LEVEL); $('resume').onclick = () => pause(false);
  $('pauseBtn').onclick = () => pause(true); $('back').onclick = () => { ui.open(null); L.down = 0; epic.clear(); L.respawn(); };
  $('restart').onclick = () => anew(LEVEL);
  $('toHome').onclick = $('again').onclick = () => location.reload(); L.trained = lv => jump(lv, 'new');
  $('lvs').onclick = e => { const b = e.target.closest('button'), d = b && b.dataset; if (!b) return;
    if (d.go) travel(+d.go, 'go'); else if (d.hunt) ui.hunt(+d.hunt); else if (Save.busy(+d.new)) anew(+d.new); else travel(+d.new); };
  $('nextLv').onclick = () => Save.has(LEVEL + 1) ? travel(LEVEL + 1, Save.busy(LEVEL + 1) ? 'go' : 'new') : ui.open('levels');
  $('huntZ').onclick = e => { const b = e.target.closest('button'); if (b) travel(ui.huntLv, 'hunt=' + b.dataset.z); };
  $('home').onclick = () => setMode('play');
  addEventListener('hashchange', () => { if (/lv=\d/.test(location.hash)) location.reload(); }); // วางลิงก์ของครูตอนเปิดเกมค้างไว้
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
  const HS = [['idle', 'ยืน'], ['run', 'วิ่ง'], ['jump', 'กระโดด'], ['fall', 'ตก'], ['glide', 'ร่อน'], ['hit1', 'ฟาดหาง 1'], ['hit2', 'ฟาดหาง 2'],
    ['hit3', 'กระแทก'], ['charge', 'ชาร์จ'], ['dodge', 'กลิ้ง'], ['hurt', 'โดนตี'], ['win', 'ดีใจ']],
    MS = [['idle', 'ปกติ'], ['warn', 'เตือน'], ['attack', 'โจมตี'], ['hurt', 'โดนตี'], ['pure', 'หายคำสาป']];
  const btns = (el, list, sel, fn) => { el.innerHTML = list.map(([k, n]) => `<button data-c="${k}" aria-pressed="${k === sel}">${n}</button>`).join('');
    el.querySelectorAll('button').forEach(b => b.onclick = () => fn(b.dataset.c)); };
  function menu() { const top = $('who').scrollTop;
    if (mode === 'vfx') { btns($('who'), Object.entries(VF).map(([k, v]) => [k, v[0]]), vf, k => { setV(k); menu(); });
      $('pose').innerHTML = `<span class="cap">${VF[vf][0]}: ${VF[vf][1]}</span>`; } else {
      btns($('who'), [['hero', 'ลิ่นลิ่น'], ...Object.entries(Cast.defs).map(([k, d]) => [k, d[1]])], cur, k => { st = 'idle'; pick(k); menu(); });
      btns($('pose'), cur === 'hero' ? HS : MS, st, k => { st = k; menu(); }); }
    $('who').scrollTop = top; }
  $('view').onpointerdown = e => { drag = e.clientX; if (touching() && ui.talking) ui.next(); };
  addEventListener('pointermove', e => { if (drag !== null && mode === 'show') { spin += (e.clientX - drag) * .01; drag = e.clientX; } });
  addEventListener('pointerup', () => drag = null);
  // วัดจากกรอบหน้าเว็บ ไม่ใช้ innerWidth เพราะบางเบราว์เซอร์เปลี่ยนค่าตามการซูม
  let sized = '';
  const measure = () => { const s = $('stage'), d = document.documentElement; return [s.clientWidth, s.clientHeight, d.clientWidth, d.clientHeight].join(); };
  function size() { sized = measure(); const [bw, bh, w, h] = sized.split(',').map(Number);
    R.setPixelRatio(low ? low < 2 && devicePixelRatio >= 1.5 ? 1 : .75 : Math.min(devicePixelRatio, touching() ? 1.5 : 1.75));
    const m = Math.min(w, h), css = document.documentElement.style;
    css.setProperty('--k', (w < h ? touching() ? cl(m / 620, 1, 1.6) : 1 : cl(Math.min(w / 1366, h / 740), 1, 2.2)).toFixed(3));
    document.body.classList.toggle('side', !touching() && w >= 1180 && h >= 590 && w / h > 1.4); css.setProperty('--pk', cl(m / 560, 1, 1.9).toFixed(3));
    R.setSize(bw, bh, false); cam.aspect = bw / bh; W.tall = mode === 'play' && touching() && upright.matches && cam.aspect < 1.4; cam.fov = W.tall ? TALL : 30;
    cam.updateProjectionMatrix(); if (storm && mode === 'storm') storm.fit(); }
  addEventListener('resize', size);
  // แนวตั้งพื้นที่ภาพเล็กลงเพราะแบ่งให้ปุ่ม จึงวัดใหม่ทุกครั้งที่ขนาดเปลี่ยน (รวมถึงหมุนเครื่องกลางเกม)
  let resized = false; new ResizeObserver(() => { if (window.SHOT) size(); else resized = true; }).observe($('stage')); watch(upright, () => keys.clear());
  // ความละเอียด: 0 = สวย 1 = ลดความคม 2 = ลดความคมและปิดเงา
  const quality = n => { low = fx0.low = n; size(); if (storm) storm.low(n); const sh = n < 2;
    if (R.shadowMap.enabled !== sh) { R.shadowMap.enabled = sh;
      [scene, show,
        storm && storm.scene].forEach(s => s && s.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); })); } };
  $('view').addEventListener('webglcontextlost', () => setTimeout(() => { if (R.getContext().isContextLost()) showFail('stop'); }, 4000));
  let last = 0, T0 = 0;
  function frame(now) { beat(); if (resized) { resized = false; size(); } const el = now - last, raw = Math.min(.04, el / 1000); last = now;
    if (el > 30 && el < 400) slowF++; else slowF = Math.max(0, slowF - 1); if (slowF > 50 && low < 2 && view.gfx === 'auto') { slowF = 0; quality(low + 1); }
    if (slow > 0) slow -= raw; $('slow').style.opacity = slow > 0 && mode === 'play' ? 1 : 0; epic.frame(raw);
    const dt = mode !== 'play' ? raw : slow > 0 ? raw * .35 : raw * epic.rate;
    T0 += dt; let went; // เวลาที่เกมเล่นเองเดินไปจริงในเฟรมนี้ กล้องต้องเดินเท่ากัน ไม่งั้นตัวสั่นบนจอที่เร็วกว่า 60Hz
    if (mode === 'play') { Sound.music(D.song || (ui.atTitle ? 'title' : L.music())); Sound.duck(ui.paused && !D.song);
      if (ui.paused || asked() ||
        D.hold) fx.update(0); else if (D.drive) went = D.drive(dt * D.tempo); else for (let n = Math.max(1, D.tempo),
          i = 0; i < n; i++) step(dt * Math.min(1, D.tempo), T0 += i ? dt : 0);
      playCam(went === undefined ? raw * Math.max(1, D.tempo) : went);
      R.render(scene, cam); } else if (mode === 'storm') { Sound.music(D.song || storm.music()); Sound.duck((ui.paused || ui.screen === 'spick') && !D.song);
      const stay = asked() || D.hold;
      for (let n = Math.max(1, D.tempo), i = 0; i < n; i++) { if (D.drive && !stay) D.drive(dt);
        storm.tick(dt * Math.min(1, D.tempo), T0 += i ? dt : 0, stay); }
      storm.show(dt); } else { if (mode === 'show') showFrame(T0); else vfxFrame(raw, T0); R.render(show, cam); }
    if (D.tick) D.tick(raw); requestAnimationFrame(frame); }
  // tempo hold song drive tick = ช่องสำหรับโหมดทดสอบ (dev.js): ความเร็ว หยุดโลก เพลงที่ลองฟัง ให้บอตเล่น และงานทุกเฟรม
  const D = window.demo = { tempo: 1, hold: false, song: null, drive: null, tick: null, project, World, LEVEL, quality, view, get low() { return low; }, L,
    ui, hero, get mode() { return mode; }, get storm() { return storm; }, toStorm, P, keys, press, mons, W, step, playCam, R, cam, scene, show, pick,
      showFrame, vfxFrame, setV, VF, setMode, size,
      fx, waves, epic,
    set st(v) { st = v; }, cx: (v, w) => { cx = v; cy = w || 0; } };
  L.hud(); ui.open('title');
  { const h = /lv=(\d)(?:&(new|go|hunt=\d|train=\d))?/.exec(Boot.to);
    if (h) { if (location.hash) try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; }
      if (+h[1] === LEVEL) { if (h[2]) { if (h[2] === 'new') Save.trained(true); travel(LEVEL, h[2]); } else Save.last(LEVEL); } } }
  /* #lv=2 เฉย ๆ (ลิงก์ของครู) = เปิดหน้าแรกของด่านนั้น ไม่ลบเกมที่ค้างไว้ */ applyPad(); size(); if (view.gfx === 'low') quality(2); syncOpts();
  fx.warm().concat(epic.warm()).forEach(m => R.compile(m, cam, scene));
  window.STARTED = 1;
  /* ภาพปก: รอให้กดก่อนเข้าหน้าแรก (การแตะนี้ปลุกเสียงบนมือถือด้วย); สลับด่านหรือลิงก์ที่สั่งเริ่มเลยไม่ต้องกดซ้ำ; ชุดทดสอบเปิดดูด้วย window.COVER = 1 */
  { const c = $('boot'), hide = () => { c.classList.add('off'); setTimeout(() => { c.hidden = true; }, 420); };
    if (window.COVER === undefined ? window.SHOT : !window.COVER) c.hidden = true;
    else if (Boot.hop || /&(new|go|hunt|train)/.test(Boot.to)) hide(); else {
      const go = e => { if (e.type === 'keydown') {
          if (e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Tab|Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
          e.preventDefault(); e.stopImmediatePropagation(); }
        removeEventListener('keydown', go, true); c.onclick = null; Sound.play('press'); hide(); };
      c.classList.add('go'); c.onclick = go; addEventListener('keydown', go, true); } }
  if (window.SHOT) document.fonts.load('500 30px Mitr', 'ขอ 0Aa').then(() => { W.refresh(); window.READY = 1; });
  if (!window.SHOT) document.fonts.load('500 30px Mitr', 'ขอ 0Aa').finally(() => { W.refresh(); setMode('play');
    fade(.9); R.compile(hero.root, cam, scene); fade(1); // เตรียมวัสดุแบบจางไว้ก่อน ไม่ให้กระตุกตอนโดนครั้งแรก
    requestAnimationFrame(n => { last = n; frame(n); }); }); else size();
})();
