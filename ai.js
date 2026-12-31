'use strict';
{
const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fa = n => String(n).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]), lat = s => String(s || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٬/g, '').replace(/٫/g, '.');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, embedded = window.parent !== window, inline = !!window.DGN_INLINE;
const lite = (() => { try { return (JSON.parse(localStorage.getItem('dgn_lite')) || 0) > Date.now(); } catch (e) { return false; } })() || navigator.deviceMemory <= 3 || navigator.hardwareConcurrency <= 3;
if (lite) document.documentElement.classList.add('lite');
const W = $('#win'), LOG = $('#log'), T = $('#t'), END = String((window.DGN_AI || {}).endpoint || '');

/* ================= بانک گوشی ================= */
let DB = (window.DGN_PHONE_DB || []).map(r => ({ brand: r.b, model: r.m, year: r.y, status: r.s, specs: { ...(r.p || {}) }, source: r.src || '' }));
const full = p => p.model.toLowerCase().startsWith(p.brand.toLowerCase()) || /^(iphone|galaxy|redmi|mi |pixel|xperia)/i.test(p.model) ? p.model : p.brand + ' ' + p.model;
const has = p => Object.keys(p.specs).length > 1, yr = p => +lat(p.year) || 0;
const BRANDS = { Apple: ['اپل', 'آیفون', 'ایفون', 'iphone', 'apple'], Samsung: ['سامسونگ', 'گلکسی', 'گلگسی', 'galaxy', 'samsung'], Xiaomi: ['شیائومی', 'شیایومی', 'شیاومی', 'ردمی', 'xiaomi', 'redmi'], Poco: ['پوکو', 'poco'], Google: ['گوگل', 'پیکسل', 'google', 'pixel'], Huawei: ['هواوی', 'هوآوی', 'huawei'], Honor: ['آنر', 'انر', 'honor'], vivo: ['ویوو', 'vivo'], Motorola: ['موتورولا', 'motorola', 'moto'], OnePlus: ['وان پلاس', 'وانپلاس', 'oneplus'], Oppo: ['اوپو', 'oppo'], Nothing: ['ناتینگ', 'nothing'], Realme: ['ریلمی', 'realme'], Sony: ['سونی', 'sony', 'xperia'], Asus: ['ایسوس', 'asus'], Nokia: ['نوکیا', 'nokia'], LG: ['ال جی', 'ال‌جی', 'lg'] };
/* نوشته‌ی فارسی مدل‌ها به شکل انگلیسی بانک */
const WORDS = [['وان پلاس|وانپلاس', 'oneplus'], ['آیفون|ایفون|ایفن|آیفن', 'iphone'], ['گلکسی|گلگسی', 'galaxy'], ['پیکسل', 'pixel'], ['ردمی نوت', 'redmi note'], ['ردمی', 'redmi'], ['شیائومی|شیایومی|شیاومی', 'xiaomi'], ['پوکو', 'poco'], ['موتورولا', 'motorola'], ['ناتینگ', 'nothing'], ['ریلمی', 'realme'], ['هواوی', 'huawei'], ['ویوو', 'vivo'], ['اوپو', 'oppo'], ['سامسونگ', 'samsung'], ['آنر', 'honor'], ['پرو', 'pro'], ['مکس|ماکس', 'max'], ['اولترا|الترا', 'ultra'], ['پلاس', 'plus'], ['مینی', 'mini'], ['ایر', 'air'], ['فولد', 'fold'], ['فلیپ', 'flip'], ['لایت', 'lite'], ['نوت', 'note'], ['ایکس', 'x'], ['زد', ' z '], ['اس', 's'], ['دو ?او|دوئو', 'duo'], ['سیگنیچر', 'signature'], ['ریزر', 'razr']];
const L = '(?<![\\p{L}])', R = '(?![\\p{L}])';
const RX = WORDS.map(([a, b]) => [new RegExp(L + '(?:' + a + ')' + (b.length === 1 ? '\\s*(?=\\d)' : R), 'gu'), ' ' + b + (b.length === 1 ? '' : ' ')]);
const norm = s => { let x = lat(s).toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200f]/g, ' '); RX.forEach(([r, b]) => x = x.replace(r, b)); return x.replace(/\+/g, ' plus ').replace(/([a-z])\s+(?=\d+\b)/g, (m, c, i, t) => /\b[sxzafm]\s+$/.test(t.slice(0, i + m.length)) ? c : m).replace(/(fold|flip)(\d)/g, '$1 $2').replace(/[^\p{L}\p{N}.]+/gu, ' ').trim(); };
const SELF = /^(iphone|galaxy|pixel|xiaomi|redmi|poco|samsung|google|apple|motorola|honor|huawei|vivo|oppo|oneplus|nothing|realme|sony|asus|nokia|lg|phone)$/;
let IX = [];
const index = () => { IX = DB.map(p => { const k = norm(full(p)).replace(/ (5g|نسخه|شایعه|جهانی)(?= |$)/g, ''), w = k.split(' '); return { p, k, w, core: w.filter(x => !SELF.test(x)) }; }).filter(x => x.core.length).sort((a, b) => b.k.length - a.k.length || has(b.p) - has(a.p)); };
index();
/* گوشی‌های نام‌برده در سؤال؛ نام بلندتر برنده است تا «S26 Ultra» به «S26» نخورد */
function phones(q) {
  let t = ' ' + norm(q) + ' '; const out = [], seen = t;
  const take = (needle, p) => { const i = t.indexOf(' ' + needle + ' '); if (i < 0) return false; if (!out.some(o => o.p === p)) out.push({ p, i }); t = t.slice(0, i + 1) + '#'.repeat(needle.length) + t.slice(i + 1 + needle.length); return true; };
  for (const x of IX) take(x.k, x.p);
  /* «آیفون ۱۷ پرو و ۱۸ پرو»: شماره‌ی تنها با برند قبلی */
  if (out.length) { const f = IX.find(x => x.p === out[0].p); if (f && /^(iphone|pixel)/.test(f.k)) { const b = f.k.split(' ')[0]; for (const x of IX) if (x.k.startsWith(b + ' ')) take(x.k.slice(b.length + 1), x.p); } }
  for (const x of IX) { const c = x.core.join(' '); if (/\d/.test(c) && /[a-z]/.test(c) && c.length > 2) take(c, x.p); }
  return out.sort((a, b) => a.i - b.i).map(o => o.p).slice(0, 4);
}
const brandIn = q => { const s = ' ' + lat(q).toLowerCase().replace(/\u200c/g, ' ') + ' '; return Object.keys(BRANDS).find(b => BRANDS[b].some(w => s.includes(w.replace(/\u200c/g, ' ')))); };

/* ================= عددها و ردیف‌ها ================= */
const num = (s, re) => { const m = lat(s).match(re); return m ? parseFloat(m[1]) : null; }, maxOf = (s, re) => { const a = [...lat(s).matchAll(re)].map(m => +m[1]); return a.length ? Math.max(...a) : null; };
const M = {
  battery: p => num(p.specs.battery, /(\d{3,5})\s*mAh/i), charging: p => maxOf(p.specs.charging, /(\d{1,3})\s*(?:W|وات)/gi), ram: p => maxOf(String(p.specs.ram || '').split('(')[0], /(\d{1,2})(?=\s*(?:\/|گیگ|GB|$))/gi),
  display: p => maxOf(p.specs.display, /(\d{2,3})\s*Hz/gi), camera: p => maxOf(p.specs.camera, /(\d{2,3})\s*MP/gi), weight: p => num(p.specs.weight, /(\d{3})\s*گرم/), price: p => num(p.specs.price, /(\d{3,4})(?:\.\d+)?\s*دلار/)
};
const ROWS = [['price', 'قیمت'], ['display', 'نمایشگر'], ['chipset', 'پردازنده'], ['ram', 'رم'], ['storage', 'حافظه'], ['camera', 'دوربین'], ['battery', 'باتری'], ['charging', 'شارژ'], ['weight', 'وزن و ابعاد'], ['os', 'سیستم‌عامل'], ['launch', 'عرضه']];
const val = (p, k) => { const v = p.specs[k]; return v && v !== '—' ? v : k === 'launch' && p.year ? fa(lat(p.year)) : ''; };
const LOW = { weight: 1, price: 1 };
const win = (ps, k) => { if (!M[k] || ps.length < 2) return -1; const v = ps.map(M[k]); if (v.some(x => x == null)) return -1; const b = LOW[k] ? Math.min(...v) : Math.max(...v); return v.filter(x => x === b).length === 1 ? v.indexOf(b) : -1; };
const table = (ps, keys) => `<div class="tb"><table><thead><tr><td></td>${ps.map(p => `<th scope="col">${esc(full(p))}</th>`).join('')}</tr></thead><tbody>${ROWS.filter(([k]) => (!keys || keys.includes(k)) && ps.some(p => val(p, k))).map(([k, l]) => { const w = win(ps, k); return `<tr><th scope="row">${l}</th>${ps.map((p, i) => `<td${i === w ? ' class="w"' : ''}>${esc(val(p, k) || 'ثبت نشده')}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>`;
const link = ps => ps.length === 2 && !inline ? `<a href="compare.html?a=${encodeURIComponent(full(ps[0]))}&b=${encodeURIComponent(full(ps[1]))}" target="_blank" rel="noopener">دیدن در مقایسه‌گر</a>` : '';
const chips = l => l.map(q => `<button type="button" data-ask="${esc(q)}">${esc(q)}</button>`).join('');
const sources = ps => { const s = [...new Set(ps.map(p => p.source).filter(Boolean))]; return `<p class="src">از بانک گوشی سایت${s.length ? ' · منبع: ' + esc(s.join('، ')) : ''}${ps.some(p => p.status === 'approx') ? ' · بخشی از مشخصات تقریبی است' : ''}</p>`; };

/* ================= پاسخ از بانک سایت (وقتی واسط وصل نیست یا قطع شده) ================= */
const TOPIC = [['price', /قیمت|چند(?:ه|\s*است)?(?:\s|\?|؟|$)|دلار|تومان|تومن|ارزون|ارزان|price|پول/i], ['battery', /باتری|باطری|شارژدهی|battery|mah/i], ['charging', /شارژ|وات|charg/i], ['camera', /دوربین|عکاسی|عکس|سلفی|فیلم|camera|زوم/i], ['display', /نمایشگر|صفحه|هرتز|display|روشنایی/i], ['chipset', /پردازنده|تراشه|چیپ|بازی|گیم|سرعت|قدرت|chip/i], ['ram', /(?<![\p{L}])رم(?![\p{L}])|\bram\b/iu], ['storage', /حافظه|ظرفیت/], ['weight', /وزن|سبک|سنگین|ضخامت|ابعاد/], ['os', /اندروید|سیستم.?عامل|android|ios/i], ['launch', /کی (?:میاد|می.?آید|اومد|عرضه)|عرضه|معرفی شد|سال/]];
const NAME = Object.fromEntries(ROWS), P = t => `<p>${t}</p>`, B = p => `<b>${esc(full(p))}</b>`;
const NOPRICE = 'قیمت‌ها جهانی و مربوط به زمان عرضه‌اند؛ قیمت روز بازار ایران در بانک سایت نیست.';
let last = [];
function local(q) {
  const s = lat(q).replace(/\u200c/g, ' '), topics = TOPIC.filter(([, r]) => r.test(s)).map(x => x[0]), cmp = /مقایسه|بهتره|بهتر است|کدوم|کدام|فرق|تفاوت|\bvs\b|یا/i.test(s); let ps = phones(q); const brand = brandIn(q);
  const best = /بهترین|بیشترین|قوی.?ترین|بزرگ.?ترین|سبک.?ترین|ارزان.?ترین|ارزون.?ترین|سریع.?ترین|گران.?ترین|گرون.?ترین|پیشنهاد|معرفی کن|چی بخرم|چه گوشی/.test(s);
  if (!ps.length && !best && !brand && last.length && topics.length) ps = last; else if (ps.length === 1 && cmp && last.length === 1 && last[0] !== ps[0]) ps = [last[0], ps[0]];
  if (ps.length > 1) {
    last = ps; const e = ps.filter(has); if (e.length < 2) return P(`مشخصات کامل ${ps.filter(p => !has(p)).map(B).join(' و ')} هنوز در بانک سایت ثبت نشده، برای همین مقایسه‌ی دقیق ممکن نیست.`) + (e.length ? table(e) + sources(e) : '');
    const pts = ps.map(() => []), only = topics.filter(k => k !== 'launch'); [['battery', 'باتری بزرگ‌تر'], ['charging', 'شارژ سریع‌تر'], ['ram', 'رم بیشتر'], ['display', 'نمایشگر روان‌تر'], ['weight', 'وزن کمتر'], ['price', 'قیمت شروع پایین‌تر']].forEach(([k, t]) => { if (only.length && !only.includes(k)) return; const w = win(ps, k); if (w >= 0) pts[w].push(t); });
    const say = ps.map((p, i) => pts[i].length ? `<li>${B(p)}: ${pts[i].join('، ')}</li>` : '').join('');
    return P(`این هم ${ps.map(B).join(' در برابر ')}:`) + table(ps, only.length ? only : null) + (say ? P('برتری‌های عددی:') + `<ul>${say}</ul>` : only.length ? '' : P('از نظر عددهای ثبت‌شده برتری روشنی نسبت به هم ندارند.')) + (only.includes('price') ? P(NOPRICE) : !only.length || only.includes('camera') || only.includes('battery') ? P('مگاپیکسل و عدد باتری همه‌چیز نیست؛ کیفیت عکس و مصرف واقعی را هم در نظر بگیر.') : '') + `<div class="go">${link(ps)}</div>` + sources(ps);
  }
  if (ps.length === 1 && !best) {
    const p = ps[0]; last = ps; const near = DB.filter(x => x !== p && has(x) && x.brand !== p.brand && Math.abs(yr(x) - yr(p)) < 2).sort((a, b) => yr(b) - yr(a))[0], more = near ? `<div class="go">${chips([`مقایسه‌ی ${full(p)} با ${full(near)}`])}</div>` : '';
    if (!has(p)) return P(`${B(p)}${p.year ? ` (سال ${fa(lat(p.year))})` : ''} را می‌شناسم، ولی مشخصاتش هنوز در بانک سایت ثبت نشده و نمی‌خواهم حدس بزنم.`);
    if (topics.length) { const k = topics[0], v = val(p, k); return P(v ? `${NAME[k]} ${B(p)}: <b>${esc(v)}</b>` : `${NAME[k]} ${B(p)} در بانک سایت ثبت نشده.`) + (k === 'price' ? P(NOPRICE) : '') + (topics.length > 1 ? table(ps, topics) : '') + more + sources(ps); }
    return P(`مشخصات ${B(p)}:`) + table(ps) + more + sources(ps);
  }
  const k = /سبک.?ترین/.test(s) ? 'weight' : /ارزان.?ترین|ارزون.?ترین/.test(s) ? 'price' : topics.find(t => M[t]), budget = num(s, /(\d{3,4})\s*دلار/), y = num(s, /\b(20[12]\d)\b/);
  let l = DB.filter(p => has(p) && (!brand || p.brand === brand) && (!y || yr(p) === y));
  if (budget) { l = l.filter(p => M.price(p) && M.price(p) <= budget).sort((a, b) => M.price(b) - M.price(a)).slice(0, 4); last = l; return l.length ? P(`تا ${fa(budget)} دلار، بین گوشی‌هایی که قیمتشان ثبت شده:`) + table(l, ['price', 'chipset', 'camera', 'battery']) + P(NOPRICE) + sources(l) : P(`گوشی‌ای با قیمت ثبت‌شده‌ی زیر ${fa(budget)} دلار در بانک سایت ندارم. قیمت فقط برای بیست مدل تازه ثبت شده است.`); }
  if (best && k) { const hi = /گران.?ترین|گرون.?ترین/.test(s), low = LOW[k] && !hi, top = l.filter(p => M[k](p) != null && (y || k === 'price' || yr(p) >= 2024)).sort((a, b) => (low ? 1 : -1) * (M[k](a) - M[k](b)) || yr(b) - yr(a)).slice(0, 4); last = top.slice(0, 2); if (top.length) return P(`از نظر ${NAME[k]}${brand ? ' در ' + esc(brand) : ''}، بین مدل‌های ثبت‌شده‌ی ${y ? fa(y) : 'تازه'}:`) + table(top.slice(0, 3), [k, 'chipset', 'price']) + (k === 'camera' ? P('این ترتیب فقط از روی مگاپیکسل است و کیفیت عکس را نشان نمی‌دهد.') : k === 'price' ? P(NOPRICE) : '') + `<div class="go">${top.length > 1 ? chips([`مقایسه‌ی ${full(top[0])} با ${full(top[1])}`]) : ''}</div>` + sources(top.slice(0, 3)); }
  if (brand || best) { const t = l.sort((a, b) => yr(b) - yr(a) || (M.price(b) || 0) - (M.price(a) || 0)).slice(0, 6); if (t.length) { last = t.slice(0, 1); return (brand && !best && !y && /\d/.test(s) ? P('این مدل را در بانک سایت پیدا نکردم؛ نام کاملش را هم امتحان کن.') : '') + P(`${brand ? `تازه‌ترین گوشی‌های ${esc(brand)}` : 'تازه‌ترین گوشی‌ها'} در بانک سایت:`) + `<ul>${t.map(p => `<li>${B(p)}${p.year ? ' · ' + fa(lat(p.year)) : ''}${M.battery(p) ? ' · ' + fa(M.battery(p)) + 'mAh' : ''}${val(p, 'price') ? ' · ' + esc(val(p, 'price')) : ''}</li>`).join('')}</ul>` + `<div class="go">${chips(t.slice(0, 2).map(p => 'مشخصات ' + full(p)))}</div>` + sources([]); } }
  if (/سلام|درود|خوبی|hello|\bhi\b/i.test(s)) return P('سلام رفیق! اسم گوشی را بگو تا مشخصاتش را بیاورم، یا دو مدل را نام ببر تا مقایسه‌شان کنم.');
  if (/ممنون|مرسی|دمت|تشکر/.test(s)) return P('خواهش می‌کنم رفیق. سؤال دیگری داشتی همین‌جا بپرس.');
  return P('این یکی را از بانک سایت نمی‌توانم جواب بدهم. فعلاً مشخصات، مقایسه، قیمت جهانی و «بهترین‌ها» را بلدم؛ اسم مدل را هم بنویس تا دقیق‌تر جواب بدهم.') + `<div class="go">${chips(ASKS.slice(0, 2).map(a => a[1]))}</div>`;
}

/* ================= هوش مصنوعی واقعی از راه واسط ================= */
let talk = [], ctl = null;
const facts = q => { let l = phones(q); if (!l.length) l = last; if (l.length) last = l; return l.filter(has).slice(0, 4); };
const brief = l => l.map(p => full(p) + ' (' + p.year + (p.status === 'approx' ? '، تقریبی' : '') + '): ' + ROWS.filter(([k]) => p.specs[k]).map(([k, t]) => t + ' ' + p.specs[k]).join(' | ')).join('\n').slice(0, 3500);
function md(t) {           // فقط چند نشانه‌ی ساده؛ متن همیشه اول بی‌خطر می‌شود
  const il = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '$1'); let h = '', ul = [], tb = [];
  const cell = r => r.trim().replace(/^\||\|$/g, '').split('|').map(x => il(x.trim()));
  const end = () => { if (ul.length) h += `<ul>${ul.map(x => `<li>${x}</li>`).join('')}</ul>`; if (tb.length) { const r = tb.filter(x => !/^[\s|:\-]+$/.test(x)).map(cell); if (r.length) h += `<div class="tb"><table><thead><tr>${r[0].map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(x => `<tr>${x.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`; } ul = []; tb = []; };
  t.split('\n').forEach(x => { const l = x.trim(), m = l.match(/^(?:[-*•]|[\d۰-۹]+[.)])\s+(.*)/); if (/^\|/.test(l)) { if (ul.length) end(); tb.push(l); } else if (m) { if (tb.length) end(); ul.push(il(m[1])); } else { end(); if (l) h += `<p>${il(l.replace(/^#+\s*/, ''))}</p>`; } }); end(); return h;
}
async function remote(q, box) {
  const f = facts(q); ctl = new AbortController(); const lim = setTimeout(() => ctl.abort('slow'), 60000);
  try {
    const r = await fetch(END, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: talk.slice(-10), facts: brief(f) }) });
    if (!r.ok || !r.body) throw new Error(r.status === 429 ? 'busy' : 'down');
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', out = '', raf = 0; const draw = () => { raf = 0; box.innerHTML = md(out); stick(); };
    for (;;) { const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true }); const ls = buf.split('\n'); buf = ls.pop(); for (const x of ls) { if (!x.startsWith('data:')) continue; const d = x.slice(5).trim(); if (d === '[DONE]') continue; try { out += JSON.parse(d).choices?.[0]?.delta?.content || ''; } catch (e) {} } if (out && !raf) raf = requestAnimationFrame(draw); }
    cancelAnimationFrame(raf); if (!out.trim()) throw new Error('down');
    box.innerHTML = md(out) + (f.length === 2 ? `<div class="go">${link(f)}</div>` : '') + '<p class="src">پاسخ هوش مصنوعی است و ممکن است اشتباه کند؛ قیمت‌ها را پیش از خرید بررسی کن.</p>'; return out;
  } finally { clearTimeout(lim); ctl = null; }
}

/* ================= گفت‌وگو ================= */
const ASKS = [['مقایسه', 'آیفون ۱۸ پرو مکس بهتره یا S26 اولترا؟'], ['قیمت', 'قیمت پیکسل ۱۱ پرو چنده؟'], ['باتری', 'بهترین باتری ۲۰۲۶ مال کدوم گوشیه؟'], ['خرید', 'تا ۱۱۰۰ دلار چه گوشی بخرم؟']];
$('#asks').innerHTML = ASKS.map((a, i) => `<button type="button" data-ask="${a[1]}" aria-label="${a[1]}"><small>${fa('0' + (i + 1))}</small>${a[1]}</button>`).join('');
const stick = () => { LOG.scrollTop = LOG.scrollHeight; };
const save = () => { try { sessionStorage.setItem('dgn_ai', JSON.stringify([...LOG.children].slice(-30).map(e => [e.classList.contains('me') ? 1 : 0, e.classList.contains('me') ? e.innerText : e.querySelector('.bx').innerHTML]))); sessionStorage.setItem('dgn_ai_t', JSON.stringify(talk.slice(-10))); } catch (e) {} };
function add(me, html) { const d = document.createElement('div'); d.className = 'msg ' + (me ? 'me' : 'ai'); d.innerHTML = (me ? '' : '<span class="av" aria-hidden="true"></span>') + `<div class="bx">${html}</div>`; LOG.append(d); W.classList.add('chat'); $('#new').hidden = false; return d.querySelector('.bx'); }
let busy = false, turn = 0;
async function ask(q) {
  q = q.trim().slice(0, 1500); if (!q || busy) return; const me = ++turn; busy = true; clearTimeout(tipT); W.classList.add('busy'); $('#send').setAttribute('aria-label', 'توقف'); hide(); T.value = ''; grow(); fishy && fishy.kick();
  add(1, esc(q)); talk.push({ role: 'user', content: q }); const box = add(0, '<div class="wait" role="img" aria-label="در حال نوشتن"><i></i><i></i><i></i></div>'); stick(); let text = '';
  if (END) { try { text = await remote(q, box); } catch (e) { if (me !== turn) return; box.innerHTML = e === 'stop' || ctl === null && /abort/i.test(e && e.name || '') ? '<p>متوقف شد.</p>' : (e.message === 'busy' ? P('الان سرم شلوغ است؛ این پاسخ از بانک سایت آمده:') : P('به هوش مصنوعی وصل نشدم؛ این پاسخ از بانک سایت آمده:')) + local(q); text = box.innerText.slice(0, 800); } }
  else { await new Promise(r => setTimeout(r, calm ? 0 : 550)); if (me !== turn) return; box.innerHTML = local(q); text = box.innerText.slice(0, 800); }
  if (me !== turn) return; talk.push({ role: 'assistant', content: text }); busy = false; W.classList.remove('busy'); $('#send').setAttribute('aria-label', 'فرستادن');
  const m = box.parentNode.previousElementSibling; LOG.scrollTop = box.parentNode.offsetHeight > LOG.clientHeight - 260 ? m.offsetTop - 24 : LOG.scrollHeight; save();
}
$('#ask').onsubmit = e => { e.preventDefault(); if (busy) { if (ctl) ctl.abort('stop'); return; } ask(T.value); };
T.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(hover:hover)').matches) { e.preventDefault(); ask(T.value); } };
const grow = () => { T.style.height = '56px'; if (T.scrollHeight > 60) T.style.height = Math.min(152, T.scrollHeight) + 'px'; }; T.oninput = grow;
document.addEventListener('click', e => { const b = e.target.closest('[data-ask]'); if (b) ask(b.dataset.ask); });
$('#new').onclick = () => { turn++; if (ctl) ctl.abort('stop'); busy = false; W.classList.remove('chat', 'busy'); LOG.innerHTML = ''; talk = []; last = []; $('#new').hidden = true; save(); T.focus(); };
$('#back').onclick = e => { if (embedded) { e.preventDefault(); parent.postMessage('dgn-close', '*'); } };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (TIP.classList.contains('on')) hide(); else if (embedded) parent.postMessage('dgn-close', '*'); } });

/* ================= کادر توضیح: ۵ ثانیه می‌ماند؛ با نگه داشتن موس یا فوکوس مکث می‌کند ================= */
const TIP = $('#tip'); const hide = () => TIP.classList.remove('on'), tip = () => { hide(); void TIP.offsetWidth; TIP.classList.add('on'); };
TIP.addEventListener('animationend', e => { if (e.animationName === 'left') hide(); }); $('#tip .x').onclick = hide; $('#help').onclick = tip; const tipT = setTimeout(tip, calm ? 50 : 900);

/* ================= شیشه‌ی مایع: نقشه‌ی جابه‌جایی برای خم شدن نور در لبه (Chromium) ================= */
const chrome = !!(navigator.userAgentData && navigator.userAgentData.brands.some(b => b.brand === 'Chromium'));
function liquid(el, id, bezel, r0) {
  let key = ''; const make = () => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight); if (!w || key === w + 'x' + h) return; key = w + 'x' + h; const r = Math.min(r0, h / 2), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), d = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const px = i - w / 2, py = j - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), ox = Math.max(qx, 0), oy = Math.max(qy, 0), len = Math.hypot(ox, oy), dist = r - (len + Math.min(Math.max(qx, qy), 0)); let nx = 0, ny = 0;
      if (len > 0) { nx = ox / len * Math.sign(px); ny = oy / len * Math.sign(py); } else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
      const k = dist < bezel && dist > 0 ? (1 - dist / bezel) ** 2 : 0, o = (j * w + i) * 4; d.data[o] = 128 - nx * k * 127; d.data[o + 1] = 128 - ny * k * 127; d.data[o + 2] = 128; d.data[o + 3] = 255;
    }
    x.putImageData(d, 0, 0); let s = document.getElementById(id + 's'); if (!s) { s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.id = id + 's'; s.setAttribute('width', 0); s.setAttribute('height', 0); s.style.position = 'absolute'; document.body.append(s); }
    s.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feDisplacementMap in="b" in2="m" scale="72" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="d" type="saturate" values="1.5"/></filter>`;
    el.style.backdropFilter = `url(#${id})`;
  }; let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(make, 120); }).observe(el);
}
if (chrome && !lite && !matchMedia('(prefers-reduced-transparency: reduce)').matches) { liquid($('#ask'), 'lgA', 24, 36); liquid(TIP, 'lgB', 28, 24); }

/* ================= حباب‌ها ================= */
$('#sp').innerHTML = [...'DIGINEWSRA'].map(c => `<span>${c}</span>`).join('');
$('#bub').innerHTML = Array.from({ length: 16 }, (_, i) => { const s = 6 + (i * 7) % 15; return `<i style="left:${(i * 37 + 6) % 97}%;width:${s}px;height:${s}px;animation-duration:${13 + (i * 5) % 12}s;animation-delay:-${(i * 3.7) % 20}s"></i>`; }).join('');

/* ================= ماهی فایتر: باله‌ها از رشته‌های موج‌دار ساخته می‌شوند ================= */
const fishy = (() => {
  const cv = $('#fish'), g = cv.getContext('2d'); if (!g) return null; let w = 0, h = 0, u = 0, boost = 0, mx = 0, my = 0, sx = 0, sy = 0, raf = 0, prev = 0, t = 1.2;
  const rnd = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  /* هر باله: ریشه (دو سر روی بدن)، بازه‌ی زاویه، طول در میانه و دو سر، خمیدگی، تعداد رشته */
  const FIN = {
    tail: { a: [-.33, -.07], b: [-.33, .085], from: 3.95, to: 1.95, len: [.36, .56, .62], bend: -.32, n: lite ? 30 : 54, amp: .3, seed: 1 },
    dorsal: { a: [-.27, -.1], b: [.03, -.155], from: 3.62, to: 4.12, len: [.3, .4, .17], bend: -.42, n: lite ? 18 : 30, amp: .2, seed: 70 },
    anal: { a: [-.29, .1], b: [.1, .135], from: 2.42, to: 1.78, len: [.46, .52, .2], bend: .34, n: lite ? 24 : 42, amp: .24, seed: 140 },
    pelvic: { a: [.13, .125], b: [.17, .125], from: 2.12, to: 1.86, len: [.42, .4, .3], bend: .3, n: 7, amp: .3, seed: 210 },
    pect: { a: [.16, .0], b: [.17, .06], from: 3.35, to: 2.35, len: [.13, .19, .15], bend: .2, n: 14, amp: .5, seed: 260 }
  };
  const S = 9;
  function fin(f, soft) {
    const rays = [], n = f.n, cx = (f.a[0] + f.b[0]) / 2, cy = (f.a[1] + f.b[1]) / 2;
    for (let i = 0; i < n; i++) {
      const q = i / (n - 1), torn = 1 - .2 * rnd(f.seed + i) - (i % 5 === 2 ? .13 : 0), L = (q < .5 ? f.len[0] + (f.len[1] - f.len[0]) * Math.sin(q * Math.PI) : f.len[2] + (f.len[1] - f.len[2]) * Math.sin(q * Math.PI)) * torn;
      let x = f.a[0] + (f.b[0] - f.a[0]) * q, y = f.a[1] + (f.b[1] - f.a[1]) * q, an = f.from + (f.to - f.from) * q; const p = [x, y];
      for (let s = 1; s <= S; s++) { const z = s / S; an += (f.bend / S) + Math.sin(t * (1.7 + boost) - z * 3.4 + q * 3.1 + f.seed) * f.amp * z * .34; x += Math.cos(an) * L / S; y += Math.sin(an) * L / S; p.push(x, y); } rays.push(p);
    }
    const R0 = Math.max(...f.len), gr = g.createRadialGradient(cx, cy, 0, cx, cy, R0); gr.addColorStop(0, '#f2547f'); gr.addColorStop(.2, '#e8123f'); gr.addColorStop(.56, '#ff2f3f'); gr.addColorStop(.76, '#ff9aa6'); gr.addColorStop(.92, '#fff1f4'); gr.addColorStop(1, '#ffffff');
    g.fillStyle = gr;
    for (let i = 0; i < n - 1; i++) { const a = rays[i], b = rays[i + 1], cut = i % 5 === 2 ? S - 3 : i % 3 === 1 ? S - 1 : S; g.globalAlpha = soft * (.6 + .4 * rnd(f.seed + i * 3)); g.beginPath(); g.moveTo(a[0], a[1]); for (let s = 1; s <= S; s++) g.lineTo(a[s * 2], a[s * 2 + 1]); for (let s = cut; s >= 0; s--) g.lineTo(b[s * 2], b[s * 2 + 1]); g.fill(); }
    g.lineCap = 'round'; g.lineWidth = .0022; rays.forEach((p, i) => { g.globalAlpha = .5; g.strokeStyle = i % 2 ? '#8f0a34' : '#ffd6df'; g.beginPath(); g.moveTo(p[0], p[1]); for (let s = 1; s <= S; s++) g.lineTo(p[s * 2], p[s * 2 + 1]); g.stroke(); }); g.globalAlpha = 1;
  }
  function body() {
    const o = Math.sin(t * 1.7) * .008; g.beginPath(); g.moveTo(.445, -.012); g.bezierCurveTo(.4, -.085, .3, -.13, .16, -.15 + o); g.bezierCurveTo(.0, -.17, -.18, -.14, -.36, -.075); g.bezierCurveTo(-.385, -.02, -.385, .04, -.36, .09); g.bezierCurveTo(-.2, .15, -.02, .165, .14, .14); g.bezierCurveTo(.29, .12, .4, .08, .438, .034); g.bezierCurveTo(.425, .022, .43, .008, .445, -.012); g.closePath();
    const gr = g.createLinearGradient(0, -.17, 0, .17); gr.addColorStop(0, '#c2417f'); gr.addColorStop(.22, '#ff9fbe'); gr.addColorStop(.46, '#ff6f9c'); gr.addColorStop(.75, '#e23a72'); gr.addColorStop(1, '#8c1450'); g.fillStyle = gr; g.fill(); g.save(); g.clip();
    /* پولک‌ها */
    g.lineWidth = .003; for (let r = 0; r < 11; r++) for (let c = 0; c < 21; c++) { const x = -.38 + c * .03 + (r % 2) * .015, y = -.16 + r * .032; g.globalAlpha = .34 - Math.max(0, x) * .7; if (g.globalAlpha <= .02 || x > .22) continue; g.strokeStyle = (r + c) % 4 ? '#9c1f58' : '#ffe3ee'; g.beginPath(); g.arc(x, y, .02, -1.25, 1.25); g.stroke(); }
    g.globalAlpha = 1; const hd = g.createRadialGradient(.4, .0, .01, .35, .0, .2); hd.addColorStop(0, 'rgba(90,40,96,.85)'); hd.addColorStop(.5, 'rgba(150,50,110,.5)'); hd.addColorStop(1, 'rgba(255,120,170,0)'); g.fillStyle = hd; g.fillRect(.1, -.2, .4, .4);
    const lt = g.createLinearGradient(0, -.16, 0, -.03); lt.addColorStop(0, 'rgba(255,255,255,0)'); lt.addColorStop(.45, 'rgba(255,255,255,.5)'); lt.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lt; g.beginPath(); g.ellipse(.03, -.094, .3, .034, -.02, 0, 7); g.fill();
    /* آبشش: سه خط مدار، نشانه‌ی AI */
    g.strokeStyle = 'rgba(110,20,70,.75)'; g.lineWidth = .007; g.beginPath(); g.arc(.17, .0, .115, -.95, 1.0); g.stroke(); g.strokeStyle = 'rgba(120,226,255,.9)'; g.lineWidth = .0036; [-.045, -.005, .035].forEach((y, i) => { const p = (t * .5 + i * .33) % 1; g.globalAlpha = .75; g.beginPath(); g.moveTo(.06, y); g.lineTo(.13, y); g.lineTo(.155, y + .018); g.lineTo(.235, y + .018); g.stroke(); g.globalAlpha = 1; g.fillStyle = '#c9f5ff'; g.beginPath(); g.arc(.06 + p * .175, y + (p > .5 ? .018 : 0), .006, 0, 7); g.fill(); }); g.restore();
    /* چشم */
    const ex = .345 + sx * .006, ey = -.03 + sy * .006, blink = (t % 4.6) < .12 ? .12 : 1; g.fillStyle = '#3a1440'; g.beginPath(); g.arc(.345, -.03, .034, 0, 7); g.fill(); const e = g.createRadialGradient(ex, ey, .002, ex, ey, .027); e.addColorStop(0, '#eafcff'); e.addColorStop(.35, '#48d1ff'); e.addColorStop(1, '#0b6fc4'); g.fillStyle = e; g.beginPath(); g.ellipse(ex, ey, .026, .026 * blink, 0, 0, 7); g.fill(); if (blink === 1) { g.fillStyle = '#071025'; g.beginPath(); g.arc(ex, ey, .012, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + .009, ey - .009, .006, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(80,16,60,.9)'; g.lineWidth = .005; g.beginPath(); g.moveTo(.436, .012); g.quadraticCurveTo(.415, .016, .404, .03); g.stroke();
  }
  function size() { const d = Math.min(devicePixelRatio || 1, lite ? 1 : 1.5); w = cv.width = Math.round(cv.offsetWidth * d); h = cv.height = Math.round(cv.offsetHeight * d); u = w * .56; paint(); }
  function paint() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); const y = Math.sin(t * .9) * .012, r = -.1 + Math.sin(t * .7) * .025 + sy * .06; g.translate(w * .57 + sx * w * .012, h * .41 + y * h); g.rotate(r); g.scale(u, u);
    fin(FIN.tail, .95); fin(FIN.dorsal, .95); fin(FIN.anal, .95); fin(FIN.pelvic, .9); body(); fin(FIN.pect, .85);
  }
  let skip = 0;
  function loop(n) { raf = requestAnimationFrame(loop); const gap = n - prev; if (gap < 30) return; prev = n; if (gap < 200 && gap > 70 && ++skip > 40) { stop(); return; } t += Math.min(.06, gap / 1000) * (1 + boost * .5); boost *= .97; sx += (mx - sx) * .08; sy += (my - sy) * .08; paint(); }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; }, run = () => { if (!raf && !calm && !lite && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(loop); } };
  new ResizeObserver(size).observe(cv); size(); run(); document.addEventListener('visibilitychange', () => document.hidden ? stop() : run());
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  return { kick: () => { boost = 2.4; } };
})();

/* ================= شروع ================= */
(async () => {
  try { JSON.parse(sessionStorage.getItem('dgn_ai') || '[]').forEach(([me, h]) => add(me, me ? esc(h) : h)); talk = JSON.parse(sessionStorage.getItem('dgn_ai_t') || '[]'); stick(); } catch (e) {}
  try {
    const d = window.DGN_INLINE || await fetch('data.json').then(r => r.ok ? r.json() : null), docs = d && d.docs || {}, key = p => (p.brand + ' ' + p.model).toLowerCase();
    Object.keys(docs).filter(k => k.startsWith('phones/')).forEach(k => { const c = docs[k]; if (!c.brand || !c.model) return; const i = DB.findIndex(p => key(p) === key(c)); if (c.hidden) { if (i >= 0) DB.splice(i, 1); return; } const sp = Object.fromEntries(Object.entries(c.specs || {}).filter(([, v]) => v)); if (i >= 0) { const p = DB[i]; Object.assign(p.specs, sp); ['year', 'status', 'source'].forEach(f => { if (c[f]) p[f] = c[f]; }); } else DB.push({ brand: c.brand, model: c.model, year: c.year || '', status: c.status || 'verified', specs: sp, source: c.source || '' }); }); index();
  } catch (e) {}
})();
if (/[?&]test\b/.test(location.search)) window.DGN_TEST = { phones: q => phones(q).map(full), local, md };
}
