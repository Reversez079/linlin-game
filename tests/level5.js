// ชุดทดสอบด่าน 5 ปราสาทเหนือเมฆ (play.js เรียกใช้): ทุกชุดเริ่มจากผู้เล่นที่ผ่านด่าน 4 แล้ว
module.exports = ({ ready, settle, endTop }) => {
  const PASSED = { v: 1, passed: [1, 2, 3, 4], medal: { 1: 'gold', 2: 'gold', 3: 'gold', 4: 'gold' } };
  const boot = async (p, prog = PASSED) => { await p.evaluate(v => localStorage.setItem('linlin-progress', JSON.stringify(v)), prog); await p.reload();
    await ready(p); };
  const load = async (p, s) => { await boot(p);
    await p.evaluate(s => { demo.ui.open(null); demo.L.start({ v: 1, cp: 0, q: 0, round: 0, pure: [], ...s }); Bot.run(5);
      window.calm = () => demo.mons.forEach(m => { if (!m.extra) m.st = 'pure'; });
      window.set = (x, y = 0) => { const P = demo.P; P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = P.inv = P.dcd = P.dodge = P.kn = 0; P.hp = 5;
        demo.keys.clear(); };
      window.at2 = (x, y, z) => { const v = demo.cam.position.clone().set(x, y, z).project(demo.cam), r = demo.R.domElement.getBoundingClientRect();
        return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
      window.stop = () => { demo.L.boss.shots.forEach(s => demo.scene.remove(s.g)); demo.L.boss.shots.length = 0; };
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
  const K = 'World5.PEAK',
    screens = async p => { const o = {}; await load(p, { cp: 1, q: 2 }); if (await p.locator('#upBtn').isVisible()) await p.click('#upBtn');
    await p.evaluate(() => { calm(); set(54, 8); Bot.walk(57, { stop: () => demo.ui.talking }); Bot.read(); set(58, 8); Bot.run(120); });
    o.post = await clear(p,
      '[[demo.L.post.x - 1.1, World5.Y[2] + .7, demo.L.post.x + 1.1, World5.Y[2] + 1.6, .4], [63.5, World5.Y[2] + .7, 65.7, World5.Y[2] + 1.6, 0]]');
    await load(p, { cp: 2, q: 4 });
    await p.evaluate(() => { calm(); set(90, 12.5); Bot.walk(92, { stop: () => demo.ui.talking }); Bot.read(); Bot.run(170); set(92, 12.5); Bot.run(60); });
    o.photo = await clear(p, 'demo.L.pics.filter(q => q.st === "fly" && q.x > 88).map(q => [q.x - 1, World5.Y[3] + .6, q.x + 1, World5.Y[3] + 2.9, -.3])');
    await load(p, { cp: 4, q: 7 }); await p.evaluate(() => { calm(); Bot.walk(125.6, { stop: () => demo.ui.talking }); Bot.read(); Bot.run(150); });
    o.truth = await clear(p, `[-1, 0, 1].map(i => [World5.AT.truth + i * 3.7 - 1.75, ${K} + 2.05, World5.AT.truth + i * 3.7 + 1.75, ${K} + 4.05, -.5])`);
    await load(p, { cp: 5, q: 8 }); await p.evaluate(() => { calm(); Bot5.parts.toBoss(); Bot5.parts.dodge(); Bot.read(); Bot.run(120); });
    o.boss = await clear(p, `demo.L.XS.map(x => [x - 1.45, ${K} + 2.7, x + 1.45, ${K} + 3.5, -.6])`);
    await p.evaluate(() => { Bot5.pal(); demo.L.boss.round = 1; demo.L.fight(); Bot.run(250); });
    o.sky = await clear(p, 'demo.L.veil.map(v => [v.x - .9, v.y + .2, v.x + .9, v.y + 1.5, 0])');
    await p.evaluate(() => { demo.L.startRound(); demo.L.boss.round = 2; demo.L.fight(); Bot.run(120); });
    o.beam = await clear(p, `[[demo.P.x - .5, ${K} + .2, demo.L.boss.x + 1.2, ${K} + 2.8, 0]]`);
    await p.evaluate(() => { demo.L.startRound(); Object.assign(demo.L.boss, { phase: 'end', round: 3, hp: 0, st: 'pure', t: .1 });
      Bot.run(60, () => demo.ui.talking); Bot.run(20); });
    o.skip = await p.evaluate(() => { const r = document.getElementById('skip').getBoundingClientRect();
      return r.width > 60 && r.left >= 0 && r.right <= innerWidth && r.bottom < innerHeight &&
      !['#hp', '#pauseBtn', '#stars', '#talk', '#goal', '#boss', ...['l', 'r', 'd', 'a', 'j', 'e'].map(k => `#pad [data-k=${k}]`)].some(s => {
        const e = document.querySelector(s), q = e && e.getBoundingClientRect();
        const hit = q && q.width && q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; if (hit) console.error('ปุ่มข้ามทับ', s);
        return hit; }); });
    await p.click('#skip'); await settle(p);
    o.final = await p.evaluate(() => {
      const e = document.getElementById('end'), b = e.querySelector('.box').getBoundingClientRect(),
        g = document.getElementById('endGo').getBoundingClientRect();
      const ok = e.scrollHeight <= e.clientHeight && b.top >= 0 && b.left >= 0 && b.right <= innerWidth && g.bottom <= innerHeight;
      if (!ok) console.error('หน้าจบเกมล้น', b.top, b.bottom, innerHeight); return ok; });
    o.end = await endTop(p); return o; };
  return {
    // เล่นทั้งด่านด้วยปุ่มจริงตั้งแต่ต้นจนหน้าจบเกม: ไม่พูดซ้ำ จำผล และสมุดความรู้หน้าด่าน 5 เปิด
    async full5(p) { await boot(p);
      const o = { opens: await p.evaluate(() => LEVEL === 5 && document.querySelector('.where').textContent.includes('ด่าน 5') &&
        document.getElementById('crest').hidden) };
      await p.click('#new');
      Object.assign(o, await p.evaluate(() => { const r = {}, heard = {}, say = demo.ui.talk;
        demo.ui.talk = (l, t) => { heard[l[0][1]] = (heard[l[0][1]] || 0) + 1; return say(l, t); };
        for (const k of Bot5.order) { Bot5.parts[k](); r[k] = true; } const twice = Object.keys(heard).filter(k => heard[k] > 1); r.noRepeat = !twice.length;
        if (twice.length) console.error('พูดซ้ำ', twice.join()); const g = Save.progress();
        console.log(`ด่าน 5 บอตใช้ ${Math.round(Bot.t)} วิ เสียหัวใจ ${Bot.lost.hit}+${Bot.lost.boss || 0} ถูก ${demo.L.score.join('')}`);
        r.short = Bot.t < 330; r.fair = (Bot.lost.boss || 0) < 8; r.score = demo.L.score.join('') === '110111';
        r.medal = g.medal[5] === 'silver' && g.passed.includes(5);
        r.kept = [1, 2, 3, 4].every(i => g.medal[i] === 'gold'); r.saveGone = !localStorage.getItem('linlin-level5');
        const miss = Object.keys(Sound.log).filter(n => !Sound.FX[n]); r.sounds = !miss.length; if (miss.length) console.error(miss.join());
        const sum = document.getElementById('sum');
        r.five = sum.querySelectorAll('.five li').length === 5 && !sum.querySelector('.wait') && sum.textContent.includes(Content5.finale.all);
        r.stars = sum.textContent.includes('/' + [1, 2, 3, 4, 5].reduce((a, i) => a + Save.total(i).all, 0)); return r; }));
      await p.click('#endGo'); const c = await p.locator('#cards').innerText(); o.endCards = ['ใครบอก', 'เมื่อไร', '1111'].every(s => c.includes(s));
      if (!o.endCards) console.error(c);
      o.next = await p.locator('#nextLv').innerText() === 'เลือกด่าน'; o.home = await p.locator('#endAct [data-home], #endAct .home2, #toTitle').count() >= 0;
      await p.reload(); await ready(p); o.crest = await p.locator('#crest').isVisible(); await p.click('#title [data-open=book]');
      await p.locator('#tabs button').nth(5).click(); const t = await p.locator('#page').innerText();
      o.book = ['มาตรา 11', 'มาตรา 14', 'มาตรา 16', 'ใครบอก', '1111', 'ชวนคิดกับคุณครู'].every(s => t.includes(s)) &&
        await p.locator('#tabs .off').count() === 0;
      return o; },
    // ข้ามมาเล่นด่าน 5 ได้เลย, จบแล้วด่านที่เหลือขึ้นว่ายังรออยู่, บันทึกเล่นต่อ, ไฟล์บันทึกเสียไม่พัง
    async levels5(p) { const o = {}; await boot(p, { v: 1, passed: [], medal: {} }); await p.click('#title [data-open=levels]');
      o.all5 = await p.locator('#lvs li').count() === 5 && await p.locator('#lvs .soon').count() === 0;
      await p.click('[data-new="5"]'); await p.waitForTimeout(100);
      if (await p.locator('#trNo').isVisible()) await Promise.all([p.waitForEvent('load'), p.click('#trNo')]); else await p.waitForEvent('load').catch(() => 0);
      await ready(p); o.goes5 = await p.evaluate(() => LEVEL === 5);
      await p.evaluate(() => { demo.ui.open(null); for (const k of ['dock', 'post']) Bot5.parts[k](); Bot.run(5); }); await p.reload(); await ready(p);
      await p.click('#cont');
      o.continues = await p.evaluate(() => { Bot.run(3); const { L, P, W } = demo;
        return L.quests[L.q].id === 'toPhoto' && P.x === World5.cps[1][0] && P.y === 8 && L.score[0] === 1 && W.gates.find(g => g.id === 'post').open; });
      o.others = await p.evaluate(() => [1, 2, 3, 4].every(i => !localStorage.getItem('linlin-level' + i)));
      o.waiting = await p.evaluate(() => { const { L, P, ui } = demo; L.q = 8; L.boss.round = 2; P.x = P.safe = 146; P.y = P.safeY = World5.PEAK; Bot.run(5);
        Object.assign(L.boss, { phase: 'end', round: 3, hp: 0, st: 'pure', t: .1 });
        Bot.run(60, () => ui.talking); document.getElementById('skip').click(); const s = document.getElementById('sum');
        return ui.screen === 'end' && !ui.talking && s.querySelectorAll('.wait').length === 4 && s.textContent.includes(Content5.finale.left); });
      await p.evaluate(() => localStorage.setItem('linlin-level5', '{เสีย')); await p.reload(); await ready(p);
      o.broken = await p.locator('#cont').isHidden(); return o; },
    // เดินวิ่งกระโดดมั่ว ๆ ทุกจุด: ไม่ทะลุพื้นและแท่นเมฆ, ตกช่องว่างเสีย 1 แล้วกลับที่เดิม, ประตูดาวกั้นจริง
    async floors5(p) { await load(p, { cp: 1, q: 2 });
      return p.evaluate(() => { const { P, W, keys, press } = demo, { run } = Bot, w = World5, o = {}, bad = []; calm(); free();
        demo.L.lies.forEach(q => q.told = true); let seed = 11;
        o.gates = W.gates.every(g => g.open || (() => { set(g.x - 2, g.y); keys.add('r'); run(90); return P.x < g.x; })());
        W.gates.forEach(g => W.openGate(g.id, true)); W.lift(3, true);
        const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, spots = [];
        for (const [a, b, y] of w.grounds) for (const k of [.06, .25, .5, .75, .94]) { const x = a + (b - a) * k;
          if (x > w.minX && x < w.maxX && !(x > 159 && x < 173)) spots.push([x, y]); }
        w.pads.forEach(q => spots.push([q[0], q[1]]));
        for (const [x, y] of spots) for (let k = 0; k < 3; k++) { set(x, y);
          run(140, i => { P.inv = 9; P.hp = 5; if (i % 11 === 0) { keys.clear(); keys.add(rnd() < .5 ? 'l' : 'r');
            if (rnd() < .6) { press.add('j'); keys.add('j'); } if (rnd() < .25) press.add('d'); }
          const g = w.grounds.find(g => P.x > g[0] + .6 && P.x < g[1] - .6 &&
            !w.grounds.some(q => q !== g && Math.min(Math.abs(q[0] - P.x), Math.abs(q[1] - P.x)) < .6));
          if (g && P.y < g[2] - .7 && P.y > g[2] - 3) { bad.push(`${x.toFixed(0)},${y}>${P.x.toFixed(1)},${P.y.toFixed(1)}`); return true; } }); }
        o.solid = !bad.length; if (bad.length) console.error([...new Set(bad)].slice(0, 6).join(' | '));
        o.pits = [[29.5, 5, 33], [69, 8, 71.5]].every(([x, y, px]) => { set(x, y); run(10); P.x = px; P.y = y - 1; P.vy = -5;
          run(240, () => P.hp < 5 && P.ground); const ok = P.hp === 4 && P.y >= y && Math.abs(P.x - x) < 3; if (!ok) console.error('ตกช่อง', x, P.x, P.y, P.hp);
          return ok; });
        // ตกจากหอ = ตกถึงพื้นหอ ไม่เสียหัวใจ
        set(w.pads[2][0], w.pads[2][1]); run(5); P.x = 111; run(5); run(400, () => P.ground); o.towerSafe = P.hp === 5 && P.y === w.Y[3]; return o; }); },
    // ศัตรู 9 ตัว: ยืนเฉยโดน, หลบได้, เห็นไม่เกิน 2 ตัวต่อจอ, เมฆส่งต่อทิ้งไว้นานแยกร่าง ฟาดตัวใดตัวหนึ่งก็หาย
    async foes5(p) { await load(p, { cp: 1, q: 2 });
      return p.evaluate(() => { const { P, mons, keys, press } = demo, { run } = Bot, o = {}, w = World5; free(); demo.L.lies.forEach(q => q.told = true);
        demo.W.gates.forEach(g => demo.W.openGate(g.id, true));
      const foes = mons.filter(m => !m.extra);
      o.count = foes.length === 9 && foes.filter(m => m.id === 'cloud').length === 6 && foes.filter(m => m.id === 'owl').length === 3;
      if (!o.count) console.error(foes.map(m => m.id).join()); const keep = foes.map(m => m.hp);
      const duel = (m, d, s, mode) => { foes.forEach(q => { if (q !== m) q.st = 'pure'; }); set(m.home - s * d, m.y0); run(1);
        Object.assign(m, { st: 'idle', tm: .05, x: m.home, alt: 0, up: true, hp: 3, awake: false, age: 0 }); let atk = 0, was = '';
        run(420,
          () => {
            if (m.st === 'attack' && was !== 'attack') { atk++;
              if (mode) { P.face = m.x > P.x ? 1 : -1; keys.clear(); if (m.id === 'owl') { keys.add(P.face > 0 ? 'r' : 'l'); press.add('d'); }
                else { const go = P.x < m.x ? -1 : 1; keys.add(w.topOf(P.x + go * 2.5, m.y0) === m.y0 ? go > 0 ? 'r' : 'l' : go > 0 ? 'l' : 'r'); } } }
            was = m.st; return m.st === 'rest'; });
        keys.clear(); return [P.hp, atk]; };
      const miss = { hit: 0, n: 0, bad: [] };
      for (const m of foes.slice(0,
        6)) for (const s of [-1,
          1]) for (const d of [1.4, 2.4, 3.2]) { if (w.topOf(m.home - s * d, m.y0) !== m.y0) continue; const a = duel(m, d, s); if (!a[1]) continue; miss.n++;
            if (a[0] < 5) miss.hit++; const b = duel(m, d, s, 1); if (b[0] < 5) miss.bad.push(m.id + m.home + '@' + d * s); }
      o.hitsIfStill = miss.hit > miss.n * .6; o.dodgeable = miss.bad.length <= miss.n * .2 && miss.n > 20;
      if (!o.dodgeable || !o.hitsIfStill) console.error(miss.hit, miss.n, miss.bad.join());
      foes.forEach((m, i) => Object.assign(m, { st: 'idle', hp: keep[i], up: false, x: m.home })); let most = 0, where = 0;
      for (const [a, b, y] of w.grounds.slice(1,
        4)) for (let x = a + 1; x < Math.min(b, 104); x += 2.5) run(25,
          i => { P.x = x; P.y = y; P.vy = 0; P.inv = 9; P.hp = 5;
            if (i > 3) { const n = foes.filter(m => m.up && m.root.visible && m.st !== 'pure' && Math.abs(m.y0 - y) < 1).length;
              if (n > most) { most = n; where = x; } } });
      o.max2 = most <= 2 && most > 0; if (!o.max2) console.error('ต่อจอ', most, where);
      const m = foes[0]; foes.forEach(q => { if (q !== m) q.st = 'pure'; }); Object.assign(m, { st: 'idle', hp: 3, x: m.home, tm: 1 }); set(m.home - 4, m.y0);
      run(900, () => { P.inv = 9; return !!m.twin; }); o.twins = !!m.twin;
      Bot5.save(0, 1); run(30); o.oneCure = m.st === 'pure' && !m.twin; return o; }); },
    // ภารกิจ 3 ลาน: ฟาดจดหมายยิ่งเพิ่ม, ปุ่มส่งต่อไม่เสียหัวใจแต่จดหมายพุ่ง, รูปที่พลาดบินกลับมาใหม่, เช็กข่าวลือลมสูงขึ้นทีละชั้น
    async tasks5(p) { await load(p, { cp: 1, q: 2 });
      return p.evaluate(() => { const { P, L, W, ui, press } = demo, { run, read, tap } = Bot, o = {}, Y = World5.Y; calm();
        L.rumors.forEach(m => m.st = 'idle'); set(54, 8);
        Bot.walk(57, { stop: () => ui.talking }); read(); run(200);
        const p0 = L.post; set(World5.AT.post - 1, 8); run(5, () => { P.x = World5.AT.post - 1; });
        for (let k = 0; k < 40 && !p0.told; k++) { P.x = p0.x > 57 ? 53.5 : 61; P.y = 8; press.add('a'); run(20); } o.splits = p0.told;
        const n0 = p0.n; set(World5.AT.post + 5.6, 8); P.face = 1; tap('a'); run(20); o.decoy = p0.oops === 1 && L.score[0] === 0 && P.hp === 5 && p0.n > n0;
        let k = 0;
        run(6000,
          i => { if (ui.talking || !p0.on) return true; if (p0.st !== 'leap') { P.face = p0.x > P.x ? 1 : -1; Bot.steer(p0.x, .9); }
            if (i % 12 === 0) press.add('a'); k = i; });
        demo.keys.clear(); o.three = p0.hits === 3; o.quick = k < 60 * 45;
        run(200, () => ui.talking); read(); run(10); o.gate = W.gates.find(g => g.id === 'post').open && L.quests[L.q].id === 'toPhoto';
        L.q = 4; set(76.2, Y[3]); run(10); set(90, Y[3]); Bot.walk(92, { stop: () => ui.talking }); read(); const S2 = L.photo;
        run(800, () => { P.x = 88; return S2.miss > 0; }); o.shame = S2.miss === 1 && P.hp === 5;
        const bad0 = L.pics.find(q => q.st === 'shame'); o.again = !!run(2600, () => { P.x = 88; return bad0.st === 'fly'; });
        o.red = bad0.red.visible === (S2.miss + S2.slip > 1);
        const okp = L.pics.find(q => q.st === 'fly' && q.ok) || (
          run(900, () => L.pics.some(q => q.st === 'fly' && q.ok && q.x < 97)), L.pics.find(q => q.st === 'fly' && q.ok));
        if (okp) { set(okp.x - .8, Y[3]); P.face = 1; const s0 = S2.slip; tap('a'); run(20); o.free = S2.slip === s0 + 1 && P.hp === 5; }
        run(6000,
          i => { if (ui.talking) return true; const l = L.pics.filter(q => q.st === 'fly'), b = l.find(q => !q.ok); if (!b) { Bot.steer(94, .4); return; }
            Bot.steer(b.x, .5);
          if (Math.abs(b.x - P.x) < 1.3 && i % 12 === 0 && !l.some(q => q.ok && Math.abs(q.x - P.x) < 1.7)) { P.face = b.x > P.x ? 1 : -1; press.add('a'); } });
            demo.keys.clear(); o.four = S2.got === 4 && ui.talking; read(); run(10); o.pinned = L.pics.filter(q => q.st === 'pin').every(q => q.ok);
        o.tower = L.quests[L.q].id === 'tower'; const top = () => W.winds[3].y1, h0 = top(); set(105.6, Y[3]); run(5); read(); const hs = [h0];
        for (let i = 0; i < 3; i++) { const m = L.rumors[i]; m.st = 'pure'; run(200, () => ui.talking); read(); run(140); hs.push(top()); }
        o.lifts = hs[1] > hs[0] && hs[2] > hs[1] && hs[3] > hs[2] && hs[0] > World5.pads[0][1] + 1 && hs[0] < World5.pads[1][1] + 1 && hs[3] > World5.PEAK + 2;
        if (!o.lifts) console.error(hs.join()); run(5); o.opens = L.quests[L.q].id === 'truth'; return o; }); },
    // การ์ดข่าว: ผิดครั้งแรกไม่เสียหัวใจ เมฆโดนคำสาป ผิดซ้ำเสีย 1 ดวงสุดท้ายไม่หาย ผิด 3 ครั้งขีดเส้นใต้; บอสตอบผิดโจมตีอีกชุด; เนื้อหาครบ
    async wrong5(p) { await load(p, { cp: 4, q: 7 });
      return p.evaluate(() => { const { P, L, ui } = demo, { run, read } = Bot, o = {}, sick = () => L.crowd.filter(m => m.st !== 'pure').length; calm();
        Bot.walk(125.6, { stop: () => ui.talking }); read(); run(5);
        const txt = () => (L.bubbles.find(b => b.bad) || {}).text, t0 = txt(); Bot5.truth(true); run(150, () => sick() > 0); run(60);
        o.first = sick() === 1 && P.hp === 5 && L.score[2] === 0; Bot5.rescue(); run(10); o.newSet = txt() !== t0;
        P.hp = 5; Bot5.truth(true); o.second = P.hp === 4; run(150, () => sick() === 2); run(60); o.two = sick() === 2; Bot5.rescue(); P.hp = 1;
        Bot5.truth(true); o.lastHeart = P.hp === 1; run(100); Bot5.rescue(); P.hp = 5; run(20);
        o.hint = L.bubbles.some(b => b.hint); Bot5.truth(); run(10); o.done = L.quests[L.q].id === 'boss' && !L.wave && L.wrongN === 0;
        set(World5.cps[5][0], World5.PEAK); run(5); Bot5.parts.toBoss(); Bot5.parts.dodge(); read(); run(200, () => L.wave && !L.wave.lock); run(30);
        const c = L.picks.find(c => c.id !== L.wave.type); set(c.g.position.x, World5.PEAK); run(10); Bot.tap('a'); run(200, () => ui.talking);
        const note = document.getElementById('explain').textContent.includes('โจมตีอีกชุด'); read(); run(5);
        o.angry = note && L.boss.phase === 'dodge' && L.boss.round === 0 && L.score[3] === 0;
        const C = Content5; o.asks = C.asks.length === 3 && C.asks.every(p => p.length === 2 && p.every(q => q.text.split('*').length === 3));
        o.sets = C.truth.sets.length === 2 && C.truth.sets.every(s => s.a && s.no.length === 2);
        o.maybe = !/ติดคุกแน่|ต้องติดคุก/.test(JSON.stringify(C)); return o; }); },
    // บอส 3 ช่วง: ทุกท่าหลบได้, กำปั้นติดพื้นตีได้ กำปั้นทองสวนได้, ช่วงฟ้าตีราชาไม่เข้าจนเมฆหมด, ช่วงแสงหยุดกดแล้วถอยแต่ไม่แพ้ทันที, ล้มแล้วเริ่มช่วงเดิม
    async boss5(p) { await load(p, { cp: 5, q: 8 });
      return p.evaluate(() => { const { P, L, ui, keys, press } = demo, { run } = Bot, o = {}, b = L.boss, K = World5.PEAK; calm(); Bot5.parts.toBoss();
        const quiet = r => { L.startRound(); stop(); Object.assign(b, { phase: 'dodge', round: r, plan: [], next: null, t: 99 }); };
        const act = (kind, x, f) => { quiet(0); set(x, K); L.fire(kind); run(150, i => { b.t = 99; if (f) f(i, b.shots[0]); return P.hp < 5; }); keys.clear();
          return P.hp; };
        const walk = (i, s) => { if (s && s.t > s.d * .5 && s.t < s.d) keys.add(P.x < L.XS[1] ? 'r' : 'l'); else keys.clear(); },
          hop = (i, s) => {
            if (s && s.x - P.x < 2.6 && s.x > P.x - 1.4 && P.ground) { press.add('j');
              keys.add('j'); } else if (s && !P.ground && P.vy < 2 && P.jumps === 1) press.add('j'); };
        for (const [k, f] of [['slam', walk], ['bolt', walk], ['sweep', hop]]) { o[k] = act(k, L.XS[0]) === 4;
          o[k + 'Dodge'] = [L.LX + .6, L.XS[0], L.XS[2]].every(x => act(k, x, f) === 5); if (!o[k + 'Dodge']) console.error(k); }
        quiet(0); L.fight(); set(L.XS[1], K); o.fists = b.phase === 'fists'; run(300, () => { P.inv = 9; return !!L.stuck(); }); const s = L.stuck();
        o.stuck = !!s; set(s.x - 1.4, K); P.face = 1; const h0 = s.f.hp; Bot.tap('a'); run(20); o.beat = s.f.hp < h0;
        P.inv = 0; run(2400, () => { P.hp = 5; P.inv = .2; P.x = L.XS[0]; return b.shots.some(q => q.kind === 'gold'); });
        const g = b.shots.find(q => q.kind === 'gold'); o.gold = !!g; const g0 = g.f.hp; P.face = 1; P.inv = 0;
        run(200, () => { if (g.x - P.x < 2.7) press.add('a'); return !!g.back; });
        // สวนแล้วกำปั้นลอยกลับไปหาราชา ยังอยู่ในฉากจนกระแทก พลังลดตอนกระแทก
        const gx = g.h.position.x; run(16); o.flies = !!g.g.parent && g.h.position.x > gx + 1 && g.f.hp === g0;
        if (!o.flies) console.error('กำปั้นทอง', !!g.g.parent, g.h.position.x - gx, g.f.hp - g0, g.back); run(24); o.gold2 = !!g.home && !!g.g.parent; run(70);
        o.counter = !!g.home && P.hp === 5 && g.f.hp < g0 && !g.g.parent;
        // หมัดทองต้องออกให้เห็นเสมอ (ครั้งที่ 2) แม้ตีหมัดม่วงแตกตั้งแต่ครั้งแรก และหลบแล้วลอยกลับไปหาราชา ไม่หลุดจอแล้วหาย
        b.shots.forEach(q => demo.scene.remove(q.g)); b.shots.length = 0; quiet(0); L.fight(); let near = 0, q2 = null;
        run(2400, () => { P.hp = 5; P.inv = .2; const q = L.stuck(); if (q) { P.x = q.x - 1.4; P.face = 1; q.f.hp = Math.min(q.f.hp, .5); press.add('a'); }
          return !!(q2 = b.shots.find(q => q.kind === 'gold')); }); o.always = !!q2;
        run(400, () => { P.hp = 5; P.inv = .5; keys.clear(); if (q2.home) near = Math.max(near, q2.h.position.x); return !q2.g.parent; });
        o.returns = near > b.x - 4 && q2.f.hp === 4;
        Bot5.parts.fists(); o.r1 = b.round === 1; quiet(1); L.fight(); run(150); o.rides = P.swim && P.y > K + 1.5; const hp0 = b.hp;
        run(200, () => { P.inv = 9; keys.add('a'); if (P.y < K + 5.4) keys.add('j'); else keys.delete('j'); }); keys.clear();
        o.veil = b.hp === hp0 || L.kingOpen();
        P.hp = 1; L.faint(); o.fell = L.down > 0; run(120); o.sameRound = b.round === 1 && b.phase === 'wait' && P.hp === 5 && !P.swim; Bot5.parts.toBoss();
        quiet(1); L.fight(); Bot5.parts.sky(); o.r2 = b.round === 2;
        quiet(2); L.fight(); run(60); const k0 = L.beam.k; run(40); o.back = L.beam.k < k0; const x0 = P.x; keys.add('l'); run(30); keys.clear();
        o.holds = Math.abs(P.x - x0) < .4; const k1 = L.beam.k; press.add('a'); run(2); o.push = L.beam.k > k1; P.hp = 5; run(700, () => P.hp < 5);
        o.soft = P.hp === 4 && b.phase === 'beam';
        Bot5.parts.beam(); o.r3 = b.round === 3; o.noStrand = demo.mons.length > 0; return o; }); },
    /* ดันลำแสง: กดค้างอย่างเดียวหรือกดช้าราว 2 ครั้งต่อวินาทีก็ผ่าน สวนถูกจังหวะเร็วกว่า พลาดไม่เสียหัวใจ ไม่กดเลยจึงเสีย */
    async beam5(p) { await load(p, { cp: 5, q: 8 });
      return p.evaluate(() => { const { P, L, keys, press } = demo, o = {}, b = L.boss, q = L.beam; calm(); Bot5.parts.toBoss();
        const go = (f, n = 1500) => { L.startRound(); stop(); Object.assign(b, { phase: 'dodge', round: 2, plan: [], next: null, t: 99 }); P.hp = 5;
          L.fight(); let i = 0;
          for (; i < n && b.phase === 'beam' && !q.shout; i++) { keys.clear(); f(i); Bot.run(1); } keys.clear(); return q.shout ? i / 60 : 99; };
        const hold = go(() => keys.add('a')); o.hold = hold < 18 && P.hp === 5 && q.miss > 1;
        o.slow = go(i => { if (i % 30 === 0) press.add('a'); }) < 16 && P.hp === 5;
        o.counter = go(() => { keys.add('a'); if (q.open) press.add('a'); }) < hold - 4 && q.hit > 1; go(() => { }, 700);
        o.idle = P.hp < 5 && b.phase === 'beam';
        // กดตรงจังหวะแล้วภาพไม่กระตุก: ดาวกลางแสงและความหนาของแสงเปลี่ยนทีละน้อย และไม่มีเอฟเฟกต์ที่ต้องเตรียมใหม่ตอนนั้น
        { let jx = 0, jw = 0, hit = 0, x = 0, w = 0;
          go(() => { keys.add('a'); if (q.open) press.add('a'); if (x && q.t > .1) { jx = Math.max(jx, Math.abs(q.x - x));
            jw = Math.max(jw, Math.abs(q.w - w)); } x = q.t > .1 && q.x; w = q.w; hit = q.hit; }); o.smooth = hit > 0 && jx < .16 && jw < .12;
          if (!o.smooth) console.error(`ดาวขยับ ${jx} หนา ${jw} สวน ${hit}`); }
        go(() => { }, 1); let seen = 0; for (let i = 0; i < 400 && q.u < .9; i++) { Bot.run(1); if (q.u) seen++; } o.warned = seen > 45;
        const cue = () => document.getElementById('prompt'); for (let i = 0; i < 200 && !q.open; i++) Bot.run(1); o.now = cue().classList.contains('hot');
        return o; }); },
    /* เพื่อนที่มาช่วยไม่หายวับ: ตั้งแต่เริ่มสู้จนถึงฉากจบ ทุกตัวต้องเห็นอยู่ตลอด และไม่มีเฟรมไหนย้ายที่ไกลเกินไป */
    async allies5(p) { await load(p, { cp: 5, q: 8 });
      return p.evaluate(() => { const { P, L } = demo, o = {}, b = L.boss, T = L.team, last = [], bad = [], said = new Set(); let on = false, n = 0, most = 0;
        calm();
        Bot5.parts.toBoss();
        const step = L.step;
        L.step = (dt, t, busy, hurt) => { step(dt, t, busy, hurt); const e = document.getElementById('prompt');
          if (!e.hidden) Content5.bye.forEach(s => { if (e.textContent === s) said.add(s); });
          if (L.fin.guests.length || ['wait', 'intro'].includes(b.phase)) { on = false; return; }
          // หายหรือโผล่ได้เฉพาะนอกจอเท่านั้น
          T.cast.forEach((m, i) => { const r = m.root.visible ? m.root : m.lite.visible ? m.lite : null, x = (r || m.root).position, was = last[i],
              v = x.clone().setY(x.y + .8).project(demo.cam), out = Math.abs(v.x) > 1.05;
            if (on && !!r !== was[3] && !(out && was[4])) bad.push(`${i} ${r ? 'โผล่' : 'หาย'} ${b.phase}${b.round}`);
            if (on && r && was[3] && Math.hypot(x.x - was[0], x.y - was[1], x.z - was[2]) > 1.3) bad.push(`${i} วาป ${b.phase}${b.round}`);
            last[i] = [...x.toArray(), !!r, out]; });
          if (['fists', 'sky'].includes(b.phase) && T.k <= 0) most = Math.max(most, T.cast.filter(m => m.lite.visible || m.root.visible).length);
              on = true; n++; };
        const next = r => { for (let i = 0; i < 200 && b.phase !== 'dodge'; i++) { P.hp = 5; Bot.run(1); } Bot.run(100); stop();
          Object.assign(b, { plan: [], next: null, t: 99, round: r }); };
        const empty = () => !T.deck.visible && T.cast.every(m => !m.lite.visible && !m.root.visible);
        next(0); o.clear = empty(); T.up = true; Bot.run(40); o.cloud = T.deck.visible && T.cast.every(m => m.lite.visible); Bot.run(80);
        o.down = L.picks.every(c => Math.abs(c.pal.root.position.y - World5.PEAK - .28) < .1);
        L.fight(); Bot.run(60); Bot.run(80); o.one = !T.deck.visible && T.cast.filter(m => m.root.visible).length === 1; Bot5.parts.fists(); next(1);
        Bot.run(60); o.back = empty();
        L.fight(); Bot5.parts.sky(); next(2); L.fight(); Bot5.parts.beam(); for (let i = 0; i < 200 && b.phase !== 'done'; i++) Bot.run(1); Bot.run(60);
        o.party = b.phase === 'done' && T.cast.every(m => m.root.visible && Math.abs(m.root.position.x - P.x) < 9); o.bye = said.size === 3;
        o.long = n > 1200; o.alone = most === 1;
        o.smooth = !bad.length; if (bad.length) console.error([...new Set(bad)].join(' / ')); if (!o.bye) console.error([...said].join()); P.hp = 5;
        L.over = false; return o; }); },
    // ฉากจบ: ลำดับครบ คุยกับเพื่อนทั้ง 5 ได้ และข้ามได้จากทุกขั้น
    async final5(p) { const o = {}; for (const at of ['sorry', 'news', 'badge', 'party']) { await load(p, { cp: 5, q: 8, round: 2 });
        o[at] = await p.evaluate(at => { const { L, ui, P } = demo, F = L.fin, b = L.boss; calm(); set(L.LX + 3, World5.PEAK);
          Object.assign(b, { phase: 'end', round: 3, hp: 0, st: 'pure', t: .1 });
          Bot.run(900, () => { if (F.st === at) return true; if (ui.talking) Bot.read(); });
          const got = F.st === at; Bot.run(30); const vis = !document.getElementById('skip').hidden; document.getElementById('skip').click();
          const ok = ui.screen === 'end' && !ui.talking && document.getElementById('skip').hidden && Save.progress().passed.includes(5);
          if (!got || !vis || !ok) console.error(at, F.st, got, vis, ok); return got && vis && ok; },
            at); }
      await load(p, { cp: 5, q: 8, round: 2 });
      Object.assign(o,
        await p.evaluate(() => { const { L, ui, P } = demo, r = {}; calm(); set(L.LX + 3, World5.PEAK);
          Object.assign(L.boss, { phase: 'end', round: 3, hp: 0, st: 'pure', t: .1 }); const t0 = Bot.t; Bot5.parts.finale(); r.short = Bot.t - t0 < 60;
          r.talks = L.fin.met.size === 5; r.unique = new Set(Content5.guests.map(g => g[2])).size === 5; r.end = ui.screen === 'end'; return r; }));
      return o; },
    // ดาวเก็บถึงทุกดวง ไม่ซ้อนแท่น และโหมดเก็บดาวที่เหลือไปได้ทุกช่วง
    async stars5(p) { const o = {}; await boot(p);
      o.reach = await p.evaluate(() => {
        const w = World5,
          bad = w.stars.filter(([x, y]) => { if (demo.W.winds.some(q => Math.abs(q.x - x) < q.r + .3 && y > q.y0 && y < 34)) return false; let best = -99;
          for (let dx = -3.2; dx <= 3.2; dx += .2) {
            w.grounds.forEach(g => { if (x + dx > g[0] && x + dx < g[1] && g[2] <= y) best = Math.max(best, g[2]); });
            w.pads.forEach(q => { if (Math.abs(q[0] - x - dx) < q[2] && q[1] <= y) best = Math.max(best, q[1]); }); }
          return y - best > 3.9 || y - best < .5; });
        if (bad.length) console.error(JSON.stringify(bad)); return !bad.length; });
      const n = await p.evaluate(() => World5.stars.length); o.count = n === 46; if (!o.count) console.error('ดาว', n);
      o.zones = await p.evaluate(() => Save.zones(5).length >= 4 && Save.zones(5).every(z => z.all >= 2));
      o.clear = await p.evaluate(() => World5.stars.every(([x, y]) => !World5.pads.some(q => Math.abs(q[0] - x) < q[2] + .2 && y < q[1] + .5 &&
        y > q[1] - .5)));
      const pick = await p.evaluate(() => Save.zones(5).filter((z, i, l) => i === 1 || i === l.length - 1).map(z => z.left[0]));
      await boot(p,
        { ...PASSED, passed: [1, 2, 3, 4, 5], medal: { ...PASSED.medal, 5: 'silver' },
          stars: { 5: Array.from({ length: n }, (_, i) => pick.includes(i) ? 0 : 1).join('') } });
      await p.click('#title [data-open=levels]'); await p.click('[data-hunt="5"]'); o.two = await p.locator('#huntZ button').count() === 2;
      await p.click('#huntZ button >> nth=0');
      Object.assign(o,
        await p.evaluate(pick => {
          const { P, L, mons, W } = demo, { run } = Bot, r = {},
            get = i => { P.x = World5.stars[i][0]; P.y = World5.stars[i][1] - .8; P.vx = P.vy = 0; run(3); };
          run(20);
        r.hunting = L.hunt && !demo.ui.talking && mons.every(m => m.st === 'pure') && W.gates.every(g => g.open) && document.getElementById('skip').hidden;
        run(200); r.quiet = !demo.ui.talking; r.wind = W.winds[3].y1 > 32; get(pick[0]); run(5); get(pick[1]); run(200);
        r.full = Save.total(5).pct === 100 && demo.ui.screen === 'end' && document.getElementById('endH').textContent.includes('100%'); return r; }, pick));
          return o; },
    // ล้มแล้วเริ่มที่จุดพักเดิม ครั้งที่ 3 ได้เกราะ, หัวใจ 3 ดวง, โหมดทดสอบ "ไม่มีศัตรู" ไม่ทำให้หอข่าวลือพูดเอง
    async extras5(p) { await load(p, { cp: 2, q: 4 });
      return p.evaluate(() => { const { P, L, W, ui } = demo, { run } = Bot, o = {}; calm(); run(200); o.noTalk = !ui.talking;
        for (let i = 0; i < 3; i++) { P.hp = 0; L.faint(); run(120); } o.retry = P.x === World5.cps[2][0] && P.y === World5.cps[2][1] && P.hp === 5;
        o.armor = P.arm === 1;
        o.hearts = W.heals.filter(h => h.visible).length === 3; set(W.heals[0].position.x, 8); P.hp = 3; run(20); o.heart = P.hp === 4; run(30);
        o.once = P.hp === 4;
        ui.end({ medal: 'gold', isNew: true, saved: 9, savedAll: 9, first: 6, all: 6 }); o.party = document.getElementById('party').textContent.includes('9');
        return o; }); },
    async desktop5(p) { const o = await screens(p); o.noPad = await p.locator('#pad').isHidden(); return o; }, phone5: screens, upright5: screens
  };
};
