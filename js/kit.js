/* ชุดเครื่องมือวาดภาพ: ทรงนุ่ม แสงซ้ายบน เงาอมม่วง เส้นขอบสีเดียวกับเนื้อ */
const K = (() => {
  let c; const cache = {}, TAU = Math.PI * 2;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = hex(a), y = hex(b);
    return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const dark = (h, k = .25) => mix(h, '#4a2a86', k), light = (h, k = .3) => mix(h, '#fffbe6', k);
  const alpha = (h, a) => { const x = hex(h); return `rgba(${x},${a})`; };
  const P = d => cache[d] || (cache[d] = new Path2D(d));
  const E = (...es) => { const p = new Path2D();
    for (const [x, y, rx, ry = rx, r = 0] of es) { p.moveTo(x + rx * Math.cos(r), y + rx * Math.sin(r)); p.ellipse(x, y, rx, ry, r, 0, TAU); } return p; };
  /* b = [x,y,w,h] กรอบของรูป ใช้คำนวณแสงเงา */
  function body(p, col, b, o = {}) {
    const [x, y, w, h] = b, ln = o.line === undefined ? 2.6 : o.line, d = o.d === undefined ? .1 : o.d;
    if (ln) { c.strokeStyle = o.edge || dark(col, .55); c.lineWidth = ln * 2; c.lineJoin = c.lineCap = 'round'; c.stroke(p); }
    c.save(); c.clip(p); c.fillStyle = dark(col, .26); c.fillRect(x - 9, y - 9, w + 18, h + 18);
    c.save(); c.translate(-w * d * .8, -h * d); const g = c.createLinearGradient(x, y, x + w * .35, y + h); g.addColorStop(0, light(col, .42));
    g.addColorStop(.5, col); g.addColorStop(1, dark(col, .1)); c.fillStyle = g; c.fill(p); c.restore();
    if (o.gloss !== 0) { const gx = x + w * .3, gy = y + h * .2, r = Math.max(w, h) * .36, q = c.createRadialGradient(gx, gy, 0, gx, gy, r);
      q.addColorStop(0, `rgba(255,255,255,${o.gloss || .5})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x, y, w, h); }
    if (o.inside) o.inside(); c.restore();
  }
  const ball = (x, y, rx, ry, col, o) => body(E([x, y, rx, ry]), col, [x - rx, y - ry, rx * 2, ry * 2], o);
  const fill = (p, col) => { c.fillStyle = col; c.fill(typeof p === 'string' ? P(p) : p); };
  const line = (d, col, w = 2.5) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
    c.stroke(typeof d === 'string' ? new Path2D(d) : d); };
  const limb = (x1, y1, qx, qy, x2, y2, w, col) => { const d = new Path2D(); d.moveTo(x1, y1); d.quadraticCurveTo(qx, qy, x2, y2);
    line(d, dark(col, .55), w + 5); line(d, dark(col, .12), w); c.save(); c.translate(-w * .13, -w * .13); line(d, light(col, .15), w * .55); c.restore(); };
  const grp = (x, y, r, fn, sx = 1, sy = sx) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
  const glow = (x, y, r, col, a = .6) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a));
    g.addColorStop(1, alpha(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const starP = (x, y, r, rot = 0, n = 5, k = .52) => { const p = new Path2D();
    for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, q = i & 1 ? r * k : r;
      p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); }
    p.closePath(); return p; };
  const star = (x, y, r, col = '#ffd34d', rot = 0) => body(starP(x, y, r, rot), col, [x - r, y - r, r * 2, r * 2], { line: r > 7 ? 2 : 1.2 });
  const spark = (x, y, r, col = '#ffffff') => fill(starP(x, y, r, 0, 4, .22), col);
  const crystal = (x, y, s, col, r = 0) => grp(x, y, r,
    () => { body(P('M0,-20 L10,-8 L7,14 L0,20 L-7,14 L-10,-8 Z'), col, [-10, -20, 20, 40], { d: .05, line: 2.2 });
      fill('M0,-20 L10,-8 L2,-5 Z', 'rgba(255,255,255,.55)'); fill('M-10,-8 L2,-5 L0,20 L-7,14 Z', 'rgba(255,255,255,.22)'); },
    s);
  /* ตาใส ๆ */
  function eye(x, y, s, iris, lx = 0) {
    const p = E([x, y, s * .78, s]); fill(p, '#35214f'); c.save(); c.clip(p);
    const g = c.createLinearGradient(0, y - s * .3, 0, y + s); g.addColorStop(0, '#35214f'); g.addColorStop(1, iris);
    fill(E([x + lx, y + s * .35, s * .66, s * .72]), g); c.restore();
    fill(E([x - s * .24 + lx, y - s * .4, s * .3, s * .34]), '#fff'); fill(E([x + s * .26 + lx, y + s * .42, s * .15]), 'rgba(255,255,255,.9)');
  }
  /* สีหน้า: cute, bad, angry, happy, hurt, sleep, wow */
  function face(x, y, s, mood, o = {}) {
    const g = (o.gap || 1.55) * s, ink = '#4a2c5e', iris = o.iris || '#8a5cd6', blink = o.t !== undefined && mood !== 'wow' && (o.t % 3.7) < .13;
    for (const d of [-1, 1]) { const ex = x + d * g;
      if (mood === 'happy') line(`M${ex - s * .75},${y + s * .25} Q${ex},${y - s * .95} ${ex + s * .75},${y + s * .25}`, ink, s * .34);
      else if (mood === 'sleep' || blink) line(`M${ex - s * .75},${y} Q${ex},${y + s * .75} ${ex + s * .75},${y}`, ink, s * .34);
      else if (mood === 'hurt') line(`M${ex - d * -s * .5},${y - s * .55} L${ex - d * s * .45},${y} L${ex - d * -s * .5},${y + s * .55}`, ink, s * .34);
      else { eye(ex, y, mood === 'wow' ? s * 1.12 : s, iris, o.look || 0);
        if (mood === 'bad' ||
          mood === 'angry') line(`M${ex - d * s * 1.0},${y - s * (mood === 'angry' ? .62 : .8)} L${ex + d * s * .95},${y - s * (mood === 'angry' ? 1.55 : 1.3)}`,
            ink, s * .4); }
      if (o.blush !== 0) fill(E([ex + d * s * .85, y + s * 1.15, s * .55, s * .33]), alpha(o.blushCol || '#ff6f91', .42)); }
    if (o.mouth === 0) return; const my = y + s * (o.my || 1.15);
    if (mood === 'happy' || mood === 'wow') {
      fill(`M${x - s * .6},${my} Q${x},${my - s * .15} ${x + s * .6},${my} Q${x + s * .5},${my + s} ${x},${my + s} Q${x - s * .5},${my + s} ${x - s * .6},${my}Z`,
        '#8a2c50');
      fill(E([x, my + s * .74, s * .3, s * .2]), '#ff8fa6'); }
    else if (mood === 'angry') {
      fill(`M${x - s * .8},${my} Q${x},${my + s * .2} ${x + s * .8},${my} Q${x + s * .5},${my + s * .95} ${x},${my + s * .95} Q${x - s * .5},${my + s * .95} ${x - s * .8},${my}Z`,
        '#8a2c50');
      fill(`M${x + s * .2},${my + s * .1} L${x + s * .55},${my + s * .06} L${x + s * .4},${my + s * .5}Z`, '#fff'); }
    else if (mood === 'bad') { line(`M${x - s * .55},${my + s * .1} Q${x + s * .1},${my + s * .55} ${x + s * .65},${my - s * .1}`, ink, s * .26);
      fill(`M${x + s * .15},${my + s * .28} L${x + s * .5},${my + s * .12} L${x + s * .4},${my + s * .6}Z`, '#fff'); }
    else if (mood === 'hurt') line(`M${x - s * .5},${my + s * .4} Q${x - s * .25},${my} ${x},${my + s * .4} Q${x + s * .25},${my + s * .75} ${x + s * .5},${my + s * .3}`,
      ink, s * .26);
    else line(`M${x - s * .45},${my} Q${x - s * .2},${my + s * .42} ${x},${my} Q${x + s * .2},${my + s * .42} ${x + s * .45},${my}`, ink, s * .24);
  }
  const shadow = (w, y = 2) => fill(E([0, y, w, w * .17]), 'rgba(70,40,110,.2)');
  return { use: x => c = x, get c() { return c; }, P, E, mix, dark, light, alpha, body, ball, fill, line, limb, grp, glow, starP, star, spark, crystal, eye,
    face, shadow, TAU };
})();
