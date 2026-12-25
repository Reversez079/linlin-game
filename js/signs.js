/* ป้ายที่วาดข้อความ (วาดซ้ำได้เมื่อฟอนต์โหลดเสร็จ) และปุ่มแดงบนเสา: ใช้ร่วมกันทุกด่าน เด็กจึงรู้ว่าต้องฟาดตรงไหน */
function Signs() {
  const { T, G, puff, put } = Clay, S = Math.sin, PI = Math.PI,
    touch = () => document.body.classList.contains('touch'); // บนโทรศัพท์ปุ่มในฉากเขียนชื่อปุ่มบนจอแทน J
    const boards = [],
      board = (par, w, h, x, y, z, draw) => { const cv = document.createElement('canvas'); cv.width = Math.round(w * 200); cv.height = Math.round(h * 200);
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
        const m = put(par, new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }), x, y, z);
        m.castShadow = m.receiveShadow = false;
        m.draw = f => { m.fn = f || m.fn; const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); c.textAlign = 'center';
          c.textBaseline = 'middle'; m.fn(c, cv.width, cv.height); tx.needsUpdate = true; };
        m.fn = draw; m.draw(); boards.push(m); return m; };
    const txt = (c, s, x, y, px, col, line) => { c.font = `500 ${px}px Mitr, "Noto Sans Thai", sans-serif`;
      if (line) { c.lineJoin = 'round'; c.lineWidth = px * .28; c.strokeStyle = line; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
    const panel = (c, w, h, fill, edge) => { c.fillStyle = edge; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 44); c.fill(); c.fillStyle = fill;
      c.beginPath(); c.roundRect(18, 18, w - 36, h - 36, 34); c.fill(); };
    const button = (par, w, y, label) => { const g = G(par, 0, y, 0); puff(g, Clay.rrect(w + .16, .66, .3), .1, .06, '#fff1f8', 0, 0, -.12, 0, 0, 0, false);
      const cap2 = G(g), face = puff(cap2, Clay.rrect(w, .5, .22), .14, .07, '#ff3b4e', 0, 0, .06, 0, 0, 0, false);
      const b = { g, cap: cap2, face, hot: false, k: 0 };
      b.label = board(cap2, w, .5, 0, 0, .3,
        (c, W2, H2) => { const key = b.hot, px = 62; c.font = `500 ${px}px Mitr, sans-serif`;
          const tw = c.measureText(label).width, all = tw + (key ? 86 : 0), x0 = (W2 - all) / 2;
          if (key) { c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(x0, H2 / 2 - 35, 66, 70, 14); c.fill();
            txt(c, touch() ? 'ตี' : 'J', x0 + 33, H2 / 2 + 5, touch() ? 44 : 56, '#4a2c6e'); }
          txt(c, label, x0 + (key ? 86 : 0) + tw / 2, H2 / 2 + 4, px, '#ffffff'); });
      b.set = h => { if (b.hot !== h) { b.hot = h; b.label.draw(); } }; b.press = () => { b.k = 1; };
      b.tick = dt => { b.k = Math.max(0, b.k - dt * 4); cap2.position.z = -.16 * S(b.k * PI); g.scale.setScalar(b.hot ? 1.1 : 1); }; return b; };
    return { boards, board, txt, panel, button };
}
