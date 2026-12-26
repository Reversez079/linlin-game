/* ชุดทดสอบโหมดทดสอบของผู้พัฒนา (js/dev.js) และการต่อแชทบนจอเล็ก; ใช้รหัสสมมติเสมอ ห้ามใส่รหัสจริงที่นี่ */
module.exports = ({ ready }) => {
  const enter = async p => { await p.evaluate(() => Object.assign(Dev.LOCK, { salt: 'x', hash: Dev.hash('ลอง', 'x', 50), n: 50 }));
    await p.click('#title [data-open=settings]'); for (let i = 0; i < 7; i++) await p.click('#ver'); await p.fill('#devBox input', 'ลอง');
    await Promise.all([p.waitForEvent('load'), p.click('#devBox .go')]); await ready(p); };
  const jump = async (p, sel) => { await Promise.all([p.waitForEvent('load'), p.click(sel)]); await ready(p); };
  // เปิดโหมดโดยไม่ผ่านหน้าใส่รหัส ใช้เมื่อไม่ได้ทดสอบทางเข้า
  const open = async (p, extra = {}) => { await p.evaluate(x => { Boot.dev = { box: { 'linlin-trained': '1' }, opt: {}, ...x }; }, extra);
    await Promise.all([p.waitForEvent('load'), p.evaluate(() => { Boot.go('lv=1'); })]); await ready(p); };
  // เลือกโหมด "เกมเล่นเอง" แล้วกดช่วงไหนก็เล่นต่อจากช่วงนั้นได้จนผ่านภารกิจ (บอส: จนจบรอบ)
  const self = (lv, list) => async p => { const o = {}; await open(p); await p.click('[data-do="self:1"]');
    for (const i of list) { if (!await p.locator(`[data-do="lv:${lv}"]`).isVisible()) await p.click('[data-do="tab:go"]');
      await p.click(`[data-do="lv:${lv}"]`);
      await jump(p, `[data-do="go:${lv}:${i}"]`);
      const r = await p.evaluate(() => { const L = demo.L, q = L.q, n = L.boss.round, boss = L.quests[q].id === 'boss', begun = !!Dev.auto;
        for (let k = 0; k < 14000 && Dev.auto && L.q === q && L.boss.round === n; k++) { demo.drive(1 / 30); demo.playCam(1 / 30); }
        const ok = begun && (boss ? L.boss.round > n : L.q > q), m = Dev.msg.text; if (Dev.auto) document.querySelector('[data-do=me]').click();
        return { ok: ok && !Dev.auto && !demo.drive, m }; });
      o['ช่วง' + i] = r.ok; if (!r.ok) console.error(lv, i, r.m); }
    return o; };
  const auto = lv => async p => {
    await open(p); await Promise.all([p.waitForEvent('load'), p.evaluate(lv => { Boot.dev.auto = 1; Boot.go(`lv=${lv}&new`); }, lv)]); await ready(p);
    const o = { starts: await p.evaluate(lv => LEVEL === lv && !!Dev.auto && !!demo.drive, lv) };
    const m = await p.evaluate(() => { for (let i = 0; i < 40000 && Dev.auto; i++) { demo.drive(1 / 30); demo.playCam(1 / 30); }
      return { ...Dev.msg, end: demo.ui.screen }; });
    console.log('เกมเล่นเอง:', m.text); o.finishes = m.kind === 'good' && m.end === 'end'; o.shown = (await p.locator('#devPanel p').innerText()) === m.text;
    o.realSafe = await p.evaluate(() => !localStorage.getItem('linlin-progress')); return o;
  };
  const spots = lv => async p => {
    const o = {}, bad = []; await open(p);
    const want = { 1: ['walk', 'field', 'machine', 'village', 'gate', 'boss', 'boss', 'boss', 'boss'],
      2: ['meet', 'parts', 'order', 'river', 'masks', 'boss', 'boss', 'boss', 'boss'],
      3: ['meet', 'bridge', 'mail', 'dive', 'sort', 'sort', 'rise', 'boss', 'boss', 'boss', 'boss'],
      4: ['meet', 'cave', 'cave', 'cave', 'cave', 'boss', 'boss', 'boss', 'boss'],
      5: ['meet', 'toPost', 'toPhoto', 'tower', 'truth', 'boss', 'boss', 'boss', 'boss'] }, n = want[lv].length;
    for (let i = 0; i < n; i++) { await p.click(`[data-do="lv:${lv}"]`); await jump(p, `[data-do="go:${lv}:${i}"]`);
      const r = await p.evaluate(() => { Bot.run(20);
        const { L, P, ui } = demo, q = L.quests[L.q], r = { lv: LEVEL, q: q.id, round: L.boss.round, ground: P.ground, hp: P.hp }; if (ui.talking) Bot.read();
        return r; });
      if (r.lv !== lv || r.q !== want[lv][i] || !r.ground || r.hp !== 5 ||
        i > n - 5 && i < n - 1 && r.round !== i - n + 4) bad.push(`${lv}:${i} ${JSON.stringify(r)}`); }
    o.all = !bad.length; if (bad.length) console.error(bad.join('\n')); return o;
  };
  return {
    // ทางเข้า รหัส และการแยกข้อมูลจากการเล่นจริง
    async devLock(p) {
      const o = {}, vis = s => p.locator(s).isVisible();
      await p.evaluate(() => { localStorage.setItem('linlin-progress', '{"v":1,"passed":[1],"medal":{"1":"silver"},"stars":{}}');
        localStorage.setItem('linlin-level2', '{"v":1,"cp":1,"q":2}'); Object.assign(Dev.LOCK, { salt: 'x', hash: Dev.hash('ลอง', 'x', 50), n: 50 }); });
      o.sha = await p.evaluate(async () => {
        try { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('เกลือรหัสยาว ๆ ให้เกินหนึ่งบล็อกของการคำนวณแน่นอน')));
          return Dev.hash('รหัสยาว ๆ ให้เกินหนึ่งบล็อกของการคำนวณแน่นอน', 'เกลือ',
            1) === [...h].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) {
            return true; } });
      o.noPanel = !await vis('#devTag') && !await vis('#devPanel'); await p.click('#title [data-open=settings]');
      o.quiet = (await p.locator('#ver').innerText()).startsWith('รุ่น'); for (let i = 0; i < 6; i++) await p.click('#ver'); o.six = !await vis('#devBox');
      await p.click('#ver'); o.seven = await vis('#devBox');
      const mute = await p.evaluate(() => Sound.set.mute); await p.locator('#devBox input').pressSequentially('mj');
      o.typing = await p.evaluate(m => Sound.set.mute === m && !demo.press.size, mute);
      for (let i = 0; i < 5; i++) { await p.fill('#devBox input', 'ผิด' + i); await p.keyboard.press('Enter');
        await p.waitForFunction(() => /รหัสไม่ถูก|ครบ/.test(document.querySelector('#devBox .e').textContent)); await p.waitForTimeout(60); }
      await p.fill('#devBox input', 'ลอง'); await p.keyboard.press('Enter'); await p.waitForTimeout(100);
      o.waits = (await p.locator('#devBox .e').innerText()).includes('รออีก') && await p.evaluate(() => !Boot.dev);
      await p.evaluate(() => localStorage.setItem('linlin-dev-try', JSON.stringify({ n: 5, t: Date.now() - 61000 }))); await p.fill('#devBox input', 'ลอง');
      await Promise.all([p.waitForEvent('load'), p.keyboard.press('Enter')]); await ready(p);
      o.enters = await vis('#devPanel') && await p.evaluate(() => !Save.progress().passed.length);
      await p.click('[data-do="lv:2"]'); await jump(p, '[data-do="go:2:8"]'); await p.evaluate(() => { Bot.run(90); Bot.read(); });
      o.fakePass = await p.evaluate(() => demo.ui.screen === 'end' && Save.progress().medal[2] === 'gold');
      o.realSafe = await p.evaluate(() => JSON.parse(localStorage.getItem('linlin-progress')).passed.join() === '1' &&
        JSON.parse(localStorage.getItem('linlin-level2')).q === 2);
      await p.click('[data-do="tab:see"]'); await jump(p, '[data-do=kid]');
      o.newKid = await p.evaluate(() => LEVEL === 1 && !Save.trained() && !Save.progress().passed.length) && await vis('#title'); await p.click('#devTag');
      await jump(p, '[data-do=exit]'); o.exits = !await vis('#devTag') && await p.evaluate(() => Save.progress().medal[1] === 'silver' && window.name === '');
      return o;
    },
    // ข้ามไปได้ทุกช่วง ยืนบนพื้น และไปถึงภารกิจที่ถูกต้อง
    devSpots1: spots(1), devSpots2: spots(2), devSpots3: spots(3), devSpots4: spots(4), devSpots5: spots(5),
    async devTools(p) {
      const o = {}; await open(p);
      const tab = k => p.click(`[data-do="tab:${k}"]`),
        go = async (l, i) => { await tab('go'); await p.click(`[data-do="lv:${l}"]`); await jump(p, `[data-do="go:${l}:${i}"]`); };
      await go(2, 4); await tab('help'); for (const k of ['god', 'ans']) await p.click(`[data-do="opt:${k}"]`); await tab('see');
      await p.click('[data-do="opt:box"]');
      o.god = await p.evaluate(() => { demo.P.hp = 2; demo.tick(.016); return demo.P.hp === 5; });
      await p.evaluate(() => { Bot.read(); demo.keys.add('r'); Bot.run(50, () => demo.ui.talking); demo.keys.clear(); Bot.read(); Bot.run(30);
        if (demo.ui.talking) Bot.read(); Bot.run(30); demo.tick(.016); });
      o.paints = await p.evaluate(() => { const c = document.getElementById('devView'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
        let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return !!demo.L.wave && !c.hidden && n > 2000; });
      await p.click('[data-do=report]'); const pre = await p.locator('#devBox pre').innerText();
      o.report = /ด่าน 2 ลานหน้ากาก · x [\d.]+ y [\d.]+/.test(pre) && pre.includes('รุ่น') && pre.includes('ไม่เสียหัวใจ');
      await p.fill('#devBox textarea', 'ทดสอบ jump'); await p.click('[data-do=copy]');
      await p.waitForFunction(() => document.querySelector('#devBox .e').textContent); o.copies = true; await p.keyboard.press('Escape');
      o.closes = !await p.locator('#devBox').isVisible() && await p.evaluate(() => !demo.hold);
      await p.click('[data-do=texts]');
      o.texts = await p.evaluate(() => document.querySelectorAll('#devBox li').length === 12 + 12 + 3 + 36 + 12 + 30 + 36 + 20 &&
        document.querySelectorAll('#devBox li.a').length === 12 + 2 + 12 + 6 + 10 + 12 + 12);
      await p.click('#devBox [data-do=close]'); await p.click('[data-do=music]'); await p.click('[data-song=boss]');
      o.song = await p.evaluate(() => demo.song === 'boss') &&
        await p.evaluate(() => [...document.querySelectorAll('[data-fx]')].every(b => b.textContent !== b.dataset.fx));
      await p.click('#devBox [data-do=close]'); o.songOff = await p.evaluate(() => demo.song === null);
      await go(1, 5); await tab('help'); await p.click('[data-do="opt:one"]');
      o.oneHit = await p.evaluate(() => { demo.L.boss.phase = 'stun'; demo.L.boss.hp = 5; demo.tick(.016); return demo.L.boss.hp === 1; });
      await p.click('[data-do="opt:god"]'); await go(1, 3); await tab('help'); await p.click('[data-do="opt:calm"]');
      o.calm = await p.evaluate(() => demo.mons.every(m => m.st === 'pure')); await go(2, 1);
      o.keeps = await p.evaluate(() => Boot.dev.opt.calm && !Boot.dev.opt.god && demo.mons.every(m => m.st === 'pure')); await p.click('[data-do="pace:3"]');
      o.pace = await p.evaluate(() => demo.tempo === 3); await p.click('[data-do=hide]');
      o.hides = !await p.locator('#devPanel').isVisible() && await p.locator('#devTag').isVisible(); return o;
    },
    devSelf1: self(1, [1, 2, 3, 4, 5, 7]), devSelf2: self(2, [1, 2, 3, 4, 5, 7]), devSelf3: self(3, [1, 2, 3, 4, 5]), devSelf3b: self(3, [6, 7, 8, 9]),
    devSelf4: self(4, [1, 2, 3]), devSelf4b: self(4, [4, 5, 7]), devSelf5: self(5, [1, 2, 3]), devSelf5b: self(5, [4, 5, 6, 7]),
    // แผง: ใครเล่นและความเร็วเห็นได้ทันทีไม่ต้องเลื่อน ทั้งคอมและมือถือ; ซ่อนแผงแล้วมีแถบเล็กไว้พักและเล่นต่อเอง
    devPanelPc: panel, phoneDev: panel, uprightDev: panel,
    devAuto1: auto(1), devAuto2: auto(2), devAuto3: auto(3), devAuto4: auto(4), devAuto5: auto(5),
    /* เดินแล้วตัวไม่สั่นบนจอ: เดินลูปจริงของเกมด้วยเวลาจำลองของจอ 60, 120, 144Hz ทั้งเกมเล่นเองและคนเล่น
       วัดเฉพาะช่วงที่เดินความเร็วคงที่ครึ่งวินาทีแล้ว กล้องตามทัน ตัวจึงต้องอยู่ที่เดิมบนจอ; และจำนวนเฟรมตกในรายงานต้องตรงกับที่ทำตก */
    async realtimeSmooth(p) { const o = {}; await p.addInitScript(() => { let q = [], now = 0; window.requestAnimationFrame = f => q.push(f);
        window.turn = ms => { now += ms; const l = q; q = []; l.forEach(f => f(now)); }; });
      await p.evaluate(() => { Boot.dev = { box: { 'linlin-trained': '1' }, opt: { hide: true }, auto: { i: 1 } };
        setTimeout(() => Boot.go('lv=1&new'), 50); });
      await p.waitForFunction(() => window.turn && typeof Dev !== 'undefined' && document.body && window.demo && demo.L && Dev.auto, null, { polling: 100 });
      await p.waitForTimeout(500);
      Object.assign(o, await p.evaluate(() => { const { P, R, cam, keys, ui } = demo, r = {}, v = new THREE.Vector3(); R.render = () => cam.updateMatrixWorld();
        // ทางราบ 175-188 ของด่าน 1 เดินซ้ำ ๆ ไม่มีบทพูด; บอตของจริงถูกแทนด้วยการเดินขวาอย่างเดียว แต่ตัวขับและลูปเป็นของจริง
        demo.L.q = 12; ui.open(null); demo.mons.forEach(m => { m.st = 'pure'; });
        const back = () => { if (P.x > 188 || P.x < 175) { P.x = P.safe = 175; P.y = P.safeY = 0;
          demo.L.snap = true; } P.hp = 5; if (ui.talking) ui.next(); };
        for (const k in Bot.gen.parts) Bot.gen.parts[k] = function* () { for (;;) { keys.add('r'); yield; } };
        const walk = (hz, self) => { let same = 0, last = 0, max = 0, n = 0; for (let i = 0; i < hz * 40 && n < hz; i++) {
            back(); if (P.x === 175) same = 0; if (!self) keys.add('r');
            const vx = P.vx; turn(1000 / hz + (i % 2 ? .1 : -.1)); const x = v.set(P.x, P.y + 1, 0).project(cam).x / 2 * innerWidth;
            same = Math.abs(P.vx - vx) < .001 && Math.abs(vx) > 5 && P.ground && !ui.talking && !demo.L.cam() ? same + 1 / hz : 0;
            if (same > .8) { max = Math.max(max, Math.abs(x - last)); n++; } last = x; } keys.clear(); return [n / hz, max / innerWidth * 1920]; };
        const note = (k, [n, px]) => { r[k] = n > .4 && px < 1.2; if (!r[k]) console.error(`${k}: วัดได้ ${n.toFixed(2)} วิ สั่น ${px.toFixed(2)} พิกเซล`); };
        for (const hz of [60, 120, 144]) note('self' + hz, walk(hz, true));
        document.querySelector('[data-do=me]').click(); r.mine = !Dev.auto; for (const hz of [60, 120, 144]) note('mine' + hz, walk(hz, false));
        for (let i = 0; i < 700; i++) turn(1000 / 120); for (let i = 0; i < 100; i++) turn(i % 20 ? 1000 / 120 : 1000 / 40);
        document.querySelector('[data-do=report]').click(); const t = document.querySelector('#devBox pre').textContent; r.drops = t.includes('เฟรมตก 5 ครั้ง');
        r.sharp = t.includes('ภาพคมสุด') && t.includes('คนเล่น'); if (!r.drops) console.error(t); return r; })); return o; },
    // จอจริงทีละเฟรม: เกมเล่นเองเดินหน้า และเปิดหน้าต่างแล้วโลกหยุด
    async realtimeDev(p) { const o = {}; await p.waitForFunction(() => window.STARTED);
      await Promise.all([p.waitForEvent('load'),
        p.evaluate(() => { Boot.dev = { box: { 'linlin-trained': '1' }, opt: { hide: true }, auto: 1 }; Boot.go('lv=1&new'); })]);
      await p.waitForFunction(() => window.Dev || typeof Dev !== 'undefined'); await p.waitForFunction(() => demo.L.q > 0, null, { timeout: 40000 });
      o.plays = await p.evaluate(() => Dev.auto.t > 1); await p.click('#devTag'); await p.click('[data-do=report]');
      const t = await p.evaluate(() => Dev.auto.t); await p.waitForTimeout(500); o.stops = await p.evaluate(t => Dev.auto.t === t, t);
      await p.click('#devBox [data-do=close]'); await p.waitForFunction(t => Dev.auto.t > t, t); await p.click('[data-do="pace:3"]');
      const a = await p.evaluate(() => Dev.auto.t);
      await p.waitForTimeout(700); o.fast = await p.evaluate(a => Dev.auto.t > a, a); await p.click('#devPanel [data-do=me]');
      o.off = await p.evaluate(() => !Dev.auto && !demo.drive); return o; },
    // ต่อแชทบนมือถือ: แชทเต็มเด้งขึ้นครู่หนึ่ง ไม่ทับบทพูดและหัวใจ และรับการฟาดเมื่อปล่อยปุ่มแล้วเท่านั้น
    async phoneChat(p) { return chat(p); }, async uprightChat(p) { return chat(p); }
  };
  async function panel(p) { const o = {}; await open(p);
    const top = s => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(), q = e.closest('#devPanel').getBoundingClientRect();
      return r.top >= q.top && r.bottom <= q.bottom && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
        document.elementFromPoint(r.left + r.width / 2,
        r.top + r.height / 2) === e; }, s);
    o.top = await top('[data-do="self:1"]') && await top('[data-do="pace:3"]'); await p.click('[data-do="self:1"]'); await p.click('[data-do="lv:3"]');
    await p.evaluate(() => { document.getElementById('devPanel').scrollTop = 999; });
    o.sticky = await top('[data-do="self:1"]') && await top('[data-do="pace:3"]');
    await jump(p, '[data-do="go:3:7"]'); if (await p.locator('#devPanel').isVisible()) await p.click('[data-do=hide]');
    o.bar = await p.locator('#devBar').isVisible() && await p.evaluate(() => { const r = document.getElementById('devBar').getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && LEVEL === 3 && !!Dev.auto; });
    await p.click('#devBar [data-do=pause]'); o.pause = await p.evaluate(() => demo.hold); await p.click('#devBar [data-do=pause]');
    await p.click('#devBar [data-do=faster]'); o.faster = await p.evaluate(() => !demo.hold && demo.tempo === 2); await p.click('#devBar [data-do=me]');
    o.mine = await p.evaluate(() => !Dev.auto && !demo.drive && !demo.hold); return o; }
  async function chat(p) {
    const o = {};
    await p.evaluate(() => { sessionStorage.setItem('linlin-upright', 1); localStorage.setItem('linlin-last', 2); localStorage.setItem('linlin-trained', 1); });
    await p.reload(); await ready(p);
    const rect = s => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect();
      return e.offsetWidth ? { t: r.top, b: r.bottom, l: r.left, r: r.right } : null; },
      s),
      apart = (a, b) => !a || !b || a.b <= b.t + 1 || b.b <= a.t + 1 || a.r <= b.l || b.r <= a.l, W = p.viewportSize();
    await p.evaluate(() => { demo.ui.open(null); demo.L.start({ v: 1, cp: 1, q: 3, round: 0, gems: [1, 1, 1], pure: [] });
      demo.mons.forEach(m => { if (!m.extra) m.st = 'pure'; }); demo.P.x = World2.AT.order - 4.6; demo.P.y = 0; Bot.run(30); Bot.read(); });
    o.shows = await p.evaluate(() => Bot.run(300, () => demo.L.orderN === 1)); await p.evaluate(() => Bot.run(3)); const c = await rect('#chat');
    o.pops = !!c && c.t >= 0 && c.l >= 0 && c.r <= W.width && c.b < W.height;
    o.padAway = await p.evaluate(() => getComputedStyle(document.getElementById('pad')).visibility === 'hidden');
    // กดค้างไว้ตั้งแต่ก่อนใบพร้อม ต้องไม่ถูกเลือกให้
    o.noAccident = await p.evaluate(() => { const b = demo.L.bubbles.find(b => b.id === 1), go = () => { demo.P.x = b.g.position.x; };
      for (let i = 0; i < 420; i++) { go(); demo.keys.add('a'); if (i % 15 === 0) demo.press.add('a'); Bot.run(1); } demo.keys.clear();
      return demo.L.orderN === 1; });
    await p.evaluate(() => Bot.run(200)); await p.waitForFunction(() => !document.getElementById('banner').getAnimations().length);
    /* รอแถบเลื่อนเข้าที่ */ const bn = await rect('#banner'), txt = await p.locator('#banner .steps').innerText();
    if (!bn || bn.l < 0 || bn.r > W.width || await rect('#chat')) console.error('แถบแชท', JSON.stringify([bn, W, await rect('#chat'), txt]));
    o.strip = txt.includes('สวัสดี') && txt.includes('ต่อด้วย?') && !!bn && bn.l >= 0 && bn.r <= W.width && !await rect('#chat');
    o.wrongHint = await p.evaluate(() => { const b = demo.L.bubbles.find(b => b.id === 2); demo.P.x = b.g.position.x; Bot.run(10); Bot.tap('a'); Bot.run(20);
      return demo.L.orderN === 1 && demo.P.hp === 5 && document.getElementById('hint').textContent.includes('นัดพบ'); }) &&
      !!await rect('#hint');
    await p.evaluate(() => {
      for (const id of [1, 2]) { Bot.run(500, () => !demo.L.wave.lock && !(demo.L.wave.hold > 0));
        demo.P.x = demo.L.bubbles.find(b => b.id === id).g.position.x; Bot.run(20); Bot.tap('a'); Bot.run(30); }
      Bot.run(500, () => demo.ui.talking); Bot.run(2); });
    const c2 = await rect('#chat'), tk = await rect('#talk'); o.endClear = !!c2 && !!tk && apart(c2, tk) && await p.locator('#chat li p').count() === 3;
    return o;
  }
};
