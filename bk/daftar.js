/* 📔 دفتر المواقف — ١٠ صفحات تنحفظ حفظ: حوار، دفعات الكلام (تنلفظ مرة وحدة)، قوالب، وكلمات يحبوها الصينيين.
   طريقة الحفظ: اسمع ← ردّد ← الإخفاء التدريجي ← مثّل دورك ← مراجعة متباعدة (١ ← ٣ ← ٧ ← ١٥ ← ٣٠ يوم). */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const $q = s => document.querySelector(s);
const tst = m => { try { toast(m); } catch (e) {} };
const BOX = [1, 3, 7, 15, 30, 60];
const SHORT = { me: 'سوهان', zh: 'جانغ', dz: 'الرئيس', xw: 'وانغ', li: 'لي' };
let DF = null;
fetch('bk/daftar.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { DF = d; if (S.tab === 'daftar') render(); }).catch(() => {});
if (window.TABS && !TABS.some(t => t[0] === 'daftar')) TABS.push(['daftar', '📔', 'دفتر المواقف']);
const ST = () => { const s = S.df = S.df || {}; s.pg = s.pg == null ? -1 : s.pg; s.m = s.m || {}; s.hide = s.hide || 0; s.hz = !!s.hz; return s; };
const UI = { nat: false, rp: null, anim: '', play: -1 };
const pm = id => { const m = ST().m; return (m[id] = m[id] || { lv: 0, b: -1, d: null, ls: 0, st: {} }); };
const isDue = id => { const x = ST().m[id]; return !!(x && x.d && x.d <= today()); };
const stage = id => { const x = ST().m[id]; if (!x || x.b < 0) return x && (x.ls || Object.keys(x.st || {}).length) ? ['🌿', 'دا تحفظها'] : ['🌱', 'جديدة']; return x.b >= 3 ? ['🌳', 'محفوظة'] : ['🌿', 'محفوظة · تتثبّت']; };

/* ── الصوت (ملفات mp3 جاهزة، تشتغل حتى بالوضع الصامت) ── */
const AU = new Audio(); AU.preload = 'auto';
const clip = z => { const B = window.BK; if (!B || !B.CLIPS || !B.fnv || !z) return null; const h = B.fnv(z); return B.CLIPS.has(h) ? 'bk/a/' + h + '.mp3' : null; };
const NP = /[，。？！、…,\s]/g;
let PT = 0;
function stop() { PT++; try { AU.pause(); } catch (e) {} lit(null); }
function pUrl(u, rate) { return new Promise(res => { let f = false; const fin = () => { if (!f) { f = true; res(); } }; AU.onended = fin; AU.onerror = fin; AU.src = u; AU.defaultPlaybackRate = AU.playbackRate = rate || 1; try { AU.preservesPitch = true; } catch (e) {} const p = AU.play(); if (p && p.catch) p.catch(fin); setTimeout(fin, 15000); }); }
function tts(z, rate) { return new Promise(res => { try { const u = new SpeechSynthesisUtterance(z); u.lang = 'zh-CN'; u.rate = (rate || 1) * .85; u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 900 + z.length * 420); } catch (e) { res(); } }); }
async function say(z, rate) { const u = clip(z) || clip(z.replace(NP, '')); if (u) await pUrl(u, rate); else await tts(z, rate); }
function lit(sel) { document.querySelectorAll('.df .lit').forEach(x => x.classList.remove('lit')); if (sel) try { document.querySelectorAll(sel).forEach(x => x.classList.add('lit')); } catch (e) {} }
const rate = () => UI.nat ? 1.22 : 1;
async function playLine(pi, li) {
  const L = DF.pages[pi].lines[li], my = ++PT; lit('[data-ln="' + li + '"]');
  const el = $q('[data-ln="' + li + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  await say(L.zh, rate()); if (my === PT) lit(null); return my;
}
async function playPage(pi) {
  const P = DF.pages[pi], my = ++PT;
  for (let i = 0; i < P.lines.length; i++) {
    if (my !== PT) return; lit('[data-ln="' + i + '"]');
    const el = $q('[data-ln="' + i + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    await say(P.lines[i].zh, rate()); if (my !== PT) return; await new Promise(r => setTimeout(r, 380));
  }
  if (my === PT) { lit(null); const x = pm(P.id); x.ls = (x.ls || 0) + 1; if (x.ls >= 3) x.st.l = 1; save(); const c = $q('.df-steps'); if (c) c.outerHTML = steps(P); }
}

/* ── التسجيل (للتمثيل) ── */
let MS = null, MINE = null;
const MT = (() => { if (!window.MediaRecorder) return null; for (const t of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']) { try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t; } catch (e) {} } return ''; })();
const relMic = () => { if (MS) { MS.getTracks().forEach(t => { try { t.stop(); } catch (e) {} }); MS = null; } };
function rpMsg(h) { const r = $q('#dfRp'); if (r) r.innerHTML = h; }
async function recMe(sec) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { rpMsg('❌ المتصفح ما يدعم التسجيل — گولها بصوت عالي واضغط «اكشف».'); return null; }
  try { MS = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { rpMsg('🎤 المايك مسدود: الإعدادات ← سفاري ← المايكروفون ← «سماح».'); return null; }
  return new Promise(res => { const ch = []; let r; try { r = MT ? new MediaRecorder(MS, { mimeType: MT }) : new MediaRecorder(MS); } catch (e) { relMic(); res(null); return; }
    r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    r.onstop = () => { relMic(); if (!ch.length) { res(null); return; } if (MINE) URL.revokeObjectURL(MINE); MINE = URL.createObjectURL(new Blob(ch, { type: r.mimeType || MT || 'audio/mp4' })); res(MINE); };
    try { r.start(200); } catch (e) { relMic(); res(null); return; }
    rpMsg('<b class="red">🔴 گولها هسه…</b><i class="df-bar"><i style="animation-duration:' + sec + 's"></i></i>');
    setTimeout(() => { if (r.state === 'recording') r.stop(); }, sec * 1000); });
}

/* ── الرسم ── */
const nat = s => { try { return window.BK && BK.fsH ? BK.fsH(s) : esc(s.replace(/[_*{}]/g, '')); } catch (e) { return esc(s); } };
function lineHTML(P, L, li, hide, mine) {
  const W = DF.who[L.w] || { zh: '', ar: '' }, me = L.w === 'me';
  const rpHide = UI.rp && UI.rp.pg === P.id && me && UI.rp.i <= li && !(UI.rp.rev || {})[li];
  const chunks = L.ch.map((c, ci) => {
    let py = esc(c[1]), cls = 'ck' + (c[2] ? ' ' + c[2] : '');
    if (rpHide) { py = '<span class="gap">' + '＿'.repeat(Math.min(6, Math.max(2, c[1].length / 3 | 0))) + '</span>'; cls += ' hid'; }
    else if (me && hide >= 2) {
      if (hide === 2 && ci % 2 === 1) { py = '<span class="gap">' + '＿'.repeat(Math.min(6, Math.max(2, c[1].length / 3 | 0))) + '</span>'; cls += ' hid'; }
      if (hide >= 3) { py = esc(c[1].split(/\s+/).map(w => w.replace(/^([^A-Za-zĀ-ɏǖǘǚǜü]*[A-Za-zĀ-ɏǖǘǚǜü])[\s\S]*/, '$1') + '…').join(' ')); cls += ' cue'; }
    }
    return '<button class="' + cls + '" data-dfx="ck" data-k="' + li + ':' + ci + '"><b dir="ltr">' + py + '</b>' + (ST().hz && !cls.includes('hid') ? '<i>' + esc(c[0].replace(/[，。？！、]/g, '')) + '</i>' : '') + '</button>';
  }).join('');
  return '<div class="df-ln' + (me ? ' me' : '') + '" data-ln="' + li + '">' +
    '<div class="who"><span class="av av-' + L.w + '">' + esc(SHORT[L.w] || W.ar) + '</span></div>' +
    '<div class="body"><div class="chs" dir="ltr">' + chunks + '</div>' +
    (UI.nat && !rpHide ? '<div class="nat">🇨🇳 ' + L.ch.map(c => nat(c[3])).join(' ') + '</div>' : '') +
    ((hide >= 1 && !rpHide) ? '' : '<div class="ar">' + (rpHide ? '🎭 گول: ' : '') + esc(L.ar) + '</div>') +
    '</div><button class="pl" data-dfx="line" data-k="' + li + '" aria-label="اسمع">▶</button></div>';
}
function steps(P) {
  const x = pm(P.id), st = x.st || {};
  const S5 = [['l', '👂', 'اسمع الصفحة ٣ مرات بلا ما تقرا', x.ls ? ard(Math.min(x.ls, 3)) + '/٣' : ''], ['s', '🗣️', 'ردّد كل سطر ويا الصوت (اضغط ▶)', ''], ['h', '🙈', 'وصّل الإخفاء للدرجة ٣ وانت تتذكّر', ''], ['r', '🎭', 'مثّل دور سوهان للآخر', ''], ['m', '✅', 'اضغط «حفظتها» وراجعها بموعدها', '']];
  return '<div class="df-steps"><b>🧠 شلون تحفظها (طريقة الأستاذ)</b>' + S5.map(s => '<div class="df-st' + (st[s[0]] ? ' ok' : '') + '"><i>' + (st[s[0]] ? '✔' : s[1]) + '</i><span>' + esc(s[2]) + '</span>' + (s[3] ? '<small>' + s[3] + '</small>' : '') + '</div>').join('') +
    '<p class="tip">💡 ' + esc(P.tip) + '</p></div>';
}
function prevBox(pi) {
  const prev = DF.pages.slice(0, pi).filter(p => { const x = ST().m[p.id]; return x && (x.b >= 0 || x.ls); });
  if (!prev.length) return '';
  const pick = []; prev.forEach(p => p.lines.filter(l => l.w === 'me').forEach(l => pick.push([p, l])));
  const seed = (today() + DF.pages[pi].id).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const two = [pick[seed % pick.length], pick[(seed * 7 + 3) % pick.length]].filter((v, i, a) => v && a.indexOf(v) === i);
  return '<div class="df-prev"><b>🔁 من الصفحات اللي گبلها</b><small>تذكّرها من المعنى، وبعدين اضغط واسمع:</small>' + two.map(([p, l]) =>
    '<button data-dfx="say" data-z="' + esc(l.zh) + '"><span>' + esc(l.ar) + '</span><em dir="ltr">' + esc(l.py) + '</em><small>' + p.em + ' ' + esc(p.ar) + '</small></button>').join('') + '</div>';
}
function pageHTML(pi) {
  const P = DF.pages[pi], s = ST(), x = pm(P.id), sg = stage(P.id), due = isDue(P.id);
  const rp = UI.rp && UI.rp.pg === P.id;
  let h = '<div class="df-paper ' + UI.anim + '" id="dfPaper"><div class="df-spiral"></div><div class="df-sheet">' +
    '<div class="df-ph"><span class="no">' + ard(pi + 1) + '</span><div><h3><b class="brush">' + esc(P.zh) + '</b> ' + P.em + ' ' + esc(P.ar) + '</h3><small dir="ltr">' + esc(P.py) + '</small></div>' +
    '<span class="sg' + (due ? ' due' : '') + '">' + sg[0] + ' ' + (due ? 'عليك مراجعتها' : sg[1]) + '</span></div>' +
    '<p class="df-sit">📍 ' + esc(P.sit) + '</p>' +
    '<div class="df-tools"><button class="go" data-dfx="page">▶️ اسمع الصفحة</button><button class="' + (UI.nat ? 'on' : '') + '" data-dfx="nat">🇨🇳 مثل الصينيين</button>' +
    '<button class="' + (s.hide ? 'on' : '') + '" data-dfx="hide">🙈 ' + ['بلا إخفاء', 'خفّي العربي', 'نص الكلام', 'أول حرف'][s.hide] + '</button><button class="' + (rp ? 'on' : '') + '" data-dfx="rp">🎭 مثّل دوري</button></div>' +
    '<div class="df-legend"><span><u>‿</u> تنلفظ مرة وحدة</span><span class="f">❤️ يحبوها</span><span class="g">🏅 قالب</span></div>' +
    (rp ? '<div class="df-rp" id="dfRp">' + rpHTML(P) + '</div>' : '') +
    '<div class="df-lines">' + P.lines.map((L, li) => lineHTML(P, L, li, s.hide)).join('') + '</div>' +
    '<div class="df-notes"><div class="df-note y"><b>🏅 قوالب الصفحة</b>' + P.tpl.map(t => '<button data-dfx="say" data-z="' + esc(t.zh.replace(/[……]/g, '')) + '"><span class="zh">' + esc(t.zh) + '</span><em dir="ltr">' + esc(t.py) + '</em><small>' + esc(t.ar) + '</small></button>').join('') + '</div>' +
    '<div class="df-note p"><b>❤️ كلمات يحبوها</b>' + P.fav.map(f => '<button data-dfx="say" data-z="' + esc(f.zh.replace(/，/g, '')) + '"><span dir="ltr" class="py">' + esc(f.py) + '</span><span class="ar">' + esc(f.ar) + '</span><small>' + esc(f.note) + '</small></button>').join('') + '</div></div>' +
    prevBox(pi) + steps(P) +
    '<div class="df-done">' + (due ? '<button class="go" data-dfx="mem" data-k="1">✅ بعدها بحفظي</button><button data-dfx="mem" data-k="0">🔁 نسيت شوية</button>' :
      x.b >= 0 ? '<span>📅 المراجعة الجاية: <b>' + esc(x.d) + '</b></span>' : '<button class="go" data-dfx="mem" data-k="1">✅ حفظتها</button>') + '</div>' +
    '</div></div>' +
    '<div class="df-nav"><button data-dfx="pg" data-k="' + (pi - 1) + '"' + (pi < 0 ? ' disabled' : '') + '>‹ ' + (pi === 0 ? 'الغلاف' : 'السابقة') + '</button><span>' + ard(pi + 1) + ' / ' + ard(DF.pages.length) + '</span><button data-dfx="pg" data-k="' + (pi + 1) + '"' + (pi >= DF.pages.length - 1 ? ' disabled' : '') + '>التالية ›</button></div>';
  return h;
}
function rpHTML(P) {
  const r = UI.rp, L = P.lines[r.i];
  if (!L) return '<b>🎉 خلصت الدور!</b><span>عيدها باچر بدون ما تشوف، وراح تلگاها بلسانك.</span><button data-dfx="rpx">✔ تمام</button>';
  if (L.w !== 'me') return '<b>🎧 ' + esc(DF.who[L.w].ar) + ' يحچي…</b><span>اسمع وجهّز جوابك.</span><button class="go" data-dfx="rpn">▶ التالي</button>';
  return '<b>🎭 دورك! گول بالصيني:</b><span class="ask">' + esc(L.ar) + '</span><div class="row"><button class="go" data-dfx="rprec">🎙️ سجّل جوابي</button><button data-dfx="rprev">👀 اكشف</button></div>';
}
function cover() {
  const s = ST(), t = today();
  const due = DF.pages.filter(p => isDue(p.id)), next = DF.pages.find(p => { const x = s.m[p.id]; return !x || x.b < 0; });
  const done = DF.pages.filter(p => (s.m[p.id] || {}).b >= 0).length;
  return '<div class="df-cover"><div class="df-spiral"></div><div class="cv"><span class="seal">苏涵</span><small>COSL · 钻井队</small><h2 class="brush">情景本</h2><b>📔 دفتر المواقف</b><p>١٠ مواقف تتكرر كل يوم بالموقع. كل صفحة تنحفظ حفظ: تسمعها، تردّدها، تخفيها شوية شوية، وتمثّل دورك.</p>' +
    '<div class="pr"><i style="width:' + Math.round(done / DF.pages.length * 100) + '%"></i></div><small>' + ard(done) + ' من ' + ard(DF.pages.length) + ' محفوظة</small></div></div>' +
    '<div class="df-today"><b>📌 اليوم عليك</b>' + (due.length ? due.map(p => '<button data-dfx="pg" data-k="' + DF.pages.indexOf(p) + '">🔁 راجع: ' + p.em + ' ' + esc(p.ar) + '</button>').join('') : '') +
    (next ? '<button class="go" data-dfx="pg" data-k="' + DF.pages.indexOf(next) + '">✍️ ' + (s.m[next.id] ? 'كمّل' : 'ابدأ') + ': ' + next.em + ' ' + esc(next.ar) + '</button>' : '<span>🎉 كل الصفحات محفوظة! راجعها بمواعيدها.</span>') + '</div>' +
    '<div class="df-idx">' + DF.pages.map((p, i) => { const sg = stage(p.id); return '<button data-dfx="pg" data-k="' + i + '"><span class="n">' + ard(i + 1) + '</span><span class="t">' + p.em + ' ' + esc(p.ar) + '<small class="brush">' + esc(p.zh) + '</small></span><span class="s' + (isDue(p.id) ? ' due' : '') + '">' + sg[0] + '</span></button>'; }).join('') + '</div>' +
    '<div class="df-how"><b>🧠 طريقة الحفظ</b><p>١. 👂 اسمع الصفحة ٣ مرات بلا قراءة — الأذن أول.</p><p>٢. 🗣️ ردّد سطر سطر: الكلمات اللي تحتها خط تنلفظ مرة وحدة بنفَس واحد.</p><p>٣. 🙈 الإخفاء التدريجي: العربي ← نص الكلام ← أول حرف.</p><p>٤. 🎭 مثّل دور سوهان: الصيني يحچي وانت تجاوب من راسك.</p><p>٥. ✅ «حفظتها» وترجعلك بعد ١ ← ٣ ← ٧ ← ١٥ ← ٣٠ يوم.</p></div>';
}
V.daftar = () => {
  if (!DF) return '<div class="empty"><b>📔</b>جاري فتح الدفتر…</div>';
  const s = ST(), pi = Math.max(-1, Math.min(DF.pages.length - 1, s.pg));
  const h = '<div class="df"><div class="df-hd"><div><h2>📔 دفتر المواقف</h2><small>情景本 · حوارات الموقع للحفظ</small></div><button class="df-hz' + (s.hz ? ' on' : '') + '" data-dfx="hz">汉字</button></div>' +
    (pi < 0 ? cover() : pageHTML(pi)) + '</div>';
  setTimeout(() => { UI.anim = ''; const p = $q('#dfPaper'); if (p) bindSwipe(p); }, 0);
  return h;
};
function turn(to) {
  const s = ST(); if (!DF) return; to = Math.max(-1, Math.min(DF.pages.length - 1, to)); if (to === s.pg) return;
  stop(); UI.rp = null; const fwd = to > s.pg; const p = $q('#dfPaper');
  const go2 = () => { s.pg = to; UI.anim = fwd ? 'in-n' : 'in-p'; save(); render(); window.scrollTo(0, 0); };
  if (p) { p.classList.add(fwd ? 'out-n' : 'out-p'); setTimeout(go2, 260); } else go2();
}
function bindSwipe(el) {
  if (el._sw) return; el._sw = 1; let x0 = null, y0 = 0;
  el.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
  el.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) turn(ST().pg + (dx < 0 ? 1 : -1)); }, { passive: true });
}
document.addEventListener('click', e => {
  if (S.tab !== 'daftar') return;
  const b = e.target.closest('[data-dfx]'); if (!b || !DF) return;
  const a = b.dataset.dfx, k = b.dataset.k, s = ST(), pi = s.pg, P = DF.pages[pi];
  if (a === 'pg') { turn(+k); return; }
  if (a === 'hz') { s.hz = !s.hz; save(); render(); return; }
  if (a === 'say') { stop(); say(b.dataset.z || '', rate()); return; }
  if (!P) return;
  if (a === 'page') { stop(); playPage(pi); return; }
  if (a === 'line') { stop(); playLine(pi, +k); pm(P.id).st.s = 1; save(); return; }
  if (a === 'ck') { const [li, ci] = k.split(':').map(Number), c = P.lines[li].ch[ci]; stop(); lit('[data-k="' + k + '"]'); say(c[0].replace(NP, ''), rate()).then(() => lit(null)); return; }
  if (a === 'nat') { UI.nat = !UI.nat; render(); if (UI.nat) tst('🇨🇳 السرعة الطبيعية + اللفظ مثل ما يحچونه'); return; }
  if (a === 'hide') { s.hide = (s.hide + 1) % 4; if (s.hide === 3) pm(P.id).st.h = 1; save(); render(); return; }
  if (a === 'rp') { stop(); UI.rp = UI.rp && UI.rp.pg === P.id ? null : { pg: P.id, i: 0, rev: {} }; render(); if (UI.rp) rpStep(P); return; }
  if (a === 'rpn') { UI.rp.i++; render(); rpStep(P); return; }
  if (a === 'rprev') { const r = UI.rp; r.rev[r.i] = 1; render(); playLine(pi, r.i).then(() => { r.i++; render(); rpStep(P); }); return; }
  if (a === 'rprec') { const r = UI.rp, L = P.lines[r.i]; (async () => { const sec = Math.min(8, Math.max(3, L.zh.length * .45 + 1.5)); const u = await recMe(sec); if (u) { rpMsg('▶️ هذا صوتك…'); await pUrl(u, 1); }
      r.rev[r.i] = 1; render(); rpMsg('🔊 وهسه الأصل:'); await playLine(pi, r.i); r.i++; render(); rpStep(P); })(); return; }
  if (a === 'rpx') { pm(P.id).st.r = 1; UI.rp = null; save(); render(); return; }
  if (a === 'mem') { const x = pm(P.id), ok = k === '1'; x.b = ok ? Math.min(x.b + 1, BOX.length - 1) : 0; x.d = addDays(today(), BOX[Math.max(0, x.b)]); x.st.m = 1; save(); render(); tst(ok ? '✅ انحفظت · المراجعة بعد ' + ard(BOX[x.b]) + ' يوم' : '🔁 ترجعلك باچر'); return; }
});
async function rpStep(P) {
  const r = UI.rp; if (!r) return; const L = P.lines[r.i];
  if (!L) { rpMsg(rpHTML(P)); return; }
  if (L.w !== 'me') { await playLine(ST().pg, r.i); if (UI.rp === r && P.lines[r.i] === L) { r.i++; render(); rpStep(P); } }
}
window.BKDF = { open: i => { ST().pg = i == null ? -1 : i; save(); go('daftar'); } };
})();
