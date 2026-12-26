/* โหมดทดสอบสำหรับผู้พัฒนา
   ทางเข้า: หน้าตั้งค่า แตะเลขรุ่นล่างสุด 7 ครั้ง แล้วใส่รหัส; ปิดแท็บหรือกด "ออกจากโหมดนี้" แล้วหาย
   ในโค้ดเก็บเฉพาะค่าแฮชของรหัส (LOCK) เปลี่ยนรหัสด้วย `node tools/dev-code.js รหัสใหม่` ห้ามเขียนรหัสจริงไว้ใน repo
   กันเด็กเข้าได้ แต่กันคนที่แก้โค้ดเป็นไม่ได้ เพราะเกมทำงานในเครื่องผู้เล่นทั้งหมด จึงห้ามใส่ความลับไว้ในโหมดนี้
   ดาว เหรียญ และเกมค้างของโหมดนี้อยู่ในกล่องแยก (Boot.dev.box ใน save.js) ไม่ปนกับการเล่นจริง */
const VERSION = '7.7'; // 7.0 = เวอร์ชันเต็ม, 7.1 = ดันลำแสงแบบกดค้าง และเมฆกองเชียร์, 7.2 = เกมเล่นเองไม่สั่นบนจอ 120Hz,
  // 7.3 = บอสด่าน 5 ลานโล่ง และดันแสงไม่กระตุก, 7.4 = ฉากอลังการของบอสไล่ระดับด่าน 1 ถึง 5,
  // 7.5 = เกลียวสายรุ้งและหมัดทองออกให้เห็นเสมอ, 7.6 = ฉากเปิดตัว ปิดรอบ ชนะ ของบอสด่าน 1-4 และวาฬตัวใหญ่ด่าน 5, 7.7 = ภาพปก
const Dev = !window.demo ? null : (() => {
  const LOCK = { salt: 'd59b913f06b5ef59', hash: '5b548ce316b68cfb86e8640a9a42df8e940c49c47b7a59cce77a1fc513eb5007', n: 100000 };
  const D = demo, { P, L, ui, W, mons } = D, $ = i => document.getElementById(i), on = () => !!Boot.dev, opt = () => Boot.dev.opt;

  // ── รหัส: SHA-256 เขียนเอง เพราะ crypto.subtle ใช้ไม่ได้เมื่อเปิดเกมแบบ file:// ในบางเบราว์เซอร์ ──
  const KS = [], H0 = [];
  for (let n = 2; KS.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) p = false;
    if (p) { const f = x => (x - Math.floor(x)) * 4294967296 | 0; if (H0.length < 8) H0.push(f(Math.sqrt(n))); KS.push(f(Math.cbrt(n))); } }
  const sha = m => {
    const N = (m.length + 72) >> 6, b = new Uint8Array(N * 64), v = new DataView(b.buffer), w = new Int32Array(64), h = H0.slice(),
      r = (x, k) => x >>> k | x << 32 - k;
    b.set(m); b[m.length] = 128; v.setUint32(N * 64 - 4, m.length * 8);
    for (let q = 0; q < N; q++) {
      for (let i = 0; i < 64; i++) w[i] = i < 16 ? v.getInt32(q * 64 + i * 4) :
        w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10);
      let [a, c, d, e, f, g, j, k] = h;
      for (let i = 0; i < 64; i++) {
        const t = k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + (f & g ^ ~f & j) + KS[i] + w[i] | 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & c ^ a & d ^ c & d) | 0;
        k = j; j = g; g = f; f = e + t | 0; e = d; d = c; c = a; a = t + u | 0; }
      [a, c, d, e, f, g, j, k].forEach((x, i) => h[i] = h[i] + x | 0); }
    const o = new Uint8Array(32), z = new DataView(o.buffer); h.forEach((x, i) => z.setInt32(i * 4, x)); return o; };
  const bytes = s => new Uint8Array(Array.from(unescape(encodeURIComponent(s)), c => c.charCodeAt(0))),
    hex = a => Array.from(a, x => x.toString(16).padStart(2, '0')).join('');
  const hash = (code, salt, n) => { const s = bytes(salt); let h = sha(bytes(salt + code)); const m = new Uint8Array(32 + s.length); m.set(s, 32);
    for (let i = 1; i < n; i++) { m.set(h); h = sha(m); } return hex(h); };
  // ผิด 5 ครั้งต้องรอ 1 นาที (จำข้ามการโหลดหน้าใหม่)
  const TRY = 'linlin-dev-try',
    tries = v => {
      try { if (v) localStorage.setItem(TRY, JSON.stringify(v)); return JSON.parse(localStorage.getItem(TRY)) || mem; } catch (e) { return mem = v || mem; } };
  let mem = { n: 0, t: 0 };

  // ── หน้าต่างและแผง ──
  const root = document.createElement('div'); root.id = 'dev';
  root.innerHTML = '<canvas id="devView" hidden></canvas><button id="devTag" hidden></button><div id="devPanel" hidden></div><div id="devBar" hidden></div><div id="devBox" role="dialog" aria-modal="true" hidden><div></div></div>';
  document.body.append(root);
  const css = document.createElement('style');
  css.textContent = `#dev{position:fixed;inset:0;top:0;right:0;bottom:0;left:0;z-index:60;pointer-events:none;color:#3d2360}#dev [hidden]{display:none}#dev>*{pointer-events:auto}
#devView{position:absolute;left:0;top:0;pointer-events:none!important}
#devTag{position:absolute;left:14px;bottom:12px;background:#1f1836e6;color:#fff;border-radius:9px;padding:5px 12px;font-size:14px;line-height:1.3;box-shadow:none;text-align:left}
.touch #devTag{bottom:auto;left:auto;top:50px;right:8px;font-size:12px;padding:4px 9px}.touch.devopen #devTag{display:none}
@media(orientation:portrait){.touch #devTag{top:auto;bottom:calc(var(--panel) - 34px)}}
#devPanel{z-index:0;position:absolute;right:14px;top:62px;bottom:14px;width:356px;max-width:calc(100vw - 16px);height:max-content;max-height:calc(100% - 76px);overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;background:#1f1836f2;color:#fff;border-radius:18px;padding:12px 14px;font-size:15px;line-height:1.35}
.touch #devPanel{right:8px;top:54px;max-height:calc(100% - 62px);width:330px}
#devPanel h4{font-weight:500;font-size:14px;color:#c9b8ff;margin:10px 0 5px}#devPanel h4:first-child{margin-top:0}
#devPanel div{display:flex;flex-wrap:wrap;gap:6px}
#devPanel .ln{align-items:center;flex-wrap:nowrap;width:100%}#devPanel .ln span{color:#c9b8ff;font-size:14px;flex:0 0 88px}#devPanel .ln button{flex:1;padding:7px 4px;white-space:nowrap}
#devPanel .tb{width:100%;border-top:1px solid #51427f;padding-top:8px}#devPanel .tb button{flex:1}
#devBar{position:absolute;left:14px;bottom:50px;display:flex;gap:6px;background:#1f1836e6;border-radius:12px;padding:6px}
.touch #devBar{bottom:auto;left:auto;top:80px;right:8px}@media(orientation:portrait){.touch #devBar{top:auto;right:auto;left:8px;bottom:calc(var(--panel) - 80px)}}
#devPanel button,#devBar button{background:#3a2f5e;color:#fff;border-radius:9px;padding:6px 11px;font-size:15px;box-shadow:none}#devPanel button:active,#devBar button:active{transform:none}
#devPanel button:hover{background:#51427f}#devPanel button[aria-pressed=true],#devBar button[aria-pressed=true]{background:#1b8a4c}#devPanel .y,#devBar .y{background:#ffd23f;color:#3d2360}
#devPanel .hd{position:sticky;top:-12px;margin:-12px -14px 0;padding:12px 14px 8px;background:#1f1836;z-index:1}
#devPanel p{margin:9px 0 0;background:#3a2f5e;border-radius:9px;padding:7px 11px;overflow-wrap:anywhere}#devPanel p.bad{background:#8c2340}
#devPanel p.good{background:#1b6f40}
#devBox{position:absolute;top:0;right:0;bottom:0;left:0;background:#36225ecc;display:flex;padding:14px;overflow:auto;touch-action:pan-y}
#devBox>div{margin:auto;background:#fff;border-radius:26px;padding:24px 30px;width:min(470px,100%);text-align:center;box-shadow:0 8px 0 #b9a4e6}
#devBox>.w{width:min(860px,100%);text-align:left}#devBox h2{font-size:27px;font-weight:500;color:#5b2fb0}
#devBox h3{font-size:19px;font-weight:500;color:#5b2fb0;margin:18px 0 6px}#devBox p{font-size:17px;margin:6px 0 14px}
#devBox .e{color:#a3163f;min-height:26px;margin:0 0 10px}
#devBox input,#devBox textarea{width:100%;box-sizing:border-box;font:inherit;border:3px solid #cbbaf0;border-radius:14px;padding:9px 14px;font-size:18px;color:#3d2360;background:#fff;-webkit-user-select:text;user-select:text}
#devBox input{text-align:center;font-size:26px;letter-spacing:6px}
#devBox .go{background:#e8337a;color:#fff;font-size:20px;padding:10px 36px;box-shadow:0 5px 0 #9c1b4d}
#devBox .r{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:14px;align-items:center}
#devBox .no{background:#f1eaff;color:#5b2fb0;box-shadow:0 4px 0 #cbbaf0;font-size:17px;padding:9px 20px}
#devBox pre{font:inherit;font-size:16px;line-height:1.6;background:#f3edff;border-radius:14px;padding:10px 16px;text-align:left;white-space:pre-wrap;margin:0 0 12px;-webkit-user-select:text;user-select:text}
#devBox .hd{display:flex;justify-content:space-between;align-items:center;gap:12px;position:sticky;top:-14px;background:#fff;padding:6px 0;z-index:1}
#devBox ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
#devBox li{background:#f3edff;border-radius:12px;padding:8px 13px;font-size:16px;line-height:1.45}#devBox li small{display:block;color:#6f5a92;font-size:14px}
#devBox li.a{background:#fff0f4;box-shadow:inset 0 0 0 2px #e8557f}#devBox .t{display:flex;flex-wrap:wrap;gap:8px}
#devBox .t button{background:#f1eaff;color:#5b2fb0;box-shadow:0 3px 0 #cbbaf0;font-size:16px;padding:7px 14px}
#devBox .t [aria-pressed=true]{background:#7a4fd0;color:#fff}
#ver{display:block;margin:12px auto 0;background:none;box-shadow:none;color:#9d8fb5;font-size:14px;padding:4px 14px}#ver:active{transform:none}
@media(max-width:520px){#devBox>div{padding:18px 16px}}`;
  document.head.append(css);
  const box = $('devBox'), sheet = box.firstChild, tag = $('devTag'), panel = $('devPanel'), bar = $('devBar'), view = $('devView'); let msg = null;
  const open = (html, wide) => { sheet.className = wide ? 'w' : ''; sheet.innerHTML = html; box.hidden = false; box.scrollTop = 0; D.hold = true;
    D.keys.clear(); D.press.clear(); const f = sheet.querySelector('input,textarea') || sheet.querySelector('button'); if (f) f.focus(); },
    close = () => { box.hidden = true; D.hold = paused; D.song = null; };
  // ระหว่างเปิดหน้าต่างนี้ ปุ่มที่กดต้องไม่ไปถึงเกม (เช่น พิมพ์ M แล้วเสียงปิด) ไม่ว่าโฟกัสอยู่ที่ไหน
  addEventListener('keydown', e => { if (box.hidden) return; e.stopPropagation(); if (e.key === 'Escape') close(); }, true);

  // ── ทางเข้า ──
  const ask = () => {
    open('<h2>สำหรับผู้พัฒนา</h2><p>ใส่รหัสเพื่อเข้าโหมดทดสอบ</p><form><input type="password" autocomplete="off" aria-label="รหัส"><p class="e" role="alert"></p><div class="r"><button class="go">เข้า</button><button class="no" type="button" data-do="close">ปิด</button></div></form>');
    sheet.querySelector('form').onsubmit = e => { e.preventDefault();
      const f = sheet.querySelector('input'), say = s => { sheet.querySelector('.e').textContent = s; }, t = tries(),
        left = Math.ceil((t.t + 60000 - Date.now()) / 1000);
      if (t.n >= 5 && left > 0) { say(`ผิดครบ 5 ครั้ง รออีก ${left} วินาที`); return; } if (!f.value) return; const n = t.n >= 5 ? 0 : t.n; say('กำลังตรวจ...');
      setTimeout(() => {
        if (hash(f.value, LOCK.salt, LOCK.n) === LOCK.hash) { tries({ n: 0, t: 0 }); Boot.dev = { box: { 'linlin-trained': '1' }, opt: {} };
          Boot.go('lv=' + LEVEL); } else { tries({ n: n + 1, t: Date.now() }); f.value = '';
          say(n + 1 >= 5 ? 'ผิดครบ 5 ครั้ง รอ 1 นาที' : `รหัสไม่ถูก ลองได้อีก ${4 - n} ครั้ง`); f.focus(); } },
        30); }; };
  let taps = 0, tapT = 0; $('ver').textContent = 'รุ่นเต็ม ' + VERSION;
  $('ver').onclick = () => { const t = Date.now(); taps = t - tapT < 1500 ? taps + 1 : 1; tapT = t; if (taps >= 7) { taps = 0; if (!on()) ask(); } };

  // ── ไปที่ช่วงไหนก็ได้: สร้างเกมที่เล่นค้างไว้ตรงนั้น แล้วโหลดหน้าใหม่แบบเดียวกับ "เล่นต่อ" ──
  // [ชื่อ, จุดพัก, ลำดับภารกิจ, รอบบอส, x, y, จบด่าน]; ไม่มีจุดพัก = เริ่มด่านใหม่
  const A2 = World2.AT, A3 = World3.AT, A5 = World5.AT,
    boss = (cp, q, x, y) => [[1, 0], [2, 1], [3, 2]].map(([n, r]) => ['บอส ' + n, cp, q, r, x, y]).concat([['จบด่าน', cp, q, 2, x + 3, y, 1]]);
  const SPOTS = { 1: [['ลานฝึก'], ['ทุ่งผลึก', 1, 8], ['กระดานโหวต', 2, 9], ['หมู่บ้าน', 3, 10], ['กระดานข่าว', 5, 11, 0, 179, 0], ...boss(6, 12, 202.6, 0)],
    2: [['ประตูเมือง'], ['ถนนลูกกวาด', 1, 2], ['ต่อแชท', 1, 3, 0, A2.order - 7, 0], ['แม่น้ำ', 2, 5], ['ลานหน้ากาก', 3, 7, 0, A2.plaza - 7.6, 27],
      ...boss(4, 8, A2.boss - 14.4, World2.PEAK)],
    3: [['ท่าเรือ'], ['สะพานฟอง', 1, 1], ['หอจดหมาย', 1, 2, 0, A3.post - 7, 0], ['ดำน้ำ', 2, 3], ['ใต้ทะเลสาบ', 3, 4],
      ['คัดจดหมาย', 3, 4, 0, A3.sort - 7.4, World3.DEEP], ['ลำฟอง', 3, 5, 0, A3.rise - 2.4, World3.DEEP],
      ...boss(4, 6, 148, 0)],
    4: [['ปากถ้ำ'], ['โถงผลึก', 1, 2], ['ห้องกุญแจ', 2, 2], ['ห้องสายส่ง', 3, 2], ['ห้องภาพผลึก', 4, 2], ...boss(5, 3, World4.AT.arena - 1, 0)],
    5: [['ท่าเรือเมฆ'], ['ไปรษณีย์', 1, 2], ['หอภาพ', 2, 4], ['หอข่าวลือ', 3, 6], ['ยอดหอ', 4, 7], ...boss(5, 8, A5.arena - .6, World5.PEAK)] },
    LAST = { 1: 12, 2: 8, 3: 6, 4: 3, 5: 8 },
    // ให้เกมเล่นเองต่อจากช่วงนั้น: ชื่อท่าของบอตที่เริ่ม เรียงตาม SPOTS (บอสและจบด่านเริ่มที่ท่า boss)
    SELF = { 1: ['train', 'field', 'machine', 'village', 'toGate'], 2: ['town', 'road', 'order', 'river', 'masks'],
      3: ['dock', 'bridge', 'mail', 'dive', 'deep', 'sort', 'rise'], 4: ['mouth', 'cross', 'key', 'wire', 'pic'],
        5: ['dock', 'post', 'photo', 'tower', 'truth'] };
  const small = () => document.body.classList.contains('touch'); // จอเล็ก: ซ่อนแผงให้เองหลังเลือก
  function goTo(lv, i) {
    if (small()) opt().hide = true;
    const [, cp, q, round = 0, x, y, end] = SPOTS[lv][i], w = Save.worlds[lv], far = (x, y) => w.path ? w.path(x, y) : x; Boot.dev.at = null;
    if (opt().self && !end) Boot.dev.auto = { i }; else delete Boot.dev.auto;
    if (cp === undefined) { Save.erase(lv); Boot.go(`lv=${lv}&new`); return; }
    const [cx, cy = 0] = [].concat(w.cps[cp]), s = far(x === undefined ? cx : x, y === undefined ? cy : y), last = q === LAST[lv];
    Boot.set('linlin-level' + lv,
      JSON.stringify({ v: lv === 1 ? 5 : 1, cp, q, round,
        score: Array.from({ length: lv === 3 ? 5 : 6 },
          (_, k) => end || last && k < (lv === 3 ? 2 : 3) + round || lv === 4 && k < cp - 2 || lv === 5 && k < (q > 7 ? 3 : q > 5 ? 2 : q > 3 ? 1 : 0) ? 1 :
            null),
        masks: last || lv === 3 && q === 5 ? 3 : 0, gems: q > (lv === 1 ? 8 : 2) ? [1, 1, 1] : [], used: [],
          rooms: [0, 1, 2].map(k => lv === 4 && (last || k < cp - 2) ? 2 : 0),
          pure: w.mons.map(m => far(m[1], m[4] || 0) < s ? 1 : 0) }));
    if (x !== undefined) Boot.dev.at = [x, y, end]; Boot.go(`lv=${lv}&go`);
  }
  const arrive = () => { const a = Boot.dev.at; if (!a) return; Boot.dev.at = null; P.x = P.safe = a[0]; P.y = P.safeY = World.topOf(a[0], a[1]);
    if (a[2]) Object.assign(L.boss, { phase: 'end', round: 3, hp: 0, st: 'pure', t: .5 }); };
  const noFoes = () => { mons.forEach(m => { if (!m.extra) m.st = 'pure'; }); L.onPure(); };

  // ── เกมเล่นเองให้ดู (bot.js, bot2.js): เดินเกมทีละ 1/60 วินาทีเท่ากันทุกเครื่อง ──
  let auto = null, paused = false; const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const stopAuto = (text, kind) => { if (!auto) return; auto = null; D.drive = null; D.hold = paused = false; D.keys.clear();
    msg = text ? { text, kind } : null;
    if (text) opt().hide = false; draw(); };
  function startAuto(i = 0) {
    const B = [Bot, Bot2, Bot3, Bot4, Bot5][LEVEL - 1], from = SELF[LEVEL][i] || 'boss', it = (function* () {
      // เริ่มที่บอส: เดินเข้าลานก่อน
      if (from === 'boss') {
        yield* Bot.gen.run(1100, () => { const ph = L.boss.phase; if (ph === 'wait') Bot.steer(P.x + 5); else D.keys.clear(); // intro = ฉากเปิดตัว
        return !['wait', 'intro'].includes(ph) || ui.talking; }); D.keys.clear();
        yield* Bot.gen.read(); }
      for (const k of B.order.slice(B.order.indexOf(from))) yield* B.gen.parts[k](); })(); Bot.wait = 70;
    auto = { t: 0, acc: 0, lost: 0, hp: P.hp }; msg = { text: `เกมกำลังเล่นเองจาก${SPOTS[LEVEL][i][0]}` }; draw();
    // คืนเวลาที่เดินไปจริง ให้กล้องใน app.js เดินเท่ากัน; .003 = เผื่อจอ 60Hz ที่เวลาแกว่งนิดเดียว ไม่ให้เว้นเฟรม
    D.drive = dt => { auto.acc += dt; let n = 0;
      while (auto && auto.acc >= 1 / 60 - .003) { auto.acc -= 1 / 60; n++; let r;
        try { r = it.next(); } catch (e) { stopAuto(`หยุดที่ ${mmss(auto.t)}: ${e.message}`, 'bad'); return; }
        if (r.done) { stopAuto(`เล่นจบด่าน ${LEVEL} ได้ ใช้เวลา ${mmss(auto.t)} นาที เสียหัวใจ ${auto.lost} ดวง`, 'good'); return; }
        D.step(1 / 60, 1000 + (auto.t += 1 / 60)); if (P.hp < auto.hp) auto.lost += auto.hp - P.hp; auto.hp = P.hp; } return n / 60; };
  }

  // ── ศึกพายุดาว: เริ่มที่นาทีไหนก็ได้ ได้พลังราว ๆ ที่ควรมีตอนนั้น; ให้บอต (bot6.js) เล่นเองได้ ──
  const MIN = [0, 1, 3, 5, 8], GAIN = ['horn', 'orbit', 'ray', 'tail', 'jet', 'bolt', 'goo', 'life', 'magnet', 'fast'];
  function goStorm(m) { if (small()) opt().hide = true; stopAuto(); D.toStorm(); const S = D.storm, n = Math.min(30, m * 5); S.st.t = m * 60;
    S.st.tip = m ? '' : S.st.tip;
    S.st.chief = m < 1.5 ? 0 : m < 3.5 ? 1 : 2 + Math.max(0, Math.ceil((m - 5.5) / 2)); S.st.lv = 1 + n;
    GAIN.forEach((k, i) => { const v = Math.floor(n / 10) + (i < n % 10 ? 1 : 0); if (v) S.give(k, v); });
    msg = null; if (opt().self) { const think = Bot6.make(1); auto = { t: 0, lost: 0, storm: 1 }; msg = { text: `เกมกำลังเล่นศึกพายุดาวเองจากนาทีที่ ${m}` };
      D.drive = dt => { if (S.st.done) { stopAuto(`จบรอบ อยู่ได้ถึง ${mmss(S.st.t)} นาที ช่วยแล้ว ${S.st.saved} ตัว`, 'good'); return; } auto.t += dt;
        think(dt); }; }
    draw(); }

  // ── กรอบชน: วาดบนผ้าใบที่ทับเกมไว้ ใช้ตัวเลขเดียวกับฟิสิกส์ใน app.js ──
  const LEGEND = [['#4dff9a', 'ลิ่นลิ่น'], ['#5fd8ff', 'พื้นและแท่น'], ['#ff5a72', 'ศัตรูและอันตราย'], ['#ffd23f', 'เป้าที่ฟาดได้'],
    ['#ff9cf0', 'ของที่เก็บได้']];
  function paint() {
    const s = $('stage'), w = s.clientWidth, h = s.clientHeight, show = on() && D.mode === 'play' && !ui.screen && (opt().box || opt().ans);
    view.hidden = !show; if (!show) return; if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
    const c = view.getContext('2d'), pt = D.project; c.clearRect(0, 0, w, h); c.lineWidth = 2; c.font = '500 14px Mitr, sans-serif'; c.textAlign = 'left';
    const rect = (a, y0, b, y1, col, dash) => {
      if (Math.abs((a + b) / 2 - P.x) > 26 + (b - a) / 2 || Math.min(Math.abs(y0 - P.y), Math.abs(y1 - P.y)) > 14 && (y0 > P.y || y1 < P.y)) return;
      const [x0, q0] = pt(a, y1, 0), [x1, q1] = pt(b, y0, 0); c.strokeStyle = col; c.setLineDash(dash ? [6, 5] : []); c.strokeRect(x0, q0, x1 - x0, q1 - q0);
      if (!dash) { c.globalAlpha = .14; c.fillStyle = col; c.fillRect(x0, q0, x1 - x0, q1 - q0); c.globalAlpha = 1; } },
      ring = (x, y, r, col) => { if (Math.abs(x - P.x) > 26 || Math.abs(y - P.y) > 14) return; const [a, b] = pt(x, y, 0), [d] = pt(x + r, y, 0);
        c.strokeStyle = col; c.setLineDash([]); c.beginPath(); c.arc(a, b, Math.abs(d - a), 0, 7); c.stroke(); };
    if (opt().box) {
      const [me, land, bad, hit, get] = LEGEND.map(l => l[0]); World.grounds.forEach(([a, b, t, low = t - 5]) => rect(a, Math.max(low, t - 9), b, t, land));
      World.pads.forEach(q => { if (!q.off) rect(q[0] - q[2], q[1] - .18, q[0] + q[2], q[1], land); });
      World.gaps.forEach(([a, b, t = 0]) => rect(a, t - 3, b, t - 1.3, bad, 1));
      W.gates.forEach(g => { if (!g.open) rect(g.x - .1, (g.y || 0), g.x + .1, (g.y || 0) + 4.5, bad); });
      W.beds.forEach(b => rect(b.x - b.w - .3, 0, b.x + b.w + .3, 1.4, b.hot ? bad : '#ffffff', !b.hot));
      W.winds.forEach(q => rect(q.x - q.r, q.y0, q.x + q.r, q.y1, '#ffffff', 1));
      mons.forEach(m => { if (!m.root.visible || m.st === 'pure') return; const y = World.topOf(m.x, m.y0); rect(m.lo, y, m.hi, y + .1, bad, 1);
        rect(m.x - .8, y + (m.fly ? m.alt : 0), m.x + .8, y + (m.fly ? m.alt : 0) + 1.5, bad); });
      D.waves.forEach(q => rect(q.x - .5, q.gy, q.x + .5, q.gy + .65, bad));
      (L.boss.shots || []).forEach(q => { const g = q.g.position; rect(g.x - .62, g.y - (q.kind === 'wave' ? 0 : .5), g.x + .62, g.y + .75, bad); });
      L.targets.forEach(g => { if (g.on()) rect(g.x - g.r, g.y - 1, g.x + g.r, g.y + 1.6, hit, 1); });
      W.stars.forEach(q => { if (q.visible && !q.own) ring(q.position.x, q.position.y, .85, get); });
      W.heals.forEach(q => { if (q.visible) ring(q.position.x, q.position.y, 1, get); }); L.gems.forEach(g => { if (!g.got) ring(g.x, g.y, 1.35, get); });
      (W.hooks || []).forEach(q => { if (!W.calm) rect(q.x - .5, q.tip, q.x + .3, World3.CEIL, bad); });
      (W.urchins || []).forEach(q => rect(q.x - .7, World3.DEEP, q.x + .7, q.y, bad));
      rect(P.x - .6, P.y, P.x + .6, P.y + 1.5, me); ring(P.x, P.y + .8, .06, me); const x0 = 14, y0 = h - 52 - LEGEND.length * 19;
      if (!document.body.classList.contains('touch')) LEGEND.forEach(([col, name], i) => { c.fillStyle = '#1f1836d9'; c.fillRect(x0, y0 + i * 19, 130, 19);
        c.fillStyle = col; c.fillRect(x0 + 6, y0 + 5 + i * 19, 9, 9); c.fillStyle = '#ffffff'; c.fillText(name, x0 + 22, y0 + 14 + i * 19); });
    }
    const mark = (gx, gy, gz) => { const [x, y] = pt(gx, gy, gz), t = 'คำตอบ'; c.font = '500 17px Mitr, sans-serif'; c.textAlign = 'center';
      const m = c.measureText(t).width / 2 + 12;
      c.setLineDash([]); c.fillStyle = '#1b8a4c'; c.beginPath(); c.roundRect(x - m, y - 15, m * 2, 28, 14); c.fill(); c.fillStyle = '#ffffff';
      c.fillText(t, x, y + 5); };
    if (opt().ans && L.answer) { const a = L.answer(); if (a) mark(...a); return; }
    if (opt().ans && L.wave && !L.wave.lock) { const b = L.bubbles.find(b => b.on && (L.wave.order ? b.id === L.orderN : b.bad));
      if (b) { const g = b.g.position; mark(g.x - 1.15, g.y + 4.5, g.z); } }
    if (opt().ans && L.tower && L.tower.on && !L.tower.lock) { const p = L.plates[L.tower.f].find(p => !p.bad); mark(p.x, p.y + .5, 0); }
  }

  // ── จดปัญหา ──
  const ST = { idle: 'ยืน', run: 'กำลังเดิน', jump: 'กำลังกระโดด', fall: 'กำลังตก', glide: 'กำลังร่อน', dodge: 'กำลังกลิ้ง', hurt: 'โดนตี', shoot: 'กำลังยิง',
    charge: 'กำลังชาร์จ', win: 'ดีใจ' };
  // เฟรมตก = เฟรมที่นานกว่าปกติของจอนั้นเกิน 1.6 เท่า นับใน 5 วินาทีล่าสุด
  const times = [], drops = () => { const s = times.slice().sort((a, b) => a - b), m = s[s.length >> 1] || 1; return s.filter(v => v > m * 1.6).length; },
    sharp = () => ['ภาพคมสุด', 'ลดความคม', 'ลดความคมและปิดเงา'][D.low], load = () => `${Math.round(fps)} เฟรม · ตก ${drops()}`;
  let span = 0, fps = 60, fault = ''; addEventListener('error', e => { fault = String(e.message || '').slice(0, 160); });
  const where = () => { if (D.mode === 'storm') return `ศึกพายุดาว ${mmss(D.storm.st.t)}`;
    const z = World.zoneAt ? World.zoneAt(P.x, P.y) : Math.max(0, World.zones.findIndex((a, i) => P.x < World.zones[i + 1]));
    return `ด่าน ${LEVEL} ${Save.texts[LEVEL].zones[z] || ''}`; },
    spot = () => D.mode === 'storm' ? `ศัตรู ${D.storm.E.length}` : `x ${P.x.toFixed(1)} y ${P.y.toFixed(1)}`;
  const gear = () => {
    const u = navigator.userAgent, m = u.match(/(Edg|OPR|SamsungBrowser|CriOS|FxiOS|Firefox|Chrome|Version)\/(\d+)/) || [],
      name = { Edg: 'Edge', OPR: 'Opera', SamsungBrowser: 'Samsung', CriOS: 'Chrome', FxiOS: 'Firefox', Version: 'Safari' }[m[1]] || m[1] || 'เบราว์เซอร์อื่น',
      os = /iPhone|iPad/.test(u) || /Mac/.test(u) && navigator.maxTouchPoints > 1 ? 'iPhone/iPad' :
        /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /CrOS/.test(u) ? 'Chromebook' : 'Linux',
      e = document.documentElement;
    return `${/Line\//.test(u) ? 'LINE ' : /FBAN|FBAV|Messenger/.test(u) ? 'Messenger ' : ''}${navigator.brave ? 'Brave' : name} ${m[2] || ''} บน ${os} · จอ ${e.clientWidth}×${e.clientHeight}${document.body.classList.contains('touch') ? ' (นิ้ว)' : ''}`; };
  function report() {
    const q = L.quests[L.q], o = opt(), used = [...CHEAT, ...SEE].filter(([k]) => o[k]).map(c => c[1]),
      info = [`${where()} · ${spot()}`,
        D.mode === 'storm' ? `หัวใจ ${D.storm.P.hp} · เลเวล ${D.storm.st.lv} · พลัง ${Object.entries(D.storm.pw).map(([k, v]) => k + v.lv).join(' ')}` :
          `หัวใจ ${P.hp} · ${ST[P.st] || 'กำลังฟาด'}${P.st === 'run' ? P.face > 0 ? 'ขวา' : 'ซ้าย' : ''} · ภารกิจ ${q ? q.id : 'จบแล้ว'} · ${Math.round(fps)} เฟรมต่อวินาที`,
        `เฟรมตก ${drops()} ครั้งใน 5 วินาที · ${sharp()} · ความเร็ว ${opt().pace || 1} เท่า · ${auto ? 'เกมเล่นเองอยู่' : 'คนเล่น'}`,
        `${gear()} · รุ่น ${VERSION}`, ...used.length ? ['ตัวช่วยที่เปิด: ' + used.join(', ')] : [],
        ...msg && msg.kind === 'bad' ? ['เกมเล่นเอง: ' + msg.text] : [], ...fault ? ['ข้อผิดพลาด: ' + fault] : []].join('\n');
    open('<h2>จดปัญหา</h2><p>เกมกรอกให้แล้ว พิมพ์อาการ แล้วคัดลอกไปวางในแชทกับ Claude</p><pre></pre><textarea rows="3" aria-label="อาการ" placeholder="อาการ เช่น กระโดดแล้วทะลุแท่น"></textarea><p class="e" role="status"></p><div class="r"><button class="go" data-do="copy">คัดลอก</button><button class="no" data-do="close">ปิด</button></div>');
    sheet.querySelector('pre').textContent = info;
  }
  const copy = () => {
    const pre = sheet.querySelector('pre'), text = `${pre.textContent}\nอาการ: ${sheet.querySelector('textarea').value.trim() || '-'}`,
      say = s => { sheet.querySelector('.e').textContent = s; },
      old = () => { const t = document.createElement('textarea'); t.value = text; sheet.append(t); t.select(); let ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { } t.remove();
        if (ok) say('คัดลอกแล้ว ไปวางในแชทได้เลย'); else { pre.textContent = text; const r = document.createRange(); r.selectNodeContents(pre);
          const g = getSelection(); g.removeAllRanges(); g.addRange(r); say('เครื่องนี้คัดลอกให้ไม่ได้ เลือกข้อความไว้ให้แล้ว กดคัดลอกเองได้เลย'); } };
    if (navigator.clipboard &&
      navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => say('คัดลอกแล้ว ไปวางในแชทได้เลย'), old); else old(); };

  // ── โจทย์ทั้งหมด เพลงและเสียง ──
  const top = t => `<div class="hd"><h2>${t}</h2><button class="no" data-do="close">ปิด</button></div>`,
    tx = s => s.replace(/\*(.+?)\*/g, '<u>$1</u>').replace(/\|/g, ' '),
    li = (a, b, ans) => `<li${ans ? ' class="a"' : ''}>${a}${b ? `<small>${b}</small>` : ''}</li>`, ul = l => `<ul>${l.join('')}</ul>`;
  const texts = () => { const C = Content, Q = Content2, R = Content3, Y = Content4, at = ['ลานหน้ากาก', 'บอส'];
    open(top('โจทย์ทั้งหมด') + '<p>กรอบสีชมพูคือคำตอบ คำที่ขีดเส้นใต้คือคำสำคัญ</p><h3>ด่าน 1 ใบประกาศที่ไม่เหมาะสม</h3>' +
      C.types.map((t, i) => `<p><b>${t.ask}</b> ${t.full}</p>` + ul(C.bad[i].map((s, k) => li(tx(s), k < 2 ? 'กระดานข่าว' : 'บอส', 1)))).join('') +
      '<h3>ด่าน 1 ใบประกาศที่เหมาะสม</h3>' +
      ul(C.ok.map(([s, w], k) => li(tx(s), `${k < 6 ? 'กระดานข่าว' : 'บอส'}: ${w}`))) +
      '<h3>ด่าน 2 ต่อแชทของน้องมาร์ช</h3>' +
      ul(Q.parts.map((p, i) => li(tx(p.text), `${i + 1} ${Q.steps[i]}${Q.order.ask[i] ? `<br>${Q.order.ask[i]}` : ''}`, i))) +
      Q.types.map((t, i) => `<h3>ด่าน 2 ${t.ask}</h3>` +
        Q.asks[i].map((p, k) => p.map((q, n) => `<p>${at[k]} ชุดที่ ${n + 1}</p>` +
          ul([li(tx(q.a[1]), q.a[0], 1), ...q.no.map(([by, s, w]) => li(tx(s), `${by}: ${w}`))])).join('')).join('')).join('') +
      '<h3>ด่าน 3 หอจดหมาย (กรอบสีชมพูคือใบปลอม)</h3>' +
      R.tower.floors.map((f, i) => ul(f.sets.flatMap((s, k) => [li(tx(s.bad), `ชั้น ${i + 1} ชุดที่ ${k + 1} ${f.tag}: ${s.why}`, 1),
        li(tx(s.ok), `ชั้น ${i + 1} ชุดที่ ${k + 1} ปลอดภัย`)]))).join('') +
      R.types.map((t, i) => `<h3>ด่าน 3 ${t.ask}</h3>` + R.asks[i].map((p, k) => p.map((q, n) => `<p>${['คัดจดหมาย', 'บอส'][k]} ชุดที่ ${n + 1}</p>` +
        ul([q.a, ...q.no].map(([c, by, s, w]) => li(tx(s), `${R.channels[c]} · ${by}${w ? `: ${w}` : ''}`, !w)))).join('')).join('')).join('') +
      '<h3>ด่าน 4 แบบนี้เรียกว่าอะไร</h3>' +
        Y.asks.map((p, i) => p.map((q, n) => `<p>${tx(q.text)}</p>` + ul([li(Y.acts[i].name, `${i < 3 ? 'โถงผลึก' : 'บอส'} ชุดที่ ${n + 1}`, 1),
        ...q.no.map(k => li(Y.acts[k].name))])).join('')).join('') +
      '<h3>ด่าน 5 หอภาพ (กรอบสีชมพูคือรูปที่ต้องหยุด)</h3>' +
        ul(Content5.photo.list.map(q => li(tx(q.cap), q.ok ? 'ปล่อยผ่านได้' : 'ถูกแต่งให้น่าอาย', !q.ok))) +
      Content5.truth.sets.map((s, n) => `<h3>ด่าน 5 ข่าวไหนส่งต่อได้ ชุดที่ ${n + 1}</h3>` +
        ul([li(tx(s.a[1]), s.a[0], 1), ...s.no.map(([by, t, w]) => li(tx(t), `${by}: ${w}`))])).join('') +
      `<h3>ด่าน 5 บอส ${Content5.askPal}</h3>` +
        Content5.asks.map((p, i) => ul(p.map((q, n) => li(tx(q.text), `${Content5.pals[i].name} (${Content5.pals[i].who}) ชุดที่ ${n + 1}`, 1)))).join(''),
      1); };
  const FXN = { zap: 'สายฟ้า', step: 'เดิน', jump: 'กระโดด', djump: 'กระโดดซ้ำ', glide: 'ร่อน', land: 'ลงพื้น', slash1: 'ฟาด 1', slash2: 'ฟาด 2',
    slash3: 'ฟาด 3',
    slam: 'กระแทกพื้น', charge: 'ชาร์จ', ready: 'ชาร์จเต็ม', shoot: 'ยิงดาว', roll: 'กลิ้ง', perfect: 'หลบพอดี', hurt: 'โดนตี', faint: 'หมดแรง',
    splash: 'ตกน้ำ', spawn: 'เกิดใหม่', hit: 'ตีโดน', star: 'เก็บดาว', gem: 'เก็บชิ้นส่วน', heal: 'ได้หัวใจ', bounce: 'เด้ง', checkpoint: 'จุดพัก', wind: 'ลม',
    spike: 'หนามยื่น', gate: 'ประตูเปิด', bridge: 'สะพานขึ้น', quest: 'ภารกิจสำเร็จ', warn: 'เตือน', horn: 'โทรโข่ง', buzz: 'โฉบ', swing: 'เหวี่ยง',
      pop: 'ฟองแตก', geyser: 'น้ำพุ', purify: 'หายคำสาป',
    press: 'กดปุ่มแดง', stamp: 'ประทับตรา', crumple: 'ขยำกระดาษ', turn1: 'แสงสะท้อน 1', turn2: 'แสงสะท้อน 2', turn3: 'แสงสะท้อน 3', turn4: 'แสงสะท้อน 4',
      turn5: 'แสงสะท้อน 5', turn6: 'แสงสะท้อน 6',
    right: 'ตอบถูก', wrong: 'ตอบผิด', spread: 'ถูกแชร์ต่อ', curse: 'โดนคำสาป', bars: 'กราฟขึ้น',
    wave: 'คลื่นบอส', drop: 'ดอกตูมตก', thud: 'ตกกระแทก', block: 'โล่กัน', shatter: 'เกราะแตก', stun: 'มึน', laugh: 'บอสหัวเราะ', king: 'บอสโดนตี',
    click: 'กดปุ่ม', talk: 'บทพูด', page: 'เปิดหน้า', locked: 'ยังล็อก', unlock: 'ปลดล็อก', fanfare: 'ฉลอง' };
  const music = () => open(top('เพลงและเสียง') +
    `<p class="e" role="status">${Sound.set.mute ? 'ตอนนี้ปิดเสียงอยู่ กด M หรือเปิดในหน้าตั้งค่าก่อน' : ''}</p><h3>เพลง</h3><div class="t">${Object.entries(Sound.TUNES).map(([k, n]) => `<button data-song="${k}" aria-pressed="false">${n}</button>`).join('')}<button data-song="" aria-pressed="false">หยุดเพลง</button></div><h3>เสียงเอฟเฟกต์</h3><div class="t">${Object.keys(Sound.FX).map(k => `<button data-fx="${k}">${FXN[k] || k}</button>`).join('')}</div>`,
    1);

  // ── แผง ──
  const CHEAT = [['god', 'ไม่เสียหัวใจ'], ['one', 'ตีครั้งเดียว'], ['calm', 'ไม่มีศัตรู'], ['ans', 'เห็นคำตอบ']], SEE = [['box', 'กรอบชน']],
    PACE = [[.4, 'ช้า'], [1, 'ปกติ'], [2, 'x2'], [3, 'x3']], TABS = [['go', 'ไปที่ช่วง'], ['help', 'ตัวช่วย'], ['see', 'ตรวจ']];
  function draw() {
    const o = opt(),
      b = (name, act, press, cls) => `<button data-do="${act}"${press === undefined ? '' : ` aria-pressed="${!!press}"`}${cls ? ` class="${cls}"` : ''}>${name}</button>`,
      row = (h, l) => `<h4>${h}</h4><div>${l.join('')}</div>`;
    tag.hidden = false; panel.hidden = !!o.hide; document.body.classList.toggle('devopen', !o.hide);
    const tab = o.tab || 'go', lv = o.lv || LEVEL, line = (h, l) => `<div class="ln"><span>${h}</span>${l.join('')}</div>`,
      hold = () => b(paused ? '▶ เล่นต่อ' : 'พัก', 'pause', paused), mine = () => b('ฉันเล่นต่อเอง', 'me', undefined, 'y');
    // หัวแผงติดอยู่กับที่: ใครเล่น และความเร็ว อยู่บนสุดเสมอ ไม่ต้องเลื่อนหา
    panel.innerHTML = `<div class="hd">${b('จดปัญหา', 'report', undefined, 'y')}${b('ซ่อนแผง', 'hide')}${b('ออกจากโหมดนี้', 'exit')}` +
      (auto ? line('เกมเล่นเอง', [hold(), mine()]) : line('กดช่วงแล้วให้', [b('ฉันเล่น', 'self:0', !o.self), b('▶ เกมเล่นเอง', 'self:1', o.self)])) +
      line('ความเร็ว', PACE.map(([v, n]) => b(n, 'pace:' + v, (o.pace || 1) === v))) +
      `<div class="tb">${TABS.map(([k, n]) => b(n, 'tab:' + k, tab === k)).join('')}</div></div>` + (
        msg ? `<p${msg.kind ? ` class="${msg.kind}"` : ''}></p>` : '') +
      (tab === 'go' ? row('ด่าน', [...Object.keys(SPOTS).map(k => b(`ด่าน ${k}`, 'lv:' + k, +k === lv)), b('ศึกพายุดาว', 'lv:s', lv === 's')]) +
        (
          lv === 's' ? row('เริ่มที่นาที', MIN.map(m => b(m ? `นาทีที่ ${m}` : 'ตั้งแต่ต้น', 'storm:' + m))) +
          (D.mode === 'storm' ? row('เรียกเหตุการณ์', [...Content6.wise.topics.map((t, i) => b(t.n, 'event:' + i)), b('หัวหน้าฝูง', 'event:5')]) : '') :
            row(o.self ? 'ให้เกมเล่นเองตั้งแต่ช่วง' : 'ไปเล่นที่ช่วง', SPOTS[lv].map((s, i) => b(s[0], `go:${lv}:${i}`)))) :
        tab === 'help' ? row('ตัวช่วย', CHEAT.map(([k, n]) => b(n, 'opt:' + k, o[k]))) +
          row('ทำเหมือนพลาดมาแล้ว (บอสและคำถาม)', [0, 1, 2, 3, 4].map(n => b(n ? n + ' ครั้ง' : 'ยังไม่พลาด', 'aid:' + n, L.aid.falls === n))) :
          row('ตรวจ', [...SEE.map(([k, n]) => b(n, 'opt:' + k, o[k])), b('โจทย์ทั้งหมด', 'texts'), b('เพลงและเสียง', 'music'), b('ลองเป็นเด็กใหม่', 'kid')]));
    if (msg) panel.querySelector('p').textContent = msg.text;
    // แถบเล็กตอนซ่อนแผงระหว่างเกมเล่นเอง
    bar.hidden = !(auto && o.hide); if (auto) bar.innerHTML = hold() + b(PACE.find(q => q[0] === (o.pace || 1))[1], 'faster') + mine(); Boot.keep();
  }
  const act = { close, copy, texts, music, report, go: (lv, i) => goTo(+lv, +i),
    opt(k) { const o = opt(); o[k] = !o[k]; if (k === 'calm' && o.calm && !ui.atTitle) noFoes(); draw(); }, pace(v) { opt().pace = D.tempo = +v; draw(); },
    faster() { const k = PACE.findIndex(q => q[0] === (opt().pace || 1)); act.pace(PACE[(k + 1) % PACE.length][0]); },
    aid(n) { L.setAid(+n); draw(); },
    self(v) { opt().self = !!+v; opt().tab = 'go'; draw(); }, tab(k) { opt().tab = k; panel.scrollTop = 0; draw(); },
      lv(v) { opt().lv = v === 's' ? v : +v; draw(); }, storm(m) { goStorm(+m); },
        event(i) { const S = D.storm; if (S.st.over || S.wise.busy) return; if (+i > 4) { S.chief(S.st.chief++); return; } S.wise.start(+i); },
    pause() { D.hold = paused = !paused; draw(); }, me() { stopAuto('ตาคุณเล่นแล้ว'); },
    hide() { opt().hide = true; draw(); },
    kid() { Boot.dev.box = {}; Boot.dev.opt = { hide: true }; Boot.dev.at = null; Boot.go('lv=1'); }, exit() { Boot.dev = null; Boot.go('lv=' + LEVEL); } };
  root.addEventListener('click',
    e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.do) { const [f, ...a] = d.do.split(':');
        act[f](...a); } else if (d.fx) Sound.play(d.fx); else if (d.song !== undefined) { D.song = d.song || null;
          sheet.querySelectorAll('[data-song]').forEach(q => q.setAttribute('aria-pressed', !!d.song && q === b)); }
      if (!box.hidden) return; b.blur(); });
  tag.onclick = () => { opt().hide = !opt().hide; draw(); };

  // ── ทุกเฟรม ──
  let shown = 0;
  const tick = raw => { fps += (1 / Math.max(.004, raw) - fps) * .05; const o = opt();
    times.push(raw); span += raw; while (span > 5) span -= times.shift();
    if (D.mode === 'storm') { const S = D.storm; if (o.god && !S.st.over) S.P.hp = S.P.max; if (o.one) S.E.forEach(e => { e.hp = Math.min(e.hp, .1); });
      view.hidden = true;
      if ((shown += raw) > .25) { shown = 0; tag.textContent = `โหมดทดสอบ · ${load()} · ศัตรู ${S.E.length} · เลเวล ${S.st.lv}`; } return; }
        if (o.god && P.hp < 5 && L.down <= 0) { P.hp = 5; ui.hp(5, P.arm); }
    if (o.one) { mons.forEach(m => { if (m.st !== 'pure') m.hp = Math.min(m.hp, 1); }); if (L.boss.phase === 'stun') L.boss.hp = Math.min(L.boss.hp, 1); }
    if ((shown += raw) > .25) { shown = 0; tag.textContent = `โหมดทดสอบ · ${load()} · ${spot()}`; } paint(); };
  if (on()) { Boot.dev.opt = Boot.dev.opt || {}; D.tempo = opt().pace || 1; tag.textContent = 'โหมดทดสอบ'; D.tick = tick; arrive();
    if (opt().calm && !ui.atTitle) noFoes(); const a = Boot.dev.auto; delete Boot.dev.auto; draw(); if (a && !ui.atTitle) startAuto(a.i); }
  return { LOCK, hash, SPOTS, get auto() { return auto; }, get msg() { return msg; }, tick };
})();
