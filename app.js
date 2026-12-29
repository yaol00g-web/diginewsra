'use strict';
{
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]), two = n => fa(String(n).padStart(2, '0'));
const norm = s => String(s || '').toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200f]/g, ' ').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const mob = () => innerWidth <= 860;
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

/* ================= عکس و کاشی ================= */
const direct = n => { const i = String(n.img || ''); return /^(https?:\/\/|images\/)/i.test(i) ? i : /^\d+$/.test(i) ? `https://images.pexels.com/photos/${i}/pexels-photo-${i}.jpeg` : ''; };
/* عکس‌های خود سایت مستقیم؛ عکس‌های بیرونی اول از پراکسی، بعد از آدرس اصلی */
const local = u => /^images\//.test(u) || u.includes('.github.io/');
const img = (n, w, eager) => { const d = direct(n); return d ? `<img alt="" ${eager ? '' : 'loading="lazy"'} decoding="async" referrerpolicy="no-referrer" data-d="${esc(d)}" src="${esc(local(d) ? d : `https://wsrv.nl/?url=${encodeURIComponent(d)}&w=${w}&output=webp&q=80`)}">` : ''; };
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.parentNode.classList.add('ok'); }, true);
document.addEventListener('error', e => { const i = e.target; if (i.tagName !== 'IMG') return; if (i.dataset.d && !i.dataset.r) { i.dataset.r = 1; i.src = i.dataset.d; } else i.remove(); }, true);
const GR = [
  'conic-gradient(from 100deg at 53% 50%,#d2508e,#8a3fd0 22%,#5b2bff 34%,#8238c8 52%,#a83cba 64%,#b61fd0 74%,#ff5757 92%,#d2508e)',
  'conic-gradient(from 160deg at 50% 50%,#e2566f,#5b2bff 28%,#8d3cd0 48%,#b144b4 68%,#ff5562 90%,#e2566f)',
  'linear-gradient(200deg,#5b3fd0,#3d1a9a 60%,#2d1080)',
  'conic-gradient(from 40deg at 40% 60%,#ff7a5c,#ff5757 20%,#c13cb0 45%,#5b2bff 70%,#ff7a5c)',
  'conic-gradient(from 250deg at 55% 45%,#5b2bff,#3a7bff 24%,#a86bff 46%,#ff6f91 72%,#5b2bff)',
  'conic-gradient(from 300deg at 45% 55%,#b61fd0,#ff5757 26%,#ffa07a 42%,#7a3cff 74%,#b61fd0)'
];
const DOTS = ['linear-gradient(160deg,#5a2bc4,#3b1490)', 'linear-gradient(160deg,#ff8a8f,#ff5f6b)', 'linear-gradient(160deg,#2a222e,#000)', 'linear-gradient(160deg,#7b82ea,#5b2bff)', 'linear-gradient(160deg,#d45bd0,#a02cc0)'];
const ICON = { apple: 'apple', xiaomi: 'xiaomi', motorola: 'motorola', vivo: 'vivo', tesla: 'tesla', samsung: 'samsung', huawei: 'huawei', honor: 'honor', google: 'google', sony: 'sony' };
function art(key, i) {       // سه نقش ویدیو: مدار، حلقه با نشان، تپه و خورشید
  if (key === '*' || key === 'ai') return '<div class="lay art a1" style="--z:14px"><i class="orb o0"></i><svg class="art" viewBox="0 0 100 100"><path d="M64.5 64.5L85.5 85.5" stroke="#fff" stroke-width=".5"/></svg><i class="orb n1"></i><i class="orb n2"></i></div><div class="lay art a1" style="--z:52px"><i class="orb o3"></i><i class="orb o2"></i><i class="orb o1"></i></div>';
  if (key === 'digital' || key === 'hill') return '<div class="lay art a3" style="--z:0px;border-radius:inherit"><div class="hill"></div></div><div class="lay art a3" style="--z:46px"><i class="orb sun"></i></div>';
  const ic = (window.DGN_ICONS || {})[ICON[key]];
  return `<div class="lay art a2" style="--z:16px"><i class="orb w"></i></div><div class="lay art a2" style="--z:44px"><span class="orb k">${ic ? `<svg viewBox="0 0 24 24"><path d="${ic}"/></svg>` : esc(catOf(key).label.slice(0, 2))}</span></div>`;
}
const cleanSpec = s => String(s).replace(/^[^\p{L}\p{N}]+/u, '').trim();
const glass = l => l.length ? `<div class="glass">${l.slice(0, 3).map((t, i) => `<span${i === 1 || l.length === 1 ? ' class="on"' : ''}>${esc(t)}</span>`).join('')}</div>` : '';
const tile = (n, g, key, extra = '', cls = '') => `<div class="tile ${cls}" style="--g:${GR[g % GR.length]}"><div class="ph">${n ? img(n, 900, true) : ''}</div>${art(key, g)}${extra}</div>`;

/* ================= صفحه‌ی اصلی ================= */
let SECS = [], open = -1; const st = {};    // st: وضعیت هر بخش (اسلاید، پوشه، تعداد)
function build() {
  const L = live(), S = slider();
  SECS = [{ key: '*', label: SITE.latestTitle, list: S.length ? S : L.slice().sort(newest).slice(0, 8) }].concat(CATS.map(c => ({ ...c, list: L.filter(n => places(n).includes('grid') && cats(n).includes(c.key)).sort(newest) }))).filter(s => s.list.length);
  $('#secs').innerHTML = SECS.map((s, i) => `<section class="sec" data-i="${i}"><button class="hd" aria-expanded="false" aria-controls="b${i}"><span class="no">${two(i + 1)}</span><span><h2>${esc(s.label)}</h2><p>${esc(s.list[0].title)}</p></span><span class="pm"></span></button><div class="fold" id="b${i}"><div><div class="body"></div></div></div></section>`).join('') || '<div id="load"><h2>هنوز خبری منتشر نشده</h2></div>';
  $('#nav').innerHTML = SECS.slice(1).map((s, i) => `<button data-s="${i + 1}">${esc(s.label)}</button>`).join('');
  $('#foot').innerHTML = `<span>${esc(SITE.siteName)} · ${esc(SITE.footer)}</span><span>${fa(L.length)} خبر</span>`;
  $('#logo').textContent = SITE.siteName; $('#h1').textContent = SITE.sectionTitle; $$('#cur b').forEach(b => b.textContent = SITE.siteName);
  open = -1;
}
const row = (n, i) => `<button class="st" data-n="${esc(n.id)}"><span class="dot" style="--g:${DOTS[i % DOTS.length]}">${img(n, 260)}</span><span><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p></span><span class="dt">${day(n.ts)}</span></button>`;
function fill(i) {
  const s = SECS[i], b = $(`[data-i="${i}"] .body`), z = st[s.key] = st[s.key] || { at: 0, dir: '', lim: 6 };
  if (!i) {                      // ۰۱: اسلایدر تازه‌ترین‌ها
    const n = s.list[z.at %= s.list.length], rest = live().filter(x => x !== n).sort(newest).slice(0, 5);
    b.innerHTML = `<div class="side go"><button data-a="prev">قبلی</button><button data-a="auto" aria-pressed="${!!z.auto}">${z.auto ? 'توقف پخش' : 'پخش خودکار'}</button><button data-a="next">بعدی</button></div>
    <div class="mid go" style="--d:1"><button data-n="${esc(n.id)}" style="display:block;width:100%" aria-label="${esc(n.title)}">${tile(n, z.at, '*', glass((n.specs || []).map(cleanSpec)))}</button></div>
    <div class="end go" style="--d:2"><div class="big">${two(z.at + 1)}<small>از ${fa(s.list.length)}</small></div><button class="ttl" data-n="${esc(n.id)}">${esc(n.title)}</button><p class="sm">${esc(n.summary)}</p><button class="mv" data-n="${esc(n.id)}">خواندن خبر</button></div>
    <div class="list">${rest.map((x, k) => `<div class="go" style="--d:${k + 3}">${row(x, k)}</div>`).join('')}</div>`;
  } else {
    const F = {}; s.list.forEach(n => { const f = n.folder || s.label; F[f] = (F[f] || 0) + 1; });
    const fs = Object.entries(F).sort((a, c) => c[1] - a[1]).slice(0, 6), l = z.dir ? s.list.filter(n => (n.folder || s.label) === z.dir) : s.list, [n, m] = l, rest = l.slice(m && m.summary ? 2 : 1);
    const alt = i % 2 === 0;    // چیدمان یکی‌درمیان، مثل دو بخش ویدیو
    const T = `<button data-n="${esc(n.id)}" style="display:block;width:100%" aria-label="${esc(n.title)}">${tile(null, i, s.key, glass(fs.map(f => f[0])))}</button>`;
    const X = `${alt ? `<button class="play" data-n="${esc(n.id)}" aria-label="خواندن خبر"><i></i></button>` : ''}<div class="big">${fa(l.length)}<small>خبر</small></div><button class="ttl" data-n="${esc(n.id)}">${esc(n.title)}</button><p class="sm">${esc(n.summary)}</p><button class="mv" data-n="${esc(n.id)}">خواندن خبر</button>`;
    b.innerHTML = `<div class="side go">${fs.length > 1 ? `<button data-f="" aria-pressed="${!z.dir}">همه</button>` + fs.map(f => `<button data-f="${esc(f[0])}" aria-pressed="${z.dir === f[0]}">${esc(f[0])}</button>`).join('') : `<span class="dt">${day(n.ts)}</span>`}</div>
    <div class="mid go" style="--d:1">${alt && !mob() ? X : T}</div><div class="end go" style="--d:2">${alt && !mob() ? T : X}</div>
    ${m && m.summary ? `<div class="row2 go" style="--d:3"><div><button class="lead" data-n="${esc(m.id)}">${esc(m.title)}</button><p class="two">${esc(m.summary)}</p><button class="mv" data-n="${esc(m.id)}">خواندن خبر</button></div><button data-n="${esc(m.id)}" aria-label="${esc(m.title)}">${tile(m, 2, 'hill')}</button></div>` : ''}
    ${rest.length ? `<div class="list">${rest.slice(0, z.lim).map((x, k) => `<div class="go" style="--d:${Math.min(k, 5) + 4}">${row(x, k)}</div>`).join('')}${rest.length > z.lim ? `<button class="mv" data-a="more">${fa(rest.length - z.lim)} خبر دیگر</button>` : ''}</div>` : ''}`;
  }
}
function toggle(i, on = open !== i) {
  const home = $('#home'), secs = $$('.sec'), e = secs[i]; if (!e) return; stopAuto();
  const from = e.getBoundingClientRect().top - home.getBoundingClientRect().top;
  secs.forEach((x, k) => { const o = on && k === i; if (o) fill(k); x.classList.toggle('open', o); x.classList.remove('stuck'); x.firstChild.setAttribute('aria-expanded', o); });
  open = on ? i : -1; mark();
  // سربرگ در طول انیمیشن نرم به بالای پنجره می‌آید، حتی وقتی بخش بالایی هم‌زمان بسته می‌شود
  const t0 = performance.now(), D = calm ? 1 : 880, goal = on ? 0 : Math.max(0, Math.min(from, home.clientHeight * .5)); let stop = false;
  const cancel = () => stop = true; home.addEventListener('wheel', cancel, { once: true, passive: true }); home.addEventListener('touchmove', cancel, { once: true, passive: true });
  (function step(t) {
    const p = Math.min(1, Math.max(0, (t - t0) / D)), q = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
    if (stop) return; home.scrollTop += e.getBoundingClientRect().top - home.getBoundingClientRect().top - (from + (goal - from) * q);
    if (p < 1) requestAnimationFrame(step);
  })(t0);
}
let timer = 0; const stopAuto = () => { clearInterval(timer); timer = 0; if (st['*']) st['*'].auto = false; };
function shift(d) { const z = st['*'], n = SECS[0].list.length; z.at = (z.at + d + n) % n; const y = $('#home').scrollTop; fill(0); $('#home').scrollTop = y; }
$('#secs').addEventListener('click', e => {
  const h = e.target.closest('.hd'); if (h) return toggle(+h.parentNode.dataset.i);
  const a = e.target.closest('[data-a],[data-f]'); if (!a) return;
  const i = open, z = st[SECS[i].key];
  if (a.dataset.f != null) { z.dir = a.dataset.f; z.lim = 6; fill(i); }
  else if (a.dataset.a === 'more') { z.lim += 12; const y = $('#home').scrollTop; fill(i); $('#home').scrollTop = y; }
  else if (a.dataset.a === 'auto') { if (z.auto) stopAuto(); else { z.auto = true; timer = setInterval(() => document.hidden || !$('#view').hidden || shift(1), 4500); } fill(0); }
  else { const d = a.dataset.a === 'next' ? 1 : -1; shift(d); $(`[data-a="${a.dataset.a}"]`).focus({ preventScroll: true }); }
});
let sx = 0, sy = 0; $('#secs').addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('#secs').addEventListener('touchend', e => { if (open || !e.target.closest('.tile')) return; const x = e.changedTouches[0].clientX - sx, y = e.changedTouches[0].clientY - sy; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y)) shift(x > 0 ? 1 : -1); }, { passive: true });
$('#home').addEventListener('scroll', () => { const e = $('.sec.open'); if (e) e.classList.toggle('stuck', e.getBoundingClientRect().top - $('#home').getBoundingClientRect().top < -70); }, { passive: true });

/* ================= خبر، جست‌وجو، نظرات ================= */
let off = null, page = 'home', lastY = 0;
function prose(t) {
  let h = '', ul = [];
  const flush = () => { if (ul.length) h += `<ul>${ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; ul = []; };
  String(t || '').split(/\n+/).map(x => x.trim()).filter(Boolean).forEach(p => { const m = p.match(/^[•\-–*]\s*(.+)/); if (m) ul.push(m[1]); else { flush(); h += p.length < 60 && !/[.!؟:]$/.test(p) ? `<h3>${esc(p)}</h3>` : `<p>${esc(p)}</p>`; } }); flush(); return h;
}
function article(n) {
  const c = catOf(n.cat), i = Math.max(0, SECS.findIndex(s => s.key === n.cat)), sp = (n.specs || []).map(cleanSpec).filter(Boolean);
  const more = live().filter(x => x !== n && cats(x).some(k => cats(n).includes(k))).sort(newest).slice(0, 4), u = /^https?:\/\//i.test(n.sourceUrl || '') ? n.sourceUrl : '';
  const src = [n.source && `منبع خبر: ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n.source)}</a>` : esc(n.source)}`, n.imgCredit && `عکس: ${esc(n.imgCredit)}`].filter(Boolean).join('<br>');
  $('#view').innerHTML = `<article class="art"><header class="ah go"><span class="no">${two(i + 1)}</span><div><h1>${esc(n.title)}</h1><div class="dt"><span>${esc(c.label)}</span><span>${day(n.ts)}</span>${n.badge ? `<span>${esc(cleanSpec(n.badge))}</span>` : ''}</div></div></header>
  <div class="ab${sp.length || src ? '' : ' solo'}"><div class="side go" style="--d:1"><button data-a="copy">کپی لینک خبر</button><button data-a="toc">نظرات</button><button data-c="${esc(c.key)}">${esc(c.label)}</button></div>
  <div class="mid"><div class="go" style="--d:1">${tile(n, i, n.cat)}</div><div class="prose go" style="--d:2"><p class="in">${esc(n.summary)}</p>${prose(n.extra)}</div></div>
  <div class="go" style="--d:3"><div class="fx">${sp.length ? `<h2>نکته‌های کلیدی</h2><dl>${sp.map(s => { const k = s.indexOf(':'), ok = k > 0 && !/\d$|[۰-۹]$/.test(s.slice(0, k)); return ok ? `<div><dt>${esc(s.slice(0, k))}</dt><dd>${esc(s.slice(k + 1).trim())}</dd></div>` : `<div><dt>${esc(s)}</dt></div>`; }).join('')}</dl>` : ''}${src ? `<p class="src">${src}</p>` : ''}</div></div></div></article>
  <section class="sect" id="cbox"><div>${form(n)}</div></section>${more.length ? `<section class="sect"><div><h2>خبرهای مرتبط</h2>${more.map(row).join('')}</div></section>` : ''}`;
  comments(n);
}
const form = n => `<h2>${n ? 'نظر درباره‌ی این خبر' : 'نظرات و گفت‌وگوها'}</h2><form class="cf" id="cf"><div><label for="cn">نام شما</label><input id="cn" maxlength="40" required autocomplete="nickname"></div><div><label for="ct">نظر یا پرسش</label><textarea id="ct" maxlength="1000" required></textarea></div><div><button class="blk">ارسال نظر</button> <span class="msg" style="margin-inline-start:14px">${C.shared() ? 'برای همه نمایش داده می‌شود' : 'فعلاً فقط در همین مرورگر ذخیره می‌شود'}</span></div></form><div id="cl"></div>`;
const drafts = {}; let opened = '';
function comments(n) {
  const cl = $('#cl'); $('#cn').value = store.get('dgn_name', '');
  const draw = () => {
    $$('.rf', cl).forEach(f => drafts[f.dataset.id] = f.querySelector('textarea').value); const foc = document.activeElement && cl.contains(document.activeElement) ? [document.activeElement.closest('.rf')?.dataset.id, document.activeElement.selectionStart] : null;
    const l = C.list().filter(c => !n || (c.ref && c.ref.id === n.id)).sort((a, b) => b.ts - a.ts);
    cl.innerHTML = l.map((c, i) => `<div class="cm"><span class="av" style="--g:${DOTS[i % DOTS.length]}">${esc((String(c.name).trim()[0] || '؟'))}</span><div><b>${esc(c.name)}</b><span class="dt">${day(c.ts)}</span>${!n && c.ref ? `<button class="ref" data-n="${esc(c.ref.id)}">${esc(c.ref.title)}</button>` : ''}<p class="tx">${esc(c.text)}</p>${c.replies.map(r => `<div class="rp"><b>${esc(r.name)}</b>${r.owner ? '<span class="own">مدیر سایت</span>' : ''}<span class="dt">${day(r.ts)}</span><p class="tx">${esc(r.text)}</p></div>`).join('')}
      ${opened === c.id ? `<form class="cf rf" data-id="${esc(c.id)}"><textarea aria-label="متن پاسخ" maxlength="700" required placeholder="پاسخ شما…">${esc(drafts[c.id] || '')}</textarea><div><button class="blk">ثبت پاسخ</button></div></form>` : `<button class="mv" data-r="${esc(c.id)}">پاسخ</button>`}</div></div>`).join('') || '<p class="none">هنوز نظری ثبت نشده. اولین نفر باش.</p>';
    if (foc && foc[0]) { const t = $(`.rf[data-id="${CSS.escape(foc[0])}"] textarea`); if (t) { t.focus({ preventScroll: true }); t.setSelectionRange(foc[1], foc[1]); } }
  };
  off && off(); off = C.on(draw); draw();
  const box = cl.parentNode;
  box.onclick = e => { const r = e.target.closest('[data-r]'); if (r) { opened = r.dataset.r; draw(); $('.rf textarea').focus(); } };
  box.onsubmit = async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector('.blk'), name = $('#cn').value.trim(), id = f.dataset.id, t = f.querySelector('textarea').value.trim(); if (!t) return;
    if (!id && !name) return; b.disabled = true;
    try { if (id) { delete drafts[id]; f.querySelector('textarea').value = ''; opened = ''; await C.reply(id, name || 'ناشناس', t); } else { store.set('dgn_name', name); await C.add(name, t, n); $('#ct').value = ''; } toast(id ? 'پاسخ ثبت شد' : 'نظر ثبت شد'); }
    catch (x) { if (id) { drafts[id] = t; opened = id; f.querySelector('textarea').value = t; draw(); } toast('ثبت نشد؛ دوباره تلاش کن'); }
    b.disabled = false;
  };
}
function search() {
  $('#view').innerHTML = `<div class="sbox go"><input id="q" type="search" placeholder="دنبال چی هستی؟" aria-label="جست‌وجو در خبرها" autocomplete="off"><p class="dt" id="qc"></p></div><div class="res" id="qr"></div>`;
  const q = $('#q'); const draw = () => {
    const w = norm(q.value).split(/\s+/).filter(Boolean), l = live().filter(n => { const t = norm([n.title, n.summary, n.folder, catOf(n.cat).label, (n.specs || []).join(' ')].join(' ')); return w.every(x => t.includes(x)); }).sort(newest);
    $('#qc').textContent = w.length ? `${fa(l.length)} نتیجه` : 'تازه‌ترین خبرها'; $('#qr').innerHTML = l.slice(0, w.length ? 40 : 6).map(row).join('') || '<p class="none">چیزی پیدا نشد. واژه‌ی کوتاه‌تری را امتحان کن.</p>';
  };
  q.oninput = draw; draw(); if (fine) q.focus();
}

/* ================= مسیرها: ‎#n-شناسه  ‎#c-دسته  ‎#search  ‎#comments  ‎#compare ================= */
function mark() {
  const s = SECS[open], sub = page !== 'home';
  $$('#nav button').forEach(b => +b.dataset.s === open && !sub ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  $('#crumb').innerHTML = `<button data-h>خانه</button><b>${esc(page === 'news' ? 'متن خبر' : page === 'search' ? 'جست‌وجو' : page === 'comments' ? 'نظرات' : s ? s.label : SITE.sectionTitle)}</b>`;
  $('#win').classList.toggle('sub', sub); const r = $('#rTop'); r.classList.toggle('home', !sub);
  r.innerHTML = sub ? '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>' : '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/></svg>'; r.setAttribute('aria-label', sub ? 'بستن و بازگشت' : 'جست‌وجو');
}
const css = b => !b ? '' : b.type === 'preset' ? PRESETS[b.value] || PRESETS.aurora : b.type === 'color' ? b.value : b.type === 'image' && b.value ? `#efebf1 url("${String(b.value).replace(/["\\\n]/g, '')}") center/cover` : '';
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
function route() {
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
  if (h === 'compare') return compare(true); compare(false);
  const n = h.startsWith('n-') && NEWS.find(x => x.id === h.slice(2) && x.published !== false), v = $('#view');
  const was = page; page = n ? 'news' : h === 'search' ? h : h === 'comments' ? h : 'home';
  if (page !== 'home') stopAuto(); off && off(); off = null; opened = '';
  const bg = css(page === 'news' ? SITE.articleBg : SITE.bg); $('#sky').style.background = bg; $('#sky .blobs').hidden = !!bg;
  document.title = n ? `${n.title} | ${SITE.siteName}` : `${SITE.siteName} | ${SITE.sectionTitle}`;
  if (page === 'home') {
    v.hidden = true; $('#home').hidden = false; v.classList.remove('live'); setTimeout(() => { if (v.hidden) v.innerHTML = ''; }, 400);
    const i = h.startsWith('c-') ? SECS.findIndex(s => s.key === h.slice(2)) : -1; if (i > 0 && open !== i) toggle(i, true); else if (open < 0 && !h && was === 'home' && !route.ran) toggle(0, true);
    if (i < 0 && h && h !== 'home' && h.startsWith('n-')) toast('این خبر پیدا نشد');
  } else {
    v.hidden = false; $('#home').hidden = true; v.classList.remove('live');
    if (n) article(n); else if (page === 'search') search(); else { v.innerHTML = `<section class="sect" style="border:0"><div>${form()}</div></section>`; comments(); }
    v.scrollTop = 0; void v.offsetWidth; v.classList.add('live'); if (page !== 'search') v.focus({ preventScroll: true });
  }
  route.ran = true; mark();
}
const home = () => go(open > 0 ? 'c-' + SECS[open].key : 'home');
document.addEventListener('click', e => {
  const n = e.target.closest('[data-n]'); if (n) return go('n-' + n.dataset.n);
  const c = e.target.closest('[data-c]'); if (c) { open = -1; return go('c-' + c.dataset.c); }
  const s = e.target.closest('[data-s]'); if (s) { const i = +s.dataset.s; if (page === 'home') toggle(i, true); else { open = -1; go('c-' + SECS[i].key); } return; }
  if (e.target.closest('[data-h]')) { go('home'); if (open !== 0) toggle(0, true); return; }
  const a = e.target.closest('#view [data-a]'); if (!a) return;
  if (a.dataset.a === 'toc') $('#cbox').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  if (a.dataset.a === 'copy') (navigator.clipboard ? navigator.clipboard.writeText(location.href) : Promise.reject()).then(() => toast('لینک خبر کپی شد'), () => toast('کپی نشد؛ لینک را از نوار آدرس بردار'));
});
$('#rTop').onclick = () => page === 'home' ? go('search') : home();
$('#logo').onclick = () => { go('home'); if (SECS.length && open !== 0) toggle(0, true); };
$('#find').onclick = () => go('search'); $('#rCom').onclick = () => go('comments'); $('#cmpBtn').onclick = () => go('compare');
addEventListener('hashchange', route);
addEventListener('keydown', e => { if (e.key === 'Escape' && page !== 'home') home(); if (e.key === '/' && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); go('search'); } });

/* مقایسه‌گر با پرده‌ی سرخ باز می‌شود و فقط همان موقع بارگذاری می‌شود */
let cmpOn = false;
function compare(on) {
  if (on === cmpOn) return; cmpOn = on; let f = $('#cmp');
  const sw = () => { if (on) { if (!f) { f = document.createElement('iframe'); f.id = 'cmp'; f.title = 'مقایسه‌گر گوشی'; f.src = 'compare.html'; document.body.append(f); } f.classList.add('on'); $('#win').inert = true; } else if (f) { f.remove(); $('#win').inert = false; } };
  if (calm) return sw(); const c = $('#cur'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); setTimeout(sw, 620); clearTimeout(compare.t); compare.t = setTimeout(() => c.classList.remove('go'), 1300);
}
addEventListener('message', e => { if (e.data === 'dgn-close' && $('#cmp') && e.source === $('#cmp').contentWindow) home(); });

/* ================= حرکت سه‌بعدی و حلقه‌ی نشانگر ================= */
if (fine && !calm) {
  const r = $('#ring'); let x = 0, y = 0, cx = 0, cy = 0, py = 0, raf = 0, cur = null;
  const loop = () => { raf = 0; cx += (x - cx) * .2; cy += (y - cy) * .2; const v = Math.min(34, Math.abs(y - cy) * .35 + Math.abs(py) * .5); py *= .86; r.style.height = 34 + v + 'px'; r.style.transform = `translate(${cx}px,${cy - v / 2}px)`; if (Math.abs(x - cx) + Math.abs(y - cy) + Math.abs(py) > .3) raf = requestAnimationFrame(loop); };
  const kick = () => raf || (raf = requestAnimationFrame(loop));
  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY; r.style.opacity = /INPUT|TEXTAREA/.test(e.target.tagName) ? 0 : 1; kick();
    const t = e.target.closest && e.target.closest('.tile'); if (cur && cur !== t) { cur.style.setProperty('--rx', '0deg'); cur.style.setProperty('--ry', '0deg'); } cur = t;
    if (t) { const b = t.getBoundingClientRect(); t.style.setProperty('--ry', ((x - b.left) / b.width - .5) * 24 + 'deg'); t.style.setProperty('--rx', (.5 - (y - b.top) / b.height) * 20 + 'deg'); }
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => r.style.opacity = 0);
  $('#home').addEventListener('wheel', e => { py = Math.max(-60, Math.min(60, e.deltaY)); kick(); }, { passive: true });
}
if (!calm) setInterval(() => { if (document.hidden) return; $$('.open .glass').forEach(g => { const s = [...g.children], i = s.findIndex(x => x.classList.contains('on')); if (s.length < 2) return; s[i].classList.remove('on'); s[(i + 1) % s.length].classList.add('on'); }); }, 2200);

/* ================= شروع: اول کش، بعد نسخه‌ی تازه ================= */
(async function start() {
  const c = store.get(CACHE, null); let shown = '';
  const show = d => { const k = JSON.stringify(d); if (k === shown) return; const first = !shown; shown = k; apply(d); const keep = open; if (!first && (page !== 'home' || $('#home').scrollTop > 60)) return; build(); route.ran = first ? false : true; if (first) route(); else if (keep >= 0) toggle(Math.min(keep, SECS.length - 1), true); };
  if (c && c['settings/site']) show(c);
  try {
    const d = window.DGN_INLINE || await fetch('data.json?v=' + Date.now(), { cache: 'no-store' }).then(r => { if (!r.ok) throw 0; return r.json(); });
    if (!d.docs || !Object.keys(d.docs).some(k => k.startsWith('news/'))) throw 0;
    store.set(CACHE, d.docs); show(d.docs);
  } catch (e) {     // نسخه‌ی سالم قبلی هرگز پاک نمی‌شود
    if (shown) return; $('#secs').innerHTML = '<div id="load"><h2>خبرها بارگذاری نشد</h2><p>اینترنت را بررسی کن و دوباره امتحان کن.</p><br><button class="blk" id="rt">تلاش دوباره</button></div>'; $('#rt').onclick = () => { $('#secs').innerHTML = '<div id="load"><h2>در حال آوردن خبرها…</h2></div>'; start(); }; mark();
  }
})();
}
