/* رابط دستیار مستقل. پیام‌ها از دستگاه خارج نمی‌شوند. */
(function () {
'use strict';
const $ = id => document.getElementById(id), E = DGN_ENGINE, D = DGN_AI_DATA;
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
/* کیفیت و حجم از کوچک به بزرگ */
const BRAINS = [
  { key: 'light', name: 'سبک', note: 'Gemma 3 · دانلود حدود ۵۶۰ مگابایت · مناسب گوشی؛ جواب‌های ساده', f16: 'gemma3-1b-it-q4f16_1-MLC', f32: '' },
  { key: 'strong', name: 'قوی (پیشنهادی)', note: 'Gemma 4 · دانلود حدود ۲٫۸ گیگابایت · کامپیوتر یا گوشی قوی؛ فارسی روان‌تر و دقیق‌تر', f16: 'gemma-4-E2B-it-q4f16_1-MLC', f32: 'gemma-4-E2B-it-q4f32_1-MLC' }
];
let cfg = Object.assign({ brain: '', sys: '' }, get('dgn_ai_cfg', {})), msgs = get('dgn_ai_msgs', []), file = null, busy = null, state = 'off', f16 = false;
if (!Array.isArray(msgs)) msgs = [];
const SEND = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5M5.500 11.500L12 5l6.500 6.500"/></svg>', STOP = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="4" width="16" height="16" rx="3"/></svg>';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const icon = h => { const t = document.createElement('template'); t.innerHTML = h; return t.content.firstChild; }; // فقط برای آیکون‌های ثابت همین فایل

/* ---------- موتور خودساخته: اخبار، گوشی‌ها، محاسبه، تاریخ ---------- */
const eng = E.createEngine({ model: D.model, memory: get('dgn_ai_mem', {}), onMemory: m => put('dgn_ai_mem', m) }); eng.setPhones(D.phones, []);
const ready = fetch('data.json?t=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => {
  const o = d.docs || {}, g = c => Object.keys(o).filter(k => k.startsWith(c + '/')).map(k => Object.assign({ id: k.slice(c.length + 1) }, o[k]));
  eng.setNews(g('news'), (o['settings/site'] || {}).categories); eng.setPhones(D.phones, g('phones'));
}).catch(() => {});

/* ---------- مغز زبانی در Web Worker ---------- */
let wk = null, seq = 0; const wait = new Map(), idb = location.protocol === 'file:';
function worker() {
  if (wk) return wk; const t = $('llm64');
  const url = t ? URL.createObjectURL(new Blob([Uint8Array.from(atob(t.textContent.trim()), c => c.charCodeAt(0))], { type: 'text/javascript' })) : 'ai-llm.js';
  wk = new Worker(url);
  wk.onmessage = ({ data: m }) => { const w = wait.get(m.id); if (!w) return; if (m.type === 'done') { wait.delete(m.id); w.ok(m.value); } else if (m.type === 'error') { wait.delete(m.id); w.no(Error(m.text)); } else if (w.on) w.on(m); };
  wk.onerror = () => { const e = Error('worker'); wait.forEach(w => w.no(e)); wait.clear(); wk = null; state = 'off'; status(); };
  return wk;
}
const call = (op, x, on) => new Promise((ok, no) => { const id = ++seq; wait.set(id, { ok, no, on }); worker().postMessage(Object.assign({ id, op, idb }, x)); });
const idOf = b => f16 ? b.f16 : b.f32, brain = () => BRAINS.find(b => b.key === cfg.brain);
async function gpu() { try { const a = navigator.gpu && await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); if (!a) return false; f16 = a.features.has('shader-f16'); return true; } catch (e) { return false; } }
let loadSeq = 0;
async function load(b) {
  const n = ++loadSeq; state = 'load'; cfg.brain = b.key; status('در حال آماده‌سازی…', 0);
  try {
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    await call('load', { model: idOf(b) }, m => { if (n === loadSeq) status((/fetch|download/i.test(m.text) ? 'دانلود مدل: ' : 'بارگذاری مدل: ') + E.fa(Math.round(m.value * 100)) + '٪', m.value); });
    if (n !== loadSeq) return; state = 'on'; put('dgn_ai_cfg', cfg); status('آماده است. همه‌چیز روی همین دستگاه پردازش می‌شود.'); if (!msgs.length) all();
  } catch (e) {
    if (n !== loadSeq) return; console.error(e); state = 'off'; cfg.brain = ''; put('dgn_ai_cfg', cfg); const t = e.message;
    status(/quota|storage/i.test(t) ? 'فضای خالی مرورگر کافی نیست.' : /memory|lost|buffer|allocate/i.test(t) ? 'حافظه‌ی این دستگاه برای این مدل کافی نیست؛ مدل کوچک‌تر را امتحان کنید.' : /fetch|network|Cache|load/i.test(t) ? 'دانلود کامل نشد. اینترنت و دسترسی به huggingface.co را بررسی کنید و دوباره بزنید؛ بخش‌های دانلودشده حفظ می‌شوند.' : 'این مدل روی دستگاه شما اجرا نشد: ' + t.slice(0, 140));
  }
}
function status(t, p) {
  $('who').classList.toggle('off', state !== 'on'); if (t != null) $('st').textContent = t;
  $('prog').hidden = state !== 'load'; if (p != null) $('prog').querySelector('i').style.width = p * 100 + '%';
  $('foot').textContent = state === 'on' ? 'روی دستگاه شما اجرا می‌شود و ممکن است اشتباه کند.' : state === 'load' ? t || 'در حال بارگذاری مدل…' : 'حالت سبک: اخبار سایت، گوشی‌ها، محاسبه و تاریخ';
  $('rm').hidden = state !== 'on';
  $('brains').replaceChildren(...BRAINS.map(b => { const x = el('button', 'brain'); x.type = 'button'; x.disabled = state === 'load' || !!busy; x.setAttribute('aria-pressed', state === 'on' && cfg.brain === b.key); x.append(el('b', '', b.name), el('span', '', b.note)); x.onclick = async () => { if (state === 'on' && cfg.brain === b.key) return; if (!await gpu()) { $('st').textContent = NOGPU; return; } if (!idOf(b)) { $('st').textContent = 'گرافیک این دستگاه از مدل سبک پشتیبانی نمی‌کند (shader-f16 ندارد). مدل قوی را امتحان کنید.'; return; } load(b); }; return x; }));
}
const NOGPU = 'این مرورگر یا دستگاه WebGPU ندارد و مدل زبانی روی آن اجرا نمی‌شود. آخرین نسخه‌ی Chrome یا Edge (یا Safari ۲۶ به بعد) را امتحان کنید. حالت سبک همچنان کار می‌کند.';

/* ---------- انتخاب پاسخ‌دهنده ---------- */
const OPEN = /بنویس|بساز(?! رمز)|شعر|داستان|ترجمه|بازنویسی|چرا|چطور|چگونه|توضیح بده|نظرت|ایده|پیشنهاد بده|برنامه|نامه|ایمیل|کد |متن |translate|write|explain|why|how/i;
function system(data) {
  return ['تو یک دستیار دانا، صمیمی و دقیق هستی. همیشه به زبان کاربر و با فارسی روان و درست جواب بده. اول جواب اصلی را بگو و بعد، اگر لازم بود، کوتاه توضیح بده.',
    'چیزی را که نمی‌دانی حدس نزن و بگو مطمئن نیستی. به اینترنت وصل نیستی و از قیمت‌ها و خبرهای امروز خبر نداری.', 'تاریخ امروز: ' + new Date().toLocaleDateString('fa-IR', { dateStyle: 'full' }) + '.',
    eng.memory.name && 'اسم کاربر: ' + eng.memory.name + '.', cfg.sys && 'لحن خواسته‌شده: ' + cfg.sys, data && 'این داده از سایت است؛ اگر به سؤال مربوط است از آن استفاده کن:\n' + data].filter(Boolean).join('\n');
}
function history(max) { const o = []; let n = 0; for (let i = msgs.length - 1; i >= 0 && o.length < 10; i--) { const x = msgs[i].x + (msgs[i].f ? '\n\nمتن فایل:\n' + msgs[i].f : ''); n += x.length; if (o.length && n > max) break; o.unshift({ role: msgs[i].r === 'u' ? 'user' : 'assistant', content: x }); } while (o.length && o[0].role !== 'user') o.shift(); return o; }

/* ---------- نمایش Markdown؛ متن مدل هرگز وارد innerHTML نمی‌شود ---------- */
function inline(p, s) {
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>()\]]+)|\*([^*\s][^*]*)\*/g; let i = 0, m;
  const link = (u, t) => { const a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  while ((m = re.exec(s))) { p.append(s.slice(i, m.index)); i = re.lastIndex; p.append(m[1] ? el('code', '', m[1]) : m[2] ? inline(el('strong'), m[2]) : m[3] ? link(m[4], m[3]) : m[5] ? link(m[5], m[5]) : el('em', '', m[6])); }
  p.append(s.slice(i)); return p;
}
function md(box, text) {
  box.replaceChildren(); const L = text.replace(/\r/g, '').split('\n'), LI = /^\s*(?:[-*•]|([\d۰-۹]+)[.)])\s+/; let i = 0;
  while (i < L.length) {
    const l = L[i]; let m;
    if (!l.trim()) { i++; continue; }
    if (/^\s*```/.test(l)) { const c = []; i++; while (i < L.length && !/^\s*```/.test(L[i])) c.push(L[i++]); i++; box.append(el('pre', '', c.join('\n'))); continue; }
    if ((m = l.match(/^#{1,6}\s+(.*)/))) { box.append(inline(el('h3'), m[1])); i++; continue; }
    if (/^\s*([-*_])\1{2,}\s*$/.test(l)) { i++; continue; }
    if (l.includes('|') && /^\s*\|?\s*:?-{2,}[-:|\s]*$/.test(L[i + 1] || '')) {
      const w = el('div', 'tw'), t = el('table'), row = (s, g) => { const r = el('tr'); s.trim().replace(/^\||\|$/g, '').split('|').forEach(c => r.append(inline(el(g), c.trim()))); return r; };
      t.append(row(l, 'th')); i += 2; while (i < L.length && L[i].includes('|')) t.append(row(L[i++], 'td')); w.append(t); w.tabIndex = 0; box.append(w); continue;
    }
    if (/^>\s?/.test(l)) { const c = []; while (i < L.length && /^>\s?/.test(L[i])) c.push(L[i++].replace(/^>\s?/, '')); box.append(inline(el('blockquote'), c.join(' '))); continue; }
    if ((m = l.match(LI))) { const num = !!m[1], u = el(num ? 'ol' : 'ul'); if (num) { u.style.listStyleType = 'persian'; u.start = +m[1].replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); } while (i < L.length) { const x = L[i].match(LI); if (x && !!x[1] === num) { const e = el('li'); u.append(inline(e, L[i].replace(LI, ''))); i++; } else if (!L[i].trim() && (L[i + 1] || '').match(LI)) i++; else break; } box.append(u); continue; }
    const p = el('p'); p.dir = 'auto'; box.append(inline(p, l)); i++;
  }
}

/* ---------- رسم گفت‌وگو ---------- */
const bot = () => $('who').querySelector('.bot').cloneNode(true), bottom = () => { $('log').scrollTop = 1e9; };
function draw(m, i) {
  const r = el('div', 'row ' + (m.r === 'u' ? 'me' : 'ai')), col = el('div', 'col'), b = el('div', 'bub'), pic = el('span', 'pic'); pic.append(icon('<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8.500" r="4"/><path d="M4 21c0-4.500 3.600-7 8-7s8 2.500 8 7z"/></svg>'));
  r.append(m.r === 'u' ? pic : bot(), col); col.append(b); r._b = b; r._c = col;
  if (m.r === 'u') { b.textContent = m.x + (m.fn ? '\n📎 ' + m.fn : ''); b.dir = 'auto'; } else if (m.x) { md(b, m.x); finish(r, m, i); }
  return r;
}
function finish(r, m, i) {
  const t = el('span', 'tag'); t.append(icon('<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M10 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 15l.9 2.600 2.600.9-2.600.9L19 22l-.9-2.600-2.600-.9 2.600-.9z"/></svg>'), m.l ? 'پاسخ هوش مصنوعی' : 'پاسخ از داده‌ی سایت'); r._c.append(t);
  (m.s || []).forEach(x => { if (!/^https:\/\//.test(x.url || '')) return; const s = el('div', 'src'), a = el('a', '', 'منبع خبر: ' + (x.source || x.title)); a.href = x.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; s.append(a); r._c.append(s); });
  const a = el('div', 'act'), add = (n, f) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => f(b); a.append(b); return b; };
  add('کپی', b => navigator.clipboard.writeText(m.x).then(() => 'کپی شد', () => 'کپی نشد').then(x => { b.textContent = x; setTimeout(() => b.textContent = 'کپی', 1500); }));
  const v = window.speechSynthesis && speechSynthesis.getVoices().find(v => v.localService && /^fa/i.test(v.lang));
  if (v) add('خواندن', () => { if (speechSynthesis.speaking) return speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(m.x.replace(/[*#`|]/g, '')); u.voice = v; speechSynthesis.speak(u); });
  if (i === msgs.length - 1 && state === 'on') add(m.l ? 'پاسخ دوباره' : 'پاسخ با مغز زبانی', () => { if (busy) return; msgs.pop(); r.remove(); run(true); }).dataset.again = 1;
  r._c.append(a); if (m.c && i === msgs.length - 1) r._c.append(chips(m.c));
}
const chips = l => { const s = el('div', 'sug'); s.dataset.again = 1; l.forEach(t => { const b = el('button', '', t); b.type = 'button'; b.onclick = () => ask(t); s.append(b); }); return s; };
function all() {
  const box = $('in'); box.replaceChildren();
  if (!msgs.length) {
    const on = state === 'on', h = el('div', 'hi'); h.append(el('h1', '', 'سلام! چه کمکی از دستم برمی‌آید؟'), el('p', '', on ? 'هر سؤالی دارید بپرسید یا بخواهید متنی بنویسم. همه‌چیز روی دستگاه خودتان می‌ماند.' : 'از اخبار سایت، گوشی‌ها، محاسبه و تاریخ بپرسید.'), chips(on ? ['چطور تمرکزم را بیشتر کنم؟', 'یک ایمیل رسمی برای مرخصی بنویس', 'آخرین اخبار', 'مقایسه S26 Ultra با iPhone 18 Pro Max'] : eng.suggestions)); box.append(h);
    if (state === 'off') { const n = el('div', 'note', 'برای گفت‌وگوی آزاد، نوشتن متن و سؤال‌های عمومی '), b = el('button', '', 'مغز زبانی را فعال کنید'); b.type = 'button'; b.onclick = () => settings(); n.append(b, '. یک بار دانلود می‌شود و رایگان است.'); box.append(n); }
  } else msgs.forEach((m, i) => box.append(draw(m, i)));
  bottom();
}
const save = () => put('dgn_ai_msgs', msgs.slice(-60).map(m => ({ r: m.r, x: m.x, s: m.s, l: m.l, fn: m.fn })));

/* ---------- ارسال ---------- */
function setBusy(b) { busy = b; $('send').replaceChildren(icon(b ? STOP : SEND)); $('send').classList.toggle('busy', !!b); $('send').setAttribute('aria-label', b ? 'توقف' : 'ارسال'); fit(); }
async function run(force) {
  document.querySelectorAll('[data-again]').forEach(x => x.remove());
  const u = msgs[msgs.length - 1], mine = msgs, me = { stop: false }, m = { r: 'a', x: '' }, r = draw(m); $('in').append(r);
  const w = el('div', 'wait'); w.append(el('i'), 'در حال فکر کردن…'); r._b.replaceChildren(w); setBusy(me); bottom(); let raf = 0;
  try {
    await ready; const on = state === 'on'; let a = null;
    if (!(on && (force || u.f))) { try { a = eng.reply(u.f ? u.x + '\n' + u.f : u.x); } catch (e) { console.error(e); } }
    const sure = a && !a.kind, tool = /^\s*(یاد بگیر|به خاطر بسپار|فراموش کن)|رمز|پسورد/.test(u.x);
    if (a && (!on || (sure && (tool || !OPEN.test(u.x))))) {
      m.x = a.text; m.s = a.cards; m.c = a.chips; if (!on && a.kind === 'unknown') { m.c = undefined; m.x = state === 'load' ? 'برای این سؤال به مغز زبانی نیاز دارم که هنوز در حال بارگذاری است. چند لحظه‌ی دیگر دوباره بپرسید.' : 'پاسخ این در داده‌های سایت نیست. اگر مغز زبانی را از منوی ⋯ فعال کنید، به سؤال‌های عمومی هم جواب می‌دهم.'; }
    } else {
      eng.reset(); m.l = 1; let raw = '';
      const why = await call('chat', { messages: [{ role: 'system', content: system(eng.context(u.x)) }].concat(history(4200)) }, d => {
        raw += d.text; m.x = raw.replace(/<\|channel>[\s\S]*?(<channel\|>|$)/g, '').trimStart();
        raf = raf || requestAnimationFrame(() => { raf = 0; if (!m.x) return; const L = $('log'), near = L.scrollHeight - L.scrollTop - L.clientHeight < 90; md(r._b, m.x); if (near) bottom(); });
      });
      if (!m.x) m.x = me.stop ? '(متوقف شد)' : 'این بار پاسخی ساخته نشد. «پاسخ دوباره» را بزنید.'; else if (why === 'length' && !me.stop) m.x += '\n\n(پاسخ به سقف طول رسید؛ بنویسید «ادامه بده».)';
    }
  } catch (e) { console.error(e); m.x = (m.x ? m.x + '\n\n' : '') + 'مغز زبانی متوقف شد؛ احتمالاً حافظه‌ی دستگاه کم آمد. صفحه را تازه کنید یا مدل کوچک‌تری انتخاب کنید.'; state = 'off'; }
  cancelAnimationFrame(raf); setBusy(null); status(); if (mine !== msgs) return;
  msgs.push(m); md(r._b, m.x); finish(r, m, msgs.length - 1); save(); bottom();
}
function ask(t) {
  t = t.trim(); if (busy || (!t && !file)) return; if (!msgs.length) $('in').replaceChildren(); $('in').querySelectorAll('.note').forEach(x => x.remove());
  const m = { r: 'u', x: t || 'این فایل را خلاصه کن:' }; if (file) { m.f = file.t; m.fn = file.n; } msgs.push(m); $('in').append(draw(m)); setFile(null); save(); run();
}

/* ---------- ورودی‌ها، منو، پنجره ---------- */
const q = $('q'); function fit() { q.style.height = 'auto'; q.style.height = q.scrollHeight + 'px'; $('send').disabled = !busy && !q.value.trim() && !file; }
q.oninput = fit; q.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busy) $('f').requestSubmit(); } };
const stop = () => { if (busy) { busy.stop = true; if (wk) wk.postMessage({ op: 'stop' }); } };
$('f').onsubmit = e => { e.preventDefault(); if (busy) return stop(); const t = q.value; if (!t.trim() && !file) return; q.value = ''; ask(t); fit(); };
function setFile(f) { file = f; $('pre').hidden = !f; if (f) $('preN').textContent = '📎 ' + f.n + (f.cut ? ' (فقط ابتدای فایل خوانده می‌شود)' : ''); fit(); }
$('att').onclick = () => $('file').click(); $('preX').onclick = () => setFile(null);
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const t = (await f.slice(0, 40000).text()).replace(/\r/g, ''); if (t.includes('\0')) { $('foot').textContent = 'فقط فایل متنی پشتیبانی می‌شود.'; return; } setFile({ n: f.name, t: t.slice(0, 4000), cut: t.length > 4000 || f.size > 40000 }); };
const menu = v => { $('menu').hidden = !v; $('more').setAttribute('aria-expanded', v); }, ideas = v => { $('ideas').hidden = !v; $('spark').setAttribute('aria-expanded', v); };
[['خلاصه کن', 'خلاصه کن:\n'], ['روان بازنویسی کن', 'این متن را روان و بدون غلط بازنویسی کن:\n'], ['به انگلیسی ترجمه کن', 'این متن را به انگلیسی ترجمه کن:\n'], ['ساده توضیح بده', 'این را خیلی ساده توضیح بده: ']].forEach(([n, t]) => { const b = el('button', '', n); b.type = 'button'; b.onclick = () => { q.value = t + q.value; fit(); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }; $('ideas').append(b); });
$('spark').onclick = e => { e.stopPropagation(); menu(false); ideas($('ideas').hidden); }; $('more').onclick = e => { e.stopPropagation(); ideas(false); menu($('menu').hidden); };
document.addEventListener('click', () => { menu(false); ideas(false); }); document.addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); ideas(false); } });
function settings() { $('sys').value = cfg.sys; status(); $('dlg').showModal(); }
$('dlg').onclose = () => { cfg.sys = $('sys').value.trim(); put('dgn_ai_cfg', Object.assign({}, cfg, { brain: state === 'on' ? cfg.brain : get('dgn_ai_cfg', {}).brain || '' })); }; $('cancel').onclick = () => $('dlg').close();
$('rm').onclick = async () => { const b = brain(); if (!b || busy) return; $('st').textContent = 'در حال حذف…'; try { await call('delete', { model: idOf(b) }); state = 'off'; cfg.brain = ''; put('dgn_ai_cfg', cfg); status('مدل از این دستگاه حذف شد.'); if (!msgs.length) all(); } catch (e) { status('حذف نشد: ' + e.message.slice(0, 100)); } };
$('mNew').onclick = () => { stop(); msgs = []; eng.reset(); save(); setFile(null); all(); q.focus(); }; $('mSet').onclick = settings;
const dark = v => document.documentElement.classList.toggle('dark', v); let th = null; try { th = localStorage.getItem('theme'); } catch (e) {} dark(th ? th === 'dark' : !matchMedia('(prefers-color-scheme: light)').matches); $('mTheme').onclick = () => { try { localStorage.setItem('theme', dark() ? 'dark' : 'light'); } catch (e) {} };
$('mSave').onclick = () => { if (!msgs.length) return; const u = URL.createObjectURL(new Blob(['\ufeff' + msgs.map(m => (m.r === 'u' ? 'شما: ' : 'دستیار: ') + m.x).join('\n\n')], { type: 'text/plain' })), a = el('a'); a.href = u; a.download = 'chat.txt'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); };
$('size').onclick = () => $('win').classList.toggle('big'); const show = v => { $('win').hidden = !v; $('fab').hidden = v; if (v) bottom(); }; $('close').onclick = () => show(false); $('fab').onclick = () => show(true);

if (msgs.length && msgs[msgs.length - 1].r === 'u') msgs.pop();
setBusy(null); all();
/* مدلی که قبلاً نصب شده خودکار از حافظه‌ی دستگاه بالا می‌آید؛ بدون اجازه چیزی دانلود نمی‌شود */
(async () => { const b = brain(); if (b && await gpu() && idOf(b)) { const has = await call('has', { model: idOf(b) }).catch(() => false); if (has) return load(b); } if (state !== 'load') { cfg.brain = ''; status(); } })();
status();
})();
