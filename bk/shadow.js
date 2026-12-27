/* ═══════════ 🎙️ استوديو الشادونگ ═══════════
   اسمع ← ردّد ← قارن صوتك ← إملاء بالبنيين ← املأ الفراغ. بنيين + ترجمة (الحروف مخفية افتراضياً)،
   وملاحظات «وين تستخدمها» للأفعال المهمة. التقدّم ينحفظ بـ S.bk.sh ولا يمس تقدّم الدروس. */
(function () {
'use strict';
if (typeof V === 'undefined') return;
const K = new Proxy({}, { get: (_, k) => window.BK && window.BK[k] }), $q = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const today = () => new Date().toISOString().slice(0, 10);
const fsH = s => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<span class="w">$1</span>').replace(/\{(.+?)\}/g, '<em>$1</em>');
let SD = null; fetch('bk/shadow.json').then(r => r.json()).then(d => { SD = d; if (S.tab === 'shadow') render(); }).catch(() => {});
const ST = () => { const b = K.ST ? K.ST() : (S.bk = S.bk || {}); b.sh = b.sh || {}; const s = b.sh; s.p = s.p || {}; s.set = Object.assign({ hz: false, fs: true, ar: true, rate: 1 }, s.set || {}); s.mode = s.mode || 'listen'; return s; };
/* ── درس «📒 قاموسي»: يتبني من الجمل المحفوظة (بنيين + معنى + ملاحظات «وين تستخدمها» للأفعال المهمة) ── */
const EXCL = { '在': ['现在', '在于', '正在', '实在', '存在'], '会': ['开会', '会议', '一会儿', '机会', '社会', '会计'], '再': ['再见'], '要': ['重要', '需要', '主要', '要是', '只要'], '想': ['想法', '理想'], '有': ['没有', '有点', '有些', '有的'], '还': ['还是'], '别': ['别人', '特别', '分别', '区别', '告别'], '开': ['开始', '开会', '离开', '开心'], '关': ['关系', '没关系', '关心', '关于'], '几': ['几乎'], '来': ['起来', '后来', '原来', '出来', '回来', '未来'], '能': ['可能', '能力'], '了': ['了解', '为了', '除了'], '吧': ['酒吧'], '去': ['过去', '去年'], '一下': ['一下子'], '等': ['等等'], '让': [], '给': [], '拿': [] };
function notesFor(zh) {
  if (!SD || !SD.notes) return [];
  const idx = SD.notes.map((n, i) => i).sort((a, b) => SD.notes[b].k.length - SD.notes[a].k.length), used = new Array(zh.length).fill(false), hit = [];
  for (const i of idx) {
    if (hit.length >= 2) break; const k = SD.notes[i].k; let p = zh.indexOf(k);
    while (p >= 0) {
      const ex = (EXCL[k] || []).some(w => { const o = w.indexOf(k); return o >= 0 && zh.substr(p - o, w.length) === w; });
      if (!ex && !used.slice(p, p + k.length).some(Boolean)) { for (let j = p; j < p + k.length; j++) used[j] = true; hit.push([p, i]); break; }
      p = zh.indexOf(k, p + 1);
    }
  }
  return hit.sort((a, b) => a[0] - b[0]).map(h => h[1]);
}
let DLc = null;
function DL() {
  const B = window.BKDICT, v = B ? B.ver() : 0, items = B ? B.list() : [];
  const sig = v + ':' + items.length + ':' + items.map(x => (x.py || '').length).join(',');
  if (DLc && DLc.sig === sig) return DLc.l;
  const l = { id: 'dict', g: 'dict', t: '📒 قاموسي', sub: 'جملك المحفوظة', lines: items.map(x => { const t = x.py && B.tk(x.py, x.zh); const o = { zh: x.zh, py: x.py || x.zh, ar: x.ar || '', n: notesFor(x.zh) }; if (t) o.tk = t; return o; }) };
  DLc = { sig, l }; return l;
}
const L = () => { const c = ST().cur; if (c === 'dict') return DL(); return SD && SD.lessons.find(l => l.id === c); };
const prog = (id, i) => { const p = ST().p; p[id] = p[id] || {}; return (p[id][i] = p[id][i] || {}); };
const pct = l => { const p = ST().p[l.id] || {}; return Math.round(100 * l.lines.filter((x, i) => p[i] && p[i].s).length / l.lines.length); };
const FACES = new Set(['chen', 'li', 'lin', 'mgr', 'suhan', 'wang', 'zhang']);
const WHO = { suhan: 'سوهان', li: 'المهندس لي', zhang: 'لاو جانغ', wang: 'شياو وانغ', mgr: 'المدير', chen: 'شياو تشن', lin: 'السيد لين' };

/* ── الصوت ── */
const AU = new Audio(); AU.preload = 'auto';
let playing = false, seqOn = false, stopReq = false;
function clipUrl(zh) { if (!K.fnv) return null; const h = K.fnv(zh); return K.CLIPS && K.CLIPS.has && K.CLIPS.has(h) ? 'bk/a/' + h + '.mp3' : null; }
function play(zh, rate) {
  return new Promise(res => {
    const u = clipUrl(zh);
    if (!u) { try { speechSynthesis.cancel(); const r0 = rate || ST().set.rate || 1, t = new SpeechSynthesisUtterance(zh), t0 = performance.now(); let fin = false;
        const end = () => { if (fin) return; fin = true; res(Math.max(1.2, (performance.now() - t0) / 1000)); };
        t.lang = 'zh-CN'; t.rate = r0 * .85; try { if (typeof VOICE !== 'undefined' && VOICE) t.voice = VOICE; } catch (e) {}
        t.onend = end; t.onerror = end; speechSynthesis.speak(t); setTimeout(end, (normZh(zh).length * .38 / r0 + 1) * 1000 + 2500); } catch (e) { res(1.5); } return; }
    AU.onended = () => res(AU.duration || 1.5); AU.onerror = () => res(1.5);
    AU.src = u; AU.playbackRate = rate || ST().set.rate || 1; AU.play().catch(() => res(1.5));
  });
}
function stopAudio() { stopReq = true; seqOn = false; try { AU.pause(); } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} if (rec && rec.state === 'recording') rec.stop(); releaseMic(); }
function beep() { try { const C = window.__shAC = window.__shAC || new (window.AudioContext || window.webkitAudioContext)(); const o = C.createOscillator(), g = C.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.12, C.currentTime); g.gain.exponentialRampToValueAtTime(.0001, C.currentTime + .15); o.connect(g).connect(C.destination); o.start(); o.stop(C.currentTime + .16); } catch (e) {} }
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ── التسجيل (مضبوط للآيفون: المايك ينفتح بعد الصوت الأصلي وينسد بعد التسجيل) ── */
let stream = null, rec = null, mine = {};
const MT = (() => { if (!window.MediaRecorder) return null; for (const t of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/aac']) { try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t; } catch (e) {} } return ''; })();
async function getMic() { if (stream && stream.getAudioTracks().some(t => t.readyState === 'live')) return stream; stream = await navigator.mediaDevices.getUserMedia({ audio: true }); return stream; }
function releaseMic() { if (stream) { stream.getTracks().forEach(t => { try { t.stop(); } catch (e) {} }); stream = null; } }
function say2(msg) { const r = $q('#shRes'); if (r) r.innerHTML = msg; }
async function record(sec, idx) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { say2('❌ هذا المتصفح ما يدعم التسجيل. افتح الرابط بسفاري وحدّث نظام الآيفون.'); return null; }
  let s; try { s = await getMic(); } catch (e) { say2('🎤 المايك مسدود. روح: الإعدادات ← تطبيقات ← سفاري ← المايكروفون ← «سماح»، وبعدين أعد المحاولة.'); return null; }
  return new Promise(res => {
    const chunks = []; let r;
    try { r = MT ? new MediaRecorder(s, { mimeType: MT }) : new MediaRecorder(s); } catch (e) { try { r = new MediaRecorder(s); } catch (e2) { releaseMic(); say2('❌ التسجيل ما اشتغل (' + esc(e2.name || '') + ').'); res(null); return; } }
    rec = r;
    r.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    r.onstop = () => { releaseMic(); if (!chunks.length) { say2('❌ ما انسجّل صوت. قرّب الموبايل وجرّب مرة ثانية.'); res(null); return; }
      const bl = new Blob(chunks, { type: r.mimeType || MT || 'audio/mp4' }); if (mine[idx]) URL.revokeObjectURL(mine[idx]); mine[idx] = URL.createObjectURL(bl); res(mine[idx]); };
    try { r.start(200); } catch (e) { releaseMic(); say2('❌ ما گدرت أبدي التسجيل (' + esc(e.name || '') + ').'); res(null); return; }
    recUI(idx, sec); say2('🔴 <b>ردّدها هسه!</b> دا أسجّل…');
    setTimeout(() => { if (r.state === 'recording') r.stop(); }, sec * 1000);
  });
}
function recUI(idx, sec) { const b = $q('#shRecBar'); if (!b) return; b.style.transition = 'none'; b.style.width = '0%'; void b.offsetWidth; b.style.transition = 'width ' + sec + 's linear'; b.style.width = '100%'; }
/* نفس مشغّل الصوت اللي اشتغل بلمستك، حتى الآيفون ما يمنعه */
function playMine(idx) { return new Promise(res => { if (!mine[idx]) { res(); return; } AU.onended = res; AU.onerror = () => { say2('❌ ما گدرت أشغّل التسجيل.'); res(); }; AU.src = mine[idx]; AU.playbackRate = 1; AU.play().catch(() => { say2('▶️ اضغط «صوتي» حتى تسمع تسجيلك.'); res(); }); }); }
function enableMine() { document.querySelectorAll('[data-sha="mine"],[data-sha="cmp"]').forEach(b => b.disabled = false); }

/* ── التقييم الآلي (التعرّف على الكلام بالمتصفح) ── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const NUMZ = '零一二三四五六七八九';
const normZh = s => String(s).replace(/\d/g, d => NUMZ[d]).replace(/两/g, '二').replace(/[^\u4e00-\u9fff]/g, '');
function lcsMask(a, b) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const ok = new Array(n).fill(false); let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { ok[i] = true; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  return ok;
}
function recognize() {
  return new Promise(res => {
    if (!SR) { res(null); return; }
    let done = false; const r = new SR(); r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = e => { done = true; const alts = []; for (let k = 0; k < e.results[0].length; k++) alts.push(e.results[0][k].transcript); res(alts); };
    r.onerror = e => { if (!done) { done = true; res({ err: e.error }); } };
    r.onend = () => { if (!done) { done = true; res([]); } };
    try { r.start(); } catch (e) { res({ err: 'start' }); }
    setTimeout(() => { try { r.stop(); } catch (e) {} }, 7000);
  });
}
const NAMES = ['苏涵', '王经理', '林先生', '李工', '老张', '小王', '小陈', '小徐', '老刘', '小李', '老王'];
function scoreLine(x, alts) {
  const tgt = normZh(x.zh), skip = new Array(tgt.length).fill(false);
  NAMES.forEach(n => { let k = tgt.indexOf(n); while (k >= 0) { for (let j = k; j < k + n.length; j++) skip[j] = true; k = tgt.indexOf(n, k + 1); } });
  let best = { s: -1, ok: [] };
  (alts || []).forEach(a => { const heard = normZh(a); let ok = lcsMask(tgt, heard); ok = ok.map((v, j) => v || skip[j]); const cnt = tgt.length - skip.filter(Boolean).length || 1;
    const s = ok.filter((v, j) => v && !skip[j]).length / cnt; if (s > best.s) best = { s, ok, heard: a }; });
  return best;
}
const WRX = /[A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜüÀ-ž']+/g;
function weave(py, f) { let out = '', pos = 0, k = 0; py.replace(WRX, (m, idx) => { out += esc(py.slice(pos, idx)) + f(k, m); pos = idx + m.length; k++; return m; }); return out + esc(py.slice(pos)); }
function paintTokens(x, ok, cls) {
  if (!x.tk) return esc(x.py);
  return weave(x.py, (k, m) => { const t = x.tk[k]; if (!t) return esc(m); const good = ok ? ok.slice(t[2], t[3]).every(Boolean) : null; return '<span class="sh-w' + (good === null ? '' : good ? ' ok' : ' bad') + (cls || '') + '">' + esc(m) + '</span>'; });
}
/* ── الإملاء بالبنيين ── */
const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ü|v/g, 'u').replace(/[^a-z]/g, '');
function dictMask(x, input) {
  const syl = [], own = []; (x.tk || []).forEach((t, wi) => t[1].forEach(p => { syl.push(p); own.push(wi); }));
  const tgt = syl.join(''), inp = strip(input), ok = lcsMask(tgt, inp);
  let pos = 0; const sylOk = syl.map(p => { const r = ok.slice(pos, pos + p.length).every(Boolean); pos += p.length; return r; });
  const wordOk = (x.tk || []).map((t, wi) => sylOk.filter((v, k) => own[k] === wi).every(Boolean));
  return { wordOk, score: sylOk.filter(Boolean).length / (sylOk.length || 1) };
}

/* ── الواجهة ── */
function lineCard(l, x, i, cur) {
  const s = ST().set, p = (ST().p[l.id] || {})[i] || {}, mode = ST().mode, isCur = i === cur;
  const hidePy = isCur && (mode === 'dict' || (mode === 'shadow' && s.blind && !p._rev));
  const face = x.w && FACES.has(x.w) ? '<img src="bk/faces/' + x.w + '.jpg" alt="">' : '<span>' + (x.w ? esc((WHO[x.w] || x.w)[0]) : ard(i + 1)) + '</span>';
  const badges = (x.n || []).map(k => '<button class="sh-nb" data-shnote="' + i + ':' + k + '">💡 <b dir="ltr">' + esc(SD.notes[k].py) + '</b> ' + esc(SD.notes[k].m.split(' / ')[0]) + '</button>').join('');
  let body = '';
  if (hidePy) body = '<div class="sh-py sh-hid">' + (mode === 'dict' ? '✍️ اسمع واكتب بالبنيين' : '🙈 مخفي — اسمع وردّد بدون ما تشوف') + '</div>';
  else if (mode === 'fill' && isCur && x.tk && x.tk.length > 2) { const b = blankOf(x); body = '<div class="sh-py">' + weave(x.py, (k, m) => k === b ? '<span class="sh-blank">' + (p._fillOk ? esc(m) : '＿＿＿') + '</span>' : esc(m)) + '</div>'; }
  else body = '<div class="sh-py" id="shPy' + i + '">' + (x.tk ? paintTokens(x, p._ok) : esc(x.py)) + '</div>';
  return '<div class="sh-line' + (isCur ? ' cur' : '') + (p.s ? ' did' : '') + '" data-shline="' + i + '" id="shL' + i + '">' +
    '<div class="sh-av">' + face + '</div><div class="sh-tx">' + body +
    (s.fs && x.f && !hidePy ? '<div class="sh-fs">' + fsH(x.f) + '</div>' : '') + (s.hz && !hidePy ? '<div class="sh-hz">' + esc(x.zh) + '</div>' : '') +
    (s.ar && !(isCur && (mode === 'dict' || mode === 'fill') && !p._rev) ? '<div class="sh-ar">' + esc(x.ar) + '</div>' : '') +
    (badges ? '<div class="sh-nbs">' + badges + '</div>' : '') + '<div class="sh-note" id="shN' + i + '"></div>' +
    (isCur ? panel(l, x, i, p) : '') + '</div>' + (p.s ? '<i class="sh-tick" title="ردّدتها">✓</i>' : '') + '</div>';
}
function blankOf(x) {
  const hz = [...x.zh].filter(c => /[\u4e00-\u9fff]/.test(c)), keys = (x.n || []).map(n => SD.notes[n].k);
  let b = -1, bl = -1;
  x.tk.forEach((t, k) => { const h = hz.slice(t[2], t[3]).join(''); let sc = t[1].length * 2 + (k > 0 ? 1 : 0) - (/^[A-ZĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙ]/.test(t[0]) && k > 0 ? 5 : 0); if (keys.some(q => h.includes(q) || q.includes(h) && h.length > 1)) sc += 6; if (['ma', 'ne', 'ba', 'a', 'le'].includes(t[1].join(''))) sc -= 3; if (sc > bl) { bl = sc; b = k; } });
  return b < 0 ? 0 : b;
}
function panel(l, x, i, p) {
  const m = ST().mode;
  if (m === 'listen') return '';
  if (m === 'shadow') return '<div class="sh-pan"><div class="sh-steps"><button data-sha="native">🔊 اسمع</button><button class="rec" data-sha="rec">🎤 ردّد وسجّل</button><button data-sha="mine"' + (mine[i] ? '' : ' disabled') + '>▶️ صوتي</button><button data-sha="cmp"' + (mine[i] ? '' : ' disabled') + '>🔁 قارن</button></div>' +
    '<div class="sh-recbar"><i id="shRecBar"></i></div>' + (SR ? '<button class="sh-ai" data-sha="ai">🤖 قيّم نطقي بالذكاء الاصطناعي</button>' : '') +
    '<div class="sh-res" id="shRes">' + (p.b != null ? 'أحسن نتيجة: <b>' + ard(Math.round(p.b * 100)) + '٪</b>' : 'اسمع الجملة، ردّدها بنفس اللحن، وقارن صوتك.') + '</div>' +
    '<div class="sh-nav"><button data-sha="prev">⏮</button><button data-sha="next" class="go">التالية ⏭</button></div></div>';
  if (m === 'dict') return '<div class="sh-pan"><div class="sh-steps"><button data-sha="native">🔊 اسمع</button><button data-sha="slow">🐢 أبطأ</button></div><input id="shIn" class="sh-in" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="wo qu cangku… (بدون نغمات عادي)"><div class="sh-res" id="shRes"></div><div class="sh-nav"><button data-sha="reveal">👁 اكشف</button><button data-sha="check" class="go">✓ تحقّق</button></div></div>';
  if (m === 'fill') {
    if (!x.tk || x.tk.length < 3) return '<div class="sh-pan"><div class="sh-res">هالجملة قصيرة، عدّيها.</div><div class="sh-nav"><button data-sha="next" class="go">التالية ⏭</button></div></div>';
    const b = blankOf(x), right = x.tk[b][0], pool = [];
    l.lines.forEach(y => (y.tk || []).forEach(t => { if (t[0].toLowerCase() !== right.toLowerCase() && t[1].length >= x.tk[b][1].length && !pool.includes(t[0])) pool.push(t[0]); }));
    const opts = shuffle([right].concat(shuffle(pool).slice(0, 2)));
    return '<div class="sh-pan"><div class="sh-steps"><button data-sha="native">🔊 اسمع</button></div><div class="sh-chips">' + opts.map(o => '<button data-shfill="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div><div class="sh-res" id="shRes"></div><div class="sh-nav"><button data-sha="next" class="go">التالية ⏭</button></div></div>';
  }
  return '';
}
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function library() {
  const s = ST(), all = SD.lessons, td = today();
  const doneToday = Object.values(s.p).reduce((a, l) => a + Object.values(l).filter(x => x.d === td).length, 0);
  const last = all.find(l => l.id === s.last);
  const card = l => { const p = pct(l); return '<button class="sh-card" data-shopen="' + l.id + '">' + (l.g === 'book' && l.img ? '<img src="' + esc(l.img) + '" alt="" onerror="this.remove()">' : '<b class="em">' + (l.em || '🎧') + '</b>') +
    '<div><b>' + (l.g === 'book' ? 'الحلقة ' + ard(l.no) + ' · ' : '') + esc(l.t) + '</b><small>' + esc(l.sub || '') + ' · ' + ard(l.lines.length) + ' جملة</small><i class="bar"><i style="width:' + p + '%"></i></i></div><span class="pc">' + ard(p) + '٪</span></button>'; };
  const sec = (g, t, d) => '<h3 class="sh-h3">' + t + '<small>' + d + '</small></h3><div class="sh-grid">' + all.filter(l => l.g === g).map(card).join('') + '</div>';
  return '<div class="sh-hero"><div class="sh-hero-in"><b>🎙️ استوديو الشادونگ</b><span>اسمع الجملة، ردّدها بنفس اللحن والسرعة، وقارن صوتك بالأصل. بعدها إملاء بالبنيين وتمرين الفراغ.</span>' +
    '<div class="sh-stats"><span><b>' + ard(doneToday) + '</b> جملة اليوم</span><span><b>' + ard(Object.values(s.p).reduce((a, l) => a + Object.values(l).filter(x => x.s).length, 0)) + '</b> جملة ردّدتها</span></div></div>' +
    (last ? '<button class="sh-cont" data-shopen="' + last.id + '">كمّل: ' + esc(last.t) + ' ◀</button>' : '') + '</div>' +
    entries() + '<div class="sh-how"><b>شلون تتمرّن؟</b><ol><li><b>📖 استماع:</b> شغّل الحوار كامل واقرا الترجمة.</li><li><b>🎙️ شادونگ:</b> جملة جملة: اسمع ← ردّد وسجّل ← قارن صوتك. كرّر لحد ما يطابق.</li><li><b>✍️ إملاء:</b> اسمع واكتب بالبنيين بدون ما تشوف.</li><li><b>🧩 فراغ:</b> اختار الكلمة الناقصة.</li></ol></div>' +
    sec('book', '📚 حلقات الكتاب', 'نفس حوارات الدروس — ابدأ بيها') + sec('dlg', '🏗️ حوارات الموقع', 'مواقف قصيرة من الحزم') + sec('sent', '🗂️ جمل الحزم', 'جمل منفردة للتكرار السريع');
}
function entries() {
  const n = window.BKDICT ? BKDICT.list().length : 0;
  return '<div class="sh-ent"><div class="sh-dent"><div class="hd"><b class="em">📒</b><div><b>قاموسي · ' + ard(n) + ' جملة</b><small>' + (n ? 'جملك المحفوظة من الفيديوهات والقالب — تمرّن عليها هنا' : 'احفظ جمل من Language Reactor أو قالب الجملة') + '</small></div></div>' +
    '<div class="act">' + (n ? '<button class="go" data-shopen="dict">🎙️ تمرّن عليها</button>' : '') + '<button data-tab="dict">📒 افتح القاموس</button></div></div>' +
    '<button class="sh-card" data-tab="lr"><b class="em">🎧</b><div><b>مسار الاستماع</b><small>فيديوهات Language Reactor بالترتيب + زر الحفظ «📥 سوهان»</small></div><span class="pc">◀</span></button></div>';
}
function player(l) {
  const s = ST(), cur = s.i || 0, m = s.mode, p = pct(l);
  const tabs = [['listen', '📖', 'استماع'], ['shadow', '🎙️', 'شادونگ'], ['dict', '✍️', 'إملاء'], ['fill', '🧩', 'فراغ']];
  return '<div class="sh-top"><button class="sh-back" data-shback="1">→</button><div class="sh-tt"><b>' + (l.g === 'book' ? 'الحلقة ' + ard(l.no) + ' · ' : '') + esc(l.t) + '</b><small>' + ard(l.lines.length) + ' جملة · ردّدت ' + ard(p) + '٪</small></div>' +
    '<button class="sh-play" data-sha="playall">' + (seqOn ? '⏸' : '▶') + '</button></div>' +
    '<div class="sh-tabs">' + tabs.map(t => '<button class="' + (m === t[0] ? 'on' : '') + '" data-shmode="' + t[0] + '"><b>' + t[1] + '</b>' + t[2] + '</button>').join('') + '</div>' +
    '<div class="sh-opts"><button class="' + (s.rate === .7 ? 'on' : '') + '" data-shrate=".7">٠٫٧×</button><button class="' + (s.rate === .85 ? 'on' : '') + '" data-shrate=".85">٠٫٨٥×</button><button class="' + (s.rate === 1 ? 'on' : '') + '" data-shrate="1">١×</button>' +
    '<span class="sp"></span><button class="' + (s.ar ? 'on' : '') + '" data-shset="ar">عربي</button><button class="' + (s.fs ? 'on' : '') + '" data-shset="fs">لفظ</button><button class="' + (s.hz ? 'on' : '') + '" data-shset="hz">汉字</button>' + (m === 'shadow' ? '<button class="' + (s.blind ? 'on' : '') + '" data-shset="blind">🙈</button>' : '') + (m === 'shadow' ? '<button class="' + (s.loop ? 'on' : '') + '" data-shset="loop" title="وضع اليدين الحرّة">🎧 تلقائي</button>' : '') + '</div>' +
    '<div class="sh-list">' + l.lines.map((x, i) => lineCard(l, x, i, m === 'listen' && !seqOn && s.i == null ? -1 : cur)).join('') + '</div>' +
    (m === 'shadow' && s.loop ? '<div class="note" style="margin-top:10px">🎧 <b>الوضع التلقائي:</b> اضغط ▶ فوق: يسمّعك الجملة، يرن، تردّدها وهو يسجّل، يسمّعك صوتك، وينتقل للي بعدها. مناسب وأنت تمشي بالموقع.</div>' : '');
}
V.shadow = () => {
  if (!SD) return '<div class="note">⏳ تحميل الاستوديو…</div>';
  const l = L();
  if (l && l.id === 'dict') { const s = ST(); if (!l.lines.length) { s.cur = null; return library(); } if (s.i != null && s.i >= l.lines.length) s.i = l.lines.length - 1; }
  return l ? player(l) : library();
};
function rerender(keepScroll) { const y = window.scrollY; render(); if (keepScroll) window.scrollTo(0, y); }
function focusCur(smooth) { const el = $q('#shL' + (ST().i || 0)); if (el) el.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' }); }
function setCur(i) { const s = ST(), l = L(); s.i = Math.max(0, Math.min(l.lines.length - 1, i)); const p = prog(l.id, s.i); delete p._ok; delete p._rev; delete p._fillOk; save(); rerender(true); focusCur(true); }
function markShadow(l, i, score) { const p = prog(l.id, i); p.s = (p.s || 0) + 1; p.d = today(); if (score != null) p.b = Math.max(p.b || 0, score); ST().last = l.id; save(); }

/* ── التشغيل المتتابع (استماع / تلقائي) ── */
async function playAll() {
  const l = L(); if (!l) return; if (seqOn) { stopAudio(); rerender(true); return; }
  seqOn = true; stopReq = false; const s = ST(); if (s.i == null) s.i = 0; rerender(true);
  for (let i = s.i; i < l.lines.length && !stopReq; i++) {
    s.i = i; document.querySelectorAll('.sh-line.cur').forEach(e => e.classList.remove('cur')); const el = $q('#shL' + i); if (el) { el.classList.add('cur'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    const dur = await play(l.lines[i].zh); if (stopReq) break;
    if (s.mode === 'shadow' && s.loop) { await wait(250); beep(); const u = await record(Math.min(9, dur * 1.5 + 1), i); if (stopReq) break; if (u) { markShadow(l, i); await wait(200); await playMine(i); } await wait(400); }
    else await wait(s.mode === 'listen' ? 700 : 400);
  }
  seqOn = false; save(); rerender(true);
}

/* ── الأحداث ── */
document.addEventListener('click', async e => {
  const t = e.target;
  const op = t.closest('[data-shopen]'); if (op) { const s = ST(); s.cur = op.dataset.shopen; s.i = null; s.last = s.cur; save(); S.tab = 'shadow'; render(); window.scrollTo(0, 0); return; }
  if (!SD || S.tab !== 'shadow') return;
  if (t.closest('[data-shback]')) { stopAudio(); ST().cur = null; save(); render(); window.scrollTo(0, 0); return; }
  const md = t.closest('[data-shmode]'); if (md) { stopAudio(); const s = ST(); s.mode = md.dataset.shmode; if (s.i == null) s.i = 0; save(); rerender(true); if (s.mode !== 'listen') { focusCur(false); if (s.mode !== 'shadow') play(L().lines[s.i].zh); } return; }
  const rt = t.closest('[data-shrate]'); if (rt) { ST().set.rate = +rt.dataset.shrate; save(); rerender(true); return; }
  const st = t.closest('[data-shset]'); if (st) { const k = st.dataset.shset, s = ST(); if (k === 'loop' || k === 'blind') s[k] = !s[k]; else s.set[k] = !s.set[k]; if (k === 'blind') s.set.blind = s.blind; save(); rerender(true); return; }
  const nb = t.closest('[data-shnote]'); if (nb) { e.stopPropagation(); const [i, k] = nb.dataset.shnote.split(':').map(Number), N = SD.notes[k], box = $q('#shN' + i);
    if (box.dataset.k == k && box.innerHTML) { box.innerHTML = ''; box.dataset.k = ''; return; }
    box.dataset.k = k; const ss = ST().set;
    box.innerHTML = '<div class="sh-nt"><div class="nh"><span class="np" dir="ltr">' + esc(N.py) + '</span><span class="nz">' + esc(N.k) + '</span><span class="nm">' + esc(N.m) + '</span></div>' +
      '<div class="nu"><b>📍 متى تستخدمها؟</b><span>' + esc(N.use) + '</span></div><div class="nl">أمثلة — اضغط تسمع:</div>' +
      N.ex.map((e2, j) => '<button class="nx" data-shex="' + k + ':' + j + '"><i>🔊</i><div><div class="p" dir="ltr">' + esc(e2.py) + '</div>' + (ss.fs && e2.f ? '<div class="f">' + fsH(e2.f) + '</div>' : '') + (ss.hz ? '<div class="z" dir="ltr">' + esc(e2.zh) + '</div>' : '') + '<div class="a">' + esc(e2.ar) + '</div></div></button>').join('') + '</div>'; return; }
  const ex = t.closest('[data-shex]'); if (ex) { const [k, j] = ex.dataset.shex.split(':').map(Number), e2 = SD.notes[k] && SD.notes[k].ex[j]; if (e2) { ex.classList.add('on'); await play(e2.zh); ex.classList.remove('on'); } return; }
  const fl = t.closest('[data-shfill]'); if (fl) { const l = L(), i = ST().i || 0, x = l.lines[i], b = blankOf(x), ok = fl.dataset.shfill.toLowerCase() === x.tk[b][0].toLowerCase(), p = prog(l.id, i);
    fl.classList.add(ok ? 'ok' : 'bad'); if (ok) { p._fillOk = 1; p._rev = 1; p.fl = (p.fl || 0) + 1; p.d = p.d || today(); save(); play(x.zh); setTimeout(() => rerender(true), 650); } else { const r = $q('#shRes'); if (r) r.innerHTML = '❌ مو هاي. اسمعها مرة ثانية.'; } return; }
  const a = t.closest('[data-sha]'); if (a) {
    const l = L(), s = ST(), i = s.i || 0, x = l.lines[i], k = a.dataset.sha;
    if (k === 'playall') return playAll();
    if (k === 'next') return setCur(i + 1); if (k === 'prev') return setCur(i - 1);
    if (k === 'native') { await play(x.zh); return; } if (k === 'slow') { await play(x.zh, .65); return; }
    if (k === 'rec') { if (a.classList.contains('on')) return; a.classList.add('on'); say2('🔊 اسمع الأصل…');
      const dur = await play(x.zh); await wait(250); beep();
      const u = await record(Math.min(9, dur * 1.5 + 1), i); a.classList.remove('on');
      if (u) { markShadow(l, i); prog(l.id, i)._rev = 1; save(); enableMine(); say2('▶️ هذا صوتك…'); await wait(150); await playMine(i);
        say2('✓ انحفظ تسجيلك. اضغط <b>🔁 قارن</b> تسمع الأصل وبعده صوتك' + (SR ? '، أو <b>🤖 قيّم نطقي</b>.' : '.')); }
      return; }
    if (k === 'mine') { say2('▶️ صوتك'); return playMine(i); }
    if (k === 'cmp') { say2('🔊 الأصل…'); await play(x.zh); await wait(300); say2('▶️ وهذا صوتك…'); await playMine(i); say2('عيد التسجيل لحد ما يطابق اللحن.'); return; }
    if (k === 'ai') { releaseMic(); const r = $q('#shRes'); r.innerHTML = '🎙️ گولها هسه بصوت واضح…'; a.disabled = true; beep(); const alts = await recognize(); a.disabled = false;
      if (!alts || alts.err) { r.innerHTML = 'التقييم الآلي ما اشتغل على هذا الجهاز' + (alts && alts.err ? ' (' + esc(alts.err) + ')' : '') + '. استعمل «قارن» وقيّم نفسك بالأذن.'; return; }
      if (!alts.length) { r.innerHTML = 'ما سمعت شي. قرّب الموبايل وعيدها.'; return; }
      const b = scoreLine(x, alts), p = prog(l.id, i); p._ok = b.ok; p._rev = 1; markShadow(l, i, b.s);
      const pc = Math.round(b.s * 100), py = $q('#shPy' + i); if (py && x.tk) py.innerHTML = paintTokens(x, b.ok);
      r.innerHTML = '<b class="' + (pc >= 85 ? 'g' : pc >= 60 ? 'y' : 'r') + '">' + ard(pc) + '٪</b> ' + (pc >= 85 ? 'ممتاز! 🔥' : pc >= 60 ? 'زين، الكلمات الحمرا عيدها.' : 'عيدها أبطأ وركّز على الحمرا.') + '<div class="heard">سمعتك: ' + esc(b.heard || '') + '</div>'; return; }
    if (k === 'check' || k === 'reveal') { const inp = $q('#shIn'), r = $q('#shRes'), p = prog(l.id, i);
      if (k === 'reveal') { p._rev = 1; save(); rerender(true); return; }
      if (!x.tk) { r.innerHTML = esc(x.py); return; }
      const m = dictMask(x, inp.value), pc = Math.round(m.score * 100);
      r.innerHTML = '<div class="sh-py">' + x.tk.map((t2, wi) => '<span class="sh-w ' + (m.wordOk[wi] ? 'ok' : 'bad') + '">' + esc(t2[0]) + '</span>').join(' ') + '</div><b class="' + (pc >= 85 ? 'g' : pc >= 60 ? 'y' : 'r') + '">' + ard(pc) + '٪</b> · ' + esc(x.ar);
      if (pc >= 80) { p.dc = (p.dc || 0) + 1; p.d = today(); save(); } return; }
    return;
  }
  const ln = t.closest('[data-shline]'); if (ln && !t.closest('button') && !t.closest('input')) { const i = +ln.dataset.shline, s = ST(); if (s.mode === 'listen') { stopAudio(); s.i = i; document.querySelectorAll('.sh-line.cur').forEach(e2 => e2.classList.remove('cur')); ln.classList.add('cur'); play(L().lines[i].zh); } else if (i !== (s.i || 0)) setCur(i); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'shIn') { const b = document.querySelector('[data-sha="check"]'); if (b) b.click(); } });

window.BKSH = {
  open(id) { const s = ST(); s.cur = id; s.i = null; s.mode = 'shadow'; save(); S.tab = 'shadow'; render(); window.scrollTo(0, 0); },
  openAt(id, i, mode) { stopAudio(); const s = ST(); s.cur = id; s.i = i == null ? null : Math.max(0, i); s.mode = mode || 'shadow'; if (mode === 'listen' && !i) s.i = null; s.last = id; save(); S.tab = 'shadow'; render(); window.scrollTo(0, 0); if (s.i != null) setTimeout(() => focusCur(false), 30); },
  done(ep, since) { if (!SD) return false; const l = SD.lessons.find(x => x.id === 'b' + ep); if (!l) return false; const p = ST().p[l.id] || {}, s0 = since || today();
    return l.lines.filter((x, i) => p[i] && p[i].d && p[i].d >= s0).length >= Math.ceil(l.lines.length * .7); },
  stop: stopAudio
};
})();
