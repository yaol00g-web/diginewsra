'use strict';
{
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]), two = n => fa(String(n).padStart(2, '0'));
const norm = s => String(s || '').toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200f]/g, ' ').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const TRI = '<svg viewBox="0 0 8 10" aria-hidden="true"><path d="M8 0v10L0 5z"/></svg>', TRIR = '<svg viewBox="0 0 8 10" aria-hidden="true"><path d="M0 0v10l8-5z"/></svg>';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const mob = () => matchMedia('(max-width:760px),(orientation:portrait) and (max-width:1100px)').matches;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const DF = (() => { try { return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return null; } })();
const day = t => { const d = new Date(typeof t === 'number' ? t : t + 'T12:00:00'); return isNaN(d) ? '' : DF ? DF.format(d) : fa(d.toLocaleDateString()); };
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2600); };

/* ================= داده ================= */
const CACHE = 'dgn_cache_v2';
const DEF_SITE = { siteName: 'DIGINEWSRA', tagline: '', sectionTitle: 'اخبار دنیای دیجیتال', latestTitle: 'تازه‌ترین‌ها', footer: 'اخبار دنیای دیجیتال · طراحی شده با همکاری شما', bg: { type: 'video' }, articleBg: { type: 'video' } };
const PRESETS = {
  aurora: 'radial-gradient(circle at 15% 10%,rgba(78,200,255,.55),transparent 38%),radial-gradient(circle at 85% 20%,rgba(198,142,255,.5),transparent 40%),radial-gradient(circle at 50% 100%,rgba(91,232,176,.4),transparent 45%),#06080d',
  nebula: 'radial-gradient(circle at 20% 20%,rgba(255,77,160,.45),transparent 40%),radial-gradient(circle at 80% 70%,rgba(90,60,255,.5),transparent 45%),#07050f',
  ocean: 'linear-gradient(160deg,#021a2b 0%,#04435f 50%,#021018 100%)',
  ember: 'radial-gradient(circle at 80% 10%,rgba(255,122,61,.5),transparent 42%),radial-gradient(circle at 10% 90%,rgba(255,77,77,.35),transparent 45%),#0d0706',
  mono: 'linear-gradient(180deg,#15171c,#050506)'
};
let SITE = { ...DEF_SITE }, CATS = [], NEWS = [], DOCS = null;
const places = n => Array.isArray(n.places) ? n.places : n.placement === 'hidden' ? [] : [n.placement || 'grid', 'grid'];
const cats = n => [n.cat, ...(Array.isArray(n.cats) ? n.cats : [])].filter(Boolean);
const newest = (a, b) => !!b.pinned - !!a.pinned || String(b.ts || '').localeCompare(String(a.ts || '')) || (b.updatedAt || 0) - (a.updatedAt || 0);
const live = () => NEWS.filter(n => n.published !== false && places(n).length);
function slider() {
  const l = live(), h = l.filter(n => places(n).includes('headline')).sort(newest), s = l.filter(n => !places(n).includes('headline') && places(n).includes('slider')).sort(newest);
  return h.concat(s).slice(0, 12);
}
const catOf = k => CATS.find(c => c.key === k) || { key: '', label: 'عمومی' };
function apply(docs) {
  DOCS = docs; const s = docs['settings/site'] || {};
  SITE = { ...DEF_SITE, ...Object.fromEntries(Object.entries(s).filter(([, v]) => v != null && v !== '')) };
  const col = c => Object.keys(docs).filter(k => k.startsWith(c + '/')).map(k => ({ ...docs[k], id: k.slice(c.length + 1) }));
  NEWS = col('news'); CATS = (s.categories || []).filter(c => c && c.key);
  [...new Set(NEWS.map(n => n.cat))].forEach(k => { if (k && !CATS.some(c => c.key === k)) CATS.push({ key: k, label: k }); });
  C.owner(col('replies').filter(r => r.owner)); if (SITE.commentsBlob) C.blob(SITE.commentsBlob);
}

/* ================= نظرات: محلی، ابری (jsonblob) یا Firebase ================= */
const C = (() => {
  const LS = 'diginewsra_comments_v1', subs = new Set(); let blob = '', data = { comments: [], replies: [] }, own = [], fb = null;
  const uid = () => Date.now() + '-' + Math.random().toString(36).slice(2), emit = () => subs.forEach(f => f());
  const url = () => 'https://jsonblob.com/api/jsonBlob/' + blob;
  async function pull() { const r = await fetch(url(), { headers: { Accept: 'application/json' }, cache: 'no-store' }); if (!r.ok) throw 0; const j = await r.json(); return data = { comments: j.comments || [], replies: j.replies || [] }; }
  async function push(f) { const d = await pull(); f(d); const r = await fetch(url(), { method: 'PUT', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw 0; data = d; emit(); }
  const locSet = l => { try { localStorage.setItem(LS, JSON.stringify(l)); } catch (e) { throw e; } emit(); };
  const cfg = window.DGN_FIREBASE || {};
  if (cfg.apiKey && !/PASTE|YOUR/i.test(cfg.apiKey)) (async () => {
    const js = s => new Promise((y, n) => { const e = document.createElement('script'); e.src = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-' + s + '-compat.js'; e.onload = y; e.onerror = n; document.head.append(e); });
    try { await js('app'); await js('firestore'); firebase.initializeApp(cfg); fb = firebase.firestore(); ['comments', 'replies'].forEach(c => fb.collection(c).onSnapshot(s => { data[c] = s.docs.map(d => ({ id: d.id, ...d.data() })); emit(); }, console.warn)); } catch (e) { console.warn('Firebase', e); }
  })();
  return {
    shared: () => !!(blob || fb),
    list() {
      if (!blob && !fb) return store.get(LS, []).map(c => ({ ...c, replies: (c.replies || []).concat(own.filter(r => r.cid === c.id)) }));
      const rs = data.replies.map(r => fb ? r : { ...r, owner: false }).concat(own);
      return data.comments.map(c => ({ ...c, replies: rs.filter(r => r.cid === c.id).sort((a, b) => a.ts - b.ts) }));
    },
    async add(name, text, ref) {
      const c = { name: name.slice(0, 40), text: text.slice(0, 1000), ts: Date.now(), ref: ref ? { id: String(ref.id).slice(0, 80), title: ref.title.slice(0, 140) } : null };
      if (fb) await fb.collection('comments').add(c); else if (blob) await push(d => d.comments.push({ id: uid(), ...c })); else locSet([...store.get(LS, []), { id: uid(), ...c, replies: [] }]);
    },
    async reply(cid, name, text) {
      const r = { name: name.slice(0, 40), text: text.slice(0, 700), ts: Date.now() };
      if (fb) return void await fb.collection('replies').add({ cid, ...r, owner: false }); if (blob) return push(d => d.replies.push({ id: uid(), cid, ...r }));
      const l = store.get(LS, []), t = l.find(x => x.id === cid); if (!t) throw 0; (t.replies = t.replies || []).push({ id: uid(), ...r }); locSet(l);
    },
    owner(l) { own = l; emit(); }, blob(id) { id = String(id).split('/').pop(); if (blob === id) return; blob = id; const p = () => document.hidden || pull().then(emit, () => {}); p(); setInterval(p, 20000); },
    on(f) { subs.add(f); return () => subs.delete(f); }
  };
})();

/* ================= عکس‌ها ================= */
const direct = n => { const i = String(n.img || ''); return /^(https?:\/\/|images\/)/i.test(i) ? i : /^\d+$/.test(i) ? `https://images.pexels.com/photos/${i}/pexels-photo-${i}.jpeg` : ''; };
/* عکس‌های خود سایت مستقیم؛ عکس‌های بیرونی اول از پراکسی، بعد از آدرس اصلی */
const local = u => /^images\//.test(u) || u.includes('.github.io/');
/* عکس بزرگ‌تر از نیاز صفحه گرفته نمی‌شود */
const maxW = Math.ceil(Math.max(screen.width, 360) * Math.min(devicePixelRatio || 1, 2) / 160) * 160;
const thumb = (u, w) => local(u) ? u : `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=${Math.min(w, maxW)}&output=webp&q=76`;
const img = (n, w, eager) => { const d = direct(n); return d ? `<img alt="" ${eager ? '' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" data-d="${esc(d)}" src="${esc(thumb(d, w))}">` : ''; };
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.parentNode.classList.add('ok'); }, true);
document.addEventListener('error', e => { const i = e.target; if (i.tagName !== 'IMG') return; if (i.dataset.d && !i.dataset.r) { i.dataset.r = 1; i.src = i.dataset.d; } else i.remove(); }, true);
const ICON = { apple: 'apple', xiaomi: 'xiaomi', motorola: 'motorola', vivo: 'vivo', tesla: 'tesla', samsung: 'samsung', huawei: 'huawei', honor: 'honor', google: 'google', sony: 'sony', oneplus: 'oneplus', oppo: 'oppo' };
/* نشان دسته‌هایی که برند نیستند: تراشه و سیاره */
const EXTRA = {
  ai: 'M9 2v3H7a2 2 0 0 0-2 2v2H2v2h3v2H2v2h3v2a2 2 0 0 0 2 2h2v3h2v-3h2v3h2v-3h2a2 2 0 0 0 2-2v-2h3v-2h-3v-2h3V9h-3V7a2 2 0 0 0-2-2h-2V2h-2v3h-2V2zM7 7h10v10H7zm3 3v4h4v-4z',
  digital: 'M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7l1 3h2v2H7v-2h2l1-3H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9h16V6z'
};
const iconOf = k => EXTRA[k] || (window.DGN_ICONS || {})[ICON[k]] || '';
const badge = (k, cls = '') => iconOf(k) ? `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${iconOf(k)}"/></svg>` : '';
const pic = (n, w, eager) => `<span class="pic" style="--c:${colOf(n.cat)}"><span class="fb">${badge(n.cat) || esc(catOf(n.cat).label.slice(0, 2))}</span>${img(n, w, eager)}</span>`;
const cleanSpec = s => String(s).replace(/^[^\p{L}\p{N}]+/u, '').trim();
/* رنگ دسته‌ها از یک خانواده است (آبی، نیلی، بنفش) تا با صفحه هماهنگ بماند؛ خبر همیشه در تب تازه باز می‌شود */
const TINT = ['#8f7bff', '#5f9dff', '#a878ff', '#4db2ff', '#7a90ff', '#b48dff', '#4f86ff', '#98a4ff'];
const colOf = k => TINT[Math.max(0, CATS.findIndex(c => c.key === k)) % TINT.length];
const link = n => `href="#n-${esc(encodeURIComponent(n.id))}" target="_blank" rel="noopener" style="--c:${colOf(n.cat)}"`;
const tag = n => `<span class="tag"><b>${esc(catOf(n.cat).label)}</b><span>${day(n.ts)}</span></span>`;
const card = (n, size = '', i = 0) => `<a class="card rv v${i % 4} ${size}" ${link(n).replace('style="', `style="--i:${i % 3};`)}>${pic(n, size ? 1000 : 640)}<span class="tx">${tag(n)}<h3>${esc(n.title)}</h3><p><span>${esc(n.summary)}</span></p></span></a>`;
const row = (n, i) => `<a class="row rv v${1 + i % 2}" ${link(n)}><span class="no">${two(i + 1)}</span><h3>${esc(n.title)}</h3>${tag(n)}${pic(n, 300)}</a>`;
const SIZES = ['t7', 't5', '', '', '', 't5', 't7', '', '', ''];

/* ================= دستگاه کند =================
   از روی مشخصات دستگاه یا نرخ واقعی فریم‌ها، نسخه‌ی سبک روشن می‌شود و یک روز به یاد می‌ماند. */
const slowHint = (navigator.connection || {}).saveData || navigator.deviceMemory <= 3 || navigator.hardwareConcurrency <= 3 || store.get('dgn_lite', 0) > Date.now();
let lite = false, watching = false;
const setLite = () => { if (lite) return; lite = true; document.documentElement.classList.add('lite'); };
if (slowHint) setLite();
function watch() {
  if (lite || watching || document.hidden) return; watching = true; let last = 0; const gaps = [];
  requestAnimationFrame(function k(t) {
    if (last) gaps.push(t - last); last = t; if (gaps.length < 60) return requestAnimationFrame(k);
    watching = false; gaps.sort((x, y) => x - y); if (document.hidden) return;
    if (gaps[30] > 24 || gaps[48] > 34) { setLite(); store.set('dgn_lite', Date.now() + 864e5); }
  });
}
setTimeout(watch, 3500);
/* حرکت‌های پیوسته فقط وقتی در دید هستند کار می‌کنند */
const lively = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('live', e.isIntersecting))); $$('.mq,.duo').forEach(e => lively.observe(e));

/* ================= ورود با اسکرول ================= */
const seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; seen.unobserve(t); t.classList.add('in'); setTimeout(() => { t.classList.remove('rv', 'v0', 'v1', 'v2', 'v3'); if (t.classList.contains('card') && !lite) t.classList.add('go'); }, 1500); }), { threshold: .08, rootMargin: '0px 0px -5% 0px' });
const reveal = r => $$('.rv:not(.in)', r).forEach(e => seen.observe(e));

/* ================= صفحه‌ی اصلی ================= */
let SL = [], at = 0, lim = 8, timer = 0, page = 'home', onHero = true, HOT = [], fi = 0;
let built = false;
function build() {
  built = true;
  const L = live().sort(newest); SL = slider(); if (!SL.length) SL = L.slice(0, 8); at = 0;
  const CL = CATS.map(c => ({ ...c, list: L.filter(n => cats(n).includes(c.key)) })).filter(c => c.list.length);
  $('#lt').textContent = SITE.latestTitle; $$('#cur b').forEach(b => b.textContent = SITE.siteName);
  $('#foot').innerHTML = `<div><div class="bn">${esc(SITE.siteName)}</div><p>${esc(SITE.footer)}</p><p>${fa(L.length)} خبر در ${fa(CL.length)} دسته</p></div><div><h3>دسته‌ها</h3><ul>${CL.map(c => `<li><button data-go="c-${esc(c.key)}">${esc(c.label)}</button></li>`).join('')}</ul></div><div><h3>بخش‌ها</h3><ul class="o1"><li><button data-go="compare">مقایسه گوشی</button></li><li><button data-go="ai">DIGINEWSRA AI</button></li><li><button data-go="comments">نظرات</button></li><li><button data-go="home">برگشت به بالا</button></li></ul></div>`;
  $('#cd').innerHTML = CL.map((c, i) => `<button class="cp" data-go="c-${esc(c.key)}" style="--c:${colOf(c.key)};--i:${i}">${badge(c.key, /samsung|vivo/.test(c.key) ? 'w' : '')}<span>${esc(c.label)}</span><small>${fa(c.list.length)}</small></button>`).join('');
  slide(0, true); clearTimeout(restT); restT = setTimeout(() => rest(L, CL), 60);
}
let restT = 0;
function rest(L, CL) {
  /* از هر دسته یکی‌یکی، تا داغ‌ترین‌ها متنوع باشد */
  HOT = []; for (let k = 0; HOT.length < 10 && k < 6; k++) CL.forEach(c => { const n = c.list.filter(x => !SL.slice(0, 1).includes(x))[k]; if (n && HOT.length < 10 && !HOT.includes(n)) HOT.push(n); });
  $('#flow').innerHTML = HOT.map((n, i) => `<a class="fc" data-i="${i}" draggable="false" ${link(n)}>${pic(n, 800)}<span class="tx">${tag(n)}<h3>${esc(n.title)}</h3></span></a>`).join(''); fi = 0; flow();
  const line = l => l.concat(l).join('');
  $('#mq').innerHTML = `<div>${line(CL.map(c => `<a href="#c-${esc(c.key)}" tabindex="-1" style="--c:${colOf(c.key)}">${badge(c.key)}${esc(c.label)}</a>`))}</div><div>${line(L.slice(0, 7).map(n => `<a tabindex="-1" ${link(n)}>${badge(n.cat)}${esc(n.title)}</a>`))}</div>`;
  $('#pans').innerHTML = CL.map((c, i) => { const p = c.list.find(n => direct(n)) || c.list[0]; return `<div class="pan${i ? '' : ' act'}" style="--c:${colOf(c.key)}">${pic(p, 1000)}${badge(c.key, 'ic')}<span class="ver">${esc(c.label)}</span><div class="in2"><h3>${esc(c.label)}<small>${fa(c.list.length)} خبر</small></h3>${c.list.slice(0, 3).map(n => `<a ${link(n)}>${esc(n.title)}</a>`).join('')}<button class="cta" data-go="c-${esc(c.key)}"><b>همه‌ی خبرها</b><i>${TRI}</i></button></div></div>`; }).join('');
  $('#latest').innerHTML = L.slice(0, 10).map((n, i) => card(n, SIZES[i], i)).join('') || '<p class="none">هنوز خبری منتشر نشده.</p>';
  const T = {}; L.forEach(n => { if (n.folder && n.folder !== 'خبر') T[n.folder] = (T[n.folder] || 0) + 1; });
  const tp = Object.entries(T).sort((x, y) => y[1] - x[1]).slice(0, 12); $('#topw').hidden = !tp.length;
  $('#tops').innerHTML = tp.map(t => `<button data-q="${esc(t[0])}">${esc(t[0])}<small>${fa(t[1])}</small></button>`).join('');
  more(); reveal($('#home')); hue();
}
function more() { const l = live().sort(newest).slice(10); $('#rows').innerHTML = l.slice(0, lim).map(row).join(''); $('#rows').hidden = !l.length; $('#lm').innerHTML = l.length > lim ? `<button class="cta"><b>${fa(l.length - lim)} خبر دیگر</b><i>${TRI}</i></button>` : ''; reveal($('#rows')); }
$('#lm').onclick = () => { const o = lim; lim += 10; more(); $$('#rows .rv').slice(0, o).forEach(e => e.classList.add('in')); };
function slide(i, first) {
  if (!SL.length) return; at = (i + SL.length) % SL.length; const n = SL[at];
  $('#hero').style.setProperty('--c', colOf(n.cat));
  $('#hc').innerHTML = `<div class="eye"><span class="m"><span><b>${esc(catOf(n.cat).label)}</b> · ${day(n.ts)}</span></span></div><h1><span class="m" style="--d:1"><span>${esc(n.title)}</span></span></h1><p class="f" style="--d:3">${esc(n.summary)}</p><div class="f" style="--d:4"><a class="cta" href="#n-${esc(encodeURIComponent(n.id))}" target="_blank" rel="noopener"><b>خواندن خبر</b><i>${TRI}</i></a></div>`;
  hue(); $('#hi').textContent = two(at + 1); $('#ht').textContent = '/ ' + two(SL.length);
  /* هر عکس با یک نوع برش تازه وارد می‌شود */
  const s = $('#shot'), old = [...s.children]; s.insertAdjacentHTML('beforeend', pic(n, 1200, true).replace('class="pic"', `class="pic w${at % 4}"`)); setTimeout(() => old.forEach(o => o.remove()), 1250);
  const h = $('#hero'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on');
  const T = [0, 1, 2, 3].map(k => (at + k) % SL.length).filter((k, i, r) => r.indexOf(k) === i); $('#th').innerHTML = T.map((k, i) => `<button data-t="${k}"${i ? '' : ' class="on"'} aria-label="${esc(SL[k].title)}">${pic(SL[k], 260, true)}</button>`).join('');
  const nx = SL[(at + 1) % SL.length], u = direct(nx); if (u && !first) { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.src = thumb(u, 1200); }
  auto();
}
function auto() { clearTimeout(timer); const p = $('#th'); p.classList.remove('run'); if (calm || page !== 'home' || !onHero || document.hidden || $('#sb').classList.contains('open')) return; void p.offsetWidth; p.classList.add('run'); timer = setTimeout(() => slide(at + 1), 7000); }
document.addEventListener('visibilitychange', auto);
$('#hn').onclick = () => slide(at + 1); $('#hp').onclick = () => slide(at - 1); $('#th').onclick = e => { const b = e.target.closest('button'); if (b) slide(+b.dataset.t); };
let sx = 0, sy = 0; $('#hero').addEventListener('touchstart', e => { sx = e.target.closest('#cd') ? null : e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('#hero').addEventListener('touchend', e => { if (sx == null) return; const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) slide(at + (x > 0 ? 1 : -1)); }, { passive: true });
/* رنگ پس‌زمینه: سهم هر رنگ از جای اسکرول (و در صحنه‌ی اول از شماره‌ی خبر) می‌آید و آرام به مقصد می‌رسد.
   فقط opacity پنج لایه عوض می‌شود؛ وقتی رنگ به مقصد رسید حلقه می‌ایستد. */
const HUE = [...$('#hue').children]; let mix = [1, 0, 0, 0, 0], hueRaf = 0, hueT = 0;
/* جای بخش‌ها فقط وقتی اندازه‌ها عوض شود دوباره خوانده می‌شود */
let tops = [], hsH = 1; const measure = () => { hsH = $('#hs').clientHeight || 1; tops = $$('#hs>section').slice(1).filter(e => e.offsetHeight).map(e => [e.offsetTop, e.dataset.t - 1]); };
const sized = new ResizeObserver(() => { tops = []; hue(); }); $$('#hs>section').forEach(e => sized.observe(e));
function hueGoal() {
  if (!tops.length) measure(); const H = hsH, y = $('#hs').scrollTop + H * .5; let g = [0, 0, 0, 0, 0]; g[at % 5] = 1;
  tops.forEach(([t, k]) => { const q = Math.min(1, Math.max(0, (y - t) / (H * .9) + .5)), f = q * q * (3 - 2 * q); g = g.map((v, i) => v * (1 - f) + (i === k ? f : 0)); });
  return g;
}
function hueStep(t) {
  hueRaf = 0; if (page !== 'home') return;
  if (lite) { const g = hueGoal(), m = g.indexOf(Math.max(...g)); HUE.forEach((e, i) => { e.style.visibility = ''; e.style.opacity = i === m ? 1 : 0; }); return; }
  const g = hueGoal(), k = calm ? 1 : 1 - Math.exp(-Math.max(0, Math.min(60, t - hueT)) / 420); hueT = t;
  mix = mix.map((v, i) => v + (g[i] - v) * k); const busy = mix.some((v, i) => Math.abs(g[i] - v) > .004); if (!busy) mix = g;
  let sum = 0; mix.forEach((v, i) => { sum += v; const o = v < .002 ? 0 : v / sum; HUE[i].style.opacity = o; HUE[i].style.visibility = o ? '' : 'hidden'; });
  if (busy) hueRaf = requestAnimationFrame(hueStep);
}
const hue = () => { if (!hueRaf) { hueT = performance.now(); hueRaf = requestAnimationFrame(hueStep); } };
$('#hs').addEventListener('scroll', hue, { passive: true }); addEventListener('resize', hue);
const tones = new IntersectionObserver(es => es.forEach(e => { if (e.target.id === 'hero' && e.isIntersecting !== onHero) { onHero = e.isIntersecting; auto(); } if (e.target.id === 'end') $('#fab').classList.toggle('off', e.isIntersecting && page === 'home'); }), { root: $('#hs'), rootMargin: '-45% 0px -45% 0px' }); $$('#home [data-t]').forEach(s => s.tagName === 'SECTION' && tones.observe(s));

/* چرخ‌وفلک سه‌بعدی؛ در حال کشیدن دقیقاً دنبال انگشت می‌آید */
const FL = $('#flow'); let drag = null, moved = 0;
function flow(off = 0) {
  const w = FL.firstElementChild ? FL.firstElementChild.offsetWidth : 300;
  [...FL.children].forEach((e, i) => { let d = i - fi; const n = HOT.length; if (d > n / 2) d -= n; if (d < -n / 2) d += n; d -= off; const k = Math.abs(d), g = Math.sign(d) * Math.min(1, k);
    e.style.transform = `translateX(-50%) translate3d(${-(g * .74 + (d - g) * .4) * w}px,0,${-Math.min(k, 3) * 190}px) rotateY(${g * 42}deg)`; e.style.opacity = k > 3.2 ? 0 : 1 - Math.max(0, k - 1) * .28; e.style.zIndex = 20 - Math.round(k * 2); e.style.visibility = k > 3.6 ? 'hidden' : ''; e.classList.toggle('cur', k < .5); e.tabIndex = k < .5 ? 0 : -1; });
}
const turn = d => { fi = (fi + d + HOT.length) % HOT.length; flow(); };
$('#fn').onclick = () => turn(1); $('#fp').onclick = () => turn(-1); addEventListener('resize', () => flow());
FL.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; });
addEventListener('pointermove', e => { if (drag == null) return; moved = e.clientX - drag; if (Math.abs(moved) > 6) { FL.classList.add('dg'); flow(moved / FL.firstElementChild.offsetWidth); } }, { passive: true });
const edge = () => $('#win').style.setProperty('--fx', 24 - $('#win').clientWidth / 2 + 'px'); edge(); addEventListener('resize', edge);
const drop = () => { if (drag == null) return; drag = null; FL.classList.remove('dg'); const w = FL.firstElementChild.offsetWidth, s = Math.round(moved / w + Math.sign(moved) * .3); if (Math.abs(moved) > 6) turn(s); }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
FL.addEventListener('click', e => { const c = e.target.closest('.fc'); if (!c) return; if (Math.abs(moved) > 6) { e.preventDefault(); return; } if (+c.dataset.i !== fi) { e.preventDefault(); fi = +c.dataset.i; flow(); } });
FL.addEventListener('dragstart', e => e.preventDefault());

/* دسته‌های بازشو */
const PN = $('#pans'), pan = p => { if (!p || p.classList.contains('act')) return; $$('.pan.act').forEach(x => x.classList.remove('act')); p.classList.add('act'); };
let pt = 0; PN.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; clearTimeout(pt); const p = e.target.closest('.pan'); pt = setTimeout(() => pan(p), 90); }); PN.addEventListener('pointerleave', () => clearTimeout(pt)); PN.addEventListener('click', e => pan(e.target.closest('.pan')));

/* نور و کج‌شدن سه‌بعدی زیر ماوس، یک بار در هر فریم */
if (fine && !calm) { let ev = null, cur = null; addEventListener('pointermove', e => { if (!ev) requestAnimationFrame(() => { const e = ev; ev = null; const t = e.target.closest ? e.target.closest('.card,.cp') : null; if (cur && cur !== t) { cur.style.setProperty('--rx', '0deg'); cur.style.setProperty('--ry', '0deg'); } cur = t;
  if (t) { const b = t.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; t.style.setProperty('--x', x + 'px'); t.style.setProperty('--y', y + 'px'); if (t.classList.contains('card')) { t.style.setProperty('--ry', (x / b.width - .5) * 9 + 'deg'); t.style.setProperty('--rx', (.5 - y / b.height) * 9 + 'deg'); } }
  if (!lite && onHero && page === 'home') $('#shot').style.transform = `translate3d(${(.5 - e.clientX / innerWidth) * 24}px,${(.5 - e.clientY / innerHeight) * 24}px,0)`; }); ev = e; }, { passive: true }); }

/* ================= دسته، خبر، جست‌وجو، نظرات ================= */
let off = null; const P = $('#page'), memo = {};
function category(k) {
  const c = catOf(k), z = memo['c-' + k] = memo['c-' + k] || { dir: '', lim: 10, y: 0 }, all = live().filter(n => cats(n).includes(k)).sort(newest), F = {};
  all.forEach(n => { if (n.folder) F[n.folder] = (F[n.folder] || 0) + 1; });
  const fs = Object.entries(F).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const draw = () => {
    const l = z.dir ? all.filter(n => n.folder === z.dir) : all;
    P.innerHTML = `<section class="band catv pg" style="--c:${colOf(k)}">${badge(k, 'wm')}<div class="bh"><h1><span class="m"><span>${esc(c.label)}</span></span></h1><span class="eye">${fa(l.length)} خبر</span></div>${fs.length > 1 ? `<div class="yrs" role="group" aria-label="موضوع"><button data-f="" aria-pressed="${!z.dir}">همه</button>${fs.map(f => `<button data-f="${esc(f[0])}" aria-pressed="${z.dir === f[0]}">${esc(f[0])}</button>`).join('')}</div>` : ''}<div class="news">${l.slice(0, z.lim).map((n, i) => card(n, i ? SIZES[(i - 1) % 10] : 'xl', i)).join('')}</div>${l.length > z.lim ? `<div class="moreb"><button class="cta" data-m><b>${fa(l.length - z.lim)} خبر دیگر</b></button></div>` : ''}</section>`;
    P.onclick = e => { const f = e.target.closest('[data-f]'); if (f) { z.dir = f.dataset.f; z.lim = 10; draw(); $(`#page [data-f="${CSS.escape(z.dir)}"]`).focus({ preventScroll: true }); } else if (e.target.closest('[data-m]')) { const y = P.scrollTop; z.lim += 12; draw(); P.scrollTop = y; } };
    reveal(P);
  };
  draw();
}
function prose(t) {
  let h = '', ul = [];
  const flush = () => { if (ul.length) h += `<ul>${ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; ul = []; };
  String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(p => { const m = p.match(/^[•\-–*]\s*(.+)/); if (m) ul.push(m[1]); else { flush(); h += p.length < 60 && !/[.!؟:]$/.test(p) ? `<h3>${esc(p)}</h3>` : `<p>${esc(p)}</p>`; } }); flush(); return h;
}
/* ابزار مطالعه؛ انتخاب کاربر برای خبرهای بعدی می‌ماند */
const FS = [17, 19, 21, 24, 27], PAPER = [['dark', 'تیره', '#0b0d2b'], ['soft', 'آبی ملایم', '#e6eaff'], ['light', 'روشن', '#ffffff']], RD = { s: 1, p: 'dark', ...store.get('dgn_read', {}) };
const tools = n => { const w = [n.title, n.summary, n.extra].join(' ').split(/\s+/).length, m = Math.round(w / 180); return `<div class="rtool"><span>${m < 1 ? 'کمتر از یک دقیقه' : fa(m) + ' دقیقه'} مطالعه</span><div role="group" aria-label="اندازه‌ی متن"><button data-fs="-1" aria-label="متن کوچک‌تر">الف−</button><button data-fs="1" aria-label="متن بزرگ‌تر">الف+</button></div><div class="pp" role="group" aria-label="رنگ صفحه">${PAPER.map(p => `<button data-pp="${p[0]}" aria-label="زمینه‌ی ${p[1]}" title="${p[1]}" style="--p:${p[2]}"><i></i></button>`).join('')}</div></div>`; };
function reading() {
  if (!FS[RD.s]) RD.s = 1; if (!PAPER.some(p => p[0] === RD.p)) RD.p = 'dark';
  P.dataset.p = RD.p; P.style.setProperty('--fs', FS[RD.s] + 'px');
  $$('[data-pp]', P).forEach(b => b.setAttribute('aria-pressed', b.dataset.pp === RD.p)); $$('[data-fs]', P).forEach(b => b.disabled = !FS[RD.s + +b.dataset.fs]);
}
P.addEventListener('click', e => { const b = e.target.closest('[data-fs],[data-pp]'); if (!b) return; if (b.dataset.pp) RD.p = b.dataset.pp; else RD.s += +b.dataset.fs; store.set('dgn_read', RD); reading(); });
/* خبر بعدی و قبلی، در همین تب تا خواندن پیوسته بماند */
function around(n) {
  const l = live().sort(newest), i = l.indexOf(n), a = (x, t, k) => x ? `<a class="${k}" href="#n-${esc(encodeURIComponent(x.id))}"><small>${t}</small>${esc(x.title)}</a>` : '';
  return `<nav class="pn" aria-label="خبرهای دیگر">${a(l[i - 1], 'خبر قبلی', 'pv')}${a(l[i + 1], 'خبر بعدی', 'nx')}</nav>`;
}
function article(n) {
  const c = catOf(n.cat), sp = (n.specs || []).map(cleanSpec).filter(Boolean), u = /^https?:\/\//i.test(n.sourceUrl || '') ? n.sourceUrl : '';
  const rel = live().filter(x => x !== n && cats(x).some(k => cats(n).includes(k))).sort(newest).slice(0, 3);
  const src = [n.source && `منبع خبر: ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n.source)}</a>` : esc(n.source)}`, n.imgCredit && `عکس: ${esc(n.imgCredit)}`].filter(Boolean).join('<br>');
  P.innerHTML = `<article><header class="ahero">${pic(n, 1500, true)}<div><div class="meta f"><b>${esc(c.label)}</b><span>${day(n.ts)}</span>${n.badge ? `<span>${esc(cleanSpec(n.badge))}</span>` : ''}</div><h1><span class="m" style="--d:1"><span>${esc(n.title)}</span></span></h1></div></header>
  <div class="abody${sp.length || src ? '' : ' solo'}"><div class="prose">${tools(n)}<p class="in">${esc(n.summary)}</p>${prose(n.extra)}<button class="lnk" data-copy>کپی لینک خبر</button></div>
  <aside class="fx">${sp.length ? `<h2>نکته‌های کلیدی</h2><dl>${sp.map(s => { const k = s.indexOf(':'), ok = k > 0 && !/[\d۰-۹]$/.test(s.slice(0, k)); return ok ? `<div><dt>${esc(s.slice(0, k))}</dt><dd>${esc(s.slice(k + 1).trim())}</dd></div>` : `<div><dt>${esc(s)}</dt></div>`; }).join('')}</dl>` : ''}${src ? `<p class="src">${src}</p>` : ''}</aside></div></article>${around(n)}
  ${rel.length ? `<section class="sect"><h2>خبرهای مرتبط</h2><div class="news">${rel.map((x, i) => card(x, '', i)).join('')}</div></section>` : ''}<section class="sect" id="cbox"><div>${form(n)}</div></section>`;
  comments(n); reading(); reveal(P);
}
const form = n => `<${n ? 'h2' : 'h1'}>${n ? 'نظر درباره‌ی این خبر' : 'نظرات و گفت‌وگوها'}</${n ? 'h2' : 'h1'}><form class="cf" id="cf"><div><label for="cn">نام شما</label><input id="cn" maxlength="40" required autocomplete="nickname"></div><div><label for="ct">نظر یا پرسش</label><textarea id="ct" maxlength="1000" required></textarea></div><div><button class="cta"><b>ارسال نظر</b><i>${TRI}</i></button> <p class="msg">${C.shared() ? 'برای همه نمایش داده می‌شود' : 'فعلاً فقط در همین مرورگر ذخیره می‌شود'}</p></div></form><div id="cl"></div>`;
const drafts = {}; let opened = '';
function comments(n) {
  const cl = $('#cl'); $('#cn').value = store.get('dgn_name', '');
  const draw = () => {
    $$('.rf', cl).forEach(f => drafts[f.dataset.id] = f.querySelector('textarea').value); const foc = document.activeElement && cl.contains(document.activeElement) ? [document.activeElement.closest('.rf')?.dataset.id, document.activeElement.selectionStart] : null;
    const l = C.list().filter(c => !n || (c.ref && c.ref.id === n.id)).sort((a, b) => b.ts - a.ts);
    cl.innerHTML = l.map(c => `<div class="cm"><span class="av">${esc((String(c.name).trim()[0] || '؟'))}</span><div><b>${esc(c.name)}</b><span class="dt">${day(c.ts)}</span>${!n && c.ref ? `<button class="ref" data-n="${esc(c.ref.id)}">${esc(c.ref.title)}</button>` : ''}<p class="tx">${esc(c.text)}</p>${c.replies.map(r => `<div class="rp"><b>${esc(r.name)}</b>${r.owner ? '<span class="own">مدیر سایت</span>' : ''}<span class="dt">${day(r.ts)}</span><p class="tx">${esc(r.text)}</p></div>`).join('')}
      ${opened === c.id ? `<form class="cf rf" data-id="${esc(c.id)}"><textarea aria-label="متن پاسخ" maxlength="700" required placeholder="پاسخ شما…">${esc(drafts[c.id] || '')}</textarea><div><button class="cta"><b>ثبت پاسخ</b></button></div></form>` : `<button class="lnk" data-r="${esc(c.id)}">پاسخ</button>`}</div></div>`).join('') || '<p class="none">هنوز نظری ثبت نشده. اولین نفر باش.</p>';
    if (foc && foc[0]) { const t = $(`.rf[data-id="${CSS.escape(foc[0])}"] textarea`); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(foc[1], foc[1]); } }
  };
  off && off(); off = C.on(draw); draw();
  const box = cl.parentNode;
  box.onclick = e => { const r = e.target.closest('[data-r]'); if (r) { opened = r.dataset.r; draw(); $('.rf textarea').focus(); } };
  box.onsubmit = async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector('.cta'), name = $('#cn').value.trim(), id = f.dataset.id, t = f.querySelector('textarea').value.trim(); if (!t) return;
    if (!id && !name) return; b.disabled = true;
    try { if (id) { delete drafts[id]; f.querySelector('textarea').value = ''; opened = ''; await C.reply(id, name || 'ناشناس', t); } else { store.set('dgn_name', name); await C.add(name, t, n); $('#ct').value = ''; } toast(id ? 'پاسخ ثبت شد' : 'نظر ثبت شد'); }
    catch (x) { if (id) { drafts[id] = t; opened = id; f.querySelector('textarea').value = t; draw(); } toast('ثبت نشد؛ دوباره تلاش کن'); }
    b.disabled = false;
  };
}
const hits = s => { const w = norm(s).split(/\s+/).filter(Boolean); return live().filter(n => { const t = norm([n.title, n.summary, n.folder, catOf(n.cat).label, (n.specs || []).join(' ')].join(' ')); return w.every(x => t.includes(x)); }).sort(newest); };
function search() {
  const s = memo.q || '', l = s && memo.topic === s ? live().filter(n => n.folder === s).sort(newest) : hits(s);
  P.innerHTML = `<section class="band pg"><div class="bh"><h1>${s.trim() ? `«${esc(s)}»` : 'همه‌ی خبرها'}</h1><span class="eye">${fa(l.length)} نتیجه</span></div><div class="news">${l.slice(0, 40).map((n, i) => card(n, '', i)).join('') || '<p class="none">چیزی پیدا نشد. واژه‌ی کوتاه‌تری را امتحان کن.</p>'}</div></section>`; reveal(P);
}
/* نوار جست‌وجو: نتیجه‌ها همان لحظه زیر نوار */
const Q = $('#q'), SB = $('#sb'); let qt = 0;
function suggest() { const s = Q.value.trim(), l = hits(s); $('#qx').hidden = !Q.value; $('#sug').innerHTML = l.slice(0, 5).map(n => `<a ${link(n)}>${pic(n, 160, true)}<span><b>${esc(n.title)}</b><small>${esc(catOf(n.cat).label)} · ${day(n.ts)}</small></span></a>`).join('') + (l.length ? (s && l.length > 5 ? `<button type="button" data-all>دیدن هر ${fa(l.length)} نتیجه</button>` : '') : '<p>چیزی پیدا نشد. واژه‌ی کوتاه‌تری را امتحان کن.</p>'); }
const sbar = on => { if (SB.classList.contains('open') === on) return; SB.classList.toggle('open', on); if (on) suggest(); auto(); };
const results = () => { memo.q = Q.value; memo.topic = ''; sbar(false); Q.blur(); if (page === 'search') search(); else go('search'); };
Q.addEventListener('focus', () => sbar(true)); Q.addEventListener('input', () => { sbar(true); clearTimeout(qt); qt = setTimeout(suggest, 80); });
Q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); results(); } if (e.key === 'Escape') { e.stopPropagation(); sbar(false); Q.blur(); } });
$('#qx').onclick = e => { e.preventDefault(); Q.value = ''; suggest(); Q.focus(); }; $('#sug').addEventListener('click', e => { if (e.target.closest('[data-all]')) results(); });
document.addEventListener('pointerdown', e => { if (!SB.contains(e.target)) sbar(false); });

/* ================= مسیرها: ‎#n-شناسه  ‎#c-دسته  ‎#search  ‎#comments  ‎#compare  ‎#ai ================= */
const css = b => !b ? '' : b.type === 'preset' ? PRESETS[b.value] || '' : b.type === 'color' ? b.value : b.type === 'image' && b.value ? `#3a1f6e url("${String(b.value).replace(/["\\\n]/g, '')}") center/cover` : '';
const go = h => { if (h !== 'home' && parse()[1] === h) return; location.hash = encodeURIComponent(h); };
let key = null, depth = 0, swapT = 0, curT = 0, cmpOn = '';
const parse = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {} const n = h.startsWith('n-') && NEWS.find(x => x.id === h.slice(2) && x.published !== false); return n ? ['news', h, n] : h.startsWith('c-') && CATS.some(c => c.key === h.slice(2)) ? ['cat', h, h.slice(2)] : /^(search|comments|compare|ai)$/.test(h) ? [h, h] : ['home', 'home', h.startsWith('n-') ? 'lost' : '']; };
/* مقایسه‌گر و هوش مصنوعی روی همه‌چیز باز می‌شوند */
const OVER = { compare: ['compare.html', 'مقایسه‌گر گوشی', '#3a1f6e'], ai: ['ai.html', 'DIGINEWSRA AI', '#1a0a26'] }, over = p => OVER[p] ? p : '';
function render([p, h, x]) {
  if (over(p)) return overlay(p); overlay('');
  if (page !== 'home' && key) (memo[key] = memo[key] || {}).y = P.scrollTop;
  const same = p === 'home' && page === 'home' && key; page = p; key = h; document.body.classList.toggle('home', p === 'home'); if (p === 'home') { if (!built) build(); hue(); } off && off(); off = null; opened = ''; P.onclick = null; delete P.dataset.p;
  $('#sky').style.background = css(p === 'news' ? SITE.articleBg : SITE.bg);
  document.title = p === 'news' ? `${x.title} | ${SITE.siteName}` : p === 'cat' ? `${catOf(x).label} | ${SITE.siteName}` : `${SITE.siteName} | ${SITE.sectionTitle}`;
  $('#tl').innerHTML = p === 'home' ? `<button class="brand" data-go="home">${esc(SITE.siteName)}</button>` : `<button class="lnk" data-back>${TRIR}${depth || p !== 'news' ? 'بازگشت' : 'صفحه‌ی اصلی'}</button>`;
  if (p === 'home') { if (!same) P.innerHTML = ''; if (x === 'lost') toast('این خبر پیدا نشد'); }
  else if (p === 'news') article(x); else if (p === 'cat') category(x); else if (p === 'search') search(); else { P.innerHTML = `<section class="sect pg"><div>${form()}</div></section>`; comments(); }
  const id = p === 'home' ? 'home' : 'pv'; if (!same) { $$('.view').forEach(v => v.classList.remove('on')); void $('#win').offsetWidth; $('#' + id).classList.add('on'); }
  if (p !== 'home') { P.scrollTop = p !== 'news' && memo[h] && memo[h].y || 0; if (p !== 'search') P.focus({ preventScroll: true }); }
  if (p === 'home') auto(); else clearTimeout(timer); $('#fab').classList.remove('off'); solid();
}
function route(first) {
  const r = parse(); if (!first && r[1] === key && !cmpOn && !over(r[0])) return;
  if (first || calm) return render(r);
  /* پرده‌ی سرخ؛ اگر وسط راه مسیر عوض شود، مقصد تازه نشان داده می‌شود */
  const c = $('#cur'); if (!c.classList.contains('go')) { const wide = over(r[0]) || cmpOn; (wide ? document.body : $('#win')).append(c); c.style.position = wide ? 'fixed' : ''; c.style.zIndex = wide ? 80 : ''; c.classList.add('go'); clearTimeout(swapT); clearTimeout(curT); swapT = setTimeout(() => { swapT = 0; render(parse()); }, 610); curT = setTimeout(() => { c.classList.remove('go'); const q = parse(); if (q[1] !== key && !over(q[0]) || over(q[0]) !== cmpOn) route(); }, 1320); }
}
function overlay(on) {
  if (on === cmpOn) return; let f = $('#cmp'); if (cmpOn && f) { f.remove(); $('#win').inert = false; key = on ? key : null; } cmpOn = on;
  if (on) { clearTimeout(timer); f = document.createElement('iframe'); f.id = 'cmp'; f.title = OVER[on][1]; f.style.background = OVER[on][2]; f.src = OVER[on][0]; f.className = 'on'; f.allow = 'clipboard-write'; document.body.append(f); $('#win').inert = true; if (!key) { document.body.classList.add('home'); if (!built) build(); page = 'home'; key = 'home'; $('#home').classList.add('on'); $('#tl').innerHTML = `<button class="brand" data-go="home">${esc(SITE.siteName)}</button>`; } }
}
const back = () => { if (depth > 0) { depth -= 2; history.back(); } else location.hash = 'home'; };
addEventListener('hashchange', () => { depth++; sbar(false); if (location.hash !== '#search') { Q.value = ''; $('#qx').hidden = true; } route(); });
addEventListener('message', e => { if (e.data === 'dgn-close' && $('#cmp') && e.source === $('#cmp').contentWindow) back(); });
/* خبر در تب تازه باز می‌شود؛ جایی که مرورگر اجازه‌ی تب تازه نمی‌دهد (پیش‌نمایش، فایل روی گوشی)
   همان‌جا باز می‌شود تا هیچ‌وقت خطا ندهد */
const framed = (() => { try { return window.top !== window; } catch (e) { return true; } })();
const tabs = !framed && (/^https?:$/.test(location.protocol) || (location.protocol === 'file:' && fine));
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || (tabs && a.target)) return; e.preventDefault(); go(decodeURIComponent(a.getAttribute('href').slice(1))); });
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { if (g.dataset.go === 'home' && page === 'home') { return $('#hs').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } return go(g.dataset.go); }
  const q = e.target.closest('[data-q]'); if (q) { memo.q = memo.topic = q.dataset.q; if (page === 'search') return search(); return go('search'); }
  const n = e.target.closest('[data-n]'); if (n) return go('n-' + n.dataset.n);
  if (e.target.closest('[data-back]')) return back();
  if (e.target.closest('[data-copy]')) (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(() => toast('لینک خبر کپی شد'), () => toast('کپی نشد؛ لینک را از نوار آدرس بردار'));
});
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.key !== 'Escape') return; if (e.key === 'Escape') { if (page !== 'home') back(); } if (e.key === '/') { e.preventDefault(); Q.focus(); } const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (d && page === 'home' && onHero && !cmpOn) slide(at + d); });
let lastY = 0;
const solid = () => { const s = page === 'home' ? $('#hs') : P; if (page === 'news') { const y = s.scrollTop; if (Math.abs(y - lastY) > 8 || y < 60) { $('#fab').classList.toggle('off', y < 60 ? mob() : y > lastY); lastY = y; } } const d = s.scrollTop > 60; $('#top').classList.toggle('solid', d); $('#fab').classList.toggle('min', d || page === 'news'); if (page === 'news' || $('#rd').style.transform !== 'scaleX(0)') $('#rd').style.transform = page === 'news' ? `scaleX(${Math.min(1, s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight)).toFixed(3)})` : 'scaleX(0)'; };
let sRaf = 0, probes = 0, probeT = 0; const onScroll = () => { if (!sRaf) sRaf = requestAnimationFrame(() => { sRaf = 0; solid(); }); if (probes < 6 && performance.now() - probeT > 2500) { probes++; probeT = performance.now(); watch(); } };
[$('#hs'), P].forEach(s => s.addEventListener('scroll', onScroll, { passive: true }));
$$('.cta>i,.all>i').forEach(i => i.innerHTML = TRI); $('#hp').innerHTML = $('#fp').innerHTML = TRIR; $('#hn').innerHTML = $('#fn').innerHTML = TRI;

/* ================= شروع: اول کش، بعد نسخه‌ی تازه ================= */
(async function start() {
  const c = store.get(CACHE, null); let shown = '';
  const show = d => { const k = JSON.stringify(d); if (k === shown) return; const first = !shown; shown = k; apply(d); if (first) { $('#load').hidden = true; route(true); } else if (page === 'home' && !cmpOn && $('#hs').scrollTop < 60) build(); else if (page !== 'home') built = false; };
  if (c && c['settings/site']) show(c);
  try {
    const d = window.DGN_INLINE || await fetch('data.json?v=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); });
    if (!d.docs || !Object.keys(d.docs).some(k => k.startsWith('news/'))) throw 0;
    store.set(CACHE, d.docs); show(d.docs);
  } catch (e) {     // نسخه‌ی سالم قبلی هرگز پاک نمی‌شود
    if (shown) return; $('#load').innerHTML = '<h2>خبرها بارگذاری نشد</h2><p>اینترنت را بررسی کن و دوباره امتحان کن.</p><button class="cta" id="rt"><b>تلاش دوباره</b></button>'; $('#rt').onclick = () => { $('#load').innerHTML = '<h2>DIGINEWSRA</h2><p>در حال آوردن خبرها…</p>'; start(); };
  }
})();
}
