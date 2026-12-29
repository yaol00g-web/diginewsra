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
const img = (n, w, eager) => { const d = direct(n); return d ? `<img alt="" ${eager ? '' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" data-d="${esc(d)}" src="${esc(local(d) ? d : `https://wsrv.nl/?url=${encodeURIComponent(d)}&w=${w}&output=webp&q=80`)}">` : ''; };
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
const pic = (n, w, eager) => `<span class="pic"><span class="fb">${badge(n.cat) || esc(catOf(n.cat).label.slice(0, 2))}</span>${img(n, w, eager)}</span>`;
const cleanSpec = s => String(s).replace(/^[^\p{L}\p{N}]+/u, '').trim();
const card = (n, xl) => `<a class="card${xl ? ' xl' : ''}" href="#n-${esc(encodeURIComponent(n.id))}">${pic(n, xl ? 1100 : 640)}<span class="tx"><span class="mt"><b>${esc(catOf(n.cat).label)}</b><span>${day(n.ts)}</span></span><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p>${xl ? `<span class="cta"><b>خواندن خبر</b><i>${TRI}</i></span>` : ''}</span></a>`;

/* ================= لوگوی سه‌بعدی: یک بوم مشترک که فقط وقتی دیده می‌شود کار می‌کند ================= */
let G = null; try { G = DGNLogo(); } catch (e) {}
const logoAt = (el, p, jump) => { if (G) G.mount(el, p, jump); else el.classList.add('noGL'); };
let inEnd = false;
const heroPose = () => ({ s: at % 2 ? (mob() ? 1 : .62) : (mob() ? .8 : .68), x: at % 2 && !mob() ? -.12 : 0, y: at % 2 ? (mob() ? -.3 : -.5) : (mob() ? 0 : -.06), form: at % 2 });
function placeLogo(jump) { if (page !== 'home') return G && G.stop(); if (inEnd) logoAt($('#end .logo'), { s: 1.45, x: 0, y: 0, form: 1 }, true); else logoAt($('#hero .logo'), heroPose(), jump); }

/* ================= صفحه‌ی اصلی ================= */
let SL = [], at = 0, lim = 9, timer = 0, page = 'home', onHero = true;
function build() {
  const L = live().sort(newest); SL = slider(); if (!SL.length) SL = L.slice(0, 8); at = 0;
  $('#lt').textContent = SITE.latestTitle; $('#sp').innerHTML = [...'DIGITAL WORLD NEWS'].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  $$('#cur b').forEach(b => b.textContent = SITE.siteName);
  $('#foot').innerHTML = `<span>${esc(SITE.siteName)}</span><span>${esc(SITE.footer)}</span><span>${fa(L.length)} خبر</span>`;
  const CL = CATS.map(c => ({ ...c, list: L.filter(n => cats(n).includes(c.key)) })).filter(c => c.list.length);
  $('#cols').innerHTML = CL.map((c, i) => { const p = c.list.find(n => direct(n)) || c.list[0];
    return `<button class="col" data-c="${esc(c.key)}"><span class="bg"></span>${pic(p, 480)}<span class="n f" style="--d:${i % 5}">${two(i + 1)}</span><span class="dash"></span><span class="in" style="display:block"><span class="ring f" style="--d:${i % 5}"><svg class="o" viewBox="0 0 92 92"><circle class="t" cx="46" cy="46" r="45"/><circle class="p" cx="46" cy="46" r="45"/></svg>${badge(c.key, 'ic' + (/samsung|vivo|sony|oppo|honor/.test(c.key) ? ' w' : '')) || `<em>${esc(c.label.slice(0, 2))}</em>`}</span>
    <h3><span class="m" style="--d:${i % 5}"><span>${esc(c.label)}</span></span></h3><span class="m" style="--d:${i % 5 + 1}"><span class="sub">${fa(c.list.length)} خبر</span></span>
    <span class="more" style="display:block"><ul>${c.list.slice(0, 3).map(n => `<li>${esc(n.title)}</li>`).join('')}</ul><span class="cta"><b>دیدن خبرها</b><i>${TRI}</i></span></span></span>${TRI.replace('<svg', '<svg class="tri"')}</button>`; }).join('');
  act = null; if (cols.firstElementChild) activate(cols.firstElementChild); ends();
  $('#panel').innerHTML = [['home', 'خانه'], ...CL.map(c => ['c-' + c.key, c.label, c.list.length]), ['search', 'جست‌وجو'], ['comments', 'نظرات'], ['compare', 'مقایسه گوشی']].map(x => `<button data-go="${esc(x[0])}">${esc(x[1])}${x[2] ? `<small>${fa(x[2])}</small>` : ''}</button>`).join('');
  latest(); slide(0, true);
}
function latest() { const l = live().sort(newest); $('#latest').innerHTML = l.slice(0, lim + 1).map((n, i) => card(n, !i)).join('') || '<p class="none">هنوز خبری منتشر نشده.</p>'; $('#lm').innerHTML = l.length > lim + 1 ? `<button class="cta" id="lb"><b>${fa(l.length - lim - 1)} خبر دیگر</b></button>` : ''; const b = $('#lb'); if (b) b.onclick = () => { lim += 9; latest(); }; }
function slide(i, first) {
  if (!SL.length) return; at = (i + SL.length) % SL.length; const n = SL[at];
  $('#hc').innerHTML = `<div class="eye"><span class="m"><span>${esc(catOf(n.cat).label)} · ${day(n.ts)}</span></span></div><h1><span class="m" style="--d:1"><span>${esc(n.title)}</span></span></h1><p class="f" style="--d:3">${esc(n.summary)}</p><div class="f" style="--d:4"><a class="cta" href="#n-${esc(encodeURIComponent(n.id))}"><b>خواندن خبر</b><i>${TRI}</i></a></div>`;
  $('#hi').textContent = two(at + 1); $('#ht').textContent = '/ ' + two(SL.length);
  /* عکس تازه با پرده‌ی نرم روی عکس قبلی می‌آید */
  const s = $('#shot'), old = [...s.children]; old.forEach(o => o.classList.add('old')); s.insertAdjacentHTML('beforeend', pic(n, 1200, true)); setTimeout(() => old.forEach(o => o.remove()), 1150);
  const h = $('#hero'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on');
  if (!inEnd && page === 'home') { logoAt($('#hero .logo'), heroPose(), first); if (G && !first) G.spin(3.4); }
  const nx = SL[(at + 1) % SL.length], u = direct(nx); if (u && !first) { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.src = local(u) ? u : `https://wsrv.nl/?url=${encodeURIComponent(u)}&w=1200&output=webp&q=80`; }
  auto();
}
function auto() { clearTimeout(timer); const p = $('.prog'); p.classList.remove('run'); if (calm || page !== 'home' || !onHero || document.hidden || $('#panel').classList.contains('on')) return; void p.offsetWidth; p.classList.add('run'); timer = setTimeout(() => slide(at + 1), 7000); }
document.addEventListener('visibilitychange', auto);
$('#hn').onclick = () => slide(at + 1); $('#hp').onclick = () => slide(at - 1);
$('#down').onclick = () => $('#cats').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
let sx = 0, sy = 0; $('#hero').addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('#hero').addEventListener('touchend', e => { if (e.target.tagName === 'CANVAS') return; const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) slide(at + (x > 0 ? 1 : -1)); }, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.target.id === 'hero') { const v = e.isIntersecting; if (v !== onHero) { onHero = v; auto(); if (v) { inEnd = false; placeLogo(true); } } }
  else if (e.target.id === 'end') { if (e.isIntersecting && !onHero) { inEnd = true; placeLogo(true); } }
  if (e.target.id !== 'hero') e.target.classList.toggle('on', e.isIntersecting || e.target.classList.contains('on'));
}), { root: $('#hs'), threshold: .12 }); ['#hero', '#cats', '#end'].forEach(q => io.observe($(q)));

/* ستون‌های دسته‌ها */
const cols = $('#cols'); let act = null;
function activate(c) { if (act === c) return; act && act.classList.remove('act'); act = c; c.classList.add('act'); }
cols.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const c = e.target.closest('.col'); if (c) activate(c); });
cols.addEventListener('focusin', e => { const c = e.target.closest('.col'); if (c) activate(c); });
cols.addEventListener('click', e => { const c = e.target.closest('.col'); if (c) go('c-' + c.dataset.c); });
function ends() { const m = Math.abs(cols.scrollLeft), x = cols.scrollWidth - cols.clientWidth; $('#bp').disabled = m < 4; $('#bn').disabled = m > x - 4; }
cols.addEventListener('scroll', () => { ends(); if (mob()) { const c = cols.children[Math.round(Math.abs(cols.scrollLeft) / cols.firstElementChild.offsetWidth)]; if (c) activate(c); } }, { passive: true }); addEventListener('resize', ends);
const step = d => cols.scrollBy({ left: -d * cols.firstElementChild.offsetWidth * (mob() ? 1 : 2), behavior: calm ? 'auto' : 'smooth' });
$('#bn').onclick = () => step(1); $('#bp').onclick = () => step(-1);

/* ================= دسته، خبر، جست‌وجو، نظرات ================= */
let off = null; const P = $('#page'), memo = {};
function category(k) {
  const c = catOf(k), z = memo['c-' + k] = memo['c-' + k] || { dir: '', lim: 10, y: 0 }, all = live().filter(n => cats(n).includes(k)).sort(newest), F = {};
  all.forEach(n => { if (n.folder) F[n.folder] = (F[n.folder] || 0) + 1; });
  const fs = Object.entries(F).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const draw = () => {
    const l = z.dir ? all.filter(n => n.folder === z.dir) : all;
    P.innerHTML = `<section class="band" style="padding-top:clamp(96px,16vh,150px)"><div class="bh"><h1><span class="m"><span>${esc(c.label)}</span></span></h1><span class="eye">${fa(l.length)} خبر</span></div>${fs.length > 1 ? `<div class="yrs" role="group" aria-label="موضوع"><button data-f="" aria-pressed="${!z.dir}">همه</button>${fs.map(f => `<button data-f="${esc(f[0])}" aria-pressed="${z.dir === f[0]}">${esc(f[0])}</button>`).join('')}</div>` : ''}<div class="news">${l.slice(0, z.lim).map((n, i) => card(n, !i)).join('')}</div>${l.length > z.lim ? `<div class="moreb"><button class="cta" data-m><b>${fa(l.length - z.lim)} خبر دیگر</b></button></div>` : ''}</section>`;
    P.onclick = e => { const f = e.target.closest('[data-f]'); if (f) { z.dir = f.dataset.f; z.lim = 10; draw(); $(`#page [data-f="${CSS.escape(z.dir)}"]`).focus({ preventScroll: true }); } else if (e.target.closest('[data-m]')) { const y = P.scrollTop; z.lim += 12; draw(); P.scrollTop = y; } };
  };
  draw();
}
function prose(t) {
  let h = '', ul = [];
  const flush = () => { if (ul.length) h += `<ul>${ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; ul = []; };
  String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(p => { const m = p.match(/^[•\-–*]\s*(.+)/); if (m) ul.push(m[1]); else { flush(); h += p.length < 60 && !/[.!؟:]$/.test(p) ? `<h3>${esc(p)}</h3>` : `<p>${esc(p)}</p>`; } }); flush(); return h;
}
function article(n) {
  const c = catOf(n.cat), sp = (n.specs || []).map(cleanSpec).filter(Boolean), u = /^https?:\/\//i.test(n.sourceUrl || '') ? n.sourceUrl : '';
  const rel = live().filter(x => x !== n && cats(x).some(k => cats(n).includes(k))).sort(newest).slice(0, 3);
  const src = [n.source && `منبع خبر: ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n.source)}</a>` : esc(n.source)}`, n.imgCredit && `عکس: ${esc(n.imgCredit)}`].filter(Boolean).join('<br>');
  P.innerHTML = `<article><header class="ahero">${pic(n, 1500, true)}<div><div class="meta f"><b>${esc(c.label)}</b><span>${day(n.ts)}</span>${n.badge ? `<span>${esc(cleanSpec(n.badge))}</span>` : ''}</div><h1><span class="m" style="--d:1"><span>${esc(n.title)}</span></span></h1></div></header>
  <div class="abody${sp.length || src ? '' : ' solo'}"><div class="prose"><p class="in">${esc(n.summary)}</p>${prose(n.extra)}<button class="lnk" data-copy>کپی لینک خبر</button></div>
  <aside class="fx">${sp.length ? `<h2>نکته‌های کلیدی</h2><dl>${sp.map(s => { const k = s.indexOf(':'), ok = k > 0 && !/[\d۰-۹]$/.test(s.slice(0, k)); return ok ? `<div><dt>${esc(s.slice(0, k))}</dt><dd>${esc(s.slice(k + 1).trim())}</dd></div>` : `<div><dt>${esc(s)}</dt></div>`; }).join('')}</dl>` : ''}${src ? `<p class="src">${src}</p>` : ''}</aside></div></article>
  ${rel.length ? `<section class="sect"><h2>خبرهای مرتبط</h2><div class="news">${rel.map(x => card(x)).join('')}</div></section>` : ''}<section class="sect" id="cbox"><div>${form(n)}</div></section>`;
  comments(n);
}
const form = n => `<${n ? 'h2' : 'h1'}>${n ? 'نظر درباره‌ی این خبر' : 'نظرات و گفت‌وگوها'}</${n ? 'h2' : 'h1'}><form class="cf" id="cf"><div><label for="cn">نام شما</label><input id="cn" maxlength="40" required autocomplete="nickname"></div><div><label for="ct">نظر یا پرسش</label><textarea id="ct" maxlength="1000" required></textarea></div><div><button class="cta"><b>ارسال نظر</b><i>${TRI}</i></button> <p class="msg" style="margin-top:10px">${C.shared() ? 'برای همه نمایش داده می‌شود' : 'فعلاً فقط در همین مرورگر ذخیره می‌شود'}</p></div></form><div id="cl"></div>`;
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
function search() {
  P.innerHTML = `<div class="sbox"><input id="q" type="search" placeholder="دنبال چی هستی؟" aria-label="جست‌وجو در خبرها" autocomplete="off"><p class="dt" id="qc"></p></div><div class="band" style="padding-top:0"><div class="news" id="qr"></div></div>`;
  const q = $('#q'); q.value = memo.q || ''; let t = 0; const draw = () => {
    memo.q = q.value; const w = norm(q.value).split(/\s+/).filter(Boolean), l = live().filter(n => { const t = norm([n.title, n.summary, n.folder, catOf(n.cat).label, (n.specs || []).join(' ')].join(' ')); return w.every(x => t.includes(x)); }).sort(newest);
    $('#qc').textContent = w.length ? `${fa(l.length)} نتیجه` : 'تازه‌ترین خبرها'; $('#qr').innerHTML = l.slice(0, w.length ? 42 : 6).map(n => card(n)).join('') || '<p class="none">چیزی پیدا نشد. واژه‌ی کوتاه‌تری را امتحان کن.</p>';
  };
  q.oninput = () => { clearTimeout(t); t = setTimeout(draw, 90); }; draw(); if (fine) setTimeout(() => q.focus({ preventScroll: true }), 750);
}

/* ================= مسیرها: ‎#n-شناسه  ‎#c-دسته  ‎#search  ‎#comments  ‎#compare ================= */
const css = b => !b ? '' : b.type === 'preset' ? PRESETS[b.value] || '' : b.type === 'color' ? b.value : b.type === 'image' && b.value ? `#3a1f6e url("${String(b.value).replace(/["\\\n]/g, '')}") center/cover` : '';
const go = h => { menu(false); if (location.hash.slice(1) === h) return; location.hash = h; };
let key = null, depth = 0, swapT = 0, curT = 0, cmpOn = false;
const parse = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {} const n = h.startsWith('n-') && NEWS.find(x => x.id === h.slice(2) && x.published !== false); return n ? ['news', h, n] : h.startsWith('c-') && CATS.some(c => c.key === h.slice(2)) ? ['cat', h, h.slice(2)] : /^(search|comments|compare)$/.test(h) ? [h, h] : ['home', 'home', h.startsWith('n-') ? 'lost' : '']; };
function render([p, h, x]) {
  if (p === 'compare') return compare(true); compare(false);
  if (page !== 'home' && key) (memo[key] = memo[key] || {}).y = P.scrollTop;
  const same = p === 'home' && page === 'home' && key; page = p; key = h; off && off(); off = null; opened = ''; P.onclick = null;
  $('#sky').style.background = css(p === 'news' ? SITE.articleBg : SITE.bg);
  document.title = p === 'news' ? `${x.title} | ${SITE.siteName}` : p === 'cat' ? `${catOf(x).label} | ${SITE.siteName}` : `${SITE.siteName} | ${SITE.sectionTitle}`;
  $('#tl').innerHTML = p === 'home' ? `<button class="brand" data-go="home">${esc(SITE.siteName)}</button>` : `<button class="lnk" data-back>${TRIR}بازگشت</button>`;
  if (p === 'home') { if (!same) P.innerHTML = ''; if (x === 'lost') toast('این خبر پیدا نشد'); }
  else if (p === 'news') article(x); else if (p === 'cat') category(x); else if (p === 'search') search(); else { P.innerHTML = `<section class="sect" style="padding-top:120px"><div>${form()}</div></section>`; comments(); }
  const id = p === 'home' ? 'home' : 'pv'; if (!same) { $$('.view').forEach(v => v.classList.remove('on')); void $('#win').offsetWidth; $('#' + id).classList.add('on'); }
  if (p !== 'home') { P.scrollTop = p !== 'news' && memo[h] && memo[h].y || 0; if (p !== 'search') P.focus({ preventScroll: true }); }
  if (p === 'home') { placeLogo(true); auto(); } else { placeLogo(); clearTimeout(timer); } solid();
}
function route(first) {
  const r = parse(); if (!first && r[1] === key && !cmpOn && r[0] !== 'compare') return;
  if (first || calm) return render(r);
  /* پرده‌ی سرخ؛ اگر وسط راه مسیر عوض شود، مقصد تازه نشان داده می‌شود */
  const c = $('#cur'); if (!c.classList.contains('go')) { const wide = r[0] === 'compare' || cmpOn; (wide ? document.body : $('#win')).append(c); c.style.position = wide ? 'fixed' : ''; c.style.zIndex = wide ? 80 : ''; c.classList.add('go'); clearTimeout(swapT); clearTimeout(curT); swapT = setTimeout(() => { swapT = 0; render(parse()); }, 610); curT = setTimeout(() => { c.classList.remove('go'); const q = parse(); if (q[1] !== key && q[0] !== 'compare' || (q[0] === 'compare') !== cmpOn) route(); }, 1320); }
}
function compare(on) {
  if (on === cmpOn) return; cmpOn = on; let f = $('#cmp');
  if (on) { if (G) G.stop(); clearTimeout(timer); f = document.createElement('iframe'); f.id = 'cmp'; f.title = 'مقایسه‌گر گوشی'; f.src = 'compare.html'; f.className = 'on'; f.allow = 'clipboard-write'; document.body.append(f); $('#win').inert = true; if (!key) { page = 'home'; key = 'home'; $('#home').classList.add('on'); $('#tl').innerHTML = `<button class="brand" data-go="home">${esc(SITE.siteName)}</button>`; } }
  else if (f) { f.remove(); $('#win').inert = false; key = null; }
}
const back = () => { if (depth > 0) { depth -= 2; history.back(); } else location.hash = 'home'; };
addEventListener('hashchange', () => { depth++; route(); });
addEventListener('message', e => { if (e.data === 'dgn-close' && $('#cmp') && e.source === $('#cmp').contentWindow) back(); });
function menu(on) { const p = $('#panel'), m = $('#menu'); p.classList.toggle('on', on); m.setAttribute('aria-expanded', on); m.classList.toggle('x', on); p.inert = !on; auto(); }
$('#menu').onclick = () => menu(!$('#panel').classList.contains('on')); $('#panel').inert = true;
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { if (g.dataset.go === 'home' && page === 'home') { menu(false); return $('#hs').scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); } return go(g.dataset.go); }
  const n = e.target.closest('[data-n]'); if (n) return go('n-' + n.dataset.n);
  if (e.target.closest('[data-back]')) { if ($('#panel').classList.contains('on')) return menu(false); return back(); }
  if (e.target.closest('[data-copy]')) (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(() => toast('لینک خبر کپی شد'), () => toast('کپی نشد؛ لینک را از نوار آدرس بردار'));
});
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) && e.key !== 'Escape') return; if (e.key === 'Escape') { if ($('#panel').classList.contains('on')) menu(false); else if (page !== 'home') back(); } if (e.key === '/') { e.preventDefault(); go('search'); } const d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; if (d && page === 'home' && onHero && !cmpOn) slide(at + d); });
const solid = () => $('#top').classList.toggle('solid', (page === 'home' ? $('#hs') : P).scrollTop > 60);
[$('#hs'), P].forEach(s => s.addEventListener('scroll', solid, { passive: true }));
$$('.cta>i').forEach(i => i.innerHTML = TRI); $('#hp').innerHTML = $('#bp').innerHTML = TRIR; $('#hn').innerHTML = $('#bn').innerHTML = TRI; $('#down').insertAdjacentHTML('beforeend', TRI);

/* ================= شروع: اول کش، بعد نسخه‌ی تازه ================= */
(async function start() {
  const c = store.get(CACHE, null); let shown = '';
  const show = d => { const k = JSON.stringify(d); if (k === shown) return; const first = !shown; shown = k; apply(d); if (first) { build(); $('#load').hidden = true; route(true); } else if (page === 'home' && !cmpOn && $('#hs').scrollTop < 60) build(); };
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
