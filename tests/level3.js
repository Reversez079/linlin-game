// ชุดทดสอบด่าน 3 ทะเลสาบฟองสบู่ (play.js เรียกใช้): ทุกชุดเริ่มจากผู้เล่นที่ผ่านด่าน 2 แล้ว
module.exports = ({ ready, settle, endTop }) => {
  const PASSED = { v: 1, passed: [1, 2], medal: { 1: 'gold', 2: 'gold' } };
  const boot = async (p, prog = PASSED) => { await p.evaluate(v => localStorage.setItem('linlin-progress', JSON.stringify(v)), prog); await p.reload();
    await ready(p); };
  const load = async (p, s) => { await boot(p);
    await p.evaluate(s => { demo.ui.open(null); demo.L.start({ v: 1, cp: 0, q: 0, round: 0, pure: [], ...s }); Bot.run(5);
      window.calm = () => demo.mons.forEach(m => { if (!m.extra) m.st = 'pure'; });
      window.set = (x, y) => { const P = demo.P; P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = P.sv = P.inv = P.dcd = P.dodge = P.kn = 0; P.hp = 5;
        demo.keys.clear(); };
      window.at2 = v => { const r = demo.R.domElement.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
      window.free = () => demo.L.quests.forEach(q => { q.tick = null; q.done = () => false; }); }, s); };
  // จดหมายทั้ง 3 ใบอยู่ในจอ ไม่มีอะไรบัง
  const cardsClear = async p => { await settle(p); return p.evaluate(() => {
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
      rect = s => document.querySelector(s).getBoundingClientRect(),
      ui = ['#banner', '#left', '#right', '#hint', '#boss', '#toast', '#pick', ...['l', 'r', 'd', 'a', 'j', 'e'].map(k => `#pad [data-k=${k}]`)]
        .filter(s => document.querySelector(s) && document.querySelector(s).offsetWidth).map(s => [s, rect(s)]), bn = rect('#banner'),
      cards = demo.L.bubbles.map(b => {
        const g = b.g.position, q = (x, y) => { const v = g.clone().set(g.x + x, g.y + y, g.z).project(demo.cam); return at2(v); },
        [l, t] = q(-1.7, 4.35), [r, d] = q(1.7, 2.3); return { left: l, top: t, right: r, bottom: d }; }),
      bad = cards.flatMap((c, i) => [...c.left < 0 || c.right > innerWidth || c.top < 0 ? ['ตกจอ' + i] : [],
        ...ui.filter(u => hit(u[1], c)).map(u => u[0] + i)]);
    if (bad.length) console.error(bad.join()); return bn.width > 0 && !bad.length && !['#hp', '#pauseBtn'].some(s => hit(bn, rect(s))); }); };
  const screens = async p => { const o = {}; await load(p, { cp: 1, q: 2 }); if (await p.locator('#upBtn').isVisible()) await p.click('#upBtn');
    await p.evaluate(() => { calm(); set(World3.AT.post - 4.4, 0); Bot.run(60, () => demo.ui.talking); Bot.read();
      Bot.run(300, () => !demo.L.tower.lock); set(World3.TX[1], 0); Bot.run(50); });
    await settle(p);
    o.mail = await p.evaluate(() => { const q = (x, y) => { const v = demo.cam.position.clone().set(x, y, -.5).project(demo.cam); return at2(v); },
      a = q(World3.TX[0] - 1.7, World3.FLOOR - .1), b = q(World3.TX[1] + 1.7, 1.5), n = document.getElementById('banner').getBoundingClientRect();
        return a[0] >= 0 && b[0] <= innerWidth && a[1] >= n.bottom - 2; });
    await p.evaluate(() => { const L = demo.L; for (let i = 0; i < 3; i++) Bot3.climb(false);
      Bot.run(300, () => demo.ui.talking); Bot.read(); Bot.run(20); L.q = 4; set(World3.AT.sort - 5, World3.DEEP); Bot.run(60, () => demo.ui.talking); });
    await settle(p);
    o.talk = await p.evaluate(() => { const r = document.getElementById('talk').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; });
    await p.evaluate(() => { Bot.read(); Bot.run(20); Bot.read(); Bot.run(120); }); o.sort = await cardsClear(p);
    await p.evaluate(() => { for (let i = 0; i < 2; i++) { Bot3.pickMail(true); Bot.run(300, () => demo.ui.talking); Bot.read(); Bot.run(20); Bot.read(); }
      Bot.run(30); demo.L.q = 6; set(150.4, 0); demo.L.cp = 4;
      Bot3.parts.toBoss(); Bot3.parts.dodge(); Bot.run(110); }); o.boss = await cardsClear(p); o.end = await endTop(p); return o; };
  return {
    // เล่นทั้งด่านด้วยปุ่มจริง: ไม่พูดซ้ำ จบแล้วจำผล และสมุดความรู้หน้าด่าน 3 เปิด
    async full3(p) { await boot(p);
      const o = { opens: await p.evaluate(() => LEVEL === 3 && document.querySelector('.where').textContent.includes('ด่าน 3')) }; await p.click('#new');
      Object.assign(o,
        await p.evaluate(() => { const r = {}, heard = {}, say = demo.ui.talk;
          demo.ui.talk = (l, t) => { heard[l[0][1]] = (heard[l[0][1]] || 0) + 1; return say(l, t); };
        for (const k of Bot3.order) { Bot3.parts[k](); r[k] = true; } const twice = Object.keys(heard).filter(k => heard[k] > 1); r.noRepeat = !twice.length;
        if (twice.length) console.error('พูดซ้ำ', twice.join()); const g = Save.progress();
        console.log(`ด่าน 3 บอตใช้ ${Math.round(Bot.t)} วิ เสียหัวใจ ${Bot.lost.hit}+${Bot.lost.boss || 0} ถูก ${demo.L.score.join('')}`);
        r.short = Bot.t < 200; r.fair = Bot.lost.hit < 8;
        r.score = demo.L.score.join('') === '01111'; r.medal = g.medal[3] === 'silver' && g.passed.includes(3);
        r.kept = g.medal[1] === 'gold' && g.medal[2] === 'gold'; r.saveGone = !localStorage.getItem('linlin-level3');
        const miss = Object.keys(Sound.log).filter(n => !Sound.FX[n]); r.sounds = !miss.length; if (miss.length) console.error(miss.join()); return r; }));
      await p.click('#endGo'); const c = await p.locator('#cards').innerText();
      o.endCards = c.includes('1441') && c.includes('เร่งให้รีบทำ') && c.includes('บอกผู้ใหญ่ทันที');
      o.next = await p.locator('#nextLv').innerText() === 'เล่นด่าน 4';
      await p.reload(); await ready(p); await p.click('#title [data-open=book]'); await p.locator('#tabs button').nth(3).click();
      const t = await p.locator('#page').innerText();
      o.book = ['แอบอ้าง', 'รหัสผ่าน', 'ไม่กดลิงก์', '1441', 'ชวนคิดกับคุณครู'].every(s => t.includes(s)) && await p.locator('#tabs .off').count() === 2;
      return o; },
    // จบด่าน 2 แล้วไปด่าน 3 ได้, บันทึกและเล่นต่อได้, ไฟล์บันทึกเสียไม่ทำให้เกมพัง
    async levels3(p) { const o = {}; await boot(p, { v: 1, passed: [1], medal: { 1: 'gold' } }); o.on2 = await p.evaluate(() => LEVEL === 2);
      await p.evaluate(() => { demo.ui.open(null); Save.pass(2, 'silver');
        demo.ui.end({ medal: 'silver', isNew: true, saved: 9, savedAll: 12, first: 4, all: 6 }); });
      await p.click('#endGo'); await Promise.all([p.waitForEvent('load'), p.click('#nextLv')]); await ready(p);
      o.goes3 = await p.evaluate(() => LEVEL === 3 && demo.ui.talking && !location.hash);
      await p.evaluate(() => { for (const k of ['dock', 'bridge', 'mail', 'dive']) Bot3.parts[k](); }); await p.reload(); await ready(p);
      await p.click('#cont');
      o.continues = await p.evaluate(() => { Bot.run(3); const { L, P, W } = demo;
        return L.quests[L.q].id === 'sort' && Math.abs(P.x - World3.cps[L.cp][0]) < 1 && P.y === World3.cps[L.cp][1] &&
          W.gates.filter(g => g.open).length === 2 &&
          L.plates.every(r => r.every(p => p.pad.off === p.bad && p.st === (p.bad ? 'stamp' : 'ok'))); });
      o.other2 = await p.evaluate(() => !localStorage.getItem('linlin-level2') && !localStorage.getItem('linlin-level1'));
      await p.evaluate(() => localStorage.setItem('linlin-level3', '{เสีย')); await p.reload(); await ready(p);
      o.broken = await p.locator('#cont').isHidden(); return o; },
    // เดินวิ่งกระโดดมั่ว ๆ ทุกจุด: ไม่ทะลุพื้น เพดานถ้ำ หรือหลุดฉาก และว่ายกลับทางเดิมได้
    async floors3(p) { await load(p, { cp: 2, q: 6 });
      return p.evaluate(() => { const { P, L, W, keys, press } = demo, { run } = Bot, w = World3, o = {}, bad = []; calm();
        W.gates.forEach(g => W.openGate(g.id, true)); free(); W.calm = true; L.q = 3; let seed = 11;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647,
        inside = () => w.grounds.find(([a, b, h, low]) => P.x > a + .1 && P.x < b - .1 && P.y < h - .7 && P.y + 1.4 > low &&
          !(P.x > w.AT.shore && P.x < w.AT.arena && P.y >= w.DEEP - .01) &&
          P.y > -3.3),
        rock = () => P.x > w.AT.roof + .1 && P.x < w.AT.pop - 1 && P.y > w.CEIL - 1.3, spots = [];
          for (const [a, b, h] of w.grounds) for (const x of [a + .5, a + 2, (a + b) / 2, b - 2,
            b - .5]) if (x > -5 && x < 160 && w.topOf(x) === h) spots.push([x, h]);
      spots.push([74, -3], [77, -5], [80, -9], [88, -8], [96, -9], [136.5, -9]); w.pads.forEach(q => !q.off && spots.push([q[0], q[1]]));
      for (const [x, y] of spots) for (let k = 0; k < 4; k++) { set(x, y);
        run(150,
          i => { P.inv = 9; P.hp = 5;
            if (i % 11 === 0) { keys.clear(); keys.add(rnd() < .5 ? 'l' : 'r'); if (rnd() < .6) { press.add('j'); keys.add('j'); }
              if (rnd() < .25) press.add('d'); }
        if (inside() || rock()) { bad.push(`ทะลุ ${x.toFixed(0)},${y}>${P.x.toFixed(1)},${P.y.toFixed(1)}`); return true; }
        if (P.y < -14 || P.x < -6.1 || P.x > w.maxX + .1) { bad.push(`หลุด ${P.x.toFixed(1)},${P.y.toFixed(1)}`); return true; } }); }
      o.solid = !bad.length; if (bad.length) console.error([...new Set(bad)].slice(0, 6).join(' | '));
      set(100, w.DEEP);
      o.back = run(1500,
        () => { keys.add('l'); if (P.y < w.DEEP + 3 || P.x < 76.4) keys.add('j'); else keys.delete('j'); if (P.x < 74 && P.y > -2) press.add('j');
          return P.x < 71 && P.ground && P.y === 0; });
      if (!o.back) console.error('ว่ายกลับ', P.x.toFixed(1), P.y.toFixed(1)); W.calm = false;
      set(19.6, 0); run(5); P.x = 25.4; P.y = -.5; P.vy = -4; run(200, () => P.hp < 5); run(5); o.waterCosts1 = P.hp === 4 && P.x < 20.6;
      if (!o.waterCosts1) console.error('ตกน้ำ', P.hp, P.x, P.y); return o; }); },
    // ศัตรู 11 ตัว: ยืนเฉยโดน, หลบได้ทุกระยะด้วยท่าที่บอก, ปูกันตอนปิดซอง, กล่องปลอมไม่งับคนที่อยู่ไกล, ออกมาไม่เกิน 2 ตัวต่อจอ
    async foes3(p) { await load(p, { cp: 1, q: 5 });
      return p.evaluate(() => { const { P, mons, keys, press } = demo, { run } = Bot, o = {}; free();
        const foes = mons.filter(m => !m.extra), keep = foes.map(() => ({ st: 'idle', hp: 3 })),
      duel = (m, d, s, mode) => { foes.forEach(q => { if (q !== m) q.st = 'pure'; }); set(m.home - s * d, m.y0);
        Object.assign(m, { st: 'idle', tm: .05, x: m.home, alt: 0, up: true, hp: 3, awake: false }); let was = '', atk = 0;
        run(260,
          () => {
            if (m.st === 'attack') {
              if (was !== 'attack') { atk++; if (mode === 'roll') { P.face = m.x > P.x ? 1 : -1; keys.add(P.face > 0 ? 'r' : 'l'); press.add('d'); } }
          if (mode === 'jump' && Math.abs(m.x - P.x) < 2.2 && P.ground && (P.x - m.x) * m.dir > 0) { press.add('j'); keys.add('j'); } } else keys.clear();
          if (mode === 'back' && m.st === 'warn') keys.add(s > 0 ? 'l' : 'r'); was = m.st; return m.st === 'rest'; }); return [P.hp, atk]; };
      o.count = foes.length === 11 && ['angler', 'crab', 'gift'].map(k => foes.filter(m => m.id === k).length).join() === '4,5,2';
      const miss = { hit: 0, n: 0, bad: [] };
      for (const m of foes) for (const s of [-1,
        1]) for (const d of m.id === 'gift' ? [1, 1.5] : [1.75, 2.45, 3.15, 3.85, 4.5]) {
          if (World3.topOf(m.home - s * d) !== m.y0 || m.home - s * d > World3.maxX || World3.swimAt(m.home - s * d, m.y0)) continue;
          const a = duel(m, d, s, 'none'); if (!a[1]) continue; miss.n++; if (a[0] === 4) miss.hit++;
        const b = duel(m, d, s, { crab: 'jump', angler: 'roll', gift: 'back' }[m.id]); if (b[0] < 5) miss.bad.push(m.id + m.home + '@' + d * s); }
      o.hitsIfStill = miss.hit > miss.n * .7; o.dodgeable = !miss.bad.length && miss.n > 40;
      if (miss.bad.length || !o.hitsIfStill) console.error(miss.hit, miss.n, miss.bad.join());
      const strike = (m, st) => { duel(m, 3, 1, 'none'); Object.assign(m, { st, tm: 9, hp: 3 }); set(m.x - 1.4, m.y0); P.face = 1; P.inv = 9;
        for (let k = 0; k < 3; k++) { press.add('a'); run(24); } return m.st === 'pure'; },
        c = foes[0], g = foes[2];
      o.shut = !strike(c, 'idle'); o.open = strike(c, 'rest'); foes.forEach(m => m.st = 'pure'); Object.assign(g, { st: 'idle', hp: 3 }); set(g.home - 3, 0);
      run(200); o.giftWaits = P.hp === 5 && g.st === 'idle'; P.face = 1; keys.add('a'); run(85); keys.delete('a'); run(70); o.giftStar = g.st === 'pure';
      foes.forEach((m, i) => Object.assign(m, keep[i], { up: false, x: m.home })); let most = 0;
      for (let x = 0; x < 160; x += 2.5) { const y = World3.topOf(x); if (y < -20) continue;
        run(25,
          i => { P.x = x; P.y = y; P.vy = 0; P.inv = 9; P.hp = 5;
            if (i > 3) most = Math.max(most, foes.filter(m => m.up && m.root.visible && m.st !== 'pure' && m.id !== 'gift').length); }); }
      o.max2 = most <= 2 && most > 0; return o; }); },
    // ดำน้ำ: กดค้างลอย ปล่อยจม, โดนเบ็ดและเม่นเสีย 1, ผ่านได้โดยไม่เสียหัวใจ, พลาด 2 ครั้งเบ็ดช้าลง
    async swim3(p) { await load(p, { cp: 2, q: 3 });
      return p.evaluate(() => { const { P, W, keys } = demo, { run } = Bot, w = World3, o = {}; calm(); free(); set(75, -5); keys.add('j'); run(40);
        o.up = P.y > -4; const y0 = P.y; keys.clear(); run(60); o.down = P.y < y0 - 1.2; o.bubble = P.swim;
      const rest = h => { h.t = 0; }; W.hooks.forEach(rest); set(80.6, w.DEEP); run(20); o.urchin = P.hp === 4; const h = W.hooks[0]; set(h.x, -9.4); h.t = 0;
      run(200, () => { P.y = -9.4; P.sv = 0; return P.hp < 5; }); o.hook = P.hp === 4; run(120); o.eases = W.ease.hook;
      let best = 0;
      for (const wait of [0, 40, 80, 120, 160]) { W.ease.hook = false; set(74.4, -3); run(wait); P.hp = 5; Bot3.swim(() => P.x > w.AT.pop + .5 && P.ground);
        best = Math.max(best, P.hp); }
      o.clean = best === 5; if (!o.clean) console.error('หัวใจมากสุด', best);
      set(99, w.DEEP); run(5); o.pops = !P.swim && P.ground; return o; }); },
    // หอจดหมาย: ผิดครั้งที่ 1 ไม่เสียหัวใจ ครั้งที่ 2 เสีย 1 และมีตัวช่วย ครั้งที่ 3 ภูตแสงไปนั่งบนใบที่ถูก; คัดจดหมายและบอสผิดโดนบทลงโทษแบบเดียวกับด่านอื่น; ทุกชุดโจทย์ครบ
    async wrong3(p) { await load(p, { cp: 1, q: 2 });
      return p.evaluate(() => { const { P, L, ui } = demo, { run, read } = Bot, o = {}; calm(); set(World3.AT.post - 4.4, 0); run(60, () => ui.talking);
        read(); const w = L.tower, ready = () => run(300, () => !w.lock && !w.pull), txt = () => L.plates[w.f].map(p => p.text).sort().join();
      ready(); let was = txt(); Bot3.climb(true); ready(); o.fall1 = w.miss === 1 && P.hp === 5 && P.y === 0 && P.ground && txt() !== was && !L.guide;
      Bot3.climb(false); ready(); was = txt(); Bot3.climb(true); ready(); run(60);
      o.fall2 = w.f === 1 && w.miss === 2 && P.hp === 4 && P.y === World3.FLOOR && txt() !== was; Bot3.climb(true); ready(); run(5);
      const right = L.plates[1].find(p => !p.bad); o.fall3 = w.miss === 3 && P.hp === 4 && !!L.guide && L.guide[0] === right.x && right.glow.visible;
      // แตะปุ่มสั้น ๆ 2 ครั้งก็ขึ้นถึงแผ่นได้
      demo.press.add('j'); run(8); demo.press.add('j'); run(70); o.shortTap = w.f === 2 || w.miss === 4; ready(); if (w.f === 1) Bot3.climb(false);
      P.hp = 3; Bot3.climb(false); run(3); o.topHeart = P.hp === 4 && P.y === World3.FLOOR * 3; run(300, () => ui.talking); read(); run(10);
      o.mail3 = L.quests[L.q].id === 'dive' && L.cp === 2; P.hp = 5;
      o.words = Content3.tower.floors.every(f => f.sets.length === 2 && f.sets.every(s => s.why && s.bad.includes('*') && !s.ok.includes('*')));
      const pick = (bad, key) => { Bot3.pickMail(bad, key); run(400, () => ui.talking); }, texts = () => L.bubbles.map(b => b.text).sort().join(); L.q = 4;
      set(World3.AT.sort - 5, World3.DEEP); run(60, () => ui.talking); read(); run(20); read(); run(20); const a = texts();
      pick(false); read(); run(200, () => L.crowd.some(m => m.st !== 'pure')); run(30);
      o.first = L.crowd.filter(m => m.st !== 'pure').length === 1 && P.hp === 5; Bot3.rescue(); P.hp = 5; o.newSet = texts() !== a;
      pick(false); read(); run(200, () => L.crowd.filter(m => m.st !== 'pure').length === 2);
      o.second = L.crowd.filter(m => m.st !== 'pure').length === 2 && P.hp === 4; Bot3.rescue(); P.hp = 1; pick(false); read(); run(10);
      o.lastHeart = P.hp === 1; P.hp = 5; Bot3.rescue();
      o.hint = L.bubbles.every(b => b.hint) && L.bubbles.find(b => b.bad).text.includes('*');
      for (let i = 0; i < 2; i++) { pick(true); read(); run(20); read(); } o.score = L.score.slice(0, 2).join('') === '01'; run(30); L.q = 6; L.cp = 4;
      set(150.4, 0);
      Bot3.parts.toBoss(); Bot3.parts.dodge(); pick(false); const note = document.getElementById('explain').textContent.includes('โจมตีอีกชุด'); read();
      run(5); o.angry = note && L.boss.phase === 'dodge' && L.boss.round === 0 && L.boss.hp === 1 && L.score[2] === 0;
      const all = Content3.asks.flat(2);
      o.asks = all.length === 10 && !Content3.asks[0][0].length &&
        all.every(q => q.a[2].includes('*') && q.no.length === 2 && q.no.every(n => n[3] && !n[2].includes('*')) &&
          [q.a, ...q.no].every(n => Content3.channels[n[0]]));
      return o; }); },
    // บอส: ทุกท่าโดนจริงและหลบได้, อ่านได้ไม่จำกัดเวลา, ตีใบปลอมแล้วใบจริงลอยมาให้หัวใจ, ตีโต้ 1 2 3 ครั้งตามรอบ พลาดไม่เสียอะไร, น้ำท่วมครั้งแรกเป็นการซ้อม, ล้มแล้วเริ่มที่จุดพักรอบเดิม
    async boss3(p) { await load(p, { cp: 4, q: 6 });
      return p.evaluate(() => { const { P, L, W, keys, press, ui } = demo, { run } = Bot, b = L.boss, o = {}; calm(); Bot3.parts.toBoss();
      const quiet = r => { b.shots.forEach(s => demo.scene.remove(s.g)); b.shots.length = 0; W.raft(false);
        Object.assign(b, { phase: 'dodge', round: r, plan: [], next: null, t: 99, flood: null, hp: 1 }); },
        act = (r, kind, x, f, n = 230) => { quiet(r); set(x, 0); run(2); L.fire(kind); run(n, i => { keys.clear(); if (f) f(i); }); keys.clear();
          return P.hp; },
        jump = () => { const w = b.shots.find(s => s.kind === 'wave' && s.x - P.x < 1.8 && s.x > P.x - .5);
          if (w) { if (P.ground) press.add('j'); keys.add('j'); } },
          M = L.XS[1];
      for (const r of [0, 1, 2]) { o['wave' + r] = act(r, 'wave', M) === 4; o['jump' + r] = act(r, 'wave', M, jump) === 5; } o.hook = act(0, 'hook', M) === 4;
      o.hookWalk = [L.LX + .5, M, World3.maxX].every(x => act(0, 'hook', x, () => keys.add(x > M ? 'l' : 'r')) === 5); o.geyser = act(1, 'geyser', M) === 4;
      const gap = () => { if (!b.shots.length) return; const ok = x => x > L.LX + .2 && x < World3.maxX && b.shots.every(s => Math.abs(s.x - x) > 1.3);
        for (let k = 0; k < 6; k += .1) for (const s of [-1, 1]) if (ok(P.x + s * k)) { Bot.steer(P.x + s * k, .05); return; } };
      o.geyserWalk = [L.LX + .5, M, World3.maxX].every(x => act(1, 'geyser', x, gap) === 5);
      o.practice = act(2, 'flood', 151.6, null, 560) === 5 && P.ground && World3.RX.some(x => Math.abs(x - P.x) < .1) && !b.flood;
      o.flood = act(2, 'flood', 151.6, null, 460) < 5;
      act(2, 'flood', 151.6, null, 60); o.guide = !!L.guide && document.getElementById('banner').textContent.includes(Content3.flood.text); run(420);
      o.raft = [L.LX + .4, 151.6, M,
        World3.maxX].every(x => act(2, 'flood', x,
          i => { const r = World3.RX.reduce((a, q) => Math.abs(q - x) < Math.abs(a - x) ? q : a); Bot.steer(r, .2); if (i === 30) press.add('j');
            if (i > 30 && i < 60) keys.add('j'); if (i > 60 && P.ground && P.y < .5 && i % 40 === 0) { press.add('j'); }
            if (i > 60 && P.y < 1.6) keys.add('j'); },
          460) === 5);
      o.raftGone = World3.RAFT.every(i => World3.pads[i].off);
      quiet(0); set(M, 0); b.t = 0; run(300, () => ui.talking); Bot.read(); run(110); const x0 = L.bubbles.map(c => c.g.position.x.toFixed(1)).join();
      run(1800);
      o.noClock = L.wave && !L.wave.lock && L.bubbles.every(c => c.on) && P.hp === 5 && x0 === L.bubbles.map(c => c.g.position.x.toFixed(1)).join();
      P.hp = 3; Bot3.pickMail(true); run(150); o.heart = P.hp === 4; o.drops = b.hp === 0; run(300, () => ui.talking); Bot.read(); run(5);
      o.next = b.round === 1 && b.phase === 'dodge' && L.score[2] === 1;
      const volleys = r => { quiet(r); set(M, 0); b.t = 0; run(300, () => ui.talking); Bot.read(); run(110); Bot3.pickMail(true); let miss = P.hp;
        // รอบ 2 ปล่อยให้ตก จดหมายต้องลอยรอและไม่เสียหัวใจ
        if (r === 1) { run(900); o.waits = L.wave.rally.st === 'wait' && P.hp >= miss && b.hp === 1; } let n = 1, was = 0;
        for (let k = 0; k < 9 && !ui.talking; k++) { run(300, () => ui.talking || ['in', 'wait'].includes(L.wave.rally.st));
          if (!ui.talking) { n++; was = L.wave.rally.n;
          run(400, i => { const f = L.wave.rally.b.fly; if (f && f.t < .7) return; Bot.steer(L.wave.rally.b.g.position.x, .8); if (i % 12 === 0) press.add('a');
            return L.wave.rally.st === 'out'; }); keys.clear(); } }
        Bot.read(); run(5); return n; };
      o.rally = volleys(1) === 2 && volleys(2) === 3; L.stage.stop(); b.phase = 'dodge'; b.round = 1;
      quiet(1); W.heals.forEach(h => { h.visible = false; }); set(M, 0); P.hp = 1; L.fire('hook'); run(300, () => L.down > 0); run(140);
      o.retry = P.hp === 5 && Math.abs(P.x - World3.cps[4][0]) < 1 && b.phase === 'wait' && b.round === 1; return o; }); },
    // ดาว 50 ดวงเก็บถึงทุกดวง ไม่ซ้อนแท่น และโหมดเก็บดาวที่เหลือไปถูกช่วง
    async stars3(p) { const o = {}; await boot(p);
      o.reach = await p.evaluate(() => {
        const w = World3,
          bad = w.stars.filter(([x, y]) => { if (w.grounds.some(([a, b, h, low]) => x > a && x < b && y < h + .3 && y > low && h > w.DEEP)) return true;
            if (w.swimAt(x, y) || Math.abs(x - w.AT.rise) < 1.4) return x > w.AT.roof && y > w.CEIL - .5 && x < w.AT.pop;
        let best = -99;
        for (let dx = -3.2; dx <= 3.2; dx += .2) { const g = w.topOf(x + dx); if (g > -20 && g <= y) best = Math.max(best, g);
          w.pads.forEach(q => {
            if (Math.abs(q[0] - x - dx) < q[2] && q[1] <= y && q[5] !== 'raft') best = Math.max(best, q[1] + (q[4] ? q[4] ** 2 / 48 - 2.9 : 0)); }); }
        return y - best > 3.9; });
        if (bad.length) console.error(JSON.stringify(bad)); return !bad.length; }); const N = await p.evaluate(() => World3.stars.length); o.fifty = N === 50;
          o.zones = await p.evaluate(() => Save.zones(3).length === 6); if (N !== 50) console.error('ดาว ' + N);
      o.clear = await p.evaluate(() => World3.stars.every(([x, y]) => !World3.pads.some(q => q[5] !== 'raft' && Math.abs(q[0] - x) < q[2] + .2 &&
        y < q[1] + .5 &&
        y > q[1] - (q[5] === 'pop' ? 1.6 : .5))));
      const pick = await p.evaluate(() => [Save.zones(3)[1].left[2], Save.zones(3)[3].left[4]]);
      await boot(p,
        { ...PASSED, passed: [1, 2, 3], medal: { 1: 'gold', 2: 'gold', 3: 'silver' },
          stars: { 3: [...Array(N).keys()].map(i => pick.includes(i) ? 0 : 1).join('') } });
      await p.click('#title [data-open=levels]'); await p.click('[data-hunt="3"]'); o.twoZones = await p.locator('#huntZ button').count() === 2;
      await Promise.all([p.waitForEvent('load'), p.click('#huntZ button >> nth=1')]); await ready(p);
      Object.assign(o,
        await p.evaluate(pick => {
          const { P, L, mons, W } = demo, { run } = Bot, r = {}, goal = () => document.getElementById('goal'),
            get = i => { P.x = World3.stars[i][0]; P.y = World3.stars[i][1] - .8; P.vx = P.vy = 0; run(3); };
          run(20);
        r.hunting = L.hunt && !demo.ui.talking && mons.every(m => m.st === 'pure') && W.gates.every(g => g.open);
        r.goal = goal().textContent.includes('ทางดำน้ำ'); get(pick[1]); P.x = 86; P.y = World3.DEEP; const h0 = P.hp; run(260); r.noHooks = P.hp === h0;
        r.next = goal().textContent.includes('สะพานฟองเด้ง') && !!goal().querySelector('i.back');
        get(pick[0]); run(200);
        r.full = Save.total(3).pct === 100 && demo.ui.screen === 'end' && document.getElementById('endH').textContent.includes('100%'); return r; },
          pick));
          return o; },
    // ฟองเด้งแตกแล้วกลับมา, ขึ้นใบบัวได้, กล่องของขวัญจริงให้หัวใจครั้งเดียว, ลำฟองพุ่งขึ้นลานวาฬ, ฉลองเมื่อช่วยครบ
    async extras3(p) { await load(p, { cp: 1, q: 5 });
      const o = await p.evaluate(() => { const { P, W, keys } = demo, { run, tap } = Bot, w = World3, o = {}; calm(); free(); const q = w.pads[2];
        set(42.5, 3); o.pops = run(60, () => q.off); o.back = run(120, () => !q.off);
      set(42.5, 2); let top = -9;
      o.lily = run(260,
        i => { if (i > 20 && P.vy < 2 && P.jumps > 0 && P.y < 4.6 && P.y > 2) { press0(); } keys.add('j'); top = Math.max(top, P.y);
          return P.ground && Math.abs(P.y - 4.7) < .05; });
      function press0() { demo.press.add('j'); } if (!o.lily) console.error('ใบบัว', top.toFixed(1)); keys.clear();
      o.boxes = W.boxes.every(b => { set(b.x - 1.2, b.y); P.face = 1; run(5); tap('a'); run(40); return b.open && !b.g.visible; });
      o.hearts = W.heals.filter(h => h.visible).length === 4; set(W.boxes[1].x, W.boxes[1].y); P.hp = 3; run(20); o.heartOnce = P.hp === 4;
      o.rise = Bot3.parts.rise.length === 0 &&
        [-.9, 0, .9].every(dx => { set(w.AT.rise + dx, w.DEEP);
          const ok = run(700,
            i => { keys.add('j'); if (i === 2 || i === 30) demo.press.add('j'); Bot.steer(P.y > .8 ? w.AT.arena + 1.6 : w.AT.rise, .2);
              return P.ground && P.y > -.2 && P.x > w.AT.arena; });
          keys.clear(); return ok; });
      return o; });
      o.party = await p.evaluate(() => { demo.ui.open(null); demo.ui.end({ medal: 'gold', isNew: true, saved: 11, savedAll: 11, first: 5, all: 5 });
        return document.getElementById('party').textContent.includes('ทะเลสาบ'); });
      return o; },
    async desktop3(p) { const o = await screens(p); o.noPad = await p.locator('#pad').isHidden(); return o; }, phone3: screens, upright3: screens
  };
};
