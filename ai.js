/* رابط دستیار. تنها درخواست شبکه: فایل data.json همین سایت. */
(function () {
'use strict';
const $ = id => document.getElementById(id), KEY = 'dgn_ai_chats', MKEY = 'dgn_ai_mem', root = document.documentElement;
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { $('hint').textContent = 'حافظه‌ی مرورگر پر است و گفت‌وگو ذخیره نشد.'; } };
const light = () => root.classList.contains('theme-light');
let th = null; try { th = localStorage.getItem('theme'); } catch (e) {}
if (th === 'light' || (!th && matchMedia('(prefers-color-scheme: light)').matches)) root.classList.add('theme-light');

const eng = DGN_ENGINE.createEngine({ model: DGN_AI_DATA.model, memory: read(MKEY, {}), onMemory: m => write(MKEY, m) });
eng.setPhones(DGN_AI_DATA.phones, []);
const ready = fetch('data.json?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(d => {
  const o = d.docs || {}, get = c => Object.keys(o).filter(k => k.startsWith(c + '/')).map(k => Object.assign({ id: k.slice(c.length + 1) }, o[k]));
  eng.setNews(get('news'), (o['settings/site'] || {}).categories); eng.setPhones(DGN_AI_DATA.phones, get('phones'));
}).catch(() => { $('hint').textContent = 'اخبار سایت بارگذاری نشد؛ بقیه‌ی قابلیت‌ها کار می‌کنند.'; });

/* ---------- نمایش متن: همه‌چیز با textContent ساخته می‌شود، نه innerHTML ---------- */
function el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
function inline(p, s) { s.split(/(\*\*[^*]+\*\*|_\([^_]+\)_)/).forEach(x => p.append(x.startsWith('**') && x.length > 4 ? el('strong', '', x.slice(2, -2)) : x.startsWith('_(') && x.endsWith(')_') ? el('em', '', x.slice(1, -1)) : x)); return p; }
function render(box, text) {
  const L = text.split('\n'); let i = 0;
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    if (l === '```') { const c = []; i++; while (i < L.length && L[i] !== '```') c.push(L[i++]); i++; box.append(el('pre', '', c.join('\n'))); continue; }
    if (l.startsWith('### ')) { box.append(inline(el('h3'), l.slice(4))); i++; continue; }
    if (l.startsWith('| ') && /^\| ---/.test(L[i + 1] || '')) {
      const w = el('div', 'tw'), t = el('table'), row = (s, tag) => { const r = el('tr'); s.slice(1, -1).split('|').forEach(c => r.append(inline(el(tag), c.trim()))); return r; };
      const hd = el('thead'), bd = el('tbody'); hd.append(row(l, 'th')); i += 2; while (i < L.length && L[i].startsWith('|')) bd.append(row(L[i++], 'td'));
      t.append(hd, bd); w.append(t); w.tabIndex = 0; box.append(w); continue;
    }
    const li = /^(?:[-•]|([۰-۹\d]+)\.)\s+/, m = l.match(li);
    if (m) { const u = el(m[1] ? 'ol' : 'ul'); if (m[1]) u.style.listStyleType = 'persian'; while (i < L.length && li.test(L[i]) && !!L[i].match(li)[1] === !!m[1]) { const e = inline(el('li'), L[i].replace(li, '')); u.append(e); i++; } if (m[1]) u.start = +DGN_ENGINE.norm(m[1]); box.append(u); continue; }
    const p = el('p'); inline(p, l); p.dir = 'auto'; box.append(p); i++;
  }
}

/* ---------- گفت‌وگوها ---------- */
let chats = read(KEY, []); if (!Array.isArray(chats)) chats = [];
let cur = null;
const persist = () => { chats = chats.slice(0, 30); chats.forEach(c => { if (c.m.length > 100) c.m = c.m.slice(-100); }); let n = JSON.stringify(chats).length; while (n > 6e5 && chats.length > 1) { chats.pop(); n = JSON.stringify(chats).length; } write(KEY, chats); };
const side = v => { document.body.classList.toggle('side', v); $('menu').setAttribute('aria-expanded', v); };
function drawList() {
  $('convs').replaceChildren(...chats.map(c => {
    const li = el('li', c === cur ? 'on' : ''), o = el('button', 'open', c.t), d = el('button', 'del', '✕'); d.setAttribute('aria-label', 'حذف ' + c.t);
    o.onclick = () => { open(c); side(false); };
    d.onclick = () => { if (confirm('این گفت‌وگو حذف شود؟')) { chats = chats.filter(x => x !== c); persist(); if (cur === c) open(null); else drawList(); } };
    li.append(o, d); return li;
  }));
}
function chipRow(a) { const r = el('div', 'chips'); a.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => ask(t); r.append(b); }); return r; }
const voice = () => window.speechSynthesis && speechSynthesis.getVoices().find(v => v.localService && /^fa/i.test(v.lang));
function bubble(m) {
  const d = el('div', 'm ' + (m.r === 'u' ? 'me' : 'ai')), b = el('div', 'b'); d.append(b);
  if (m.r === 'u') { b.textContent = m.x; b.dir = 'auto'; return d; }
  render(b, m.x);
  (m.c || []).forEach(c => { if (!c.source && !c.url) return; const s = el(c.url ? 'a' : 'span', 'src', 'منبع خبر: ' + (c.source || 'مشاهده')); if (c.url && /^https:\/\//.test(c.url)) { s.href = c.url; s.target = '_blank'; s.rel = 'noopener noreferrer'; } d.append(s); });
  const a = el('div', 'act'), cp = el('button', '', 'کپی'); cp.type = 'button';
  const plain = m.x.replace(/\*\*|^### |^```$/gm, '').trim();
  cp.onclick = () => navigator.clipboard.writeText(plain).then(() => { cp.textContent = 'کپی شد'; }, () => { cp.textContent = 'کپی نشد'; }).then(() => setTimeout(() => cp.textContent = 'کپی', 1500));
  a.append(cp);
  if (voice()) { const s = el('button', '', 'خواندن'); s.type = 'button'; s.onclick = () => { if (speechSynthesis.speaking) return speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(plain); u.voice = voice(); u.lang = 'fa-IR'; speechSynthesis.speak(u); }; a.append(s); }
  d.append(a); return d;
}
function hello() {
  const h = el('div', 'hello'); h.append(el('h2', '', 'درباره‌ی اخبار و گوشی‌ها بپرسید'), el('p', '', 'این دستیار برای همین سایت ساخته شده و بدون اتصال به هیچ سرویس بیرونی، داخل مرورگر شما کار می‌کند. محاسبه، تبدیل واحد، تاریخ و خلاصه‌سازی متن را هم بلد است.'), chipRow(eng.suggestions)); return h;
}
function open(c) {
  if (window.speechSynthesis) speechSynthesis.cancel();
  cur = c; eng.reset(); $('list').replaceChildren(...(c ? c.m.map(bubble) : [hello()])); drawList(); $('log').scrollTop = 1e9;
}
let busy = false;
async function ask(q) {
  q = q.trim(); if (!q || busy) return; busy = true;
  try {
    if (!cur) { $('list').replaceChildren(); cur = { t: q.replace(/\s+/g, ' ').slice(0, 45), m: [] }; }
    chats = [cur].concat(chats.filter(c => c !== cur));
    const me = { r: 'u', x: q }, c = cur; c.m.push(me); document.querySelectorAll('#list .chips').forEach(x => x.remove());
    const node = bubble(me); $('list').append(node); $('log').scrollTop = 1e9;
    await ready;
    let a; try { a = eng.reply(q); } catch (e) { console.error(e); a = { text: 'در پردازش این پیام خطایی رخ داد. لطفاً جور دیگری بپرسید.' }; }
    const m = { r: 'a', x: a.text }; if (a.cards) m.c = a.cards; c.m.push(m); persist();
    if (cur === c) { const n = bubble(m); if (a.chips && a.chips.length) n.append(chipRow(a.chips)); $('list').append(n); $('log').scrollTop += node.getBoundingClientRect().top - $('log').getBoundingClientRect().top - 14; }
    drawList();
  } finally { busy = false; }
}

/* ---------- رویدادها ---------- */
const q = $('q'), fit = () => { q.style.height = 'auto'; q.style.height = q.scrollHeight + 'px'; $('send').disabled = !q.value.trim(); };
q.oninput = fit;
q.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('f').requestSubmit(); } };
$('f').onsubmit = e => { e.preventDefault(); if (busy) return; const t = q.value; q.value = ''; fit(); ask(t); };
$('new').onclick = () => { open(null); side(false); q.focus(); };
$('menu').onclick = () => side(!document.body.classList.contains('side')); $('shade').onclick = () => side(false);
addEventListener('keydown', e => { if (e.key === 'Escape') side(false); });
$('theme').onclick = () => { root.classList.toggle('theme-light'); try { localStorage.setItem('theme', light() ? 'light' : 'dark'); } catch (e) {} };
$('save').onclick = () => { if (!cur) return; const u = URL.createObjectURL(new Blob(['\ufeff' + cur.m.map(m => (m.r === 'u' ? 'شما: ' : 'دستیار: ') + m.x).join('\n\n')], { type: 'text/plain' })), a = el('a'); a.href = u; a.download = 'diginewsra-chat.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1e3); };
open(null);
})();
