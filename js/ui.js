/* หน้าจอ: หัวใจ เป้าหมาย บทพูด กล่องคำอธิบาย แถบบอส เมนู สมุดความรู้ เลือกด่าน เสียง และสรุปผล (HTML ทับบนฉาก 3 มิติ) */
function makeUI() {
  const $ = i => document.getElementById(i), PAD = { A: '◀', D: '▶', Space: 'โดด', J: 'ตี', L: 'พุ่ง', E: 'คุย' }, keyed = s => s.replace(/\[([^\]]+)\]/g, (_, k) => PAD[k] ? `<kbd><span class="kb">${k}</span><span class="tp">${PAD[k]}</span></kbd>` : `<kbd>${k}</kbd>`), tap = t => `<span class="kb">กด <kbd>E</kbd> ${t}</span><span class="tp">แตะเพื่อ${t}</span>`, snd = Sound.play;
  const heart = '<svg viewBox="0 0 44 40"><path d="M22 37C9 28 3 21 3 13 3 7 7.500 3 13 3c4 0 7 2 9 5.500C24 5 27 3 31 3c5.500 0 10 4 10 10 0 8-6 15-19 24Z"/><path class="g" d="M10 13c0-2.500 1.500-4 4-4"/></svg>', lock = '<svg class="lock" viewBox="0 0 24 26"><path d="M6 11V8a6 6 0 0 1 12 0v3" fill="none" stroke="currentColor" stroke-width="3.200"/><rect x="2.500" y="10.500" width="19" height="14" rx="4" fill="currentColor"/></svg>';
  $('hp').innerHTML = heart.repeat(5) + heart.replace('<svg', '<svg class="arm"'); $('zones').innerHTML = Content.zones.map(z => `<li>${z}</li>`).join('');
  const SCREENS = ['title', 'pause', 'end', 'book', 'levels', 'sound'], SUB = ['book', 'levels', 'sound'], MED = { gold: ['ทอง', '#ffc21c'], silver: ['เงิน', '#b9c4d6'], bronze: ['ทองแดง', '#d98a4e'] }, medal = m => `<svg class="medal" viewBox="0 0 40 46"><path d="M10 0h8l4 14h-8zM30 0h-8l-4 14h8z" fill="#e8337a"/><circle cx="20" cy="29" r="15" fill="${MED[m][1]}" stroke="#fff" stroke-width="3"/><path d="M20 20l2.800 5.700 6.200.9-4.500 4.400 1 6.200-5.500-2.900-5.500 2.900 1-6.200-4.500-4.400 6.200-.9z" fill="#fff"/></svg>`;
  let talk = null, box = null, wait = 0, toastT = 0, hp0 = 5, arm0 = 0, from = null, prog = { passed: [], medal: {} }, page = 0; const face = { 'ภูตแสง': '#ffd23f', 'ลุงเห็ด': '#ff9aa6', 'น้องเห็ด': '#ff9ac0', 'ชาวเห็ด': '#ffb27a', 'ราชาดอกลำโพง': '#c79bff' };
  const put = (id, html) => { const e = $(id); if (e.dataset.v !== html) { e.dataset.v = html; e.innerHTML = html; } }, show = (id, on) => { $(id).hidden = !on; }, again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  const showLine = () => { const [who, text, pic] = talk.lines[talk.i]; put('who2', who); $('who2').style.background = face[who] || '#ffd23f'; put('line', keyed(text)); show('talk', true); if (pic) put('info', PICS[pic]()); $('info').dataset.pic = pic || ''; show('info', !!pic); wait = .35; snd('talk'); };
  // ── ภาพผลไม้ (วาดเอง) และภาพประกอบกลางจอ ──
  const leaf = '<path d="M17 7c2-5 7-5 9-4-1 4-5 6-9 4z" fill="#4fbf5a"/>', FRUIT = {
    orange: `<circle cx="16" cy="18" r="11" fill="#ff9a2e"/><circle cx="12" cy="14" r="3" fill="#ffc27a"/>${leaf}`,
    melon: '<path d="M2 11h28a14 14 0 0 1-28 0z" fill="#3aa84c"/><path d="M4.500 11h23a11.500 11.500 0 0 1-23 0z" fill="#eafbd0"/><path d="M6.500 11h19a9.500 9.500 0 0 1-19 0z" fill="#ff4f6a"/><g fill="#4a2c3e"><circle cx="11.500" cy="14" r="1.200"/><circle cx="16" cy="16.500" r="1.200"/><circle cx="20.500" cy="14" r="1.200"/></g>',
    mango: `<ellipse cx="16" cy="18.500" rx="9" ry="11.500" transform="rotate(24 16 18.500)" fill="#ffbe2e"/><ellipse cx="19" cy="14" rx="4" ry="5" fill="#ff9a4a" opacity=".6"/>${leaf}` };
  const icon = (v, on) => `<svg viewBox="0 0 32 32" class="fr${on ? '' : ' no'}" role="img" aria-label="${v.name}${on ? ' เก็บแล้ว' : ' ยังไม่ได้เก็บ'}">${FRUIT[v.id]}</svg>`, icons = () => Content.votes.map((v, i) => icon(v, ui.got[i])).join('');
  const PICS = {
    need: () => Content.votes.map((v, i) => `<div class="${ui.got[i] ? 'have' : 'want'}">${icon(v, 1)}<b>${v.name}</b>${ui.got[i] ? '<span>เก็บแล้ว</span>' : ''}</div>`).join(''),
    info: () => `<div><small>ข้อมูล</small>${Content.votes.map(v => `<span>โหวต${v.name} <b>${v.n} คน</b></span>`).join('')}</div><i>➜</i><div class="out"><small>สารสนเทศ</small>${icon(Content.votes[1], 1)}<span><b>${Content.result}</b></span></div>` };
  // ── สมุดความรู้ ──
  const cardHTML = (i, short) => { const c = Content.cards[i]; return `<p>${c.text}</p>${c.list ? '<ol>' + Content.types.map(t => `<li>ข้อมูลที่${t.full}</li>`).join('') + '</ol>' : short ? '' : `<p class="ex">${c.ex}</p>`}${c.src ? `<small>${c.src}</small>` : ''}`; };
  const open1 = e => prog.passed.includes(e.level), book = () => {
    put('tabs', Content.book.map((e, i) => `<button data-i="${i}" class="${open1(e) ? '' : 'off'}" aria-pressed="${i === page}">${open1(e) ? `<em>${i + 1}</em>` : lock}<span>${open1(e) ? e.name : `ความรู้ด่าน ${e.level}`}</span></button>`).join('')); const e = Content.book[page];
    put('page', open1(e) ? `<small>ความรู้จากด่าน ${e.level}</small><h3>${e.name}</h3>${e.card !== undefined ? cardHTML(e.card) : e.text.map(t => `<p>${t}</p>`).join('') + (e.law ? `<h4>${Content.lawTitle}</h4><dl>${e.law.map(([n, t]) => `<dt>มาตรา ${n}</dt><dd>${t}</dd>`).join('')}</dl>` : '')}` : `<div class="shut">${lock}<h3>หน้านี้ยังล็อกอยู่</h3><p>ผ่านด่าน ${e.level} เพื่อเปิดหน้านี้</p></div>`); $('page').scrollTop = 0;
    $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { page = +b.dataset.i; const ok = open1(Content.book[page]); snd(ok ? 'page' : 'locked'); book(); $('tabs').children[page].focus(); });
  };
  const levels = () => put('lvs', Content.levels.map((n, i) => { const L = i + 1, done = prog.passed.includes(L), free = !i || prog.passed.includes(i), m = prog.medal[L]; return `<li class="${free ? '' : 'off'}"><b>${free ? L : lock}</b><span>ด่าน ${L}<br>${n}</span><p>${done ? (m ? medal(m) : '★') + ' ผ่านแล้ว' : free ? (i ? 'เร็ว ๆ นี้' : 'ยังไม่ผ่าน') : `ผ่านด่าน ${i} ก่อน`}</p>${i ? '' : `<button id="lv1">${done ? 'เล่นอีกครั้ง' : 'เล่น'}</button>`}</li>`; }).join(''));
  const sound = () => { const s = Sound.set; for (const k of ['music', 'sfx']) { $(k + 'V').value = s[k] * 100; $(k + 'T').textContent = Math.round(s[k] * 100); } $('mute').textContent = s.mute ? 'เปิดเสียง' : 'ปิดเสียงทั้งหมด'; $('spk').classList.toggle('off', s.mute); $('spk').setAttribute('aria-label', s.mute ? 'เปิดเสียง' : 'ปิดเสียง'); };
  const ui = {
    got: [false, false, false], // ใบโหวตที่เก็บแล้ว ส้ม แตงโม มะม่วง
    screen: null, // title | pause | end | book | levels | sound
    get sub() { return SUB.includes(ui.screen); }, get paused() { return ui.screen === 'pause' || ui.sub && from === 'pause'; }, get atTitle() { return ui.screen === 'title' || ui.sub && from === 'title'; },
    hp(n, arm = 0) { const c = [...$('hp').children].slice(0, 5), a = $('hp').lastElementChild; a.classList.toggle('on', !!arm); if (arm && !arm0) again(a, 'gain'); arm0 = arm; c.forEach((e, i) => { e.classList.toggle('off', i >= n); if (n < hp0 && i >= n && i < hp0) again(e, 'lost'); if (n > hp0 && i < n && i >= hp0) again(e, 'gain'); }); $('hp').classList.toggle('low', n === 1 && !arm); hp0 = n; $('hp').setAttribute('aria-label', `หัวใจ ${n} จาก 5${arm ? ' และหัวใจเกราะ 1 ดวง' : ''}`); },
    stars(a, b) { put('stars', `★ ${a}/${b}`); },
    zone(n, k) { [...$('zones').children].forEach((e, i) => { e.className = i < n ? 'done' : i === n ? 'now' : ''; }); $('fill').style.width = (n + k) / Content.zones.length * 100 + '%'; },
    goal(text, dir, votes) { put('goal', text ? `<b>${text}</b>${votes ? `<span class="frs">${icons()}</span>` : ''}${dir ? `<i class="${dir > 0 ? '' : 'back'}">➜</i>` : ''}` : ''); show('goal', !!text); },
    hint(s) { put('hint', s ? keyed(s) : ''); show('hint', !!s && !talk && !box); $('hint').dataset.on = s ? 1 : ''; },
    toast(s, t = 2.6) { put('toast', s); show('toast', true); toastT = t; },
    talk(lines, then) { talk = { lines, i: 0, then }; show('hint', false); showLine(); },
    /* กล่องคำอธิบายกลางจอ: { ok, head, by, text, why, notes } */
    explain(o, then) { box = { then }; $('explain').className = o.ok ? 'ok' : 'no'; put('exBox', `<h2>${o.head}</h2><blockquote><small>${o.by}</small>${o.text}</blockquote><p>${o.why}</p>${(o.notes || []).length ? `<ul>${o.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : ''}<div class="go">${tap('ไปต่อ')}</div>`); show('explain', true); show('hint', false); wait = .7; },
    /* โจทย์ใหญ่กลางจอ: { n, text } */
    ask(o, then) { box = { then }; $('explain').className = 'ask'; put('exBox', `<h2>${o.n}</h2><p class="q">${o.text}</p><p>${keyed(Content.askHow)}</p><div class="go">${tap('เริ่มหา')}</div>`); show('explain', true); show('hint', false); show('banner', false); wait = .5; },
    /* แถบโจทย์ค้างด้านบนระหว่างหาใบประกาศ */
    banner(o) { if (o) { put('banner', `<small>${o.n}</small>${o.text}`); $('banner').classList.toggle('low', !!o.low); } if ($('banner').hidden === !!o) { show('banner', !!o); document.body.classList.toggle('asking', !!o); } },
    /* แนวตั้ง: ข้อความของใบประกาศที่ยืนอยู่ ขยายให้อ่านชัด */
    pick(o) { if (o) put('pick', `<small>${o.by}</small>${o.text.replace(/\|/g, ' ').replace(/\*([^*]+)\*/g, o.hint ? '<u>$1</u>' : '$1')}`); if ($('pick').hidden === !!o) { show('pick', !!o); document.body.classList.toggle('picking', !!o); } },
    /* หัวใจที่เก็บได้ลอยเข้าแถบหัวใจ */
    flyHeart([x, y], i) { const e = document.createElement('div'), h = $('hp').children[Math.min(4, i)].getBoundingClientRect(), s = $('stage').getBoundingClientRect(); e.className = 'fly'; e.innerHTML = heart; document.body.append(e); const a = e.animate([{ transform: `translate(${x - 30}px,${y - 28}px) scale(1.5)` }, { transform: `translate(${x - 30}px,${y - 90}px) scale(1.8)`, offset: .3 }, { transform: `translate(${h.left - s.left}px,${h.top - s.top}px) scale(1)` }], { duration: 650, easing: 'ease-in-out' }); a.onfinish = a.oncancel = () => e.remove(); },
    next() { if (wait > 0) return; if (box) { const f = box.then; box = null; show('explain', false); snd('click'); if (f) f(); return; } if (!talk) return; if (++talk.i < talk.lines.length) return showLine(); const f = talk.then; talk = null; show('talk', false); show('info', false); show('hint', !!$('hint').dataset.on); snd('click'); if (f) f(); },
    get talking() { return !!talk || !!box; },
    boss(b) { show('boss', !!b); if (!b) return; [...$('bossHp').children].forEach((e, i) => e.firstElementChild.style.width = Math.max(0, Math.min(1, b.left - i)) * 100 + '%'); put('bossSt', b.stun > 0 ? 'มึนอยู่ โจมตีได้!' : b.shield ? 'มีเกราะ' : ''); $('stun').style.width = Math.max(0, b.stun) * 100 + '%'; },
    prompt(v) { const on = !!v && !talk && !box, B = document.body.dataset; show('prompt', on); $('prompt').classList.toggle('cue', !!(v && v.cue)); if (B.can !== (on && !v.cue ? 'e' : '')) B.can = on && !v.cue ? 'e' : ''; if (v) { put('prompt', keyed(v.text)); $('prompt').style.transform = `translate(-50%,-100%) translate(${v.x}px,${v.y}px)`; } },
    open(name) { if (SUB.includes(name) && !SUB.includes(ui.screen)) from = ui.screen; ui.screen = name; if (name === 'book') book(); if (name === 'levels') levels(); if (name === 'sound') sound(); for (const n of SCREENS) show(n, n === name); document.body.dataset.screen = name || ''; const b = name && $(name).querySelector('.first:not([hidden]),button:not([hidden])'); if (b) b.focus({ preventScroll: true }); },
    back() { snd('click'); ui.open(from); },
    setProgress(p) { prog = p; show('cleared', p.passed.includes(1)); const i = Content.book.findIndex(open1); page = Math.max(0, i); },
    end(r) { ui.setProgress({ passed: [...new Set([...prog.passed, 1])], medal: { ...prog.medal, 1: r.medal } });
      put('sum', `<li class="md">${medal(r.medal)}<span><b>เหรียญ${MED[r.medal][0]}</b>ถูกในครั้งแรก ${r.first}/${r.all} ข้อ</span></li><li><b>★ ${r.stars}/${r.starsAll}</b>ดาวที่เก็บได้</li><li><b>${r.saved}/${r.savedAll}</b>เพื่อนที่ช่วยไว้</li>`);
      put('cards', Content.cards.map((c, i) => `<article><small>${r.isNew ? 'ปลดล็อกในสมุดความรู้แล้ว' : 'การ์ดความรู้ ' + (i + 1)}</small><h3>${c.name}</h3>${cardHTML(i, 1)}</article>`).join('')); put('teacher', Content.teacher); ui.open('end'); },
    tick(dt) { const tk = talk || box ? '1' : ''; if (document.body.dataset.talk !== tk) document.body.dataset.talk = tk; wait -= dt; if (toastT > 0 && (toastT -= dt) <= 0) show('toast', false); }
  };
  document.querySelectorAll('#keys kbd').forEach(k => k.outerHTML = keyed(`[${k.textContent}]`));
  $('talk').onclick = $('explain').onclick = () => ui.next(); document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { if (b.dataset.open === 'book') snd('page'); ui.open(b.dataset.open); }); document.querySelectorAll('.backBtn').forEach(b => b.onclick = () => ui.back());
  addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.closest('#tabs') && !b.classList.contains('backBtn') && b.dataset.open !== 'book') snd('click'); });
  for (const k of ['music', 'sfx']) $(k + 'V').oninput = e => Sound.change({ [k]: e.target.value / 100, mute: false }); $('sfxV').onchange = () => snd('star'); $('mute').onclick = $('spk').onclick = () => Sound.change({ mute: !Sound.set.mute }); Sound.onchange = sound; sound(); return ui;
}
