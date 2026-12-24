/* หน้าจอ: เกล็ดพลัง เป้าหมาย บทพูด แถบบอส เมนู และสรุปผล (ใช้ HTML ทับบนฉาก 3 มิติ) */
function makeUI() {
  const $ = i => document.getElementById(i), keyed = s => s.replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');
  const scale = '<svg viewBox="0 0 40 46"><path d="M20 2C32 2 38 10 38 20 38 32 28 40 20 45 12 40 2 32 2 20 2 10 8 2 20 2Z"/><path class="g" d="M12 9C8 12 7 17 8 22"/></svg>';
  $('hp').innerHTML = scale.repeat(5); $('zones').innerHTML = Content.zones.map(z => `<li>${z}</li>`).join('');
  let talk = null, lock = 0, toastT = 0, cards = null; const face = { 'ภูตแสง': '#ffd23f', 'ลุงเห็ด': '#ff7f8f', 'น้องเห็ด': '#ff9ac0', 'ราชาดอกลำโพง': '#b07cf0' };
  const put = (id, html) => { const e = $(id); if (e.dataset.v !== html) { e.dataset.v = html; e.innerHTML = html; } }, show = (id, on) => { $(id).hidden = !on; };
  const showLine = () => { const [who, text] = talk.lines[talk.i]; put('who2', who); $('who2').style.background = face[who] || '#ffd23f'; put('line', keyed(text)); show('talk', true); lock = .35; };
  const ui = {
    screen: null, // title | pause | end
    hp(n) { [...$('hp').children].forEach((e, i) => e.classList.toggle('off', i >= n)); $('hp').setAttribute('aria-label', `เกล็ดพลัง ${n} จาก 5`); },
    stars(a, b) { put('stars', `★ ${a}/${b}`); },
    zone(n, k) { [...$('zones').children].forEach((e, i) => { e.className = i < n ? 'done' : i === n ? 'now' : ''; }); $('fill').style.width = (n + k) / Content.zones.length * 100 + '%'; },
    goal(text, dir) { put('goal', text ? `<b>${text}</b>${dir ? `<i class="${dir > 0 ? '' : 'back'}">➜</i>` : ''}` : ''); show('goal', !!text); },
    hint(s) { put('hint', s ? keyed(s) : ''); show('hint', !!s && !talk); $('hint').dataset.on = s ? 1 : ''; },
    toast(s, t = 2.6) { put('toast', s); show('toast', true); toastT = t; },
    talk(lines, then) { talk = { lines, i: 0, then }; show('hint', false); showLine(); },
    next() { if (!talk || lock > 0) return; if (++talk.i < talk.lines.length) return showLine(); const f = talk.then; talk = null; show('talk', false); show('hint', !!$('hint').dataset.on); if (f) f(); },
    get talking() { return !!talk; },
    boss(b) { show('boss', !!b); if (!b) return; [...$('bossHp').children].forEach((e, i) => e.firstElementChild.style.width = Math.max(0, Math.min(1, b.left - i)) * 100 + '%'); put('bossSt', b.stun > 0 ? 'มึนอยู่ โจมตีได้!' : b.shield ? 'มีเกราะ' : ''); $('stun').style.width = Math.max(0, b.stun / 6) * 100 + '%'; },
    prompt(v) { show('prompt', !!v && !talk); if (v) { put('prompt', keyed(v.text)); $('prompt').style.transform = `translate(-50%,-100%) translate(${v.x}px,${v.y}px)`; } },
    open(name) { ui.screen = name; for (const n of ['title', 'pause', 'end']) show(n, n === name); document.body.dataset.screen = name || ''; const b = name && $(name).querySelector('button:not([hidden])'); if (b) b.focus({ preventScroll: true }); },
    end(r) { cards = r; put('sum', `<li><b>★ ${r.stars}/${r.starsAll}</b>ดาวที่เก็บได้</li><li><b>${r.saved}/${r.savedAll}</b>เพื่อนที่ช่วยไว้</li><li><b>${r.first}/${r.all}</b>ฟองที่ตอบถูกในครั้งแรก</li>`);
      put('cards', Content.cards.map((c, i) => `<article><small>การ์ดความรู้ ${i + 1}</small><h3>${c.name}</h3><p>${c.text}</p>${c.list ? '<ol>' + Content.types.map(t => `<li>ข้อมูลที่${t.full}</li>`).join('') + '</ol>' : `<p class="ex">${c.ex}</p>`}${c.src ? `<small>${c.src}</small>` : ''}</article>`).join('')); put('teacher', Content.teacher); ui.open('end'); },
    tick(dt) { lock -= dt; if (toastT > 0 && (toastT -= dt) <= 0) show('toast', false); }
  };
  $('talk').onclick = () => ui.next(); return ui;
}
