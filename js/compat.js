/* ทำงานก่อนไฟล์อื่น เขียนด้วยคำสั่งรุ่นเก่าเท่านั้น (ES5): เติมคำสั่งที่เบราว์เซอร์เก่าไม่มี และขึ้นข้อความแทนจอว่างเมื่อเปิดเกมไม่ได้ */
(function () {
  var C = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  // มุมโค้ง: ไม่มีใน iOS ก่อน 16 และ Chrome ก่อน 99
  if (C && !C.roundRect) C.roundRect = function (x, y, w, h, r) {
    var q = typeof r === 'number' ? [r, r, r, r] : r.length === 4 ? r : [r[0], r[0], r[0], r[0]], m = Math.min(Math.abs(w), Math.abs(h)) / 2,
      a = q.map(function (v) { return Math.max(0, Math.min(v, m)); });
    this.moveTo(x + a[0], y); this.arcTo(x + w, y, x + w, y + h, a[1]); this.arcTo(x + w, y + h, x, y + h, a[2]); this.arcTo(x, y + h, x, y, a[3]);
    this.arcTo(x, y, x + w, y, a[0]); this.closePath();
  };
  var TEXT = {
    gl: ['เครื่องนี้แสดงภาพ 3 มิติไม่ได้', 'ปิดแอปหรือแท็บอื่นแล้วลองใหม่ ถ้ายังไม่ได้ ให้อัปเดตเบราว์เซอร์ หรือลองเครื่องอื่น'],
    old: ['เปิดเกมบนเบราว์เซอร์นี้ไม่ได้', 'ให้เปิดลิงก์ด้วย Chrome หรือ Safari และอัปเดตให้เป็นรุ่นล่าสุด'],
    stop: ['เกมสะดุดไป', 'แตะปุ่มด้านล่าง แล้วกด "เล่นต่อ" เพื่อกลับไปที่จุดพักล่าสุด']
  };
  var fail = window.showFail = function (kind) { var e = document.getElementById('fail'); if (!e || !e.hidden) return;
    e.querySelector('b').textContent = TEXT[kind][0]; e.querySelector('span').textContent = TEXT[kind][1]; e.hidden = false;
    e = document.getElementById('boot'); if (e) e.hidden = true; };
  var has3d = function () {
    try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (x) { return false; } };
  var FRAMES = 0; window.beat = function () { FRAMES++; };
  // ก่อนเริ่มเกม: เปิดไม่ได้ทันที / หลังเริ่มแล้ว: ขึ้นเฉพาะเมื่อภาพหยุดเดินจริง
  window.addEventListener('error', function (e) {
    if (!window.STARTED) { fail(has3d() ? 'old' : 'gl'); return; }
    var n = FRAMES; setTimeout(function () { if (n === FRAMES && !document.hidden && !window.SHOT) fail('stop'); }, 1500);
  }, true);
})();
