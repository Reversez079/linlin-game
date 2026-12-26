// ทดสอบการเล่นอัตโนมัติ: npm install && npx playwright install chromium && npm test
// แต่ละชุดเปิดหน้าใหม่ของตัวเองและรันพร้อมกัน จึงไม่กระทบกัน
const { chromium, devices } = require('playwright'), path = require('path'), Content = require('../js/content.js');
const url = 'file://' + path.resolve(__dirname, '..', process.env.PAGE || 'index.html').replace(/\\/g, '/').replace(/^([A-Za-z]:)/, '/$1');
const load = (p, s) => p.evaluate(s => { demo.ui.open(null); demo.L.start({ v: 5, cp: 0, q: 0, round: 0, gems: [], stars: [], pure: [], ...s }); Bot.run(5); },
  s);
// หน้าจบด่านทั้ง 2 หน้าต้องพอดีจอ ไม่ต้องเลื่อน
const endTop = p => p.evaluate(() => { demo.ui.end({ medal: 'gold', isNew: true, stars: 30, starsAll: 52, saved: 9, savedAll: 9, first: 6, all: 6 });
  const e = document.getElementById('end'),
    fit = id => { const r = e.querySelector('.box').getBoundingClientRect(), b = document.getElementById(id).getBoundingClientRect();
      return e.scrollHeight <= e.clientHeight && r.top >= 0 && b.height > 0 && b.bottom <= innerHeight; },
    one = fit('endGo') && !document.getElementById('nextLv').offsetWidth;
  document.getElementById('endGo').click(); const two = fit('again'); if (!one || !two) console.error('หน้าจบด่านล้นจอ', innerWidth, innerHeight, one, two);
  return one && two; });
// รอให้แถบและกล่องที่กำลังเลื่อนเข้าที่ก่อนวัดตำแหน่ง
const settle = p => p.evaluate(() => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f))).then(() => Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations < 9).map(a => a.finished.catch(() => 0)))));
// ใบประกาศทั้ง 3 ใบอยู่ในจอ ไม่มีอะไรบัง และแถบโจทย์ไม่ทับหัวใจกับปุ่มหยุด
const cardsClear = async p => { await settle(p);
  return p.evaluate(() => {
    const hit = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
      ui = ['#banner', '#left', '#right', '#hint', '#boss',
        ...['l', 'r', 'd', 'a',
          'j'].map(k => `#pad [data-k=${k}]`)].map(s => document.querySelector(s)).filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()),
      bn = document.getElementById('banner').getBoundingClientRect();
  const cards = demo.L.bubbles.map(b => {
    const g = b.g.position,
      q = (x, y) => { const v = b.g.position.clone().set(g.x + x, y, g.z).project(demo.cam);
        return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
      [l, t] = q(-1.7, 4.35), [r, d] = q(1.7, 2.5);
    return { left: l, top: t, right: r, bottom: d }; });
  return cards.every(c => c.left >= 0 && c.right <= innerWidth && c.top >= 0 && !ui.some(u => hit(u, c))) && bn.width > 0 &&
    !['#hp', '#pauseBtn'].some(s => hit(bn, document.querySelector(s).getBoundingClientRect())); }); };
const suites = {
  // เล่นตั้งแต่ลานฝึกจนชนะบอสด้วยปุ่มจริง
  async fullRun(p) {
    await p.click('#new');
    return p.evaluate(() => { const o = {}, heard = {}, say = demo.ui.talk;
      demo.ui.talk = (l, t) => { const k = l[0][1]; heard[k] = (heard[k] || 0) + 1; return say(l, t); };
      for (const k of ['train', 'field', 'machine', 'village', 'toGate', 'gate', 'rest', 'boss']) { Bot.parts[k](); o[k] = true; }
      const s = demo.L, twice = Object.keys(heard).filter(k => heard[k] > 1); o.noRepeat = !twice.length;
      if (twice.length) console.error('พูดซ้ำ', twice.join()); console.log('หัวใจที่บอตเสีย', Bot.lost.hit); o.score = s.score.join() === '0,1,1,1,1,1';
      const g = JSON.parse(localStorage.getItem('linlin-progress'));
      o.doneSaved = g.passed.includes(1) && g.medal[1] === 'silver' && !localStorage.getItem('linlin-level1');
      o.cards = document.querySelectorAll('#cards article').length === 2; return o; });
  },
  async moves(p) {
    await load(p, { cp: 1, q: 8 }); return p.evaluate(() => {
      const { P, keys, press, mons, L, waves, ui } = demo, { run } = Bot, o = {},
        set = (x, y) => { P.x = x; P.y = y; P.vx = P.vy = 0; P.inv = 99; keys.clear(); run(5); },
        far = m => mons.forEach(q => { if (q !== m) q.x = q.home = q.lo = q.hi = 500; }), m = mons[4];
      far(m); [1, 3].forEach(i => demo.W.cps[i].used = demo.W.cps[i].on = true);
      // เห็ด: คลื่นเสียงเสียหัวใจ 1 ไม่โดนซ้ำ และกระโดดข้ามได้
      const face = d => { waves.length && run(100); set(m.x - d, 0); m.st = 'idle'; m.tm = 0; P.inv = 0; P.hp = 5; }; face(2.5); let warned = 0;
      run(300, () => { if (m.st === 'warn') warned++; return P.hp === 4; }); o.hitCosts1 = P.hp === 4; o.warnTime = warned > 36 && warned < 48;
      const i0 = P.inv; o.safe1_5s = i0 > 1.4 && i0 <= 1.5; run(80); o.noRepeat = P.hp === 4;
      face(2.5); let jumped = false;
      run(200, () => { const w = waves[0]; if (w && Math.abs(w.x - P.x) < 1.6 && P.ground) { jumped = true; press.add('j'); keys.add('j'); } });
      o.jumpWave = jumped && P.hp === 5; keys.clear();
      m.st = 'idle'; m.tm = 9; set(m.x - 3, 0); P.face = 1; keys.add('a'); run(85); keys.delete('a'); run(60); o.chargedShot = m.st === 'pure';
      // น้ำ: ลานฝึกไม่เสีย นอกลานฝึกเสีย 1 และกลับฝั่งเดิม
      set(9, 1.3); P.x = 11.5; P.y = 0; run(5); P.hp = 3; P.x = 15; P.y = -1; run(150, () => P.ground && P.y >= 0 && P.x < 14);
      o.trainingWaterFree = P.hp === 3; set(94, 0); P.x = 100; P.y = -1; P.inv = 0; run(150, () => P.ground && P.y >= 0);
      o.waterCosts1 = P.hp === 2 && Math.abs(P.x - 94) < .5; P.hp = 3; P.x = 100; P.y = -1; P.kn = 1.6; run(150, () => P.ground && P.y >= 0);
      o.knockedInFree = P.hp === 3; P.hp = 2;
      set(79.2, 0); run(5); o.heartHeals1 = P.hp === 3 && document.querySelectorAll('.fly').length === 1; set(World1.cps[2], 0); run(5);
      o.checkpointFull = P.hp === 5; P.hp = 2; run(30); o.checkpointOnce = P.hp === 2;
      // หมดหัวใจ 3 ครั้งที่ช่วงเดิม ได้หัวใจเกราะ และเกราะรับความเสียหายแทน
      const arms = [];
      for (let k = 0; k < 2; k++) { set(94, 0); P.hp = 1; P.x = 100; P.y = -1; run(150, () => L.down > 0); run(120); arms.push(P.arm);
        o['faint' + k] = P.hp === 5 && Math.abs(P.x - World1.cps[2]) < 1 && L.down <= 0; }
      o.armorAfter2 = arms.join() === '0,1'; set(94, 0); P.x = 100; P.y = -1; run(150, () => P.ground && P.y >= 0);
      o.armorTakesHit = P.arm === 0 && P.hp === 5; return o;
    });
  },
  // ผึ้ง เห็ดหัวหน้า และแท่นข้ามน้ำ
  async foes(p) {
    await load(p, { cp: 3, q: 10, gems: [1, 1, 1] }); return p.evaluate(() => {
      const { P, keys, press, mons, L, ui } = demo, { run } = Bot, o = {}; Bot.walk(106.5, { fight: false }); Bot.read();
      const only = m => mons.forEach(q => { q.x = q === m ? q.home : 500; if (q !== m) q.lo = q.hi = q.home = 500; }),
        set = x => { P.x = x; P.y = World1.topOf(x); P.vx = P.vy = 0; keys.clear(); }, bee = mons.find(m => m.id === 'bee' && m.home === 115.5),
        chief = mons.find(m => m.id === 'chief'), keep = mons.map(m => [m, m.x, m.home, m.lo, m.hi]);
      o.count = mons.filter(m => !m.extra).length === 9; only(bee); set(118); run(8); P.inv = 0; P.hp = 5; bee.tm = 0; run(400, () => P.hp === 4);
      o.beeHits = P.hp === 4; bee.st = 'idle'; bee.tm = 0; P.inv = 99; let dives = 0, was = '';
      run(500, () => { if (bee.st === 'attack' && was !== 'attack') dives++; was = bee.st; return bee.st === 'rest'; });
      o.beeTwoDivesThenRest = dives === 2 && bee.st === 'rest'; run(20); o.beeLow = bee.alt < .3;
      P.inv = 0; P.hp = 5; bee.st = 'idle'; bee.tm = 0; bee.hp = 3; bee.x = bee.home; set(118); run(8);
      run(400,
        () => { if (bee.st === 'attack' && P.dcd <= 0 && Math.abs(bee.x - P.x) < 2) { keys.add(bee.x > P.x ? 'r' : 'l'); press.add('d'); } else keys.clear();
          return bee.st === 'rest'; });
      o.beeDodge = P.hp === 5;
      keep.forEach(([m, x, h, l, r]) => { m.x = x; m.home = h; m.lo = l; m.hi = r; }); only(chief); keys.clear(); P.inv = 99; set(163.2); run(90);
      set(chief.x - 1.5); chief.dir = -1; chief.tm = 9; chief.st = 'idle'; const hp = chief.hp; run(3); press.add('a'); run(20);
      o.shieldBlocks = chief.hp === hp; set(chief.x + 1); chief.dir = -1; chief.turn = 0; run(2); press.add('a'); run(15); o.behindHurts = chief.hp < hp;
      set(164.4); chief.st = 'idle'; chief.tm = 9; chief.x = 168.4; chief.dir = -1; const h2 = chief.hp; P.face = 1; keys.add('a'); run(80); keys.clear();
      run(60); o.starThroughShield = chief.hp <= h2 - 3;
      return o;
    });
  },
  // ไม่แออัด: เดินตลอดด่านแล้วศัตรูที่ยังสู้ได้ในจอไม่เกิน 2 ตัว ทุกตัวได้ออกมา และเห็ดหัวหน้าอยู่ตัวเดียว
  async crowd(p) {
    await load(p, { cp: 1, q: 8 }); return p.evaluate(() => {
      const { P, mons, cam, W } = demo, { run } = Bot, o = {}, foes = mons.filter(m => !m.extra); let max = 0, solo = true; const seen = new Set();
      W.gates.forEach(g => g.open = true); P.hp = 5;
      const look = () => {
        const v = foes.filter(m => { if (m.st === 'pure' || !m.root.visible) return false; const q = m.root.position.clone().setY(1).project(cam);
          return Math.abs(q.x) < 1; });
        v.forEach(m => seen.add(m.id + m.home)); max = Math.max(max, v.length); if (v.some(m => m.id === 'chief') && v.length > 1) solo = false; };
      for (let x = 51; x < 173; x += .5) { if (World1.topOf(x) < -9) continue; P.inv = 99; P.x = x; P.y = World1.topOf(x); P.vx = P.vy = 0;
        run(6, () => { look(); }); if (demo.ui.talking) Bot.read(); const near = foes.filter(m => m.st !== 'pure' && m.up && m.hi < x - .5);
        near.forEach(m => m.st = 'pure'); }
      o.max2 = max <= 2 && max > 0; o.all = seen.size === 9; o.chiefAlone = solo; if (!o.all || !o.max2) console.error(max, [...seen].join());
      const z = foes.filter(m => m.st === 'pure'); run(60); o.friendsStepBack = z.slice(-1)[0].z < -1.3; return o;
    });
  },
  // จุดที่ต้องกระโดด พุ่ง และร่อน: ข้ามด้วยวิธีอื่นไม่ได้ และตัวช่วยทำงานเมื่อพลาด 3 ครั้ง
  async platform(p) {
    await load(p, { cp: 4, q: 10, gems: [1, 1, 1] }); return p.evaluate(() => {
      const { P, mons, keys, press, W, L } = demo, { run } = Bot, o = {}; mons.forEach(m => { if (!m.extra) m.st = 'pure'; });
      L.quests[L.q].done = () => false;
      const set = (x, y = World1.topOf(x)) => { keys.clear(); P.x = x; P.y = y; P.vx = P.vy = P.dodge = P.dcd = P.inv = P.hurt = 0; P.hp = 5; run(3);
        if (demo.ui.talking) Bot.read(); },
        b = W.beds[1], jump2 = (n, s) => run(n, i => { if (i === 0) { press.add('j'); keys.add('j'); } if (i === s) press.add('j'); });
      // พุ่งกลางอากาศ: ครั้งเดียวต่อการกระโดด ไม่ตกระหว่างพุ่ง และไม่ใช่ทางลัดขึ้นที่สูง
      set(178); press.add('j'); keys.add('j'); run(20); keys.clear(); const y0 = P.y, x0 = P.x; press.add('d'); run(20);
      o.dashLevel = Math.abs(P.y - y0) < .05 && P.x - x0 > 3.5; run(4); P.dcd = 0; o.stillAir = !P.ground; press.add('d'); run(2); o.dashOnce = P.dodge <= 0;
      run(60); press.add('d'); run(2); o.dashAgainOnGround = P.dodge > 0; run(60);
      set(130.4); keys.add('r'); let top = 0;
      for (const s of [0, 12, 24]) { set(129.9); W.winds[0].y1 = -9; keys.add('r'); press.add('j'); keys.add('j');
        run(120, i => { if (i === s) press.add('d'); if (i === 23) press.add('j'); top = Math.max(top, P.y); }); }
      o.wallNeedsWind = P.x < 134 && top < 3.9; W.winds[0].y1 = 6.6;
      // หนาม: เดินเข้าไปตอนยื่นโดน กลิ้งตอนยื่นโดน กลิ้งตอนหดผ่าน และกระโดดข้ามได้
      const at = c => { set(b.x - b.w - .7); run(300, () => Math.abs(b.c - c) < .02); P.hp = 5; P.face = 1; keys.add('r'); }; at(b.off + .1); run(50);
      o.walkHurts = P.hp === 4; at(b.off + .1); press.add('d'); run(40); o.rollIntoHurts = P.hp === 4; o.easeThorn = W.ease.thorn; W.ease.thorn = false;
      set(b.x - 4); at(.04); press.add('d'); run(22); o.dashPasses = P.hp === 5 && P.x > b.x + b.w; at(b.off - .1); P.x = b.x - b.w - 1.2; keys.add('r');
      jump2(70, 16); o.jumpOver = P.hp === 5 && P.x > b.x + b.w; keys.clear();
      // หุบเขา: ไม่ใช้ลมข้ามไม่ได้ แม้ร่อนและพุ่งรวมกัน
      let far = 0; const ws = W.winds.map(w => w.y1); W.winds.forEach(w => w.y1 = -9);
      for (const s of [30, 45, 80, 100]) { set(137.4); run(5); set(138.8); keys.add('r'); press.add('j'); keys.add('j');
        run(300,
          i => { if (i === 23) keys.delete('j'); if (i === 24) { press.add('j'); keys.add('j'); } if (i === s) press.add('d'); far = Math.max(far, P.x);
            return i > 20 && P.y < 0; });
        keys.clear(); run(90); }
      o.valleyNeedsWind = far < 158; W.winds.forEach((w, i) => w.y1 = ws[i]); o.easeWind = W.ease.wind; keys.clear();
      o.waterBack = Math.abs(P.x - 137.6) < 2.5; W.ease.wind = false; set(129.9); o.valley = Bot.valley();
      // ข้ามศัตรูมาแล้วเดินกลับไปถึงหมู่บ้านช่วงแรกได้ ไม่ติด
      set(163.8); for (let k = 0; k < 4 && P.on !== 7; k++) Bot.climb(7); Bot.run(5); press.add('j'); keys.add('j');
      run(170, i => { Bot.steer(160, .2); if (i === 21) keys.delete('j'); if (i === 22) { press.add('j'); keys.add('j'); } return i > 5 && P.ground; });
      keys.clear(); o.backUp = P.y === 4.2; Bot.walk(158.8, { tol: .15 }); const [, w1, w2] = W.winds; run(400, () => w2.x > w2.bx + .6); Bot.ride(w2, 8);
      run(300, () => { Bot.steer(w1.x, .2); return Math.abs(P.x - w1.x) < .5 && P.y > 7.8 || P.ground; });
      run(300, () => { Bot.steer(136.5, .2); return P.ground; }); keys.clear(); o.backValley = P.x < 144 && P.y >= 4.2;
      return o;
    });
  },
  // เกมที่บันทึกจากรุ่นก่อน (v1 ถึง v4) ต้องเล่นต่อได้ที่จุดเดิม
  async oldSave(p) {
    await p.evaluate(() => localStorage.setItem('linlin-level1',
      JSON.stringify({ v: 1, cp: 4, q: 10, round: 0, score: Array(6).fill(null), news: 0, gems: [1, 1, 1], stars: Array(54).fill(1), used: [0, 1, 0, 0, 0, 0],
        pure: Array(6).fill(1), done: false })));
    await p.reload(); await ready(p); await p.click('#cont');
    return p.evaluate(() => { const { L, P } = demo; Bot.run(5);
      const o = { quest: L.quests[L.q].id === 'gate', place: Math.abs(P.x - 177) < 1, stars: demo.W.stars.every(s => s.visible) };
      return o; }).then(async o => {
      await p.evaluate(() => localStorage.setItem('linlin-level1',
        JSON.stringify({ v: 2, cp: 7, q: 13, round: 1, score: Array(6).fill(1), news: 3, gems: [1, 1, 1], stars: Array(87).fill(1), used: [],
          pure: Array(13).fill(1), done: false })));
      await p.reload(); await ready(p); await p.click('#cont');
      return { ...o,
        ...await p.evaluate(() => { const { L, P } = demo; Bot.run(5);
          return { friends: demo.mons.filter(m => !m.extra).slice(4).every(m => m.st === 'pure'),
            v2to5: L.quests[L.q].id === 'boss' && Math.abs(P.x - 193.4) < 1 && L.boss.round === 1 }; }) }; });
  },
  // โทรศัพท์แนวนอน: ปุ่มบนจออยู่ในจอครบ ไม่ทับกัน ใช้ได้จริง และไม่มีอะไรบังใบประกาศ; กดคีย์บอร์ดแล้วปุ่มหาย
  async phone(p) {
    const o = {},
      box = () => p.evaluate(() => [...document.querySelectorAll('#pad button')].filter(b => getComputedStyle(b).visibility !== 'hidden' &&
        b.offsetWidth).map(b => {
        const r = b.getBoundingClientRect(); return { k: b.dataset.k, x: r.x + r.width / 2, y: r.y + r.height / 2, r: r.width / 2 }; }));
    o.titleClean = (await box()).length === 0; await load(p, { cp: 1, q: 8 });
    await p.evaluate(() => { demo.mons.forEach(m => { if (!m.extra) m.st = 'pure'; }); demo.P.x = 70; Bot.run(30); });
    const v = p.viewportSize(),
      fit = b => b.length === 5 && b.every(q => q.x - q.r >= 0 && q.y - q.r >= 0 && q.x + q.r <= v.width && q.y + q.r <= v.height) &&
        b.every((q, i) => b.every((w, j) => i <= j || Math.hypot(q.x - w.x, q.y - w.y) >= q.r + w.r));
    const bs = await box(); o.buttonsFit = fit(bs); const B = Object.fromEntries(bs.map(b => [b.k, b]));
    o.hint = (await p.locator('#hint').innerText()).includes('โดด') && !(await p.locator('#hint').innerText()).includes('Space');
    const c = await p.context().newCDPSession(p),
      touch = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([b, id, dx = 0]) => ({ x: b.x + dx, y: b.y, id })) });
    const x0 = await p.evaluate(() => demo.P.x); await touch('touchStart', [[B.r, 1]]); await p.evaluate(() => Bot.run(20));
    o.walkRight = await p.evaluate(x => demo.P.x > x + .8, x0); await touch('touchStart', [[B.r, 1], [B.j, 2]]); await p.evaluate(() => Bot.run(8));
    o.jumpWhileWalking = await p.evaluate(() => demo.P.y > .5 && demo.P.vx > 4);
    await touch('touchEnd', [[B.r, 1]]); await touch('touchMove', [[B.l, 1]]); await p.evaluate(() => Bot.run(60));
    o.slideToLeft = await p.evaluate(() => demo.P.vx < -4); await touch('touchEnd', []); await p.evaluate(() => Bot.run(40));
    o.releaseStops = await p.evaluate(() => demo.keys.size === 0 && Math.abs(demo.P.vx) < .1);
    for (const [k, f] of [['d', () => demo.P.dodge > 0], ['a', () => demo.P.atk > 0]]) { await touch('touchStart', [[B[k], 3]]);
      await p.evaluate(() => Bot.run(2)); o['tap_' + k] = await p.evaluate(f); await touch('touchEnd', []); await p.evaluate(() => Bot.run(60)); }
    // ปุ่มคุยขึ้นเมื่ออยู่ใกล้ชาวเห็ด แตะจอตรงไหนก็ไปต่อได้
    await p.evaluate(() => { demo.P.x = World1.npcX.elder; demo.W.gates.forEach(g => g.open = true); Bot.run(30); }); const e = (await box());
    o.talkButton = e.length === 6 && !!e.find(b => b.k === 'e'); await touch('touchStart', [[e.find(b => b.k === 'e'), 4]]); await touch('touchEnd', []);
    await p.evaluate(() => Bot.run(60)); o.talks = await p.evaluate(() => demo.ui.talking) && (await box()).length === 0;
    await touch('touchStart', [[{ x: v.width / 2, y: 90 }, 5]]); await touch('touchEnd', []); await p.evaluate(() => Bot.run(40));
    await touch('touchStart', [[{ x: v.width / 2, y: 90 }, 5]]); await touch('touchEnd', []); o.tapNext = await p.evaluate(() => !demo.ui.talking);
    // ใบประกาศไม่ถูกบัง ทั้งที่กระดานข่าวและตอนสู้บอส ทั้งจอปกติและจอเล็ก
    const clear = () => cardsClear(p);
    await load(p, { cp: 5, q: 11, gems: [1, 1, 1], pure: Array(9).fill(1) });
    await p.evaluate(() => { Bot.walk(181, { stop: () => demo.ui.talking }); Bot.read(); Bot.walk(185, { fight: false }); Bot.run(200); });
    o.newsClear = await clear(); await p.setViewportSize({ width: 667, height: 340 }); await p.evaluate(() => { demo.size(); Bot.run(120); });
    o.newsClearSmall = await clear(); o.fitSmall = fit((await box()).map(b => b)) || (await box()).every(q => q.x + q.r <= 667 && q.y + q.r <= 340);
    await p.setViewportSize(v);
    await p.evaluate(() => { demo.size(); Bot.parts.gate(); Bot.walk(205, { stop: () => demo.ui.talking }); Bot.read(); Bot.parts.dodge(); Bot.read();
      Bot.run(200); });
    o.bossClear = await clear();
    await p.setViewportSize({ width: 412, height: 800 }); o.turnPhone = await p.locator('#turn').isVisible() && await p.locator('#upBtn').isVisible();
    await p.setViewportSize(v); o.turnGone = await p.locator('#turn').isHidden(); o.endTop = await endTop(p); await p.evaluate(() => demo.ui.open(null));
    await p.keyboard.press('KeyD'); await p.evaluate(() => Bot.run(3));
    o.keyboardHides = (await box()).length === 0 && !await p.evaluate(() => document.body.classList.contains('touch')); return o;
  },
  // มุมเนินและหน้าผาทุกจุด: เดิน กระโดด ฟาด กลิ้ง และโดนตีใส่ จังหวะไหนก็ไม่ทะลุตกแมพ ไม่เสียหัวใจ และตัวไม่จมในเนิน
  async corners(p) {
    await load(p, { cp: 1, q: 8, pure: Array(9).fill(1) });
    return p.evaluate(() => { const { P, L, keys, press, W } = demo, o = {}, G = World1.grounds, edges = []; W.gates.forEach(g => g.open = true);
      W.curtains.forEach(c => c.visible = false); W.winds.forEach(w => w.y1 = -9); W.beds.forEach(b => { b.x = -99; });
      L.quests.forEach(q => { q.done = () => false; q.tick = null; });
      for (const [a, b, h] of G) for (const [c, d, l] of G) if (l < h) { if (c < a && Math.abs(d - a) < .1) edges.push([a, 1, l, h]);
        if (d > b && Math.abs(c - b) < .1) edges.push([b, -1, l, h]); if (c < a - 1 && d > b + 1) edges.push([a, 1, l, h], [b, -1, l, h]); }
      o.edges = edges.length === 6; let fell = 0, sunk = 0, n = 0, first = '', up = 0; World1.pads.forEach(q => { q[0] += 900; });
      const go = (e, x, y, vy, act, at) => { const [ex, f, lo, hi] = e; keys.clear(); press.clear();
        Object.assign(P,
          { x, y, vx: 0, vy, dodge: 0, dcd: 0, atk: 0, shoot: 0, hold: 0, charging: false, inv: 0, hurt: 0, kn: 0, ground: y === lo, jumps: y === lo ? 0 : 2,
            gt: 0, face: f, hp: 5, arm: 0, rl: false, coy: 0, buf: 0 });
        keys.add(f > 0 ? 'r' : 'l'); n++; let bad = false;
        Bot.run(75,
          i => { if (act === 'jumphit' && i === 1) { press.add('j'); keys.add('j'); }
            if (i === at) {
              if (act === 'hurt') { P.vx = f * 5; P.vy = 4; P.hurt = .35; } else { keys.delete('j');
                press.add(act === 'roll' ? 'd' : act === 'jump' ? 'j' : 'a'); } }
            if (World1.gaps.some(([a, b]) => P.x > a - .8 && P.x < b + .8)) return true; if (P.y < lo - .4) bad = true;
            if (G.some(g => P.x > g[0] + .1 && P.x < g[1] - .1 && P.y < g[2] - .4 && P.y > g[2] - 5)) sunk++; return bad; });
        keys.clear(); if (bad || P.hp < 5) { fell++; first = first || [ex, f, x, y, act, at].join(); } if (P.ground && P.y === hi) up++; };
      for (const e of edges) { const [ex, f, lo, hi] = e;
        for (const y of [.3, .6, .9, 1.1, 1.3,
          2]) for (const gap of [0, .15, .3,
            .5]) for (const act of ['walk', 'a', 'roll', 'jump', 'hurt']) go(e, ex - f * gap, hi - 1.3 + y, -1, act, act === 'walk' ? -1 : 5);
        for (let at = 2; at < 30; at += 2) for (const d of [.9, 1.4]) go(e, ex - f * d, lo, 0, 'jumphit', at); }
      o.noFall = fell === 0; o.notSunk = sunk === 0; o.climbs = up > 20; if (fell || sunk) console.error(fell, sunk, n, first); return o; });
  },
  // ลานฝึกกลิ้ง: กลิ้งจากจุดไหนหน้าม่านก็ผ่านม่านและไม่ตกน้ำ ทั้งแตะปุ่มเดียวและกดเดินค้าง
  async rollLesson(p) {
    return p.evaluate(() => { const o = {}, { P, L, keys, press, W, ui } = demo; ui.open(null);
      L.start({ v: 5, cp: 0, q: 5, round: 0, gems: [], stars: [], pure: [] }); W.gates.forEach(g => g.open = true); let wet = 0, pass = 0, n = 0;
      const run = (x, held, face = 1) => { keys.clear(); Object.assign(P, { x, y: 0, vx: 0, vy: 0, dodge: 0, dcd: 0, face, inv: 0 }); Bot.run(10);
        if (held) keys.add(face > 0 ? 'r' : 'l'); press.add('d'); let low = 0; Bot.run(120, () => { low = Math.min(low, P.y); }); keys.clear();
        return low < -.2; };
      for (const x of [28.6, 29.4, 30,
        30.4]) for (const held of [0, 1]) { L.q = 5; W.curtains[0].visible = true; n++; if (run(x, held)) wet++; if (P.x > 32) pass++; }
      o.staysDry = wet === 0; o.passes = pass === n; o.edgeDry = [34, 35.5, 37].every(x => !run(x, 1)) && !run(44.5, 1, -1);
      run(29, 0); const x0 = P.x; o.stopsFast = x0 < 34.2; keys.clear(); P.x = 37; Bot.run(5); keys.add('r'); press.add('j'); keys.add('j'); Bot.run(20);
      press.add('d'); Bot.run(60); o.stillCrosses = P.x > 43; return o; });
  },
  // โทรศัพท์แนวตั้ง: แนะนำแนวนอนก่อน เลือกเล่นต่อได้ ปุ่มไม่ทับภาพ อ่านใบประกาศได้ และหมุนกลางเกมได้
  async upright(p) {
    const o = {}; o.advice = await p.locator('#turn').isVisible(); await p.tap('#upBtn');
    o.go = await p.locator('#turn').isHidden() && await p.locator('#title').isVisible(); await p.reload(); await ready(p);
    o.notAgain = await p.locator('#turn').isHidden();
    const rects = () => p.evaluate(() => {
      const g = s => { const e = document.querySelector(s), r = e.getBoundingClientRect();
        return e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' ? { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width } : null; };
      return { stage: g('#stage'), vw: innerWidth, vh: innerHeight, pad: ['l', 'r', 'd', 'a', 'j'].map(k => g(`#pad [data-k=${k}]`)), hint: g('#hint'),
        pick: g('#pick'), banner: g('#banner'), hp: g('#hp'), right: g('#right'), boss: g('#boss'), goal: g('#goal'), talk: g('#talk') }; }),
      hit = (a, b) => a && b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t, inside = (a, R) => !a || a.l >= 0 && a.r <= R.vw && a.t >= 0 && a.b <= R.vh;
    const good = R => R.pad.every(b => b && inside(b, R) && b.t >= R.stage.b) &&
      R.pad.every((a, i) => R.pad.every((b, j) => i <= j || Math.hypot((a.l + a.r - b.l - b.r) / 2, (a.t + a.b - b.t - b.b) / 2) >= (a.w + b.w) / 2 - 1)) &&
      [R.hint, R.pick, R.banner, R.hp, R.right, R.boss, R.goal].every(e => inside(e, R)) &&
      !hit(R.hp, R.right) &&
      !hit(R.banner, R.hp) &&
      !hit(R.banner, R.right) &&
      !hit(R.boss, R.goal);
    const cards = () => p.evaluate(() => {
      const b = document.getElementById('stage').getBoundingClientRect(), bn = document.getElementById('banner').getBoundingClientRect().bottom,
        pk = document.getElementById('pick'), top = pk.offsetWidth ? pk.getBoundingClientRect().top : b.bottom;
      return demo.L.bubbles.every(q => [[-1.7, 4.35], [1.7, 1.6]].every(([dx, y]) => { const v = q.g.position.clone(); v.x += dx; v.y = y;
        v.project(demo.cam); const X = (v.x + 1) / 2 * b.width, Y = (1 - v.y) / 2 * b.height; return X >= 0 && X <= b.width && Y > bn && Y < top; })); });
    for (const [n, size] of [['', null], ['Small', { width: 360, height: 600 }], ['Tiny', { width: 320, height: 520 }]]) {
      if (size) await p.setViewportSize(size); await load(p, { cp: 1, q: 8 }); await p.evaluate(() => { demo.size(); demo.P.x = 70; Bot.run(60); });
      await p.waitForTimeout(400); o['play' + n] = good(await rects());
      await load(p, { cp: 5, q: 11, gems: [1, 1, 1], pure: Array(9).fill(1) });
      await p.evaluate(() => { demo.L.quests[11].done = () => false; Bot.walk(181, { stop: () => demo.ui.talking }); Bot.run(5); });
      if (!n) { const R = await rects(); o.talkInPanel = !!R.talk && inside(R.talk, R) && R.talk.t > R.stage.b - 30; }
      await p.evaluate(() => { Bot.read(); Bot.walk(demo.L.bubbles[0].g.position.x, { fight: false }); Bot.run(200); }); await settle(p);
      const R = await rects(); o['news' + n] = good(R) && !!R.pick && !!R.banner && await cards();
      await p.evaluate(() => { demo.L.quests[11].done = () => false; }); await p.reload(); await ready(p);
    }
    await p.setViewportSize({ width: 412, height: 839 }); await load(p, { cp: 6, q: 12, round: 2, gems: [1, 1, 1], pure: Array(9).fill(1) });
    await p.evaluate(() => { demo.size(); Bot.walk(205); Bot.run(200); }); await p.waitForTimeout(300); const F = await rects();
    o.bossBar = good(F) && !!F.boss;
    o.bossSeen = await p.evaluate(() => { const v = demo.L.boss.m.root.position.clone().project(demo.cam), h = demo.P;
      return Math.abs(v.x) < .95 && Math.abs(v.clone().set(h.x, 0, 0).project(demo.cam).x) < .95; });
    await p.evaluate(() => { Bot.parts.dodge(); Bot.read(); Bot.walk(demo.L.bubbles[1].g.position.x, { fight: false }); Bot.run(200); }); await settle(p);
    o.bossCards = good(await rects()) && await cards();
    const at = await p.evaluate(() => [demo.P.x, demo.L.boss.round, demo.cam.fov]); await p.setViewportSize({ width: 360, height: 600 });
    o.endTop = await endTop(p); await p.evaluate(() => demo.ui.open(null)); await p.setViewportSize({ width: 412, height: 839 });
    await p.setViewportSize({ width: 839, height: 412 }); await p.waitForTimeout(300);
    const now = await p.evaluate(() => [demo.P.x, demo.L.boss.round, demo.cam.fov, demo.cam.aspect]);
    o.rotate = at[0] === now[0] && at[1] === now[1] && at[2] === 40 && now[2] === 30 && now[3] > 2; return o;
  },
  // คอมที่ใช้เมาส์และคีย์บอร์ดต้องไม่เห็นปุ่มแบบโทรศัพท์ และคำใบ้เป็นปุ่มคีย์บอร์ด
  async desktop(p) {
    await load(p, { cp: 1, q: 8 }); await p.evaluate(() => { demo.P.x = 70; Bot.run(30); }); const h = await p.locator('#hint').innerText();
    return { noPad: await p.locator('#pad').isHidden(),
      noFull: await p.evaluate(() => { demo.ui.open('settings');
        const r = !document.querySelector('.fs').offsetWidth && document.getElementById('sfxV').offsetWidth > 0; demo.ui.open(null); return r; }),
      dots: await p.locator('#zones li').count() === 6 && (await p.locator('#zonebar').innerText()).trim() === 'ทุ่งผลึก',
      keys: h.includes('Space') && !h.includes('โดด '), zonebar: await p.locator('#zonebar').isVisible(), noTurn: await p.locator('#turn').isHidden(),
      noPick: await p.locator('#pick').isHidden() };
  },
  // หลายขนาดจอ: คอมจอเล็ก คอมทั่วไป จอใหญ่ iPad แนวนอนและแนวตั้ง และกระดานสัมผัส อ่านใบประกาศได้ครบทั้งกระดานข่าวและบอส
  async screens(p) {
    const o = {};
    for (const [n, width, height, touch] of [['small', 1024, 600], ['laptop', 1366, 640], ['big', 2560, 1200], ['ipad', 1180, 682, 1],
      ['ipadPro', 1366, 900, 1], ['ipadTall', 820, 1040, 1], ['ipadMini', 744, 990, 1], ['board', 1920, 950, 1]]) {
      await p.setViewportSize({ width, height });
      await p.evaluate(t => { document.body.classList.add('upok'); demo.view.pad = t ? 'on' : 'auto';
        document.querySelector(`[data-set=pad][data-v=${t ? 'on' : 'auto'}]`).onclick(); },
        touch);
      await load(p, { cp: 5, q: 11, gems: [1, 1, 1], pure: Array(9).fill(1) });
      await p.evaluate(() => { demo.size(); demo.L.quests[11].done = () => false; demo.P.x = 185; Bot.run(150); if (demo.ui.talking) Bot.read(); Bot.run(30);
        if (demo.ui.talking) Bot.read(); Bot.run(200); });
      o[n] = await cardsClear(p) &&
        await p.evaluate(t => document.body.classList.contains('touch') === !!t &&
          [...document.querySelectorAll('#left,#right,#hint,#banner,#pad button')].filter(e => e.offsetWidth).every(e => {
            const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }),
          touch);
      // บอสรอบ 2: แถบบอสไม่ทับเป้าหมายตอนหลบ และไม่ทับโจทย์กับใบประกาศตอนเลือก
      const apart = () => p.evaluate(() => {
        const b = ['#boss', '#banner', '#left', '#right'].map(s => document.querySelector(s)).filter(e => e.offsetWidth).map(e => e.getBoundingClientRect());
        return b.every((a, i) => b.every((c, j) => i === j || a.right <= c.left || c.right <= a.left || a.bottom <= c.top || c.bottom <= a.top)); });
      await load(p, { cp: 6, q: 12, round: 1, gems: [1, 1, 1], pure: Array(9).fill(1) }); await p.evaluate(() => { Bot.walk(205); Bot.run(30); });
      await settle(p); const dodge = await apart(); await p.evaluate(() => { Bot.parts.dodge(); Bot.read(); Bot.run(60); });
      o[n + 'Boss'] = dodge && await cardsClear(p) && await apart();
      if (n === 'big') o.bigText = await p.evaluate(() => document.getElementById('hint').getBoundingClientRect().height > 55);
      if (touch) o[n + 'Pad'] = await p.evaluate(() => document.querySelector('#pad [data-k=j]').offsetWidth >= Math.min(innerWidth, innerHeight) * .16);
      await p.reload(); await ready(p);
    } return o;
  },
  // iPad: ถ่างสองนิ้วหรือแตะรัวตรงไหนก็ไม่ซูม และถ้าซูมมาแล้วมีทางแก้
  async noZoom(p) {
    const o = {}, c = await p.context().newCDPSession(p), scale = () => p.evaluate(() => visualViewport.scale),
      tch = (type, pts) => c.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, id) => ({ x: q[0], y: q[1], id })) }),
      at = s => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s);
    const pinch = async (a, b) => { await tch('touchStart', [a, b]);
      for (let i = 1; i < 16; i++) await tch('touchMove', [[a[0] - i * 8, a[1]], [b[0] + i * 8, b[1]]]); await tch('touchEnd', []); await p.waitForTimeout(60);
      return await scale() === 1; },
      twice = async a => { for (let i = 0; i < 4; i++) { await tch('touchStart', [a]); await tch('touchEnd', []); } await p.waitForTimeout(350);
        return await scale() === 1; };
    for (const [n, width, height] of [['wide', 1180, 682], ['tall', 820, 1040]]) { await p.setViewportSize({ width, height });
      await p.evaluate(() => { document.body.classList.add('upok'); demo.size(); }); await load(p, { cp: 1, q: 8 });
      await p.evaluate(() => { demo.P.x = 70; Bot.run(30); }); o[n] = true;
      for (const [a, b] of [['#goal', '#pauseBtn'], ['#hp', '#stars'], ['#pad [data-k=r]', '#pad [data-k=j]'], ['#hint', '#pad [data-k=a]'],
        ['#goal', '#hint']]) { const ok = await pinch(await at(a), await at(b));
        if (!ok) { o[n] = false; console.error(n, a, b); await c.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 }); } }
      for (const a of ['#goal', '#hp', '#hint', '#pad [data-k=j]', '#view']) o[n] = await twice(await at(a)) && o[n]; }
    await p.evaluate(() => demo.ui.open('book')); o.book = await pinch([300, 400], [500, 400]);
    o.scrolls = await p.evaluate(() => getComputedStyle(document.getElementById('page')).touchAction === 'pan-x pan-y'); return o;
  },
  // เบราว์เซอร์ที่ไม่ฟังคำสั่งห้ามซูม (เช่น Brave บางเครื่อง): นิ้วต้องซูมไม่ได้ และถ้าถูกซูมอยู่ดี เกมต้องกลับมาพอดีจอเองทุกโหมด
  async zoomStuck(p) {
    const o = {};
    await p.addInitScript(() => new MutationObserver((l, m) => { const v = document.querySelector('meta[name=viewport]');
      if (v) { m.disconnect(); const s = 'width=device-width,initial-scale=1,viewport-fit=cover'; v.content = s;
        Object.defineProperty(v, 'content', { get: () => s, set() { } }); } }).observe(document,
      { childList: true, subtree: true }));
    const c = await p.context().newCDPSession(p), force = s => c.send('Emulation.setPageScaleFactor', { pageScaleFactor: s }),
      scale = () => p.evaluate(() => visualViewport.scale),
      tch = (type, q) => c.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x, y, id })) });
    const fits = () => p.evaluate(() => { const v = visualViewport, r = document.body.getBoundingClientRect(), ok = (a, b) => Math.abs(a - b) < 3;
      return v.scale > 1.5 && ok(r.left, v.offsetLeft) && ok(r.top, v.offsetTop) && ok(r.width, v.width) && ok(r.height, v.height) &&
        document.getElementById('zoomed').hidden; });
    const modes = { auto: () => { }, padOff: () => document.querySelector('[data-set=pad][data-v=off]').click(),
      keyboard: () => dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' })) };
    for (const [n, f] of Object.entries(modes)) {
      await p.evaluate(() => localStorage.clear()); await p.reload(); await ready(p); await load(p, { cp: 1, q: 8 }); await p.evaluate(f);
      const [W, H] = await p.evaluate(() => [innerWidth, innerHeight]),
        before = await p.evaluate(() => [demo.R.domElement.width, demo.R.domElement.height, document.documentElement.style.getPropertyValue('--k')].join());
      o[n] = true;
      const must = (k, v) => { if (!v) { o[n] = false; console.error(n, k); } };
      for (const y of [30, H * .4, H - 30]) { await tch('touchStart', [[W * .4, y], [W * .6, y]]);
        for (let i = 1; i < 14; i++) await tch('touchMove', [[W * .4 - i * 12, y], [W * .6 + i * 12, y]]); await tch('touchEnd', []);
        await p.waitForTimeout(60); must('pinch' + y, await scale() === 1); await force(1); }
      await tch('touchStart', [[W * .5, H * .4]]); await tch('touchEnd', []); await force(2.2); await p.waitForTimeout(1100); must('fits', await fits());
      must('size', before.split(',')[2] === await p.evaluate(() => document.documentElement.style.getPropertyValue('--k')));
      if (n === 'auto') { await p.evaluate(() => demo.P.y = 0);
        const at = await p.evaluate(() => { const r = document.querySelector('#pad [data-k=j]').getBoundingClientRect();
          return [r.x + r.width / 2, r.y + r.height / 2]; });
        await tch('touchStart', [at]); must('button', await p.evaluate(() => document.querySelector('#pad [data-k=j]').classList.contains('on')));
        await tch('touchEnd', []); }
      if (n === 'padOff') { await p.addStyleTag({ content: 'body{transform:none!important}' }); await force(1); await p.waitForTimeout(100); await force(2.2);
        await p.waitForTimeout(1100); must('fallback', await p.locator('#zoomed').isVisible()); }
      await force(1); await p.waitForTimeout(1200);
      must('back',
        await p.evaluate(b => !document.body.style.transform && document.getElementById('zoomed').hidden &&
          [demo.R.domElement.width, demo.R.domElement.height, document.documentElement.style.getPropertyValue('--k')].join() === b,
          before));
    } return o;
  },
  // เบราว์เซอร์รุ่นเก่าที่ไม่มี roundRect ต้องเปิดได้ เครื่องที่ไม่มี 3 มิติต้องขึ้นข้อความแทนจอว่าง
  async oldBrowser(p) {
    const o = {};
    await p.addInitScript(() => { if (location.hash === '#old') delete CanvasRenderingContext2D.prototype.roundRect;
      if (location.hash === '#nogl') { const g = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; } });
    await p.goto(url + '#old'); await p.reload(); await ready(p);
    o.filled = await p.evaluate(() => /arcTo/.test(CanvasRenderingContext2D.prototype.roundRect.toString()));
    o.opens = await p.locator('#title').isVisible() && await p.locator('#fail').isHidden();
    await p.goto(url + '#nogl'); await p.reload(); await p.waitForSelector('#fail:not([hidden])');
    o.explains = (await p.locator('#fail').innerText()).includes('3 มิติ'); p.expected = /WebGL/;
    // หน้าพรีวิวที่ไม่รันโค้ด (แอปแชท ตัวดูไฟล์): ต้องบอกวิธีเปิด ไม่ใช่จอว่าง และเกมปกติต้องไม่ค้างหน้านี้
    await p.goto(url); await p.reload(); await ready(p); o.bootGone = await p.locator('#boot').isHidden();
    const c = await p.context().browser().newContext({ javaScriptEnabled: false }), q = await c.newPage(); await q.goto(url); await q.waitForTimeout(3300);
    await q.screenshot({ path: process.env.BOOT || undefined });
    o.noScript = await q.locator('#boot').isVisible() && (await q.locator('#boot').innerText()).includes('Chrome'); await c.close(); return o;
  },
  // ภาพปก: จอนอน/จอตั้งใช้คนละภาพ เต็มจอหรือเติมขอบ ชื่อเกมและลิ่นลิ่นไม่หลุดจอ; กดปุ่มหรือแตะแล้วหาย และสลับด่านไม่ต้องกดซ้ำ
  async cover(p) {
    const o = {}, up = () => p.waitForFunction("window.READY && document.getElementById('boot').className === 'go'"), boot = p.locator('#boot');
    await p.addInitScript(() => window.COVER = 1); await p.reload(); await up();
    for (const [w, h] of [[1920, 1080], [1366, 640], [1280, 1024], [1024, 768], [844, 390], [844, 330], [768, 1024], [390, 844], [375, 560]]) {
      await p.setViewportSize({ width: w, height: h });
      o[w + 'x' + h] = await p.evaluate(() => { const a = document.querySelector('#boot .art'), r = a.getBoundingClientRect(), tall = innerHeight > innerWidth,
        [l, t, x, y] = tall ? [205, 28, 1050, 1275] : [215, 80, 1510, 820], [W, H] = tall ? [1254, 1416] : [1672, 941], q = r.width / W,
        b = document.querySelector('#boot b').getBoundingClientRect(), ok = r.left + l * q >= 0 && r.left + x * q <= innerWidth && r.top + t * q >= 0 &&
          r.top + y * q <= innerHeight && Math.abs(r.height - H * q) < 1 && getComputedStyle(a).backgroundImage.includes(tall ? 'tall' : 'wide') !==
          getComputedStyle(a).backgroundImage.startsWith('url("data') && b.bottom <= innerHeight && b.width > 60;
        if (!ok) console.error(innerWidth, innerHeight, JSON.stringify(r)); return ok; }); }
    await p.setViewportSize({ width: 960, height: 540 }); await p.keyboard.press('Control'); o.stays = await boot.evaluate(e => e.className === 'go');
    await p.keyboard.press('Space'); await p.waitForTimeout(500); o.key = await boot.isHidden() && await p.locator('#title').isVisible();
    await p.reload(); await up(); await boot.click(); await p.waitForTimeout(500); o.click = await boot.isHidden() && await p.locator('#title').isVisible();
    await Promise.all([p.waitForEvent('load'), p.evaluate(() => Boot.go('lv=2'))]); await p.waitForFunction('window.READY'); await p.waitForTimeout(500);
    o.hop = await boot.isHidden() && await p.evaluate(() => LEVEL === 2); return o;
  },
  // ตั้งค่าในหน้าหยุดพัก: ปุ่มบนจอและภาพ จำไว้หลังโหลดใหม่ และค่าเริ่มต้นบนคอมไม่มีปุ่ม
  async settings(p) {
    const o = {}, pad = () => p.evaluate(() => document.body.classList.contains('touch')); await load(p, { cp: 1, q: 8 }); o.autoOff = !await pad();
    await p.click('#pauseBtn'); await p.click('#pause [data-open=settings]');
    o.shown = await p.locator('#opts').isVisible() && await p.locator('[data-set=pad][data-v=auto]').getAttribute('aria-pressed') === 'true';
    await p.click('[data-set=pad][data-v=on]'); o.on = await pad(); await p.click('[data-set=gfx][data-v=low]');
    o.low = await p.evaluate(() => demo.low === 2 && !demo.R.shadowMap.enabled); await p.click('#settings .backBtn'); await p.click('#resume');
    await p.keyboard.press('KeyD'); o.stays = await pad() && await p.locator('#pad [data-k=j]').isVisible(); await p.evaluate(() => Bot.run(5));
    await p.locator('#pad [data-k=j]').dispatchEvent('pointerdown', { pointerId: 1 }); await p.evaluate(() => Bot.run(4));
    o.mouseWorks = await p.evaluate(() => demo.P.y > .1);
    await p.reload(); await ready(p); o.kept = await pad() && await p.evaluate(() => demo.low === 2); await load(p, { cp: 1, q: 8 });
    await p.click('#pauseBtn'); await p.click('#pause [data-open=settings]'); await p.click('[data-set=gfx][data-v=high]');
    o.high = await p.evaluate(() => demo.low === 0 && demo.R.shadowMap.enabled); await p.click('[data-set=pad][data-v=off]'); o.off = !await pad();
    await p.click('[data-set=pad][data-v=auto]'); o.autoAgain = !await pad(); return o;
  },
  // แท่นทุกอันเดินลอดได้หรือเป็นของตัน ไม่มีอันที่ตัวทะลุ ดอกเด้งเหยียบแล้วเด้งถึงแท่นแตงโม และเสาป้ายปักบนพื้นจริง
  async solid(p) {
    await load(p, { cp: 1, q: 8, gems: [0, 1, 1], pure: Array(9).fill(1) }); return p.evaluate(() => {
      const o = {}, { P, W, L, keys, press } = demo,
        set = (x, y = World1.topOf(x)) => { keys.clear(); press.clear(); Object.assign(P, { x, y, vx: 0, vy: 0, dodge: 0, dcd: 0, hurt: 0, inv: 9, face: 1 });
          Bot.run(6); };
      W.gates.forEach(g => g.open = true);
      o.clear = World1.pads.every(q => q[4] ? q[1] < .4 : Math.min(q[1], q.ly ? q.ly[0] - q.ly[1] : 99) - World1.topOf(q[0]) >= 2.6);
      set(52); keys.add('r'); Bot.run(90); o.stumpBlocks = P.x < 53.7 && P.y === 0; press.add('j'); keys.add('j'); Bot.run(60, i => P.ground && i > 5);
      o.oneJump = P.y === 1.2 && P.x > 53.6; Bot.run(20); o.orange = L.gems[0].got; set(58); keys.add('l'); Bot.run(90);
      o.blocksBack = P.x > 56.3 && P.y === 0;
      set(61.6); keys.add('r'); let top = 0; Bot.run(120, () => { top = Math.max(top, P.y); }); o.bounces = top > 4.4; set(61.8); press.add('d'); top = 0;
      Bot.run(16, () => { top = Math.max(top, P.y); }); o.rollPasses = top < .5; keys.clear();
      o.posts = World1.posts.every(([x, d, y]) => [-d, d].every(k => World1.grounds.some(g => g[2] === y && x + k > g[0] + .3 && x + k < g[1] - .3)));
      return o; });
  },
  // ใบโหวต: บอกว่าต้องเก็บ 3 ใบ ไปหาลุงก่อนครบได้คำตอบว่าขาดใบไหน และสรุปผลครั้งเดียว
  async votes(p) {
    const o = {}; await load(p, { cp: 1, q: 7, gems: [0, 0, 0] });
    Object.assign(o,
      await p.evaluate(() => { const o = {}, $ = i => document.getElementById(i), txt = Content.say.elderA.map(q => q[1]).join();
        o.saysThree = /ครบ 3 ใบ/.test(txt) && Content.votes.every(v => txt.includes(v.name)); demo.ui.talk(Content.say.elderA); Bot.run(30); demo.ui.next();
        o.picture = !$('info').hidden && $('info').querySelectorAll('svg').length === 3; Bot.read(); o.closed = $('info').hidden; return o; }));
    await load(p, { cp: 2, q: 8, gems: [1, 0, 1], pure: [1, 1, 1, 1, 0, 0, 0, 0, 0] });
    Object.assign(o,
      await p.evaluate(() => { const o = {}, $ = i => document.getElementById(i), { P, L, ui } = demo; P.x = 82; Bot.run(5);
        o.slots = $('goal').querySelectorAll('.fr').length === 3 && $('goal').querySelectorAll('.fr.no').length === 1; Bot.walk(90, { stop: () => ui.talking });
        o.missing = ui.talking && /ยังขาดใบแตงโมนะ ถ้าข้อมูลไม่ครบ/.test($('line').textContent); Bot.read(); Bot.run(30); o.once = !ui.talking;
        o.back = !!$('goal').querySelector('i.back'); P.x = 67; P.y = 5; Bot.run(3); return o; }));
    await load(p, { cp: 2, q: 9, gems: [1, 1, 1], pure: [1, 1, 1, 1, 0, 0, 0, 0, 0] });
    Object.assign(o,
      await p.evaluate(() => { const o = {}, { P, L, W, ui } = demo; let n = 0; const next = ui.next; Bot.walk(90.3, { stop: () => ui.talking });
        const press = () => { while (ui.talking) { Bot.run(90); if (document.getElementById('talk').hidden) break; n++; ui.next(); } }; press(); Bot.walk(93.2);
        Bot.run(5); Bot.tap('a'); Bot.run(200, () => ui.talking); press(); Bot.run(90); o.threePresses = n === 3;
        o.steps = ['ข้อมูล', 'ประมวลผล', 'สารสนเทศ'].every((w, i) => document.querySelectorAll('#info small')[i].textContent === w) &&
          !!document.querySelector('#info .use');
        o.bridge = L.q === 10 && !ui.talking; o.feast = demo.scene.getObjectByName('feast').visible; return o; }));
    // ภาพประกอบอยู่ในจอและไม่ทับบทพูดทุกขนาดจอ
    o.fits = true;
    for (const [width, height, touch] of [[1024, 600], [1366, 640], [2560, 1200], [1180, 682, 1], [820, 1040, 1], [740, 360, 1], [390, 760, 1], [360, 740, 1],
      [360, 640, 1]]) { await p.setViewportSize({ width, height });
      const ok = await p.evaluate(t => { document.body.classList.add('upok'); demo.view.pad = t ? 'on' : 'auto';
        document.querySelector(`[data-set=pad][data-v=${t ? 'on' : 'auto'}]`).onclick(); demo.size();
        return ['info', 'need'].every(k => { Bot.read(); demo.ui.talk([Content.say.voteB[0].slice(0, 2).concat(k)]);
          const a = document.getElementById('info').getBoundingClientRect(), b = document.getElementById('talk').getBoundingClientRect();
          return a.width > 0 && a.left >= 0 && a.right <= innerWidth && a.top >= 0 && a.bottom <= b.top + 2; }); },
        touch);
      if (!ok) { o.fits = false; console.error('ภาพประกอบล้น', width, height); } }
    return o;
  },
  async lesson(p) {
    await load(p, { cp: 2, q: 9, gems: [1, 1, 0] }); return p.evaluate(() => {
      const { L, P, ui } = demo, B = Bot, o = {}, over = []; // ทุกข้อความต้องไม่เกิน 2 บรรทัด
      const line = document.getElementById('line'),
        chk = s => { ui.talk([['ภูตแสง', s]]); if (line.offsetHeight > parseFloat(getComputedStyle(line).lineHeight) * 2 + 2) over.push(s); B.read(); },
        S = Content.say;
      for (const v of Object.values(S)) if (Array.isArray(v)) v.forEach(q => chk(q[1])); chk(S.needMore.replace('{ผลไม้}', 'ส้มและแตงโมและมะม่วง'));
      o.asks = Content.types.every((t, i) => { ui.ask({ n: `โจทย์ข้อ ${i + 1} จาก 3`, text: t.ask });
        const q = document.querySelector('#exBox .q'), a = q.getBoundingClientRect(), b = document.getElementById('exBox').getBoundingClientRect(),
          one = q.offsetHeight < 75 && Math.abs((a.left + a.right) / 2 - innerWidth / 2) < 3 && Math.abs((b.top + b.bottom) / 2 - innerHeight / 2) < 3;
        B.read(); return one; });
      const bn = document.getElementById('banner');
      o.banner = Content.types.every((t, i) => { ui.banner({ n: `ข้อ ${i + 1}/3`, text: t.ask });
        const r = bn.getBoundingClientRect(), h = document.getElementById('hp').getBoundingClientRect();
        return r.left > 0 && r.right < innerWidth && (r.left > h.right || r.top > h.bottom); });
      ui.banner(null); o.maxTwoLines = !over.length; if (over.length) console.error(over.join('\n'));
      o.bubbleLines = [...Content.bad.flat(), ...Content.ok.map(q => q[0])].every(s => s.split('|').length <= 3);
      o.keywords = [...Content.bad.flat(), ...Content.ok.map(q => q[0])].every(s => s.split('*').length === 3);
      o.bubbleCount = Content.bad.every(b => b.length === 4) && Content.ok.length === 12; return o;
    });
  },
  async bossRetry(p) {
    await load(p, { cp: 6, q: 12, round: 1, gems: [1, 1, 1], pure: Array(9).fill(1) }); return p.evaluate(() => {
      const { L, P } = demo, B = Bot, o = {}; B.walk(205); B.parts.dodge(); o.asked = !!document.querySelector('.ask #exBox .q'); B.read(); B.run(5);
      o.banner = !document.getElementById('banner').hidden && document.getElementById('goal').hidden; P.hp = 5;
      const first = L.bubbles.map(b => b.text).join(); B.bubble(false); B.read(); o.wrong1 = P.hp === 5 && L.boss.phase === 'dodge' && !L.wave;
      B.parts.dodge(); o.newCards = L.bubbles.map(b => b.text).join() !== first; P.hp = 5; B.bubble(false); B.read();
      o.wrong2Heart = P.hp === 4 && L.boss.phase === 'dodge'; B.parts.dodge(); B.bubble(true); B.read(); o.stun5s = Math.abs(L.boss.stun - 5) < .5;
      B.run(400, () => L.boss.phase === 'dodge'); o.sameRound = L.boss.round === 1; P.hp = 1; P.inv = 0; B.parts.real = 1; B.run(1200, () => L.down > 0);
      B.run(120); o.faint = P.hp === 5 && Math.abs(P.x - 193.4) < 1 && L.boss.phase === 'wait' && L.boss.round === 1; return o;
    });
  },
  // บทลงโทษที่กระดานข่าว: หนักขึ้นทีละขั้น แต่ไม่ทำให้หัวใจดวงสุดท้ายหาย
  async penalty(p) {
    await load(p, { cp: 5, q: 11, gems: [1, 1, 1], pure: Array(9).fill(1) }); return p.evaluate(() => {
      const { L, P } = demo, B = Bot, o = {},
        cursed = () => { let n = 0; B.run(200, () => (n = Math.max(n, L.crowd.filter(m => m.st !== 'pure').length), !1)); return n; };
      B.parts.toGate(); B.walk(185, { fight: false }); B.run(60); const lum = L.bubbles.map(b => b.m.material.color.r);
      o.cardsReadable = lum[1] > .95 && lum.every(v => v > .5); P.hp = 5; P.inv = 0;
      const wrong = () => { B.bubble(false); B.read(); const hp = P.hp; P.inv = 99; const n = cursed(); B.rescue(); return [hp, n]; }; let r = wrong();
      o.first = r[0] === 5 && r[1] === 1; P.hp = 5; r = wrong(); o.second = r[0] === 4 && r[1] === 2; P.x = 185; P.hp = 1; r = wrong();
      o.lastHeartSafe = r[0] === 1 && r[1] === 2; o.hint = L.bubbles.every(b => b.hint); B.bubble(true); B.read();
      o.next = L.wrongN === 0 && L.score[0] === 0; return o;
    });
  },
  // สมุดความรู้ล็อกจนกว่าจะผ่านด่าน และยังเปิดได้หลังเริ่มเล่นใหม่
  async book(p) {
    const o = {}, off = () => p.locator('#tabs .off').count(); await p.click('#title [data-open=book]');
    o.lockedAtStart = await off() === Content.book.length && !(await p.locator('#page').innerText()).includes('ประมวลผล'); await p.click('#book .backBtn');
    o.back = await p.locator('#title').isVisible();
    await p.evaluate(() => localStorage.setItem('linlin-progress', JSON.stringify({ v: 1, passed: [1], medal: { 1: 'gold' } }))); await p.reload();
    await ready(p); await p.click('#new'); await p.reload(); await ready(p); await p.click('#title [data-open=book]');
    o.level1Open = await off() === 4 && (await p.locator('#page').innerText()).includes('ประมวลผล');
    o.tries = await p.locator('.try').count() === 2 && await p.locator('.try .res').first().isHidden(); await p.locator('[data-try]').first().click();
    o.tryShows = await p.locator('.try .res').first().isVisible() && (await p.locator('.try .res').first().innerText()).includes('วันพุธร้อนที่สุด') &&
      await p.locator('.try .res').nth(1).isHidden();
    o.triesTrue = await p.evaluate(() => Content.tries.every(t => t.result.includes([...t.data].sort((a, b) => b[1] - a[1])[0][0])));
    await p.locator('#tabs button').nth(4).click(); o.level4Locked = (await p.locator('#page').innerText()).includes('ผ่านด่าน 4');
    await p.click('#book .backBtn'); await p.click('#title [data-open=levels]');
    o.replay = (await p.locator('#lvs [data-new="1"]').innerText()) === 'เล่นอีกครั้ง';
    /* ผ่านด่าน 1 แล้วหน้าแรกเป็นด่าน 2 จึงโหลดหน้าใหม่เพื่อกลับไปด่าน 1 */ await Promise.all([p.waitForEvent('load'), p.click('#lvs [data-new="1"]')]);
    await ready(p); o.starts = await p.evaluate(() => demo.ui.screen === null && demo.ui.talking);
    o.noVfxButton = await p.locator('[data-m=vfx]').count() === 0; return o;
  },
  // เมนู: เล่นได้ทุกด่านตั้งแต่แรก ชวนฝึกปุ่มก่อน ลิงก์ตรงเข้าด่าน กลับหน้าแรกแล้วเกมไม่หาย และถามก่อนเริ่มใหม่
  async menus(p) {
    const o = {}, load1 = f => Promise.all([p.waitForEvent('load'), f()]).then(() => ready(p)), vis = s => p.locator(s).isVisible(),
      shut = () => p.evaluate(() => localStorage.clear());
    o.first = await vis('#new') && !await vis('#cont') && (await p.locator('#new').innerText()).startsWith('เริ่มเล่น');
    await p.click('#title [data-open=levels]');
    o.allOpen = await p.locator('#lvs [data-new]').count() === 5 && await p.locator("#lvs li").count() === 5 &&
      (await p.locator('#lvs li').first().innerText()).includes('เริ่มที่นี่');
    // เริ่มที่ด่าน 2 ครั้งแรก > ฝึกที่ลานฝึก > ไปด่าน 2 เอง โดยไม่ทิ้งเกมค้างไว้ที่ด่าน 1
    await p.click('#lvs [data-new="2"]'); o.asksTrain = await vis('#train'); await p.click('#trYes');
    o.training = await p.evaluate(() => LEVEL === 1 && demo.L.train === 2 && demo.ui.talking);
    await load1(() => p.evaluate(() => { Bot.read(); try { Bot.parts.train(); } catch (e) { } if (demo.ui.talking) Bot.read(); }));
    o.goes2 = await p.evaluate(() => LEVEL === 2 && demo.ui.talking && !demo.ui.screen && Save.trained() && !localStorage.getItem('linlin-level1'));
    // ลิงก์ของครู: เปิดด่าน 2 เลย และข้ามการฝึกได้
    await shut(); await p.goto('about:blank'); await p.goto(url + '#lv=2'); await ready(p);
    o.link = await p.evaluate(() => LEVEL === 2 && !location.hash) && await vis('#title') && (await p.locator('#new').innerText()).includes('ด่าน 2');
    await p.click('#new'); o.linkAsks = await vis('#train'); await p.click('#trNo');
    o.skips = await p.evaluate(() => LEVEL === 2 && demo.ui.talking && !demo.L.train); await p.reload(); await ready(p); await p.click('#new');
    o.asksOnce = await p.evaluate(() => demo.ui.talking);
    // หยุด > กลับหน้าแรก > เล่นต่อที่เดิม; ตั้งค่าและวิธีกดปุ่มกลับมาหน้าเดิมทีละชั้น
    await shut(); await p.goto('about:blank'); await p.goto(url); await ready(p); await p.click('#new');
    await p.evaluate(() => { Bot.read(); Bot.parts.train(); }); const q = await p.evaluate(() => demo.L.q); await p.click('#pauseBtn');
    await p.click('#pause [data-open=settings]'); await p.click('#settings [data-open=how]'); o.how = await vis('#keys'); await p.keyboard.press('Escape');
    o.toSettings = await vis('#opts'); await p.keyboard.press('Escape'); o.toPause = await vis('#pause') && await p.evaluate(() => demo.ui.paused);
    await load1(() => p.click('#toHome')); o.home = await vis('#cont') && !await vis('#new'); await p.click('#cont');
    o.kept = await p.evaluate(q => demo.L.q === q && q > 6, q);
    await p.click('#pauseBtn'); await p.click('#restart'); o.confirms = await vis('#confirm'); await p.click('#confirm .big');
    o.cancels = await vis('#pause') && await p.evaluate(() => Save.busy(1)); await p.click('#restart'); await load1(() => p.click('#cfYes'));
    o.restarts = await p.evaluate(() => demo.L.q === 0 && demo.ui.talking && !demo.ui.screen && !Save.busy(1)); return o;
  },
  // เบราว์เซอร์ที่ห้ามเก็บข้อมูล: ยังเลือกด่าน 2 ได้ ไม่ถามเรื่องฝึกปุ่มวนซ้ำ
  async noStorage(p) {
    const o = {}; await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('ห้าม', 'SecurityError'); } }));
    await p.reload(); await ready(p); await p.click('#title [data-open=levels]'); await p.click('#lvs [data-new="2"]');
    o.asks = await p.locator('#train').isVisible(); await Promise.all([p.waitForEvent('load'), p.click('#trNo')]); await ready(p);
    o.plays2 = await p.evaluate(() => LEVEL === 2 && demo.ui.talking && !demo.ui.screen); return o;
  },
  // คำใบ้วิธีสู้: ขึ้นกับ 2 ตัวแรกของแต่ละชนิด ตัวต่อไปไม่ขึ้น และกลับมาเมื่อโดนตี
  async tips(p) {
    await load(p, { cp: 1, q: 8 });
    return p.evaluate(() => { const o = {}, { ui, P } = demo; ui.hp(5, 0); o.two = ui.tip('bee', 1) && ui.tip('bee', 2) && ui.tip('bee', 1);
      o.third = !ui.tip('bee', 3); o.other = ui.tip('mushroom', 3); ui.tip('bee', 3); ui.hp(4, 0); o.back = ui.tip('bee', 3) && !ui.tip('bee', 4); return o; });
  },
  // ทุกเพลงและทุกเสียงต้องดังจริงและไม่แตก และเสียงที่เกมเรียกต้องมีอยู่
  async sound(p) {
    return p.evaluate(async () => { const o = {}, bad = [];
      for (const n of Object.keys(Sound.FX)) { const r = await Sound.render('fx', n); if (!(r.peak > .02 && r.peak < .95)) bad.push(n + ' ' + r.peak); }
      for (const n of Object.keys(Sound.TUNES)) { const r = await Sound.render('music', n);
        if (!(r.peak > .1 && r.peak < 1 && r.rms > .02 && r.sec > 29 && r.seam > .95)) bad.push(n + JSON.stringify(r)); }
      o.levels = !bad.length; if (bad.length) console.error(bad.join()); demo.ui.open(null); demo.L.start(null);
      for (const k of ['train', 'field', 'machine', 'village', 'toGate', 'gate', 'rest', 'boss']) Bot.parts[k]();
      const miss = Object.keys(Sound.log).filter(n => !Sound.FX[n]); o.allExist = !miss.length; o.used = Object.keys(Sound.log).length > 35;
      if (miss.length) console.error(miss.join()); return o; });
  },
  // เสียงบน iPhone/iPad (จำลองกติกาของ iOS): ปลุกได้เฉพาะตอนยกนิ้ว ถูกขัดจังหวะแล้วกลับมา ค้างแล้วสร้างใหม่ โหมดเงียบ และปุ่มทดสอบเสียง
  async soundTouch(p) {
    const o = {}, tap = async () => { await p.touchscreen.tap(30, 30); await p.waitForTimeout(600); }, st = () => p.evaluate(() => Sound.state);
    await p.addInitScript(() => {
      window.made = []; const R = window.AudioContext, now = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'currentTime').get;
      window.AudioContext = class extends R { constructor() { super(); this.st = 'suspended'; this.ice = null; made.push(this); } get state() {
        return this.st; } get currentTime() { return this.ice === null || this.ice === undefined ? now.call(this) : this.ice; } resume() {
        if (window.never || !window.event ||
          !['touchend', 'click', 'pointerup', 'keydown'].includes(window.event.type)) return Promise.reject(new DOMException('ยังไม่ให้สิทธิ์',
            'NotAllowedError'));
        return super.resume().then(() => new Promise(f => setTimeout(f, 250))).then(() => { this.st = 'running'; }); } };
      Object.defineProperty(navigator, 'audioSession', { value: location.hash === '#old' ? undefined : { type: 'auto' }, configurable: true });
      Object.defineProperty(navigator, 'platform', { value: 'MacIntel' }); Object.defineProperty(navigator, 'maxTouchPoints', { value: 5 });
      window.played = 0;
      HTMLMediaElement.prototype.play = function () { played++; Object.defineProperty(this, 'paused', { value: false, configurable: true });
        return Promise.resolve(); };
      HTMLMediaElement.prototype.pause = function () { Object.defineProperty(this, 'paused', { value: true, configurable: true }); };
    }); await p.reload(); await ready(p); o.silentFirst = await st() === 'none'; await tap(); o.firstTap = await st() === 'running'; await tap(); await tap();
      o.oneSystem = await p.evaluate(() => made.length === 1); o.playback = await p.evaluate(() => navigator.audioSession.type === 'playback' && !played);
    await p.evaluate(() => { made[0].st = 'interrupted'; }); await tap(); o.afterCall = await st() === 'running' && await p.evaluate(() => made.length === 1);
    await p.evaluate(() => { made[0].ice = made[0].currentTime; }); await p.waitForTimeout(1300); await tap();
    o.rebuilt = await p.evaluate(() => made.length === 2) && await st() === 'running';
    await p.evaluate(() => { demo.ui.open('settings'); }); await p.tap('#sndTest'); await p.waitForTimeout(900);
    o.testOk = (await p.locator('#sndMsg').innerText()).includes('กำลังส่งเสียง'); await p.tap('#mute');
    o.muteFrees = await p.evaluate(() => navigator.audioSession.type === 'ambient'); await p.tap('#sndTest');
    o.testUnmutes = await p.evaluate(() => !Sound.set.mute && navigator.audioSession.type === 'playback');
    await p.waitForTimeout(700); await p.evaluate(() => { window.never = 1; made[1].st = 'suspended'; }); await p.tap('#sndTest');
    await p.waitForTimeout(1700); o.testFails = (await p.locator('#sndMsg').innerText()).includes('ยังไม่ติด'); await p.evaluate(() => { window.never = 0; });
    await p.waitForTimeout(900); await tap(); o.recovers = await st() === 'running' && await p.evaluate(() => made.length === 3);
    await p.goto(url + '#old'); await p.reload(); await ready(p); await tap(); o.oldIos = await st() === 'running' && await p.evaluate(() => played > 0);
    return o;
  },
  async saveLoad(p) {
    await p.click('#new'); await p.evaluate(() => { Bot.parts.train(); Bot.parts.field(); });
    const a = await p.evaluate(() => localStorage.getItem('linlin-level1')); await p.reload(); await ready(p); await p.click('#cont');
    const o = await p.evaluate(a => { const s = JSON.parse(a), { L, P } = demo;
      return { quest: L.q === s.q && L.q === 9, place: Math.abs(P.x - World1.cps[s.cp]) < 1, gems: L.gems.every(g => g.got) }; },
      a);
    await p.evaluate(() => localStorage.setItem('linlin-level1', '{เสีย')); await p.reload(); await ready(p);
    o.brokenSaveOk = await p.locator('#cont').isHidden(); return o;
  },
  // โหมดเวลาจริง: กดปุ่มผ่านคีย์บอร์ด หยุดเกม และหน้าดูตัวละคร
  // ตัวที่บินได้ทุกตัวต้องไม่ซ้อนกับแท่นหรือเนิน ทุกเฟรม ทุกท่า แม้ผู้เล่นยืนล่ออยู่บนหรือใต้แท่น
  async flyers(p) {
    await load(p, { cp: 1, q: 8 }); return p.evaluate(() => {
      const { P, mons } = demo, { run } = Bot, o = {}, bees = mons.filter(m => m.fly && !m.extra), seen = {}, bad = [];
      const clash = m => { const gy = World1.topOf(m.x), a = m.x - .85, b = m.x + .85, lo = gy + m.alt + .72, hi = lo + 1.45;
        return World1.pads.some(q => a < q[0] + q[2] * 1.1 && b > q[0] - q[2] * 1.1 && lo < q[1] && hi > q[1] - .8) ||
          World1.grounds.some(g => a < g[1] && b > g[0] && lo < g[2]); };
      demo.W.gates.forEach(g => g.open = true);
      for (const m of bees) { mons.forEach(q => { if (q !== m) { q.x = q.home = q.lo = q.hi = 500; } }); m.keep = [m.home, m.lo, m.hi];
        for (const dx of [-4.5, -2.5, -1, 1, 2.5, 4.5]) { m.st = 'idle'; m.up = false; const gy = World1.topOf(m.home), x = m.home + dx;
          if (World1.topOf(x) !== gy) continue;
          run(330, () => { P.x = x; P.y = gy; P.vy = 0; P.inv = 9; P.hp = 5; seen[m.st] = 1; if (m.up && clash(m)) bad.push(m.st + m.x.toFixed(1)); }); }
        m.x = m.home; m.st = 'idle'; m.up = true; demo.L.onPure(); m.st = 'pure'; run(60, () => { if (clash(m)) bad.push('pure' + m.x.toFixed(1)); });
        m.home = m.x = m.lo = m.hi = 500; }
      o.clear = !bad.length; if (bad.length) console.error([...new Set(bad)].slice(0, 9).join(' '));
      o.allPoses = ['idle', 'warn', 'attack', 'rest'].every(k => seen[k]); o.four = bees.length === 4;
      // กติกากลาง: ตัวบินชนิดใหม่ที่ถูกสั่งให้พุ่งเข้าแท่น หยุดที่ขอบ และหลบเมื่อแท่นเลื่อนมาทับ
      const w = { pads: [[10, 2.8, 1]], grounds: [[0, 30, 0], [25, 30, 5]] };
      o.stops = Fly.move(w, 0, 5, 15) < 8 && Fly.move(w, 0, 15, 5) > 12 && Fly.move(w, 0, 20, 29) < 24.2; const out = Fly.move(w, 0, 10.4, 10.4);
      o.yields = out > 12; o.highIsFree = Fly.move({ pads: [[10, 6.6, 1]], grounds: [] }, 0, 5, 15) === 15;
      return o;
    });
  },
  // ดาวทุกดวงของทุกด่านต้องไม่จมหรือซ้อนกับแท่นและเนิน (ผู้ใช้เคยเจอดาวแอบที่ปลายขั้นบันได)
  async starsClear(p) {
    return p.evaluate(() => { const o = {};
      for (const [lv, w] of Object.entries(Save.worlds)) {
        const bad = w.stars.filter(([x, y]) => w.pads.some(q => {
          const m = q.mv ? q.mv[1] : 0, r = q[2] * (q[5] === 'step' ? 1.34 : 1.12) + .25, up = q.ly ? q.ly[1] : 0;
          return Math.abs(x - q[0]) < r + m && y > q[1] - up - .95 && y < q[1] + up + .3; }) ||
          w.grounds.some(([a, b, h, low = -99]) => x > a - .4 && x < b + .4 && y < h + .4 && y > low - .3));
        o['lv' + lv] = !bad.length; if (bad.length) console.error('ดาวซ้อนแท่น ด่าน', lv, JSON.stringify(bad)); }
      return o; });
  },
  // ดาว: จำข้ามรอบ บอกเปอร์เซ็นต์ และกลับมาเก็บเฉพาะช่วงที่ขาดได้จนครบ 100%
  async stars(p) {
    const o = {},
      seed = (n, medal = 'silver') => p.evaluate(([n, medal]) => localStorage.setItem('linlin-progress',
        JSON.stringify({ v: 1, passed: [1], medal: { 1: medal },
          ...(n === null ? {} : { stars: { 1: World1.stars.map((s, i) => n.includes(i) ? 0 : 1).join('') } }) })),
        [n, medal]);
    await load(p, { cp: 1, q: 8 }); await p.evaluate(() => { demo.P.x = World1.stars[13][0]; demo.P.y = World1.stars[13][1] - .8; Bot.run(3); });
    o.savedAtOnce = await p.evaluate(() => Save.total(1).have === 1); await p.reload(); await ready(p); await p.click('#new');
    o.kept = await p.evaluate(() => Save.total(1).have === 1 && demo.W.stars[13].own && demo.W.stars[13].visible &&
      document.getElementById('stars').textContent === '★ 1');
    await seed(null); await p.reload(); await ready(p); await p.click('#title [data-open=levels]');
    o.oldPlayer = (await p.locator('#lvs li').first().innerText()).includes('0/52') && await p.locator('#lvs .medal').count() === 1;
    await seed([20, 45]);
    await p.evaluate(() => localStorage.setItem('linlin-level1', JSON.stringify({ v: 5, cp: 2, q: 9, score: [], gems: [1, 1, 1], pure: [] })));
    await p.reload(); await ready(p); await p.click('#title [data-open=levels]');
    o.percent = (await p.locator('#lvs li').first().innerText()).includes('50/52'); await p.click('#lvs [data-hunt]');
    o.twoZones = await p.locator('#huntZ button').count() === 2; await p.click('#huntZ button >> nth=1');
    Object.assign(o,
      await p.evaluate(() => {
        const { P, L, mons } = demo, { run } = Bot, r = {}, get = i => { P.x = World1.stars[i][0]; P.y = World1.stars[i][1] - .8; P.vx = P.vy = 0; run(3); };
        run(20); r.hunting = L.hunt === true && !demo.ui.talking; r.startsNear = World1.cps[L.cp] === 136;
        r.noFoes = mons.every(m => m.st === 'pure') && L.boss.phase === 'done'; r.goal = document.getElementById('goal').textContent.includes('หมู่บ้านเห็ด');
        get(45); r.oneLeft = Save.total(1).pct === 98 && !L.over; run(60); r.next = document.getElementById('goal').textContent.includes('ทุ่งผลึก');
        r.saveSafe = JSON.parse(localStorage.getItem('linlin-level1')).q === 9; get(20); run(200);
        r.full = Save.total(1).pct === 100 && demo.ui.screen === 'end' && document.getElementById('endH').textContent.includes('100%'); return r; }));
    o.noMoreHunt = await p.locator('#endHunt').isHidden(); await seed([3]); await p.reload(); await ready(p); await p.evaluate(() => demo.ui.open(null));
    await p.evaluate(() => { demo.ui.end({ medal: 'gold', isNew: true, saved: 9, savedAll: 9, first: 6, all: 6 }); }); await p.click('#endGo');
    await p.click('#endHunt'); o.endZones = await p.locator('#huntZ li').count() === 4 && await p.locator('#huntZ .ok').count() === 3;
    await Promise.all([p.waitForEvent('load'), p.click('#huntZ button')]); await ready(p);
    o.travels = await p.evaluate(() => demo.L.hunt === true && !location.hash); return o;
  },
  async realtime(p) {
    const o = {}; await p.click('#new'); await p.waitForFunction(() => demo.ui.talking);
    for (let i = 0; i < 40 && await p.evaluate(() => demo.ui.talking); i++) { await p.keyboard.press('KeyE'); await p.waitForTimeout(250); }
    o.talkEnds = !await p.evaluate(() => demo.ui.talking);
    await p.keyboard.down('KeyD'); o.walks = await p.waitForFunction(() => demo.P.x > 1, null, { timeout: 60000 }).then(() => true);
    await p.keyboard.up('KeyD'); await p.keyboard.press('Escape'); o.pauses = await p.locator('#pause').isVisible();
    const x = await p.evaluate(() => demo.P.x); await p.waitForTimeout(500); o.frozen = x === await p.evaluate(() => demo.P.x); await p.click('#resume');
    o.resumes = await p.locator('#pause').isHidden();
    await p.keyboard.press('KeyM'); o.mutes = await p.evaluate(() => Sound.set.mute && Sound.state !== 'none'); await p.reload();
    await p.click('[data-m=show]'); o.gallery = await p.locator('#who').isVisible(); await p.click('#home'); o.home = await p.locator('#title').isVisible();
    return o;
  }
};
const ready = p => p.waitForFunction('window.READY');
Object.assign(suites, require('./level2.js')({ ready, settle, endTop }), require('./level3.js')({ ready, settle, endTop }),
  require('./level4.js')({ ready, settle, endTop }),
  require('./level5.js')({ ready, settle, endTop }),
  require('./dev.js')({ ready }), require('./aid.js')({ ready, url }), require('./epic.js')({ ready, url }), require('./storm.js')({ ready, url }));
(async () => {
  const opt = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] };
  if (process.env.CHROME) opt.executablePath = process.env.CHROME;
  const b = await chromium.launch(opt), only = process.argv.slice(2); let bad = 0;
  // ทยอยรันพร้อมกันไม่เกินจำนวนคอร์+1 หน้า (เปิดพร้อมกันทั้งหมดแล้วเครื่องโหลดไม่ทัน)
  const queue = Object.entries(suites).filter(([k]) => !only.length || only.includes(k)), one = async ([name, fn]) => {
    const c = await b.newContext(/^phone/.test(name) ? devices['Pixel 7 landscape'] :
      /^upright/.test(name) ? devices['Pixel 7'] :
        ['noZoom', 'zoomStuck', 'soundTouch'].includes(name) ? { viewport: { width: 1180, height: 682 }, hasTouch: true, isMobile: true } :
          { viewport: name === 'lesson' ? { width: 1024, height: 768 } : { width: 960, height: 540 } }),
      p = await c.newPage(), errs = [];
    p.setDefaultTimeout(15000); p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => m.type() === 'error' ? errs.push(m.text()) : process.env.LOG && !/three|GL Driver/.test(m.text()) && console.log(name, m.text()));
    let r = {};
    try { if (!/^realtime/.test(name)) await p.addInitScript(() => window.SHOT = 1); else await p.addInitScript(() => window.COVER = 0); await p.goto(url);
      if (!/^realtime/.test(name)) await ready(p);
      r = await fn(p); } catch (e) { errs.push(e.message.split('\n').slice(0, 9).join(' ')); }
    if (p.expected) for (let i = errs.length; i--;) if (p.expected.test(errs[i])) errs.splice(i, 1);
    const ok = !errs.length && Object.values(r).every(Boolean); if (!ok) bad++; // ชุดที่ผ่านพิมพ์แค่ชื่อ ชุดที่ไม่ผ่านพิมพ์เฉพาะข้อที่ผิด; FULL=1 พิมพ์ทั้งหมด
    const bad1 = Object.fromEntries(Object.entries(r).filter(([, v]) => !v));
    console.log(ok ? 'ผ่าน  ' : 'ไม่ผ่าน', name, ...(process.env.FULL ? [r, errs] : ok ? [] : [bad1, errs])); await c.close();
  };
  await Promise.all(Array.from({ length: require('os').cpus().length + 1 }, async () => { while (queue.length) await one(queue.shift()); })); await b.close();
  console.log(bad ? `ไม่ผ่าน ${bad} ชุด` : 'ผ่านทุกชุด'); process.exit(bad ? 1 : 0);
})();
