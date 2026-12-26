/* หน้าจอ: หัวใจ เป้าหมาย บทพูด กล่องคำอธิบาย แถบบอส เมนู สมุดความรู้ เลือกด่าน เสียง และสรุปผล (HTML ทับบนฉาก 3 มิติ) */
function makeUI() {
  const $ = i => document.getElementById(i), PAD = { A: '◀', D: '▶', Space: 'โดด', J: 'ตี', L: 'พุ่ง', E: 'คุย' },
    keyed = s => s.replace(/\[([^\]]+)\]/g,
      (_, k) => PAD[k[0] === 'E' ? 'E' : k.split(':')[0]] ?
        `<kbd><span class="kb">${k.split(':')[0]}</span><span class="tp">${k.split(':')[1] || PAD[k]}</span></kbd>` :
        `<kbd>${k}</kbd>`),
    tap = t => `<span class="kb">กด <kbd>E</kbd> ${t}</span><span class="tp">แตะเพื่อ${t}</span>`, snd = Sound.play;
  const heart = '<svg viewBox="0 0 44 40"><path d="M22 37C9 28 3 21 3 13 3 7 7.500 3 13 3c4 0 7 2 9 5.500C24 5 27 3 31 3c5.500 0 10 4 10 10 0 8-6 15-19 24Z"/><path class="g" d="M10 13c0-2.500 1.500-4 4-4"/></svg>',
    lock = '<svg class="lock" viewBox="0 0 24 26"><path d="M6 11V8a6 6 0 0 1 12 0v3" fill="none" stroke="currentColor" stroke-width="3.200"/><rect x="2.500" y="10.500" width="19" height="14" rx="4" fill="currentColor"/></svg>';
  $('hp').innerHTML = heart.repeat(5) + heart.replace('<svg', '<svg class="arm"'); $('zones').innerHTML = '<li></li>'.repeat(Lv.zones.length);
  const SUB = ['book', 'levels', 'settings', 'hunt', 'how', 'confirm', 'train', 'wipe'], SCREENS = ['title', 'pause', 'end', 'spick', 'spause', 'send', ...SUB],
    crown = '<svg class="crown" viewBox="0 0 40 30" aria-hidden="true"><path d="M4 26L2 7l10 8 8-13 8 13 10-8-2 19z" fill="#ffc21c" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>',
    bar = n => `<div class="pct"><i style="width:${n.pct}%"></i></div>`,
    MED = { gold: ['ทอง', '#ffc21c'], silver: ['เงิน', '#b9c4d6'], bronze: ['ทองแดง', '#d98a4e'] },
    medal = m => `<svg class="medal" viewBox="0 0 40 46"><path d="M10 0h8l4 14h-8zM30 0h-8l-4 14h8z" fill="#e8337a"/><circle cx="20" cy="29" r="15" fill="${MED[m][1]}" stroke="#fff" stroke-width="3"/><path d="M20 20l2.800 5.700 6.200.9-4.500 4.400 1 6.200-5.500-2.900-5.500 2.900 1-6.200-4.500-4.400 6.200-.9z" fill="#fff"/></svg>`;
  let talk = null, box = null, wait = 0, toastT = 0, hp0 = 5, arm0 = 0, trail = [], prog = { passed: [], medal: {} }, page = 0;
  const crest = '<svg class="crest" viewBox="0 0 48 48" role="img" aria-label="ตราผู้พิทักษ์เมฆ"><circle cx="24" cy="24" r="21" fill="#cfefff" stroke="#ffc21c" stroke-width="5"/><path d="M13 33a7 7 0 0 1 0-14 11 11 0 0 1 21-1 7.500 7.500 0 0 1 1 15z" fill="#fff"/><path d="M24 17l2.600 5.300 5.900.8-4.300 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800-4.300-4.100 5.900-.8z" fill="#ffb400"/></svg>';
  $('crest').innerHTML = crest;
  const face = { 'ภูตแสง': '#ffd23f', 'ลุงเห็ด': '#ff9aa6', 'น้องเห็ด': '#ff9ac0', 'ชาวเห็ด': '#ffb27a', 'ราชาดอกลำโพง': '#c79bff', 'พิ้งค์มาร์ช': '#ffc2dc',
    'ปิงปอง': '#ffe07a', 'กรวดน้อย': '#bfe0ff', 'มังกรผลึกปลอม': '#a5ecd4', 'แม่ปิงปอง': '#ffd9e6', 'วาฬเบ็ดทอง': '#9fc4ff',
    'ปุยน้อย': '#ffc2dc', 'ลุงฮูก': '#ffcf9a', 'ราชาเมฆดำ': '#b9a4ff', 'ราชาเมฆ': '#d9efff', 'เมฆส่งต่อ': '#d3c8ff',
    'น้องมาร์ช': '#bfe9ff', 'ชาวเมืองขนม': '#ffd59a', 'มาดามคัสตาร์ด': '#e3b3ff' };
  document.querySelectorAll('.where').forEach(e => e.textContent = Lv.level); $('bossName').textContent = Lv.boss;
  const put = (id, html) => { const e = $(id); if (e.dataset.v !== html) { e.dataset.v = html; e.innerHTML = html; } },
    show = (id, on) => { $(id).hidden = !on; }, again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  // ฝนลูกกวาดหน้าจบด่าน เมื่อช่วยเพื่อนครบทุกตัว (ตกครั้งเดียวแล้วหยุด ไม่บังปุ่ม)
  const party = s => { show('party', !!s); put('partyT', s);
    put('rain',
      s ?
        Array.from({ length: 36 },
          (_, i) => `<i style="left:${(i * 61.8) % 100}%;animation-delay:${(i * .137 % 1.9).toFixed(2)}s;--c:${['#ff7fb8', '#7fd8ff', '#ffd23f', '#b99cff', '#8fe0c0'][i % 5]}"></i>`).join('') :
        '');
    if (s) snd('fanfare'); };
  const showLine = () => { const [who, text, pic] = talk.lines[talk.i]; put('who2', who); $('who2').style.background = face[who] || '#ffd23f';
    put('line', keyed(text)); show('talk', true); if (pic) put('info', PICS[pic]()); $('info').dataset.pic = pic ? LIST[pic] ? 'safe' : pic : '';
    show('info', !!pic);
    wait = pic === 'info' ? 1.2 : .35; snd('talk'); };
  // ── ภาพผลไม้ (วาดเอง) และภาพประกอบกลางจอ ──
  const leaf = '<path d="M17 7c2-5 7-5 9-4-1 4-5 6-9 4z" fill="#4fbf5a"/>', FRUIT = {
    orange: `<circle cx="16" cy="18" r="11" fill="#ff9a2e"/><circle cx="12" cy="14" r="3" fill="#ffc27a"/>${leaf}`,
    melon: '<path d="M2 11h28a14 14 0 0 1-28 0z" fill="#3aa84c"/><path d="M4.500 11h23a11.500 11.500 0 0 1-23 0z" fill="#eafbd0"/><path d="M6.500 11h19a9.500 9.500 0 0 1-19 0z" fill="#ff4f6a"/><g fill="#4a2c3e"><circle cx="11.500" cy="14" r="1.200"/><circle cx="16" cy="16.500" r="1.200"/><circle cx="20.500" cy="14" r="1.200"/></g>',
    mango: `<ellipse cx="16" cy="18.500" rx="9" ry="11.500" transform="rotate(24 16 18.500)" fill="#ffbe2e"/><ellipse cx="19" cy="14" rx="4" ry="5" fill="#ff9a4a" opacity=".6"/>${leaf}` };
  const icon = (v, on) => `<svg viewBox="0 0 32 32" class="fr${on ? '' : ' no'}" role="img" aria-label="${v.name}${on ? ' เก็บแล้ว' : ' ยังไม่ได้เก็บ'}">${FRUIT[v.id]}</svg>`,
    chat = i => `<svg viewBox="0 0 32 32" class="fr" aria-hidden="true"><path d="M7 4h18a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5H15l-7 6v-6H7a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" fill="${['#5fc8ff', '#ff8fbd', '#a48bff'][i]}"/><g fill="#fff"><circle cx="10" cy="14" r="2.300"/><circle cx="16" cy="14" r="2.300"/><circle cx="22" cy="14" r="2.300"/></g></svg>`,
    icons = () => Content.votes.map((v, i) => icon(v, ui.got[i])).join('');
  // หน้าลุงเห็ด: 0 = งง 1 = ยิ้ม
  const elder = ok => `<svg viewBox="0 0 40 40" class="eld" aria-hidden="true"><path d="M9 20h22v9a11 10 0 0 1-22 0z" fill="#fff1d8"/><path d="M2 21a18 17 0 0 1 36 0q-18 5-36 0z" fill="#ff6f7f"/><circle cx="12" cy="13" r="3.500" fill="#fff"/><circle cx="25" cy="10" r="4" fill="#fff"/><circle cx="32" cy="17" r="2.500" fill="#fff"/>${ok ? '<path d="M13 27q2-3 4 0M23 27q2-3 4 0" stroke="#4a2c5e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M15 31q5 6 10 0z" fill="#c2405a"/>' : '<circle cx="15" cy="27" r="2" fill="#4a2c5e"/><circle cx="25" cy="27" r="2" fill="#4a2c5e"/><path d="M12 23l5 1M28 22l-5 1M17 34q2-2 3 0t3 0" stroke="#4a2c5e" stroke-width="1.600" fill="none" stroke-linecap="round"/>'}</svg>`;
  // ภาพของด่าน 2: แชท 3 ขั้น และสิ่งที่ควรทำ
  const SAFE = ['<path d="M5 6h22a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H14l-7 5v-5H5a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="#8fd0ff"/><path d="M9 9l14 12M23 9L9 21" stroke="#e8337a" stroke-width="3.500" stroke-linecap="round"/>',
    '<circle cx="16" cy="16" r="13" fill="#fff" stroke="#e8337a" stroke-width="4"/><path d="M12 22v-6a4 4 0 0 1 8 0v6" fill="#a48bff"/><circle cx="16" cy="10" r="3" fill="#a48bff"/><path d="M7 7l18 18" stroke="#e8337a" stroke-width="4"/>',
    '<circle cx="11" cy="9" r="5.500" fill="#ffb37a"/><path d="M2 29c0-9 4-12 9-12s9 3 9 12z" fill="#5fcf8a"/><circle cx="24" cy="15" r="4" fill="#ffd59a"/><path d="M17 29c0-6 3-8 7-8s7 2 7 8z" fill="#ff8fbd"/>'],
    safe = () => Content2.safe.map((s, i) => `<div><svg viewBox="0 0 32 32" class="fr">${SAFE[i]}</svg><b>${s}</b></div>`).join(''),
    chain = () => Content2.steps.map((s, i) => `${i ? '<i>➜</i>' : ''}<div class="c${i}">${chat(i)}<b>${s}</b></div>`).join('');
  // ภาพของด่าน 3: รายการสั้นใน Content3.lists
  const PK = '#e8337a', no = `<path d="M6 6l20 20" stroke="${PK}" stroke-width="4" stroke-linecap="round"/>`,
    padlock = c => `<path d="M10 15v-4a6 6 0 0 1 12 0v4" fill="none" stroke="#7a4fd0" stroke-width="3.500"/><rect x="6" y="14" width="20" height="14" rx="4" fill="${c}"/>`,
    LIST = {
      get check() { return [LIST.spot[0], LIST.spot[1],
        '<rect x="2" y="4" width="18" height="15" rx="4" fill="#8fd0ff"/><rect x="12" y="13" width="18" height="15" rx="4" fill="#ffd23f"/><path d="M16 21l4 4 7-8" stroke="#1f9d57" stroke-width="3.500" fill="none" stroke-linecap="round"/>']; },
      spot: ['<circle cx="16" cy="12" r="7" fill="#a48bff"/><path d="M3 30c0-8 6-11 13-11s13 3 13 11z" fill="#a48bff"/><path d="M13 10q0-3 3-3t3 3q0 2-3 3" stroke="#fff" stroke-width="2.500" fill="none"/>',
        '<circle cx="16" cy="17" r="12" fill="#fff" stroke="#f08a24" stroke-width="4"/><path d="M16 10v7l5 3" stroke="#f08a24" stroke-width="3.500" fill="none" stroke-linecap="round"/><path d="M12 2h8" stroke="#f08a24" stroke-width="4"/>',
        '<rect x="2" y="7" width="28" height="19" rx="4" fill="#8fd0ff"/><path d="M3 9l13 10L29 9" stroke="#fff" stroke-width="3" fill="none"/><path d="M23 14v9a4 4 0 0 1-8 0v-2" stroke="#e8337a" stroke-width="3.500" fill="none"/>'],
      block: ['<path d="M13 19l6-6M11 14l-3 3a5 5 0 0 0 7 7l3-3M21 18l3-3a5 5 0 0 0-7-7l-3 3" stroke="#2f7fd6" stroke-width="3.500" fill="none" stroke-linecap="round"/>' +
        no,
        padlock('#ffd23f') + no, SAFE[2]],
      fix: [SAFE[2], padlock('#5fcf8a') + '<path d="M11 21l4 4 7-8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>'],
      priv: [padlock('#ffd23f'),
        '<path d="M3 16L16 4l13 12z" fill="#ff8fa8"/><path d="M7 15h18v13H7z" fill="#ffe3c2"/><path d="M13 28v-8h6v8z" fill="#a86b38"/>',
        '<rect x="8" y="2" width="16" height="28" rx="4" fill="#4a55c4"/><rect x="11" y="6" width="10" height="16" fill="#bfe6ff"/><circle cx="16" cy="26" r="1.600" fill="#fff"/>',
        '<rect x="2" y="6" width="28" height="20" rx="4" fill="#7fd0a8"/><circle cx="10" cy="14" r="3.500" fill="#fff"/><path d="M5 23c0-5 10-5 10 0z" fill="#fff"/><path d="M18 13h8M18 19h8" stroke="#fff" stroke-width="2.500"/>'] },
    list = id => (Content3.lists[id] ||
      Content5.lists[id]).map((s, i) => `<div><svg viewBox="0 0 32 32" class="fr">${LIST[id][i]}</svg><b>${s}</b></div>`).join(''),
    steps = id => id === 'chain' ? chain() : id === 'safe' ? safe() : list(id), look = id => id === 'chain' ? 'chain' : 'safe';
  const PICS = { chain, safe, ...Object.fromEntries(Object.keys(LIST).map(id => [id, () => list(id)])),
    parts: () => Content2.parts.map((v, i) => `<div class="${ui.got[i] ? 'have' : 'want'}">${chat(i)}<b>ชิ้นที่ ${i + 1}</b></div>`).join(''),
    need: () => Content.votes.map((v, i) => `<div class="${ui.got[i] ? 'have' : 'want'}">${icon(v, 1)}<b>${v.name}</b>${ui.got[i] ? '<span>เก็บแล้ว</span>' : ''}</div>`).join(''),
info: () => `<div class="st"><small>ข้อมูล</small>${Content.votes.map(v => `<span>โหวต${v.name} <b>${v.n} คน</b></span>`).join('')}<em>${elder(0)}${Content.ask}</em></div><i class="st s2">➜</i><div class="mid st s2"><small>ประมวลผล</small><p>${Content.votes.map(v => `<u style="height:${v.n / 8 * 100}%;background:${v.col}"></u>`).join('')}</p><span>เปรียบเทียบ</span></div><i class="st s3">➜</i><div class="out st s3"><small>สารสนเทศ</small>${icon(Content.votes[1], 1)}<span><b>${Content.result}</b></span></div><div class="use st s4">${elder(1)}<span>นำไปใช้: <b>${Content.use}</b></span></div>` };
  // ── สมุดความรู้ ──
  const cardHTML = (c, short) => {
    return `${c.text ? `<p>${c.text}</p>` : ''}${c.steps ? `<ul class="${look(c.steps)}">${steps(c.steps)}</ul>` : ''}${c.call ? `<p class="call">${c.call}</p>` : ''}${c.list ? '<ol>' + Content.types.map(t => `<li>ข้อมูลที่${t.full}</li>`).join('') + '</ol>' : short || !c.ex ? '' : `<p class="ex">${c.ex}</p>`}${c.src ? `<small>${c.src}</small>` : ''}`; };
  // ตัวอย่างในสมุดความรู้: กดปุ่มแล้วแท่งกราฟโต ผลลัพธ์ขึ้นตาม
  const tryHTML = () => `<h4>${Content.tryTitle}</h4><div class="tries">${Content.tries.map((t, i) => { const top = Math.max(...t.data.map(q => q[1])); return `<section class="try"><b>${t.name}</b><small>ข้อมูล</small><div class="bars">${t.data.map(([n, v]) => `<span class="${v === top ? 'top' : ''}"><em>${v}${t.unit}</em><u style="--h:${Math.round((v - t.from) / (top - t.from) * 74)}px"></u>${n}</span>`).join('')}</div><button data-try="${i}">${Content.tryBtn}</button><div class="res"><p><small>สารสนเทศ</small><strong>${t.result}</strong></p><p><small>นำไปใช้</small>${t.use}</p></div></section>`; }).join('')}</div>`;
  const open1 = e => prog.passed.includes(e.level), book = () => {
    put('tabs',
      Content.book.map((e, i) => `<button data-i="${i}" class="${open1(e) ? '' : 'off'}" aria-pressed="${i === page}">${open1(e) ? `<em>${i + 1}</em>` : lock}<span>${open1(e) ? e.name : `ความรู้ด่าน ${e.level}`}</span></button>`).join(''));
    const e = Content.book[page];
    put('page',
      open1(e) ?
        `<small>ความรู้จากด่าน ${e.level}</small><h3>${e.name}</h3>${e.card !== undefined ? cardHTML(Content.cards[e.card]) + (e.tries ? tryHTML() : '') : e.text.map(t => `<p>${t}</p>`).join('') + ((e.level === 5 || e.more && e.level === 3) ? Save.texts[e.level].more.map(c => `<h4>${c.name}</h4>${cardHTML(c)}`).join('') : e.more ? `<h4>จำง่าย ๆ 3 ขั้น</h4><ul class="chain">${chain()}</ul><h4>${Content2.cards[1].name}</h4>${cardHTML(Content2.cards[1])}` : '') + (e.law ? `<h4>${Content.lawTitle}</h4><dl>${e.law.map(([n, t]) => `<dt>มาตรา ${n}</dt><dd>${t}</dd>`).join('')}</dl>` : '')}${Save.has(e.level) && (Content.book[page + 1] || {}).level !== e.level ? `<p class="teach">${Save.texts[e.level].teacher}</p>` : ''}` :
        `<div class="shut">${lock}<h3>หน้านี้ยังล็อกอยู่</h3><p>ผ่านด่าน ${e.level} เพื่อเปิดหน้านี้</p></div>`);
    $('page').scrollTop = 0;
    $('page').querySelectorAll('[data-try]').forEach(b => { const box = b.parentNode; box.classList.remove('go'); b.textContent = Content.tryBtn;
      b.onclick = () => { again(box, 'go'); b.textContent = Content.tryAgain; snd('bars'); }; });
    $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { page = +b.dataset.i; const ok = open1(Content.book[page]);
      snd(ok ? 'page' : 'locked'); book(); $('tabs').children[page].focus(); });
  };
  /* เลือกด่าน: ด่านที่สร้างแล้วเล่นได้ทุกด่าน ป้าย "เริ่มที่นี่" อยู่ที่ด่านแรกที่ยังไม่ผ่าน; data-go = เล่นต่อ data-new = เริ่มใหม่ (มีเกมค้างจะถามก่อน) */
  const levels = () => {
    const N = Content.levels, first = N.findIndex((n, i) => Save.has(i + 1) && !prog.passed.includes(i + 1)) + 1,
      later = N.map((n, i) => `ด่าน ${i + 1} ${n}`).filter((n, i) => !Save.has(i + 1));
    put('lvs',
      N.map((n, i) => { const L = i + 1, done = prog.passed.includes(L), m = prog.medal[L], busy = Save.busy(L), q = Save.has(L) && Save.total(L);
        return !q ? '' :
          `<li><b>${L}</b><div class="nm">${n}${L === first ? '<span class="tag">เริ่มที่นี่</span>' : ''}<small>${Content.lessons[i]}</small>${done ? `<p>${m ? medal(m) : ''} ผ่านแล้ว · ★ ${q.have}/${q.all}</p>` : ''}</div><div class="act"><button data-${busy ? 'go' : 'new'}="${L}">${busy ? 'เล่นต่อ' : done ? 'เล่นอีกครั้ง' : 'เล่น'}</button>${busy ? `<button class="lk" data-new="${L}">เริ่มใหม่</button>` : ''}${done && q.pct < 100 ? `<button class="lk" data-hunt="${L}">${Content.starGo}</button>` : ''}</div></li>`; }).join('') + (
        later.length ? `<li class="soon">เร็ว ๆ นี้: ${later.join(' · ')}</li>` : '')); };
  /* หน้าจบทั้งเกม: เหรียญทั้ง 5 ด่าน ดาวรวมทุกด่าน; ด่านที่ยังไม่ผ่านบอกว่ายังรออยู่ */
  let huntAt = LEVEL;
  const finale = r => { const F = Content5.finale, N = Content.levels, all = N.map((n, i) => Save.total(i + 1)), have = all.reduce((a, q) => a + q.have, 0),
    sum = all.reduce((a, q) => a + q.all, 0), done = N.every((n, i) => prog.passed.includes(i + 1));
    put('endH', `${crest} ${F.end}`);
    put('sum',
      `<ol class="five">${N.map((n, i) => { const m = prog.medal[i + 1]; return `<li class="${m ? '' : 'wait'}">${m ? medal(m) : lock}<b>${n}</b><small>${m ? `★ ${all[i].have}/${all[i].all}` : F.left}</small></li>`; }).join('')}</ol>`
      +
        `<ul><li class="${have === sum ? 'full' : ''}"><b>★ ${have}/${sum}</b> ${F.star}</li><li>${done ? `<b class="ok">${F.all}</b>` : `ด่านนี้ถูกในครั้งแรก <b>${r.first}/${r.all}</b> ข้อ`}</li></ul>`);
    huntAt = N.findIndex((n, i) => prog.passed.includes(i + 1) && all[i].have < all[i].all) + 1; show('endHunt', huntAt > 0); };
  /* หน้าเลือกช่วงที่ยังเก็บดาวไม่ครบ */
  const huntPage = () => { const L = ui.huntLv, n = Save.total(L);
    put('huntN', `<b>ด่าน ${L} ${Content.levels[L - 1]}</b> ★ ${n.have}/${n.all} · ${n.pct}%${bar(n)}`);
    put('huntZ',
      Save.zones(L).map(z => `<li class="${z.left.length ? '' : 'ok'}"><span>${z.name}</span><em>★ ${z.have}/${z.all}</em>${z.left.length ? `<button data-z="${z.z}">ไปเก็บ</button>` : '<b>ครบแล้ว ✓</b>'}</li>`).join('')); };
  const sound = () => { const s = Sound.set; for (const k of ['music', 'sfx']) $(k + 'V').value = s[k] * 100;
    $('mute').textContent = s.mute ? 'เปิดเสียง' : 'ปิดเสียงทั้งหมด'; };
  /* คำใบ้วิธีสู้: ขึ้นเฉพาะ 2 ตัวแรกของแต่ละชนิด และกลับมาอีกเมื่อโดนตี */
  const seen = {}; let near = null;
  const ui = {
    got: [false, false, false], // ใบโหวตที่เก็บแล้ว ส้ม แตงโม มะม่วง
    screen: null, // ชื่อใน SCREENS; trail = ทางที่เปิดมา ใช้กับปุ่ม "กลับ"
    openBook(i) { page = i; ui.open('book'); }, keyed, medal, // ใช้ในโหมดศึกพายุดาว
    get sub() { return SUB.includes(ui.screen); }, get paused() { return trail[0] === 'pause' || trail[0] === 'spause'; },
      get atTitle() { return trail[0] === 'title'; },
    tip(kind, id) { const m = seen[kind] || (seen[kind] = new Map()); if (!m.has(id)) m.set(id, m.size < 2); near = [m, id, 20]; return m.get(id); },
    hp(n, arm = 0) { const c = [...$('hp').children].slice(0, 5), a = $('hp').lastElementChild; a.classList.toggle('on', !!arm);
      if (arm && !arm0) again(a, 'gain'); arm0 = arm;
      c.forEach((e, i) => { e.classList.toggle('off', i >= n); if (n < hp0 && i >= n && i < hp0) { again(e, 'lost'); if (near) near[0].set(near[1], true); }
        if (n > hp0 && i < n && i >= hp0) again(e, 'gain'); });
      $('hp').classList.toggle('low', n === 1 && !arm); hp0 = n; $('hp').setAttribute('aria-label', `หัวใจ ${n} จาก 5${arm ? ' และหัวใจเกราะ 1 ดวง' : ''}`); },
    stars(a, b) { put('stars', `★ ${a}`); $('stars').setAttribute('aria-label', `ดาว ${a} จาก ${b}`); },
    zone(n) { [...$('zones').children].forEach((e, i) => { e.className = i < n ? 'done' : i === n ? 'now' : ''; }); put('zoneN', Lv.zones[n]); },
    goal(text, dir, votes) {
      put('goal',
        text ?
          `<b>${text}</b>${votes ? Lv.parts ? `<b>${ui.got.filter(Boolean).length}/3</b>` : `<span class="frs">${votes === true ? icons() : votes.map(([c, on]) => `<em class="${on ? 'on' : ''}" style="--c:${c}"></em>`).join('')}</span>` : ''}${dir ? `<i class="${dir > 0 ? '' : 'back'}">➜</i>` : ''}` :
          '');
      show('goal', !!text); },
    hint(s, bad) { put('hint', s ? keyed(s) : ''); show('hint', !!s && !talk && !box); $('hint').dataset.on = s ? 1 : '';
      $('hint').classList.toggle('bad', !!bad); },
    toast(s, t = 2.6) { put('toast', s); show('toast', true); toastT = t; },
    talk(lines, then) { talk = { lines, i: 0, then }; show('hint', false); showLine(); },
    /* กล่องคำอธิบายกลางจอ: { ok, head, by, text, why, notes } */
    explain(o, then) { box = { then }; $('explain').className = o.ok ? 'ok' : 'no';
      put('exBox',
        `<h2>${o.head}</h2><blockquote><small>${o.by}</small>${o.text}</blockquote><p>${o.why}</p>${o.next ? `<div class="next"><b>${o.next.n}</b>${o.next.text}</div>` : ''}${(o.notes || []).length ? `<ul>${o.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}<div class="go">${tap('ไปต่อ')}</div>`);
      show('explain', true); show('hint', false); wait = .7; },
    /* โจทย์ใหญ่กลางจอ: { n, text } */
    ask(o, then) { box = { then }; $('explain').className = 'ask';
      put('exBox', `<h2>${o.n}</h2><p class="q">${o.text}</p><p>${keyed(o.how || Lv.askHow)}</p><div class="go">${tap('เริ่มหา')}</div>`);
      show('explain', true);
      show('hint', false); show('banner', false); wait = .5; },
    /* แถบโจทย์ค้างด้านบนระหว่างหาใบประกาศ */
    banner(o) {
      if (o) {
        put('banner',
          o.chat === undefined ?
            `<small>${o.n}</small>${o.text}${o.bar === undefined ? '' : `<div class="wt"><b style="width:${Math.round(o.bar * 25) * 4}%"></b></div>`}` :
            o.text +
              `<div class="steps">${Content2.parts.map((p, i) => `<i class="${i < o.chat ? '' : i === o.chat ? 'e' : 'w'}">${i < o.chat ? p.text.split('|')[0] + '...' : i === o.chat ? 'ต่อด้วย?' : '?'}</i>`).join('›')}</div>`);
        $('banner').classList.toggle('low', !!o.low); $('banner').classList.toggle('wide', !!o.wide); $('banner').classList.toggle('say', !!o.say); }
      if ($('banner').hidden === !!o) { show('banner', !!o); document.body.classList.toggle('asking', !!o); }
      document.body.classList.toggle('qhint', !!(o && o.tip)); }, // tip = มือถือต้องเห็นคำใบ้ล่างด้วยระหว่างตอบคำถาม
    /* โทรศัพท์ของน้องมาร์ช (ด่าน 2): n = จำนวนข้อความที่ต่อแล้ว; จอกว้างอยู่ข้างขวาตลอด (side) จอเล็กเด้งขึ้นครู่หนึ่งเมื่อ pop */
    side: () => document.body.classList.contains('side'),
    chat(c) { const O = Content2.order, on = !!c, B = document.body.classList;
      if (c) {
        put('chat',
          `<header><i>?</i><div>${O.from}<small>${O.head}</small></div></header><ol>${Content2.parts.map((p, i) => `<li class="${i < c.n ? i === c.n - 1 ? 'new' : '' : i === c.n ? 'on' : 'off'}">${i < c.n ? `<p>${p.text.split('|').map(s => `<span>${s}</span>`).join('')}</p><b>${i + 1} ${Content2.steps[i]}</b>${O.reply[i] ? `<em>${O.reply[i]}</em>` : ''}` : `<q>${i === c.n ? O.slot[i] : ''}</q>`}</li>`).join('')}</ol>`);
        $('chat').classList.toggle('pop', !!c.pop); }
      B.toggle('popped', on && !!c.pop); if ($('chat').hidden === on) { show('chat', on); B.toggle('chatting', on); } },
    /* แสงวาบตอนเข้าออกประตู (ด่าน 4) */
    fade() { const e = $('fade'); again(e, 'on'); },
    /* แนวตั้ง: ข้อความของใบประกาศที่ยืนอยู่ ขยายให้อ่านชัด */
    pick(o) { if (o) put('pick', `<small>${o.by}</small>${o.text.replace(/\|/g, ' ').replace(/\*([^*]+)\*/g, o.hint ? '<u>$1</u>' : '$1')}`);
      if ($('pick').hidden === !!o) { show('pick', !!o); document.body.classList.toggle('picking', !!o); } },
    /* หัวใจที่เก็บได้ลอยเข้าแถบหัวใจ */
    flyHeart([x, y], i) {
      const e = document.createElement('div'), h = $('hp').children[Math.min(4, i)].getBoundingClientRect(), s = $('stage').getBoundingClientRect();
      e.className = 'fly'; e.innerHTML = heart; document.body.append(e);
      const a = e.animate([{ transform: `translate(${x - 30}px,${y - 28}px) scale(1.5)` },
        { transform: `translate(${x - 30}px,${y - 90}px) scale(1.8)`, offset: .3 },
        { transform: `translate(${h.left - s.left}px,${h.top - s.top}px) scale(1)` }],
        { duration: 650, easing: 'ease-in-out' });
      a.onfinish = a.oncancel = () => e.remove(); },
    // ปิดบทพูดที่ค้างอยู่ โดยไม่ทำขั้นต่อไป (ข้ามฉากจบ)
    hush() { talk = box = null; for (const k of ['talk', 'info', 'explain']) show(k, false); },
    next() { if (wait > 0) return; if (box) { const f = box.then; box = null; show('explain', false); snd('click'); if (f) f(); return; } if (!talk) return;
      if (++talk.i < talk.lines.length) return showLine(); const f = talk.then; talk = null; show('talk', false); show('info', false);
      show('hint', !!$('hint').dataset.on); snd('click'); if (f) f(); },
    get talking() { return !!talk || !!box; },
    boss(b) { show('boss', !!b); if (!b) return;
      [...$('bossHp').children].forEach((e, i) => e.firstElementChild.style.width = Math.max(0, Math.min(1, b.left - i)) * 100 + '%');
      put('bossSt', b.stun > 0 ? 'มึนอยู่ โจมตีได้!' : b.shield ? 'มีเกราะ' : ''); $('stun').style.width = Math.max(0, b.stun) * 100 + '%'; },
    prompt(v) { const on = !!v && !talk && !box, B = document.body.dataset; show('prompt', on); $('prompt').classList.toggle('cue', !!(v && v.cue));
      $('prompt').classList.toggle('hot', !!(v && v.hot));
      if (B.can !== (on && !v.cue ? 'e' : '')) B.can = on && !v.cue ? 'e' : '';
      if (on && !v.cue) { const e = document.querySelector('#pad [data-k=e]'), s = v.act || PAD.E; if (e.textContent !== s) e.textContent = s; }
      if (v) { put('prompt', keyed(v.text)); $('prompt').style.transform = `translate(-50%,-100%) translate(${v.x}px,${v.y}px)`; } },
    huntLv: 1, hunt(lv) { ui.huntLv = lv; ui.open('hunt'); },
    open(name) { if (name === 'hunt') huntPage(); const k = trail.indexOf(name);
      if (!name) trail = []; else if (!SUB.includes(name)) trail = [name]; else if (k >= 0) trail.length = k + 1; else trail.push(name); ui.screen = name;
      if (name === 'book') book(); if (name === 'levels') levels(); if (name === 'settings') { sound(); put('sndMsg', ''); }
      for (const n of SCREENS) show(n, n === name); document.body.dataset.screen = name || '';
      const b = name && [...$(name).querySelectorAll('.big,button')].find(e => e.offsetWidth); if (b) b.focus({ preventScroll: true }); },
    back() { snd('click'); ui.open(trail[trail.length - 2] || null); },
    /* ถามก่อนเริ่มด่านใหม่ทับเกมที่ค้างไว้ และชวนฝึกปุ่มเมื่อเริ่มที่ด่านอื่นโดยยังไม่เคยเล่นด่าน 1 */
    confirm(lv, yes) { put('cfH', `เริ่มด่าน ${lv} ใหม่ตั้งแต่ต้นไหม?`); $('cfYes').onclick = yes; ui.open('confirm'); },
    train(lv, yes, no) { put('trN', lv); put('trNo', `เล่นเป็นแล้ว ไปด่าน ${lv} เลย`); $('trYes').onclick = yes; $('trNo').onclick = no; ui.open('train'); },
    setProgress(p) { prog = p; $('crest').hidden = !p.passed.includes(5); const i = Content.book.findIndex(open1); page = Math.max(0, i); },
    /* { medal, isNew, first, all, saved, savedAll } หรือ { hunt, medal } เมื่อกลับมาเก็บดาวจนครบ 100% */
    end(r) { ui.setProgress(Save.progress()); const n = Save.total(LEVEL), full = n.pct === 100, next = Save.has(LEVEL + 1);
      put('endH', full ? `${crown} ด่าน ${LEVEL} ${Content.starFull}!` : `ผ่านด่าน ${LEVEL} แล้ว!`);
      $('nextLv').textContent = next ? `เล่นด่าน ${LEVEL + 1}` : 'เลือกด่าน';
      put('sum',
        `${medal(r.medal)}<h3>เหรียญ${MED[r.medal][0]}</h3><p>${r.hunt ? 'เหรียญที่ดีที่สุดของด่านนี้' : `ถูกในครั้งแรก ${r.first} จาก ${r.all} ข้อ`}</p><ul><li class="${full ? 'full' : ''}"><b>★ ${n.have}/${n.all}</b> ดาว</li>${r.hunt ? '' : `<li><b>${r.saved}/${r.savedAll}</b> เพื่อนที่ช่วย</li>`}</ul>`);
      show('endHunt', !full); $('end').classList.toggle('final', !!r.final); huntAt = LEVEL; if (r.final) finale(r);
      put('cards',
        Lv.brief.map(c => `<article><h3>${c.name}</h3>${c.text ? `<p>${c.text}</p>` : ''}${c.list ? `<ol>${c.list.map(t => `<li>${t}</li>`).join('')}</ol>` : ''}${c.steps ? `<ul class="${look(c.steps)}">${steps(c.steps)}</ul>` : ''}${c.call ? `<p class="call">${c.call}</p>` : ''}</article>`).join(''));
      party(!r.hunt && Lv.party && r.saved === r.savedAll ? Lv.party.replace('{n}', r.savedAll) : ''); ui.open('end'); ui.endPage(1, r.hunt); },
    /* จบด่าน 2 หน้า: 1 = ผลการเล่น 2 = ความรู้และไปต่อ; กลับมาเก็บดาวจนครบ (hunt) มีหน้าเดียว */
    endPage(p, hunt) { if (p === 2) party(''); show('endA', p === 1); show('endB', p === 2); show('endGo', p === 1 && !hunt);
      show('endAct', p === 2 || !!hunt); $('end').scrollTop = 0; $(p === 2 || hunt ? 'nextLv' : 'endGo').focus({ preventScroll: true }); },
    tick(dt) { const tk = talk || box ? '1' : ''; if (document.body.dataset.talk !== tk) document.body.dataset.talk = tk; wait -= dt;
      if (near && --near[2] < 0) near = null; if (toastT > 0 && (toastT -= dt) <= 0) show('toast', false); }
  };
  document.querySelectorAll('#keys kbd').forEach(k => k.outerHTML = keyed(`[${k.textContent}]`));
  $('endGo').onclick = () => { snd('page'); ui.endPage(2); }; $('endHunt').onclick = () => ui.hunt(huntAt);
  $('talk').onclick = $('explain').onclick = () => ui.next();
  document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { if (b.dataset.open === 'book') snd('page'); ui.open(b.dataset.open); });
  document.querySelectorAll('.backBtn').forEach(b => b.onclick = () => ui.back());
  addEventListener('click',
    e => { const b = e.target.closest('button');
      if (b && !b.closest('#tabs') && !b.classList.contains('backBtn') && b.dataset.open !== 'book' && b.id !== 'endGo') snd('click'); });
  for (const k of ['music', 'sfx']) $(k + 'V').oninput = e => Sound.change({ [k]: e.target.value / 100, mute: false });
  $('sfxV').onchange = () => snd('star'); $('mute').onclick = () => Sound.change({ mute: !Sound.set.mute });
  $('sndTest').onclick = () => { const M = Content.soundTest, z = !Sound.set.sfx; put('sndMsg', z ? M.zero : M.wait);
    if (!z) Sound.test().then(ok => put('sndMsg', ok ? M.ok : M.no)); };
  Sound.onchange = sound; sound(); return ui;
}
