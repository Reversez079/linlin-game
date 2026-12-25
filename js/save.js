/* ความคืบหน้าที่เก็บถาวรในเบราว์เซอร์ (localStorage `linlin-progress`): ด่านที่ผ่าน เหรียญ และดาวที่เคยเก็บ
   ดาวสะสมข้ามรอบ: stars[ด่าน] = '0110...' ตามลำดับดาวในฉาก บันทึกทันทีที่เก็บได้ */
const Save = (() => {
  const KEY = 'linlin-progress', MEDAL = ['bronze', 'silver', 'gold'], worlds = { 1: World1 }, zonesOf = { 1: Content.zones };
  let mem = null; // ถ้าเครื่องไม่ให้บันทึก อย่างน้อยจำไว้จนกว่าจะปิดหน้าเกม
  const raw = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const progress = () => { const d = raw(KEY) || mem, r = d && d.v === 1 && Array.isArray(d.passed) ? d : { v: 1, passed: [], medal: {} }; for (const k of ['medal', 'stars']) if (!r[k] || typeof r[k] !== 'object') r[k] = {}; const s = raw('linlin-level1'); if (s && s.done && !r.passed.includes(1)) r.passed.push(1); return r; };
  const write = r => { mem = r; try { localStorage.setItem(KEY, JSON.stringify(r)); } catch (e) { } };
  const own = (lv, r = progress()) => { const n = worlds[lv].stars.length, s = r.stars[lv]; return Array.from({ length: n }, (_, i) => typeof s === 'string' && s.length === n && s[i] === '1'); };
  const zoneAt = (w, s) => { if (w.starZone) return w.starZone(s); let z = w.zones.length - 2; while (z > 0 && s[0] < w.zones[z]) z--; return z; };
  /* รายช่วง: [{ z, name, have, all, left: [ลำดับดาวที่ขาด] }] เฉพาะช่วงที่มีดาว */
  const zones = lv => { const o = own(lv), w = worlds[lv]; return zonesOf[lv].map((name, z) => { const l = w.stars.map((s, i) => i).filter(i => zoneAt(w, w.stars[i]) === z); return { z, name, all: l.length, have: l.filter(i => o[i]).length, left: l.filter(i => !o[i]) }; }).filter(q => q.all); };
  const total = lv => { const o = own(lv), have = o.filter(Boolean).length, all = o.length; return { have, all, pct: Math.floor(have / all * 100) }; };
  return {
    worlds, zonesOf, progress, own, zones, total, has: lv => !!worlds[lv],
    star(lv, list) { const r = progress(), o = own(lv, r); [].concat(list).forEach(i => { if (i < o.length) o[i] = true; }); r.stars[lv] = o.map(v => v ? 1 : 0).join(''); write(r); },
    pass(lv, m) { const r = progress(), isNew = !r.passed.includes(lv); if (isNew) r.passed.push(lv); if (MEDAL.indexOf(m) > MEDAL.indexOf(r.medal[lv])) r.medal[lv] = m; write(r); return isNew; },
    medalOf: n => n === 6 ? 'gold' : n >= 4 ? 'silver' : 'bronze'
  };
})();
