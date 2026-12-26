/* ชุดทดสอบโหมดศึกพายุดาว (js/storm.js) และปุ่มล้างข้อมูลของหน้าแรก */
module.exports = ({ ready, url }) => {
  const full = { v: 1, passed: [1, 2], medal: { 1: 'gold', 2: 'silver' }, stars: { 1: '1'.repeat(40) + '0'.repeat(12) } };
  const seed = async (p, x = {}, prog = full) => {
    await p.evaluate(([g, x]) => { localStorage.clear(); if (g) localStorage.setItem('linlin-progress', JSON.stringify(g));
    for (const k in x) localStorage.setItem(k, x[k]); }, [prog, x]); await p.reload(); await ready(p); };
  // ตัวช่วยในหน้า: เดินเวลา n เฟรม, เล่นด้วยบอตจนถึงเงื่อนไข, จัดฉากว่าง
  const tools = p => p.evaluate(() => { let s = 5; Math.random = () => { s = s * 16807 % 2147483647; return s / 2147483647; }; window.T = 0;
    window.go = (n, f) => { for (let i = 0; i < n; i++) { demo.storm.tick(1 / 60, T += 1 / 60); if (f && f()) return true; } return false; };
    window.play = (sk, f, n = 40000) => { const th = Bot6.make(sk);
      for (let i = 0; i < n; i++) { if (f()) return true; th(1 / 60); demo.storm.tick(1 / 60, T += 1 / 60); } return false; };
    window.quiet = () => { const S = demo.storm; S.start(); S.st.spawn = S.st.rush = S.st.heart = 1e9; S.st.t = 10; S.st.chief = 0; S.P.inv = 0;
      S.st.next = 1e9; }; });
  const all = { v: 1, passed: [1, 2, 3, 4, 5], medal: { 1: 'gold' }, stars: {} };
  const enter = async (p, x, prog) => { await seed(p, x, prog); if (await p.locator('#upBtn').isVisible()) await p.click('#upBtn'); await p.click('#storm');
    await tools(p); };
  // ทุกชิ้นบนจออยู่ในจอและไม่ทับกัน
  const layout = async (p, touch) => { const o = {}; await enter(p, { 'linlin-storm': JSON.stringify({ best: 200, saved: 3 }) });
    o.hud = await p.evaluate(() => { const S = demo.storm; for (const k in Content6.powers) S.give(k, 3); S.chief(0); go(2);
      document.getElementById('sSaved').textContent = 'ช่วยแล้ว 2045 ตัว';
      const l = ['#sHp', '#sPow', '#sTime', '#sBoss', '#sSay', '#sAsk', '#sSaved', '#sPause', '#sTip', '#sGauge', '#stick', '#pad [data-k=a]',
        '#pad [data-k=d]',
        '#pad [data-k=j]']
        .map(s => [s, document.querySelector(s).getBoundingClientRect()]).filter(q => q[1].width), bad = [];
      l.forEach(([a, r], i) => { if (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push(a + ' ล้นจอ');
        l.slice(i + 1).forEach(([b, q]) => {
          if (r.left < q.right - 1 && r.right > q.left + 1 && r.top < q.bottom - 1 && r.bottom > q.top + 1) bad.push(a + ' ทับ ' + b); }); });
      if (bad.length) console.error(bad.join(' / ')); return !bad.length; });
    const vis = s => p.locator(s).isVisible();
    o.pad = await vis('#stick') === touch && await vis('#pad [data-k=a]') === touch && !await vis('#pad [data-k=e]') && !await vis('#pad [data-k=l]');
    const fits = s => p.evaluate(s => { const l = [...document.querySelectorAll(s)].filter(e => e.offsetWidth);
      const ok = l.length && l.every(e => { const r = e.getBoundingClientRect();
      return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }); if (!ok) console.error('ล้นจอ', s); return !!ok; }, s);
    await p.evaluate(() => { const S = demo.storm; S.start(); S.st.xp = 99; go(3); go(40); });
    o.cards = await p.locator('#sCards button').count() === 3 && await fits('#spick h2,#sCards button');
    await p.evaluate(() => demo.storm.choose(0)); await p.click('#sPause'); o.pause = await fits('#spause button'); await p.click('#spQuit');
    o.end = await fits('#send button,#seH,#seSum'); return o; };
  return {
    // ล็อกไว้จนผ่าน 1 ด่าน เข้าเล่นจากหน้าแรกและหน้าจบด่าน เดินได้ 4 ทิศด้วยคีย์บอร์ดจริง
    async stormEnter(p) { const o = {}, vis = s => p.locator(s).isVisible(); o.locked = (await p.locator('#stormS').innerText()).includes('ผ่าน 1 ด่าน');
      await p.click('#storm'); o.stays = await p.evaluate(() => demo.mode !== 'storm') && await vis('#title');
      await seed(p, { 'linlin-storm': JSON.stringify({ best: 312, saved: 9 }) });
      o.best = (await p.locator('#stormS').innerText()).includes('05:12'); await p.click('#storm'); await tools(p);
      o.enters = await p.evaluate(() => demo.mode === 'storm' && !demo.ui.screen) && await vis('#sHud') && !await vis('#title') && !await vis('#goal') &&
        !await vis('#hp');
      const dir = async (k, f) => { const a = await p.evaluate(() => { quiet(); return [demo.storm.P.x, demo.storm.P.z]; }); await p.keyboard.down(k);
        await p.evaluate(() => go(40)); await p.keyboard.up(k);
        const b = await p.evaluate(() => [demo.storm.P.x, demo.storm.P.z, demo.keys.size]); return f(b[0] - a[0], b[1] - a[1]) && !b[2]; };
      o.wasd = await dir('KeyW', (x, z) => z < -2 && Math.abs(x) < .1) && await dir('KeyS', (x, z) => z > 2) && await dir('KeyA', x => x < -2) &&
        await dir('KeyD', x => x > 2);
      o.arrows = await dir('ArrowUp', (x, z) => z < -2) && await dir('ArrowDown', (x, z) => z > 2); await p.keyboard.press('Escape');
      o.pause = await vis('#spause') && await p.evaluate(() => demo.ui.paused);
      const t = await p.evaluate(() => { const a = demo.storm.st.t; go(30); return demo.storm.st.t === a; }); o.frozen = t;
      await p.click('#spause [data-open=settings]'); await p.keyboard.press('Escape'); o.back = await vis('#spause');
      await p.keyboard.press('Escape'); o.resumes = await p.evaluate(() => !demo.ui.screen); await p.keyboard.press('Escape');
      await Promise.all([p.waitForEvent('load'), p.click('#spHome')]); await ready(p);
      o.home = await vis('#title') && await p.evaluate(() => demo.mode !== 'storm' && Save.storm().best === 312);
      await p.evaluate(() => { demo.ui.open(null); demo.ui.end({ medal: 'gold', isNew: true, saved: 9, savedAll: 9, first: 6, all: 6 }); });
      await p.click('#endGo'); await p.click('#endStorm');
      o.fromEnd = await p.evaluate(() => demo.mode === 'storm' && !demo.ui.screen); return o; },
    // การต่อสู้: ฟาดรอบตัว กดค้าง กลิ้งอมตะ หัวใจ ท่าใหญ่ และช่วยแล้วได้ผลึก
    async stormFight(p) { await enter(p); return p.evaluate(() => { const o = {}, S = demo.storm, { keys, press } = demo;
      quiet();
      const all = [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([x, z]) => S.add('mushroom', x, z, { sp: 0 })), far = S.add('mushroom', 6, 0, { sp: 0 });
      S.P.inv = 9; press.add('a'); go(16);
      o.around = all.every(e => e.hp < e.max) && far.hp === far.max; keys.add('a'); go(150); o.held = all.every(e => e.pure || e.hp <= 0) && S.st.saved === 4;
      keys.clear(); go(120);
      o.leaves = !S.E.some(e => all.includes(e)); o.gems = S.gems.length + S.st.xp >= 4;
      quiet(); S.add('mushroom', .5, 0, { sp: 0 }); go(2); o.hurt = S.P.hp === 4; go(60); o.safe = S.P.hp === 4;
      Object.assign(S.E[0], { x: S.P.x + .5, z: S.P.z, kx: 0, kz: 0 }); go(50); o.again = S.P.hp === 3;
      quiet(); S.add('mushroom', 1.6, 0, { sp: 0 }); keys.add('r'); go(2); press.add('d'); go(20); keys.clear(); o.rollsThrough = S.P.x > 2.6 && S.P.hp === 5;
      quiet(); S.shots.push({ x: 1.6, z: 0, vx: 0, vz: 0, life: 3 }); S.P.inv = 0; press.add('a'); go(16); o.cutsShot = !S.shots.length && S.P.hp === 5;
      S.shots.push({ x: 0, z: 0, vx: 0, vz: 0, life: 3 }); go(2); o.shotHurts = S.P.hp === 4;
      quiet(); press.add('j'); go(3); o.needsFull = S.P.bigT <= 0; S.P.big = 1;
      const l = Array.from({ length: 12 }, (_, i) => S.add('mole', Math.cos(i) * 5, Math.sin(i) * 5, { sp: 0 })); press.add('j'); go(50);
      o.burst = l.every(e => e.pure || e.hp <= 0) && S.P.big < .5;
      quiet(); S.P.hp = 2; S.drops.push({ x: S.P.x, z: S.P.z, t: 0 }); go(3); o.heart = S.P.hp === 3; return o; }); },
    // พลังทั้ง 10 อย่างมีผลจริงโดยไม่ต้องกด และการ์ดเลือกได้ด้วยเลขและคลิก
    async stormPower(p) { await enter(p);
      const o = await p.evaluate(() => { const o = {}, S = demo.storm, hit = (k, n) => { quiet(); S.give(k, n); S.P.inv = 99;
        const l = [[2.3, 0], [-2.3, 0], [0, 2.4], [0, -2.4]].map(([x, z]) => S.add('mole', x, z, { sp: 0, hp: 500 })); go(400);
        return l.reduce((a, e) => a + 500 - e.hp, 0); };
      for (const k of ['horn', 'goo', 'jet', 'ray', 'bolt', 'orbit']) { const a = hit(k, 1), b = hit(k, 3); o[k] = a > 0 && b > a;
        if (!o[k]) console.error(k, a, b); }
      const run = n => { quiet(); if (n) S.give('fast', n); demo.keys.add('r'); go(60); demo.keys.clear(); return S.P.x; }; o.fast = run(3) > run(0) * 1.2;
      const pull = n => { quiet(); if (n) S.give('magnet', n); S.gems.push({ x: 5, z: 0, v: 1, t: 0, y: .3, go: 0 }); go(90); return S.gems.length; };
      o.magnet = pull(0) === 1 && pull(3) === 0;
      const wide = n => { quiet(); if (n) S.give('tail', n); S.P.inv = 9; const e = S.add('mole', 3.1, 0, { sp: 0 }); demo.press.add('a'); go(16);
        return e.hp < e.max; };
      o.tail = !wide(0) && wide(3);
      const slow = (() => { quiet(); S.give('goo', 1); S.P.inv = 99; const e = S.add('mole', 3, 0, { sp: 0 }); go(60); return e.slow > 0; })();
      o.gooSlows = slow; return o; });
      await p.evaluate(() => { quiet(); demo.storm.st.xp = 50; go(3); });
      o.opens = await p.locator('#spick').isVisible() && await p.locator('#sCards button').count() === 3;
      o.pal = await p.evaluate(() => demo.storm.card.some(k => (Content6.powers[k] || {}).pal));
      const [a, c] = await p.evaluate(() => { const c = demo.storm.card; return [c[1], c[2]]; });
      await p.keyboard.press('Digit2'); o.waits = await p.locator('#spick').isVisible(); await p.evaluate(() => go(40)); await p.keyboard.press('KeyJ');
      await p.keyboard.press('Space');
      o.noAccident = await p.locator('#spick').isVisible(); await p.keyboard.press('Digit2');
      o.key = await p.evaluate(a => !demo.ui.screen && demo.storm.pw[a].lv === 1, a);
      await p.evaluate(() => { demo.storm.st.xp = 50; go(3); go(40); }); const k = await p.evaluate(() => demo.storm.card[2]);
      await p.locator('#sCards button').nth(2).click();
      o.click = await p.evaluate(k => k[0] === '+' || demo.storm.pw[k].lv >= 1, k);
      o.text = await p.evaluate(() => Object.values(Content6.powers).every(q => q.t.length === 3 && (!q.pal || q.q)));
      // พลังเต็มทุกอย่างแล้วไม่หยุดให้เลือกอีก
      o.maxed = await p.evaluate(() => { quiet(); for (const k in Content6.powers) demo.storm.give(k, 3); demo.storm.st.xp = 999; go(3);
        return !demo.ui.screen && demo.storm.st.lv > 1; });
      return o; },
    // บอตเล่น: เด็กอยู่ได้หลายนาทีแต่ไม่ตลอด คนเก่งไปได้ถึง 5 นาที ฉากเปลี่ยนทุกนาที หัวหน้าฝูงมา จำนวนศัตรูไม่เกินที่ตั้ง
    async stormRun(p) { await enter(p); return p.evaluate(() => { const o = {}, S = demo.storm, seen = {}, ids = {}, boss = {}; let most = 0;
      S.start();
      play(1,
        () => { seen[Math.floor(S.st.t / 60)] = S.zone; S.E.forEach(e => { ids[e.id] = 1; if (e.boss) boss[e.n] = 1; });
          most = Math.max(most, S.E.filter(e => !e.pure).length); return S.st.t > 330 || S.st.done; });
      o.lasts = S.st.t > 330; o.zones = [0, 1, 2, 3, 4].every(z => seen[z] === z) && seen[5] === 0; o.kinds = Object.keys(S.KIND).every(k => ids[k]);
      o.chiefs = boss[0] && boss[1]; o.cap = most > 25 && most <= S.RULE.cap + 8;
      if (!o.kinds || !o.lasts) console.error(Math.round(S.st.t), Object.keys(ids).join());
      const kid = [1, 2, 3].map(() => { S.start(); play(0, () => S.st.done); return S.st.t; }).sort((a, b) => a - b);
      console.log('เด็ก', kid.map(Math.round).join()); o.kid = kid[1] > 90 && kid[1] < 480;
      S.low(2); S.start(); for (const k of ['ray', 'bolt', 'horn', 'orbit', 'tail', 'fast']) S.give(k, 3); S.st.t = 300; S.st.chief = 2; most = 0;
      play(1, () => { most = Math.max(most, S.E.filter(e => !e.pure).length); return S.st.t > 330 || S.st.done; });
      o.lowCap = most <= S.RULE.capLow + 8; S.show(.016); o.calls = demo.R.info.render.calls < 330;
      if (!o.calls || !o.lowCap) console.error(demo.R.info.render.calls, most); return o; }); },
    // หมดหัวใจ: สถิติ เหรียญ 3/5/8 นาที เล่นอีกครั้ง
    async stormEnd(p) { const o = {}; await enter(p);
      const end = s => p.evaluate(s => { const S = demo.storm; S.start(); S.st.t = s; S.st.chief = 9; S.st.spawn = S.st.rush = 1e9; S.P.hp = 1; S.P.inv = 0;
        S.hurt(1, 0); go(400); return Save.storm().best; },
        s),
        txt = s => p.locator(s).innerText();
      o.first = Math.abs(await end(100) - 100) < 2 && await p.locator('#send').isVisible() && (await txt('#seNext')).includes('เหรียญทองแดง') &&
        !await p.locator('#seSum .medal').count();
      await end(190); o.bronze = (await txt('#seSum')).includes('เหรียญทองแดง') && (await txt('#seSum')).includes('สถิติใหม่');
      const b = await end(60); o.keepsBest = b >= 190 && !(await txt('#seSum')).includes('สถิติใหม่'); await end(301);
      o.silver = (await txt('#seSum')).includes('เหรียญเงิน'); await end(481);
      o.gold = await p.evaluate(() => demo.storm.medalOf(Save.storm().best) === 'gold') && !(await txt('#seNext')).includes('อีก'); await p.click('#seAgain');
      o.again = await p.evaluate(() => !demo.ui.screen && demo.storm.st.t < 1 && demo.storm.P.hp === 5);
      await p.evaluate(() => { demo.storm.quit(); }); await Promise.all([p.waitForEvent('load'), p.click('#seHome')]); await ready(p);
      o.title = (await txt('#stormS')).includes('08:01'); return o; },
    async stormPc(p) { return layout(p, false); }, async phoneStorm(p) { return layout(p, true); }, async uprightStorm(p) { const o = await layout(p, true);
      // ก้านเดินด้วยนิ้วจริง
      await p.click('#seAgain'); const b = await p.locator('#stick').boundingBox(); await p.evaluate(() => quiet());
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width * .95, b.y + b.height * .05);
      o.stick = await p.evaluate(() => { go(40); return demo.storm.P.x > 1.5 && demo.storm.P.z < -1.5; }); await p.mouse.up();
      o.lets = await p.evaluate(() => { go(30); const x = demo.storm.P.x; go(20); return Math.abs(demo.storm.P.x - x) < .05; }); return o; },
    // ล้างข้อมูล: กดค้าง 2 วินาที ไม่แตะเสียงและภาพ เอากลับคืนได้จนกว่าจะเริ่มเล่นใหม่
    async wipe(p) {
      const o = {}, vis = s => p.locator(s).isVisible(),
        hold = async ms => { const b = await p.locator('#wpYes').boundingBox(); await p.mouse.move(b.x + 40, b.y + 20); await p.mouse.down();
          await p.waitForTimeout(ms); };
      o.newDevice = !await vis('#wipeBtn') && !await vis('#wiped'); const keep = { 'linlin-sound': '{"mute":true}', 'linlin-view': '{"gfx":"low"}' };
      const old = { 'linlin-storm': '{"best":312,"saved":9}', 'linlin-last': '2', 'linlin-trained': '1',
        'linlin-level2': JSON.stringify({ v: 1, cp: 1, q: 3, round: 0, score: [], gems: [], pure: [] }) };
      await seed(p, { ...keep, ...old });
      await p.click('#wipeBtn'); const t = await p.locator('#wpList').innerText(); o.lists = ['40', '2 ด่าน', '05:12'].every(s => t.includes(s));
      await hold(600); await p.mouse.up(); await p.waitForTimeout(1700);
      o.shortDoesNothing = await p.evaluate(() => !!localStorage.getItem('linlin-progress')); await p.keyboard.press('Escape');
      o.escapes = await vis('#title'); await p.click('#wipeBtn');
      await Promise.all([p.waitForEvent('load'), hold(2300)]); await p.mouse.up(); await ready(p);
      const has = () => p.evaluate(() => Object.keys(localStorage).sort().join());
      const left = await has(); o.cleared = !/progress|storm|trained|level/.test(left) && left.includes('linlin-sound') && left.includes('linlin-view');
      if (!o.cleared) console.error(left);
      o.offers = await vis('#undo') && !await vis('#wipeBtn') && (await p.locator('#new').innerText()).includes('ด่าน 1');
      await Promise.all([p.waitForEvent('load'), p.click('#undo')]); await ready(p);
      o.undo = await p.evaluate(() => Save.total(1).have === 40 && Save.storm().best === 312 && Save.busy(2) && !Save.canUndo() &&
        Save.progress().medal[1] === 'gold');
      await p.click('#wipeBtn'); await Promise.all([p.waitForEvent('load'), hold(2300)]); await p.mouse.up(); await ready(p); await p.click('#new');
      if (await vis('#train')) await p.click('#trNo');
      o.gone = await p.evaluate(() => !Save.canUndo()); await p.evaluate(() => 1); return o; },
    // เหตุการณ์ความรู้ 5 เรื่อง: ทำถูก ทำพลาด และไม่ทำอะไรเลย
    async wiseEvents(p) { await enter(p, {}, all); return p.evaluate(() => { const o = {}, S = demo.storm, w = S.wise, { keys } = demo, id = f => w.its.find(f);
      const ev = k => { quiet(); S.st.xp = -9999; w.start(k); }, put = q => { S.P.x = q.x; S.P.z = q.z; }, by = () => S.st.by.map(b => b.join('')).join();
      const stand = (q, n = 130) => { put(q); go(n, () => S.st.total || q.gone); },
        hit = q => { S.P.x = q.x; S.P.z = q.z + 1.7; keys.add('a'); go(150, () => S.st.total); keys.clear(); };
      const good = q => q.good, bad = q => q.good === false, hp = () => S.P.hp === S.P.max, live = i => S.E.filter(e => e.id === i).length;
      ev(0); go(200); o.calls = live('mushroom') > 0; w.swing(9); o.twice = S.st.total === 0; ev(0); hit(id(good));
      o.sign = by() === '10,00,00,00,00' && S.gems.length > 3;
      let n = S.E.length; go(100); o.stops = S.E.length <= n; ev(0); hit(id(bad)); o.signNo = by() === '01,00,00,00,00' && hp();
      ev(1); stand(id(good)); o.lure = by() === '00,10,00,00,00' && S.P.guard === 1; S.P.inv = 0; S.hurt(S.P.x + 1, S.P.z); o.shield = hp() && !S.P.guard;
      S.P.inv = 0;
      S.hurt(S.P.x + 1, S.P.z); o.onlyOnce = !hp(); ev(1); stand(id(bad)); o.lureNo = by() === '00,01,00,00,00' && live('mask') >= 8;
      ev(2); S.give('horn', 1); stand(id(good)); o.box = by() === '00,00,10,00,00' && !S.pw.horn.lock; ev(2); hit(id(bad));
      o.boxHit = by() === '00,00,10,00,00';
      ev(2); hit(id(good)); o.boxNo = by() === '00,00,01,00,00'; ev(2); S.give('horn', 1); stand(id(bad));
      o.locked = S.pw.horn.lock === true && S.st.by[2][1] === 1;
      S.P.inv = 1e9; go(230); o.fix = !!w.ev.fix; put(id(good)); go(60); put(id(q => q.look === 'lock')); go(80); o.unlock = !S.pw.horn.lock && !w.ev;
      ev(2); S.give('horn', 1); stand(id(bad)); S.P.inv = 1e9; go(230); S.P.x += 60; go(36 * 60); o.selfUnlock = !S.pw.horn.lock && !w.ev;
      ev(3); stand(id(good)); o.ask = by() === '00,00,00,10,00' && S.gems.length > 9; ev(3); stand(id(bad));
      o.askNo = by() === '00,00,00,01,00' && live('mole') === 5;
      const news = k => { do ev(4); while (w.ev.ok !== k); return id(q => q.news); }, lens = () => { for (let q; q = id(q => q.lens);) { put(q); go(12); } };
      for (const k of [0, 1]) { let q = news(k); hit(q); o['early' + k] = !S.st.total; q = news(k); stand(q);
        o['rash' + k] = by() === '00,00,00,00,01' && (live('cloud') > 6) === !k;
        q = news(k); lens(); if (k) stand(q); else hit(q); o['news' + k] = by() === '00,00,00,00,10'; q = news(k); lens(); if (k) hit(q); else stand(q);
        o['newsNo' + k] = by() === '00,00,00,00,01'; }
      o.skip = [0, 1, 2, 3, 4].every(k => { ev(k); S.P.x += 60; S.P.inv = 1e9; go(31 * 60); return !w.ev && !w.its.length && !S.st.total && hp(); });
      if (Object.values(o).includes(false)) console.error(by()); return o; }); },
    // ผลต่อเนื่อง: ท่าใหญ่เต็ม เพื่อนแรงขึ้น ภูตแสงชี้ เลือกเรื่องเฉพาะด่านที่ผ่าน และกราฟฝูงต่อไปตรงกับฝูงจริง
    async wiseFlow(p) { await enter(p); const o = await p.evaluate(() => { const o = {}, S = demo.storm, w = S.wise, seen = new Set();
      const win = k => { w.start(k); const q = w.its.find(q => q.good); S.P.x = q.x; S.P.z = q.z; q.on(false); go(230); };
      quiet(); S.st.xp = -9999; S.P.big = 0; win(1); const a = S.P.big < .5; win(1); win(1); o.three = a && S.P.big === 1 && S.st.right === 3;
      o.guest = document.querySelectorAll('#sPow li.up').length === 1; S.P.inv = 1e9; go(21 * 60); o.leaves = !document.querySelector('#sPow li.up');
      // เพื่อนชั่วคราวหมดเวลา: โบกมือลาก่อนออกไป
      quiet(); S.st.xp = -9999; w.start(1); { const q = w.its.find(q => q.good); S.P.x = q.x; S.P.z = q.z; q.on(false); } S.P.inv = 1e9; S.st.next = 1e9;
      o.guestOn = !!S.pals.goo; go(21 * 60, () => { S.st.next = 1e9; return S.pals.goo.bye; }); o.waves = !!S.pals.goo; S.draw(1 / 60, 1);
      for (let i = 0; i < 90; i++) S.draw(1 / 60, i / 60);
      o.left = !S.pals.goo;
      quiet(); S.st.xp = -9999; const lose = () => { w.start(1); w.its.find(q => q.good === false).on(); S.P.inv = 1e9; go(230); };
      const tip = () => { w.start(1); w.draw(0, () => 0, () => 0); return w.its.some(q => q.tip); };
      w.miss[1] = 0; o.noTip = !tip(); w.clear(); quiet(); S.st.xp = -9999; lose(); lose(); o.tip = tip(); w.miss.fill(0);
      quiet(); S.st.xp = -9999; S.P.inv = 1e9; S.st.next = 0; S.st.chief = 99;
      for (let i = 0; i < 6; i++) { go(4000, () => w.ev && !w.ev.fix); seen.add(w.ev.k); go(4000, () => !w.ev); }
      o.onlyPassed = [...seen].sort().join() === '0,1'; quiet(); S.st.spawn = 0; S.st.xp = 99; go(40);
      const bars = [...document.querySelectorAll('#sNext div b')].map(e => e.textContent);
      const plan = S.st.plan.slice(), F = Content6.foes, cnt = {}; plan.forEach(i => { cnt[F[i][0]] = (cnt[F[i][0]] || 0) + 1; });
      o.chart = bars.length > 1 && bars.every(b => { const [n, c] = b.split(' '); return cnt[n] === +c; }); S.choose(0); S.st.xp = -9999;
      const add = [], n0 = new Set(S.E); S.P.inv = 1e9; S.st.t = 10;
      go(1500, () => { S.E.forEach(e => { if (!n0.has(e)) { n0.add(e); add.push(e.id); } }); return add.length > 9; });
      o.honest = add.length > 4 && add.slice(0, 5).join() === plan.slice(0, 5).join(); if (!o.honest) console.error(add.join(), '|', plan.join()); return o; });
        return o; },
    // โล่ของหัวหน้าฝูง: ตีไม่ค่อยเข้า เหยียบผิดโดนกระแทก เหยียบถูกโล่แตกและมึน
    async wiseGuard(p) { await enter(p, {}, all); return p.evaluate(() => { const o = {}, S = demo.storm, w = S.wise; let e;
      const boss = () => { quiet(); S.st.xp = -9999; S.chief(0); e = S.E[S.E.length - 1]; S.P.inv = 1e9; S.P.x = e.x + 5; S.P.z = e.z; go(10); },
        step = f => { const q = w.its.find(f); S.P.x = q.x; S.P.z = q.z; go(60, () => q.gone || !e.guard); };
      boss(); o.pads = !!e.guard && w.its.length === 3 && w.its.filter(q => q.good).length === 1; let h = e.hp; S.hitE(e, 10, 0, 0, true);
      o.weak = h - e.hp < 2;
      step(q => !q.good); o.wrong = w.its.length === 2 && S.zones.length > 0 && !!e.guard && S.st.total === 1 && !S.st.right; step(q => q.good);
      o.broke = !e.guard && e.stun > 1 && !w.its.length && S.st.total === 1; h = e.hp; S.hitE(e, 5, 0, 0, true); o.full = h - e.hp > 4.9;
      boss(); step(q => q.good); o.counts = S.st.right === 1; boss(); S.hitE(e, 1e6, 0, 0, true); go(5); o.dead = !w.its.length && !w.foe; return o; }); },
    // หน้าจบรอบ: นับรู้ทัน กดรูปไปหน้าของเรื่องนั้นในสมุด และตรารู้ทันบนหน้าแรก
    async wiseEnd(p) { const o = {}; await enter(p, {}, all);
      await p.evaluate(() => { quiet(); const s = demo.storm.st; s.by = [[1, 0], [2, 1], [1, 0], [1, 0], [1, 0]]; s.total = 7; s.right = 6;
        demo.storm.finish(); });
      o.count = (await p.locator('#seWise p').innerText()).includes('6 จาก 7');
      o.badge = await p.locator('#seWise em').isVisible() && await p.evaluate(() => Save.storm().badge);
      o.five = await p.locator('#seWise .y').count() === 4 && await p.locator('#seWise .n').count() === 1; await p.click('#seWise button:nth-child(4)');
      o.book = await p.evaluate(() => demo.ui.screen === 'book') && (await p.locator('#book').innerText()).includes('มาตรา 5');
      await p.keyboard.press('Escape'); o.back = await p.locator('#send').isVisible();
      await p.reload(); await ready(p); o.title = await p.locator('#stormB').isVisible(); await enter(p);
      await p.evaluate(() => { quiet(); demo.storm.finish(); });
      o.locked = await p.locator('#seWise .off').count() === 3 && !await p.locator('#seWise em').isVisible(); return o; },
    // โหมดทดสอบ: เริ่มนาทีไหนก็ได้ และให้เกมเล่นเอง
    async devStorm(p) { const o = {}; await p.evaluate(() => { Boot.dev = { box: { 'linlin-trained': '1' }, opt: {} }; });
      await Promise.all([p.waitForEvent('load'), p.evaluate(() => Boot.go('lv=1'))]); await ready(p);
      await p.click('[data-do="self:1"]'); await p.click('[data-do="lv:s"]'); await p.click('[data-do="storm:3"]'); await tools(p);
      o.starts = await p.evaluate(() => demo.mode === 'storm' && demo.storm.st.t === 180 && Object.keys(demo.storm.pw).length > 8 && !!demo.drive &&
        !!Dev.auto);
      o.plays = await p.evaluate(() => { const S = demo.storm, n = S.st.saved; for (let i = 0; i < 900 && demo.drive; i++) { demo.drive(1 / 60); go(1); }
        return S.st.saved > n + 5; });
      o.oneHit = await p.evaluate(() => { Boot.dev.opt.one = Boot.dev.opt.god = 1; demo.storm.P.hp = 1; demo.tick(.3);
        return demo.storm.E.every(e => e.hp <= .1) && demo.storm.P.hp === demo.storm.P.max; });
      await p.evaluate(() => { demo.storm.st.over = 0; demo.storm.st.chief = 99; demo.storm.E.length = 0; });
      await p.click('[data-do="event:4"]'); o.event = await p.evaluate(() => demo.storm.wise.ev && demo.storm.wise.ev.k === 4);
      await p.click('[data-do=me]'); o.mine = await p.evaluate(() => !demo.drive && !Dev.auto);
      o.apart = await p.evaluate(() => !localStorage.getItem('linlin-storm')); return o; },
    // จอจริงทีละเฟรม: ภาพเดินเอง หยุดแล้วเวลาไม่เดิน
    async realtimeStorm(p) { const o = {}; await p.waitForFunction(() => window.STARTED);
      await p.evaluate(g => localStorage.setItem('linlin-progress', JSON.stringify(g)), full); await p.reload(); await p.waitForFunction(() => window.STARTED);
      await p.waitForTimeout(400);
      await p.click('#storm'); await p.keyboard.down('KeyD'); await p.waitForFunction(() => demo.storm && demo.storm.P.x > 1); await p.keyboard.up('KeyD');
      await p.keyboard.press('Escape'); const t = await p.evaluate(() => demo.storm.st.t); await p.waitForTimeout(500);
      o.stops = t === await p.evaluate(() => demo.storm.st.t); await p.click('#spOn'); await p.waitForFunction(t => demo.storm.st.t > t + .2, t);
      o.song = await p.evaluate(() => demo.storm.music() === 'field'); return o; }
  };
};
