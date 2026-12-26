// ชุดทดสอบด่าน 4 ถ้ำผลึกสายรุ้ง (play.js เรียกใช้): ทุกชุดเริ่มจากผู้เล่นที่ผ่านด่าน 3 แล้ว
module.exports = ({ ready, settle, endTop }) => {
  const PASSED = { v: 1, passed: [1, 2, 3], medal: { 1: 'gold', 2: 'gold', 3: 'gold' } };
  const boot = async (p, prog = PASSED) => { await p.evaluate(v => localStorage.setItem('linlin-progress', JSON.stringify(v)), prog); await p.reload();
    await ready(p); };
  const load = async (p, s) => { await boot(p);
    await p.evaluate(s => { demo.ui.open(null); demo.L.start({ v: 1, cp: 0, q: 0, round: 0, pure: [], ...s }); Bot.run(5);
      window.calm = () => demo.mons.forEach(m => { if (!m.extra) m.st = 'pure'; });
      window.set = (x, y = 0) => { const P = demo.P; P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = P.inv = P.dcd = P.dodge = P.kn = 0; P.hp = 5;
        demo.keys.clear(); };
      window.at2 = (x, y, z) => { const v = demo.cam.position.clone().set(x, y, z).project(demo.cam), r = demo.R.domElement.getBoundingClientRect();
        return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
      window.free = () => demo.L.quests.forEach(q => { q.tick = null; q.done = () => false; }); }, s); };
  // กล่องในฉาก [x ซ้าย, y ล่าง, x ขวา, y บน, z] ทุกอันอยู่ในจอ และไม่มีแผ่นบนจอบัง
  const clear = async (p, fn) => { await settle(p); return p.evaluate(boxes => { const rect = s => document.querySelector(s).getBoundingClientRect(),
      ui = ['#banner', '#goal', '#right', '#hint', '#boss', '#toast', '#pick', '#hp', '#pauseBtn',
        ...['l', 'r', 'd', 'a', 'j', 'e'].map(k => `#pad [data-k=${k}]`)]
        .filter(s => document.querySelector(s) && document.querySelector(s).offsetWidth).map(s => [s, rect(s)]), bn = rect('#banner'),
      bad = boxes.flatMap(([a, b, c, d, z], i) => { const [l, t] = at2(a, d, z), [r, u] = at2(c, b, z);
        return [...l < 0 || r > innerWidth || t < 0 ? ['ตกจอ' + i] : [],
        ...ui.filter(([, q]) => q.left < r && q.right > l && q.top < u && q.bottom > t).map(q => q[0] + i)]; });
      if (bn.width &&
        ['#hp', '#pauseBtn'].some(s => { const q = rect(s);
          return q.left < bn.right && q.right > bn.left && q.top < bn.bottom && q.bottom > bn.top; })) bad.push('ใบประกาศทับแถบบน');
      if (bn.width && (bn.left < 0 || bn.right > innerWidth)) bad.push('ใบประกาศล้นจอ');
      if (bad.length) console.error(bad.join()); return !bad.length; }, await p.evaluate(fn)); };
  const machineBox = i => `[3.95, 2.7, 1.45].map(y => [World4.AT.mach[${i}][2] - 2.35, y - .55, World4.AT.mach[${i}][2] + 2.35, y + .55, -.9])` +
    `.concat([[World4.AT.mach[${i}][0] - .9, .8, World4.AT.mach[${i}][0] + .9, 1.3, -.4]])`;
  const screens = async p => { const o = {}; await load(p, {}); if (await p.locator('#upBtn').isVisible()) await p.click('#upBtn');
    await p.evaluate(() => { set(World4.npcX.pebble - .9); Bot.run(3); demo.press.add('e'); Bot.run(8, () => demo.ui.talking); Bot.read(); Bot.run(5);
      set(11.4); Bot.run(170); });
    o.train = await clear(p, machineBox(0));
    await p.evaluate(() => { calm(); demo.L.q = 2; demo.L.rs[0] = 1; set(World4.AT.mach[1][0]); Bot.run(60, () => demo.ui.talking); }); await settle(p);
    o.ask = await p.evaluate(() => demo.ui.talking); await p.evaluate(() => { Bot.read(); Bot.run(50); }); o.hall = await clear(p, machineBox(1));
    await p.evaluate(() => { const L = demo.L; set(World4.AT.mach[1][1]); Bot4.answer(); L.enter(2); Bot.read(); L.rocks.forEach(r => r.hp = 0);
      L.pics.on = true; L.pics.draw(); set(202.4); Bot.run(170); });
    o.pics = await clear(p, 'World4.PIC.at.flatMap(x => [[x - 2.65, 1.35, x + 2.65, 4.4, -1.4], [x - 1.5, 4.4, x + 1.5, 5, -1.35]])');
    await p.evaluate(() => { const L = demo.L; L.leave(); L.q = 3; L.cp = 5; calm(); set(World4.AT.arena - 1); Bot4.parts.toBoss(); Bot4.parts.dodge();
      Bot.run(60, () => demo.ui.talking); Bot.read(); Bot.run(60); });
    o.boss = await clear(p, 'demo.L.XS.map(x => [x - 1.85, 2.98, x + 1.85, 4.12, -.7])');
    await p.evaluate(() => { demo.L.boss.round = 2; Bot4.pick(); Bot.run(200, () => demo.L.route.on); Bot.run(60); });
    o.route = await clear(p, 'demo.L.route.m.map(m => [m.x - .7, m.y - .6, m.x + .7, m.y + .6, -.75])'); o.end = await endTop(p); return o; };
  return {
    // เล่นทั้งด่านด้วยปุ่มจริง: ไม่พูดซ้ำ จบแล้วจำผล และสมุดความรู้หน้าด่าน 4 เปิด
    async full4(p) { await boot(p);
      const o = { opens: await p.evaluate(() => LEVEL === 4 && document.querySelector('.where').textContent.includes('ด่าน 4')) }; await p.click('#new');
      Object.assign(o,
        await p.evaluate(() => { const r = {}, heard = {}, say = demo.ui.talk;
          demo.ui.talk = (l, t) => { heard[l[0][1]] = (heard[l[0][1]] || 0) + 1; return say(l, t); };
        for (const k of Bot4.order) { Bot4.parts[k](); r[k] = true; } const twice = Object.keys(heard).filter(k => heard[k] > 1); r.noRepeat = !twice.length;
        if (twice.length) console.error('พูดซ้ำ', twice.join());
        const g = Save.progress();
        console.log(`ด่าน 4 บอตใช้ ${Math.round(Bot.t)} วิ เสียหัวใจ ${Bot.lost.hit}+${Bot.lost.boss || 0} ถูก ${demo.L.score.join('')}`);
        r.short = Bot.t < 215; r.fair = (Bot.lost.boss || 0) < 8;
        r.score = demo.L.score.join('') === '011111'; r.medal = g.medal[4] === 'silver' && g.passed.includes(4);
        r.kept = [1, 2, 3].every(i => g.medal[i] === 'gold'); r.saveGone = !localStorage.getItem('linlin-level4');
        const miss = Object.keys(Sound.log).filter(n => !Sound.FX[n]); r.sounds = !miss.length; if (miss.length) console.error(miss.join()); return r; }));
      await p.click('#endGo'); const c = await p.locator('#cards').innerText();
      o.endCards = ['ละเมิดลิขสิทธิ์', 'มาตรา 5, 7', 'มาตรา 6', 'มาตรา 8', 'มาตรา 9', 'มาตรา 10'].every(s => c.includes(s));
      o.next = await p.locator('#nextLv').innerText() === 'เล่นด่าน 5'; await p.reload(); await ready(p); await p.click('#title [data-open=book]');
      await p.locator('#tabs button').nth(4).click();
      const t = await p.locator('#page').innerText();
      o.book = ['มาตรา 5', 'มาตรา 10', 'ดักรับข้อมูล', 'ชวนคิดกับคุณครู'].every(s => t.includes(s)) && await p.locator('#tabs .off').count() === 1;
      return o; },
    // จบด่าน 3 แล้วไปด่าน 4 ได้, บันทึกห้องที่ผ่านแล้ว, ออกจากเกมกลางห้องแล้วเริ่มที่โถง, ไฟล์บันทึกเสียไม่ทำให้เกมพัง
    async levels4(p) { const o = {}; await boot(p, { v: 1, passed: [1, 2], medal: { 1: 'gold', 2: 'gold' } }); o.on3 = await p.evaluate(() => LEVEL === 3);
      await p.evaluate(() => { demo.ui.open(null); Save.pass(3, 'silver');
        demo.ui.end({ medal: 'silver', isNew: true, saved: 9, savedAll: 11, first: 4, all: 5 }); });
      await p.click('#endGo'); await Promise.all([p.waitForEvent('load'), p.click('#nextLv')]); await ready(p);
      o.goes4 = await p.evaluate(() => LEVEL === 4 && demo.ui.talking && !location.hash);
      await p.evaluate(() => { for (const k of ['mouth', 'cross', 'wire']) Bot4.parts[k](); Bot4.enter(0); Bot4.save([Bot4.inRoom(1)[0]]); Bot.run(30); });
      await p.reload(); await ready(p); await p.click('#cont');
      o.continues = await p.evaluate(() => { Bot.run(3); const { L, P, W } = demo;
        return L.quests[L.q].id === 'cave' && L.rs.join() === '0,2,0' && P.x === World4.cps[1][0] && L.reg === 0 && !World4.pads[0].off && W.doors[1].done &&
          !W.doors[0].done; });
      o.keyBack = await p.evaluate(() => { Bot.read(); Bot4.enter(0); Bot.steer(106); Bot.run(200, () => { Bot.steer(106); return !!demo.L.held(); });
        demo.keys.clear(); return !!demo.L.held(); });
      o.others = await p.evaluate(() => [1, 2, 3].every(i => !localStorage.getItem('linlin-level' + i)));
      await p.evaluate(() => localStorage.setItem('linlin-level4', '{เสีย')); await p.reload(); await ready(p);
      o.broken = await p.locator('#cont').isHidden(); return o; },
    // เดินวิ่งกระโดดมั่ว ๆ ทุกจุด: ไม่ทะลุพื้น ไม่หลุดออกจากห้อง, ตกหลุมเสีย 1, ประตูแสงกั้นจริง
    async floors4(p) { await load(p, { cp: 1, q: 2 });
      return p.evaluate(() => { const { P, L, W, keys, press } = demo, { run } = Bot, w = World4, o = {}, bad = []; calm(); free(); let seed = 11;
      o.gate = (() => { set(60); keys.add('r'); run(120); return P.x < w.gateX.cave; })(); W.gates.forEach(g => W.openGate(g.id, true));
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, spots = [];
      for (const r of w.REG) for (const k of [0, .25, .5, .75, 1]) { const x = r.x0 + (r.x1 - r.x0) * k; if (w.topOf(x) === 0) spots.push([x, 0]); }
      w.pads.forEach(q => spots.push([q[0], q[1]]));
      for (const [x, y] of spots) for (let k = 0; k < 4; k++) { set(x, y); const r = w.REG[w.regOf(x)];
        run(150, i => { P.inv = 9; P.hp = 5; if (i % 11 === 0) { keys.clear(); keys.add(rnd() < .5 ? 'l' : 'r');
            if (rnd() < .6) { press.add('j'); keys.add('j'); } if (rnd() < .25) press.add('d'); }
          if (w.topOf(P.x) === 0 && P.y < -.7 && P.x > w.AT.pit[1] + .5 || P.x < r.x0 - .1 || P.x > r.x1 + .1 || P.y < -8) {
            bad.push(`${x.toFixed(0)},${y}>${P.x.toFixed(1)},${P.y.toFixed(1)}`); return true; } }); }
      o.solid = !bad.length; if (bad.length) console.error([...new Set(bad)].slice(0, 6).join(' | ')); w.pads[0].off = true; set(18, 0); run(5); P.x = 22;
      P.y = -.5; P.vy = -4; run(200, () => P.hp < 5); run(5); o.pitCosts1 = P.hp === 4 && P.x < 19.5;
      return o; }); },
    // ศัตรู 9 ตัว: ยืนเฉยโดน, หลบได้ด้วยท่าที่บอก, ตุ่นใต้ดินตีไม่เข้า, ออกมาไม่เกิน 2 ตัวต่อจอ
    async foes4(p) { await load(p, { cp: 1, q: 2 }); return p.evaluate(() => { const { P, mons, keys, press } = demo, { run } = Bot, o = {}, w = World4; free();
      const foes = mons.filter(m => !m.extra), keep = foes.map(() => ({ st: 'idle', hp: 3 })),
        duel = (m, d, s, mode) => { foes.forEach(q => { if (q !== m) q.st = 'pure'; }); set(m.home - s * d, 0); run(1);
        Object.assign(m, { st: 'idle', tm: .05, x: m.home, alt: 0, up: true, hp: 3, awake: false, out: false }); let was = '', atk = 0;
        run(420,
          () => {
            if (m.st === 'attack' && was !== 'attack') { atk++;
              if (mode === 'roll') { P.face = m.x > P.x ? 1 : -1; keys.clear(); keys.add(P.face > 0 ? 'r' : 'l'); press.add('d'); } }
          if (mode === 'walk' && (m.st === 'attack' && !m.out || m.st === 'warn')) { const r = w.REG[w.regOf(m.home)];
            if (!keys.size) keys.add(P.x + (P.x < m.x ? -1 : 1) * 4 < r.x0 || P.x < m.x && P.x - 4 > r.x0 ? P.x - 4 < r.x0 ? 'r' : 'l' : 'r'); }
          else if (mode === 'walk') keys.clear(); was = m.st; return m.st === 'rest'; }); keys.clear(); return [P.hp, atk]; };
      o.count = foes.length === 9 && ['mole', 'bat', 'spider'].map(k => foes.filter(m => m.id === k).length).join() === '3,3,3';
      const miss = { hit: 0, n: 0, bad: [] };
      for (const m of foes) for (const s of [-1,
        1]) for (const d of [1.2, 2.1, 3, 3.9]) { const x = m.home - s * d, r = w.REG[w.regOf(m.home)];
          if (x < r.x0 + .3 || x > r.x1 - .3 || w.topOf(x) !== 0) continue;
        const a = duel(m, d, s, 'none'); if (!a[1]) continue; miss.n++; if (a[0] === 4) miss.hit++; const b = duel(m, d, s, m.id === 'bat' ? 'roll' : 'walk');
        if (b[0] < 5) miss.bad.push(m.id + m.home + '@' + d * s); }
      o.hitsIfStill = miss.hit > miss.n * .7; o.dodgeable = !miss.bad.length && miss.n > 40;
      if (!o.dodgeable || !o.hitsIfStill) console.error(miss.hit, miss.n, miss.bad.join());
      const strike = (m, set2) => { duel(m, 3, 1, 'none'); Object.assign(m, { hp: 3, tm: 9, ...set2 }); set(m.x - 1.3); P.face = 1; P.inv = 9;
        for (let k = 0; k < 3; k++) { press.add('a'); run(24); } return m.st === 'pure'; },
        mole = foes.find(m => m.id === 'mole');
      o.under = !strike(mole, { st: 'attack', out: false }); o.popped = strike(mole, { st: 'rest', out: true });
      o.spider = strike(foes.find(m => m.id === 'spider'), { st: 'rest' });
      foes.forEach((m, i) => Object.assign(m, keep[i], { up: false, x: m.home })); let most = 0;
      for (const r of w.REG) for (let x = r.x0 + 1; x < r.x1; x += 2.5) { if (w.topOf(x) !== 0) continue;
        run(25,
          i => { P.x = x; P.y = P.vy = 0; P.inv = 9; P.hp = 5;
            if (i > 3) most = Math.max(most, foes.filter(m => m.up && m.root.visible && m.st !== 'pure').length); }); }
      o.max2 = most <= 2 && most > 0; if (!o.max2) console.error('ต่อจอ', most); return o; }); },
    // ห้อง 3 ห้อง: เข้าลำดับไหนก็ได้, ทำผิดไม่เสียหัวใจ ผิด 2 ครั้งภูตแสงชี้, ออกกลางคันแล้วกลับมาทำต่อได้, ข้อความรอเสมอ
    async rooms4(p) { await load(p, { cp: 1, q: 2 });
      return p.evaluate(() => { const { P, L, W, press, ui } = demo, { run, read, tap } = Bot, o = {}; calm(); Bot4.enter(2); o.pic1st = L.reg === 3;
      set(191); run(5); for (const r of L.rocks) while (r.hp > 0) { set(r.x - 1.2); tap('a'); run(18); } run(200, () => ui.talking); read(); run(10);
      set(World4.PIC.at[0] + L.OFF[L.pics.bad[0]]); run(20); o.firstShown = !!L.guide && L.pics.near === L.pics.bad[0] && L.cmp.k > .8;
      const ok = [0, 1, 2, 3, 4].find(i => !L.pics.bad.includes(i)), at = i => World4.PIC.at[1] + L.OFF[i];
      for (let k = 0; k < 2; k++) { set(at(ok)); run(20); tap('a'); run(30); } o.sameFree = P.hp === 5 && L.pics.bad.length === 3 && L.miss === 2; run(5);
      o.guide = !!L.guide && Math.abs(L.guide[0] - at(L.pics.bad[0])) < .1;
      const left = L.pics.bad.slice(1); set(at(L.pics.bad[0])); run(20); tap('a'); run(20); o.one = L.pics.bad.join() === left.join();
      set(World4.REG[3].x0 + 1.9); run(3); press.add('e'); run(5); o.leaves = L.reg === 0 && L.rs[2] === 0;
      Bot4.enter(2); o.keeps = L.pics.bad.length === 2 && !ui.talking; while (L.pics.bad.length) { set(at(L.pics.bad[0])); run(20); tap('a'); run(20); }
      Bot4.light(2); o.asked = run(200, () => ui.talking); read(); run(20);
      const door = World4.ROOMS[0].door; set(door); run(5); o.waitAnswer = document.getElementById('prompt').hidden; Bot4.answer(); run(20); set(door);
      run(5); o.canGo = !document.getElementById('prompt').hidden;
      Bot4.enter(0); set(108); run(60, () => !!L.held()); const k = L.held(), wrong = W.houses.findIndex((h, i) => i !== k.h && !h.done);
      for (let n = 0; n < 2; n++) { set(W.houses[wrong].x); run(10); press.add('e'); run(10); }
      o.wrongHouse = P.hp === 5 && k.st === 2 && !W.houses[wrong].done; set(110); run(5); o.guideKey = !!L.guide && L.guide[0] === W.houses[k.h].x;
      Bot4.rooms[0](); Bot4.light(0); Bot4.answer();
      set(42); run(5);
      o.nav = L.nav && L.nav.x === World4.ROOMS[1].door && L.nav.door === 1 && L.flow.some(g => g.visible) && L.signs.map(g => +g.visible).join('') === '010';
      Bot4.enter(1); run(60); o.noSpider1st = !demo.mons.some(m => m.id === 'spider' && Math.abs(m.home - L.webs[0].x) < 9);
      set(L.webs[0].x - 1.5); run(120); o.cries = L.cry.visible && L.webs[0].hp === 1; tap('a'); run(20); o.oneHit = L.webs[0].hp <= 0; set(151); run(120);
      const early = L.ghost.root.visible; run(100); o.ghost = !early && L.ghost.root.visible; Bot.steer(150); run(4); Bot.steer(149); run(4);
      o.ghostOff = !L.ghost.root.visible;
      demo.keys.clear(); L.webs[0].hp = 1; L.orb.s = 0; run(60); const s0 = L.orb.s; run(1200);
      o.waits = L.orb.s < L.webs[0].s && L.orb.s >= s0 && P.hp === 5; set(L.webs[1].x, 0); run(5);
      tap('a'); run(20); o.highNeedsPad = L.webs[1].hp === 2; Bot4.rooms[1](); Bot4.light(1); Bot4.answer(); run(60);
      o.opens = L.rs.join() === '2,2,2' && L.quests[L.q].id === 'boss' && W.gates.every(g => g.open); return o; }); },
    // โจทย์: ป้ายไม่ตรงบนเครื่องซ้อมไม่เสียอะไร, ผิดครั้งแรกไม่เสียหัวใจ ผิดซ้ำเสีย 1 ดวงสุดท้ายไม่หาย ผิด 3 ครั้งขีดเส้นใต้, เปลี่ยนชุดโจทย์
    async wrong4(p) { await load(p, {});
      return p.evaluate(() => { const { P, L, ui } = demo, { run, read } = Bot, o = {}, sick = () => L.crowd.filter(m => m.st !== 'pure').length; calm();
        set(World4.npcX.pebble - 1); run(3); demo.press.add('e'); run(8, () => ui.talking); read(); run(5);
      Bot4.shoot(L.m0, 0); run(120); o.train = P.hp === 5 && L.quests[L.q].id === 'light' && World4.pads[0].off; Bot4.shoot(L.m0, 1); run(100);
      o.bridge = !World4.pads[0].off; L.q = 2; L.rs[1] = 1; set(World4.AT.mach[1][0]); run(60, () => ui.talking); read(); run(5);
      const t0 = L.wave.text; o.notYet = L.m1.dir !== L.m1.ids.indexOf(L.wave.type); Bot4.answer(true); run(150, () => sick() > 0); run(60);
      o.first = sick() === 1 && P.hp === 5 && L.score[1] === 0; Bot4.rescue(); run(200, () => ui.talking); read(); run(5); o.newSet = L.wave.text !== t0;
      P.hp = 5; Bot4.answer(true); o.second = P.hp === 4; run(150, () => sick() === 2); run(60); o.two = sick() === 2; Bot4.rescue();
      run(200, () => ui.talking); read(); run(5); P.hp = 1; Bot4.answer(true); o.lastHeart = P.hp === 1; run(100); Bot4.rescue(); P.hp = 5;
      run(200, () => ui.talking); read(); run(10);
      o.hint = document.querySelector('#banner u') !== null; Bot4.answer(); o.done = L.rs[1] === 2 && !L.wave && L.wrongN === 0; L.rs.fill(2); L.q = 3;
      L.cp = 5; set(World4.AT.arena - 1);
      Bot4.parts.toBoss(); Bot4.parts.dodge(); Bot4.pick(true); run(200, () => ui.talking);
      const note = document.getElementById('explain').textContent.includes('โจมตีอีกชุด'); read(); run(5);
      o.angry = note && L.boss.phase === 'dodge' && L.boss.round === 0 && L.score[3] === 0;
      const C = Content4;
      o.asks = C.asks.length === 6 &&
        C.asks.every((p, i) => p.length === 2 && p.every(q => q.text.includes('*') && q.no.length === 2 && !q.no.includes(i) && new Set(q.no).size === 2));
      return o; }); },
    // บอส: ทุกท่าโดนจริงและหลบได้, อ่านได้ไม่จำกัดเวลา, ทางแสงหมุน 1 2 3 อันตามรอบ, เงียบไปภูตแสงชี้, แพ้แล้วเริ่มรอบเดิม
    async boss4(p) { await load(p, { cp: 5, q: 3 });
      return p.evaluate(() => { const { P, L, W, keys, press, ui } = demo, { run } = Bot, b = L.boss, o = {}; calm(); Bot4.parts.toBoss();
      const quiet = r => { b.shots.forEach(s => demo.scene.remove(s.g)); b.shots.length = 0;
        Object.assign(b, { phase: 'dodge', round: r, plan: [], next: null, t: 99, hp: 1 }); },
        M = L.XS[1],
        act = (r, kind, x, f, n = 230) => { quiet(r); set(x); run(2); L.fire(kind); run(n, i => { keys.clear(); if (f) f(i); }); keys.clear(); return P.hp; },
        jump = () => { const s = b.shots.find(s => s.kind === 'gem' && s.x - P.x < 1.8 && s.x > P.x - .5);
          if (s) { if (P.ground) press.add('j'); keys.add('j'); } },
        roll = () => { const s = b.shots.find(s => s.kind === 'bolt' && s.t > .75 && s.x - P.x < 2.3 && s.x > P.x);
          if (s && P.dcd <= 0) { P.face = 1; press.add('d'); } };
      for (const r of [0, 1, 2]) { o['gem' + r] = act(r, 'gem', M) === 4; o['jump' + r] = act(r, 'gem', M, jump) === 5; } o.shard = act(0, 'shard', M) === 4;
      o.shardWalk = [L.LX + .5, M, L.RX].every(x => act(0, 'shard', x, () => keys.add(x > M ? 'l' : 'r')) === 5);
      o.bolt = act(1, 'bolt', M) === 4; o.boltRoll = [L.LX + 1, M, L.RX - 1].every(x => act(1, 'bolt', x, roll) === 5);
      const gap = () => { const ok = x => x > L.LX + .5 && x < L.RX && b.shots.every(s => Math.abs(s.x - x) > 1.15); if (!b.shots.length) return;
        for (let k = 0; k < 6; k += .1) for (const s of [-1, 1]) if (ok(P.x + s * k)) { Bot.steer(P.x + s * k, .05); return; } };
      o.rain = [0, .8, 1.6, 2.4].some(d => act(2, 'rain', M + d) === 4); o.rainWalk = [L.LX + .5, M, L.RX].every(x => act(2, 'rain', x, gap) === 5);
      const start = r => { quiet(r); set(M); b.t = 0; run(300, () => ui.talking); Bot.read(); run(40); }; start(0); run(1800);
      o.noClock = L.wave && !L.wave.lock && L.picks.every(c => c.on) && P.hp === 5;
      // จำนวนบานที่ต้องหมุน, แสงไม่ออกจนกว่าจะกดปล่อย, แสงเดินแนวนอนหรือตั้งและเลี้ยวเฉพาะที่มีกระจก, บานที่ฟาดได้อยู่ระดับตัว
      const turns = r => { if (r) start(r); Bot4.pick(); run(300, () => L.route.on); run(10); const R = L.route;
        const n = R.m.filter(m => m.free && m.need && m.a !== m.ok).length, dark = !L.trace()[1]; R.m.forEach(m => { m.keep = m.a; m.a = m.ok; });
        const [pts, lit] = L.trace(); R.m.forEach(m => m.a = m.keep);
        o['mirrors' + r] = pts.every((q, i) => !i || q[0] === pts[i - 1][0] || q[1] === pts[i - 1][1]) &&
          pts.slice(1, -1).every(q => R.m.some(m => m.x === q[0] && m.y === q[1])) && L.tag.text === Content4.acts[3 + r].name;
        o['low' + r] = R.m.every(m => !m.free || m.y < 1.6); run(60); o['dark' + r] = !R.fire && !L.beads.some(b => b.visible) && !L.dots.visible;
        if (r === 2) { const m = R.m.find(m => m.kind === 4 && m.free), up = L.mates(m).find(q => q !== m), a = [m.a, up.a]; set(m.x - .8); press.add('a');
          run(45);
          o.twins = m.a === -a[0] && up.a === -a[1]; set(m.x - .8); press.add('a'); run(45); o.turnBack = m.a === a[0] && up.a === a[1]; }
        Bot4.turn(); run(10); run(400, () => !L.stage.on || L.stage.id === 'win'); return dark && lit ? n : -1; };
      o.smallHeart = W.heals.every(h => h.scale.x < .6);
      o.turns = turns(0) === 2 && b.round === 1 && L.score[3] === 1 && turns(1) === 2 && turns(2) === 3 && b.phase !== 'dodge';
      L.stage.stop(); Object.assign(b, { phase: 'dodge', round: 1 }); quiet(1); W.heals.forEach(h => { h.visible = false; }); set(M); P.hp = 1; L.fire('shard');
      run(300, () => L.down > 0); run(140); o.retry = P.hp === 5 && Math.abs(P.x - World4.cps[5][0]) < 1 && b.phase === 'wait' && b.round === 1;
      return o; }); },
    // ปริศนาแสง: ไล่ครบ 16 แบบของทุกรอบ ผ่านได้จริง คำตอบเดียว เดายาก แสงไม่วนไม่จบและไม่ย้อนชนตัวมังกร จำคำตอบรอบก่อนมาใช้ไม่ได้
    async puzzle4(p) { await load(p, { cp: 5, q: 3 });
      return p.evaluate(() => { const { L, W } = demo, o = {}, sols = []; calm(); Bot4.parts.toBoss();
        for (const r of [0, 1, 2]) { L.boss.round = r; L.startRoute('x');
          const R = L.route, free = R.m.filter(m => m.free), up = [...free].sort((a, b) => a.x - b.x);
          const start = up.map(m => m.a), win = []; let odd = 0; o['start' + r] = !L.trace()[1];
          for (let k = 0; k < 16; k++) { up.forEach((m, i) => { const a = k >> i & 1 ? 1 : -1; if (m.a !== a) L.mates(m).forEach(q => q.a = -q.a); });
            const [pts, won] = L.trace(), e = pts[pts.length - 1]; if (won) win.push(up.map(m => m.a)); else if (pts.length > 12 || e[0] === L.BX - 1) odd++; }
          const need = up.map((m, i) => m.need ? i : -1).filter(i => i >= 0), key = a => need.map(i => a[i]).join();
          o['one' + r] = win.length > 0 && win.length <= 2 && new Set(win.map(key)).size === 1; o['clean' + r] = !odd;
          o['decoy' + r] = r === 2 || need.length === 3;
          o['think' + r] = up.some((m, i) => m.need && start[i] === win[0][i]); // บางบานถูกอยู่แล้ว ฟาดทุกบานจึงไม่ผ่าน
          o['fresh' + r] = !sols.some(s => { up.forEach((m, i) => { if (m.a !== s[i]) L.mates(m).forEach(q => q.a = -q.a); }); return L.trace()[1]; });
          const far = a => a.filter((v, i) => v !== start[i]).length; sols.push(win.sort((a, b) => far(a) - far(b))[0]); }
        return o; }); },
    // ตัวช่วย: พลาด 1 รอยแสง, 2 ชี้บานแรกที่ผิด, 3 แสงสดและมังกรหยุดยิง, 4+ ล็อกบานที่ถูก; ฟาดมั่วก็จบได้ และตัวช่วยอยู่ต่อหลังหัวใจหมด
    async help4(p) { await load(p, { cp: 5, q: 3 });
      return p.evaluate(() => { const { L, P, ui, press } = demo, { run } = Bot, H = L.help, R = L.route, b = L.boss, o = {}; calm(); Bot4.parts.toBoss();
        const begin = r => { run(400, () => !L.stage.on || L.stage.id === 'win'); L.stage.stop(); R.on = false; b.round = r; H.r = -1;
          Object.assign(b, { phase: 'dodge', plan: [], next: null, t: 0 });
          run(300, () => ui.talking); Bot.read();
          run(40); Bot4.pick();
            run(300, () => R.on); run(20); },
          shoot = () => { Bot4.fire(); run(300, () => !R.on || !R.fire || ui.talking); },
            back = () => { if (!R.on) Bot4.parts.dodge(); P.hp = 5; ui.hp(5); run(20); },
          hint = () => document.querySelector('#hint').textContent, T = Content4.route.aid; begin(1);
        o.quiet = !L.dots.visible && !L.cross.visible && !L.rings[0].visible; run(1500); o.idle = hint().includes(Content4.route.idle);
        const was = R.m.map(m => m.a).join(); shoot(); o.strikes = !R.on && b.phase === 'dodge' && b.plan.length + (b.next ? 1 : 0) === 1; back();
        o.kept = R.on && R.m.map(m => m.a).join() === was;
        o.trail = H.n === 1 && L.dots.visible && L.cross.visible && !L.rings[0].visible && hint().includes(T[0]);
        shoot(); back(); const first = R.m[H.ask]; run(30);
        o.points = H.n === 2 && L.rings[0].visible && L.rings[0].position.x === first.x && first.x === L.X4[1] && !!L.guide &&
          hint().includes(T[1]);
        P.hp = 1; b.phase = 'dodge'; R.on = false; L.fire('shard'); run(400, () => L.down > 0); run(200); o.fainted = b.phase === 'wait' && H.n === 2;
        P.hp = 5; ui.hp(5);
        run(400, () => { Bot.steer(L.LX + 4); return b.phase !== 'wait'; }); demo.keys.clear(); Bot4.parts.dodge(); Bot4.pick(); run(300, () => R.on);
        run(20); o.same = H.n === 2 && R.m.map(m => m.a).join() === was;
        shoot(); run(20); o.live = H.n === 3 && R.on && b.phase === 'route' && L.dots.visible && !L.cross.visible && hint().includes(T[2]);
        shoot(); run(20); const lk = R.m.filter(m => m.lock); o.lock = lk.length === 1 && lk[0].a === lk[0].ok && lk[0] === R.m[2]; Bot.steer(0);
        demo.keys.clear();
        P.x = lk[0].x - .3; press.add('a'); run(24); o.locked = lk[0].a === lk[0].ok;
        o.sure = [0, 1, 2].every(r => { begin(r); let k = 0;
          for (; k < 9 && b.round === r && !ui.talking; k++) {
            R.m.filter(m => m.free && !m.lock && m.need).forEach(m => { if (m.a === m.ok) L.mates(m).forEach(q => q.a = -q.a); });
            H.a = R.m.map(m => m.a); shoot(); if (R.done || ui.talking) break; back(); }
          run(100, () => ui.talking); const ok = k < 8 && ui.talking; if (!ok) console.error('รอบ', r, 'ครั้งที่', k, H.n); Bot.read(); return ok; });
        return o; }); },
    // ดาว 50 ดวงเก็บถึงทุกดวง ไม่ซ้อนแท่น และโหมดเก็บดาวที่เหลือบอกประตูของห้องที่ขาด
    async stars4(p) { const o = {}; await boot(p);
      o.reach = await p.evaluate(() => {
        const w = World4,
          bad = w.stars.filter(([x, y]) => { let best = -99;
            for (let dx = -3.2; dx <= 3.2; dx += .2) { const g = w.topOf(x + dx); if (g > -20) best = Math.max(best, g);
          w.pads.forEach(q => { if (Math.abs(q[0] - x - dx) < q[2] && q[1] <= y) best = Math.max(best, q[1]); }); } return y - best > 3.9 || y < .5; });
            if (bad.length) console.error(JSON.stringify(bad)); return !bad.length; });
      o.fifty = await p.evaluate(() => World4.stars.length) === 50; if (!o.fifty) console.error('ดาว', await p.evaluate(() => World4.stars.length));
      o.zones = await p.evaluate(() => Save.zones(4).length === 6 && Save.zones(4).every(z => z.all >= 2));
      o.clear = await p.evaluate(() => World4.stars.every(([x, y]) => !World4.pads.some(q => Math.abs(q[0] - x) < q[2] + .2 && y < q[1] + .5 &&
        y > q[1] - .5)));
      const pick = await p.evaluate(() => [Save.zones(4)[2].left[2], Save.zones(4)[4].left[1]]);
      await boot(p,
        { ...PASSED, passed: [1, 2, 3, 4], medal: { ...PASSED.medal, 4: 'silver' },
          stars: { 4: Array.from({ length: 50 }, (_, i) => pick.includes(i) ? 0 : 1).join('') } });
      await p.click('#title [data-open=levels]'); await p.click('[data-hunt="4"]'); o.two = await p.locator('#huntZ button').count() === 2;
      await Promise.all([p.waitForEvent('load'), p.click('#huntZ button >> nth=0')]); await ready(p);
      Object.assign(o,
        await p.evaluate(pick => {
          const { P, L, mons, W } = demo, { run } = Bot, r = {}, goal = () => document.getElementById('goal'),
            get = i => { P.x = World4.stars[i][0]; P.y = World4.stars[i][1] - .8; P.vx = P.vy = 0; run(3); };
          run(20);
        r.hunting = L.hunt && !demo.ui.talking && L.reg === 1 && mons.every(m => m.st === 'pure') && W.gates.every(g => g.open);
        r.goal = goal().textContent.includes('ห้องกุญแจ'); get(pick[0]); run(5); r.next = goal().textContent.includes('ห้องภาพผลึก');
        P.x = World4.REG[1].x0 + 1.9; P.y = 0; run(5); demo.press.add('e'); run(5); r.out = L.reg === 0; P.x = World4.ROOMS[2].door; run(5);
        demo.press.add('e'); run(5); r.in = L.reg === 3; get(pick[1]); run(200);
        r.full = Save.total(4).pct === 100 && demo.ui.screen === 'end' && document.getElementById('endH').textContent.includes('100%'); return r; }, pick));
          return o; },
    // ล้มในห้องแล้วเริ่มที่หน้าห้องเดิม, หัวใจในห้อง, ฉลองเมื่อช่วยครบ
    async extras4(p) { await load(p, { cp: 1, q: 2 });
      return p.evaluate(() => { const { P, L, W, ui } = demo, { run } = Bot, o = {}; calm(); Bot4.enter(1); L.webs[0].hp = 0; P.hp = 0; L.faint(); run(120);
        o.retry = L.reg === 2 && Math.abs(P.x - World4.cps[3][0]) < .5 && P.hp === 5 && L.webs[0].hp === 0;
      set(169.4); P.hp = 3; run(20); o.heart = P.hp === 4; o.cam = Math.abs(World4.camX[0] - 147.6) < .1;
      ui.end({ medal: 'gold', isNew: true, saved: 9, savedAll: 9, first: 6, all: 6 });
      o.party = document.getElementById('party').textContent.includes('ชาวถ้ำ'); return o; }); },
    async desktop4(p) { const o = await screens(p); o.noPad = await p.locator('#pad').isHidden(); return o; }, phone4: screens, upright4: screens
  };
};
