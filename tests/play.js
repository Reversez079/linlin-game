// ทดสอบการเล่นอัตโนมัติ: npm install && npx playwright install chromium && npm test
// แต่ละชุดเปิดหน้าใหม่ของตัวเองและรันพร้อมกัน จึงไม่กระทบกัน
const { chromium } = require('playwright'), path = require('path'), Content = require('../js/content.js');
const url = 'file://' + path.resolve(__dirname, '..', process.env.PAGE || 'index.html').replace(/\\/g, '/').replace(/^([A-Za-z]:)/, '/$1');
const load = (p, s) => p.evaluate(s => { demo.ui.open(null); demo.L.start({ v: 1, cp: 0, q: 0, round: 0, gems: [], stars: [], pure: [], ...s }); Bot.run(5); }, s);
const suites = {
  // เล่นตั้งแต่ลานฝึกจนชนะบอสด้วยปุ่มจริง
  async fullRun(p) {
    await p.click('#new'); return p.evaluate(() => { const o = {}; for (const k of ['train', 'field', 'machine', 'village', 'toGate', 'gate', 'rest', 'boss']) { Bot.parts[k](); o[k] = true; } const s = demo.L; o.score = s.score.join() === '0,1,1,1,1,1'; const g = JSON.parse(localStorage.getItem('linlin-progress')); o.doneSaved = g.passed.includes(1) && g.medal[1] === 'silver' && !localStorage.getItem('linlin-level1'); o.cards = document.querySelectorAll('#cards article').length === 2; return o; });
  },
  async moves(p) {
    await load(p, { cp: 1, q: 7 }); return p.evaluate(() => {
      const { P, keys, press, mons, L } = demo, { run } = Bot, o = {}, set = (x, y) => { P.x = x; P.y = y; P.vx = P.vy = 0; P.inv = 99; keys.clear(); run(5); }, m = mons[0], far = () => mons.forEach((q, i) => { if (i) q.x = q.home = 500; }); far();
      set(m.x - 4, 1.3); P.inv = 0; P.hp = 5; m.home = m.x; run(600, () => { P.x = m.x - 1.4; return P.hp === 4; }); o.hitCosts1 = P.hp === 4; const i0 = P.inv; o.safe1_5s = i0 > 1.4 && i0 <= 1.5; run(80); o.noRepeat = P.hp === 4;
      set(m.x - 1.5, 1.3); P.inv = 0; P.hurt = 0; m.st = 'warn'; m.tm = .3; const hp = P.hp; let dd = false; run(40, () => { if (m.st === 'attack' && !dd) { dd = true; press.add('d'); } }); o.dodge = dd && P.hp === hp;
      run(40); m.st = 'idle'; m.tm = 9; set(m.x - 4, 1.3); P.face = 1; keys.add('a'); run(85); keys.delete('a'); run(60); o.chargedShot = m.st === 'pure';
      P.hp = 3; set(61.7, 0); run(150, () => P.ground && P.y >= 0); o.waterNoDamage = P.hp === 3 && P.y >= 0; set(64.4, 0); run(5); o.fruitHeals1 = P.hp === 4; set(World1.cps[2], 0); run(5); o.checkpointFull = P.hp === 5;
      set(66, 0); P.hp = 1; P.inv = 0; m.st = 'idle'; m.hp = 3; m.x = m.home = 67.2; run(900, () => { if (L.down <= 0) P.x = 66; return P.hp === 0; }); const fell = P.hp === 0; run(120); o.faintToCheckpoint = fell && P.hp === 5 && Math.abs(P.x - World1.cps[2]) < 1 && L.down <= 0; return o;
    });
  },
  async lesson(p) {
    await load(p, { cp: 2, q: 8, gems: [1, 1, 0] }); return p.evaluate(() => {
      const { L, P, ui } = demo, B = Bot, o = {}, over = []; // ทุกข้อความต้องไม่เกิน 2 บรรทัด
      const line = document.getElementById('line'), chk = s => { ui.talk([['ภูตแสง', s]]); if (line.offsetHeight > parseFloat(getComputedStyle(line).lineHeight) * 2 + 2) over.push(s); B.read(); }, S = Content.say;
      for (const v of Object.values(S)) if (Array.isArray(v)) v.forEach(q => chk(q[1])); Content.types.forEach((t, i) => chk(`แบบที่ ${i + 1}: ${S.typeIntro}${t.find}`)); o.maxTwoLines = !over.length; if (over.length) console.error(over.join('\n'));
      o.bubbleLines = [...Content.bad.flat(), ...Content.ok.map(q => q[0])].every(s => s.split('|').length <= 3); o.keywords = [...Content.bad.flat(), ...Content.ok.map(q => q[0])].every(s => s.split('*').length === 3); o.bubbleCount = Content.bad.every(b => b.length === 4) && Content.ok.length === 12; return o;
    });
  },
  async bossRetry(p) {
    await load(p, { cp: 5, q: 12, round: 1, gems: [1, 1, 1], pure: Array(8).fill(1) }); return p.evaluate(() => {
      const { L, P } = demo, B = Bot, o = {}; B.walk(151); B.parts.dodge(); P.hp = 5; const first = L.bubbles.map(b => b.text).join(); B.bubble(false); B.read(); o.wrong1 = P.hp === 5 && L.boss.phase === 'dodge' && !L.wave; B.parts.dodge(); o.newCards = L.bubbles.map(b => b.text).join() !== first; P.hp = 5; B.bubble(false); B.read(); o.wrong2Heart = P.hp === 4 && L.boss.phase === 'dodge'; B.parts.dodge(); B.bubble(true); B.read(); o.stun6s = Math.abs(L.boss.stun - 6) < .5;
      B.run(400, () => L.boss.phase === 'dodge'); o.sameRound = L.boss.round === 1; P.hp = 1; P.inv = 0; B.run(900, () => L.down > 0); B.run(120); o.faint = P.hp === 5 && Math.abs(P.x - 135) < 1 && L.boss.phase === 'wait' && L.boss.round === 1; return o;
    });
  },
  // บทลงโทษที่กระดานข่าว: หนักขึ้นทีละขั้น แต่ไม่ทำให้หัวใจดวงสุดท้ายหาย
  async penalty(p) {
    await load(p, { cp: 4, q: 10, gems: [1, 1, 1], pure: Array(8).fill(1) }); return p.evaluate(() => {
      const { L, P } = demo, B = Bot, o = {}, cursed = () => { let n = 0; B.run(200, () => (n = Math.max(n, L.crowd.filter(m => m.st !== 'pure').length), !1)); return n; }; B.parts.toGate(); B.walk(125, { fight: false }); B.run(60); const lum = L.bubbles.map(b => b.m.material.color.r); o.cardsReadable = lum[1] > .95 && lum.every(v => v > .5); P.hp = 5; P.inv = 0;
      const wrong = () => { B.bubble(false); B.read(); const hp = P.hp; P.inv = 99; const n = cursed(); B.rescue(); return [hp, n]; }; let r = wrong(); o.first = r[0] === 5 && r[1] === 1; P.hp = 5; r = wrong(); o.second = r[0] === 4 && r[1] === 2; P.x = 125; P.hp = 1; r = wrong(); o.lastHeartSafe = r[0] === 1 && r[1] === 2; o.hint = L.bubbles.every(b => b.hint); B.bubble(true); B.read(); o.next = L.wrongN === 0 && L.score[0] === 0; return o;
    });
  },
  // สมุดความรู้ล็อกจนกว่าจะผ่านด่าน และยังเปิดได้หลังเริ่มเล่นใหม่
  async book(p) {
    const o = {}, off = () => p.locator('#tabs .off').count(); await p.click('#title [data-open=book]'); o.lockedAtStart = await off() === Content.book.length && !(await p.locator('#page').innerText()).includes('ประมวลผล'); await p.click('#book .backBtn'); o.back = await p.locator('#title').isVisible();
    await p.evaluate(() => localStorage.setItem('linlin-progress', JSON.stringify({ v: 1, passed: [1], medal: { 1: 'gold' } }))); await p.reload(); await ready(p); await p.click('#new'); await p.reload(); await ready(p); await p.click('#title [data-open=book]'); o.level1Open = await off() === 4 && (await p.locator('#page').innerText()).includes('ประมวลผล'); await p.locator('#tabs button').nth(4).click(); o.level4Locked = (await p.locator('#page').innerText()).includes('ผ่านด่าน 4');
    await p.click('#book .backBtn'); await p.click('#title [data-open=levels]'); o.replay = (await p.locator('#lv1').innerText()) === 'เล่นอีกครั้ง'; await p.click('#lv1'); o.starts = await p.evaluate(() => demo.ui.screen === null && demo.ui.talking); o.noVfxButton = await p.locator('[data-m=vfx]').count() === 0; return o;
  },
  // ทุกเพลงและทุกเสียงต้องดังจริงและไม่แตก และเสียงที่เกมเรียกต้องมีอยู่
  async sound(p) {
    return p.evaluate(async () => { const o = {}, bad = []; for (const [k, l] of [['music', Sound.SONGS], ['fx', Sound.FX]]) for (const n of Object.keys(l)) { const r = await Sound.render(k, n); if (!(r.peak > .02 && r.peak < .95)) bad.push(n + ' ' + r.peak); } for (const [n, s] of Object.entries(Sound.SONGS)) if (s.len !== s.bars.length * 8) bad.push('ห้องเพลงไม่ครบ ' + n); o.levels = !bad.length; if (bad.length) console.error(bad.join()); demo.ui.open(null); demo.L.start(null); for (const k of ['train', 'field', 'machine', 'village', 'toGate', 'gate', 'rest', 'boss']) Bot.parts[k](); const miss = Object.keys(Sound.log).filter(n => !Sound.FX[n]); o.allExist = !miss.length; o.used = Object.keys(Sound.log).length > 35; if (miss.length) console.error(miss.join()); return o; });
  },
  async saveLoad(p) {
    await p.click('#new'); await p.evaluate(() => { Bot.parts.train(); Bot.parts.field(); }); const a = await p.evaluate(() => localStorage.getItem('linlin-level1')); await p.reload(); await ready(p); await p.click('#cont');
    const o = await p.evaluate(a => { const s = JSON.parse(a), { L, P } = demo; return { quest: L.q === s.q && L.q === 8, place: Math.abs(P.x - World1.cps[s.cp]) < 1, gems: L.gems.every(g => g.got) }; }, a);
    await p.evaluate(() => localStorage.setItem('linlin-level1', '{เสีย')); await p.reload(); await ready(p); o.brokenSaveOk = await p.locator('#cont').isHidden(); return o;
  },
  // โหมดเวลาจริง: กดปุ่มผ่านคีย์บอร์ด หยุดเกม และหน้าดูตัวละคร
  async realtime(p) {
    const o = {}; await p.click('#new'); await p.waitForFunction(() => demo.ui.talking); for (let i = 0; i < 40 && await p.evaluate(() => demo.ui.talking); i++) { await p.keyboard.press('KeyE'); await p.waitForTimeout(250); } o.talkEnds = !await p.evaluate(() => demo.ui.talking);
    await p.keyboard.down('KeyD'); o.walks = await p.waitForFunction(() => demo.P.x > 1, null, { timeout: 60000 }).then(() => true); await p.keyboard.up('KeyD'); await p.keyboard.press('Escape'); o.pauses = await p.locator('#pause').isVisible(); const x = await p.evaluate(() => demo.P.x); await p.waitForTimeout(500); o.frozen = x === await p.evaluate(() => demo.P.x); await p.click('#resume'); o.resumes = await p.locator('#pause').isHidden();
    await p.keyboard.press('KeyM'); o.mutes = await p.evaluate(() => Sound.set.mute && Sound.state !== 'none'); await p.reload(); await p.click('[data-m=show]'); o.gallery = await p.locator('#who').isVisible(); await p.click('#home'); o.home = await p.locator('#title').isVisible(); return o;
  }
};
const ready = async p => { await p.waitForFunction('window.READY'); await p.addScriptTag({ path: path.join(__dirname, 'bot.js') }); };
(async () => {
  const opt = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }; if (process.env.CHROME) opt.executablePath = process.env.CHROME;
  const b = await chromium.launch(opt), only = process.argv.slice(2); let bad = 0;
  await Promise.all(Object.entries(suites).filter(([k]) => !only.length || only.includes(k)).map(async ([name, fn]) => {
    const c = await b.newContext({ viewport: name === 'lesson' ? { width: 1024, height: 768 } : { width: 960, height: 540 } }), p = await c.newPage(), errs = []; p.setDefaultTimeout(15000); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text())); let r = {};
    try { if (name !== 'realtime') await p.addInitScript(() => window.SHOT = 1); await p.goto(url); if (name !== 'realtime') await ready(p); r = await fn(p); } catch (e) { errs.push(e.message.split('\n')[0]); }
    const ok = !errs.length && Object.values(r).every(Boolean); if (!ok) bad++; console.log(ok ? 'ผ่าน  ' : 'ไม่ผ่าน', name, r, errs); await c.close();
  })); await b.close(); process.exit(bad ? 1 : 0);
})();
