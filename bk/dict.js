/* ═══════════ 📒 قاموسي + 📥 جسر Language Reactor + 🎧 مسار الاستماع ═══════════
   - القاموس: جمل محفوظة بالتتابع (بنيين + معنى + صوت + رابط اللحظة الأصلية بالفيديو)، ينحفظ بـ S.dict.
   - الجسر: زر إشارة مرجعية «📥 سوهان» يقرا الجملة الحالية من Language Reactor على يوتيوب ويبعثها لموقعنا (#cap=).
   - النقل بين الأجهزة: QR / رابط / ملف (#imp=) — يندمج بدون ما يمسح شي.
   - مسار الاستماع: يقرا bk/lr_path.json ويرتّب الفيديوهات بالترتيب مع ✔ التقدّم. */
(function () {
'use strict';
if (typeof V === 'undefined') return;
/* سجّل التبويبات حتى ما يرجّعها path.js للرئيسية عند التحميل */
try { if (typeof TABS !== 'undefined') [['dict', '📒', 'قاموسي'], ['lr', '🎧', 'مسار الاستماع']].forEach(t => { if (!TABS.some(x => x[0] === t[0])) TABS.push(t); }); } catch (e) {}
const $q = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const CJ = /[\u3400-\u9fff]/, CJG = /[\u3400-\u9fff]/g;
const SELF = location.origin + location.pathname.replace(/index\.html$/, '');
const CDN = {
  py: ['https://cdn.jsdelivr.net/npm/pinyin-pro@3.29.5/dist/index.js', 'pinyinPro'],
  lz: ['https://cdn.jsdelivr.net/npm/lz-string@1.5.0/libs/lz-string.min.js', 'LZString'],
  qr: ['https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js', 'qrcode']
};
const libP = {};
function lib(k) {
  const [src, g] = CDN[k];
  if (window[g]) return Promise.resolve(window[g]);
  if (libP[k]) return libP[k];
  return (libP[k] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.async = true;
    s.onload = () => window[g] ? res(window[g]) : (libP[k] = null, rej(new Error('lib')));
    s.onerror = () => { libP[k] = null; rej(new Error('net')); };
    document.head.appendChild(s);
  }));
}

/* ═════════ البيانات ═════════ */
const TAGS = [['g', '🟢', 'حفظتها'], ['y', '🟡', 'أتعلّمها'], ['r', '🔴', 'صعبة'], ['b', '🔵', 'للموقع']];
const SRC = { lr: ['🎬', 'فيديو'], stpvo: ['🧱', 'القالب'], shadow: ['🎙️', 'الشادونگ'], manual: ['✍️', 'يدوي'] };
const D = () => { const d = S.dict = S.dict || {}; d.items = d.items || []; d.n = d.n || 0; d.sent = d.sent || 0; d.set = Object.assign({ hz: false, src: 'all', tag: '', q: '' }, d.set || {}); return d; };
const key = zh => String(zh || '').replace(/[^\u3400-\u9fff0-9A-Za-z]/g, '');
const str = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u200e\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
function clean(o) {
  if (!o || typeof o !== 'object') return null;
  const zh = str(o.zh, 240); if (!CJ.test(zh)) return null;
  const r = { zh, py: str(o.py, 480), ar: str(o.ar, 480), src: SRC[o.src] ? o.src : 'manual' };
  if (!/[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/.test(r.py)) r.py = '';
  else { r.py = r.py.replace(/[，。？！：；、]/g, c => PUN[c]).replace(/\s+([,.?!:;])/g, '$1').replace(/([,.?!:;])(?=[^\s,.?!:;"])/g, '$1 ').trim(); r.py = r.py.charAt(0).toUpperCase() + r.py.slice(1); }
  if (typeof o.vid === 'string' && /^[\w-]{11}$/.test(o.vid)) r.vid = o.vid;
  if (r.vid && isFinite(+o.t) && +o.t >= 0) r.t = Math.floor(+o.t);
  const vt = str(o.vt, 90); if (r.vid && vt) r.vt = vt;
  if (Array.isArray(o.tags)) { const t = o.tags.filter(x => TAGS.some(g => g[0] === x)).slice(0, 1); if (t.length) r.tags = t; }
  if (isFinite(+o.ts) && +o.ts > 1.5e12) r.ts = +o.ts;
  return r;
}
function addTo(d, o) {
  const k = key(o.zh), ex = d.items.find(x => key(x.zh) === k);
  if (ex) { ['py', 'ar', 'vid', 't', 'vt'].forEach(f => { if ((ex[f] == null || ex[f] === '') && o[f] != null && o[f] !== '') ex[f] = o[f]; }); return null; }
  const it = Object.assign({ id: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), n: ++d.n, ts: Date.now() }, o);
  if (!it.py) delete it.py; if (!it.ar) it.ar = '';
  d.items.push(it); return it;
}
function add(o0) {
  const o = clean(o0); if (!o) return null;
  const it = addTo(D(), o); save(); bump();
  if (it && !it.py) fillPy(it);
  return it ? it.id : null;
}
let ver = 0; const bump = () => { ver++; };
function list() { return D().items.slice(); }
function flush() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ═════════ البنيين ═════════ */
let WORDS = null, WMAX = 1;
let wLoad = false;
const loadWords = () => { if (wLoad) return; wLoad = true; fetch('bk/shadow.json').then(r => r.json()).then(d => {
  WORDS = new Set();
  d.lessons.forEach(l => l.lines.forEach(x => { const hz = (x.zh.match(CJG) || []); (x.tk || []).forEach(t => { const w = hz.slice(t[2], t[3]).join(''); if (w.length > 1 && w.length < 7) { WORDS.add(w); WMAX = Math.max(WMAX, w.length); } }); }));
}).catch(() => { WORDS = new Set(); }); };
const PUN = { '，': ',', '。': '.', '？': '?', '！': '!', '：': ':', '；': ';', '、': ',', '“': '"', '”': '"', '（': '(', '）': ')', '…': '…', '～': '~' };
const ER_KEEP = /^(儿子|儿童|女儿|婴儿|孤儿|幼儿|儿科|儿女)/;
function genPy(zh) {
  const P = window.pinyinPro; if (!P) return '';
  const ch = [...zh], py = P.pinyin(zh, { type: 'array' });
  const extra = new Set(); try { P.segment(zh, { format: P.OutputFormat.ZhSegment }).forEach(w => { if (w.length > 1 && CJ.test(w)) extra.add(w); }); } catch (e) {}
  const toks = []; let i = 0;
  while (i < ch.length) {
    const c = ch[i];
    if (!CJ.test(c)) {
      if (/\s/.test(c)) { i++; continue; }
      if (PUN[c] || /[,.?!:;"()~…]/.test(c)) { toks.push({ p: PUN[c] || c, pun: 1 }); i++; continue; }
      let j = i; while (j < ch.length && /[0-9A-Za-z]/.test(ch[j])) j++; if (j === i) j = i + 1;
      toks.push({ p: ch.slice(i, j).join('') }); i = j; continue;
    }
    let L = 1;
    for (let n = Math.min(Math.max(WMAX, 4), ch.length - i); n > 1; n--) { const w = ch.slice(i, i + n).join(''); if (!CJ.test(ch[i + n - 1])) continue; if ((WORDS && WORDS.has(w)) || extra.has(w)) { L = n; break; } }
    let s = '';
    for (let k = i; k < i + L; k++) {
      if (ch[k] === '儿' && k > 0 && CJ.test(ch[k - 1]) && !ER_KEEP.test(ch.slice(k - 1, k + 1).join('')) && !ER_KEEP.test(ch.slice(k, k + 2).join('')) && s) s += 'r';
      else s += (s && /^[aeoāáǎàēéěèōóǒò]/.test(py[k] || '') ? "'" : '') + (py[k] || ch[k]);
    }
    // «儿» المنفصل بعد كلمة (يتلفظ r)
    if (ch[i + L] === '儿' && !ER_KEEP.test(ch.slice(i + L, i + L + 2).join('')) && !ER_KEEP.test(ch.slice(i + L - 1, i + L + 1).join(''))) { s += 'r'; L++; }
    toks.push({ p: s }); i += L;
  }
  let out = '', cap = true;
  toks.forEach(t => {
    if (t.pun) { out += t.p; if (/[.?!]/.test(t.p)) cap = true; return; }
    let w = t.p; if (cap) { w = w.charAt(0).toUpperCase() + w.slice(1); cap = false; }
    out += (out && !/[("]$/.test(out) ? ' ' : '') + w;
  });
  return out.replace(/\s+([,.?!:;)])/g, '$1').trim();
}
function fillPy(it) {
  loadWords(); lib('py').then(() => { const t = setInterval(() => { if (WORDS) { clearInterval(t); const x = D().items.find(y => y.id === it.id); if (x && !x.py) { x.py = genPy(x.zh); save(); bump(); if (S.tab === 'dict' || S.tab === 'shadow') keepRender(); } } }, 60); }).catch(() => {});
}
/* تقسيم البنيين لمقاطع (للإملاء والتلوين بالاستوديو) */
const INI = new Set(['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's', 'y', 'w']);
const isV = c => 'aeiouv'.includes(c);
function splitPart(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    let j = i; while (j < s.length && !isV(s[j])) j++;
    const ini = s.slice(i, j); let k = j; while (k < s.length && isV(s[k])) k++;
    const vg = s.slice(j, k);
    if (!vg) { if (out.length) out[out.length - 1] += ini; else if (ini) out.push(ini); break; }
    let m = k; while (m < s.length && !isV(s[m])) m++;
    const c = s.slice(k, m); let coda = '', next = c;
    if (m >= s.length) { coda = c; next = ''; }
    else if (c.startsWith('ng') && c.length > 2) { coda = 'ng'; next = c.slice(2); }
    else if ((c[0] === 'n' || c[0] === 'r') && c.length > 1 && INI.has(c.slice(1))) { coda = c[0]; next = c.slice(1); }
    out.push(ini + vg + coda); i = m - next.length;
  }
  return out;
}
const tl = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ü|v/g, 'u');
const NUMZ = '零一二三四五六七八九';
const normZh = s => String(s).replace(/\d/g, d => NUMZ[d]).replace(/两/g, '二').replace(/[^\u4e00-\u9fff]/g, '');
const WRX = /[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÀ-ž']+/g;
function tk(py, zh) {
  if (!py || !zh) return null;
  const hz = normZh(zh), out = []; let pos = 0, bad = false;
  (py.match(WRX) || []).forEach(w => {
    const syl = []; tl(w).split("'").forEach(p => { const q = p.replace(/[^a-z]/g, ''); if (q) syl.push(...splitPart(q)); });
    if (!syl.length) return;
    const st = pos;
    syl.forEach(s => { pos++; if (/[^e]r$/.test(s) && s.length > 2 && hz[pos] === '儿') pos++; });
    out.push([w, syl, st, pos]);
  });
  return !bad && out.length && pos === hz.length ? out : null;
}

/* ═════════ الصوت ═════════ */
function speak(zh, rate) { try { (window.say || function () {})(zh, rate); } catch (e) {} }

/* ═════════ زر الإشارة المرجعية «📥 سوهان» ═════════ */
/* يشتغل داخل صفحة يوتيوب. كل المحدّدات بمكان واحد (Q) حتى تنعدّل بسهولة. بدون innerHTML (Trusted Types). */
function BML() {
  var Q = { sub: '.lln-subs', txt: '.lln-subs-text', w: '.lln-word,.lln-not-word', word: 'lln-word', tt: 'tt', tr: '.lln-whole-title-translation,.translationText', wrap: '.lln-subs-wrap' };
  var U = '__SITE__', cj = /[\u3400-\u9fff]/, zh = '', py = '', ar = '';
  var d0 = 'position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:2147483647;background:#1b2b47;color:#fff;padding:12px 18px;border-radius:12px;font:600 16px system-ui,sans-serif;direction:rtl;box-shadow:0 8px 30px rgba(0,0,0,.4);max-width:90vw';
  var subs = document.querySelectorAll(Q.sub), sub = null;
  for (var a = 0; a < subs.length; a++) { if (subs[a].querySelector(Q.w) && subs[a].offsetParent !== null) { sub = subs[a]; break; } }
  if (!sub && subs.length) sub = subs[0];
  if (sub) {
    var box = sub.querySelector(Q.txt) || sub, ns = box.querySelectorAll(Q.w);
    for (var i = 0; i < ns.length; i++) {
      var n = ns[i], own = '';
      for (var c = n.firstChild; c; c = c.nextSibling) { if (c.nodeType === 3) own += c.nodeValue; else if (c.nodeType === 1 && !(c.classList && c.classList.contains(Q.tt))) own += c.textContent; }
      var nl = own.indexOf('\n') >= 0 || n.classList.contains('lln-newline'); own = own.split('\n')[0];
      if (n.classList.contains(Q.word)) {
        var k = (n.getAttribute('data-word-key') || '').split('|')[1] || '';
        if (cj.test(own)) { zh += own.replace(/[^\u3400-\u9fff0-9]/g, ''); var lat = own.replace(/[\u3400-\u9fff]/g, '').trim(); if (lat) py += (py && !/\s$/.test(py) ? ' ' : '') + lat; }
        else { zh += cj.test(k) ? k : ''; py += (py && !/\s$/.test(py) ? ' ' : '') + own.replace(/\s+/g, ''); }
      } else { zh += own.replace(/\s/g, ''); py += own.trim(); }
      if (nl && cj.test(zh)) break;
    }
    zh = zh.replace(/[A-Za-z\u00c0-\u02af]/g, '');
    var tw = sub.closest(Q.wrap) || document, te = tw.querySelector(Q.tr) || document.querySelector(Q.tr);
    if (te) ar = ((te.innerText || te.textContent || '').split('\n')[0]).replace(/[\u200e\u200f\u202a-\u202e]/g, '').trim();
    var mi = ar.search(/[A-Za-z\u00c0-\u02af][^\s\u0600-\u06ff]*[\u0101\u00e1\u01ce\u00e0\u0113\u00e9\u011b\u00e8\u012b\u00ed\u01d0\u00ec\u014d\u00f3\u01d2\u00f2\u016b\u00fa\u01d4\u00f9\u01d6\u01d8\u01da\u01dc]/); if (mi > 0) ar = ar.slice(0, mi).trim();
  }
  if (!cj.test(zh)) { var sel = String(window.getSelection ? window.getSelection() : '').trim(); if (cj.test(sel)) { zh = sel; py = ''; ar = ''; } }
  if (!cj.test(zh)) {
    var d = document.createElement('div'); d.textContent = '📥 سوهان: ما لگيت جملة صينية — وقّف الفيديو على الجملة وجرّب مرة ثانية';
    d.style.cssText = d0;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3500); return;
  }
  var v = document.querySelector('video'), vid = '';
  try { vid = new URLSearchParams(location.search).get('v') || ''; } catch (e) {}
  var o = { v: 1, zh: zh, py: py.replace(/，/g, ', ').replace(/。/g, '. ').replace(/？/g, '? ').replace(/！/g, '! ').replace(/\s+/g, ' ').replace(/\s+([,.!?;:，。！？、])/g, '$1').trim(), ar: ar, vid: vid, t: v ? Math.floor(v.currentTime) : 0, vt: document.title.replace(/\s*-\s*YouTube\s*$/, '').slice(0, 80), pop: 1 };
  var w = window.open(U + '#cap=' + encodeURIComponent(JSON.stringify(o)), 'suhan_dict', 'popup,width=400,height=640,left=' + Math.max(0, (screen.availWidth || 1200) - 430) + ',top=60');
  if (!w) { var m = document.createElement('div'); m.textContent = '📥 سوهان: كروم منع النافذة — اسمح بالنوافذ المنبثقة لهالموقع (أيقونة بشريط العنوان) وجرّب مرة ثانية'; m.style.cssText = d0; document.body.appendChild(m); setTimeout(function () { m.remove(); }, 5000); }
}
const bmlCode = () => '(' + BML.toString().replace('__SITE__', SELF) + ')()';
const bmlHref = () => 'javascript:' + encodeURIComponent(bmlCode().replace(/\n\s*/g, ' '));
function bmlBox() {
  return '<div class="dc-bml"><b class="dc-bml-h">📥 اربط Language Reactor بقاموسك</b>' +
    '<ol><li>افتح موقعنا بـ <b>كروم على اللابتوب</b>، واضغط <span class="kbd" dir="ltr">Ctrl + Shift + B</span> حتى يظهر شريط الإشارات المرجعية.</li>' +
    '<li>اسحب هذا الزر وحطّه بالشريط:</li></ol>' +
    '<div class="dc-bml-row"><a class="dc-bml-btn" href="' + esc(bmlHref()) + '" data-bml="1" draggable="true">📥 سوهان</a><span>← اسحبه لفوق، لا تضغطه هنا</span></div>' +
    '<ol start="3"><li>بالفيديو: خلّي الجملة على الشاشة (الإيقاف التلقائي يوقّف لحاله) واضغط «📥 سوهان» بالشريط ← تنحفظ هنا بالتتابع مع البنيين والترجمة ولحظة الفيديو، والنافذة الصغيرة تتسكّر لحالها.</li></ol>' +
    '<details class="dc-more"><summary>ما ينسحب؟ طريقة ثانية</summary><div>كليك يمين على شريط الإشارات ← «إضافة صفحة…» ← الاسم: <b>سوهان</b> ← بخانة الرابط الصق الكود:</div><button class="dc-btn" data-dc="copybml">⧉ انسخ الكود</button></details></div>';
}

/* ═════════ النقل بين الأجهزة ═════════ */
const pack = items => JSON.stringify({ v: 1, i: items.map(x => [x.zh, x.py || '', x.ar || '', x.src || '', x.ts || 0, x.vid || '', x.t || 0, (x.tags || [])[0] || '', x.vt || '']) });
function unpackStr(s) {
  const o = JSON.parse(s); if (!o || !Array.isArray(o.i)) throw new Error('bad');
  return o.i.map(a => ({ zh: a[0], py: a[1], ar: a[2], src: a[3], ts: a[4], vid: a[5], t: a[6], tags: a[7] ? [a[7]] : undefined, vt: a[8] }));
}
async function encode(items) { const LZ = await lib('lz'); return LZ.compressToEncodedURIComponent(pack(items)); }
async function decode(code) {
  code = String(code || '').trim(); const m = code.match(/#imp=([^\s]+)/); if (m) code = m[1];
  const LZ = await lib('lz'); const s = LZ.decompressFromEncodedURIComponent(code);
  if (!s) throw new Error('bad'); return unpackStr(s);
}
function mergeIn(items) {
  let n = 0; const d = D();
  items.slice().sort((a, b) => (a.ts || 0) - (b.ts || 0)).forEach(o0 => { const o = clean(o0); if (o && addTo(d, o)) n++; });
  save(); bump(); return n;
}
async function qrChunks(items) {
  const out = []; let cur = [];
  for (const it of items) {
    cur.push(it);
    const c = await encode(cur);
    if (c.length > 1150 && cur.length > 1) { cur.pop(); out.push(await encode(cur)); cur = [it]; }
  }
  if (cur.length) out.push(await encode(cur));
  return out.map(c => SELF + '#imp=' + c);
}
let XF = null; // {urls, i, all}
async function showQR(all) {
  const d = D(), items = all ? d.items : d.items.filter(x => x.n > d.sent);
  const box = $q('#dcXf'); if (!box) return;
  if (!items.length) { box.innerHTML = '<div class="dc-xf-msg">✓ ماكو جمل جديدة من آخر نقل. اضغط «كل الجمل» إذا تريد تنقل الكل.</div>'; return; }
  box.innerHTML = '<div class="dc-xf-msg">⏳ تجهيز…</div>';
  try { const qr = await lib('qr'); XF = { urls: await qrChunks(items), i: 0, all, max: Math.max(...items.map(x => x.n)) }; XF.qr = qr; drawQR(); }
  catch (e) { box.innerHTML = '<div class="dc-xf-msg">❌ يحتاج إنترنت حتى يجهّز الـ QR. استعمل «انسخ الرابط» أو «ملف».</div>'; }
}
function drawQR() {
  const box = $q('#dcXf'); if (!box || !XF) return;
  const q = XF.qr(0, 'L'); q.addData(XF.urls[XF.i]); q.make();
  box.innerHTML = '<div class="dc-qr">' + q.createSvgTag({ cellSize: 4, margin: 3, scalable: true }) + '</div>' +
    '<div class="dc-xf-msg">بالآيفون: افتح <b>الكاميرا</b> ووجّهها على المربع ← اضغط الرابط ← تنضاف الجمل لقاموسك هناك.' + (XF.urls.length > 1 ? '<br>هذا <b>' + ard(XF.i + 1) + ' من ' + ard(XF.urls.length) + '</b> — امسحهم كلهم بالترتيب.' : '') + '</div>' +
    '<div class="dc-row">' + (XF.urls.length > 1 ? '<button class="dc-btn" data-dc="qrprev"' + (XF.i ? '' : ' disabled') + '>⏮ السابق</button><button class="dc-btn" data-dc="qrnext"' + (XF.i < XF.urls.length - 1 ? '' : ' disabled') + '>التالي ⏭</button>' : '') +
    '<button class="dc-btn gold" data-dc="qrdone">✓ تم النقل</button></div>';
}

/* ═════════ واجهة القاموس ═════════ */
let EDIT = null, DEL = null, FLASH = null, LAST_CAP = null;
const dd = ts => { const x = new Date(ts || Date.now()); return ard(x.getDate()) + '/' + ard(x.getMonth() + 1); };
const ytUrl = x => 'https://www.youtube.com/watch?v=' + encodeURIComponent(x.vid) + '&t=' + Math.max(0, (x.t || 0) - 3) + 's';
function match(x, set) {
  if (set.src !== 'all' && (x.src || 'manual') !== set.src) return false;
  if (set.tag && !(x.tags || []).includes(set.tag)) return false;
  const q = (set.q || '').trim(); if (!q) return true;
  const Q = tl(q).replace(/\s+/g, '');
  return (x.zh || '').includes(q) || (x.ar || '').includes(q) || tl(x.py || '').replace(/\s+/g, '').includes(Q);
}
function itemCard(x, pos) {
  const set = D().set, s = SRC[x.src] || SRC.manual, tg = (x.tags || [])[0];
  if (EDIT === x.id) return '<div class="dc-it ed" id="dc-' + x.id + '"><div class="dc-h"><span class="dc-n">' + ard(pos) + '</span><span>✏️ تعديل</span></div>' +
    '<div class="dc-zh big" dir="ltr">' + esc(x.zh) + '</div><label class="dc-lb">البنيين</label><input class="dc-in" id="dcEPy" dir="ltr" value="' + esc(x.py || '') + '">' +
    '<label class="dc-lb">المعنى</label><input class="dc-in" id="dcEAr" value="' + esc(x.ar || '') + '"><div class="dc-row"><button class="dc-btn gold" data-dc="esave" data-id="' + x.id + '">💾 احفظ</button><button class="dc-btn" data-dc="ecancel">إلغاء</button><button class="dc-btn" data-dc="regen" data-id="' + x.id + '">✨ ولّد البنيين</button></div></div>';
  return '<div class="dc-it' + (FLASH === x.id ? ' flash' : '') + (tg ? ' t-' + tg : '') + '" id="dc-' + x.id + '">' +
    '<div class="dc-h"><span class="dc-n">' + ard(pos) + '</span><span class="dc-src">' + s[0] + ' ' + s[1] + '</span><span class="dc-dt">' + dd(x.ts) + '</span>' +
    '<span class="dc-tags">' + TAGS.map(t => '<button class="dc-tg' + (tg === t[0] ? ' on' : '') + '" data-dc="tag" data-id="' + x.id + '" data-t="' + t[0] + '" title="' + t[2] + '">' + t[1] + '</button>').join('') + '</span></div>' +
    '<div class="dc-py" dir="ltr">' + (x.py ? esc(x.py) : '<span class="dc-wait">⏳ البنيين يتولّد…</span>') + '</div>' +
    (set.hz ? '<div class="dc-zh" dir="ltr">' + esc(x.zh) + '</div>' : '') +
    '<div class="dc-ar">' + (x.ar ? esc(x.ar) : '<button class="dc-addar" data-dc="edit" data-id="' + x.id + '">➕ أضف المعنى</button>') + '</div>' +
    (x.vt ? '<div class="dc-vt">🎬 ' + esc(x.vt) + '</div>' : '') +
    '<div class="dc-acts"><button data-dc="say" data-id="' + x.id + '">🔊</button><button data-dc="slow" data-id="' + x.id + '">🐢</button>' +
    (x.vid ? '<a class="dc-yt" href="' + esc(ytUrl(x)) + '" target="_blank" rel="noopener">▶️ الأصل</a>' : '') +
    '<button class="dc-sh" data-dc="shadow" data-id="' + x.id + '">🎙️ ردّدها</button><span class="sp"></span>' +
    '<button data-dc="edit" data-id="' + x.id + '" title="تعديل">✏️</button>' +
    '<button class="dc-del' + (DEL === x.id ? ' sure' : '') + '" data-dc="del" data-id="' + x.id + '">' + (DEL === x.id ? 'متأكد؟ 🗑' : '🗑') + '</button></div></div>';
}
let DCLIM = 60;
V.dict = () => {
  loadWords();
  const d = D(), set = d.set, items = d.items, shown = [];
  items.forEach((x, i) => { if (match(x, set)) shown.push([x, i + 1]); });
  const cnt = k => items.filter(x => (x.src || 'manual') === k).length, fresh = items.filter(x => x.n > d.sent).length;
  const chips = [['all', 'الكل', items.length]].concat(Object.keys(SRC).filter(k => cnt(k)).map(k => [k, SRC[k][0] + ' ' + SRC[k][1], cnt(k)]));
  return '<div class="dc-hero"><div class="dc-hero-in"><b>📒 قاموسي</b><span>جملك المهمّة بالتتابع — كل وحدة ببنيينها ومعناها وصوتها، وإذا جاية من فيديو ترجعك للحظتها بالضبط.</span>' +
    '<div class="dc-stats"><span><b>' + ard(items.length) + '</b> جملة</span><span><b>' + ard(items.filter(x => (x.tags || [])[0] === 'g').length) + '</b> حفظتها</span><span><b>' + ard(items.filter(x => (x.tags || [])[0] === 'r').length) + '</b> صعبة</span></div></div>' +
    (items.length ? '<button class="dc-go" data-dc="practice">🎙️ تمرّن عليها بالاستوديو</button>' : '') + '</div>' +
    (LAST_CAP ? '<div class="dc-cap" id="dcCap"><b>✅ انحفظت — رقم ' + ard(LAST_CAP.pos) + '</b><span id="dcCapT">' + (LAST_CAP.pop ? 'النافذة تتسكّر بعد ثواني وترجع للفيديو…' : '') + '</span>' + (LAST_CAP.pop ? '<button class="dc-btn" data-dc="keepopen">خلّيها مفتوحة</button>' : '') + '</div>' : '') +
    '<details class="dc-box"' + (items.length ? '' : ' open') + '><summary>📥 اربطه مع Language Reactor</summary>' + bmlBox() + '</details>' +
    '<details class="dc-box" id="dcAddBox"><summary>➕ أضف جملة بيدك</summary><div class="dc-form">' +
      '<textarea id="dcZh" class="dc-in" dir="ltr" rows="2" placeholder="الصق الجملة الصينية هنا… 我明天去仓库"></textarea>' +
      '<div class="dc-row"><button class="dc-btn" data-dc="paste">📋 الصق من الحافظة</button><button class="dc-btn" data-dc="genpy">✨ ولّد البنيين</button></div>' +
      '<label class="dc-lb">البنيين</label><input id="dcPy" class="dc-in" dir="ltr" placeholder="يتولّد تلقائياً — تگدر تعدّله">' +
      '<label class="dc-lb">المعنى بالعربي</label><input id="dcAr" class="dc-in" placeholder="مثلاً: باچر أروح للمخزن">' +
      '<button class="dc-btn gold wide" data-dc="save">💾 احفظ بالقاموس</button></div></details>' +
    '<details class="dc-box"><summary>📲 انقل للآيفون / من الآيفون</summary><div class="dc-form">' +
      '<div class="dc-sub">كل جهاز يحفظ لحاله. اللابتوب يلقط الجمل، والآيفون تتمرّن عليها — انقلهن بهالطرق:</div>' +
      '<div class="dc-row"><button class="dc-btn gold" data-dc="qr">📲 QR للجديد (' + ard(fresh) + ')</button><button class="dc-btn" data-dc="qrall">كل الجمل</button></div>' +
      '<div id="dcXf"></div>' +
      '<div class="dc-row"><button class="dc-btn" data-dc="copylink">⧉ انسخ رابط النقل</button><button class="dc-btn" data-dc="file">⬇️ ملف</button></div>' +
      '<label class="dc-lb">استيراد: الصق الرابط أو الكود، أو اختار ملف</label><textarea id="dcImp" class="dc-in" dir="ltr" rows="2" placeholder="https://…#imp=… أو الكود"></textarea>' +
      '<div class="dc-row"><button class="dc-btn gold" data-dc="imp">⬆️ استيراد ودمج</button><label class="dc-btn">📄 ملف<input type="file" id="dcFile" accept=".txt,.json,text/plain" hidden></label></div></div></details>' +
    (items.length ? '<div class="dc-tools"><input id="dcQ" class="dc-in" placeholder="🔍 دوّر بالبنيين أو العربي أو الحروف" value="' + esc(set.q) + '">' +
      '<div class="dc-chips">' + chips.map(c => '<button class="' + (set.src === c[0] ? 'on' : '') + '" data-dc="src" data-v="' + c[0] + '">' + esc(c[1]) + ' <i>' + ard(c[2]) + '</i></button>').join('') +
      '<span class="sp"></span>' + TAGS.map(t => '<button class="tg' + (set.tag === t[0] ? ' on' : '') + '" data-dc="ftag" data-v="' + t[0] + '" title="' + t[2] + '">' + t[1] + '</button>').join('') +
      '<button class="' + (set.hz ? 'on' : '') + '" data-dc="hz">汉字</button></div></div>' : '') +
    (items.length ? (shown.length ? (shown.length > DCLIM ? '<button class="dc-more" data-dc="more">⬆️ اعرض ' + ard(Math.min(60, shown.length - DCLIM)) + ' جملة أقدم (عندك ' + ard(shown.length) + ')</button>' : '') + '<div class="dc-list">' + shown.slice(Math.max(0, shown.length - DCLIM)).map(p => itemCard(p[0], p[1])).join('') + '</div>' : '<div class="note">ماكو نتيجة بهالفلتر.</div>')
      : '<div class="dc-empty"><b>📒</b>القاموس فارغ. احفظ أول جملة من فيديو بزر «📥 سوهان»، أو من «قالب الجملة»، أو أضفها بيدك.</div>');
};

/* ═════════ 🎧 مسار الاستماع ═════════ */
let LRP = null, LRP_ERR = false;
function loadPath(force) { if (LRP && !force) return; fetch('bk/lr_path.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { LRP = d; if (S.tab === 'lr') keepRender(); }).catch(() => { LRP_ERR = true; if (S.tab === 'lr') keepRender(); }); }
const LS = () => { const o = S.lrp = S.lrp || {}; o.done = o.done || {}; return o; };
const KEYS = [['A', '←', 'الجملة السابقة'], ['S', '↓', 'أعد الجملة'], ['D', '→', 'الجملة التالية'], ['Space', '', 'تشغيل / إيقاف'], ['Q', '', 'الإيقاف التلقائي'], ['R', '', 'حفظ الجملة بـ LR']];
V.lr = () => {
  loadPath();
  const head = '<div class="dc-hero lr"><div class="dc-hero-in"><b>🎧 مسار الاستماع</b><span>فيديوهات Language Reactor بالترتيب: تسمع، تردّد بالإيقاف التلقائي، وتلقط الجمل المهمّة لقاموسك.</span>' +
    '<div class="lr-tip">💻 افتح موقعنا بـ <b>كروم على اللابتوب</b>: الروابط هنا تنفتح بكروم مباشرة والإضافة تشتغل عليها.</div></div></div>';
  if (!LRP) return head + (LRP_ERR ? '<div class="note">❌ ما گدرت أحمّل قائمة الفيديوهات. تأكد من الإنترنت.</div>' : '<div class="note">⏳ تحميل المسار…</div>');
  const ls = LS(), stages = Array.isArray(LRP.stages) ? LRP.stages : [], all = [];
  stages.forEach((s, si) => (Array.isArray(s.videos) ? s.videos : []).forEach(v => { if (v && typeof v.id === 'string' && /^[\w-]{11}$/.test(v.id)) all.push([v, si]); }));
  const done = all.filter(a => ls.done[a[0].id]).length, next = all.find(a => !ls.done[a[0].id]), pc = all.length ? Math.round(done * 100 / all.length) : 0;
  const url = v => 'https://www.youtube.com/watch?v=' + encodeURIComponent(v.id);
  const meta = v => [v.ch, v.min ? ard(v.min) + ' دقيقة' : '', v.words].filter(Boolean).map(t => '<i>' + esc(t) + '</i>').join('');
  let n = 0;
  return head +
    '<div class="lr-prog"><div><b>' + ard(done) + '</b> من <b>' + ard(all.length) + '</b> فيديو</div><i class="bar"><i style="width:' + pc + '%"></i></i></div>' +
    (next ? '<div class="lr-next"><small>التالي عليك</small><b>' + esc(next[0].title_ar || next[0].title_zh || '') + '</b>' + (next[0].title_zh ? '<div class="zh" dir="ltr">' + esc(next[0].title_zh) + '</div>' : '') +
      '<div class="lr-meta">' + meta(next[0]) + '</div>' + (next[0].focus ? '<div class="lr-focus">🎯 ' + esc(next[0].focus) + '</div>' : '') +
      '<div class="dc-row"><a class="dc-btn gold" href="' + esc(url(next[0])) + '" target="_blank" rel="noopener">▶️ افتح الفيديو بكروم</a><button class="dc-btn" data-lrdone="' + esc(next[0].id) + '">✔ خلّصته</button></div></div>'
      : (all.length ? '<div class="lr-next done"><b>🏆 خلّصت المسار كامل!</b></div>' : '')) +
    (Array.isArray(LRP.method) && LRP.method.length ? '<div class="sh-how"><b>طريقة الجلسة</b><ol>' + LRP.method.map(m => '<li>' + esc(m) + '</li>').join('') + '</ol></div>' : '') +
    '<div class="lr-keys"><b>اختصارات Language Reactor</b><div>' + KEYS.map(k => '<span><kbd dir="ltr">' + k[0] + '</kbd>' + (k[1] ? '<kbd>' + k[1] + '</kbd>' : '') + '<em>' + k[2] + '</em></span>').join('') +
    '<span class="me"><kbd>📥</kbd><em>سوهان: احفظ الجملة بقاموسنا</em></span></div></div>' +
    '<details class="dc-box"><summary>📥 زر «سوهان» — يحفظ الجملة بقاموسنا</summary>' + bmlBox() + '</details>' +
    stages.map((s, si) => {
      const vs = all.filter(a => a[1] === si); if (!vs.length) return '';
      return '<h3 class="sh-h3">' + esc(s.title || ('المرحلة ' + ard(si + 1))) + (s.why ? '<small>' + esc(s.why) + '</small>' : '') + '</h3><div class="lr-list">' +
        vs.map(a => { const v = a[0], ok = !!ls.done[v.id]; n++;
          return '<div class="lr-v' + (ok ? ' ok' : '') + (next && next[0].id === v.id ? ' nx' : '') + '"><button class="lr-chk" data-lrdone="' + esc(v.id) + '" title="خلّصته">' + (ok ? '✔' : ard(n)) + '</button>' +
            '<div class="lr-tx"><b>' + esc(v.title_ar || v.title_zh || v.id) + '</b>' + (v.title_zh && v.title_ar ? '<div class="zh" dir="ltr">' + esc(v.title_zh) + '</div>' : '') +
            '<div class="lr-meta">' + meta(v) + '</div>' + (v.focus ? '<div class="lr-focus">🎯 ' + esc(v.focus) + '</div>' : '') + '</div>' +
            '<a class="lr-open" href="' + esc(url(v)) + '" target="_blank" rel="noopener" title="افتح بكروم">▶</a></div>'; }).join('') + '</div>';
    }).join('');
};

/* ═════════ الأحداث ═════════ */
function keepRender() { const y = window.scrollY; render(); window.scrollTo(0, y); }
const toast2 = m => { try { toast(m); } catch (e) {} };
function readForm() { return { zh: ($q('#dcZh') || {}).value || '', py: ($q('#dcPy') || {}).value || '', ar: ($q('#dcAr') || {}).value || '' }; }
function parseClip(t) {
  const ls = String(t || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean), r = { zh: '', py: '', ar: '' };
  ls.forEach(s => { if (!r.zh && CJ.test(s)) r.zh = s; else if (!r.ar && /[\u0600-\u06ff]/.test(s)) r.ar = s; else if (!r.py && /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(s)) r.py = s; });
  if (!r.zh && CJ.test(t)) r.zh = String(t).trim();
  return r;
}
let pyAuto = '';
async function autoPy(force) {
  const z = $q('#dcZh'), p = $q('#dcPy'); if (!z || !p || !CJ.test(z.value)) return;
  if (!force && p.value && p.value !== pyAuto) return;
  try { await lib('py'); let k = 0; while (!WORDS && k++ < 40) await new Promise(r => setTimeout(r, 50)); pyAuto = p.value = genPy(z.value.trim()); }
  catch (e) { if (force) toast2('❌ توليد البنيين يحتاج إنترنت — اكتبه بيدك'); }
}
let pyT = null;
document.addEventListener('input', e => {
  const t = e.target; if (!t || !t.id) return;
  if (t.id === 'dcZh') { clearTimeout(pyT); pyT = setTimeout(() => autoPy(false), 350); }
  if (t.id === 'dcQ') { D().set.q = t.value; save(); const y = window.scrollY, pos = t.selectionStart; render(); window.scrollTo(0, y); const q = $q('#dcQ'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e2) {} } }
});
document.addEventListener('change', async e => {
  if (e.target && e.target.id === 'dcFile') { const f = e.target.files && e.target.files[0]; if (!f) return; try { const n = mergeIn(await decode(await f.text())); keepRender(); toast2('✅ اندمج — ' + n + ' جملة جديدة'); } catch (err) { toast2('❌ الملف مو صحيح'); } }
});
document.addEventListener('click', async e => {
  const t = e.target;
  const bm = t.closest('[data-bml]'); if (bm) { e.preventDefault(); toast2('اسحب الزر لشريط الإشارات بكروم — يشتغل على صفحة يوتيوب، مو هنا'); return; }
  const lrd = t.closest('[data-lrdone]'); if (lrd) { const ls = LS(), id = lrd.dataset.lrdone; if (ls.done[id]) delete ls.done[id]; else ls.done[id] = new Date().toISOString().slice(0, 10); save(); keepRender(); return; }
  const b = t.closest('[data-dc]'); if (!b) { if (DEL && !t.closest('.dc-del')) { DEL = null; if (S.tab === 'dict') keepRender(); } return; }
  const k = b.dataset.dc, d = D(), id = b.dataset.id, it = id && d.items.find(x => x.id === id);
  if (k === 'more') { DCLIM += 60; render(); return; }
  if (k !== 'del' && DEL) DEL = null;
  if (k === 'say' && it) return speak(it.zh);
  if (k === 'slow' && it) return speak(it.zh, .6);
  if (k === 'shadow' && it) { const i = d.items.indexOf(it); if (window.BKSH && BKSH.openAt) BKSH.openAt('dict', i, 'shadow'); return; }
  if (k === 'practice') { if (window.BKSH && BKSH.openAt) BKSH.openAt('dict', 0, 'listen'); return; }
  if (k === 'tag' && it) { const v = b.dataset.t; it.tags = (it.tags || [])[0] === v ? [] : [v]; if (!it.tags.length) delete it.tags; save(); keepRender(); return; }
  if (k === 'del' && it) {
    if (DEL !== id) { DEL = id; keepRender(); return; }
    const i = d.items.indexOf(it); d.items.splice(i, 1); DEL = null;
    try { const sh = window.BK && BK.ST && BK.ST().sh; if (sh && sh.p && sh.p.dict) { const np = {}; Object.keys(sh.p.dict).forEach(j => { j = +j; if (j < i) np[j] = sh.p.dict[j]; else if (j > i) np[j - 1] = sh.p.dict[j]; }); sh.p.dict = np; } } catch (err) {}
    save(); bump(); keepRender(); toast2('🗑 انمسحت'); return;
  }
  if (k === 'edit' && it) { EDIT = id; keepRender(); const f = $q('#dcEAr'); if (f && !it.ar) f.focus(); return; }
  if (k === 'ecancel') { EDIT = null; keepRender(); return; }
  if (k === 'esave' && it) { it.py = str(($q('#dcEPy') || {}).value, 480); it.ar = str(($q('#dcEAr') || {}).value, 480); if (!it.py) delete it.py; EDIT = null; save(); bump(); keepRender(); if (!it.py) fillPy(it); toast2('💾 انحفظ'); return; }
  if (k === 'regen' && it) { try { await lib('py'); const p = $q('#dcEPy'); if (p) p.value = genPy(it.zh); } catch (err) { toast2('❌ يحتاج إنترنت'); } return; }
  if (k === 'src') { d.set.src = b.dataset.v; save(); keepRender(); return; }
  if (k === 'ftag') { d.set.tag = d.set.tag === b.dataset.v ? '' : b.dataset.v; save(); keepRender(); return; }
  if (k === 'hz') { d.set.hz = !d.set.hz; save(); keepRender(); return; }
  if (k === 'paste') {
    try { const txt = await navigator.clipboard.readText(); const r = parseClip(txt); if (!r.zh) { toast2('الحافظة ما بيها جملة صينية'); return; }
      $q('#dcZh').value = r.zh; if (r.ar) $q('#dcAr').value = r.ar; if (r.py) { $q('#dcPy').value = r.py; pyAuto = ''; } else autoPy(true); }
    catch (err) { toast2('ما گدرت أقرا الحافظة — الصق بيدك (Ctrl+V)'); } return;
  }
  if (k === 'genpy') { await autoPy(true); return; }
  if (k === 'save') {
    const f = readForm(); if (!CJ.test(f.zh)) { toast2('اكتب أو الصق جملة صينية أولاً'); return; }
    const nid = add({ zh: f.zh, py: f.py, ar: f.ar, src: 'manual' });
    if (!nid) { toast2('هالجملة موجودة من قبل ✓'); return; }
    FLASH = nid; pyAuto = ''; keepRender(); const box = $q('#dcAddBox'); if (box) box.open = true; toast2('✅ انضافت');
    const el = $q('#dc-' + nid); if (el) el.scrollIntoView({ block: 'center' }); setTimeout(() => { FLASH = null; }, 1500); return;
  }
  if (k === 'qr' || k === 'qrall') return showQR(k === 'qrall');
  if (k === 'qrnext' && XF) { XF.i = Math.min(XF.urls.length - 1, XF.i + 1); drawQR(); return; }
  if (k === 'qrprev' && XF) { XF.i = Math.max(0, XF.i - 1); drawQR(); return; }
  if (k === 'qrdone' && XF) { d.sent = Math.max(d.sent, XF.max); XF = null; save(); keepRender(); toast2('✓ تم — المرة الجاية ينتقل الجديد بس'); return; }
  if (k === 'copylink') { if (!d.items.length) { toast2('القاموس فارغ'); return; } try { const u = SELF + '#imp=' + await encode(d.items); await navigator.clipboard.writeText(u); toast2('⧉ انتسخ — أرسله لنفسك بتلگرام وافتحه بالآيفون'); } catch (err) { toast2('❌ ما گدرت أنسخ'); } return; }
  if (k === 'file') { if (!d.items.length) { toast2('القاموس فارغ'); return; } try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([SELF + '#imp=' + await encode(d.items)], { type: 'text/plain' })); a.download = 'قاموس_الجمل_' + new Date().toISOString().slice(0, 10) + '.txt'; a.click(); toast2('⬇️ انحفظ الملف'); } catch (err) { toast2('❌ يحتاج إنترنت أول مرة'); } return; }
  if (k === 'imp') { const v = ($q('#dcImp') || {}).value || ''; if (!v.trim()) { toast2('الصق الرابط أو الكود أولاً'); return; } try { const n = mergeIn(await decode(v)); keepRender(); toast2('✅ اندمج — ' + n + ' جملة جديدة'); } catch (err) { toast2('❌ الكود مو صحيح'); } return; }
  if (k === 'copybml') { try { await navigator.clipboard.writeText('javascript:' + bmlCode().replace(/\n\s*/g, ' ')); toast2('⧉ انتسخ — الصقه بخانة الرابط'); } catch (err) { toast2('❌ ما گدرت أنسخ'); } return; }
  if (k === 'keepopen') { if (LAST_CAP) { clearTimeout(LAST_CAP.tm); LAST_CAP.pop = 0; } keepRender(); return; }
});

/* ═════════ استقبال الجمل (#cap=) والنقل (#imp=) ═════════ */
function clearHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { location.hash = ''; } }
function capture(o) {
  // اقرا آخر نسخة محفوظة (لو مفتوح تبويب ثاني) وادمج الجملة بيها حتى ما ينمسح شي
  try { const cur = JSON.parse(localStorage.getItem(KEY) || 'null'); if (cur && cur.dict && Array.isArray(cur.dict.items)) { const mine = D(); cur.dict.items.forEach(x => { if (!mine.items.some(y => y.id === x.id || key(y.zh) === key(x.zh))) mine.items.push(x); }); mine.n = Math.max(mine.n, cur.dict.n || 0); } } catch (e) {}
  const c = clean(Object.assign({}, o, { src: 'lr' }));
  if (!c) return { bad: 1 };
  const d = D(), it = addTo(d, c); bump();
  const ex = it || d.items.find(x => key(x.zh) === key(c.zh));
  if (it && !it.py) fillPy(it);
  flush(); return { it, ex, pos: d.items.indexOf(ex) + 1 };
}
async function onHash() {
  const h = location.hash || '';
  if (h.startsWith('#cap=')) {
    let o = null; try { o = JSON.parse(decodeURIComponent(h.slice(5))); } catch (e) {}
    clearHash();
    const r = o ? capture(o) : { bad: 1 };
    S.tab = 'dict'; const d = D(); d.set.src = 'all'; d.set.tag = ''; d.set.q = ''; save();
    if (r.bad) { render(); toast2('❌ ما وصلت جملة صحيحة'); return; }
    FLASH = r.ex.id; if (LAST_CAP) clearTimeout(LAST_CAP.tm);
    LAST_CAP = { pos: r.pos, pop: o.pop && window.opener !== null ? 1 : 0 };
    render(); const el = $q('#dc-' + r.ex.id); if (el) el.scrollIntoView({ block: 'center' });
    toast2(r.it ? '✅ انحفظت' : '✓ موجودة من قبل');
    if (LAST_CAP.pop) LAST_CAP.tm = setTimeout(() => { flush(); try { window.close(); } catch (e) {} }, 2600);
    else { const lc = LAST_CAP; lc.tm = setTimeout(() => { if (LAST_CAP === lc) { LAST_CAP = null; if (S.tab === 'dict') keepRender(); } }, 7000); }
    setTimeout(() => { FLASH = null; }, 2000);
    return;
  }
  if (h.startsWith('#imp=')) {
    const code = h.slice(5); clearHash(); S.tab = 'dict'; save();
    try { const n = mergeIn(await decode(code)); render(); toast2('✅ انضافت ' + n + ' جملة لقاموسك'); }
    catch (e) { render(); toast2('❌ رابط النقل مو صحيح أو يحتاج إنترنت'); }
  }
}
window.addEventListener('hashchange', onHash);
setTimeout(onHash, 0);
/* تبويب ثاني حفظ جملة؟ ادمجها هنا حتى ما تنمسح بالحفظ الجاي */
window.addEventListener('storage', e => {
  if (e.key !== KEY || !e.newValue) return;
  try { const o = JSON.parse(e.newValue); if (!o || !o.dict || !Array.isArray(o.dict.items)) return; const d = D(); let n = 0;
    o.dict.items.forEach(x => { if (!d.items.some(y => y.id === x.id || key(y.zh) === key(x.zh))) { d.items.push(x); n++; } });
    d.n = Math.max(d.n, o.dict.n || 0);
    if (n) { d.items.sort((a, b) => (a.ts || 0) - (b.ts || 0)); bump(); save(); if (S.tab === 'dict' || S.tab === 'shadow') keepRender(); toast2('📥 وصلت ' + n + ' جملة جديدة'); }
  } catch (err) {}
});

window.BKDICT = { add, list, open() { go('dict'); }, tk, ver: () => ver, genPy, _bml: bmlCode, _split: splitPart, _x: { encode, decode, mergeIn } };
})();
