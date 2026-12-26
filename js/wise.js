/* ศึกพายุดาว: เหตุการณ์กลางสนามที่ใช้ความรู้ทั้ง 5 ด่าน และโล่ของหัวหน้าฝูง
   ไม่หยุดเกมมาถาม: ความรู้บอกว่าควรฟาดอะไร เหยียบอะไร วิ่งไปหาใคร; ไม่ทำอะไรเลย = ไม่ได้และไม่เสีย
   ของแต่ละชิ้นในเหตุการณ์ (it) = { x, z, look, name, text, r + need: ยืนในวงกี่วินาที, hp: ฟาดกี่ครั้ง, good: true ถูก / false ผิด, on: เกิดอะไรขึ้น } */
function makeWise(S) {
  const T = THREE, W6 = Content6.wise, TP = W6.topics, $ = i => document.getElementById(i), { P, rnd, pickOne, snd, fx, ui } = S, PI = Math.PI,
    cl = (v, a, b) => Math.max(a, Math.min(b, v)), clean = s => s.replace(/\*/g, '').replace(/\|/g, '<br>'), dist = o => Math.hypot(o.x - P.x, o.z - P.z);
  const EV = { gap: 27, first: 26, len: [20, 18, 18, 18, 30], ease: 4, boost: 20,
    aid: 2 }; // จังหวะเหตุการณ์ (วินาที); aid = พลาดเรื่องเดิมกี่ครั้งภูตแสงจึงชี้
  const miss = [0, 0, 0, 0, 0], met = [0, 0, 0, 0, 0]; let its = [], ev = null, foe = null, st, askT = 0, bait = [], stack = [];

  // ── ของประกอบฉาก: สร้างครั้งเดียวแล้วหมุนเวียนใช้ ──
  const model = f => { const g = new T.Group(), o = new T.Group(); f(g);
    Herd.bake(g, .05).forEach(p => { const m = new T.Mesh(p.geo, p.mat); m.castShadow = false; o.add(m); }); o.visible = false; S.scene.add(o); return o; },
    many = (n, f) => Array.from({ length: n }, (_, i) => model(g => f(g, i))), C = Clay;
  const props = {
    sign: many(3,
      g => { C.cap(g, .08, 1, '#a86b38', 0, .5, 0); C.puff(g, [[-.85, .9], [.85, .9], [.85, 2], [-.85, 2]], .12, .06, '#fff6df', 0, 0, .05);
        for (const y of [1.65, 1.4, 1.15]) C.cap(g, .045, .9, '#b9a4e6', 0, y, .2, 0, 0, PI / 2); C.B(g, .09, '#ff5f8f', 0, 1.9, .2); }),
    gift: many(2, (g, i) => { Cast.giftBox(g, ['#ff8fbd', '#8fd8ff'][i]); }),
    lens: many(3,
      g => { C.tor(g, .34, .075, '#f0a000', 0, 1, 0); C.B(g, .3, '#bfeaff', 0, 1, 0, 1, 1, .22); C.cap(g, .075, .42, '#8a5a34', .4, .58, 0, 0, 0, .72); }),
    news: many(1,
      g => { C.cap(g, .1, .7, '#7a4fd0', 0, .4, 0); C.puff(g, [[-1, .75], [1, .75], [1, 2.05], [-1, 2.05]], .16, .08, '#ffffff', 0, 0, 0);
        C.puff(g, [[-.82, 1.62], [.82, 1.62], [.82, 1.9], [-.82, 1.9]], .06, .03, '#e8337a', 0, 0, .12);
      for (const y of [1.42, 1.2, .98]) C.cap(g, .045, 1.2, '#b7c3da', 0, y, .14, 0, 0, PI / 2); }),
    lock: many(1,
      g => { C.tor(g, .3, .085, '#c6d2ea', 0, 1.02, 0); C.puff(g, [[-.46, .25], [.46, .25], [.46, 1], [-.46, 1]], .3, .08, '#ffc22e', 0, 0, 0);
        C.B(g, .1, '#5a4300', 0, .66, .24); })
  };
  const flat = (geo, op, y) => { const m = new T.Mesh(geo.rotateX(-PI / 2), new T.MeshBasicMaterial({ transparent: true, opacity: op, depthWrite: false }));
    m.position.y = y; m.visible = false; m.renderOrder = 1; S.scene.add(m); return m; },
    rings = Array.from({ length: 5 },
      () => [flat(new T.CircleGeometry(1, 40), .3, .018), flat(new T.RingGeometry(.92, 1, 48), .95, .021), flat(new T.CircleGeometry(1, 40), .55, .02)]);
  const bubble = new T.Mesh(new T.SphereGeometry(1.15, 24, 16),
    new T.MeshBasicMaterial({ color: '#7fe3ff', transparent: true, opacity: .3, depthWrite: false }));
  bubble.visible = false; bubble.renderOrder = 6; S.scene.add(bubble);
  const shield = new T.Mesh(bubble.geometry, new T.MeshBasicMaterial({ color: '#a45cf0', transparent: true, opacity: .42, depthWrite: false }));
  shield.visible = false; shield.renderOrder = 6; S.scene.add(shield);
  const tags = Array.from({ length: 6 },
    () => { const e = document.createElement('div'); e.className = 'sTag'; e.hidden = true; $('sTags').append(e); return e; });

  const say = (s, kind = '', t = 3.6) => { const e = $('sAsk'); e.className = kind; $('sAskT').innerHTML = ui.keyed(s); e.hidden = false; askT = t; };
  const clear = () => { its = []; bait = []; };
  const free = () => { const p = Save.progress().passed, l = [0, 1, 2, 3, 4].filter(i => Boot.dev || p.includes(i + 1)); return l.length ? l : [0]; };
  // ภูตแสงชี้ให้เมื่อพลาดเรื่องเดิมบ่อย หรือเปิดเฉลยในโหมดทดสอบ
  const guide = k => miss[k] >= EV.aid || !!(Boot.dev && Boot.dev.opt && Boot.dev.opt.ans);

  // ── ผลของการตัดสินใจ ──
  function mark(k, ok) { st.by[k][ok ? 0 : 1]++; st.total++; if (!ok) { st.streak = 0; miss[k]++; } else { st.right++; st.streak++; miss[k] = 0; } chips(); }
  function prize(k) { S.boost(TP[k].pal, EV.boost);
    if (st.streak >= 3) { st.streak = 0; P.big = 1; S.later(1.6, () => { S.say(W6.three, 'good'); snd('perfect'); chips(); }); } }
  const chips = () => { const n = st.streak; $('sStreak').innerHTML = `${W6.chip} ${[0, 1, 2].map(i => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}`;
    $('sStreak').hidden = !st.total; };
  /* จบเหตุการณ์: แสดงว่าอันไหนถูกและเพราะอะไรครู่หนึ่ง โดยเกมเดินต่อ */
  function close(ok, why) { const k = ev.k; mark(k, ok); its.forEach(o => { o.need = o.hp = 0; o.show = o.good === undefined ? '' : o.good ? 'yes' : 'no'; });
    ev.end = 3.4; snd(ok ? 'right' : 'wrong');
    say(`<b>${ok ? W6.yes : W6.no}</b> ${why}`, ok ? 'good' : 'bad'); if (ok) { prize(k); fx.at(P.z).ready(P.x, .8); } }
  const shower = (x, z, n, v) => {
    for (let i = 0; i < n; i++) { const a = i * 2.4, r = .28 * Math.sqrt(i + 1); S.gem(x + Math.cos(a) * r, z + Math.sin(a) * r, v); } };
  const crowd = (x, z, n, id) => {
    for (let i = 0; i < n && S.live() < S.cap() + 8; i++) { const a = i / n * PI * 2;
      S.add(id, x + Math.cos(a) * 3.6, z + Math.sin(a) * 3.6, { way: 'walk' }); } };
  const bank = [[], [], [], [], []],
    deal = (k, l) => {
      if (!bank[k].length) { bank[k] = l.map((_, i) => i);
        for (let i = bank[k].length; --i > 0;) { const j = Math.random() * (i + 1) | 0; [bank[k][i], bank[k][j]] = [bank[k][j], bank[k][i]]; } }
      return l[bank[k].pop()]; };

  // ── เหตุการณ์ทั้ง 5 ──
  const at = (x, z) => ({ x: P.x + x, z: P.z + z }), wide = () => cl(S.view.w * .62, 2.9, 5.2), side = () => Math.random() < .5 ? -1 : 1;
  const START = [
    k => {
      const X = wide(), type = Math.random() * 3 | 0, bad = pickOne(Content.bad[type]), a = Math.random() * 12 | 0,
        b = (a + 1 + (Math.random() * 11 | 0)) % 12, l = [[bad, 1], [Content.ok[a][0], 0], [Content.ok[b][0], 0]].sort(() => Math.random() - .5);
      l.forEach(([t, w], i) => its.push({ ...at(...[[-X, -.8], [X, -.8], [0, 3.3]][i]), look: 'sign', text: t, hp: 2, good: !!w,
        on() { const o = this;
          if (w) { snd('crumple'); fx.at(o.z).pop(o.x, 1.4, 14); shower(o.x, o.z, 6, 2); o.gone = true;
            close(true, Content.types[type].full); } else close(false, 'ใบไม่เหมาะสมคืออีกใบ เพราะ' + Content.types[type].full); } }));
      ev.tick = dt => {
        if ((ev.call = (ev.call || 1.5) - dt) <= 0) { ev.call = 1.5; const o = its.find(o => o.good && !o.gone);
          if (o && S.live() < S.cap()) { S.add('mushroom', o.x + rnd(-.8, .8), o.z + 1); fx.at(o.z).pop(o.x, 1, 4); } } }; },
    k => { const X = wide(), s = side(), [n, t] = deal(k, TP[k].list), q = at(-s * X, -.4);
      for (let i = 0; i < 7; i++) bait.push({ x: q.x + Math.cos(i * .9) * 1.15, z: q.z + Math.sin(i * .9) * 1.15 });
      its.push({ ...q, look: '#mask', name: n, text: t, r: 1.8, need: .5, good: false,
        on() { bait = []; this.gone = true; crowd(this.x, this.z, 9, 'mask'); snd('curse'); close(false, TP[k].no); } },
        { ...at(s * X, .6), look: '+mushroom', name: W6.adult[0], text: W6.adult[1], r: 1.5, need: .9, good: true,
          on() { P.guard = 1; bait = []; snd('heal'); close(true, TP[k].yes); } }); },
    k => {
      const X = wide(), s = side(), t = TP[k], f = deal(k, t.fake), r = pickOne(t.real),
        win = () => { const o = its.find(o => o.good); shower(o.x, o.z, 9, 2); its.forEach(q => { q.gone = true; fx.at(q.z).pop(q.x, .8, 10); });
          close(true, t.yes.replace('{w}', f[2])); };
      its.push({ ...at(-s * X, -.6), look: 'gift', name: f[0], text: f[1], r: 1.25, need: .6, hp: 2, good: false, alt: 1,
        on(hit) { if (hit) { win(); return; } this.gone = true; fx.at(this.z).pop(this.x, .8, 12); const p = S.lockPal(), n = p ? S.palName(p) : 'ท่าใหญ่';
          if (!p) P.big = 0; close(false, t.lost.replace('{w}', f[2]).replace('{p}', n)); if (p) ev.then = () => fix(k, p); } },
        { ...at(s * X, -.6), look: 'gift', name: r[0], text: r[1], r: 1.25, need: .6, hp: 2, good: true,
          on(hit) { if (hit) { this.gone = true; close(false, t.no.replace('{w}', f[2])); } else win(); } }); },
    k => { const X = wide(), s = side(), [id, n, thing] = deal(k, TP[k].list), q = at(s * X, -1.9);
      for (let i = 0; i < 14; i++) { const a = i * 2.4, r = .33 * Math.sqrt(i); bait.push({ x: q.x + Math.cos(a) * r, z: q.z + Math.sin(a) * r }); }
      its.push({ ...q, look: '', name: thing, text: '', r: 1.45, need: .4, good: false,
        on() { bait = []; crowd(this.x, this.z, 5, 'mole'); snd('spread'); close(false, TP[k].no); } },
        { ...at(s * X, 2), look: '+' + id, name: n, text: TP[k].say, r: 1.4, need: 1.8, good: true,
          on() { bait = []; shower(q.x, q.z, 14, 2); snd('heal'); close(true, TP[k].yes); } }); },
    k => {
      const X = wide(), [ok, head, ans] = deal(k, TP[k].list), t = TP[k],
        n = { ...at(0, -3.3), look: 'news', text: head, r: 1.5, need: .9, hp: 2, news: 1, on(hit) {
        if (ev.got < 3) { if (hit) { this.hp = 2; say(t.wait); return; } if (!ok) crowd(P.x, P.z, 12, 'cloud'); this.good = !!ok; close(false, t.rash[ok]);
          return; }
        if (!!ok === !hit) { this.good = true;
          if (ok) { S.cheer(); } else { this.gone = true; snd('crumple'); fx.at(this.z).pop(this.x, 1.3, 14); shower(this.x, this.z, 9, 2); }
          close(true, t.yes[ok]); } else { if (!ok) crowd(P.x, P.z, 12, 'cloud'); this.good = false; close(false, t.no[ok]); } } };
      ev.got = 0; ev.ok = ok; its.push(n);
      Content5.lists.check.forEach((c, i) => its.push({ ...at(...[[-X, .2], [X, .2], [0, 3.5]][i]), look: 'lens', name: c, text: '', r: 1.05, need: .05,
        lens: 1, on() { this.gone = true; ev.got++; snd('gem'); fx.at(this.z).pop(this.x, .8, 8);
        n.text += `<br><s class="${ok ? 'y' : 'n'}">${c}: ${ans[i]}</s>`;
        if (ev.got === 3) { say(t.then, '', 99); ev.t = Math.max(ev.t, 14); snd('unlock'); } } })); }
  ];
  // เผลอกดกล่องหลอก: บอกผู้ใหญ่ แล้วเปลี่ยนรหัสผ่าน จึงได้พลังคืน (ไม่ทำก็คืนเองใน 35 วินาที)
  function fix(k, p) { const t = TP[k], X = wide(), s = side(), n = S.palName(p), back = () => { S.unlock(p); clear(); ev = null; st.next = st.t + EV.gap; };
    ev = { k, t: 35, fix: 1, over: back }; say(t.fix[0].replace('{p}', n), 'bad', 99);
    its = [{ ...at(-s * X, .4), look: '+mushroom', name: W6.adult[0], text: W6.adult[1], r: 1.5, need: .7, good: true,
      on() { snd('quest'); this.need = 0; this.good = undefined; say(t.fix[1], '', 99);
      its.push({ x: this.x + s * 3.6, z: this.z + 1.6, look: 'lock', name: W6.lock, text: '', r: 1.4, need: .9, good: true,
        on() { snd('unlock'); fx.at(this.z).ready(this.x, .8); back(); say(t.back, 'good'); } }); } }]; }

  function start(k) { clear(); ev = { k, t: EV.len[k], age: 0 }; met[k]++; st.met[k]++; st.last = k; START[k](k);
    const s = Save.storm().seen, first = !s.includes(k); if (first) Save.stormPut({ seen: [...s, k] });
    ev.tip = first && k !== 0 && k !== 2 || guide(k); say(first ? TP[k].tell : TP[k].ask, '', 99); snd('quest'); st.ease = EV.ease;
    its.forEach(o => fx.at(o.z).pop(o.x, .8, 6)); }
  function pick() { const l = free(), z = Math.floor(st.t / 60); if (z < 5 && l.includes(z) && !st.met[z]) return z;
    const m = Math.min(...l.map(i => st.met[i])), q = l.filter(i => st.met[i] === m), r = q.filter(i => i !== st.last); return pickOne(r.length ? r : q); }

  // ── โล่ของหัวหน้าฝูง: เหยียบวิธีรับมือที่ตรงกับข้อความ ──
  const CLASH = [[1, 2], [3, 4, 0], [3, 4, 0], [1, 2, 4], [1, 2, 3]]; // วิธีรับมือของเรื่องอื่นที่ไม่กำกวมเมื่อใช้เป็นตัวหลอก
  function guard(e) { const l = free(), k = pickOne(l.filter(i => i !== st.lastG).length ? l.filter(i => i !== st.lastG) : l); st.lastG = k;
    e.guard = { k, text: pickOne(TP[k].shield), on: 0 }; foe = e; }
  function pads() {
    const g = foe.guard, X = wide(), no = CLASH[g.k].slice().sort(() => Math.random() - .5).slice(0, 2),
      l = [g.k, ...no].filter(i => !(g.out || []).includes(i)).sort(() => Math.random() - .5);
    its = [];
    l.forEach((i, n) => its.push({ ...at(...[[-X, .7], [X, .7], [0, 3.6]][n]), look: '', name: TP[i].reply, text: '', r: 1.35, need: .45, good: i === g.k,
      on() { const e = foe, first = !g.out;
      if (i === g.k) { if (first) { mark(g.k, true); prize(g.k); } e.guard = null; e.st = ''; e.cd = 3; e.stun = 2.4; its = []; foe = null; snd('shatter');
        fx.at(e.z).ring(e.x, .1, 3.4, '#b98cff', .5, '#b98cff'); fx.pop(e.x, 1.5, 16); say(`<b>${W6.broke}</b>`, 'good', 2.6); return; }
      if (first) mark(g.k, false); (g.out = g.out || []).push(i); this.gone = true; snd('wrong'); say(`<b>${W6.no}</b> ${W6.guard}`, 'bad', 99);
      S.mark(P.x, P.z, 2.1, .95, z => { snd('slam'); fx.at(z.z).slam(z.x, 0); if (Math.hypot(P.x - z.x, P.z - z.z) < z.r) S.hurt(z.x, z.z); }); } })); }

  function tick(dt) { st.ease = Math.max(0, st.ease - dt);
    if (foe) { const g = foe.guard;
      if (foe.pure || !g) { its = []; foe = null;
        askT = Math.min(askT, .1); } else if (!g.on) {
          if (dist(foe) < Math.min(9, S.view.n)) { g.on = 1; g.tip = guide(g.k); pads(); st.ease = 3; snd('block');
            say(W6.guard, '', 99); } } else if (its.length &&
            its.every(o => dist(o) > 11)) pads(); }
    if (ev) { ev.age += dt;
      if (ev.end) { if ((ev.end -= dt) <= 0) { const f = ev.then; clear(); ev = null; st.next = st.t + EV.gap; if (f) f(); } } else {
        if (ev.tick) ev.tick(dt); if ((ev.t -= dt) <= 0) { if (ev.over) ev.over(); else { clear(); ev = null; st.next = st.t + EV.gap; } askT = .1; } } }
    else if (!foe && !S.boss() && st.t >= st.next && S.card() === 0) start(pick());
    for (const o of its.slice()) { o.age = (o.age || 0) + dt; o.shake = Math.max(0, (o.shake || 0) - dt * 4); if (!o.need || o.gone) continue;
      o.p = cl((o.p || 0) + (dist(o) < o.r && P.dodge <= 0 ? dt : -dt * 1.5), 0, o.need); if (o.p >= o.need) { o.p = 0; o.on(false); break; } }
    its = its.filter(o => !o.gone); }
  // เรียกตอนฟาดหาง: ป้ายและกล่องต้องฟาด 2 ครั้ง กันฟาดโดนโดยไม่ตั้งใจตอนสู้กับศัตรู
  function swing(r) {
    for (const o of its.slice()) if (o.hp > 0 && dist(o) < r + .35) { o.shake = 1; snd('block'); fx.at(o.z).pop(o.x, 1, 4);
      if (--o.hp <= 0) { o.on(true); break; } }
    its = its.filter(o => !o.gone); }

  // ── วาด ──
  const goal = () => { if (foe && foe.guard && foe.guard.on) return its.find(o => o.good); if (!ev || ev.end) return null;
    if (ev.got !== undefined) return ev.got < 3 ? its.find(o => o.lens) : its.find(o => o.news); return its.find(o => o.good); };
  const tipOn = () => foe ? foe.guard && foe.guard.tip : ev && (ev.tip || ev.fix);
  function draw(t, put, shade) { for (const k in props) props[k].forEach(m => m.visible = false); const used = {}, tip = tipOn() ? goal() : null; let r = 0;
    rings.forEach(l => l.forEach(m => m.visible = false));
    for (const o of its) { const s = Math.min(1, .3 + (o.age || 0) * 4), wob = Math.sin(t * 40) * (o.shake || 0) * .2; o.tip = o === tip;
      if (o.look && props[o.look]) { const m = props[o.look][used[o.look] = (used[o.look] || 0)]; used[o.look]++;
        if (m) { m.visible = true; m.position.set(o.x, o.look === 'lens' ? Math.abs(Math.sin(t * 3)) * .2 : 0, o.z);
          m.rotation.set(-.25, o.look === 'gift' ? .4 : 0, wob); m.scale.setScalar(s * (o.look === 'gift' ? 1.05 : 1)); shade(o.x, o.z, 1.7); } }
      else if (o.look) { const pure = o.look[0] === '+', big = o.look === '+mushroom' ? 1.35 : 1.1;
        put(o.look.slice(1), pure || !o.show && o.look === '#mask', o.x, o.look === '#mask' ? .4 + Math.sin(t * 3) * .1 : Math.abs(Math.sin(t * 4)) * .08,
          o.z, Math.atan2(P.x - o.x, P.z - o.z) * .5, big * s);
        shade(o.x, o.z, 1.7); }
      if (o.r && !o.lens && (o.need || o.show) && rings[r]) {
        const [a, b, c] = rings[r++], col = o.show === 'yes' ? '#2fbf66' : o.show === 'no' ? '#e8337a' : o.tip ? '#ffb400' : '#5b2fb0';
        for (const m of [a, b, c]) { m.visible = true; m.position.x = o.x; m.position.z = o.z; m.material.color.set(m === a && !o.show ? '#ffffff' : col); }
        a.scale.setScalar(o.r * s); b.scale.setScalar(o.r * s * (1 + (o.tip ? Math.sin(t * 6) * .05 : 0)));
        c.scale.setScalar(Math.max(.001, o.r * (o.p || 0) / (o.need || 1))); } }
    bubble.visible = !!P.guard; if (P.guard) { bubble.position.set(P.x, .75, P.z); bubble.scale.setScalar(1 + Math.sin(t * 4) * .03); }
    shield.visible = !!(foe && foe.guard);
    if (shield.visible) { shield.position.set(foe.x, foe.id === 'chief' ? 1.5 : 1, foe.z);
      shield.scale.setScalar((foe.id === 'chief' ? 1.95 : 1.75) + Math.sin(t * 5) * .05); } }
  /* ป้ายข้อความเป็น HTML ลอยเหนือของแต่ละชิ้น ถ้าของอยู่นอกจอ ป้ายจะเกาะขอบจอพร้อมลูกศรชี้ทาง */
  const V = new T.Vector3(); let box = null, boxT = 0;
  function labels(dt) { const w = innerWidth, h = innerHeight;
    if ((boxT -= dt) <= 0) { boxT = .15; const r = i => $(i).getBoundingClientRect();
      box = { mid: r('sMid'), low: r('sLow').top, pow: r('sPow'), left: r('sLeft'), right: r('sRight') }; }
    const l = its.filter(o => (o.name || o.text) && !o.gone).map(o => [o,
      o.look === 'sign' || o.look === 'news' ? 2.4 : o.look === '+mushroom' ? 2.3 : o.look ? 1.75 : .2]);
    if (foe && foe.guard && foe.guard.on) l.push([{ x: foe.x, z: foe.z, text: `“${foe.guard.text}”`, foe: 1 }, foe.id === 'chief' ? 3.4 : 1.9 * foe.s]);
    stack = [];
    tags.forEach((e, i) => { const q = l[i]; e.hidden = !q; if (!q) return;
      const [o, y] = q, bar = o.p > .06 && !o.lens ? 1 : 0, html = (o.name ? `<b>${o.name}</b>` : '') + (o.text ? `<span>${clean(o.text)}</span>` : '');
      if (e.dataset.v !== html) { e.dataset.v = html; e.innerHTML = html + '<u></u>'; e.w = 0; }
      const c = 'sTag ' + (o.show || (o.foe ? 'foe' : o.tip ? 'tip' : '')); if (e.className !== c) { e.className = c; e.w = 0; }
      if (!e.w) { e.w = e.offsetWidth; e.h = e.offsetHeight; }
      V.set(o.x, y, o.z).project(S.cam);
      const px = (V.x + 1) / 2 * w, py = (1 - V.y) / 2 * h, x = cl(px, e.w / 2 + (box.pow.height > box.pow.width ? box.pow.right + 6 : 8), w - e.w / 2 - 8);
      let top = box.mid.bottom + 6;
      if (x +
        e.w / 2 < box.mid.left - 6) top = box.left.right > x - e.w / 2 ? box.left.bottom + 6 : 30; else if (x - e.w / 2 > box.mid.right +
          6) top = box.right.bottom + 8;
      let b = cl(py, top + e.h, Math.max(top + e.h, box.low - 8));
      for (const s of stack) if (Math.abs(s.x - x) < (s.w + e.w) / 2 + 4 && b - e.h < s.b + 4 && b > s.b - s.h - 4) b = s.b + e.h + 5;
      stack.push({ x, b, w: e.w, h: e.h }); const far = Math.hypot(px - x, py - b) > 46;
      e.style.transform = `translate(${(x - e.w / 2).toFixed(1)}px,${(b - e.h).toFixed(1)}px)`; const u = e.lastChild;
      u.className = far ? 'ar' : bar ? 'pr' : '';
      if (far) u.style.transform = `rotate(${Math.atan2(py - b + e.h / 2, px - x).toFixed(2)}rad)`; else { u.style.transform = '';
        u.style.width = bar ? o.p / o.need * 100 + '%' : ''; } });
    if (askT > 0 && askT < 90 && (askT -= dt) <= 0) $('sAsk').hidden = true; const f = ev && !ev.end && !ev.fix ? cl(ev.t / EV.len[ev.k], 0, 1) : 0;
    $('sAskB').style.width = f * 100 + '%'; }
  return { EV, topics: TP, tick, swing, draw, labels, guard, start, goal, miss, clear, fix,
    reset(s) {
      st = Object.assign(s, { by: TP.map(() => [0, 0]), met: [0, 0, 0, 0, 0], total: 0, right: 0, streak: 0, next: EV.first, ease: 0, last: -1, lastG: -1 });
      clear(); ev = foe = null; askT = 0; $('sAsk').hidden = true; tags.forEach(e => e.hidden = true); chips(); P.guard = 0; },
    get its() { return its; }, get bait() { return bait; }, get ev() { return ev; }, get foe() { return foe; },
      get busy() { return !!ev || !!(foe && foe.guard && foe.guard.on); }, open: free };
}
