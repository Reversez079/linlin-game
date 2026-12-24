// ทดสอบการเล่นอัตโนมัติ: npm install && npx playwright install chromium && npm test
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const opt = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }; if (process.env.CHROME) opt.executablePath = process.env.CHROME;
  const b = await chromium.launch(opt), errs = [], url = 'file://' + path.resolve(__dirname, '..', 'index.html').replace(/\\/g, '/').replace(/^([A-Za-z]:)/, '/$1');
  const open = async shot => { const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', e => errs.push(e.message)); if (shot) await p.addInitScript(() => window.SHOT = 1); await p.goto(url); return p; };
  let p = await open(true);
  const r = await p.evaluate(() => {
    const d = demo, P = d.P, out = {}; let t = 0; d.setMode('play');
    const run = (n, f) => { for (let i = 0; i < n; i++) { if (f && f(i) === true) return i; d.step(1 / 60, t += 1 / 60); } return -1; };
    const set = (x, y) => { P.x = x; P.y = y; P.vx = P.vy = 0; P.inv = 99; d.keys.clear(); run(5); };
    const steer = tx => { const e = tx - P.x; d.keys.delete('l'); d.keys.delete('r'); if (Math.abs(e) > .25) d.keys.add(e > 0 ? 'r' : 'l'); return Math.abs(e); };
    const hop = (tx, ty) => { d.press.add('j'); d.keys.add('j'); return run(110, () => { P.inv = 9; return steer(tx) < 1.2 && P.ground && Math.abs(P.y - ty) < .02; }) >= 0; };
    set(6, 0); out.pad1 = hop(8, 1.75); d.keys.clear(); out.pad2 = hop(11.6, 3.3);
    set(26, 0); d.press.add('j'); d.keys.add('j'); out.bounce = run(260, () => { P.inv = 9; steer(P.y > 3.4 || P.vy > 9 ? 31 : 27.5); return P.ground && Math.abs(P.y - 4.5) < .02; }) >= 0;
    set(31.5, 0); d.keys.add('r'); out.gap = run(140, () => { P.inv = 9; if (P.x > 32.7 && P.ground && P.x < 33.2) { d.press.add('j'); d.keys.add('j'); } return P.x > 37.2 && P.ground; }) >= 0;
    const m = d.mons[4]; set(m.x - 1.2, 0); run(200, i => { if (m.st === 'pure') return true; if (i % 18 === 0) d.press.add('a'); }); out.combo = m.st === 'pure';
    const c = d.mons[0]; set(c.x - 4, 0); d.keys.add('a'); run(85); d.keys.delete('a'); run(60); out.chargedShot = c.st === 'pure';
    d.mons[6].x = d.mons[6].home = 95; const q = d.mons[5]; set(q.x - 1.5, 0); P.inv = 0; out.takesHit = run(400, () => P.hurt > 0) >= 0;
    set(q.x - 1.5, 0); P.inv = 0; P.hurt = 0; q.st = 'warn'; q.tm = .3; let h = false, dd = false; run(40, () => { if (q.st === 'attack' && !dd) { dd = true; d.press.add('d'); } if (P.hurt > 0) h = true; }); out.dodge = dd && !h;
    set(34.7, 0); out.respawn = run(120, () => P.y >= 0 && Math.abs(P.x - 34.7) > 1.7 && P.ground) >= 0; return out;
  }); await p.close();
  p = await open(false); await p.waitForTimeout(2500); await p.locator('[data-m=vfx]').click();
  for (const k of await p.evaluate(() => Object.keys(demo.VF))) { await p.locator(`#who [data-c=${k}]`).click(); await p.waitForTimeout(250); }
  await b.close(); r.noPageErrors = !errs.length; console.log(r, errs); process.exit(Object.values(r).every(Boolean) ? 0 : 1);
})();
