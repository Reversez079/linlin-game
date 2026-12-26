/* ที่เก็บข้อมูลและการส่งต่อระหว่างโหลดหน้าใหม่ (เปลี่ยนด่าน = โหลดหน้าใหม่ ฉากจะได้เริ่มสะอาด)
   ปกติเก็บใน localStorage; โหมดทดสอบของผู้พัฒนา (Boot.dev) และเบราว์เซอร์ที่ไม่ให้เก็บ ใช้กล่องแยกที่ฝากไว้ใน window.name
   จึงไม่แตะดาวและเหรียญจริง และหายไปเมื่อปิดแท็บ */
const Boot = (() => {
  let d = {}; try { if (/^linlin:/.test(window.name)) d = JSON.parse(window.name.slice(7)) || {}; } catch (e) { }
  const works = (() => { try { localStorage.setItem('linlin-try', 1); localStorage.removeItem('linlin-try'); return true; } catch (e) { return false; } })(),
    dev = d.dev && d.dev.box ? d.dev : null, plain = works ? null : d.box || {}, box = dev ? dev.box : plain;
  const pack = more => { window.name = 'linlin:' + JSON.stringify({ dev: api.dev, box: plain, ...more }); },
    keep = () => { if (plain || api.dev) pack(); else if (/^linlin:/.test(window.name)) window.name = ''; };
  const api = { dev, to: d.to || location.hash, hop: !!d.to, keep, go(to) { pack({ to }); location.reload(); },
    get(k) { if (box) return k in box ? box[k] : null; try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { if (box) { box[k] = String(v); keep(); return; } try { localStorage.setItem(k, v); } catch (e) { } },
    del(k) { if (box) { delete box[k]; keep(); return; } try { localStorage.removeItem(k); } catch (e) { } } };
  keep(); return api;
})();
/* ความคืบหน้าที่เก็บถาวรในเบราว์เซอร์ (localStorage `linlin-progress`): ด่านที่ผ่าน เหรียญ และดาวที่เคยเก็บ
   ดาวสะสมข้ามรอบ: stars[ด่าน] = '0110...' ตามลำดับดาวในฉาก บันทึกทันทีที่เก็บได้ */
const Save = (() => {
  const KEY = 'linlin-progress', MEDAL = ['bronze', 'silver', 'gold'], worlds = { 1: World1, 2: World2, 3: World3, 4: World4, 5: World5 },
    texts = { 1: Content, 2: Content2, 3: Content3, 4: Content4, 5: Content5 };
  const STORM = 'linlin-storm', UNDO = 'linlin-undo', PLAY = [KEY, 'linlin-last', 'linlin-trained', STORM, ...Object.keys(worlds).map(k => 'linlin-level' + k)];
  const raw = k => { try { return JSON.parse(Boot.get(k)); } catch (e) { return null; } };
  const progress = () => { const d = raw(KEY), r = d && d.v === 1 && Array.isArray(d.passed) ? d : { v: 1, passed: [], medal: {} };
    for (const k of ['medal', 'stars']) if (!r[k] || typeof r[k] !== 'object') r[k] = {}; const s = raw('linlin-level1');
    if (s && s.done && !r.passed.includes(1)) r.passed.push(1); return r; };
  const write = r => Boot.set(KEY, JSON.stringify(r));
  const own = (lv, r = progress()) => { const n = worlds[lv].stars.length, s = r.stars[lv];
    return Array.from({ length: n }, (_, i) => typeof s === 'string' && s.length === n && s[i] === '1'); };
  const zoneAt = (w, s) => { if (w.zoneAt) return w.zoneAt(...s); let z = w.zones.length - 2; while (z > 0 && s[0] < w.zones[z]) z--; return z; };
  /* รายช่วง: [{ z, name, have, all, left: [ลำดับดาวที่ขาด] }] เฉพาะช่วงที่มีดาว */
  const zones = lv => { const o = own(lv), w = worlds[lv];
    return texts[lv].zones.map((name, z) => { const l = w.stars.map((s, i) => i).filter(i => zoneAt(w, w.stars[i]) === z);
      return { z, name, all: l.length, have: l.filter(i => o[i]).length, left: l.filter(i => !o[i]) }; }).filter(q => q.all); };
  const total = lv => { const o = own(lv), have = o.filter(Boolean).length, all = o.length; return { have, all, pct: Math.floor(have / all * 100) }; };
  return {
    worlds, texts, progress, own, zones, total, has: lv => !!worlds[lv],
    star(lv, list) { const r = progress(), o = own(lv, r); [].concat(list).forEach(i => { if (i < o.length) o[i] = true; });
      r.stars[lv] = o.map(v => v ? 1 : 0).join(''); write(r); },
    pass(lv, m) { const r = progress(), isNew = !r.passed.includes(lv); if (isNew) r.passed.push(lv);
      if (MEDAL.indexOf(m) > MEDAL.indexOf(r.medal[lv])) r.medal[lv] = m; write(r); if (Save.has(lv + 1)) Save.last(lv + 1); return isNew; },
    erase(lv) { Boot.del('linlin-level' + lv); },
    last(lv) { Boot.set('linlin-last', lv); },
    open: lv => !!worlds[lv], // ทุกด่านที่สร้างแล้วเล่นได้ทันที ไม่ต้องผ่านด่านก่อนหน้า (ผู้ใช้กำหนด)
    busy: lv => { const s = raw('linlin-level' + lv); return !!(s && s.v && !s.done); }, // มีเกมค้างไว้
    /* เคยฝึกปุ่มแล้วหรือยัง: ผ่านลานฝึก ผ่านด่านใดด่านหนึ่ง หรือบอกเองว่าเล่นเป็นแล้ว */
    trained(on) { if (on) { Boot.set('linlin-trained', 1); return true; } const v = Boot.get('linlin-trained'), s = raw('linlin-level1');
      return !!v || progress().passed.length > 0 || !!(s && s.q > 6) || Save.busy(2) || Save.busy(3) || Save.busy(4) || Save.busy(5); },
    /* โหมดศึกพายุดาว: เวลาที่อยู่ได้นานที่สุด (วินาที) เปิดเมื่อผ่านด่านใดก็ได้ 1 ด่าน */
    storm() { const s = raw(STORM) || {};
      return { best: s.best > 0 ? s.best : 0, saved: s.saved > 0 ? s.saved : 0, badge: !!s.badge, seen: Array.isArray(s.seen) ? s.seen : [] }; },
    stormPut(o) { Boot.set(STORM, JSON.stringify({ ...Save.storm(), ...o })); },
    stormEnd(sec, n) { const s = Save.storm(), rec = sec > s.best; Save.stormPut({ best: Math.max(sec, s.best), saved: s.saved + n }); return rec; },
    stormOpen: () => progress().passed.length > 0,
    /* ล้างข้อมูลทั้งหมดให้นักเรียนคนใหม่ (ไม่แตะเสียงและการตั้งค่าภาพ); เก็บชุดเดิมไว้ให้เอากลับคืนได้จนกว่าจะเริ่มเล่นใหม่ */
    used: () => PLAY.some(k => k !== 'linlin-last' && Boot.get(k) !== null),
    wipe() { const o = {}; PLAY.forEach(k => { const v = Boot.get(k); if (v !== null) o[k] = v; Boot.del(k); }); Boot.set(UNDO, JSON.stringify(o)); },
    canUndo: () => !!Boot.get(UNDO), forget() { Boot.del(UNDO); },
    undo() { const o = raw(UNDO) || {}; PLAY.forEach(k => { if (typeof o[k] === 'string') Boot.set(k, o[k]); }); Boot.del(UNDO); },
    medalOf: (n, all = 6) => n >= all ? 'gold' : n >= all - 2 ? 'silver' : 'bronze'
  };
})();
/* ด่านที่เปิดอยู่: ตามปลายทางใน Boot.to (มาจากหน้าเลือกด่าน หรือ # ในลิงก์) หรือด่านที่เล่นล่าสุด หรือด่านแรกที่ยังไม่ผ่าน; ครูส่งลิงก์ลงท้าย #lv=2 ให้เข้าด่าน 2 ได้เลย */
const LEVEL = (() => {
  const h = /lv=(\d)/.exec(Boot.to); if (h && Save.open(+h[1])) return +h[1];
  const last = +Boot.get('linlin-last'); if (Save.open(last)) return last;
  let n = 1; const busy = k => !!Boot.get('linlin-level' + k); while (!busy(n) && Save.progress().passed.includes(n) && Save.has(n + 1)) n++; return n;
})(), World = Save.worlds[LEVEL], Lv = Save.texts[LEVEL];
