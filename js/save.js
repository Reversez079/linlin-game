/* ความคืบหน้าที่เก็บถาวรในเบราว์เซอร์ (localStorage `linlin-progress`): ด่านที่ผ่าน เหรียญ และดาวที่เคยเก็บ
   ดาวสะสมข้ามรอบ: stars[ด่าน] = '0110...' ตามลำดับดาวในฉาก บันทึกทันทีที่เก็บได้ */
const Save = (() => {
  const KEY = 'linlin-progress', MEDAL = ['bronze', 'silver', 'gold'], worlds = { 1: World1, 2: World2 }, texts = { 1: Content, 2: Content2 };
  let mem = null; // ถ้าเครื่องไม่ให้บันทึก อย่างน้อยจำไว้จนกว่าจะปิดหน้าเกม
  let known = false; // เบราว์เซอร์ที่ไม่ให้เก็บข้อมูล: อย่างน้อยจำไว้ระหว่างที่หน้านี้เปิดอยู่
  const raw = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const progress = () => { const d = raw(KEY) || mem, r = d && d.v === 1 && Array.isArray(d.passed) ? d : { v: 1, passed: [], medal: {} }; for (const k of ['medal', 'stars']) if (!r[k] || typeof r[k] !== 'object') r[k] = {}; const s = raw('linlin-level1'); if (s && s.done && !r.passed.includes(1)) r.passed.push(1); return r; };
  const write = r => { mem = r; try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { } };
  const own = (lv, r = progress()) => { const n = worlds[lv].stars.length, s = r.stars[lv]; return Array.from({ length: n }, (_, i) => typeof s === 'string' && s.length === n && s[i] === '1'); };
  const zoneAt = (w, s) => { if (w.zoneAt) return w.zoneAt(...s); let z = w.zones.length - 2; while (z > 0 && s[0] < w.zones[z]) z--; return z; };
  /* รายช่วง: [{ z, name, have, all, left: [ลำดับดาวที่ขาด] }] เฉพาะช่วงที่มีดาว */
  const zones = lv => { const o = own(lv), w = worlds[lv]; return texts[lv].zones.map((name, z) => { const l = w.stars.map((s, i) => i).filter(i => zoneAt(w, w.stars[i]) === z); return { z, name, all: l.length, have: l.filter(i => o[i]).length, left: l.filter(i => !o[i]) }; }).filter(q => q.all); };
  const total = lv => { const o = own(lv), have = o.filter(Boolean).length, all = o.length; return { have, all, pct: Math.floor(have / all * 100) }; };
  return {
    worlds, texts, progress, own, zones, total, has: lv => !!worlds[lv],
    star(lv, list) { const r = progress(), o = own(lv, r); [].concat(list).forEach(i => { if (i < o.length) o[i] = true; }); r.stars[lv] = o.map(v => v ? 1 : 0).join(''); write(r); },
    pass(lv, m) { const r = progress(), isNew = !r.passed.includes(lv); if (isNew) r.passed.push(lv); if (MEDAL.indexOf(m) > MEDAL.indexOf(r.medal[lv])) r.medal[lv] = m; write(r); if (Save.has(lv + 1)) Save.last(lv + 1); return isNew; },
    erase(lv) { try { localStorage.removeItem('linlin-level' + lv); } catch (e) { } },
    last(lv) { try { localStorage.setItem('linlin-last', lv); } catch (e) { } },
    open: lv => !!worlds[lv], // ทุกด่านที่สร้างแล้วเล่นได้ทันที ไม่ต้องผ่านด่านก่อนหน้า (ผู้ใช้กำหนด)
    busy: lv => { const s = raw('linlin-level' + lv); return !!(s && s.v && !s.done); }, // มีเกมค้างไว้
    /* เคยฝึกปุ่มแล้วหรือยัง: ผ่านลานฝึก ผ่านด่านใดด่านหนึ่ง หรือบอกเองว่าเล่นเป็นแล้ว */
    trained(on) { if (on) known = true; if (known) { try { localStorage.setItem('linlin-trained', 1); } catch (e) { } return true; } let v = 0; try { v = localStorage.getItem('linlin-trained'); } catch (e) { } const s = raw('linlin-level1'); return !!v || progress().passed.length > 0 || !!(s && s.q > 6) || Save.busy(2); },
    medalOf: n => n === 6 ? 'gold' : n >= 4 ? 'silver' : 'bronze'
  };
})();
/* ด่านที่เปิดอยู่: ตามปลายทางใน # (มาจากหน้าเลือกด่าน) หรือด่านที่เล่นล่าสุด หรือด่านแรกที่ยังไม่ผ่าน; ครูส่งลิงก์ลงท้าย #lv=2 ให้เข้าด่าน 2 ได้เลย */
const LEVEL = (() => {
  const h = /lv=(\d)/.exec(location.hash); if (h && Save.open(+h[1])) return +h[1];
  let last = 0; try { last = +localStorage.getItem('linlin-last'); } catch (e) { } if (Save.open(last)) return last;
  let n = 1; const busy = k => { try { return !!localStorage.getItem('linlin-level' + k); } catch (e) { return false; } }; while (!busy(n) && Save.progress().passed.includes(n) && Save.has(n + 1)) n++; return n;
})(), World = Save.worlds[LEVEL], Lv = Save.texts[LEVEL];
