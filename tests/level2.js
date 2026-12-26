// ชุดทดสอบด่าน 2 เมืองขนมหวาน (play.js เรียกใช้): ทุกชุดเริ่มจากผู้เล่นที่ผ่านด่าน 1 แล้ว
module.exports = ({ ready, settle, endTop }) => {
  const PASSED = { v: 1, passed: [1], medal: { 1: 'gold' } };
  const boot = async (p, prog = PASSED) => { await p.evaluate(v => localStorage.setItem('linlin-progress', JSON.stringify(v)), prog); await p.reload();
    await again(p); },
    again = ready;
  const load = async (p, s) => { await boot(p);
    await p.evaluate(s => { demo.ui.open(null); demo.L.start({ v: 1, cp: 0, q: 0, round: 0, gems: [], pure: [], ...s }); Bot.run(5); }, s); };
  // ใบคำพูดทั้ง 3 ใบอยู่ในจอ ไม่มีอะไรบัง
  const cardsClear = async p => { await settle(p);
    return p.evaluate(() => {
      const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
        ui = ['#banner', '#left', '#right', '#hint', '#boss', '#toast',
          ...['l', 'r', 'd', 'a',
            'j'].map(k => `#pad [data-k=${k}]`)].map(s => document.querySelector(s)).filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()),
        bn = document.getElementById('banner').getBoundingClientRect(),
        cards = demo.L.bubbles.map(b => {
          const g = b.g.position,
            q = (x, y) => { const v = b.g.position.clone().set(g.x + x, g.y + y, g.z).project(demo.cam);
              return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
            [l, t] = q(-1.7, 4.45), [r, d] = q(1.7, 2.5);
          return { left: l, top: t, right: r, bottom: d }; });
      return bn.width > 0 && cards.every(c => c.left >= 0 && c.right <= innerWidth && c.top >= 0 && !ui.some(u => hit(u, c))) &&
        !['#hp', '#pauseBtn'].some(s => hit(bn, document.querySelector(s).getBoundingClientRect())); }); };
  const screens = async p => { const o = {}; await load(p, { cp: 3, q: 7 }); if (await p.locator('#upBtn').isVisible()) await p.click('#upBtn');
    await p.evaluate(() => { demo.P.x = World2.AT.plaza - 5.2; demo.P.y = 27; demo.P.inv = 9; demo.mons.forEach(m => { if (!m.extra) m.st = 'pure'; });
      Bot.run(60, () => demo.ui.talking); });
    await settle(p);
    o.talk = await p.evaluate(() => { const r = document.getElementById('talk').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; });
    await p.evaluate(() => { Bot.read(); Bot.run(90); }); o.masks = await cardsClear(p);
    await p.evaluate(() => { for (let i = 0; i < 3; i++) { Bot2.pickCard(true); Bot.read(); Bot.run(10); Bot.read(); } Bot2.parts.toBoss();
      Bot2.parts.dodge(); Bot.run(10); Bot.read(); Bot.run(90); });
    o.boss = await cardsClear(p); o.end = await endTop(p); return o; };
  return {
    // เล่นทั้งด่านด้วยปุ่มจริง: ไม่พูดซ้ำ จบแล้วจำผล และสมุดความรู้หน้าด่าน 2 เปิด
    async full2(p) {
      await boot(p); const o = { opens: await p.evaluate(() => LEVEL === 2 && document.querySelector('.where').textContent.includes('ด่าน 2')) };
      await p.click('#new');
      Object.assign(o,
        await p.evaluate(() => { const r = {}, heard = {}, say = demo.ui.talk;
          demo.ui.talk = (l, t) => { heard[l[0][1]] = (heard[l[0][1]] || 0) + 1; return say(l, t); };
          for (const k of Bot2.order) { Bot2.parts[k](); r[k] = true; } const twice = Object.keys(heard).filter(k => heard[k] > 1); r.noRepeat = !twice.length;
          if (twice.length) console.error('พูดซ้ำ', twice.join()); const g = Save.progress();
          console.log(`ด่าน 2 บอตใช้ ${Math.round(Bot.t)} วิ เสียหัวใจ ${Bot.lost.hit}+${Bot.lost.boss || 0} ถูก ${demo.L.score.join('')}`);
          r.fair = Bot.lost.hit < 6; r.score = demo.L.score.join('') === '011111'; r.medal = g.medal[2] === 'silver' && g.passed.includes(2);
          r.level1Kept = g.medal[1] === 'gold'; r.saveGone = !localStorage.getItem('linlin-level2');
          const miss = Object.keys(Sound.log).filter(n => !Sound.FX[n]); r.sounds = !miss.length; if (miss.length) console.error(miss.join()); return r; }));
      await p.click('#endGo');
      o.endCards = (await p.locator('#cards').innerText()).includes('1300') && (await p.locator('#cards').innerText()).includes('บอกผู้ใหญ่ที่ไว้ใจ');
      o.endFor2 = (await p.locator('#endH').innerText()).includes('ด่าน 2') && await p.locator('#nextLv').innerText() === 'เล่นด่าน 3' &&
        await p.locator('#endHunt').isVisible();
      await p.reload(); await again(p); await p.click('#title [data-open=book]'); await p.locator('#tabs button').nth(2).click();
      const t = await p.locator('#page').innerText();
      o.book = t.includes('บุคคลแปลกหน้า') && t.includes('หยุดคุย') && t.includes('1300') && await p.locator('#tabs .off').count() === 3; return o;
    },
    // เลือกด่าน: ด่านที่ยังไม่สร้างเปิดไม่ได้และไม่โหลดวน, จบด่าน 1 แล้วไปต่อได้, เซฟสองด่านไม่ปนกัน
    async levels2(p) {
      const o = {}; let loads = 0; p.on('load', () => loads++); const at = p.url(); await p.goto('about:blank'); loads = 0; await p.goto(at + '#lv=5');
      await ready(p); await p.waitForTimeout(600);
      o.unbuiltStays1 = await p.evaluate(() => LEVEL === 1 && !location.hash) && loads === 1 && await p.locator('#title').isVisible();
      await p.evaluate(() => { demo.ui.open(null); Save.pass(1, 'silver');
        demo.ui.end({ medal: 'silver', isNew: true, saved: 9, savedAll: 9, first: 4, all: 6 }); });
      await p.click('#endGo'); o.nextShown = await p.locator('#nextLv').innerText() === 'เล่นด่าน 2';
      await Promise.all([p.waitForEvent('load'), p.click('#nextLv')]); await again(p);
      o.goes2 = await p.evaluate(() => LEVEL === 2 && demo.ui.talking && !location.hash);
      await p.evaluate(() => { localStorage.setItem('linlin-level1', '{"v":5,"cp":2,"q":9}'); Bot2.parts.town(); Bot2.parts.road(); });
      const s = await p.evaluate(() => JSON.parse(localStorage.getItem('linlin-level2'))); await p.reload(); await again(p); await p.click('#cont');
      o.continues = await p.evaluate(s => { const { L, P } = demo; Bot.run(3);
        return LEVEL === 2 && L.q === s.q && L.q === 3 && Math.abs(P.x - World2.cps[s.cp][0]) < 1 && L.gems.every(g => g.got) &&
          L.quests[L.q].id === 'order'; },
        s);
      o.level1Safe = await p.evaluate(() => JSON.parse(localStorage.getItem('linlin-level1')).q === 9);
      // โหลดได้จากทุกภารกิจ และเล่นต่อได้โดยพื้นไม่หาย
      o.everyQuest = await p.evaluate(() => { const { L, P } = demo; for (let q = L.q; q < 8; q++) { if (L.quests[q].apply) L.quests[q].apply(true); }
        return World2.STAIR.every(i => !World2.pads[i].off) && demo.W.gates.every(g => g.open); });
      await p.evaluate(() => localStorage.setItem('linlin-level2', '{เสีย')); await p.reload(); await again(p);
      o.brokenSave = await p.locator('#cont').isHidden() && await p.evaluate(() => LEVEL === 2);
      await p.click('#title [data-open=levels]'); o.go1 = await p.locator('#lvs [data-go="1"]').isVisible(); await p.click('#lvs [data-new="1"]');
      o.asks1 = await p.locator('#confirm').isVisible(); await Promise.all([p.waitForEvent('load'), p.click('#cfYes')]); await ready(p);
      o.back1 = await p.evaluate(() => LEVEL === 1 && demo.ui.talking); return o;
    },
    // ชั้นซ้อนกัน: เดินวิ่งกระโดดมั่ว ๆ ทุกชั้นต้องไม่ทะลุพื้น เพดาน หรือหลุดฉาก
    async floors2(p) {
      await load(p, { cp: 1, q: 6, gems: [1, 1, 1] }); return p.evaluate(() => {
        const { P, L, W, keys, press, mons } = demo, { run } = Bot, w = World2, o = {}, bad = []; L.q = 5; mons.forEach(m => m.st = 'pure');
        W.gates.forEach(g => W.openGate(g.id, true)); L.quests.forEach(q => { q.tick = null; q.done = () => false; });
        const inside = () => w.grounds.find(([a, b, h, low]) => P.x > a + .1 && P.x < b - .1 && P.y < h - .7 && P.y + 1.4 > low && !(P.y < 0)); let seed = 7;
        const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, land = () => { run(8); run(200, () => P.ground); },
          set = (x, y) => { P.x = x; P.y = y; if (w.topOf(x, y) > -9) { P.safe = x; P.safeY = w.topOf(x, y); } P.vx = P.vy = P.dodge = 0; P.dcd = 0; P.kn = 0;
            P.ground = true; P.hp = 5; keys.clear(); };
        const spots = [];
        for (const [a, b, h] of w.grounds) for (const x of [a + .4, a + 2, (a + b) / 2, b - 2,
          b - .4]) if (x > -5 && x < 93 && w.topOf(x, h) === h) spots.push([x, h]);
        w.pads.forEach(q => spots.push([q[0], q[1]]));
        for (const [x, y] of spots) for (let k = 0; k < 4; k++) { set(x, y);
          run(150,
            i => { P.inv = 9; P.hp = 5;
              if (i % 11 === 0) { keys.clear(); keys.add(rnd() < .5 ? 'l' : 'r'); if (rnd() < .6) { press.add('j'); keys.add('j'); }
                if (rnd() < .25) press.add('d'); }
              if (inside()) { bad.push(`ทะลุ ${x.toFixed(0)},${y}>${P.x.toFixed(1)},${P.y.toFixed(1)}`); return true; }
              if (P.y < -5 || P.x < -6.1 || P.x > 93.8) { bad.push(`หลุด ${P.x.toFixed(1)},${P.y.toFixed(1)}`); return true; } }); }
        o.solid = !bad.length; if (bad.length) console.error([...new Set(bad)].slice(0, 6).join(' | '));
        keys.clear(); set(46.5, 0); run(3); press.add('j'); keys.add('j'); run(20); press.add('j'); let top = 0; P.y = 6; P.vy = 14;
        run(30, () => { top = Math.max(top, P.y); }); keys.clear(); o.ceiling = top < 7.6; run(90);
        // ตกบันได = ลงชั้นล่าง ไม่เสียหัวใจ; ตกแม่น้ำ = เสีย 1 กลับฝั่งเดิมบนชั้นเดิม; พลาด 2 ครั้งช้าลง
        set(87.7, 10.8); P.inv = 0; P.hp = 5; P.x = 85.5; land(); o.stairFallFree = P.hp === 5 && P.y < .1; set(70.2, 13.5); run(5); P.x = 63.4; P.y = 12.5;
        P.inv = 0; P.vy = -5; land(); o.riverCosts1 = P.hp === 4 && Math.abs(P.x - 70.2) < 1 && P.y === 13.5; set(53, 13.5); run(5); P.x = 59.3; P.y = 12;
        P.inv = 0; P.vy = -5; land(); run(150); o.eases = W.ease.river; set(34, 27); P.x = 32.9; land();
        o.edgeFallFree = P.hp === 5 && Math.abs(P.y - 13.5) < .1;
        // แท่นลอดได้ เป็นของตัน หรือเป็นขั้นบันไดกับเยลลี่เด้งที่เหยียบแล้วขึ้นเอง
        o.headroom = w.pads.every(q => { const g = w.topOf(q[0], q[1]); return q[4] || q[5] === 'cloud' || g < -9 || q[1] - g >= 2.6; });
        o.partsHighClear = L.gems.every(g => {
          const b = w.pads.filter(q => Math.abs(q[0] - g.x) < q[2]).map(q => q[1] + (q[4] ? 2 : 0)).concat(w.topOf(g.x, g.y)).filter(y => y < g.y);
          return g.y - Math.max(...b) < 2.2; });
        return o;
      });
    },
    // เยลลี่กับลูกอม: โดนแล้วเสีย 1, หลบด้วยท่าที่บอกได้ทุกระยะ, ออกมาไม่เกิน 2 ตัวต่อจอ, ลูกอมไม่ทะลุแท่น
    async foes2(p) {
      await load(p, { cp: 1, q: 5, gems: [1, 1, 1] }); return p.evaluate(() => {
        const { P, mons, keys, press } = demo; demo.L.quests.forEach(q => { q.tick = null; q.done = () => false; });
        const { run } = Bot, o = {}, foes = mons.filter(m => !m.extra), keep = foes.map(m => ({ st: 'idle', hp: 3 })),
          duel = (m, d, s, mode) => { foes.forEach(q => { if (q !== m) q.st = 'pure'; });
            Object.assign(m, { st: 'idle', tm: .05, x: m.home, alt: 0, up: true, hp: 3, awake: false }); P.x = P.safe = m.home - s * d; P.y = P.safeY = m.y0;
            P.vy = P.vx = P.inv = P.dcd = P.dodge = 0; P.hp = 5; keys.clear(); let was = '', atk = 0;
            run(260,
              () => {
                if (m.st === 'attack') { if (was !== 'attack') atk++;
                  if (mode === 'roll' && was !== 'attack') { P.face = m.x > P.x ? 1 : -1; keys.add(P.face > 0 ? 'r' : 'l'); press.add('d'); }
                  if (mode === 'jump' && Math.abs(m.x - P.x) < 2.2 && P.ground && (P.x - m.x) * m.dir > 0) { press.add('j');
                    keys.add('j'); } } else keys.clear();
                was = m.st; return m.st === 'rest'; });
            return [P.hp, atk, m.st]; };
        o.count = foes.length === 12 && ['jelly', 'candy', 'mask'].map(k => foes.filter(m => m.id === k).length).join() === '5,4,3';
        const miss = { hit: 0, dodge: [], n: 0 };
        for (const m of foes) for (const s of [-1,
          1]) for (let d = 1.75; d < 4.6; d += .7) { if (World2.topOf(m.home - s * d, m.y0) !== m.y0) continue; const a = duel(m, d, s, 'none');
            if (!a[1]) continue; miss.n++; if (a[0] === 4) miss.hit++; const b = duel(m, d, s, m.id === 'candy' ? 'jump' : 'roll');
            if (b[0] < 5) miss.dodge.push(m.id + m.home + '@' + d.toFixed(1) * s); }
        o.hitsIfStill = miss.hit > miss.n * .7; o.alwaysDodgeable = !miss.dodge.length && miss.n > 40;
        if (miss.dodge.length) console.error(miss.dodge.join());
        const j = foes[0]; duel(j, 3, 1, 'roll'); P.x = j.x - 1.4; P.face = 1; P.inv = 9;
        for (let k = 0; k < 3 && j.st !== 'pure'; k++) { press.add('a'); run(24); } o.saves = j.st === 'pure';
        const c = foes.filter(m => m.fly), bad = [];
        for (const m of c) for (const dx of [-4, -2, 2, 4]) { foes.forEach(q => { if (q !== m) q.st = 'pure'; });
          Object.assign(m, { st: 'idle', hp: 3, up: true, x: m.home, tm: 0 }); if (World2.topOf(m.home + dx, m.y0) !== m.y0) continue;
          run(300,
            () => { P.x = m.home + dx; P.y = m.y0; P.vy = 0; P.inv = 9; const lo = m.y0 + m.alt + .72, hi = lo + 1.1;
              if (World2.pads.some(q => Math.abs(q[0] - m.x) < q[2] * 1.05 + .75 && lo < q[1] && hi > q[1] - .7)) bad.push(m.st + m.x.toFixed(1));
              if (World2.topOf(m.x, m.y0) !== m.y0) bad.push('ลอยเหนือน้ำ' + m.x.toFixed(1)); }); }
        o.flyClear = !bad.length; if (bad.length) console.error([...new Set(bad)].slice(0, 6).join());
        foes.forEach((m, i) => Object.assign(m, keep[i], { up: false, x: m.home })); let most = 0, cross = 0;
        for (const y of World2.H) for (let x = 0; x < 93; x += 3) { if (World2.topOf(x, y) !== y) continue;
          run(25,
            i => { P.x = x; P.y = y; P.vy = 0; P.inv = 9; P.hp = 5; if (i < 3) return; const up = foes.filter(m => m.up && m.st !== 'pure');
              most = Math.max(most, up.filter(m => m.root.visible).length); cross += up.some(m => m.root.visible && Math.abs(m.y0 - y) > 5) ? 1 : 0; }); }
        o.max2 = most <= 2 && most > 0; o.ownFloor = !cross; return o;
      });
    },
    // เรียงแชทผิดไม่เสียอะไร; ตอบผิดที่ลานหน้ากากและบอสโดนบทลงโทษตามกติกาเดียวกับด่าน 1; ทุกชุดโจทย์อ่านได้
    async wrong2(p) {
      await load(p, { cp: 3, q: 7, gems: [1, 1, 1] }); return p.evaluate(() => {
        const { P, L, ui, mons } = demo, { run, read } = Bot, o = {}; mons.forEach(m => { if (!m.extra) m.st = 'pure'; }); P.x = World2.AT.plaza - 5.2;
        P.y = 27; P.inv = 9; run(60, () => ui.talking); read(); run(30); const texts = () => L.bubbles.map(b => b.text).join(), a = texts();
        Bot2.pickCard(false); read(); run(100, () => L.crowd.some(m => m.st !== 'pure')); run(30);
        o.first = L.crowd.filter(m => m.st !== 'pure').length === 1 && P.hp === 5; P.inv = 9; Bot2.rescue(); o.newSet = texts() !== a;
        Bot2.pickCard(false); read(); run(200, () => L.crowd.filter(m => m.st !== 'pure').length === 2);
        o.second = L.crowd.filter(m => m.st !== 'pure').length === 2 && P.hp === 4; P.inv = 9; Bot2.rescue(); P.hp = 1; Bot2.pickCard(false); read(); run(10);
        o.lastHeart = P.hp === 1; P.hp = 5; P.inv = 9; Bot2.rescue(); o.hint = L.bubbles.every(b => b.hint) && L.bubbles.find(b => b.bad).text.includes('*');
        for (let i = 0; i < 3; i++) { Bot2.pickCard(true); read(); run(10); read(); } o.score = L.score.slice(0, 3).join('') === '011'; run(10);
        Bot2.parts.toBoss(); Bot2.parts.dodge(); Bot2.pickCard(false); const note = document.getElementById('explain').textContent.includes('โจมตีอีกชุด');
        read(); run(5); o.bossAngry = note && L.boss.phase === 'dodge' && L.boss.thick === 1; o.kingBack = demo.L.boss.m.root.visible; Bot2.parts.dodge();
        P.hp = 5; Bot2.pickCard(false); read(); run(3); o.bossHeart = P.hp === 4;
        o.asks = Content2.asks.flat(2).length === 12 &&
          Content2.asks.flat(2).every(q => q.a[1].includes('*') && q.no.length === 2 && q.no.every(n => n[2] && !n[1].includes('*')));
        return o;
      });
    },
    // บอส: ทุกท่าโดนจริงและหลบได้ ลมพาไปหาคาราเมลร้อน เดินสู้ลมได้ หายมึนแล้วพลังไม่คืน ล้มแล้วเริ่มที่จุดพัก
    async boss2(p) {
      await load(p, { cp: 4, q: 8, gems: [1, 1, 1] }); return p.evaluate(() => {
        const { P, L, W, keys, press } = demo, { run } = Bot, b = L.boss, o = {}, Y = World2.PEAK, K = World2.AT.boss; Bot2.parts.toBoss();
        const quiet = r => { b.shots.forEach(s => demo.scene.remove(s.g)); b.shots.length = 0;
          Object.assign(b, { phase: 'dodge', round: r, plan: [], next: null, t: 99, jump: null, wind: 0, x: K, y: 0 }); },
          set = x => { P.x = x; P.y = Y; P.vx = P.vy = P.inv = P.dcd = P.dodge = 0; P.hp = 5; keys.clear(); };
        const act = (r, kind, x, f, n = 200) => { quiet(r); set(x); run(2); L.fire(kind); run(n, i => { keys.clear(); if (f) f(i); }); keys.clear();
          return P.hp; };
        const jumpWave = () => { const w = b.shots.find(s => s.kind === 'wave' && s.x - P.x < 1.7 && s.x > P.x - .5);
          if (w) { if (P.ground) press.add('j'); keys.add('j'); } };
        o.waveHits = act(0, 'wave', K - 9) === 4; o.waveJump = act(0, 'wave', K - 9, jumpWave) === 5; o.slamHits = act(0, 'slam', K - 9) === 4;
        o.slamWalk = act(0, 'slam', K - 9, () => { if (b.jump && !b.jump.st) keys.add('l'); }) === 5; o.kingReturns = !b.jump && b.x === K && b.y === 0;
        o.maskHits = act(2, 'mask', K - 9) === 4;
        o.maskRoll = act(2, 'mask', K - 9,
          () => { const m = b.shots.find(s => s.kind === 'mask' && Math.abs(s.x - P.x) < 1.9 && s.t > .3 && s.x > P.x - .3);
            if (m) { keys.add('r'); press.add('d'); } }) === 5;
        quiet(1); set(K - 11); P.inv = 0; const x0 = P.x; b.wind = 1; run(50); o.windPushes = P.x < x0 - 1.5; b.wind = 4; run(200, () => P.hp < 5);
        o.caramelHurts = P.hp === 4; o.windWalk = act(1, 'wind', K - 9, () => { keys.add('r'); jumpWave(); }) === 5 && P.x > K - 10; quiet(0); set(K - 9);
        run(3); o.poolOnlyRound2 = !demo.scene.children.some(g => g.visible && Math.abs(g.position.x - K + 14.9) < .01 && g.position.y === Y);
        // สลับร่าง: อ่านได้ไม่จำกัดเวลา ฟาดไม่ได้จนกว่าจะกดจำได้ ตัวจริงขยับในครั้งแรก หยุดตรงช่องเดิม ผิดครบ 2 ครั้งสลับช้าลง
        const cards = () => L.bubbles.map(c => +c.g.position.x.toFixed(2)), real = () => L.bubbles.find(c => c.bad),
          open = () => { quiet(b.round); set(K - 7.8); b.t = 0; run(200, () => demo.ui.talking || L.wave); Bot.read(); run(20); },
          swap = () => { const x = real().g.position.x; Bot.tap('e'); let n = 0; run(900, () => { n++; return !L.wave.stage; });
            return [real().g.position.x !== x, n]; };
        open(); const x0c = cards(); run(900); press.add('a'); run(30); o.readFree = L.wave.stage === 'read' && !L.wave.lock && !L.bubbles.some(c => c.shut);
        const [moved, n1] = swap(); o.swapMoves = moved && L.bubbles.every(c => c.shut); o.slotsKept = cards().sort().join() === x0c.sort().join();
        for (let i = 0; i < 2; i++) { if (i) swap(); P.x = L.bubbles.find(c => !c.bad).g.position.x; run(30); Bot.tap('a'); run(200, () => demo.ui.talking);
          Bot.read();
          b.thick = 0; open(); }
        o.slower = L.wrongN === 2 && swap()[1] > n1 * 1.3; P.x = real().g.position.x; run(30); Bot.tap('a'); run(200, () => demo.ui.talking); Bot.read();
        o.swapStuns = b.phase === 'stun'; quiet(0); run(3);
        // มึนแล้วตีไม่ทัน: พลังที่ลดแล้วไม่คืน; ล้ม: กลับจุดพักก่อนบอส รอบเดิม
        b.phase = 'stun'; b.stun = 1; b.hp = 3; run(100); o.keepsDamage = b.phase === 'dodge' && b.hp === 3 && b.round === 0; b.round = 1; P.hp = 1;
        P.inv = 0; quiet(1); run(2); L.fire('wave'); set(K - 9); P.hp = 1; run(300, () => L.down > 0); run(120);
        o.retry = P.hp === 5 && Math.abs(P.x - World2.cps[4][0]) < 1 && Math.abs(P.y - 27) < .1 && b.phase === 'wait' && b.round === 1; return o;
      });
    },
    // ดาว 50 ดวงเก็บถึงได้ทุกดวง และโหมดเก็บดาวที่เหลือพาไปถูกชั้น
    async stars2(p) {
      const o = {}; await boot(p);
      o.reach = await p.evaluate(() => {
        const w = World2,
          bad = w.stars.filter(([x, y]) => { if (w.grounds.some(([a, b, h, low]) => x > a && x < b && y < h + .3 && y > low)) return true; let best = -99;
            for (let dx = -3.2; dx <= 3.2; dx += .2) { const g = w.topOf(x + dx, y); if (g > -9 && g <= y) best = Math.max(best, g);
              w.pads.forEach(q => { const top = q[1] + (q[4] ? q[4] ** 2 / 48 - 2.9 : 0);
                if (Math.abs(q[0] - x - dx) < q[2] && q[1] <= y) best = Math.max(best, top); }); }
            return y - best > 3.9; });
        if (bad.length) console.error(JSON.stringify(bad)); return !bad.length; });
      const own = n => ({ ...PASSED, passed: [1, 2], medal: { 1: 'gold', 2: 'silver' }, stars: { 2: n } }), N = await p.evaluate(() => World2.stars.length);
      o.fifty = N === 50; o.everyZone = await p.evaluate(() => Save.zones(2).length === 6);
      const pick = await p.evaluate(() => [Save.zones(2)[1].left[2], Save.zones(2)[4].left[1]]);
      await boot(p, own([...Array(N).keys()].map(i => pick.includes(i) ? 0 : 1).join(''))); await p.click('#title [data-open=levels]');
      await p.click('[data-hunt="2"]'); o.twoZones = await p.locator('#huntZ button').count() === 2;
      // หน้าแรกเปิดเป็นด่าน 3 แล้ว จึงโหลดหน้าใหม่เพื่อไปด่าน 2
      await Promise.all([p.waitForEvent('load'), p.click('#huntZ button >> nth=1')]); await again(p);
      Object.assign(o,
        await p.evaluate(pick => {
          const { P, L, mons, W } = demo, { run } = Bot, r = {},
            get = i => { P.x = World2.stars[i][0]; P.y = World2.stars[i][1] - .8; P.vx = P.vy = 0; run(3); }, goal = () => document.getElementById('goal');
          run(20); r.hunting = L.hunt && !demo.ui.talking && mons.every(m => m.st === 'pure') && World2.STAIR.every(i => !World2.pads[i].off);
          r.goal = goal().textContent.includes('ลานหน้ากาก'); get(pick[1]); run(40); r.nextZone = goal().textContent.includes('ถนนลูกกวาด'); P.x = 40; P.y = 27;
          run(10); r.arrowDown = !!goal().querySelector('i.back'); P.x = 45; P.y = 13.5; run(10); r.arrowRight = !!goal().querySelector('i:not(.back)');
          r.noSave = !localStorage.getItem('linlin-level2'); get(pick[0]); run(200);
          r.full = Save.total(2).pct === 100 && demo.ui.screen === 'end' && document.getElementById('endH').textContent.includes('100%'); return r; },
          pick));
      return o;
    },
    // กล่องขนม (หัวใจออกจริง ฟาดซ้ำไม่ได้), มาการองลัดหลังช่วยคู่แรก, เยลลี่ยักษ์ดีดถึงชั้น 3 แม้กดทางค้าง, ฝนลูกกวาดเฉพาะเมื่อช่วยครบ
    async extras2(p) {
      await load(p, { cp: 1, q: 5, gems: [1, 1, 1] }); const o = await p.evaluate(() => {
        const { P, L, W, mons, keys } = demo, { run, tap } = Bot, w = World2, o = {}; L.quests.forEach(q => { q.tick = null; q.done = () => false; });
        const foes = mons.filter(m => !m.extra), set = (x, y) => { P.x = P.safe = x; P.y = P.safeY = y; P.vx = P.vy = 0; keys.clear(); };
        o.hidden = w.pads[w.BONUS].off; foes.forEach((m, i) => { m.st = 'pure'; }); foes[w.PAIR[1]].st = 'idle'; L.onPure(); run(80);
        o.needsBoth = w.pads[w.BONUS].off; foes[w.PAIR[1]].st = 'pure'; L.onPure(); run(80); o.bonus = !w.pads[w.BONUS].off;
        o.boxes = W.boxes.every(b => { set(b.x - 1.2, b.y); P.hp = 5; P.face = 1; run(5); tap('a'); run(40); return b.open && !b.g.visible; });
        o.hearts = W.heals.filter(h => h.visible).length === 3; set(W.boxes[1].x, W.boxes[1].y); P.hp = 3; run(20); o.heartOnce = P.hp === 4;
        o.launch = [null, 'l',
          'r'].every(k => [-1.2, 0, 1.2].every(dx => { set(w.AT.jump + dx, 13.5); let best = 0;
            const ok = run(400,
              () => { keys.clear(); if (P.vy > 10) { if (k) keys.add(k); } else keys.add('r'); best = Math.max(best, P.y); return P.ground && P.y === 27; });
            keys.clear(); if (!ok) console.error('ดีดไม่ถึง', k, dx, best.toFixed(1), P.x.toFixed(1), P.y.toFixed(1)); return ok; }));
        return o; });
      const end = n => p.evaluate(n => { demo.ui.open(null); demo.ui.end({ medal: 'gold', isNew: true, saved: n, savedAll: 12, first: 6, all: 6 });
        return !document.getElementById('party').hidden && document.querySelectorAll('#rain i').length > 20 && (
          document.getElementById('endGo').click(), !document.querySelectorAll('#rain i').length); },
        n);
      o.party = await end(12); o.noParty = !await end(11); return o;
    },
    async desktop2(p) { const o = await screens(p); o.noPad = await p.locator('#pad').isHidden(); return o; }, phone2: screens, upright2: screens
  };
};
