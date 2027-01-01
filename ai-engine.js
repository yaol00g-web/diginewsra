/* مغز دستیار DIGINEWSRA — کاملاً محلی؛ هیچ درخواستی به بیرون نمی‌فرستد.
   بخش‌ها: نرمال‌سازی فارسی، شبکه‌ی عصبی تشخیص منظور، جست‌وجوی اخبار، مشخصات گوشی، ابزارها. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DGN_ENGINE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';

/* ---------- متن ---------- */
const FA = '۰۱۲۳۴۵۶۷۸۹';
const fa = s => String(s).replace(/\d/g, d => FA[d]);
function norm(s) {
  return String(s == null ? '' : s)
    .replace(/[۰-۹]/g, d => FA.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[أإ]/g, 'ا').replace(/ة/g, 'ه').replace(/ۀ/g, 'ه')
    .replace(/[\u064B-\u065F\u0670\u0640\u200e\u200f]/g, '').replace(/\u200c/g, ' ')
    .replace(/٫/g, '.').replace(/٬/g, ',').toLowerCase().replace(/\s+/g, ' ').trim();
}
const words = s => norm(s).replace(/(\d)[,](?=\d{3})/g, '$1').match(/[a-z0-9]+(?:\.\d+)?\+?|[\u0600-\u06ff]+/g)?.map(w => w.replace(/[؟،؛«»]/g, '')).filter(Boolean) || [];

const ALIAS = { 'گلکسی': 'galaxy', 'گالکسی': 'galaxy', 'آیفون': 'iphone', 'ایفون': 'iphone', 'اولترا': 'ultra', 'الترا': 'ultra', 'پرو': 'pro', 'مکس': 'max', 'پلاس': 'plus',
  'فولد': 'fold', 'فلیپ': 'flip', 'شیائومی': 'xiaomi', 'شیاومی': 'xiaomi', 'شیایومی': 'xiaomi', 'ردمی': 'redmi', 'نوت': 'note', 'پیکسل': 'pixel', 'ایر': 'air', 'مینی': 'mini', 'اج': 'edge', 'ریزر': 'razr', 'ریزار': 'razr',
  'سامسونگ': 'samsung', 'اپل': 'apple', 'هواوی': 'huawei', 'هوآوی': 'huawei', 'ویوو': 'vivo', 'سونی': 'sony', 'اکسپریا': 'xperia', 'آنر': 'honor', 'انر': 'honor', 'مجیک': 'magic', 'موتورولا': 'motorola', 'موتو': 'moto',
  'سیگنچر': 'signature', 'سیگنیچر': 'signature', 'گوگل': 'google', 'وانپلاس': 'oneplus', 'اوپو': 'oppo', 'نوکیا': 'nokia', 'ایسوس': 'asus', 'پوکو': 'poco', 'ناتینگ': 'nothing', 'ریلمی': 'realme', 'دوو': 'duo',
  'تسلا': 'tesla', 'متا': 'meta', 'انویدیا': 'nvidia', 'جمینی': 'gemini', 'جمنای': 'gemini', 'کلود': 'claude', 'آمازون': 'amazon', 'نینتندو': 'nintendo', 'اندروید': 'android', 'تاشو': 'fold', 'آنتروپیک': 'anthropic', 'سایبرکب': 'cybercab', 'سیری': 'siri', 'پلی': 'playstation' };
const LAT = new Set(Object.values(ALIAS));
function toks(s) {
  const w = words(norm(s).replace(/وان پلاس/g, 'وانپلاس').replace(/اوپن ای ?آی/g, 'openai').replace(/جی ?تی ?ای/g, 'gta').replace(/جی ?پی ?تی/g, 'gpt').replace(/(^|\s)اس (?=\d)/g, '$1s')).map(x => x === 'vi' ? '6' : ALIAS[x] || x);
  return w;
}
const STOP = new Set('و در به از که این آن را با برای است هست بود شد می ها های یا تا هم یک چه چی چیه چیست کن کنید بده بگو لطفا درباره مورد راجع خبر اخبار خبری جدید جدیدترین آخرین تازه ترین دارد داره شده رو من تو ما شما آیا چرا چطور چگونه کجا کی چند چقدر ی ای اند نیست باشد باشه بعد قبل روی هر همه دیگه دیگر میشه میتونی ممنون سلام خلاصه توضیح سایت چیزی های مشخصات قیمت گوشی مدل میلیون میلیارد هزار ترین تر چقدره چنده چطوره'.split(' '));
function stem(w) { return w.length > 4 ? w.replace(/(هایی|های|ها|ترین|تر|ان|ات|ی)$/, '') : w; }
const keys = s => toks(s).filter(w => !STOP.has(w) && (w.length > 1 || /\d/.test(w))).map(stem).filter(w => !STOP.has(w));

/* ---------- شبکه‌ی عصبی (ورودی هش‌شده ← لایه‌ی پنهان ReLU ← softmax) ---------- */
const DIM = 1024;
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) % DIM; }
function features(text) {
  const x = new Map(), add = (k, v) => { const i = hash(k); x.set(i, (x.get(i) || 0) + v); };
  const w = toks(text).map(t => /^\d+(\.\d+)?$/.test(t) ? '#' : t);
  w.forEach((t, i) => {
    add('w:' + t, 1); if (i) add('b:' + w[i - 1] + '_' + t, .7);
    const p = '<' + t + '>'; for (let j = 0; j + 3 <= p.length; j++) add('c:' + p.slice(j, j + 3), .35);
  });
  let n = 0; x.forEach(v => n += v * v); n = Math.sqrt(n) || 1;
  return [...x].map(([i, v]) => [i, v / n]);
}
function makeNet(m) {
  const dec = s => { const b = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('latin1'); return Int8Array.from(b, c => c.charCodeAt(0)); };
  const W1 = dec(m.w1), W2 = dec(m.w2), H = m.hidden, K = m.labels.length;
  return function predict(text) {
    const h = Float64Array.from(m.b1);
    for (const [i, v] of features(text)) for (let j = 0; j < H; j++) h[j] += v * W1[i * H + j] * m.s1;
    const o = m.b2.slice();
    for (let k = 0; k < K; k++) for (let j = 0; j < H; j++) if (h[j] > 0) o[k] += h[j] * W2[j * K + k] * m.s2;
    const mx = Math.max(...o), e = o.map(v => Math.exp(v - mx)), s = e.reduce((a, b) => a + b);
    return m.labels.map((l, k) => ({ label: l, p: e[k] / s })).sort((a, b) => b.p - a.p);
  };
}

/* ---------- تقویم جلالی ---------- */
const div = (a, b) => Math.floor(a / b);
function g2j(gy, gm, gd) {
  const g = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + div(gy2 + 3, 4) - div(gy2 + 99, 100) + div(gy2 + 399, 400) + gd + g[gm - 1];
  let jy = -1595 + 33 * div(days, 12053); days %= 12053;
  jy += 4 * div(days, 1461); days %= 1461;
  if (days > 365) { jy += div(days - 1, 365); days = (days - 1) % 365; }
  return days < 186 ? [jy, 1 + div(days, 31), 1 + days % 31] : [jy, 7 + div(days - 186, 30), 1 + (days - 186) % 30];
}
function j2g(jy, jm, jd) { // جست‌وجوی مستقیم روی تبدیل بالا
  let t = Date.UTC(jy + 621, 2, 18 + (jm <= 7 ? (jm - 1) * 31 : 186 + (jm - 7) * 30) + jd);
  for (let i = 0; i < 9; i++, t += 864e5) {
    const d = new Date(t), j = g2j(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
    if (j[0] === jy && j[1] === jm && j[2] === jd) return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()];
  }
  return null;
}
const JM = 'فروردین اردیبهشت خرداد تیر مرداد شهریور مهر آبان آذر دی بهمن اسفند'.split(' ');
const GM = 'ژانویه فوریه مارس آوریل مه ژوئن ژوئیه اوت سپتامبر اکتبر نوامبر دسامبر'.split(' ');
const GM2 = { 'ژانویه': 1, 'فوریه': 2, 'مارس': 3, 'آوریل': 4, 'اوریل': 4, 'می': 5, 'مه': 5, 'ژوئن': 6, 'ژوئیه': 7, 'جولای': 7, 'اوت': 8, 'آگوست': 8, 'اگوست': 8, 'سپتامبر': 9, 'اکتبر': 10, 'نوامبر': 11, 'دسامبر': 12 };
const WD = 'یکشنبه دوشنبه سه‌شنبه چهارشنبه پنجشنبه جمعه شنبه'.split(' ');
const wday = g => WD[new Date(Date.UTC(g[0], g[1] - 1, g[2])).getUTCDay()];
const jStr = j => `${fa(j[2])} ${JM[j[1] - 1]} ${fa(j[0])}`, gStr = g => `${fa(g[2])} ${GM[g[1] - 1]} ${fa(g[0])}`;
function parseDate(q) { // ← {g:[y,m,d], j:boolean}
  const s = norm(q); let y, m, d, x;
  if ((x = s.match(/(\d{4})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{1,2})/))) [y, m, d] = x.slice(1).map(Number);
  else if ((x = s.match(/(\d{1,2})\s+(?:ام\s+)?([\u0600-\u06ff]+)\s+(?:ماه\s+)?(\d{4})/))) {
    d = +x[1]; y = +x[3]; m = JM.indexOf(x[2]) + 1 || GM2[x[2]];
  }
  if (!y || !m || !d || m > 12 || d > 31) return null;
  if (y < 1700) { const g = j2g(y, m, d); return g && { g, j: true }; }
  const t = new Date(Date.UTC(y, m - 1, d)); if (t.getUTCMonth() !== m - 1) return null;
  return { g: [y, m, d], j: false };
}

/* ---------- ماشین‌حساب ---------- */
function calc(src) { // تجزیه‌گر بازگشتی؛ بدون eval
  const t = src.match(/\d+(?:\.\d+)?|\.\d+|[()+\-*\/^%√]/g); if (!t) throw 0;
  let i = 0;
  const atom = () => {
    const c = t[i++]; if (c === undefined) throw 0;
    if (c === '-') return -pow(); if (c === '+') return pow();
    if (c === '√') return Math.sqrt(atom());
    let v; if (c === '(') { v = sum(); if (t[i++] !== ')') throw 0; } else { v = Number(c); if (isNaN(v)) throw 0; }
    while (t[i] === '%' && !/[\d(√]/.test(t[i + 1] || '')) { v /= 100; i++; }
    return v;
  };
  const pow = () => { const a = atom(); if (t[i] === '^') { i++; return Math.pow(a, pow()); } return a; };
  const mul = () => { let a = pow(); while ('*/%'.includes(t[i] || '?')) { const o = t[i++], b = pow(); a = o === '*' ? a * b : o === '/' ? a / b : a % b; } return a; };
  const sum = () => { let a = mul(); while (t[i] === '+' || t[i] === '-') a = t[i++] === '+' ? a + mul() : a - mul(); return a; };
  const v = sum(); if (i < t.length) throw 0; return v;
}
function num(v) {
  if (!isFinite(v)) return null;
  const r = Math.abs(v) >= 1e15 || (v && Math.abs(v) < 1e-6) ? v.toExponential(6) : String(+v.toFixed(6));
  const [a, b] = r.split('.'); return fa(/e/.test(r) ? r : a.replace(/\B(?=(\d{3})+$)/g, '٬') + (b ? '٫' + b : ''));
}
const NUMW = { 'صفر': 0, 'یک': 1, 'دو': 2, 'سه': 3, 'چهار': 4, 'پنج': 5, 'شش': 6, 'هفت': 7, 'هشت': 8, 'نه': 9, 'ده': 10, 'بیست': 20, 'سی': 30, 'چهل': 40, 'پنجاه': 50, 'شصت': 60, 'هفتاد': 70, 'هشتاد': 80, 'نود': 90, 'صد': 100 };
function tryMath(q) {
  let s = norm(q).replace(/(\d),(?=\d{3})/g, '$1');
  let x = s.match(/(\d+(?:\.\d+)?)\s*(?:درصد|%|٪)\s*(?:از\s*)?(\d+(?:\.\d+)?)/);
  if (x && !/[+*\/^]/.test(s)) return { e: `${x[1]}٪ از ${x[2]}`, v: x[1] * x[2] / 100 };
  s = s.replace(/[؟?=]/g, ' ').replace(/(^|\s)([\u0600-\u06ff]+)(?=\s|$)/g, (m, a, w) => w in NUMW ? a + NUMW[w] : m)
    .replace(/به ?علاوه|بعلاوه|جمع با/g, '+').replace(/منهای|منها/g, '-').replace(/ضربدر|ضرب در|×|\bx\b/g, '*').replace(/تقسیم بر|÷/g, '/').replace(/به توان|توان/g, '^').replace(/جذر|رادیکال|ریشه/g, '√').replace(/٪/g, '%')
    .replace(/(^|\s)(حساب|محاسبه|کن|چند|چقدر|میشه|می|شود|شه|حاصل|جواب|برابر|است|لطفا|عدد|را|رو|با|چنده|بگو|حاصلش)(?=\s|$)/g, '$1').replace(/(^|\s)(حساب|محاسبه|کن|چند|چقدر|میشه|می|شود|شه|حاصل|جواب|برابر|است|لطفا|عدد|را|رو|با|چنده|بگو)(?=\s|$)/g, '$1').trim();
  if (!/\d/.test(s) || !/[+\-*\/^%√]/.test(s) || /[^\d\s.()+\-*\/^%√]/.test(s) || /^\d{4}([\/-])\d{1,2}\1\d{1,2}$/.test(s)) return null;
  try { return { e: s.replace(/\s+/g, ' ').replace(/\*/g, '×').replace(/\//g, '÷'), v: calc(s) }; } catch (e) { return { bad: true }; }
}

/* ---------- تبدیل واحد ---------- */
const UNITS = [
  ['طول', { 'میلی متر|میلیمتر|mm': .001, 'سانتی متر|سانتیمتر|سانت|cm': .01, 'کیلومتر|کیلو متر|km': 1000, 'متر|m': 1, 'اینچ|inch|in': .0254, 'فوت|ft': .3048, 'یارد|yd': .9144, 'مایل|mile': 1609.344 }],
  ['وزن', { 'میلی گرم|mg': 1e-6, 'کیلوگرم|کیلو گرم|کیلو|kg': 1, 'گرم|g': .001, 'تن': 1000, 'پوند|lb': .45359237, 'اونس|oz': .028349523125 }],
  ['داده', { 'کیلوبایت|kb': 1 / 1024, 'مگابایت|مگ|mb': 1, 'گیگابایت|گیگ|gb': 1024, 'ترابایت|ترا|tb': 1048576 }],
  ['زمان', { 'ثانیه': 1, 'دقیقه': 60, 'ساعت': 3600, 'روز': 86400, 'هفته': 604800 }],
  ['سرعت', { 'کیلومتر بر ساعت|km/h': 1, 'مایل بر ساعت|mph': 1.609344, 'متر بر ثانیه|m/s': 3.6 }],
  ['دما', { 'سانتیگراد|سانتی گراد|سلسیوس|درجه|c': 'c', 'فارنهایت|f': 'f', 'کلوین|k': 'k' }] ];
const ULIST = UNITS.flatMap(([g, o]) => Object.entries(o).flatMap(([n, f]) => n.split('|').map((a, i) => ({ g, a, f, n: n.split('|')[0] })))).sort((a, b) => b.a.length - a.a.length);
function tryUnit(q) {
  const s = norm(q).replace(/(\d),(?=\d{3})/g, '$1').replace(/درجه ?(ی )?(?=سانتی|سلسیوس|فارنهایت|کلوین)/g, '');
  const m = s.match(/-?\d+(?:\.\d+)?/); if (!m) return null;
  let rest = s, found = [];
  for (const u of ULIST) {
    const re = new RegExp('(^|[\\s\\d])(' + u.a.replace(/\//g, '\\/') + ')(?=$|[\\s؟?])'), x = rest.match(re);
    if (x) { found.push({ u, i: x.index + x[1].length }); rest = rest.slice(0, x.index + x[1].length) + '\u0001'.repeat(u.a.length) + rest.slice(x.index + x[1].length + u.a.length); }
  }
  if (found.length !== 2 || found[0].u.g !== found[1].u.g || /(?:^|\s)(گوشی|باتری|نمایشگر)/.test(s)) return null;
  const after = found.filter(f => f.i >= m.index).sort((a, b) => a.i - b.i), from = after[0]; if (!from) return null;
  const to = found.find(f => f !== from), v = +m[0]; let r;
  if (from.u.g === 'دما') { const c = from.u.f === 'c' ? v : from.u.f === 'f' ? (v - 32) / 1.8 : v - 273.15; r = to.u.f === 'c' ? c : to.u.f === 'f' ? c * 1.8 + 32 : c + 273.15; }
  else r = v * from.u.f / to.u.f;
  const nice = n => n.replace(/ (متر|گرم|گراد)/g, '\u200c$1');
  return { v, r, a: nice(from.u.n), b: nice(to.u.n) };
}

/* ---------- واژه‌نامه ---------- */
const GLOSS = [
  ['هوش مصنوعی|artificial intelligence|ai', 'هوش مصنوعی شاخه‌ای از علوم کامپیوتر است که سیستم‌هایی می‌سازد تا کارهایی مانند فهم زبان، تشخیص تصویر و تصمیم‌گیری را انجام دهند. بیشتر سیستم‌های امروزی به‌جای قانون‌های دستی، الگوها را از داده یاد می‌گیرند.'],
  ['شبکه عصبی|neural network', 'شبکه‌ی عصبی مدلی ریاضی از لایه‌های «نورون» است. هر نورون ورودی‌ها را در وزن‌هایی ضرب و جمع می‌کند و در آموزش، این وزن‌ها طوری تنظیم می‌شوند که خطا کم شود. من هم برای تشخیص منظور شما از یک نمونه‌ی کوچک آن استفاده می‌کنم.'],
  ['یادگیری ماشین|machine learning', 'یادگیری ماشین یعنی برنامه به‌جای دستور صریح، از روی نمونه‌ها الگو پیدا کند و آن را روی داده‌ی تازه به کار ببرد.'],
  ['مدل زبانی|llm', 'مدل زبانی بزرگ (LLM) شبکه‌ای عصبی است که روی حجم زیادی متن آموزش دیده و با پیش‌بینی توکن بعدی، متن تولید می‌کند. ChatGPT، Gemini و Claude بر پایه‌ی چنین مدل‌هایی ساخته شده‌اند.'],
  ['توکن|token', 'توکن کوچک‌ترین تکه‌ی متن برای مدل زبانی است؛ گاهی یک کلمه و گاهی بخشی از آن. هزینه و ظرفیت مدل‌ها معمولاً با تعداد توکن سنجیده می‌شود.'],
  ['کانتکست|context', 'کانتکست مقدار متنی است که مدل زبانی هم‌زمان می‌تواند در نظر بگیرد؛ هرچه بزرگ‌تر باشد، سند یا گفت‌وگوی طولانی‌تری را پوشش می‌دهد.'],
  ['متن باز|open source', 'نرم‌افزار متن‌باز کدی دارد که همه می‌توانند ببینند، تغییر دهند و طبق مجوزش منتشر کنند.'],
  ['رم|ram', 'رم حافظه‌ی موقت و سریع دستگاه است که برنامه‌های در حال اجرا در آن قرار می‌گیرند. رم بیشتر کمک می‌کند برنامه‌های بیشتری هم‌زمان باز بمانند.'],
  ['ufs', 'UFS استاندارد حافظه‌ی داخلی پرسرعت گوشی‌هاست. نسخه‌ی بالاتر یعنی نصب و باز شدن سریع‌تر برنامه‌ها و انتقال سریع‌تر فایل.'],
  ['چیپست|پردازنده|تراشه|chipset|soc|cpu', 'چیپست قطعه‌ی اصلی پردازش گوشی است و پردازنده، گرافیک، مودم و واحد هوش مصنوعی را در یک تراشه جمع می‌کند. سرعت، مصرف باتری و کیفیت پردازش عکس تا حد زیادی به آن وابسته است.'],
  ['gpu|گرافیک|کارت گرافیک', 'GPU پردازنده‌ای با هسته‌های فراوان برای محاسبات موازی است؛ هم برای بازی و گرافیک و هم برای آموزش هوش مصنوعی به کار می‌رود.'],
  ['npu', 'NPU واحدی از تراشه است که محاسبات شبکه‌های عصبی را با مصرف برق کم انجام می‌دهد؛ مثلاً برای پردازش عکس یا ترجمه‌ی روی دستگاه.'],
  ['oled|اولد', 'در OLED هر پیکسل نور خودش را تولید می‌کند؛ بنابراین رنگ سیاه واقعی و کنتراست بالا دارد. نقطه‌ی ضعف احتمالی آن سوختگی تصویر در استفاده‌ی طولانی است.'],
  ['amoled|امولد', 'AMOLED نوعی نمایشگر OLED با ماتریس فعال است که هر پیکسل را جداگانه کنترل می‌کند. سیاه عمیق، رنگ زنده و مصرف کمتر در تصاویر تیره از مزیت‌های آن است.'],
  ['lcd|ips', 'نمایشگر LCD از یک نور پس‌زمینه و لایه‌ی کریستال مایع استفاده می‌کند. ارزان‌تر است و سوختگی تصویر ندارد، اما سیاه آن به عمق OLED نمی‌رسد.'],
  ['ltpo', 'LTPO فناوری‌ای در نمایشگر است که اجازه می‌دهد نرخ نوسازی بسته به محتوا کم و زیاد شود (مثلاً ۱ تا ۱۲۰ هرتز) تا باتری کمتر مصرف شود.'],
  ['نرخ نوسازی|رفرش ریت|هرتز|hz|refresh rate', 'نرخ نوسازی تعداد دفعاتی است که نمایشگر در ثانیه تصویر را تازه می‌کند. ۱۲۰ هرتز از ۶۰ هرتز روان‌تر دیده می‌شود ولی می‌تواند باتری بیشتری مصرف کند.'],
  ['نیت|nit|nits|روشنایی', 'نیت واحد روشنایی نمایشگر است. عدد بالاتر یعنی خوانایی بهتر زیر آفتاب؛ البته عدد «اوج» معمولاً فقط در بخش کوچکی از تصویر به دست می‌آید.'],
  ['hdr', 'HDR محدوده‌ی روشنایی و رنگ را گسترش می‌دهد تا جزئیات بخش‌های خیلی روشن و خیلی تاریک هم‌زمان دیده شود.'],
  ['میلی آمپر ساعت|میلی آمپر|mah', 'میلی‌آمپرساعت (mAh) ظرفیت باتری را نشان می‌دهد. عدد بیشتر معمولاً شارژدهی بیشتر است، اما مصرف نمایشگر و چیپست هم اثر دارد.'],
  ['شارژ سریع|fast charging', 'شارژ سریع با توان بالاتر (وات بیشتر) باتری را زودتر پر می‌کند. توان واقعی به شارژر، کابل و خود گوشی بستگی دارد و با پر شدن باتری کم می‌شود.'],
  ['شارژ بی سیم|qi|magsafe', 'شارژ بی‌سیم با القای مغناطیسی انرژی را منتقل می‌کند. راحت‌تر از کابل است، ولی معمولاً کندتر است و گرمای بیشتری تولید می‌کند.'],
  ['مگاپیکسل|megapixel|mp', 'مگاپیکسل تعداد پیکسل‌های عکس را به میلیون نشان می‌دهد. جزئیات و امکان برش را بیشتر می‌کند، ولی کیفیت عکس به اندازه‌ی حسگر، لنز و پردازش هم وابسته است.'],
  ['تله فوتو|تله|telephoto', 'لنز تله‌فوتو فاصله‌ی کانونی بلند دارد و زوم اپتیکال بدون افت کیفیت می‌دهد.'],
  ['پریسکوپ|periscope', 'دوربین پریسکوپی نور را با منشور خم می‌کند تا لنز بلند درون بدنه‌ی باریک گوشی جا شود و زوم اپتیکال بیشتری ممکن شود.'],
  ['اولتراواید|ultrawide', 'لنز اولتراواید زاویه‌ی دید بازی دارد و برای منظره، ساختمان و عکس گروهی مناسب است.'],
  ['ois|لرزشگیر', 'OIS لرزشگیر اپتیکال است؛ با حرکت فیزیکی لنز یا حسگر، لرزش دست را جبران می‌کند و در نور کم عکس واضح‌تری می‌دهد.'],
  ['5g', '5G نسل پنجم شبکه‌ی موبایل است و نسبت به 4G سرعت بیشتر و تأخیر کمتر دارد. استفاده از آن به پوشش اپراتور و باندهای گوشی بستگی دارد.'],
  ['esim|ای سیم', 'eSIM سیم‌کارت داخلی و دیجیتال است که بدون کارت فیزیکی و با اسکن کد یا برنامه‌ی اپراتور فعال می‌شود.'],
  ['nfc', 'NFC ارتباط بی‌سیم بسیار کوتاه‌برد است که برای پرداخت با گوشی، کارت‌های هوشمند و جفت‌کردن سریع دستگاه‌ها به کار می‌رود.'],
  ['بلوتوث|bluetooth', 'بلوتوث ارتباط بی‌سیم کوتاه‌برد و کم‌مصرف برای هدفون، ساعت و دستگاه‌های جانبی است.'],
  ['وای فای|wifi', 'وای‌فای شبکه‌ی بی‌سیم محلی است. نسل‌های جدیدتر آن سرعت بیشتر و عملکرد بهتری در جاهای شلوغ دارند.'],
  ['ip68|ip67|ip69|ضد آب', 'کد IP مقاومت در برابر گردوغبار (رقم اول) و آب (رقم دوم) را نشان می‌دهد. IP68 یعنی مقاومت کامل در برابر گردوغبار و تحمل غوطه‌وری در شرایط اعلام‌شده‌ی سازنده؛ این مقاومت دائمی نیست.'],
  ['بتا|beta', 'نسخه‌ی بتا نسخه‌ی آزمایشی نرم‌افزار پیش از انتشار نهایی است و ممکن است خطا داشته باشد. قبل از نصب از اطلاعاتتان نسخه‌ی پشتیبان بگیرید.'],
  ['وصله امنیتی|patch', 'وصله‌ی امنیتی به‌روزرسانی‌ای است که آسیب‌پذیری‌های شناخته‌شده را می‌بندد؛ بهتر است زود نصب شود.'],
  ['روت|root|جیلبریک', 'روت (اندروید) و جیلبریک (iOS) محدودیت‌های سیستم را برمی‌دارند، اما امنیت را کم می‌کنند و ممکن است گارانتی و برنامه‌های بانکی را از کار بیندازند.'],
  ['vpn|وی پی ان', 'VPN ترافیک دستگاه را رمزگذاری و از یک سرور واسط عبور می‌دهد. ارائه‌دهنده‌ی آن می‌تواند بخشی از ترافیک را ببیند، پس اعتبارش مهم است.'],
  ['بلاکچین|blockchain', 'بلاکچین دفترکلی توزیع‌شده است که رکوردها را در بلوک‌های زنجیره‌ای نگه می‌دارد و تغییر پنهانی آن‌ها را بسیار دشوار می‌کند.'],
  ['فضای ابری|رایانش ابری|ابر|cloud', 'رایانش ابری یعنی استفاده از فضا و پردازش سرورهای دیگران از راه اینترنت، به‌جای دستگاه خودتان.'],
  ['خودران|fsd|اتوپایلوت', 'سامانه‌ی خودران با دوربین و حسگر و هوش مصنوعی رانندگی می‌کند. سطح‌های مختلفی دارد و در بسیاری از خودروهای امروزی نظارت راننده لازم است.'],
  ['گوشی تاشو|foldable|نمایشگر تاشو', 'گوشی تاشو نمایشگر انعطاف‌پذیر و لولا دارد و صفحه‌ی بزرگ را در اندازه‌ی جیب جا می‌دهد؛ در عوض معمولاً گران‌تر است و به مراقبت بیشتری نیاز دارد.']
].map(([k, d]) => ({ k: k.split('|'), d }));
function findGloss(q) {
  const s = ' ' + words(q).join(' ') + ' '; let best = null;
  for (const g of GLOSS) for (const k of g.k) { const i = s.indexOf(' ' + k + ' '); if (i >= 0 && (!best || k.length > best.len)) best = { g, k, len: k.length }; }
  return best;
}

/* ---------- موتور اصلی ---------- */
const SPEC = { launch: 'عرضه', display: 'نمایشگر', chipset: 'پردازنده', ram: 'رم', storage: 'حافظه', camera: 'دوربین', battery: 'باتری', charging: 'شارژ', weight: 'وزن و ابعاد', os: 'سیستم‌عامل', body: 'بدنه', network: 'شبکه', price: 'قیمت عرضه' };
const SPECQ = { battery: /باتری|باطری/, charging: /شارژ/, camera: /دوربین|عکاسی|سلفی/, display: /نمایشگر|صفحه|هرتز/, chipset: /پردازنده|چیپ|تراشه/, ram: /(^|\s)رم(\s|$)|ram/, storage: /حافظه|ظرفیت/, price: /قیمت|چنده|پولش/, weight: /وزن|ابعاد|ضخامت|سنگین/, launch: /عرضه|کی (اومد|آمد)|تاریخ/ };
const FAM = { Samsung: 'galaxy', Apple: 'iphone', Google: 'pixel' };
const cleanModel = m => m.replace(/\s*\(.*?\)/g, '').trim();
const fullName = p => cleanModel(p.model).toLowerCase().startsWith(p.brand.toLowerCase()) || /^(iPhone|Galaxy|Pixel)/.test(p.model) ? cleanModel(p.model) : p.brand + ' ' + cleanModel(p.model);

function createEngine(opts) {
  const net = makeNet(opts.model), now = opts.now || (() => new Date());
  let news = [], cats = [], phones = [], pmap = new Map(), idf = new Map();
  const mem = Object.assign({ name: '', facts: [] }, opts.memory);
  let ctx = { news: [], phones: [], i: 0 };
  const rnd = a => a[Math.floor((opts.random || Math.random)() * a.length)];

  function setPhones(base, extra) {
    phones = base.map(p => Object.assign({}, p));
    (extra || []).forEach(c => {
      const ex = phones.find(p => p.brand === c.brand && p.model === c.model);
      const specs = Object.fromEntries(Object.entries(c.specs || {}).filter(([, v]) => v));
      if (ex) { ex.specs = Object.assign({}, ex.specs, specs); ['year', 'status', 'source'].forEach(k => { if (c[k]) ex[k] = c[k]; }); ex.hidden = c.hidden; }
      else if (c.brand && c.model) phones.push({ brand: c.brand, model: c.model, year: c.year || '', status: c.status || 'approx', source: c.source || '', specs, hidden: c.hidden });
    });
    phones = phones.filter(p => !p.hidden); pmap = new Map();
    const put = (k, p) => { const o = pmap.get(k); if (!o || (o.status === 'approx' && p.status !== 'approx')) pmap.set(k, p); };
    phones.forEach(p => {
      const c = s => toks(s).join('').replace(/\+/g, 'plus'), m = c(cleanModel(p.model)), b = p.brand.toLowerCase();
      const bare = m.startsWith(b) ? m.slice(b.length) : m, fam = FAM[p.brand];
      [m, b + bare].forEach(k => k && put(k, p));
      if (bare && /[a-z]/.test(bare) && /\d/.test(bare) && bare.length > 2) put(bare, p);
      if (fam) { const core = bare.startsWith(fam) ? bare.slice(fam.length) : bare; if (core) { put(fam + core, p); if (p.brand === 'Samsung') put('samsung' + core, p); if (/[a-z]/.test(core) && /\d/.test(core) && core.length > 2 && p.brand === 'Samsung') put(core, p); } }
    });
  }
  function setNews(list, categories) {
    cats = categories || [];
    news = (list || []).filter(n => n && n.published !== false && n.title).map(n => {
      const f = new Map(), add = (s, w) => keys(s).forEach(k => f.set(k, Math.max(f.get(k) || 0, w)));
      add(n.extra || '', 1); add((n.specs || []).join(' '), 1.3); add(n.summary || '', 1.5); add([n.folder, (cats.find(c => c.key === n.cat) || {}).label].join(' '), 1.5); add(n.title, 3);
      return Object.assign({}, n, { f });
    }).sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
    idf = new Map(); news.forEach(n => n.f.forEach((_, k) => idf.set(k, (idf.get(k) || 0) + 1)));
    idf.forEach((v, k) => idf.set(k, Math.log(1 + news.length / v)));
  }
  function search(q) {
    const ks = [...new Set(keys(q))]; if (!ks.length) return [];
    let tot = 0; ks.forEach(k => tot += idf.get(k) || 2.5);
    return news.map(n => { let s = 0, c = 0; ks.forEach(k => { const w = n.f.get(k); if (w) { s += w * idf.get(k); c += idf.get(k); } }); return { n, s: s * (c / tot), cover: c / tot }; })
      .filter(r => r.s > 1.2 && r.cover >= .34).sort((a, b) => b.s - a.s);
  }
  function findPhones(q) {
    const t = toks(q).flatMap(w => w.endsWith('+') ? [w.slice(0, -1), 'plus'] : [w]), out = [];
    for (let i = 0; i < t.length; i++) for (let l = Math.min(8, t.length - i); l > 0; l--) {
      const k = t.slice(i, i + l).join(''), p = pmap.get(k); if (p && !(/^[a-z]+$/.test(k) && /^\d/.test(t[i + l] || ''))) { if (!out.includes(p)) out.push(p); i += l - 1; break; }
    }
    return out;
  }
  const findCat = q => { const t = toks(q), s = ' ' + words(q).join(' ') + ' '; return cats.find(c => t.includes(c.key) || s.includes(' ' + norm(c.label) + ' ')) || (/(^|\s)(ai|خودرو|ماشین|برقی)(\s|$)/.test(s) ? cats.find(c => c.key === (/ ai /.test(s) ? 'ai' : 'tesla')) : null); };

  /* --- پاسخ‌ها --- */
  const A = (text, x) => Object.assign({ text }, x);
  const card = n => ({ title: n.title, url: /^https:\/\//.test(n.sourceUrl || '') ? n.sourceUrl : '', source: n.source || '', date: n.ts || '' });
  const dateFa = ts => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(ts || ''); return m ? jStr(g2j(+m[1], +m[2], +m[3])) : ''; };
  function newsList(list, head) {
    ctx = { news: list, phones: [], i: 0 };
    return A(head + '\n\n' + list.map((n, i) => `${fa(i + 1)}. **${n.title}**${n.ts ? ` (${dateFa(n.ts)})` : ''}`).join('\n') + '\n\nبرای جزئیات شماره‌ی خبر را بنویسید.', { chips: list.slice(0, 3).map((_, i) => 'خبر ' + fa(i + 1)) });
  }
  function newsFull(n, rel) {
    const list = ctx.news.includes(n) ? ctx.news : [n].concat(rel || []);
    ctx = { news: list, phones: [], i: list.indexOf(n) };
    const b = [`### ${n.title}`, n.ts && `📅 ${dateFa(n.ts)}`, n.summary, n.extra, (n.specs || []).length && n.specs.map(s => '- ' + s).join('\n'), (rel || []).length && '**خبرهای مرتبط**\n' + rel.map(r => `${fa(list.indexOf(r) + 1)}. ${r.title}`).join('\n')].filter(Boolean);
    return A(b.join('\n\n'), { cards: [card(n)], chips: list.length > 1 ? ['خبر بعدی'] : [] });
  }
  function searchAnswer(q, r) {
    const n = r[0].n, a = newsFull(n, r.slice(1, 4).filter(x => x.s > r[0].s * .35).map(x => x.n));
    if (SPECQ.price.test(norm(q)) && !/قیمت|دلار|یورو|پوند|روپیه|یوان/.test([n.title, n.summary, n.extra].join(' '))) a.text = 'درباره‌ی قیمت آن چیزی در سایت ثبت نشده؛ خبر مرتبط این است:\n\n' + a.text;
    return a;
  }
  /* «آیفون ۱۸» مدل دقیقی نیست؛ مدل‌هایی را که با همین نام شروع می‌شوند پیشنهاد می‌دهد */
  function similar(q) {
    const t = toks(q);
    for (let i = 0; i + 1 < t.length; i++) if (/[a-z]$/.test(t[i]) && /^\d+$/.test(t[i + 1])) {
      const k = t[i] + t[i + 1], l = [...new Set([...pmap].filter(([x]) => x.startsWith(k) && !/^\d/.test(x.slice(k.length))).map(x => x[1]))]; if (l.length) return l.slice(0, 6);
    }
    return [];
  }
  const NOTE = { leak: '⚠️ این مدل بر پایه‌ی شایعه است و تأیید رسمی ندارد.', approx: 'برای این مدل فقط سال عرضه ثبت شده که تقریبی است و ممکن است دقیق نباشد؛ مشخصات فنی تأییدشده‌ای ندارم و حدس هم نمی‌زنم.' };
  function phoneInfo(p, q) {
    ctx = { news: [], phones: [p], i: 0 }; const nm = fullName(p), sp = p.specs || {};
    const want = Object.keys(SPECQ).filter(k => SPECQ[k].test(norm(q))), chips = ['مقایسه ' + nm + ' با iPhone 18 Pro'];
    if (/iPhone 18 Pro$/.test(nm)) chips[0] = 'مقایسه ' + nm + ' با Galaxy S26 Ultra';
    const full = Object.keys(SPEC).filter(k => sp[k] && k !== 'launch').length > 0;
    if (!full) return A(`### ${nm}\n\n- سال عرضه (تقریبی): ${fa(p.year || 'نامشخص')}\n\n${NOTE.approx}`);
    const ks = want.length ? want : Object.keys(SPEC), rows = ks.filter(k => sp[k]).map(k => `- **${SPEC[k]}:** ${sp[k]}`), miss = want.filter(k => !sp[k]);
    return A([`### ${nm}`, rows.join('\n'), miss.length && `درباره‌ی ${miss.map(k => SPEC[k]).join(' و ')} داده‌ای ثبت نشده است.`, p.status !== 'verified' && p.status === 'leak' && NOTE.leak, p.source && `منبع: ${p.source}`].filter(Boolean).join('\n\n'), { chips });
  }
  const lat = s => norm(s).replace(/(\d),(?=\d{3})/g, '$1');
  const maxOf = (s, re) => Math.max(0, ...[...lat(s).matchAll(re)].map(x => +x[1]));
  const METRIC = { battery: p => +(lat(p.specs.battery).match(/\d{4,5}/) || [0])[0], charging: p => maxOf(p.specs.charging, /(\d+)\s*(?:w|وات)/g), camera: p => maxOf(p.specs.camera, /(\d+)\s*(?:mp|مگا)/g), price: p => (lat(p.specs.price).match(/(\d{3,5}(?:\.\d+)?)\s*دلار/) || [])[1] * -1 || 0 };
  const ML = { battery: 'ظرفیت باتری', charging: 'توان شارژ', camera: 'بالاترین مگاپیکسل دوربین' };
  function compare(ps) {
    ps = ps.slice(0, 4); ctx = { news: [], phones: ps, i: 0 };
    const val = (p, k) => (p.specs || {})[k] || '—', ks = Object.keys(SPEC).filter(k => ps.some(p => (p.specs || {})[k] && !(p.status === 'approx' && k === 'launch')));
    const row = a => '| ' + a.map(x => String(x).replace(/\|/g, '/')).join(' | ') + ' |';
    const t = [row([''].concat(ps.map(fullName))), row(['---'].concat(ps.map(() => '---'))), row(['سال'].concat(ps.map(p => fa(p.year || '—'))))].concat(ks.map(k => row([SPEC[k]].concat(ps.map(p => val(p, k))))));
    const pts = Object.keys(ML).map(k => { const v = ps.map(p => (p.specs || {})[k] ? METRIC[k](p) : 0); const m = Math.max(...v); return v.every(Boolean) && v.filter(x => x === m).length === 1 ? `- ${ML[k]}: **${fullName(ps[v.indexOf(m)])}** عدد بالاتری دارد.` : ''; }).filter(Boolean);
    const ap = ps.filter(p => p.status === 'approx'), lk = ps.filter(p => p.status === 'leak');
    return A(['### مقایسه', t.join('\n'), pts.length && '**جمع‌بندی عددی**\n' + pts.join('\n'), ap.length && `برای ${ap.map(fullName).join(' و ')} مشخصات تأییدشده‌ای ثبت نشده است.`, lk.length && `⚠️ مشخصات ${lk.map(fullName).join(' و ')} شایعه است.`].filter(Boolean).join('\n\n'));
  }
  function best(q) {
    const s = norm(q), b = [...new Set(phones.map(p => p.brand))].find(x => toks(q).includes(x.toLowerCase()) || toks(q).includes(FAM[x]));
    const k = /ارزان|ارزون|قیمت|مقرون/.test(s) ? 'price' : SPECQ.battery.test(s) ? 'battery' : SPECQ.charging.test(s) ? 'charging' : SPECQ.camera.test(s) ? 'camera' : null;
    const pool = phones.filter(p => p.status === 'verified' && (!b || p.brand === b));
    if (!pool.length) return A(`از ${b} هنوز مدلی با مشخصات تأییدشده در پایگاه سایت نیست تا بتوانم پیشنهاد بدهم.`);
    if (!k) { ctx = { news: [], phones: [], i: 0 }; return A('بهترین گوشی به اولویت شما بستگی دارد. کدام برایتان مهم‌تر است؟', { chips: ['بهترین باتری', 'بهترین دوربین', 'سریع‌ترین شارژ', 'ارزان‌ترین گوشی'].map(x => b ? x + ' ' + b : x) }); }
    const r = pool.map(p => ({ p, v: p.specs[k] ? METRIC[k](p) : 0 })).filter(x => x.v).sort((a, z) => z.v - a.v).slice(0, 5);
    if (!r.length) return A('برای این معیار داده‌ی قابل مقایسه‌ای ثبت نشده است.');
    ctx = { news: [], phones: r.map(x => x.p), i: 0 };
    return A(`بر اساس ${k === 'price' ? 'کمترین قیمت عرضه' : ML[k]} میان ${fa(pool.length)} مدلِ تأییدشده‌ی سایت:\n\n` + r.map((x, i) => `${fa(i + 1)}. **${fullName(x.p)}** — ${x.p.specs[k]}`).join('\n') + (k === 'camera' ? '\n\nمگاپیکسل بالاتر لزوماً به معنی عکس بهتر نیست؛ حسگر، لنز و پردازش هم مهم‌اند.' : '\n\nاین رتبه‌بندی فقط مدل‌های دارای مشخصات تأییدشده را در بر می‌گیرد، نه همه‌ی بازار را.'), { chips: r.length > 1 ? [`مقایسه ${fullName(r[0].p)} با ${fullName(r[1].p)}`] : [] });
  }
  function dateAnswer(q) {
    const s = norm(q), d = now(), today = [d.getFullYear(), d.getMonth() + 1, d.getDate()], p = parseDate(q);
    if (p) {
      const diff = Math.round((Date.UTC(p.g[0], p.g[1] - 1, p.g[2]) - Date.UTC(...[today[0], today[1] - 1, today[2]])) / 864e5), j = g2j(...p.g);
      if (/سن|متولد|سالمه|ساله|تولد/.test(s) && diff < 0) { const t = g2j(...today); const a = t[0] - j[0] - (t[1] < j[1] || (t[1] === j[1] && t[2] < j[2]) ? 1 : 0); return A(`سن: **${fa(a)} سال** کامل، یعنی ${num(-diff)} روز از ${jStr(j)} گذشته است.`); }
      return A(`- شمسی: **${wday(p.g)} ${jStr(j)}**\n- میلادی: **${gStr(p.g)}**\n- ${diff === 0 ? 'همین امروز است.' : num(Math.abs(diff)) + (diff > 0 ? ' روز تا آن روز مانده است.' : ' روز از آن گذشته است.')}`);
    }
    if (/نوروز|عید/.test(s)) { const j = g2j(...today), y = j[0] + 1, g = j2g(y, 1, 1); return A(`تا نوروز ${fa(y)} **${num(Math.round((Date.UTC(g[0], g[1] - 1, g[2]) - Date.UTC(today[0], today[1] - 1, today[2])) / 864e5))} روز** مانده است.`); }
    const sh = /پس فردا/.test(s) ? 2 : /فردا/.test(s) ? 1 : /پریروز/.test(s) ? -2 : /دیروز/.test(s) ? -1 : 0, t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + sh), g = [t.getFullYear(), t.getMonth() + 1, t.getDate()];
    if (/ساعت/.test(s)) return A(`ساعت دستگاه شما **${fa(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'))}** است.`);
    return A(`${({ 0: 'امروز', 1: 'فردا', 2: 'پس‌فردا', '-1': 'دیروز', '-2': 'پریروز' })[sh]} **${wday(g)} ${jStr(g2j(...g))}** است، برابر با ${gStr(g)}.`);
  }
  function summarize(text) {
    const sents = text.replace(/\s+/g, ' ').match(/[^.!?؟؛\n]+(?:[.](?=\d)[^.!?؟؛]+)*[.!?؟؛]*/g).map(s => s.trim()).filter(s => s.length > 15);
    if (sents.length < 3) return A('برای خلاصه‌سازی دست‌کم سه جمله لازم است. بنویسید «خلاصه کن:» و بعد متن را بچسبانید.');
    const tf = {}; sents.forEach(s => keys(s).forEach(k => tf[k] = (tf[k] || 0) + 1));
    const sc = sents.map((s, i) => { const k = [...new Set(keys(s))]; return { s, i, v: k.reduce((a, x) => a + (tf[x] > 1 ? tf[x] : .3), 0) / Math.sqrt(k.length + 3) * (i === 0 ? 1.3 : 1) }; });
    const pick = sc.slice().sort((a, b) => b.v - a.v).slice(0, Math.max(2, Math.min(6, Math.round(sents.length * .3)))).sort((a, b) => a.i - b.i);
    return A(`**خلاصه** (${fa(pick.length)} جمله‌ی کلیدی از ${fa(sents.length)} جمله)\n\n` + pick.map(x => '- ' + x.s).join('\n'));
  }
  function password(q) {
    const n = Math.min(64, Math.max(8, +(norm(q).match(/\d+/) || [16])[0])), sets = ['abcdefghijkmnpqrstuvwxyz', 'ABCDEFGHJKLMNPQRSTUVWXYZ', '23456789', '!@#$%&*?-_'], all = sets.join('');
    const r = m => { const lim = 4294967296 - 4294967296 % m, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % m; };
    let c; do c = Array.from({ length: n }, () => all[r(all.length)]).join(''); while (!sets.every(x => [...c].some(y => x.includes(y))));
    return A(`رمز تصادفی ${fa(n)} نویسه‌ای:\n\n\`\`\`\n${c}\n\`\`\`\n\nروی همین دستگاه ساخته شد و جایی ارسال نمی‌شود، ولی در تاریخچه‌ی همین گفت‌وگو می‌ماند؛ بعد از کپی، گفت‌وگو را پاک کنید.`);
  }
  const SUG = ['آخرین اخبار', 'مقایسه S26 Ultra با iPhone 18 Pro Max', 'بهترین باتری', 'چه کارهایی بلدی؟'];
  const HELP = 'این کارها را بلدم، همه روی دستگاه خود شما:\n\n- **اخبار سایت:** «آخرین اخبار سامسونگ»، «فروش GTA 6 چقدر بود؟»، «بیشتر بگو»\n- **گوشی‌ها:** «مشخصات Pixel 11 Pro»، «مقایسه S26 Ultra با iPhone 18 Pro»، «بهترین باتری»\n- **توضیح اصطلاح‌ها:** «LTPO چیست؟»\n- **محاسبه و تبدیل:** «۱۵ درصد ۲۴۰۰»، «۶.۹ اینچ چند سانتی‌متر»\n- **تاریخ:** «امروز چندمه؟»، «۱۴۰۵/۱۲/۲۹ به میلادی»، «چند روز تا نوروز»\n- **متن:** «خلاصه کن: …»، «تعداد کلمات: …»\n- **رمز عبور:** «یک رمز ۲۰ رقمی بساز»\n- **یادگیری از شما:** «یاد بگیر: رنگ سایت = مشکی»، «اسم من علی است»';

  function simOf(a, b) { const A1 = new Set(keys(a)), B = new Set(keys(b)); if (!A1.size || !B.size) return 0; let c = 0; A1.forEach(x => B.has(x) && c++); return c / Math.max(A1.size, B.size); }

  function reply(q) {
    q = String(q).trim().slice(0, 20000); const s = norm(q); let m;
    /* ۱) فرمان‌های روشن */
    if ((m = q.match(/^\s*(?:یاد بگیر|به خاطر بسپار|به‌خاطر بسپار)\s*[:：]?\s*(.+?)\s*(?:=|یعنی)\s*([\s\S]+)$/))) { mem.facts = mem.facts.filter(f => norm(f.q) !== norm(m[1])); mem.facts.push({ q: m[1].slice(0, 200), a: m[2].slice(0, 2000) }); opts.onMemory && opts.onMemory(mem); return A(`یاد گرفتم: «${m[1]}» ← ${m[2]}\n\nاین فقط در همین مرورگر ذخیره شد.`); }
    if (/^(فراموش کن|حافظه ات? رو? ?پاک کن|حافظه را پاک کن|همه چیز رو فراموش کن)/.test(s)) { mem.name = ''; mem.facts = []; opts.onMemory && opts.onMemory(mem); return A('هرچه از شما یاد گرفته بودم پاک شد.'); }
    if ((m = s.match(/^(?:سلام\s*[،,]?\s*)?(?:اسم|نام) من\s+(.+?)(?:\s+(?:است|هست|ه))?[.!]*$/)) && !/چی|چیست/.test(m[1])) { mem.name = m[1].slice(0, 40); opts.onMemory && opts.onMemory(mem); return A(`خوشوقتم ${mem.name}! یادم می‌ماند.`); }
    if (/(اسم|نام) من (چی|چیست|چیه)/.test(s)) return A(mem.name ? `اسم شما ${mem.name} است.` : 'هنوز اسمتان را نگفته‌اید. بنویسید «اسم من … است».');
    if ((m = q.match(/^\s*(?:این متن (?:را|رو) )?خلاصه(?:‌اش)? (?:کن|کنید)\s*[:：\n]\s*([\s\S]+)$/))) return summarize(m[1]);
    if ((m = q.match(/^\s*(?:تعداد کلمات|شمارش کلمات|چند کلمه است)\s*[:：\n]\s*([\s\S]+)$/))) return A(`- کلمه: **${num((m[1].match(/[^\s]+/g) || []).length)}**\n- نویسه: **${num([...m[1]].length)}**`);
    const f = mem.facts.map(x => ({ x, v: simOf(x.q, q) })).sort((a, b) => b.v - a.v)[0]; if (f && f.v >= .6) return A(f.x.a + '\n\n_(این را خودتان یادم داده‌اید.)_');
    const un = tryUnit(q); if (un) return A(`${num(un.v)} ${un.a} = **${num(un.r)} ${un.b}**`);
    const mt = tryMath(q); if (mt) return A(mt.bad || num(mt.v) === null ? 'این عبارت قابل محاسبه نیست؛ پرانتزها، عملگرها و تقسیم بر صفر را بررسی کنید.' : `${fa(mt.e)} = **${num(mt.v)}**`);
    if (parseDate(q) && s.length < 60) return dateAnswer(q);

    /* ۲) ادامه‌ی گفت‌وگو */
    const ORD = { 'اول': 1, 'اولی': 1, 'دوم': 2, 'دومی': 2, 'سوم': 3, 'سومی': 3, 'چهارم': 4, 'چهارمی': 4, 'پنجم': 5, 'پنجمی': 5, 'آخری': -1 };
    if (ctx.news.length) {
      m = s.match(/^(?:خبر |شماره |مورد |گزینه )*(\d{1,2}|[\u0600-\u06ff]+?)(?: را| رو)?(?: بیشتر)?(?: بگو| توضیح بده| باز کن)?[.؟?]?$/); let n = m && (/^\d/.test(m[1]) ? +m[1] : ORD[m[1]]);
      if (n === -1) n = ctx.news.length;
      if (n && ctx.news[n - 1]) return newsFull(ctx.news[n - 1]);
      if (/^(خبر )?بعدی/.test(s)) return ctx.news[ctx.i + 1] ? newsFull(ctx.news[ctx.i + 1]) : A('خبر دیگری در این فهرست نیست.', { chips: ['آخرین اخبار'] });
      if (/^(بیشتر|ادامه|جزئیات|توضیح بیشتر|بازم)/.test(s) && s.length < 30) return newsFull(ctx.news[ctx.i]);
    }

    /* ۳) شبکه‌ی عصبی + شواهد */
    const pr = net(q), top = pr[0], is = (l, p) => top.label === l && top.p > (p || .5), ph = findPhones(q), newsy = /خبر|اخبار|تازه چه/.test(s), cat = findCat(q);
    const wantCmp = /مقایسه|(^|\s)(یا|vs|در برابر|فرق|تفاوت|بهتره|بهتر)(\s|$)/.test(s);
    if (ph.length > 1 && !newsy) return compare(ph);
    if (ph.length === 1 && ctx.phones.length && wantCmp && ctx.phones[0] !== ph[0]) return compare([ctx.phones[0], ph[0]]);
    if (ph.length === 1 && !newsy) {
      const r = ph[0].status === 'approx' || /(^|\s)(هند|اروپا|چین|آمریکا|امارات|انگلیس|بریتانیا)(\s|$)/.test(s) ? search(q) : []; // مدل بدون مشخصات ولی با خبر
      if (r.length && r[0].cover > .6) return searchAnswer(q, r);
      const a = phoneInfo(ph[0], q); if (wantCmp) a.text += '\n\nبرای مقایسه، نام هر دو مدل را بنویسید.'; return a;
    }
    const gl = findGloss(q);
    if (gl && !newsy && (/(چیست|چیه|یعنی|چی هست|معنی|تعریف|توضیح|منظور|چکار|به چه درد)/.test(s) || words(q).length <= gl.k.split(' ').length)) return A(`**${gl.k.toUpperCase()}**\n\n${gl.g.d}`);
    if (ctx.phones.length && !ph.length && !/بهترین|ارزان|ترین/.test(s) && Object.values(SPECQ).some(r => r.test(s)) && !keys(words(q).filter(w => !Object.values(SPECQ).some(r => r.test(w))).join(' ')).length) return ctx.phones.length > 1 ? compare(ctx.phones) : phoneInfo(ctx.phones[0], q);
    if (is('password')) return password(q);
    if (is('date') || /(امروز|فردا|دیروز) (چندم|چند شنبه|چه روزی)|ساعت چند/.test(s)) return dateAnswer(q);
    if (is('best') && !newsy) return best(q);
    const sim = newsy || ph.length ? [] : similar(q);
    if (sim.length) return A('این نام دقیقاً ثبت نشده است. منظورتان کدام مدل است؟', { chips: sim.map(p => 'مشخصات ' + fullName(p)) });
    const brand = [...new Set(phones.map(p => p.brand))].find(x => toks(q).includes(x.toLowerCase()) || toks(q).includes(FAM[x]));
    const onlyBrand = is('phone') && !newsy && /گوشی|مدل|موبایل/.test(s) && !keys(q).filter(k => !brand || (k !== stem(brand.toLowerCase()) && k !== FAM[brand])).length;
    const r = onlyBrand ? [] : search(q), strong = r.length && r[0].cover >= .6;
    if (newsy || is('news', .6)) {
      const kk = keys(q).filter(k => !cat || (k !== cat.key && !keys(cat.label).includes(k)));
      if (kk.length && r.length && r[0].cover >= .45) return r.length > 1 && /اخبار|خبرها/.test(s) ? newsList(r.slice(0, 6).map(x => x.n), 'این خبرها را پیدا کردم:') : searchAnswer(q, r);
      if (!news.length) return A('الان به فایل اخبار سایت دسترسی ندارم. صفحه را دوباره باز کنید.');
      const l = (cat ? news.filter(n => [n.cat].concat(n.cats || []).includes(cat.key)) : news).slice(0, 6);
      if (l.length && (!kk.length || cat || is('news', .8))) return newsList(l, cat ? `تازه‌ترین خبرهای ${cat.label}:` : 'تازه‌ترین خبرهای سایت:');
    }
    if (strong && !['greet', 'thanks', 'bye', 'identity', 'help', 'howareyou'].some(l => is(l, .9))) return searchAnswer(q, r);
    const nm = mem.name ? ' ' + mem.name : '';
    if (top.p > .6) switch (top.label) {
      case 'greet': return Object.assign(A(rnd([`سلام${nm}! چه کمکی از دستم برمی‌آید؟`, `سلام${nm}، خوش آمدید. از اخبار سایت، گوشی‌ها یا محاسبه بپرسید.`]), { chips: SUG }), { kind: 'chat' });
      case 'howareyou': return Object.assign(A('ممنون، آماده‌ی کارم. شما چه می‌خواهید بدانید؟', { chips: SUG }), { kind: 'chat' });
      case 'thanks': return Object.assign(A(rnd(['خواهش می‌کنم!', `خواهش می‌کنم${nm}. سؤال دیگری هم بود بپرسید.`])), { kind: 'chat' });
      case 'bye': return Object.assign(A(`خدانگهدار${nm}!`), { kind: 'chat' });
      case 'identity': return A('من دستیار DIGINEWSRA هستم؛ یک هوش مصنوعی کوچک که از صفر برای همین سایت ساخته شده است. یک شبکه‌ی عصبی منظور شما را تشخیص می‌دهد و پاسخ از خبرها و مشخصات گوشی‌های خود سایت می‌آید. به هیچ سرویس بیرونی وصل نیستم و پیام‌هایتان از دستگاه خارج نمی‌شود.\n\nدر عوض مثل ChatGPT دانش عمومی ندارم و متن آزاد نمی‌نویسم.');
      case 'help': return A(HELP, { chips: SUG });
      case 'joke': return Object.assign(A(rnd(['چرا برنامه‌نویس‌ها حالت تاریک را دوست دارند؟ چون نور، باگ‌ها را جذب می‌کند!', 'گوشی به شارژر گفت: بدون تو خاموشم!', 'رمز وای‌فای را پرسیدم، گفت «اول یه چیزی سفارش بده». با حروف کوچک و بدون فاصله وارد کردم، وصل شد!'])), { kind: 'chat' });
      case 'compare': return A('نام دو یا چند گوشی را بنویسید تا کنار هم بگذارم.', { chips: [SUG[1]] });
      case 'phone': { if (!brand && !/گوشی|مدل|موبایل/.test(s)) break; const l = phones.filter(p => p.status !== 'approx' && (!brand || p.brand === brand)); return A(l.length ? `این مدل‌ها مشخصات کامل دارند:\n\n${l.map(p => '- ' + fullName(p)).join('\n')}` : 'مشخصات کاملی برای این مورد در پایگاه سایت نیست.', { chips: l.slice(0, 3).map(p => 'مشخصات ' + fullName(p)) }); }
      case 'calc': return A('عبارت را با عدد بنویسید؛ مثلاً «۱۲ × (۳ + ۴)» یا «۱۵ درصد ۲۴۰۰».');
      case 'summarize': return A('بنویسید «خلاصه کن:» و بعد متن را بچسبانید.');
    }
    if (r.length && r[0].cover >= (is('other', .6) ? .62 : .45)) { const a = searchAnswer(q, r); if (!strong) { a.text = 'پاسخ دقیقی ندارم؛ نزدیک‌ترین خبر سایت این است:\n\n' + a.text; a.kind = 'weak'; } return a; }
    return A('پاسخ این را بلد نیستم و نمی‌خواهم چیزی از خودم بسازم. من فقط اخبار و گوشی‌های همین سایت، اصطلاح‌های فناوری، محاسبه، تبدیل واحد و تاریخ را می‌دانم.\n\nاگر جواب را می‌دانید، یادم بدهید: «یاد بگیر: سؤال = جواب»', { chips: SUG, unknown: true, kind: 'unknown' });
  }
  /* داده‌ی مرتبط سایت برای مدل زبانی */
  function context(q) {
    const out = search(q).filter(r => r.cover >= .5).slice(0, 2).map(r => `خبر سایت (${r.n.ts}): ${r.n.title}. ${r.n.summary || ''} ${(r.n.extra || '').slice(0, 400)}`);
    findPhones(q).filter(p => p.specs && p.status !== 'approx').slice(0, 2).forEach(p => out.push(`مشخصات ${fullName(p)}: ` + Object.keys(SPEC).filter(k => p.specs[k]).map(k => SPEC[k] + ' ' + p.specs[k]).join('؛ ')));
    return out.join('\n');
  }
  return { reply, context, setNews, setPhones, predict: net, memory: mem, reset: () => { ctx = { news: [], phones: [], i: 0 }; }, suggestions: SUG };
}
return { createEngine, features, norm, toks, DIM, g2j, j2g, calc, fa };
});
