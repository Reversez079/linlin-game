/* กติกาการบินชุดเดียวของทุกตัวที่ลอยหรือบินได้ (m.fly > 0): แท่นและเนินคือกำแพง
   บินถึงขอบแล้วหยุดหรือหันกลับ ไม่ลอดใต้หรือข้ามแท่นที่อยู่ในระดับที่ตัวเองบิน; ตัวใหม่ในด่านอื่นใช้ได้ทันที */
const Fly = (() => {
  const R = .95, HEAD = 3.7; // R = ครึ่งความกว้างรวมปีก, HEAD = ระดับสูงสุดที่บินถึงจากพื้นที่ยืนอยู่
  /* ช่วง x ที่เข้าไม่ได้ เมื่อบินเหนือพื้นสูง gy (แท่นที่ขึ้นลงคิดจากช่วงที่มันไปถึงทั้งหมด; แท่นเด้งติดพื้นก็นับ เพราะบางตัวบินต่ำหรือกลิ้งตามพื้น) */
  const walls = (world, gy, r = R) => {
    const o = [], add = (a, b) => o.push([a - r, b + r]);
    for (const q of world.pads) { const lo = q.ly ? q.ly[0] - q.ly[1] : q[1], hi = q.ly ? q.ly[0] + q.ly[1] : q[1];
      if ((hi > gy + .6 || q[4] && hi > gy) && lo - .95 < gy + HEAD) add(q[0] - q[2] * 1.15, q[0] + q[2] * 1.15); }
    for (const [a, b, h, low = -99] of world.grounds) if (h > gy + .3 && low < gy + HEAD) add(a - .15, b + .15);
    o.sort((a, b) => a[0] - b[0]);
    return o.reduce((l, w) => { const p = l[l.length - 1]; if (p && w[0] <= p[1]) p[1] = Math.max(p[1], w[1]); else l.push(w); return l; }, []);
  };
  /* บินจาก x เก่าไป x ใหม่ได้ไกลแค่ไหน; ถ้าแท่นเลื่อนเข้ามาทับ ให้หลบออกทางที่ใกล้กว่า */
  const move = (world, gy, from, to, r) => {
    const w = walls(world, gy, r), inside = w.find(([a, b]) => from > a && from < b);
    if (inside) { const out = from - inside[0] < inside[1] - from ? inside[0] : inside[1]; to = from === to ? out : to; from = out; }
    for (const [a, b] of w) { if (from <= a && to > a) to = a; if (from >= b && to < b) to = b; } return to;
  };
  return { walls, move, R, HEAD };
})();
