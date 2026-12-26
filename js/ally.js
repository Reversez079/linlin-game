/* เพื่อนที่มาช่วย (ใช้ทุกด่าน): ห้ามเปิดหรือปิดภาพตัวละครทันที ต้องเห็นว่ามาจากไหนและไปไหน
   Ally.runIn = วิ่งเข้ามาจากขอบจอซ้าย, Ally.hopTo = กระโดดโค้งจากที่เดิมไปที่ใหม่ (สองแบบนี้เดินเองใน step ของ app.js)
   Ally.seat = ตัวที่เปลี่ยนที่บ่อย: บอกว่า "ตอนนี้ควรอยู่ที่ไหน" ทุกเฟรม พอชื่อที่เปลี่ยน ก็กระโดดไปเอง แม้ที่ใหม่กำลังขยับ */
const Ally = (() => {
  const S = Math.sin, PI = Math.PI, live = new Map(), ease = k => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
  const send = (root, x, y, z, o) => live.set(root, { from: root.position.toArray(), to: [x, y, z], t: 0, d: .75, h: 1.5, hops: 1, ...o });
  return {
    runIn(root, x, y, z, d = 1.3) { root.position.set(x - 12, y, z); root.visible = true; send(root, x, y, z, { d, h: .45, hops: 5, run: 1 }); },
    hopTo(root, x, y, z, d = .75) { send(root, x, y, z, { d }); },
    busy: root => live.has(root),
    tick(dt) { for (const [r, m] of live) { m.t = Math.min(1, m.t + dt / m.d); const k = m.run ? 1 - (1 - m.t) ** 1.7 : ease(m.t);
      r.position.set(mix(m.from[0], m.to[0], k), mix(m.from[1], m.to[1], k) + Math.abs(S(m.t * PI * m.hops)) * m.h, mix(m.from[2], m.to[2], k));
      if (m.t === 1) live.delete(r); } },
    /* q = [x, y, z, ขนาด, หันหน้า]; key = ชื่อที่; cut = ย้ายทันที ใช้เฉพาะตอนจอมืดหรือเริ่มใหม่ */
    seat(root) { const s = { key: null, t: 1, d: .75, n: 1, from: [0, 0, 0, 1, 0], now: [0, 0, 0, 1, 0], get moving() { return s.t < 1; },
      put(key, q, dt, cut) {
        if (cut || s.key === null) s.t = 1; else if (key !== s.key) { s.t = 0; s.from = s.now.slice(); // ไกลมาก (นอกจอ) = เด้งหลายก้าว ใช้เวลานานขึ้น
          const far = Math.hypot(q[0] - s.now[0], q[1] - s.now[1]); s.d = Math.max(.75, far / 15); s.n = far > 7 ? Math.round(far / 4) : 1; } s.key = key;
        s.t = Math.min(1, s.t + dt / s.d); const k = ease(s.t); s.now = q.map((v, i) => mix(s.from[i], v, k));
        s.now[1] += Math.abs(S(s.t * PI * s.n)) * (s.n > 1 ? .8 : 1.3); root.position.set(s.now[0], s.now[1], s.now[2]); root.scale.setScalar(s.now[3]);
        root.rotation.set(0, s.now[4], 0); } };
      return s; }
  };
})();
