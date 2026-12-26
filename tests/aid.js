/* ท่าบอสต้องเห็นบนจอก่อนโดน และตัวช่วยเมื่อไม่ผ่าน ใช้กับบอสทุกด่าน: ข้อมูลเข้าลานของแต่ละด่านอยู่ใน BOSS */
const BOSS = [null, { cp: 6, q: 12, gems: [1, 1, 1], go: 'to(204)' }, { cp: 4, q: 8, gems: [1, 1, 1], go: 'to(World2.AT.boss - 12.6, World2.PEAK)' },
  { cp: 4, q: 6, go: 'to(demo.L.LX + 2.6, 0)' }, { cp: 5, q: 3, go: 'to(demo.L.LX + 2.4, 0)' },
  { cp: 5, q: 8, go: 'to(World5.AT.arena + 1.8, World5.PEAK)' }];
// ด่านที่คำตอบเป็นตัวเลือก L.picks (ตอบถูกแล้วไปช่วงสู้): ด่าน 4 ยิงแสง ด่าน 5 กำปั้น วาฬ ลำแสง
module.exports = ({ ready, url }) => {
  const open = async (p, lv, s) => { if (lv > 1) { await p.goto('about:blank'); await p.goto(url + '#lv=' + lv); await ready(p); }
    if (await p.locator('#upBtn').isVisible()) await p.click('#upBtn');
    await p.evaluate(s => { const { ui, L, P, mons } = demo; ui.open(null);
      L.start({ v: LEVEL === 1 ? 5 : 1, cp: 0, q: 0, round: 0, gems: [], stars: [], pure: [], ...s });
      Bot.run(5); if (ui.talking) Bot.read(); mons.forEach(m => { if (!m.extra) m.st = 'pure'; });
      window.to = (x, y) => { P.x = P.safe = x; P.y = P.safeY = y === undefined ? P.y : y; P.vx = P.vy = P.dodge = P.kn = P.inv = 0; demo.keys.clear();
        Bot.run(2); };
      window.talkOut = () => { for (let i = 0; i < 6 && Bot.run(40, () => ui.talking); i++) Bot.read(); };
      // เข้าลานบอสจนบอสเริ่มโจมตี
      window.arena = go => { if (L.boss.phase === 'wait') eval(go); if (LEVEL === 5) Bot.run(300, () => ui.talking || L.boss.phase === 'dodge'); // ฉากเปิดตัว
        talkOut(); Bot.run(200, () => L.boss.phase === 'dodge'); }; }, s); };
  const seen = lv => async p => { const o = {}; let first = true;
    for (const [w, h] of [[1920, 940], [1366, 640], [1024, 768], [844, 390], [390, 844]]) { await p.setViewportSize({ width: w, height: h });
      if (first) { await open(p, lv, BOSS[lv]); await p.evaluate(go => arena(go), BOSS[lv].go); first = false; }
      const r = await p.evaluate(() => { const { L, P, cam, scene } = demo, b = L.boss, r = {}, mid = L.lane[0], bx = window.bx = window.bx || b.x;
        b.phase = 'dodge'; Bot.run(150);
        const box = g => { const x = new THREE.Box3().setFromObject(g), v = new THREE.Vector3((x.min.x + x.max.x) / 2, (x.min.y + x.max.y) / 2, 0).project(cam);
          return Math.abs(v.x) < 1 && Math.abs(v.y) < .98 && x.max.y - x.min.y > .15; };
        for (const kind of new Set(L.PLAN.flat(2))) { if (kind === 'wind' || kind === 'flood') continue; // ลมใช้คลื่นตัวเดียวกัน, น้ำท่วมมีแถบบอกและลูกศร
          b.shots.forEach(s => scene.remove(s.g)); b.shots.length = 0; b.jump = null;
          Object.assign(b, { plan: [], next: null, t: 99, round: 0, x: bx, y: 0 }); to(mid); P.hp = 5; L.fire(kind);
          let vis = -1, hit = -1;
          for (let i = 0; i < 200 && hit < 0; i++) { Bot.run(1); b.t = 99; if (P.hp < 5) { hit = i; break; } P.inv = 0;
            const s = b.shots.slice().sort((a, c) => Math.abs(a.x - P.x) - Math.abs(c.x - P.x))[0],
              g = b.jump ? b.m.root : s && (s.h || s.bud || s.bub && s.bub[0] || s.c || s.g);
            if (kind === 'rain' && s && s.h.position.y < .5) hit = i;
            if (g && vis < 0) { scene.updateMatrixWorld(true); cam.updateMatrixWorld(); if (g.visible && box(g)) vis = i; } }
          r[kind] = vis >= 0 && hit - vis >= 30; if (!r[kind]) console.error(`${kind} จอ ${innerWidth}x${innerHeight}: เห็นเฟรม ${vis} โดนเฟรม ${hit}`); }
        return r; });
      for (const k in r) o[k + w] = r[k]; }
    return o; };
  const wrong = lv => async p => { await open(p, lv, BOSS[lv]);
    return p.evaluate(go => { const { L, P, ui } = demo, b = L.boss, o = {}, { run } = Bot; arena(go);
    const quiz = () => { P.hp = 5; b.shots.forEach(s => demo.scene.remove(s.g)); b.shots.length = 0;
      Object.assign(b, { plan: [], next: null, t: 0, flood: null, jump: null, wind: 0 });
      run(200, () => L.wave || ui.talking); talkOut(); run(80); },
      cards = () => LEVEL >= 4 ? L.picks : L.bubbles, good = c => LEVEL >= 4 ? c.id === L.wave.type : c.bad,
      hit = right => { if (LEVEL === 2 && L.wave.stage) { demo.press.add('e'); run(900, () => !L.wave.stage); run(40); }
        const c = cards().find(c => good(c) === right && !c.cut); to(c.g.position.x); run(20); Bot.tap('a'); run(120, () => ui.talking);
        const t = document.getElementById('explain').textContent;
        if (!right) talkOut(); return t; };
    const A = Content.aid; quiz(); o.plain = !cards().some(c => c.cut || c.hint) && !document.querySelector('#banner u');
    hit(false); quiz(); o.once = !cards().some(c => c.cut); o.say2 = hit(false).includes(A.quiz[0]); quiz();
    o.underline = LEVEL >= 4 ? !!document.querySelector('#banner u') : cards().every(c => c.hint);
    if (LEVEL === 2) o.rings = cards().every(c => c.ring.visible);
    o.say3 = hit(false).includes(A.quiz[1]); quiz(); const cut = cards().filter(c => c.cut); o.cut = cut.length === 1 && !good(cut[0]);
    if (LEVEL === 2) o.noSwap = !L.wave.stage;
    to(cut[0].g.position.x); run(10); const w0 = L.wave; Bot.tap('a'); run(30); o.cutSafe = L.wave === w0 && !ui.talking;
    o.say4 = hit(false).includes(A.quiz[2]); quiz(); run(5);
    const ans = cards().find(good), tip = document.getElementById('hint'); o.points = !!L.guide && Math.abs(L.guide[0] - ans.g.position.x) < 1.7;
    o.reason = tip.textContent.startsWith('ภูตแสงชี้ให้') && !!tip.offsetWidth; hit(true);
    if (LEVEL === 3) for (let i = 0; i < 6 && !ui.talking; i++) { run(100); Bot.tap('a'); }
    if (LEVEL === 5) talkOut();
    o.passes = LEVEL >= 4 ? !!run(300, () => ['route', 'fists'].includes(b.phase)) : !cards().some(c => c.on && c.cut) || ui.talking;
    return o; }, BOSS[lv].go); };
  /* เด็กที่ยืนเฉย ไม่หลบเลย: ล้มกี่ครั้งก็ต้องผ่านช่วงหลบได้ในที่สุดทุกรอบ และตัวช่วยขึ้นตามขั้น */
  const clumsy = lv => async p => { await open(p, lv, BOSS[lv]);
    return p.evaluate(go => { const { L, P, ui } = demo, b = L.boss, o = {}, { run } = Bot, A = Content.aid, said = [];
    const n0 = L.PLAN[0].length; let falls = 0, plan3 = 0, berry3 = false;
    for (let round = 0; round < 3; round++) { let ok = false; const from = falls; b.round = round; L.respawn();
      for (let k = 0; k < 14 && !ok; k++) { arena(go); to(L.lane[0]); if (falls < 4) P.hp = 1; else P.hp = 2; // หัวใจน้อยตั้งแต่ต้น ให้ล้มครบทุกขั้นของตัวช่วย
        if (falls < 4 && falls !== 2) P.arm = 0;
        if (L.aid.falls === 3 && !plan3) { plan3 = b.plan.length; berry3 = demo.W.heals.some(h => h.visible && Math.abs(h.position.x - P.x) < 16); }
        for (let i = 0; i < 4000; i++) { run(1); if (L.down > 0 || b.phase !== 'dodge') break; }
        if (L.down > 0) { falls++; run(120, () => L.down <= 0); said.push(document.getElementById('toast').textContent);
          if (falls === 2) o.armor = P.arm === 1; } else ok = true; }
      o['round' + round] = ok; console.log('ด่าน', LEVEL, 'รอบ', round + 1, 'ล้ม', falls - from); if (ui.talking) talkOut(); }
    o.tells = said[0].startsWith('โดน'); o.steps = [1, 2, 3].every(i => said[i] === A.fall[i]); o.fewer = plan3 === n0 - 1 && berry3;
    if (!o.steps || !o.fewer) console.error(said.join(' | '), plan3, n0, berry3);
    L.setAid(2); const slow = L.aid.pace({ warn: 1, gap: 1, v: 1 }); o.slow = slow.warn > 1 && slow.v < 1; L.setAid(0); o.normal = L.aid.pace(slow) === slow;
    return o; },
      BOSS[lv].go); };
  const all = {}; for (const lv of [1, 2, 3, 4, 5]) Object.assign(all, { ['seen' + lv]: seen(lv), ['quizAid' + lv]: wrong(lv), ['clumsy' + lv]: clumsy(lv) });
  return Object.assign(all, {
    // กระโดดสองครั้ง: กดห่างกันเท่าไรก็สูงเท่ากัน และกระโดดครั้งเดียวสูงเท่าเดิม
    async jumpAny(p) { await open(p, 1, { cp: 1, q: 8 });
      return p.evaluate(() => { const { P, keys, press } = demo, o = {}, top = (gap, hold) => { to(52); let y = 0; Bot.run(30);
      press.add('j'); keys.add('j'); Bot.run(gap, i => { y = Math.max(y, P.y); if (i === hold) keys.delete('j'); }); keys.delete('j');
      if (gap < 90) { press.add('j'); keys.add('j'); Bot.run(hold); keys.delete('j'); }
      Bot.run(90, () => { y = Math.max(y, P.y); }); return y; };
    const l = [3, 5, 8, 12, 16, 20, 24].flatMap(g => [3, 6, 30].map(h => top(g, h))); o.high = Math.min(...l) > 3.1; o.same = Math.max(...l) < 3.45;
    o.short = top(99, 1) < 1.2; const one = top(99, 40);
    o.single = one > 1.6 && one < 2; if (!o.high || !o.same) console.error(l.map(v => v.toFixed(2)).join()); return o; }); },
    // โดนโจมตี: ตัวจางนุ่ม ๆ 2 ครั้งแล้วกลับมาเต็ม ไม่หายไปเลย กันโดนซ้ำ 1.5 วิเท่าเดิม; โล่ภูตแสงกันให้ = ไม่จาง ไม่เสียหัวใจ
    async softHit(p) { await open(p, 1, BOSS[1]); return p.evaluate(go => { const { P, L, hero } = demo, o = {}, b = L.boss; arena(go); let m;
      hero.root.traverse(q => { if (!m && q.isMesh && !q.material.transparent) m = q; });
      const strike = () => { b.shots.forEach(s => demo.scene.remove(s.g)); b.shots.length = 0; Object.assign(b, { plan: [], next: null, t: 99 });
        to(L.lane[0]); P.hp = 5; L.fire('drop');
        Bot.run(300, () => P.inv > 1); b.shots.forEach(s => demo.scene.remove(s.g)); b.shots.length = 0; const v = [], x = [];
        const inv = P.inv; for (let i = 0; i < 100; i++) { Bot.run(1); b.t = 99; v.push(m.material.opacity); x.push(hero.root.visible); }
        return { v, x, inv, dips: v.filter((a, i) => i && i < 99 && a < .5 && a <= v[i - 1] && a < v[i + 1]).length }; };
      const a = strike(); o.never = a.x.every(Boolean) && Math.min(...a.v) > .4; o.twice = a.dips === 2; o.ends = a.v.slice(75).every(k => k === 1);
      o.guard = a.inv > 1.4 && P.hp === 4;
      o.slow = a.v.every((k, i) => !i || Math.abs(k - a.v[i - 1]) < .12); L.setAid(4); const c = strike();
      o.shield = P.hp === 5 && c.v.every(k => k === 1) && c.x.every(Boolean);
      return o; }, BOSS[1].go); },
    // ลานฝึก: ป้ายเหนือหุ่นนับจำนวน, ยืนนิ่ง 3 วินาทีมีเงาฟาดให้ดู ขยับแล้วเงาหาย
    async dummy(p) { await open(p, 1, { cp: 0, q: 3 });
      return p.evaluate(() => { const { P, keys } = demo, o = {}, t = () => document.getElementById('prompt'); to(20); P.face = 1; Bot.run(20);
      o.sign = !t().hidden && t().textContent.includes('ตีหุ่น 0/3'); o.noGhost = !demo.L.ghost.root.visible; Bot.run(190); o.ghost = demo.L.ghost.root.visible;
      keys.add('r'); Bot.run(8); keys.clear(); o.hides = !demo.L.ghost.root.visible; Bot.tap('a'); Bot.run(30); o.counts = t().textContent.includes('1/3');
      return o; }); },
    // กระโดดครั้งเดียวไม่ถึงเมฆ 2 ครั้ง: ภูตแสงบอกให้กดซ้ำกลางอากาศ
    async jumpCue(p) { await open(p, 1, { cp: 1, q: 8 });
      return p.evaluate(() => { const { P, keys, press } = demo, q = World1.pads.find(q => !q[4] && q[1] > 1.95 && q[1] < 3.2), o = {};
      const hop = () => { to(q[0], 0); let cue = false; press.add('j'); keys.add('j');
        Bot.run(70, () => { cue = cue || document.getElementById('prompt').textContent.includes('อีกครั้ง') && !document.getElementById('prompt').hidden; });
        keys.clear(); return cue; }; o.quiet = !hop() && !hop(); o.tells = hop(); return o; }); },
    // เดินผ่านถนนลูกกวาดโดยไม่กระโดดเก็บอะไรเลย ชิ้นส่วนแชทก็ยังครบ
    // ฉากจบบอสด่าน 2-5: เพื่อนวิ่งเข้ามาจากขอบจอ ไม่โผล่ขึ้นมาข้างตัว
    async runIn(p) { const o = {}; for (const lv of [2, 3, 4, 5]) { await open(p, lv, BOSS[lv]);
        o[lv] = await p.evaluate(go => { const { L, P } = demo, b = L.boss, got = [], f = Ally.runIn;
          Ally.runIn = (r, x, ...a) => { got.push([r, x]); f(r, x, ...a); };
          arena(go); b.shots.forEach(s => demo.scene.remove(s.g)); b.shots.length = 0; Object.assign(b, { phase: 'end', st: 'pure', hp: 0, t: .1 });
          for (let i = 0; i < 60 && !got.length; i++) { P.hp = 5; Bot.run(1); } const far = got.every(([r, x]) => r.visible && x - r.position.x > 9);
          Bot.run(120);
          return got.length > 0 && far && got.every(([r, x]) => r.visible && Math.abs(r.position.x - x) < .05); }, BOSS[lv].go); } return o; },
    async partsFly(p) { await open(p, 2, { cp: 1, q: 2 }); return p.evaluate(() => { const { P, L, ui } = demo, o = {}; let said = false, x = 23;
      for (const X of [36, 47, 53, 60, 66, 70, 74, 78]) { to(X, 0);
        Bot.run(70, () => { said = said || document.getElementById('toast').textContent === Content2.say.partFly; }); if (ui.talking) talkOut();
        for (let k = 0; k < 4; k++) { const g = L.gems.find(g => !g.got && !g.fly && g.x > P.x - 1 && g.x < P.x + 6 && g.y < 2);
          if (g) { Bot.walk(g.x, { fight: false, max: 300 }); Bot.run(5); } } }
      o.said = said; o.all = L.gems.every(g => g.got); o.next = L.quests[L.q].id === 'order';
      if (!o.all) console.error(JSON.stringify(L.gems.map(g => [g.got, g.x, g.y]))); return o; }); },
    // บันไดลูกกวาด: ตกครั้งแรกถึงพื้น ครั้งที่สองมีเมฆรอง แล้วปีนต่อจนถึงชั้น 2 ได้
    async stairCloud(p) { await open(p, 2, { cp: 1, q: 4, gems: [1, 1, 1] });
      return p.evaluate(() => { const { P } = demo, S = World2.STAIR.map(i => World2.pads[i]), o = {},
      fall = k => { to(S[k][0], S[k][1]); Bot.run(6); P.x = 85.4; P.vx = 0; Bot.run(6); Bot.run(120, () => P.ground); return P.y; };
      o.gap = S.every((q, i) => q[1] - (i ? S[i - 1][1] : 0) < 2.7) && 13.5 - S[4][1] < 2.7; o.first = fall(2) === 0; const y = fall(2);
      o.cloud = y > S[1][1] && y < S[2][1];
      Bot.run(10); o.on = Bot2.climb ? true : World2.pads[P.on][5] === 'cloud'; const y2 = fall(4); o.follows = y2 > S[3][1]; return o; }); }
  });
};
