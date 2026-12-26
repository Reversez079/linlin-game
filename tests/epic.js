/* ฉากอลังการของบอส: epic1-5 = เล่นจบรอบและจบด่านแล้ววัดว่าเอฟเฟกต์ของฉากเพิ่มการวาดไม่เกิน 10 ครั้งต่อเฟรม
   วัดด้วยการวาดเฟรมเดียวกันสองครั้ง (มีและไม่มีของในฉากอลังการ) จึงไม่ปนกับเพื่อนหรือศัตรูที่เข้าออก */
const BOSS = [null, { cp: 6, q: 12, gems: [1, 1, 1], go: 'to(204)' }, { cp: 4, q: 8, gems: [1, 1, 1], go: 'to(World2.AT.boss - 12.6, World2.PEAK)' },
  { cp: 4, q: 6, go: 'to(demo.L.LX + 2.6, 0)' }, { cp: 5, q: 3, go: 'to(demo.L.LX + 2.4, 0)' },
  { cp: 5, q: 8, go: 'to(World5.AT.arena + 1.8, World5.PEAK)' }];
module.exports = ({ ready, url }) => {
  const open = async (p, lv) => { if (lv > 1) { await p.goto('about:blank'); await p.goto(url + '#lv=' + lv); await ready(p); }
    if (await p.locator('#upBtn').isVisible()) await p.click('#upBtn');
    await p.evaluate(s => { const { ui, L, P, mons, R, scene, cam, epic, press } = demo; ui.open(null);
      L.start({ v: LEVEL === 1 ? 5 : 1, round: 0, gems: [], stars: [], pure: [], ...s }); Bot.run(5); if (ui.talking) Bot.read();
      mons.forEach(m => { if (!m.extra) m.st = 'pure'; });
      window.to = (x, y) => { P.x = P.safe = x; P.y = P.safeY = y === undefined ? P.y : y; P.vx = P.vy = P.dodge = P.kn = P.inv = 0; demo.keys.clear();
        Bot.run(2); };
      window.talkOut = () => { for (let i = 0; i < 6 && Bot.run(40, () => ui.talking); i++) Bot.read(); };
      // จำนวนครั้งวาดที่ฉากอลังการเพิ่มในเฟรมนี้
      R.setPixelRatio(1); R.setSize(96, 54, false); R.shadowMap.autoUpdate = false; // ภาพเล็ก: นับแค่จำนวนครั้งวาด ไม่แย่งเครื่องกับชุดอื่น
      const calls = () => { R.render(scene, cam); return R.info.render.calls; };
      window.more = () => { const on = epic.warm().filter(o => o.visible); if (!on.length) return 0; const a = calls(); on.forEach(o => { o.visible = false; });
        const b = calls(); on.forEach(o => { o.visible = true; }); return a - b; };
      window.watch = (n, f) => { let top = 0, i = 0;
        for (; i < n; i++) { P.hp = 5; Bot.run(1); if (i % 8 === 0) top = Math.max(top, more()); if (f && f(i)) break; }
        return { top, i }; };
      window.quiet = r => { const b = L.boss; b.shots.forEach(s => scene.remove(s.g)); b.shots.length = 0;
        Object.assign(b, { plan: [], next: null, t: 99, round: r }); };
      window.tap = () => press.add('a');
      // ฉากเปิดตัว: บอสซ่อนอยู่ก่อน มีป้ายชื่อ บอสไม่กระโดดในเฟรมเดียว จบแล้วไฟกลับมาเท่าเดิม; skip = กดข้ามที่วินาทีนี้
      const lamps = () => { let n = 0; scene.traverse(o => { if (o.isLight) n += o.intensity; }); return n; }, lamp0 = lamps();
      window.clean = () => !L.act && Math.abs(lamps() - lamp0) < .2 && !document.body.classList.contains('epic') &&
        !document.getElementById('epic').classList.contains('card');
      window.enter = skip => { const k = L.boss.m.root, o = { hid: false, card: false, jump: 0 }; let was = null, y = 0;
        eval(s.go); const S2 = L.stage; Bot.run(3); o.hid = !k.visible || k.scale.x < .1 || k.position.y < y - 5; o.start = S2.id === 'intro';
        const w = watch(320, i => { if (skip && S2.q > skip) press.add('a'); if (document.getElementById('epic').classList.contains('card')) o.card = true;
          if (k.visible && was && was.y > y - 5) o.jump = Math.max(o.jump, k.position.distanceTo(was)); was = k.visible ? k.position.clone() : null;
          return !S2.on; });
        return { ok: o.hid && o.start && o.card && o.jump < 1.2 && clean() && ui.talking, o, top: w.top, n: w.i }; };
      window.finale = (id, n = 260) => { const S2 = L.stage; const k = L.boss.m.root, y = k.position.y; let seen = false, hurt = 0, was = null, jump = 0;
        const w = watch(n, () => { if (P.hurt > 0) hurt = 1; const v = k.visible && k.position.y > y - 5;
          if (v && was) jump = Math.max(jump, k.position.distanceTo(was)); was = v ? k.position.clone() : null;
          if (S2.on && S2.id === id) seen = true; return seen && !(S2.on && S2.id === id); }); return { ok: seen && !hurt && jump < 1.2, jump, top: w.top }; };
      if (LEVEL === 5) eval(s.go); }, BOSS[lv]); };
  const cost = (r, o, name) => { o[name] = r > 0 && r <= 10; if (!o[name]) console.error(name, 'เพิ่ม', r, 'ครั้งวาดต่อเฟรม'); };
  const out = (r, keys) => { const o = {};
    for (const k of keys) { o[k] = r[k].ok; if (!o[k]) console.error(k, JSON.stringify(r[k])); cost(r[k].top, o, k + 'Cost'); }
    if (process.env.LOG) console.log(keys.map(k => k + ' ' + r[k].top).join(', ')); return o; };
  const hitKing = lv => async p => { await open(p, lv);
    const r = await p.evaluate(lv => { const { L, P } = demo, b = L.boss, o = {}; o.intro = enter(lv === 2 && 1);
      if (lv === 2) o.intro.ok = o.intro.ok && o.intro.n < 160; talkOut();
      Bot.run(200, () => b.phase === 'dodge'); const x = b.m.root.position.x, y = P.y, beat = n => { quiet(n);
        Object.assign(b, { phase: 'stun', stun: 9, hp: 1 }); to(x - 2.1, y); P.face = 1; Bot.run(20); tap(); Bot.run(60, () => b.round === n + 1); };
      beat(0); o.fin = finale('fin'); Bot.run(30); o.back = b.phase === 'dodge' && b.round === 1 && clean() && b.m.root.scale.x > .9;
      // กลับจุดพักกลางฉาก: ฉากเลิกทันที ไม่ค้าง และเล่นต่อได้
      beat(2); Bot.run(30); const mid = L.stage.on; L.respawn(); o.stop = mid && !L.stage.on && clean() && b.round === 2 && b.phase === 'wait'; Bot.run(5);
      eval(lv === 1 ? 'to(204)' : 'to(World2.AT.boss - 12.6, World2.PEAK)'); Bot.run(10); o.once = !L.stage.on; talkOut();
      Bot.run(200, () => b.phase === 'dodge');
      beat(2); finale('fin'); o.win = finale('win'); Bot.run(60, () => b.phase === 'done'); o.end = b.phase === 'done' && clean(); return o; }, lv);
    return { ...out(r, ['intro', 'fin', 'win']), back: r.back, stop: r.stop, once: r.once, end: r.end }; };
  return {
    epic1: hitKing(1), epic2: hitKing(2),
    async epic3(p) { await open(p, 3);
      const r = await p.evaluate(() => { const { L } = demo, b = L.boss, o = {}; o.intro = enter(); talkOut(); Bot.run(200, () => b.phase === 'dodge');
        quiet(0); b.t = 0; Bot.run(300, () => L.wave || demo.ui.talking); talkOut(); Bot.run(400, () => L.wave && !L.wave.lock && !(L.wave.hold > 0));
        const q = L.bubbles.find(c => c.on && c.bad); to(q.g.position.x, 0); Bot.run(10); tap(); o.fin = finale('fin'); o.fin.ok = o.fin.ok && b.hp === 0;
        Bot.run(200, () => demo.ui.talking || demo.ui.screen); o.told = clean(); talkOut(); Bot.run(200, () => b.phase === 'dodge'); o.next = b.round === 1;
        quiet(2); L.finish(); o.win = finale('win'); Bot.run(60, () => b.phase === 'done'); o.end = b.phase === 'done' && clean(); return o; });
      return { ...out(r, ['intro', 'fin', 'win']), told: r.told, next: r.next, end: r.end }; },
    async epic4(p) { await open(p, 4);
      const r = await p.evaluate(() => { const { L } = demo, b = L.boss, o = {}; o.intro = enter(); talkOut(); Bot.run(200, () => b.phase === 'dodge');
        quiet(0); L.finish(); o.fin = finale('fin'); Bot.run(30); o.next = b.round === 1 && b.phase === 'dodge' && clean();
        quiet(2); L.finish(); finale('fin'); o.win = finale('win'); Bot.run(60, () => b.phase === 'done'); o.end = b.phase === 'done' && clean(); return o; });
      return { ...out(r, ['intro', 'fin', 'win']), next: r.next, end: r.end }; },
    // ด่าน 5: เปิดตัวข้ามได้ / กำปั้นหมดแรงแตกให้เห็น / ท่าคู่หูทั้ง 3 จบเองได้แม้ไม่กดเลย / ไม่โดนโจมตี / ฟ้าสว่างหลังชนะ / แถบบนจอกลับมา
    async epic5(p) { await open(p, 5);
      const r = await p.evaluate(() => { const { L, P, press, ui, scene } = demo, b = L.boss, o = {}, K = World5.PEAK, king = b.m.root, tops = {},
          bar = () => document.body.classList.contains('epic');
        // เปิดตัว: ตัวใหญ่ขึ้นทีละนิด ไม่กระโดด, กดข้ามได้
        let big = 0, jump = 0, was = king.position.clone(), s0 = king.scale.x, n = 0;
        const step = () => { big = Math.max(big, king.scale.x); jump = Math.max(jump, king.position.distanceTo(was), Math.abs(king.scale.x - s0) * 3);
          was = king.position.clone(); s0 = king.scale.x; };
        tops.intro = watch(400,
          i => { if (i > 3) step(); else { was = king.position.clone(); s0 = king.scale.x; } n = i; if (i === 90) press.add('a'); return ui.talking; }).top;
        o.giant = big > 2.4; o.grow = jump < 1.2; o.skip = n < 180; o.bars = !bar(); talkOut(); Bot.run(200, () => b.phase === 'dodge');
        if (!o.grow) console.error('ราชาขยับเร็วสุด', jump);
        // กำปั้นที่ติดพื้นหมดแรง ต้องค่อย ๆ แตก ไม่หายในเฟรมเดียว
        quiet(0); L.fight(); b.t = .01; let s = null; Bot.run(2400, () => { P.hp = 5; P.inv = .2; P.x = L.XS[1]; return !!(s = L.stuck()); });
        s.f.hp = .5; P.x = s.x - 1.4; P.y = K; P.face = 1; Bot.tap('a'); Bot.run(30, () => s.f.hp <= 0); let left = 0;
        while (s.g.parent && left < 60) { Bot.run(1); left++; } o.crack = left >= 8;
        // ท่าคู่หู: รอบ 1 กดปุ่ม, รอบ 2 ไม่กดอะไรเลย
        const end = (name, press1) => { let hurt = 0, far = 0, x = P.x, y = P.y, t = 0;
          const w = watch(700,
            i => { if (press1 && i === 20) tap(); if (P.hurt > 0) hurt = 1; far = Math.max(far, Math.hypot(P.x - x, P.y - y)); x = P.x; y = P.y;
            if (L.act && Math.random() < .2) L.act.any = true; t = i; return b.phase !== 'combo'; });
          tops[name] = w.top; o[name] = b.phase !== 'combo' && !L.act && !hurt && far < 1.6; if (!o[name]) console.error(name, b.phase, hurt, far, t);
          return t; };
        quiet(0); Object.assign(b, { phase: 'stun', stun: 9, hp: .01 }); L.fists.forEach(f => { f.busy = false; }); Bot.run(50); P.x = b.x - 1.5; P.y = K;
        P.face = 1;
        Bot.tap('a'); Bot.run(60, () => b.phase === 'combo'); end('spin', true); o.next = b.round === 1 && b.hp === 1;
        Bot.run(300, () => { P.hp = 5; return b.phase === 'dodge'; }); quiet(1); L.fight(); Bot.run(120); L.veil.forEach(v => { v.hp = 0; }); b.hp = .02;
        Bot.run(600, () => { P.hp = 5; P.inv = 2; demo.keys.add('a'); demo.keys[P.y < b.y + K + .6 ? 'add' : 'delete']('j'); return b.phase === 'combo'; });
        demo.keys.clear(); o.wait = end('dive', false) > 300; o.next2 = b.round === 2;
        Bot.run(300, () => { P.hp = 5; return b.phase === 'dodge'; }); quiet(2); L.fight(); const push = () => { demo.keys.add('a'); };
        Bot.run(60, push); L.beam.k = .97; Bot.run(120, () => { push(); return !!L.beam.ready; }); demo.keys.clear();
        o.ready = L.beam.ready && b.phase === 'beam';
        tops.beam = watch(700, () => b.phase !== 'beam').top; o.beam = b.phase === 'last'; o.size = b.size > 1.2;
        const bg = scene.background; let sky = 0; Bot.run(60); P.x = b.x - 1.6; P.y = K; P.face = 1; Bot.tap('a'); Bot.run(60, () => b.phase === 'end');
        const f0 = scene.fog.color.clone(); Bot.run(1); sky = Math.hypot(scene.fog.color.r - f0.r, scene.fog.color.b - f0.b);
        tops.win = watch(260, () => b.phase === 'done').top; o.sky = scene.background === bg && World5.PEAK && demo.W.mood === 0 && sky < .05; o.hud = !bar();
        o.tops = tops; return o; });
      const { tops, ...o } = r; for (const k in tops) cost(tops[k], o, k + 'Cost'); if (process.env.LOG) console.log(tops); return o; } };
};
