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
let loading = false;
const loadDF = () => { if (DF || loading) return; loading = true; fetch('bk/daftar.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { DF = d; mkFlat(); if (S.tab === 'daftar') render(); }).catch(() => { loading = false; }); };
if (window.TABS && !TABS.some(t => t[0] === 'daftar')) TABS.push(['daftar', '📔', 'دفتر المواقف']);
const ST = () => { const s = S.df = S.df || {}; if (!s.v2) { s.v2 = 1; s.pg = -1; } s.pg = s.pg == null ? -1 : s.pg; s.m = s.m || {}; s.hide = s.hide || 0; s.hz = !!s.hz; return s; };
let FLAT = [];
const mkFlat = () => { FLAT = []; (DF.months || []).forEach(M => { M.pages.forEach((id, w) => FLAT.push({ t: 'd', id, M, w })); FLAT.push({ t: 'c', id: M.chant, M, w: 3 }); }); };
const PGs = () => FLAT;
const SPD = () => { const v = +S.spd; return v >= .5 && v <= 1.6 ? v : 1; };
const curMonth = () => { const d = new Date(); return d.getFullYear() < 2027 ? 1 : d.getMonth() + 1; };
const UI = { nat: false, rp: null, anim: '', play: -1, ch: null };
const pm = id => { const m = ST().m; return (m[id] = m[id] || { lv: 0, b: -1, d: null, ls: 0, st: {} }); };
const isDue = id => { const x = ST().m[id]; return !!(x && x.d && x.d <= today()); };
const stage = id => { const x = ST().m[id]; if (!x || x.b < 0) return x && (x.ls || Object.keys(x.st || {}).length) ? ['🌿', 'دا تحفظها'] : ['🌱', 'جديدة']; return x.b >= 3 ? ['🌳', 'محفوظة'] : ['🌿', 'محفوظة · تتثبّت']; };

/* ── الصوت (ملفات mp3 جاهزة، تشتغل حتى بالوضع الصامت) ── */
const AU = new Audio(); AU.preload = 'auto';
const clip = z => { const B = window.BK; if (!B || !B.CLIPS || !B.fnv || !z) return null; const h = B.fnv(z); return B.CLIPS.has(h) ? 'bk/a/' + h + '.mp3' : null; };
const NP = /[，。？！、…,\s]/g;
let PT = 0;
function stop() { PT++; try { AU.pause(); } catch (e) {} lit(null); UI.ch = null; const sb = $q('.df-chsec'); if (sb) sb.textContent = ''; }
function pUrl(u, rate) { return new Promise(res => { let f = false; const fin = () => { if (!f) { f = true; res(); } }; AU.onended = fin; AU.onerror = fin; AU.src = u; AU.defaultPlaybackRate = AU.playbackRate = rate || 1; try { AU.preservesPitch = true; } catch (e) {} const p = AU.play(); if (p && p.catch) p.catch(fin); setTimeout(fin, 15000); }); }
function tts(z, rate) { return new Promise(res => { try { const u = new SpeechSynthesisUtterance(z); u.lang = 'zh-CN'; u.rate = (rate || 1) * .85; u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 900 + z.length * 420); } catch (e) { res(); } }); }
async function say(z, rate) { const u = clip(z) || clip(z.replace(NP, '')); if (u) await pUrl(u, rate); else await tts(z, rate); }
function lit(sel) { document.querySelectorAll('.df .lit').forEach(x => x.classList.remove('lit')); if (sel) try { document.querySelectorAll(sel).forEach(x => x.classList.add('lit')); } catch (e) {} }
const rate = () => SPD();
async function playLine(P, li) {
  const L = P.lines[li], my = ++PT; lit('[data-ln="' + li + '"]');
  const el = $q('[data-ln="' + li + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  await say(L.zh, rate()); if (my === PT) lit(null); return my;
}
async function playPage(P) {
  const my = ++PT;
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
const nat = s => { try { return window.BK && BK.fsH ? BK.fsH(s) : esc(String(s).replace(/[_*{}]/g, '')); } catch (e) { return esc(s); } };
const tz = z => String(z).replace(/[A-Za-z\u0600-\u06FF+…()]/g, ' ').trim().split(/\s+/).filter(x => /[\u4e00-\u9fff]{2,}/.test(x)).join('，');
const gap = c => '<span class="gap">' + '＿'.repeat(Math.min(6, Math.max(2, c.length / 3 | 0))) + '</span>';
function lineHTML(P, L, li, hide) {
  const W = DF.who[L.w] || { zh: '', ar: '' }, me = L.w === 'me';
  const rpHide = UI.rp && UI.rp.pg === P.id && me && UI.rp.i <= li && !(UI.rp.rev || {})[li];
  const chunks = L.ch.map((c, ci) => {
    let py = esc(c[1]), cls = 'ck' + (c[2] ? ' ' + c[2] : '');
    if (rpHide) { py = gap(c[1]); cls += ' hid'; }
    else if (me && hide === 2 && ci % 2 === 1) { py = gap(c[1]); cls += ' hid'; }
    else if (me && hide >= 3) { py = esc(c[1].split(/\s+/).map(w => w.replace(/^([^A-Za-zĀ-ɏǖǘǚǜü]*[A-Za-zĀ-ɏǖǘǚǜü])[\s\S]*/, '$1') + '…').join(' ')); cls += ' cue'; }
    return '<button class="' + cls + '" data-dfx="ck" data-k="' + li + ':' + ci + '"><b dir="ltr">' + py + '</b>' + (ST().hz && !cls.includes('hid') ? '<i>' + esc(c[0].replace(/[，。？！、]/g, '')) + '</i>' : '') + '</button>';
  }).join('');
  return '<div class="df-ln' + (me ? ' me' : '') + '" data-ln="' + li + '">' +
    '<div class="who"><span class="av av-' + L.w + '">' + esc(SHORT[L.w] || W.ar) + '</span></div>' +
    '<div class="body"><div class="chs" dir="ltr">' + chunks + '</div>' +
    (UI.nat && !rpHide ? '<div class="nat">🗣️ ' + L.ch.map(c => nat(c[3])).join(' ') + '</div>' : '') +
    ((hide >= 1 && !rpHide) ? '' : '<div class="ar">' + (rpHide ? '🎭 گول: ' : '') + esc(L.ar) + '</div>') +
    '</div><button class="pl" data-dfx="line" data-k="' + li + '" aria-label="اسمع">▶</button></div>';
}
/* شريط السرعة: انت تتحكّم وتصعد شوية شوية لحد سرعتهم */
function spdBar(M) {
  const v = SPD(), tg = M ? M.spd : 1, pct = x => ((x - .6) / .9 * 100).toFixed(1);
  return '<div class="df-spd"><div class="row"><b>🎚️ السرعة <span id="dfSpdV">×' + ard(v.toFixed(2).replace(/0$/, '').replace('.', '٫')) + '</span></b>' +
    (M ? '<button data-dfx="tgt" data-k="' + tg + '">🎯 هدف ' + esc(M.ar) + ' ×' + ard(String(tg).replace('.', '٫')) + '</button>' : '') + '</div>' +
    '<div class="trk"><input type="range" id="dfSpd" min="0.6" max="1.5" step="0.05" value="' + v + '" aria-label="السرعة">' +
    '<i class="mk" style="right:' + pct(1) + '%"></i><i class="mk n" style="right:' + pct(1.3) + '%"></i>' + (M ? '<i class="mk t" style="right:' + pct(tg) + '%"></i>' : '') + '</div>' +
    '<div class="lb"><span>🐢 تعلّم</span><span>عادي</span><span>🇨🇳 بسرعتهم</span></div></div>';
}
function steps(P) {
  const x = pm(P.id), st = x.st || {};
  const S5 = [['l', '👂', 'اسمع الصفحة ٣ مرات بلا ما تقرا', x.ls ? ard(Math.min(x.ls, 3)) + '/٣' : ''], ['s', '🗣️', 'ردّد كل سطر ويا الصوت (اضغط ▶)', ''], ['h', '🙈', 'وصّل الإخفاء للدرجة ٣ وانت تتذكّر', ''], ['r', '🎭', 'مثّل دور سوهان للآخر', ''], ['m', '✅', 'اضغط «حفظتها» وراجعها بموعدها', '']];
  return '<div class="df-steps"><b>🧠 شلون تحفظها (طريقة الأستاذ)</b>' + S5.map(s => '<div class="df-st' + (st[s[0]] ? ' ok' : '') + '"><i>' + (st[s[0]] ? '✔' : s[1]) + '</i><span>' + esc(s[2]) + '</span>' + (s[3] ? '<small>' + s[3] + '</small>' : '') + '</div>').join('') +
    (P.tip ? '<p class="tip">💡 ' + esc(P.tip) + '</p>' : '') + '</div>';
}
function prevBox(fi) {
  const prev = FLAT.slice(0, fi).filter(f => f.t === 'd' && (() => { const x = ST().m[f.id]; return x && (x.b >= 0 || x.ls); })());
  if (!prev.length) return '';
  const pick = []; prev.forEach(f => DF.pages[f.id].lines.filter(l => l.w === 'me').forEach(l => pick.push([DF.pages[f.id], l])));
  const seed = (today() + FLAT[fi].id).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const two = [pick[seed % pick.length], pick[(seed * 7 + 3) % pick.length]].filter((v, i, a) => v && a.indexOf(v) === i);
  return '<div class="df-prev"><b>🔁 من الصفحات اللي گبلها</b><small>تذكّرها من المعنى، وبعدين اضغط واسمع:</small>' + two.map(([p, l]) =>
    '<button data-dfx="say" data-z="' + esc(l.zh) + '"><span>' + esc(l.ar) + '</span><em dir="ltr">' + esc(l.py) + '</em><small>' + p.em + ' ' + esc(p.ar) + '</small></button>').join('') + '</div>';
}
const chip = f => '<span class="df-mc">🗓️ ' + esc(f.M.ar) + ' · ' + (f.t === 'c' ? 'أسبوع الأغنية' : 'الأسبوع ' + ard(f.w + 1)) + ' من ٤</span>';
const doneBox = (id, due, x) => '<div class="df-done">' + (due ? '<button class="go" data-dfx="mem" data-k="1">✅ بعدها بحفظي</button><button data-dfx="mem" data-k="0">🔁 نسيت شوية</button>' :
  x.b >= 0 ? '<span>📅 المراجعة الجاية: <b>' + esc(x.d) + '</b></span>' : '<button class="go" data-dfx="mem" data-k="1">✅ حفظتها</button>') + '</div>';
function navHTML(fi) {
  return '<div class="df-nav"><button data-dfx="pg" data-k="' + (fi - 1) + '">‹ ' + (fi === 0 ? 'الغلاف' : 'السابقة') + '</button><span>' + ard(fi + 1) + ' / ' + ard(FLAT.length) + '</span><button data-dfx="pg" data-k="' + (fi + 1) + '"' + (fi >= FLAT.length - 1 ? ' disabled' : '') + '>التالية ›</button></div>';
}
function pageHTML(fi) {
  const f = FLAT[fi]; if (f.t === 'c') return chantHTML(fi);
  const P = DF.pages[f.id], s = ST(), x = pm(P.id), sg = stage(P.id), due = isDue(P.id), rp = UI.rp && UI.rp.pg === P.id;
  return '<div class="df-paper ' + UI.anim + '" id="dfPaper"><div class="df-spiral"></div><div class="df-sheet">' + chip(f) +
    '<div class="df-ph"><span class="no">' + ard(fi + 1) + '</span><div><h3><b class="brush">' + esc(P.zh) + '</b> ' + P.em + ' ' + esc(P.ar) + '</h3><small dir="ltr">' + esc(P.py) + '</small></div>' +
    '<span class="sg' + (due ? ' due' : '') + '">' + sg[0] + ' ' + (due ? 'عليك مراجعتها' : sg[1]) + '</span></div>' +
    '<p class="df-sit">📍 ' + esc(P.sit) + '</p>' +
    '<div class="df-tools"><button class="go" data-dfx="page">▶️ اسمع الصفحة</button><button class="' + (UI.nat ? 'on' : '') + '" data-dfx="nat">🗣️ شلون ينلفظ</button>' +
    '<button class="' + (s.hide ? 'on' : '') + '" data-dfx="hide">🙈 ' + ['بلا إخفاء', 'خفّي العربي', 'نص الكلام', 'أول حرف'][s.hide] + '</button><button class="' + (rp ? 'on' : '') + '" data-dfx="rp">🎭 مثّل دوري</button></div>' +
    spdBar(f.M) +
    '<div class="df-legend"><span><u>‿</u> تنلفظ مرة وحدة</span><span class="f">❤️ يحبوها</span><span class="g">🏅 قالب</span></div>' +
    (rp ? '<div class="df-rp" id="dfRp">' + rpHTML(P) + '</div>' : '') +
    '<div class="df-lines">' + P.lines.map((L, li) => lineHTML(P, L, li, s.hide)).join('') + '</div>' +
    (P.voc && P.voc.length ? '<div class="df-voc"><b>📚 مفردات الصفحة</b><small>كلمات من نفس الموقف، اضغطها واسمعها:</small><div class="g">' + P.voc.map(w => '<button data-dfx="say" data-z="' + esc(w.zh) + '"><b dir="ltr">' + esc(w.py) + '</b>' + (s.hz ? '<i>' + esc(w.zh) + '</i>' : '') + '<small>' + esc(w.ar) + '</small></button>').join('') + '</div></div>' : '') +
    '<div class="df-notes"><div class="df-note y"><b>🏅 قوالب الصفحة</b>' + P.tpl.map(t => '<button data-dfx="say" data-z="' + esc(tz(t.zh)) + '"><span class="zh">' + esc(t.zh) + '</span><em dir="ltr">' + esc(t.py) + '</em><small>' + esc(t.ar) + '</small></button>').join('') + '</div>' +
    '<div class="df-note p"><b>❤️ كلمات يحبوها</b>' + P.fav.map(v => '<button data-dfx="say" data-z="' + esc(v.zh.replace(/，/g, '')) + '"><span dir="ltr" class="py">' + esc(v.py) + '</span><span class="ar">' + esc(v.ar) + '</span><small>' + esc(v.note) + '</small></button>').join('') + '</div></div>' +
    prevBox(fi) + steps(P) + doneBox(P.id, due, x) + '</div></div>' + navHTML(fi);
}
function chantHTML(fi) {
  const f = FLAT[fi], C = DF.chants[f.id], s = ST(), x = pm(C.id), due = isDue(C.id), on = UI.ch && UI.ch.id === C.id;
  const lines = C.lines.map((l, i) => '<button class="df-cl" data-dfx="cl" data-k="' + i + '" data-ci="' + i + '"><span class="n">' + ard(i + 1) + '</span><span class="t"><b dir="ltr">' +
    (s.hide >= 3 ? esc(l.py.split(/\s+/).map(w => w.replace(/^([^A-Za-zĀ-ɏǖǘǚǜü]*[A-Za-zĀ-ɏǖǘǚǜü])[\s\S]*/, '$1') + '…').join(' ')) : s.hide === 2 && i % 2 ? gap(l.py) : esc(l.py)) + '</b>' +
    (s.hz ? '<i>' + esc(l.zh) + '</i>' : '') + (UI.nat ? '<em>🗣️ ' + nat(l.nat) + '</em>' : '') + (s.hide >= 1 ? '' : '<small>' + esc(l.ar) + '</small>') + '</span></button>').join('');
  return '<div class="df-paper ' + UI.anim + '" id="dfPaper"><div class="df-spiral"></div><div class="df-sheet chant">' + chip(f) +
    '<div class="df-ph"><span class="no">' + ard(fi + 1) + '</span><div><h3><b class="brush">顺口溜</b> 🎵 ' + esc(C.t) + '</h3><small>أغنية ' + esc(f.M.ar) + ' · ' + esc(f.M.t) + '</small></div><span class="sg' + (due ? ' due' : '') + '">' + stage(C.id)[0] + '</span></div>' +
    '<p class="df-sit">🎶 الأغنية مرتين: بالأولى تسمع الكلام ويا الإيقاع، وبالثانية الإيقاع بس… وانت تغنّي! السطر اللي ينوّر هو دورك.</p>' +
    '<div class="df-tools"><button class="go" data-dfx="chplay">' + (on ? '⏹ وگّف' : '▶️ شغّل الأغنية') + '</button><button class="' + (UI.nat ? 'on' : '') + '" data-dfx="nat">🗣️ شلون ينلفظ</button>' +
    '<button class="' + (s.hide ? 'on' : '') + '" data-dfx="hide">🙈 ' + ['بلا إخفاء', 'خفّي العربي', 'نص الكلام', 'أول حرف'][s.hide] + '</button><button data-dfx="chline">🔁 سطر سطر</button></div>' +
    '<div class="df-chsec" id="dfChSec"></div><div class="df-chant">' + lines + '</div>' +
    '<div class="df-note y song"><b>🎤 أغنية السنة</b><button data-dfx="song"><span class="zh">' + esc(DF.song.zh) + '</span><em dir="ltr">' + esc(DF.song.py) + ' · ' + esc(DF.song.who) + '</em><small>' + esc(DF.song.ar) + '</small><span class="lnk">▶ افتحها بيوتيوب ويا Language Reactor</span></button></div>' +
    steps({ id: C.id, tip: 'ردّد الأغنية ٣ مرات بالأسبوع الرابع، وبعدين غنّيها بالقسم الثاني من دون ما تشوف الكلمات.' }) + doneBox(C.id, due, x) + '</div></div>' + navHTML(fi);
}
function rpHTML(P) {
  const r = UI.rp, L = P.lines[r.i];
  if (!L) return '<b>🎉 خلصت الدور!</b><span>عيدها باچر بدون ما تشوف، وراح تلگاها بلسانك.</span><button data-dfx="rpx">✔ تمام</button>';
  if (L.w !== 'me') return '<b>🎧 ' + esc(DF.who[L.w].ar) + ' يحچي…</b><span>اسمع وجهّز جوابك.</span><button class="go" data-dfx="rpn">▶ التالي</button>';
  return '<b>🎭 دورك! گول بالصيني:</b><span class="ask">' + esc(L.ar) + '</span><div class="row"><button class="go" data-dfx="rprec">🎙️ سجّل جوابي</button><button data-dfx="rprev">👀 اكشف</button></div>';
}
function cover() {
  const s = ST(), cm = curMonth();
  const due = FLAT.filter(f => isDue(f.id)), next = FLAT.find(f => { const x = s.m[f.id]; return !x || x.b < 0; });
  const done = FLAT.filter(f => (s.m[f.id] || {}).b >= 0).length;
  const dot = id => { const x = s.m[id]; return !x ? '' : x.b >= 3 ? ' g3' : x.b >= 0 ? ' g2' : ' g1'; };
  return '<div class="df-cover"><div class="df-spiral"></div><div class="cv"><span class="seal">苏涵</span><small>COSL · 钻井队 · ٢٠٢٧</small><h2 class="brush">情景本</h2><b>📔 دفتر المواقف</b><p>سنة كاملة: ١٢ شهر، كل شهر ٣ حوارات من الموقع وأغنية. كل صفحة تنحفظ حفظ: تسمعها، تردّدها، تخفيها شوية شوية، وتمثّل دورك.</p>' +
    '<div class="pr"><i style="width:' + Math.round(done / FLAT.length * 100) + '%"></i></div><small>' + ard(done) + ' من ' + ard(FLAT.length) + ' محفوظة</small></div></div>' +
    '<div class="df-today"><b>📌 اليوم عليك</b>' + due.slice(0, 3).map(f => '<button data-dfx="pg" data-k="' + FLAT.indexOf(f) + '">🔁 راجع: ' + (f.t === 'c' ? '🎵 ' + esc(DF.chants[f.id].t) : DF.pages[f.id].em + ' ' + esc(DF.pages[f.id].ar)) + '</button>').join('') +
    (next ? '<button class="go" data-dfx="pg" data-k="' + FLAT.indexOf(next) + '">✍️ ' + (s.m[next.id] ? 'كمّل' : 'ابدأ') + ': ' + (next.t === 'c' ? '🎵 ' + esc(DF.chants[next.id].t) : DF.pages[next.id].em + ' ' + esc(DF.pages[next.id].ar)) + '</button>' : '<span>🎉 خلصت السنة! راجع بمواعيدها.</span>') + '</div>' +
    '<div class="df-year"><b>🗓️ خريطة السنة</b><div class="g">' + DF.months.map(M => { const fi = FLAT.findIndex(f => f.M === M);
      return '<button class="mo' + (M.m === cm ? ' now' : '') + '" data-dfx="pg" data-k="' + fi + '"><span class="em">' + M.em + '</span><b>' + esc(M.ar) + '</b><small>' + esc(M.t) + '</small><i class="brush">' + esc(M.zh) + '</i><span class="dots">' +
        M.pages.concat([M.chant]).map(id => '<i class="d' + dot(id) + '"></i>').join('') + '</span>' + (M.m === cm ? '<em class="tag">هذا الشهر</em>' : '') + '</button>'; }).join('') + '</div></div>' +
    (window.BKOFF ? BKOFF.mini() : '') +
    '<div class="df-how"><b>📆 أسبوعك (١٥–٢٠ دقيقة باليوم)</b>' + DF.week.map(w => '<p>' + esc(w) + '</p>').join('') + '<p class="mut">كل شهر ترفع السرعة شوية: من ×٠٫٨٥ بيناير لحد ×١٫٣ بديسمبر، لحد ما توصل لسرعتهم.</p></div>' +
    '<div class="df-note y song cov"><b>🎤 أغنية السنة</b><button data-dfx="song"><span class="zh">' + esc(DF.song.zh) + '</span><em dir="ltr">' + esc(DF.song.py) + ' · ' + esc(DF.song.who) + '</em><small>' + esc(DF.song.ar) + '</small><span class="lnk">▶ افتحها بيوتيوب ويا Language Reactor</span></button></div>';
}
V.daftar = () => {
  if (!DF || !FLAT.length) { loadDF(); return '<div class="empty"><b>📔</b>جاري فتح الدفتر…</div>'; }
  const s = ST(), fi = Math.max(-1, Math.min(FLAT.length - 1, s.pg));
  const h = '<div class="df"><div class="df-hd"><div><h2>📔 دفتر المواقف</h2><small>情景本 · سنة كاملة من حوارات الموقع</small></div><button class="df-hz' + (s.hz ? ' on' : '') + '" data-dfx="hz">汉字</button></div>' +
    (fi < 0 ? cover() : pageHTML(fi)) + '</div>';
  setTimeout(() => { UI.anim = ''; const p = $q('#dfPaper'); if (p) bindSwipe(p); if (fi >= 0) warmPage(fi); }, 0);
  return h;
};
function turn(to) {
  const s = ST(); if (!DF) return; to = Math.max(-1, Math.min(FLAT.length - 1, to)); if (to === s.pg) return;
  stop(); UI.rp = null; const fwd = to > s.pg; const p = $q('#dfPaper');
  const go2 = () => { s.pg = to; UI.anim = fwd ? 'in-n' : 'in-p'; save(); render(); window.scrollTo(0, 0); };
  if (p) { p.classList.add(fwd ? 'out-n' : 'out-p'); setTimeout(go2, 260); } else go2();
}
function bindSwipe(el) {
  if (el._sw) return; el._sw = 1; let x0 = null, y0 = 0;
  el.addEventListener('touchstart', e => { if (e.target.closest('input')) { x0 = null; return; } const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; }, { passive: true });
  el.addEventListener('touchend', e => { if (x0 == null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) turn(ST().pg + (dx < 0 ? 1 : -1)); }, { passive: true });
}
/* ── الأغنية: كاراوكي على التوقيت ── */
function chantPlay(C) {
  stop(); const my = ++PT; UI.ch = { id: C.id };
  AU.onended = () => { if (my === PT) { stop(); const b = $q('[data-dfx="chplay"]'); if (b) b.textContent = '▶️ شغّل الأغنية'; const x = pm(C.id); x.ls = (x.ls || 0) + 1; if (x.ls >= 3) x.st.l = 1; save(); } };
  AU.onerror = () => {}; AU.src = C.audio; AU.defaultPlaybackRate = AU.playbackRate = 1; const p = AU.play(); if (p && p.catch) p.catch(() => {});
  const b = $q('[data-dfx="chplay"]'); if (b) b.textContent = '⏹ وگّف';
  let last = '';
  const tick = () => {
    if (my !== PT) return; const t = AU.currentTime; let k = -1, sec = '';
    C.a.forEach((a0, i) => { if (t >= a0 - .05 && t < a0 + C.bar - .1) { k = i; sec = '🎧 اسمع وردّد…'; } });
    C.b.forEach((b0, i) => { if (t >= b0 - .05 && t < b0 + C.bar - .1) { k = i; sec = '🎤 هسه دورك! غنّيها'; } });
    if (k < 0) sec = t < C.a[0] ? '🥁 جهّز نفسك…' : t > C.b[3] + C.bar ? '👏 عاشت إيدك!' : '🥁 …';
    const key = k + sec; if (key !== last) { last = key; lit(k >= 0 ? '[data-ci="' + k + '"]' : null); const sb = $q('#dfChSec'); if (sb) sb.textContent = sec; }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
async function chantLines(C) { const my = ++PT; for (let i = 0; i < C.lines.length; i++) { if (my !== PT) return; lit('[data-ci="' + i + '"]'); await say(C.lines[i].zh, rate()); if (my !== PT) return; await new Promise(r => setTimeout(r, 450)); } if (my === PT) lit(null); }
document.addEventListener('input', e => {
  if (!e.target || e.target.id !== 'dfSpd') return;
  const v = +e.target.value; S.spd = v; save(); try { AU.playbackRate = UI.ch ? 1 : v; } catch (x) {}
  const l = $q('#dfSpdV'); if (l) l.textContent = '×' + ard(v.toFixed(2).replace(/0$/, '').replace('.', '٫'));
});
document.addEventListener('click', e => {
  if (S.tab !== 'daftar') return;
  const b = e.target.closest('[data-dfx]'); if (!b || !DF) return;
  const a = b.dataset.dfx, k = b.dataset.k, s = ST(), f = FLAT[s.pg];
  if (a === 'pg') { turn(+k); return; }
  if (a === 'hz') { s.hz = !s.hz; save(); render(); return; }
  if (a === 'say') { stop(); say(b.dataset.z || '', rate()); return; }
  if (a === 'song') { window.open(DF.song.url, '_blank', 'noopener'); return; }
  if (!f) return;
  if (a === 'nat') { UI.nat = !UI.nat; render(); return; }
  if (a === 'hide') { s.hide = (s.hide + 1) % 4; if (s.hide === 3) pm(f.id).st.h = 1; save(); render(); return; }
  if (a === 'tgt') { S.spd = +k; save(); render(); tst('🎯 السرعة على هدف الشهر ×' + ard(String(k).replace('.', '٫'))); return; }
  if (a === 'mem') { const x = pm(f.id), ok = k === '1'; x.b = ok ? Math.min(x.b + 1, BOX.length - 1) : 0; x.d = addDays(today(), BOX[Math.max(0, x.b)]); x.st.m = 1; save(); render(); tst(ok ? '✅ انحفظت · المراجعة بعد ' + ard(BOX[x.b]) + ' يوم' : '🔁 ترجعلك باچر'); return; }
  if (f.t === 'c') { const C = DF.chants[f.id];
    if (a === 'chplay') { if (UI.ch && UI.ch.id === C.id) { stop(); b.textContent = '▶️ شغّل الأغنية'; } else chantPlay(C); return; }
    if (a === 'chline') { stop(); chantLines(C); pm(C.id).st.s = 1; save(); return; }
    if (a === 'cl') { stop(); lit('[data-ci="' + k + '"]'); say(C.lines[+k].zh, rate()).then(() => lit(null)); return; }
    return; }
  const P = DF.pages[f.id];
  if (a === 'page') { stop(); playPage(P); return; }
  if (a === 'line') { stop(); playLine(P, +k); pm(P.id).st.s = 1; save(); return; }
  if (a === 'ck') { const [li, ci] = k.split(':').map(Number), c = P.lines[li].ch[ci]; stop(); lit('[data-k="' + k + '"]'); say(c[0].replace(NP, ''), rate()).then(() => lit(null)); return; }
  if (a === 'rp') { stop(); UI.rp = UI.rp && UI.rp.pg === P.id ? null : { pg: P.id, i: 0, rev: {} }; render(); if (UI.rp) rpStep(P); return; }
  if (a === 'rpn') { UI.rp.i++; render(); rpStep(P); return; }
  if (a === 'rprev') { const r = UI.rp; r.rev[r.i] = 1; render(); playLine(P, r.i).then(() => { r.i++; render(); rpStep(P); }); return; }
  if (a === 'rprec') { const r = UI.rp, L = P.lines[r.i]; (async () => { const sec = Math.min(8, Math.max(3, L.zh.length * .45 + 1.5)); const u = await recMe(sec); if (u) { rpMsg('▶️ هذا صوتك…'); await pUrl(u, 1); }
      r.rev[r.i] = 1; render(); rpMsg('🔊 وهسه الأصل:'); await playLine(P, r.i); r.i++; render(); rpStep(P); })(); return; }
  if (a === 'rpx') { pm(P.id).st.r = 1; UI.rp = null; save(); render(); return; }
});
async function rpStep(P) {
  const r = UI.rp; if (!r) return; const L = P.lines[r.i];
  if (!L) { rpMsg(rpHTML(P)); return; }
  if (L.w !== 'me') { await playLine(P, r.i); if (UI.rp === r && P.lines[r.i] === L) { r.i++; render(); rpStep(P); } }
}
function warmPage(fi) {
  if (!window.BKOFF || !window.BK || !BK.CLIPS) return; const out = [], add = z => { [z, String(z).replace(NP, '')].forEach(x => { const h = BK.fnv(x); if (BK.CLIPS.has(h)) out.push('bk/a/' + h + '.mp3'); }); };
  [fi, fi + 1].forEach(i => { const f = FLAT[i]; if (!f) return; if (f.t === 'c') { const C = DF.chants[f.id]; if (C.audio) out.push(C.audio); C.lines.forEach(l => add(l.zh)); return; } const P = DF.pages[f.id]; P.lines.forEach(l => { add(l.zh); l.ch.forEach(c => add(c[0])); }); });
  BKOFF.warm([...new Set(out)]);
}
window.BKDF = { open: i => { ST().pg = i == null ? -1 : i; save(); go('daftar'); } };
})();
