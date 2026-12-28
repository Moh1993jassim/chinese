/* ═══════════ كتاب سوهان داخل التطبيق ═══════════
   أقسام جديدة: المعلّم، الكتاب، اللوحات، المواقف
   + صوت المعلّمة المسجّل لكل جملة (يشتغل حتى والتلفون صامت)
   + تسجيل صوتك بمايك الكيبورد الصيني وتقييمه
   الملف مستقل: لا يغيّر بيانات التطبيق القديمة، ويحفظ تقدّمه داخل S.bk */
(function () {
'use strict';
const HS = s => E(s).replace(/&lt;(\/?)(b|span)(?: class=&quot;py&quot;)?&gt;/g, (m, sl, t) => '<' + sl + (t === 'span' && !sl ? 'span class="py"' : t) + '>');

if (typeof V === 'undefined' || typeof TABS === 'undefined') return;

let BD = null;
const CLIPS = new Set();
const fnv = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(String(s))) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
const fsH = s => E(s).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<span class="w">$1</span>').replace(/\{(.+?)\}/g, '<em>$1</em>');
const strip = s => String(s || '').replace(/<[^>]+>/g, '');
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const pad = n => String(n).padStart(2, '0');
const dstr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const tday = () => dstr(new Date());
const addD = (s, n) => { const [y, m, d] = s.split('-').map(Number); return dstr(new Date(y, m - 1, d + n)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const IV = [1, 2, 4, 7, 15, 30];
function ST() {
  S.bk = S.bk || {};
  const b = S.bk;
  b.cards = b.cards || {}; b.att = b.att || []; b.mast = b.mast || {}; b.days = b.days || {};
  b.cur = b.cur || 0; b.tpl = b.tpl || 0; b.dn = b.dn || 0; b.ui = b.ui || {};
  return b;
}

/* ═══════════ الصوت: صوت المعلّمة المسجّل أولاً ═══════════ */
const AU = new Audio(); AU.preload = 'auto';
let bkTok = 0;
function clip(t, rate) {
  return new Promise(res => {
    let done = false; const fin = r => { if (!done) { done = true; res(r); } };
    try {
      AU.onended = () => fin(true); AU.onerror = () => fin(false);
      AU.src = 'bk/a/' + fnv(t) + '.mp3';
      AU.preservesPitch = true; AU.webkitPreservesPitch = true;
      AU.defaultPlaybackRate = AU.playbackRate = rate || 1;
      const p = AU.play(); if (p && p.catch) p.catch(() => fin(false));
      setTimeout(() => fin(true), 30000);
    } catch (e) { fin(false); }
  });
}
const clipRate = r => (r && r <= 0.6 ? 0.72 : r && r >= 1.1 ? 1.25 : 1);
function synth(t, rate) {
  return new Promise(res => {
    try {
      if (!('speechSynthesis' in window)) return res();
      const u = new SpeechSynthesisUtterance(String(t).replace(/[／/·]/g, '，'));
      u.lang = 'zh-CN'; u.rate = rate || 0.82; if (typeof VOICE !== 'undefined' && VOICE) u.voice = VOICE;
      u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 15000);
    } catch (e) { res(); }
  });
}
const _say = window.say, _stop = window.stopAll;
function sayPy(py, rate) {
  const k = fnv('py:' + py); bkTok++;
  try { speechSynthesis.cancel(); } catch (e) {}
  if (CLIPS.has(k)) { AU.src = 'bk/a/' + k + '.mp3'; AU.defaultPlaybackRate = AU.playbackRate = clipRate(rate); AU.play().catch(() => {}); return true; }
  return false;
}
async function sayPyWait(py, rate) {
  const k = fnv('py:' + py);
  if (!CLIPS.has(k)) return;
  await new Promise(res => { AU.onended = res; AU.onerror = res; AU.src = 'bk/a/' + k + '.mp3'; AU.defaultPlaybackRate = AU.playbackRate = clipRate(rate); const p = AU.play(); if (p && p.catch) p.catch(res); setTimeout(res, 20000); });
}
async function sayWait(t, rate) {
  const s = String(t || '');
  if (CLIPS.has(fnv(s))) { if (await clip(s, clipRate(rate))) return; }
  if (/[\u4e00-\u9fff]/.test(s)) await synth(s, rate);
}
window.say = function (t, rate) {
  const s = String(t || '');
  bkTok++;
  try { speechSynthesis.cancel(); } catch (e) {}
  if (CLIPS.has(fnv(s))) { clip(s, clipRate(rate)).then(ok => { if (!ok) _say(t, rate); }); return; }
  return _say(t, rate);
};
window.sayAll = async function (list) {
  list = (list || []).filter(x => x && /[\u4e00-\u9fff]/.test(x));
  if (!list.length) { toast('ميوجد شي للتشغيل'); return; }
  const tok = ++bkTok; toast('▶️ ' + list.length + ' عنصر — اضغط إيقاف للإنهاء');
  for (const x of list) { if (tok !== bkTok) return; await sayWait(x, 0.82); await sleep(550); }
};
window.stopAll = function () { bkTok++; try { AU.pause(); } catch (e) {} return _stop ? _stop() : null; };

/* ═══════════ التسجيل والتقييم ═══════════ */
const REC = {};
let PPL = null;
function loadPP() {
  if (window.pinyinPro) return Promise.resolve();
  if (!PPL) PPL = new Promise(res => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pinyin-pro@3.29.5/dist/index.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); });
  return PPL;
}
const PP = () => window.pinyinPro && window.pinyinPro.pinyin;
const hasZh = s => /[\u4e00-\u9fff]/.test(s);
const syl = s => { const p = PP(); if (!p) return null; return p(String(s).replace(/([\u4e00-\u9fff])儿/g, '$1').replace(/[A-Za-z ]+/g, ''), { toneType: 'num', type: 'array', nonZh: 'removed' }).map(x => x.replace(/5$/, '0')); };
const marks = s => { const p = PP(); return p ? p(s, { type: 'array', nonZh: 'removed' }).join(' ') : ''; };
function gradeX(target, heard) {
  const a = syl(target), b = syl(heard); if (!a || !b || !a.length) return null;
  const n = a.length, m = b.length, w = (x, y) => x === y ? 1 : (x.slice(0, -1) === y.slice(0, -1) ? 0.5 : 0);
  const T = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) T[i][j] = Math.max(T[i - 1][j], T[i][j - 1], T[i - 1][j - 1] + w(a[i - 1], b[j - 1]));
  const st = new Array(n).fill(0); let i = n, j = m;
  while (i > 0 && j > 0) { const v = w(a[i - 1], b[j - 1]); if (v > 0 && T[i][j] === T[i - 1][j - 1] + v) { st[i - 1] = v; i--; j--; } else if (T[i][j] === T[i - 1][j]) i--; else j--; }
  return { pct: Math.max(0, Math.round((T[n][m] - Math.max(0, m - n) * 0.25) / n * 100)), st };
}
function reg(key, it, src) { REC[key] = { py: it.py, zh: it.zh, ar: it.ar || it.sar || '', f: it.f || '', src }; return key; }
const recBox = key => '<div class="bk-rec" id="bkrb_' + key + '" hidden><textarea id="bkh_' + key + '" placeholder="اضغط هنا، بدّل للكيبورد الصيني 简体拼音، واضغط المايك وقل الجملة"></textarea>' +
  '<div id="bkr_' + key + '" class="bk-ar" style="margin-top:6px"></div><div class="bk-acts"><button class="btn" data-bksave="' + key + '">💾 احفظ المحاولة</button></div></div>';
function check(key) {
  const it = REC[key], ta = document.getElementById('bkh_' + key), r = document.getElementById('bkr_' + key), t = document.getElementById('bkt_' + key);
  if (!it || !ta) return null;
  const txt = ta.value.trim();
  if (t) t.textContent = it.py;
  if (!txt) { r.textContent = ''; return null; }
  if (!hasZh(txt)) { r.textContent = 'ما بيها حروف صينية. بدّل الكيبورد إلى 简体拼音 قبل المايك.'; return null; }
  if (!PP()) { r.textContent = 'لحظة، أداة التقييم تتحمّل…'; loadPP().then(() => check(key)); return null; }
  const g = gradeX(it.zh, txt); if (!g) return null;
  const p = PP()(it.zh.replace(/([\u4e00-\u9fff])儿/g, '$1').replace(/[A-Za-z ]+/g, ''), { type: 'array', nonZh: 'removed' });
  if (t) t.innerHTML = p.map((x, k) => '<span class="s' + (g.st[k] === 1 ? 1 : g.st[k] === 0.5 ? 2 : 0) + '">' + E(x) + '</span>').join(' ');
  r.innerHTML = '<span class="sc ' + (g.pct >= 80 ? 'y' : 'n') + '">' + ard(g.pct) + '٪</span> · سمعتك: <span class="py" style="direction:ltr;unicode-bidi:isolate">' + E(marks(txt)) + '</span>' +
    (g.pct >= 80 ? ' · ممتاز' : ' · اسمع 🐢 وعيدها');
  return { pct: g.pct, heard: txt };
}
function grade(id, q, it) {
  const b = ST(), c = b.cards[id] || { b: 0, py: it.py, zh: it.zh, ar: it.ar, f: it.f };
  if (q === 0) c.b = 0; else if (q === 2) c.b = Math.min(5, (c.b || 0) + 1);
  c.due = addD(tday(), q === 0 ? 1 : IV[c.b]);
  b.cards[id] = c;
}
function saveRec(key) {
  const res = check(key), it = REC[key];
  if (!res) { toast('قل الجملة أولاً'); return; }
  const b = ST();
  b.att.unshift({ t: Date.now(), d: tday(), src: it.src, py: it.py, zh: it.zh, heard: res.heard, sc: res.pct });
  b.att = b.att.slice(0, 300);
  if (!b.cards[key]) grade(key, res.pct >= 80 ? 2 : 0, it);
  save(); toast(res.pct >= 80 ? '✅ انحفظت ' + res.pct + '٪' : '↺ ' + res.pct + '٪ — عيدها على مهل');
}

/* ═══════════ مكوّنات العرض ═══════════ */
const face = w => w === 'suhan' && typeof AVATAR !== 'undefined' ? AVATAR : 'bk/faces/' + ((BD.face && BD.face[w]) || w) + '.jpg';
const who = w => (BD.names && BD.names[w]) || w;
const playBtns = (zh, key) => '<div class="bk-acts"><button class="btn play" data-say="' + E(zh) + '">🔊 اسمع</button><button class="btn play" data-say="' + E(zh) + '" data-slow="1">🐢 على مهل</button>' +
  '<button class="btn play" data-bkfast="' + E(zh) + '">⚡ مثل الصينيين</button>' + (key ? '<button class="btn" data-bkopen="' + key + '">🎙 سجّل</button>' : '') + '</div>';
function lineHTML(l, key, src, opt) {
  reg(key, l, src);
  const me = l.w === 'suhan';
  return '<div class="bk-line' + (me ? ' me' : '') + '" id="bkln_' + key + '"><img src="' + face(l.w) + '" alt=""><div><div class="bk-who">' + E(who(l.w)) + '</div>' +
    '<div class="bk-py bk-tgt" id="bkt_' + key + '">' + E(l.py) + '</div><div class="bk-fs">' + fsH(l.f || '') + '</div><div class="bk-hz">' + E(l.zh) + '</div><div class="bk-ar">' + E(l.ar) + '</div>' +
    (me && opt && opt.cover ? '<div class="bk-acts"><button class="btn" data-bkpeek="' + key + '">👁 اكشف</button></div>' : '') +
    playBtns(l.zh, key) + recBox(key) + '</div></div>';
}
function itemHTML(it, key, src, extra) {
  reg(key, it, src);
  return '<div class="item"><div class="bk-py bk-tgt" id="bkt_' + key + '">' + E(it.py) + '</div>' + (it.f ? '<div class="bk-fs">' + fsH(it.f) + '</div>' : '') +
    '<div class="bk-hz">' + E(it.zh) + '</div><div class="bk-ar">' + E(it.ar) + '</div>' + (extra || '') + playBtns(it.zh, key) + recBox(key) + '</div>';
}
const tabsHTML = (list, cur, attr) => '<div class="bk-tabs">' + list.map(([k, n]) => '<button class="' + (k === cur ? 'on' : '') + '" data-' + attr + '="' + k + '">' + n + '</button>').join('') + '</div>';
const loading = () => '<div class="empty"><b>⏳</b>يتحمّل الكتاب…</div>';

/* ═══════════ السكربتات (المواقف) ═══════════ */
function scripts() {
  const out = BD.scripts.map(s => Object.assign({ grp: 'مواقف عاجلة' }, s));
  BD.lessons.forEach(L => {
    out.push({ id: 'l' + L.no, t: (L.series ? 'الحلقة ' : 'الدرس ') + ard(L.no) + ' · ' + L.title, sub: L.series ? (L.place || '') : 'الحوار الأساسي من الكتاب', grp: L.series ? 'مسلسل البرج' : 'الكتاب', lines: L.dlg, img: L.img, tpl: L.tpl.map(t => t.tpl) });
    if (L.site) out.push(Object.assign({}, L.site, { id: 's' + L.no, t: 'الدرس ' + ard(L.no) + ' · الموقع الحقيقي', grp: 'الكتاب', img: L.no === 4 ? 'bk/img/scn_4.jpg' : L.img }));
  });
  return out;
}
const ORDER = ['joker', 'back', 'radio', 'meeting', 'safety', 'mistake', 'l1', 's1', 'l2', 's2', 'l3', 's3', 'l4', 's4'];
const scriptById = id => scripts().find(s => s.id === id);

/* ═══════════ تبويب: الكتاب ═══════════ */
V.book = () => {
  if (!BD) return loading();
  const u = ST().ui;
  if (!u.les) {
    return '<h2 class="sec">📖 الصينية المنطوقة · من الأساس إلى الموقع</h2><div class="note">كتابك المطبوع نفسه، بس هنا تسمعه بصوت المعلّمة وتسجّل صوتك. كل درس له مكان: <b>١</b> بوابة المخيم، <b>٢</b> المطعم، <b>٣</b> الحفارة، <b>٤</b> المكتب. تذكّر المكان، تجيك الجمل.</div>' +
      '<div class="bk-lessons">' + BD.lessons.map(L => '<button class="bk-lcard" data-bkles="' + L.no + '"><img src="' + L.img + '" alt="" loading="lazy"><div><b>الدرس ' + ard(L.no) + ' · ' + E(L.title) + '</b><span class="py">' + E(L.py) + '</span><br><small>' + E(strip(L.scene)) + '</small></div></button>').join('') + '</div>';
  }
  const L = BD.lessons[u.les - 1], sec = u.lsec || 'dlg';
  let h = '<button class="btn" data-bkback="les" style="margin-bottom:10px">→ كل الدروس</button>' +
    '<div class="bk-hero"><img src="' + L.img + '" alt=""><div class="cap"><span>الدرس ' + ard(L.no) + '</span><b>' + E(L.title) + '</b><span class="py">' + E(L.py) + '</span></div></div>' +
    tabsHTML(L.series ? [['dlg', '🗣️ الحوار'], ['voc', '📚 المفردات'], ['gram', '📐 القواعد'], ['ext', '🪜 التوسيع والقصة']] : [['dlg', '🗣️ الحوار'], ['voc', '📚 المفردات'], ['tpl', '🧩 القوالب'], ['frm', '✨ قوالب صغيرة'], ['gram', '📐 القواعد'], ['ext', '🪜 التوسيع والقصة'], ['site', '🏗️ الموقع الحقيقي'], ['res', '🆘 الإنقاذ والثقافة']], sec, 'bklsec');
  if (sec === 'dlg') {
    h += '<div class="note"><b>المشهد:</b> ' + E(strip(L.scene)) + '</div><ul class="box" style="list-style:none;margin:0 0 10px;padding:0 0 0 0">' + L.goals.map(g => '<li style="padding:4px 12px">🎯 ' + E(g) + '</li>').join('') + '</ul>' + scriptPlayer('l' + L.no);
  } else if (sec === 'voc') {
    h += '<h2 class="sec">مفردات الدرس</h2><div class="grid">' + L.voc.map((v, i) => itemHTML(v, 'v' + L.no + '_' + i, 'L' + L.no + ' مفردات', v.site ? '<div class="badge">موقع</div>' : '')).join('') + '</div>';
  } else if (sec === 'tpl') {
    h += '<h2 class="sec">قوالب هذا الدرس</h2>' + L.tpl.map((t, ti) => '<div class="box"><div class="bk-py" style="font-size:19px">' + E(t.tpl) + '</div><div class="bk-hz">' + E(t.zh) + '</div><div class="bk-ar" style="color:var(--gold)">' + E(t.ar) + '</div>' +
      t.ex.map((e, k) => '<div class="bk-ex">' + inner(e, 'lt' + L.no + '_' + ti + '_' + k, 'L' + L.no + ' قوالب') + '</div>').join('') + '</div>').join('');
  } else if (sec === 'frm') {
    h += '<div class="note">احفظ هذه الخمسة مع هذا الدرس حتى تطلع بلا تفكير.</div>' + L.frames.map(i => frameHTML(BD.frames[i])).join('');
  } else if (sec === 'gram') {
    h += L.gram.map(g => '<div class="box"><b style="color:var(--gold)">' + HS(g.t) + '</b><div class="bk-ar" style="margin:4px 0 8px">' + HS(g.rule) + '</div>' + g.ex.map(e => { const bad = /^خطأ/.test(e[1] || ''); return '<div style="padding:5px 0;border-top:1px dashed var(--line)"' + (bad ? ' class="bk-wrong"' : '') + '><div class="bk-py" style="font-size:16px">' + (bad ? '❌ <s>' + HS(e[0]) + '</s>' : HS(e[0])) + '</div><div class="bk-ar">' + HS(e[1]) + '</div></div>'; }).join('') + '</div>').join('');
  } else if (sec === 'ext') {
    h += '<h2 class="sec">🪜 سلّم التوسيع</h2><div class="box">' + (L.ext || []).map((x, i) => '<div class="bk-ex">' + inner(x, 'ex' + L.no + '_' + i, 'التوسيع ' + L.no) + '</div>').join('') + '</div>' +
      (L.retell ? '<h2 class="sec">📖 القصة</h2><div class="box">' + inner(L.retell, 'rt' + L.no, 'القصة ' + L.no) + '</div>' : '') +
      (L.qa ? '<h2 class="sec">⚡ أسئلة سريعة</h2>' + L.qa.map((x, i) => '<div class="box"><div class="bk-ar" style="color:var(--mut)">' + E(x.ar) + '</div>' + inner({ py: x.q, zh: x.qz, ar: '' }, 'qq' + L.no + '_' + i, 'سؤال') + '<div class="bk-ex">' + inner({ py: x.a, zh: x.az, ar: 'الجواب' }, 'qa' + L.no + '_' + i, 'جواب') + '</div></div>').join('') : '');
  } else if (sec === 'site') {
    h += scriptPlayer('s' + L.no);
  } else {
    const r = L.rescue;
    if (!r) return h;
    h += '<h2 class="sec">🆘 جملة الإنقاذ</h2><div class="box">' + inner(r, 'rs' + L.no, 'L' + L.no + ' إنقاذ') + '<div class="note" style="margin-top:8px">' + E(r.when) + '</div></div>' +
      '<h2 class="sec">' + E(L.culture.t) + '</h2>' + L.culture.items.map((c, i) => '<div class="box" style="display:grid;grid-template-columns:42px minmax(0,1fr);gap:10px"><img src="' + face(c.w) + '" alt="" style="width:42px;height:42px;border-radius:50%"><div>' + inner({ py: c.py, zh: c.zh, ar: c.ar }, 'cu' + L.no + '_' + i, 'L' + L.no + ' ثقافة') + '</div></div>').join('');
  }
  return h;
};
function inner(it, key, src) {
  reg(key, it, src);
  return '<div class="bk-py bk-tgt" id="bkt_' + key + '">' + E(it.py) + '</div>' + (it.f ? '<div class="bk-fs">' + fsH(it.f) + '</div>' : '') + '<div class="bk-hz">' + E(it.zh) + '</div><div class="bk-ar">' + E(it.ar) + '</div>' + playBtns(it.zh, key) + recBox(key);
}
function frameHTML(f) {
  return '<div class="box"><div><span class="bk-num">' + ard(f.n) + '</span><span class="bk-py" style="display:inline;font-size:19px">' + E(f.tpl) + '</span> <span class="bk-hz" style="display:inline">' + E(f.zh) + '</span></div>' +
    '<div class="bk-fs">' + fsH(f.f) + '</div><div class="bk-ar" style="color:var(--gold);font-weight:700">' + E(f.ar) + '</div><div class="bk-ar" style="color:var(--mut)">✎ ' + E(f.tip) + '</div>' +
    f.ex.map((e, k) => '<div class="bk-ex">' + inner(e, 'fr' + f.n + '_' + k, 'قالب صغير ' + f.n) + '</div>').join('') + '</div>';
}

/* ═══════════ مشغّل المحادثة ═══════════ */
function scriptPlayer(id) {
  const s = scriptById(id); if (!s) return '';
  const cover = !!ST().ui.cover;
  return '<div class="bk-acts" style="margin-bottom:8px"><button class="btn play" data-bkplay="' + id + '">▶ شغّل المحادثة كاملة</button><button class="btn" data-bkstop="1">⏹ إيقاف</button>' +
    '<button class="btn' + (cover ? ' ok' : '') + '" data-bkcover="1">🙈 غطّي جملي</button><button class="btn" data-bkrp="' + id + '">🎭 مثّل الدور مع المعلّم</button></div>' +
    (s.tpl && s.tpl.length ? '<div class="note">قوالبها: <span style="direction:ltr;unicode-bidi:isolate">' + s.tpl.map(E).join(' · ') + '</span></div>' : '') +
    '<div class="box ' + (cover ? 'bk-cover' : '') + '" id="bkbox_' + id + '">' + s.lines.map((l, i) => lineHTML(l, 'c_' + id + '_' + i, s.t, { cover })).join('') + '</div>';
}
async function playScript(id) {
  const s = scriptById(id); if (!s) return;
  const tok = ++bkTok;
  const els = s.lines.map((l, i) => document.getElementById('bkln_c_' + id + '_' + i));
  els.forEach(e => e && (e.style.display = 'none'));
  for (let i = 0; i < s.lines.length; i++) {
    if (tok !== bkTok) break;
    const e = els[i];
    if (e) { e.style.display = ''; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; e.classList.add('hl'); e.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    await sayWait(s.lines[i].zh, 0.9);
    if (e) e.classList.remove('hl');
    await sleep(450);
  }
  els.forEach(e => e && (e.style.display = ''));
}

/* ═══════════ تبويب: المواقف ═══════════ */
V.scenes = () => {
  if (!BD) return loading();
  const u = ST().ui;
  if (!u.scn) {
    const all = scripts(), grp = {};
    all.forEach(s => (grp[s.grp] = grp[s.grp] || []).push(s));
    return '<h2 class="sec">🎬 المواقف</h2><div class="note">كل موقف محادثة حقيقية من الشغل. شغّلها كاملة، بعدين غطّي جملك وجاوب من راسك، أو مثّل الدور مع المعلّم.</div>' +
      Object.keys(grp).map(g => '<h3 class="sub2">' + E(g) + '</h3>' + grp[g].map(s => {
        const w = (s.lines.find(l => l.w !== 'suhan') || {}).w || 'suhan', m = ST().mast[s.id];
        return '<button class="bk-step" data-bkscn="' + s.id + '" style="width:100%;text-align:start;margin-bottom:8px"><i style="padding:0;overflow:hidden"><img src="' + face(w) + '" alt="" style="width:34px;height:34px;border-radius:50%"></i><span><b>' + E(s.t) + '</b><small>' + E(s.sub || '') + ' · ' + ard(s.lines.length) + ' أسطر</small></span>' +
          (m ? '<span style="color:var(--green);font-weight:800">✓ ' + ard(Math.round(m * 100)) + '٪</span>' : '<span class="go">افتح</span>') + '</button>';
      }).join('')).join('');
  }
  const s = scriptById(u.scn);
  return '<button class="btn" data-bkback="scn" style="margin-bottom:10px">→ كل المواقف</button>' +
    (s.img ? '<div class="bk-hero"><img src="' + s.img + '" alt=""><div class="cap"><b>' + E(s.t) + '</b><span>' + E(s.sub || '') + '</span></div></div>' : '<h2 class="sec">' + E(s.t) + '</h2><div class="note">' + E(s.sub || '') + '</div>') +
    scriptPlayer(s.id);
};

/* ═══════════ تبويب: اللوحات ═══════════ */
const BSECS = [['gold', '🏆 القوالب الذهبية'], ['frames', '✨ القوالب الصغيرة'], ['pos', '📍 حروف الجر والأماكن'], ['dirs', '🧭 الاتجاهات'], ['verbs', '🏃 الأفعال'], ['tense', '⏱️ الأزمنة'], ['qw', '❓ أدوات السؤال'], ['cmp', '➕ ١+١=٣'], ['fast', '💬 الكلام السريع']];
V.boards = () => {
  if (!BD) return loading();
  const u = ST().ui, sec = u.bsec || 'gold';
  let h = '<h2 class="sec">🧩 لوحات الذاكرة</h2>' + tabsHTML(BSECS, sec, 'bkbsec');
  if (sec === 'gold') h += goldView();
  else if (sec === 'frames') h += '<div class="note">قوالب قصيرة تملأ كلام زملائك كل دقيقة. خمسة مع كل درس.</div>' + [0, 1, 2, 3, 4, 5].map(k => '<h3 class="sub2">' + (k < 4 ? 'مجموعة الدرس ' + ard(k + 1) : 'مجموعة ' + ard(k + 1) + ' · للوحدة الثانية') + '</h3>' + BD.frames.slice(k * 5, k * 5 + 5).map(frameHTML).join('')).join('');
  else if (sec === 'pos') h += posView();
  else if (sec === 'dirs') h += dirsView();
  else if (sec === 'verbs') h += verbsView();
  else if (sec === 'tense') h += tenseView();
  else if (sec === 'qw') h += '<div class="note">كل كلمة سؤال تبقى بمكان الجواب: «هو مَن؟» = «هو فلان». لا تقلب الجملة مثل العربي.</div>' + BD.qw.map((q, i) =>
    '<div class="box"><div><span class="bk-py" style="display:inline;font-size:20px;color:var(--gold)">' + E(q.py) + '</span> <span class="bk-hz" style="display:inline">' + E(q.zh) + '</span> · <b>' + E(q.ar) + '</b></div>' +
    '<div class="bk-ex">' + inner({ py: q.q, zh: q.qz, ar: 'السؤال' }, 'qq' + i, 'أدوات السؤال') + '</div><div class="bk-ex">' + inner({ py: q.a, zh: q.az, ar: 'الجواب' }, 'qa' + i, 'أدوات السؤال') + '</div></div>').join('');
  else if (sec === 'cmp') h += '<div class="note"><b>قاعدة ١+١=٣:</b> كلمتان صغيرتان تلتصقان فتطلع كلمة جديدة منطقية. اضغط أي معادلة وشوفها تتركّب وتسمعها.</div>' + BD.compounds.map((c, i) =>
    '<button class="box" data-bkcmp="' + i + '" style="display:block;width:100%;color:var(--txt)"><div class="bk-eq" id="bkeq' + i + '"><span class="p a"><b>' + E(c.a) + '</b>' + E(c.az) + '<small>' + E(c.am) + '</small></span><span class="op">+</span><span class="p b"><b>' + E(c.b) + '</b>' + E(c.bz) + '<small>' + E(c.bm) + '</small></span><span class="op">=</span><span class="p r"><b>' + E(c.r) + '</b>' + E(c.rz) + '<small>' + E(c.rm) + '</small></span></div><div class="bk-ar" style="color:var(--mut);text-align:center">' + E(c.why) + '</div></button>').join('');
  else h += '<h3 class="sub2">كلمات الحشو: تعطيك وقت تفكّر وكأنك صيني</h3>' + BD.fillers.map((f, i) => '<div class="box">' + inner({ py: f[0], zh: f[1], f: f[2], ar: f[3] }, 'fl' + i, 'الكلام السريع') + '</div>').join('') +
    '<h3 class="sub2">كلمات الشارع: اعرف معناها لما تسمعها</h3>' + BD.street.map((s, i) => '<div class="box"><div class="bk-py">' + E(s[0]) + '</div><div class="bk-hz">' + E(s[1]) + '</div><div class="bk-ar">' + E(s[2]) + ' · <span style="color:' + (s[3] === 'بذيئة' ? 'var(--red)' : 'var(--mut)') + '">' + E(s[3]) + '</span></div><div class="bk-acts">' +
      s[1].split(' · ').map(p => '<button class="btn play" data-say="' + E(p.trim()) + '">🔊 ' + E(p.trim()) + '</button>').join('') + '</div></div>').join('');
  return h;
};
function goldView() {
  const top = !!ST().ui.gtop;
  const list = BD.gold.slice().sort((a, b) => top ? ((a.top || 99) - (b.top || 99)) : a.n - b.n).filter(g => !top || g.top);
  return '<div class="note">قالب واحد، وتبدّل الكلمة اللي بالفراغ فتطلع جملة جديدة. شوف الفراغ يتبدّل قدّامك، واسمع الأمثلة وسجّلها.</div>' +
    '<div class="bk-acts" style="margin-bottom:10px"><button class="btn' + (top ? ' ok' : '') + '" data-bkgtop="1">' + (top ? '✓ الثمانية اليومية فقط' : '⭐ اعرض الثمانية اليومية فقط') + '</button></div>' +
    list.map(g => {
      const slot = E(g.tpl).replace('……', '<span class="bk-slot" data-slots="' + E(g.fills.join('|')) + '">' + E(g.fills[0]) + '</span>');
      return '<div class="box"><div class="bk-gold"><img src="' + g.img + '" alt="" loading="lazy"><div><div><span class="bk-num">' + ard(g.n) + '</span>' + (g.top ? '<span class="bk-daily">يومي #' + ard(g.top) + '</span>' : '') + '</div>' +
        '<div class="t">' + slot + '</div><div class="bk-hz">' + E(g.zh) + '</div><div class="bk-ar" style="color:var(--gold)">' + E(g.ar) + '</div></div></div>' +
        g.ex.map((e, k) => '<div class="bk-ex">' + inner(e, 'g' + g.n + '_' + k, 'قالب ذهبي ' + g.n) + '</div>').join('') + '</div>';
    }).join('');
}

/* ── حروف الجر والأماكن: مشهد متحرك ── */
const POSXY = { 'shàng': [150, 44, 1, 1], 'xià': [150, 188, 1, 1], 'lǐ': [292, 175, .9, 1], 'wài': [342, 190, 1, 1], 'qián': [150, 120, 1.25, 1], 'hòu': [168, 66, .8, .45],
  'zuǒ': [92, 94, 1, 1], 'yòu': [232, 94, 1, 1], 'páng': [28, 188, 1, 1], 'zhōng': [196, 94, 1, 1], 'jìn': [52, 188, 1, 1], 'yuǎn': [340, 40, .55, 1] };
const POSHZ = { 'shàng': '上边', 'xià': '下边', 'lǐ': '里边', 'wài': '外边', 'qián': '前边', 'hòu': '后边', 'zuǒ': '左边', 'yòu': '右边', 'páng': '旁边', 'zhōng': '中间', 'jìn': '近', 'yuǎn': '远' };
function posView() {
  const k = ST().ui.pos || 'shàng', p = BD.pos.find(x => x.k === k), s = BD.sent.find(x => x.zh.includes(POSHZ[k])) || BD.sent[0];
  const [x, y, sc, op] = POSXY[k] || POSXY['shàng'];
  return '<div class="note">اضغط مكان، وشوف الخوذة تروح له، واسمع الجملة. القاعدة: <b>الشي + zài + المكان + كلمة الموقع</b>.</div>' +
    '<div class="bk-stage"><svg viewBox="0 0 370 215" role="img" aria-label="مكتب عليه كمبيوتر وتحته صندوق عدّة">' +
    '<line x1="0" y1="203" x2="370" y2="203" stroke="var(--line2)" stroke-width="2"/>' +
    '<rect x="60" y="106" width="180" height="10" rx="3" fill="#8a6a45"/><rect x="68" y="116" width="8" height="87" fill="#6d5236"/><rect x="224" y="116" width="8" height="87" fill="#6d5236"/>' +
    '<rect x="118" y="58" width="64" height="42" rx="4" fill="#26364d" stroke="#5aa9e6" stroke-width="2"/><rect x="146" y="100" width="8" height="6" fill="#26364d"/>' +
    '<rect x="220" y="86" width="16" height="20" rx="3" fill="#e9eef5" stroke="#94a9c0"/>' +
    '<g class="bk-mover" id="bkMover" style="transform:translate(' + x + 'px,' + y + 'px) scale(' + sc + ');opacity:' + op + '"><path d="M-15 4 A15 14 0 0 1 15 4 Z" fill="#f5c451" stroke="#b9821c" stroke-width="2"/><rect x="-18" y="3" width="36" height="5" rx="2" fill="#f5c451" stroke="#b9821c" stroke-width="1.5"/></g>' +
    '<rect x="262" y="172" width="60" height="31" rx="3" fill="#c0392b" stroke="#7f1d1d" stroke-width="2"/><rect x="280" y="166" width="24" height="6" rx="2" fill="#7f1d1d"/>' +
    '<text x="150" y="134" text-anchor="middle">桌子 zhuōzi</text><text x="150" y="80" text-anchor="middle" style="fill:#cfe3f7">电脑</text><text x="292" y="214" text-anchor="middle" style="font-size:11px">工具箱</text>' +
    '</svg><div class="bk-say" id="bkPosSay">' + posSay(p, s) + '</div></div>' +
    '<div class="bk-chipgrid">' + BD.pos.map(q => '<button class="' + (q.k === k ? 'on' : '') + '" data-bkpos="' + E(q.k) + '"><span class="py">' + E(q.py) + '</span><small>' + E(q.ar) + '</small></button>').join('') + '</div>' +
    '<h3 class="sub2">حروف الجر من سجلّك</h3><div class="grid">' + BD.drills.filter(d => d.tag === 'حروف الجر').map(d => itemHTML(d, 'dr_' + d.id, 'حروف الجر')).join('') + '</div>';
}
function posSay(p, s) {
  reg('ps_' + p.k, s, 'حروف الجر والأماكن');
  return '<div class="bk-py" style="color:var(--gold)">' + E(p.py) + ' · ' + E(p.zh) + ' · ' + E(p.ar) + '</div><div class="bk-py bk-tgt" id="bkt_ps_' + E(p.k) + '">' + E(s.py) + '</div><div class="bk-hz">' + E(s.zh) + '</div><div class="bk-ar">' + E(s.ar) + '</div>' + playBtns(s.zh, 'ps_' + p.k) + recBox('ps_' + p.k);
}
function movePos(k) {
  ST().ui.pos = k; save();
  const p = BD.pos.find(x => x.k === k), s = BD.sent.find(x => x.zh.includes(POSHZ[k])) || BD.sent[0];
  const [x, y, sc, op] = POSXY[k];
  const m = document.getElementById('bkMover');
  if (m) { m.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + sc + ')'; m.style.opacity = op; }
  const box = document.getElementById('bkPosSay'); if (box) box.innerHTML = posSay(p, s);
  document.querySelectorAll('[data-bkpos]').forEach(b => b.classList.toggle('on', b.dataset.bkpos === k));
  say(s.zh, 0.82);
}

/* ── الاتجاهات: سهم يرسم نفسه وعامل يمشي ── */
const DIRP = { L: ['M150 110 H40', -100, 0], R: ['M150 110 H260', 100, 0], F: ['M150 110 V22', 0, -78], B: ['M150 110 V198', 0, 78],
  TL: ['M150 110 V52 Q150 38 136 38 H50', -92, -72], TR: ['M150 110 V52 Q150 38 164 38 H250', 92, -72], S: ['M150 110 h0', 0, 0], U: ['M330 150 V40', 0, 0], D: ['M330 60 V190', 0, 0], C: ['M150 40 V110', 0, 0], G: ['M150 110 V40', 0, 0] };
function dirsView() {
  return '<div class="note">اضغط الاتجاه: السهم يرسم الطريق، والعامل يمشي، والمعلّمة تقولها. إشارات الكرين <b>wǎng shàng / wǎng xià</b> تحرّك الخطّاف.</div>' +
    '<div class="bk-stage"><svg viewBox="0 0 370 220" role="img" aria-label="ساحة فيها عامل وأسهم اتجاهات وكرين">' +
    '<circle cx="150" cy="110" r="96" fill="none" stroke="var(--line2)" stroke-dasharray="4 6"/>' +
    '<text x="150" y="14" text-anchor="middle" style="font-size:11px">前 qián</text><text x="150" y="216" text-anchor="middle" style="font-size:11px">后 hòu</text><text x="24" y="106" text-anchor="middle" style="font-size:11px">左 zuǒ</text><text x="276" y="106" text-anchor="middle" style="font-size:11px">右 yòu</text>' +
    '<path id="bkArrow" class="bk-arrow" d="M150 110 H40"/>' +
    '<g id="bkWalker" class="bk-walker" style="transform:translate(150px,110px)"><circle r="15" fill="#5aa9e6" stroke="#fff" stroke-width="3"/><path d="M-11 -4 A12 11 0 0 1 11 -4 Z" fill="#fff"/></g>' +
    '<g><line x1="300" y1="20" x2="352" y2="20" stroke="#f5c451" stroke-width="5"/><line x1="350" y1="20" x2="350" y2="205" stroke="#f5c451" stroke-width="5"/>' +
    '<g id="bkHook" class="bk-crane" style="transform:translate(0,0)"><line x1="318" y1="20" x2="318" y2="120" stroke="var(--mut)" stroke-width="2"/><path d="M312 120 h12 v8 q0 10 -8 10 q-6 0 -6 -6" fill="none" stroke="var(--txt)" stroke-width="3"/></g></g>' +
    '<g id="bkStop" style="opacity:0;transition:opacity .3s"><polygon points="140,60 160,60 174,74 174,94 160,108 140,108 126,94 126,74" fill="#d6453f"/><text x="150" y="89" text-anchor="middle" style="fill:#fff;font-weight:800">停</text></g>' +
    '</svg><div class="bk-say" id="bkDirSay"></div></div>' +
    '<div class="bk-chipgrid">' + BD.dirs.map((d, i) => '<button data-bkdir="' + i + '"><span class="py">' + E(d.py) + '</span><small>' + E(d.ar) + '</small></button>').join('') + '</div>' +
    '<h3 class="sub2">الأخذ والعطاء والحركة من سجلّك</h3><div class="grid">' + BD.drills.filter(d => d.tag === 'الأخذ والعطاء والحركة').map(d => itemHTML(d, 'dr_' + d.id, 'الحركة')).join('') + '</div>';
}
function doDir(i) {
  const d = BD.dirs[i], [path, dx, dy] = DIRP[d.k] || DIRP.F;
  const a = document.getElementById('bkArrow'), w = document.getElementById('bkWalker'), st = document.getElementById('bkStop'), hk = document.getElementById('bkHook');
  if (a) { a.setAttribute('d', path); a.classList.remove('go'); void a.getBoundingClientRect(); a.classList.add('go'); }
  if (st) st.style.opacity = d.k === 'S' ? 1 : 0;
  if (w) {
    w.style.transition = 'none'; w.style.transform = d.k === 'C' ? 'translate(150px,40px) scale(.6)' : 'translate(150px,110px)'; w.classList.remove('bk-shake');
    void w.getBoundingClientRect(); w.style.transition = '';
    if (d.k === 'S') w.classList.add('bk-shake');
    else if (d.k === 'C') w.style.transform = 'translate(150px,110px) scale(1.3)';
    else if (d.k === 'G') w.style.transform = 'translate(150px,40px) scale(.55)';
    else if (d.k !== 'U' && d.k !== 'D') w.style.transform = 'translate(' + (150 + dx) + 'px,' + (110 + dy) + 'px)';
  }
  if (hk) hk.style.transform = d.k === 'U' ? 'translate(0,-70px)' : d.k === 'D' ? 'translate(0,60px)' : 'translate(0,0)';
  reg('dir' + i, d, 'الاتجاهات');
  const box = document.getElementById('bkDirSay');
  if (box) box.innerHTML = '<div class="bk-py bk-tgt" id="bkt_dir' + i + '" style="color:var(--gold)">' + E(d.py) + '</div><div class="bk-fs">' + fsH(d.f) + '</div><div class="bk-hz">' + E(d.zh) + '</div><div class="bk-ar">' + E(d.ar) + '</div>' + playBtns(d.zh, 'dir' + i) + recBox('dir' + i);
  document.querySelectorAll('[data-bkdir]').forEach(b => b.classList.toggle('on', +b.dataset.bkdir === i));
  say(d.zh, 0.82);
}

/* ── الأفعال بالصور ── */
function verbsView() {
  const v = ST().ui.verb;
  let h = '<div class="note">٢٤ فعل يومي بصورة سوهان. اضغط الصورة: تسمع الجملة وتطلع تحتها للتسجيل.</div>';
  if (v != null) { const x = BD.verbs[v]; h += '<div class="box" style="border-color:var(--gold)"><div class="bk-py" style="font-size:22px;color:var(--gold)">' + E(x.py) + ' ' + E(x.vz) + ' · ' + E(x.ar) + '</div>' + inner({ py: x.s, zh: x.zh, f: x.f, ar: x.sar }, 'vb' + v, 'الأفعال') + '</div>'; }
  return h + '<div class="bk-verbs">' + BD.verbs.map((x, i) => '<button class="bk-verb' + (i === v ? ' on' : '') + '" data-bkverb="' + i + '"><img src="' + x.img + '" alt="" loading="lazy"><div><b>' + E(x.py) + '</b><small>' + E(x.ar) + '</small></div></button>').join('') + '</div>';
}

/* ── الأزمنة ── */
function tenseView() {
  const T = BD.tense;
  const cell = (py, zh) => '<td><button data-say="' + E(zh) + '">' + E(py.replace(' *', '')) + '</button></td>';
  return '<div class="note">الفعل الصيني ما يتغيّر أبداً. الزمن تجيبه كلمة صغيرة: <b>le</b> خلص، <b>zài</b> هسة، <b>yào</b> راح، <b>guo</b> جرّبت قبل. اضغط أي خانة وتسمعها.</div>' +
    '<div class="box" style="overflow-x:auto"><table class="bk-table"><thead><tr><th></th>' + T.head.map(h => '<th>' + E(h[0]) + '<br><span style="direction:ltr;unicode-bidi:isolate">' + E(h[1]) + '</span></th>').join('') + '</tr></thead><tbody>' +
    T.rows.map(r => '<tr><th style="direction:ltr">' + E(r.v) + '</th>' + r.py.map((p, i) => cell(p, r.zh[i])).join('') + '</tr>').join('') +
    '<tr><th>' + 'النفي' + '</th>' + T.neg.py.map((p, i) => cell(p, T.neg.zh[i])).join('') + '</tr></tbody></table></div>' +
    '<h3 class="sub2">كلمات الوقت: تجي أول الجملة</h3><div class="bk-chipgrid">' + T.time.map(t => '<button data-say="' + E(t[1]) + '"><span class="py">' + E(t[0]) + '</span><small>' + E(t[2]) + '</small></button>').join('') + '</div>';
}

/* ═══════════ تبويب: المعلّم ═══════════ */
function session() {
  const b = ST(), d = tday();
  if (b.t && b.t.d === d) return b.t;
  const due = Object.entries(b.cards).filter(([id, c]) => c.due <= d).sort((a, c) => a[1].due.localeCompare(c[1].due)).slice(0, 10).map(([id]) => id);
  const nw = [];
  for (let k = 0; k < 3 && b.dn < BD.drills.length; k++, b.dn++) nw.push('+' + BD.drills[b.dn].id);
  b.t = { d, step: 0, rq: due.concat(nw), ri: 0, rok: 0, rn: 0, show: false, sid: ORDER[Math.min(b.cur, ORDER.length - 1)], rpi: 0, rph: 0, rpt: 0, rres: {}, lvl: 2, tg: b.tpl % BD.gold.length, txt: '', done: false };
  b.days[d] = b.days[d] || { done: false };
  save();
  return b.t;
}
const GORDER = () => BD.gold.slice().sort((a, c) => (a.top || 99) - (c.top || 99) || a.n - c.n);
function cardItem(id) {
  if (id[0] === '+') { const x = BD.drills.find(z => z.id === id.slice(1)); return x && { py: x.py, zh: x.zh, ar: x.ar, f: x.f }; }
  return ST().cards[id];
}
const STEPN = [['🧠', 'مراجعة', 'جمل الأيام اللي فاتت'], ['🎭', 'موقف اليوم', 'اسمع، ومثّل دورك'], ['🏆', 'قالب اليوم', 'اسمع الأمثلة وسجّلها'], ['✍️', 'اكتب وأرسل', 'جملك لمعلّمك']];
V.teach = () => {
  if (!BD) return loading();
  const t = session(), b = ST(), s = scriptById(t.sid);
  let h = '<h2 class="sec">👨‍🏫 معلّمك اليوم</h2><div class="bk-steps" style="margin-bottom:12px">' + STEPN.map((x, i) =>
    '<div class="bk-step' + (t.done || i < t.step ? ' done' : i === t.step ? ' cur' : '') + '"><i>' + (t.done || i < t.step ? '✓' : x[0]) + '</i><span><b>' + x[1] + '</b><small>' + (i === 1 ? E(s.t) : x[2]) + '</small></span><span></span></div>').join('') + '</div>';
  if (t.done) return h + doneCard(t, s);
  if (t.step === 0) h += reviewStep(t);
  else if (t.step === 1) h += rpStep(t, s);
  else if (t.step === 2) h += tplStep(t);
  else h += writeStep(t, s);
  return h;
};
function reviewStep(t) {
  if (t.ri >= t.rq.length) return '<div class="bk-card"><b style="font-size:18px">' + (t.rq.length ? 'خلصت المراجعة 👏' : 'ماكو مراجعة اليوم') + '</b><div class="bk-ar" style="margin-top:6px">' +
    (t.rn ? 'عرفت ' + ard(t.rok) + ' من ' + ard(t.rn) + '. اللي ما عرفتها ترجع لك باچر.' : 'نبدأ بموقف اليوم.') + '</div><button class="bk-big" data-bknext="1">التالي: موقف اليوم ←</button></div>';
  const raw = t.rq[t.ri], it = cardItem(raw);
  if (!it) { t.ri++; return reviewStep(t); }
  const head = '<div class="bk-row" style="margin:0;justify-content:space-between;align-items:center"><span class="bk-who">' + ard(t.ri + 1) + ' / ' + ard(t.rq.length) + '</span></div>';
  if (raw[0] === '+') return '<div class="bk-card">' + head + '<b style="color:var(--gold)">جملة جديدة من سجلّك</b><div class="bk-ar" style="margin:4px 0">اسمعها وقلها ٣ مرات بصوت عالي.</div>' +
    '<div class="bk-py" style="font-size:21px">' + E(it.py) + '</div><div class="bk-fs">' + fsH(it.f || '') + '</div><div class="bk-hz">' + E(it.zh) + '</div><div class="bk-ar">' + E(it.ar) + '</div>' + playBtns(it.zh) + '<button class="bk-big" data-bklearn="1">حفظتها ✓</button></div>';
  let h = '<div class="bk-card">' + head + '<div class="bk-ar" style="color:var(--mut)">شلون تقولها بالصيني؟</div><div class="bk-q">' + E(it.ar) + '</div>';
  if (!t.show) return h + '<button class="bk-big" data-bkshow="1">قلتها بصوت عالي — اكشف</button></div>';
  return h + '<div class="item" style="border-color:var(--gold)"><div class="bk-py" style="font-size:21px">' + E(it.py) + '</div><div class="bk-fs">' + fsH(it.f || '') + '</div><div class="bk-hz">' + E(it.zh) + '</div>' + playBtns(it.zh) + '</div>' +
    '<div class="bk-row"><button class="bk-bad" data-bkg="0">ما عرفتها</button><button class="bk-ok" data-bkg="2">عرفتها</button></div></div>';
}
function hintOf(py) { return py.split(/\s+/).map(w => w.replace(/(\p{L})(\p{L}*)/u, (m, a, c) => a + '·'.repeat(c.length))).join(' '); }
function rpStep(t, s) {
  const L = s.lines, i = t.rpi;
  if (i >= L.length) {
    const pct = t.rpt ? t.rph / t.rpt : 1;
    return '<div class="bk-card"><b style="font-size:20px">' + (pct >= 0.8 ? 'أحسنت! ' : '') + 'النتيجة ' + ard(Math.round(pct * 100)) + '٪</b><div class="bk-bar" style="margin:10px 0"><i style="width:' + Math.round(pct * 100) + '%"></i></div>' +
      '<div class="bk-ar">' + (pct >= 0.8 ? 'هذا الموقف صار بلسانك. باچر يبدأ موقف جديد.' : 'تحتاج ٨٠٪ حتى تنتقل. باچر تعيده، أو عيده هسة.') + '</div>' +
      '<div class="bk-row">' + (pct < 0.8 ? '<button class="btn" data-bkrpagain="1">↺ عيده هسة</button>' : '') + '<button class="bk-big" data-bknext="1" style="margin:0">التالي: قالب اليوم ←</button></div></div>';
  }
  const l = L[i], me = l.w === 'suhan';
  let h = '<div class="bk-card"><div class="bk-row" style="margin:0 0 8px;align-items:center"><span class="bk-who" style="flex:1">' + E(s.t) + ' · ' + ard(i + 1) + '/' + ard(L.length) + '</span>' +
    (i === 0 ? '<button class="btn play" data-bkplay="' + s.id + '">▶ اسمع المحادثة أول</button>' : '') + '</div>' +
    '<div class="bk-acts" style="margin-bottom:8px"><span class="bk-who">التلميح:</span>' + [[1, 'اللفظ السريع'], [2, 'أول حرف'], [3, 'المعنى فقط']].map(([v, n]) => '<button class="btn' + (t.lvl === v ? ' ok' : '') + '" data-bklvl="' + v + '">' + n + '</button>').join('') + '</div>';
  if (!me) {
    reg('rp_' + i, l, s.t);
    return h + '<div class="bk-line" style="border:0"><img src="' + face(l.w) + '" alt=""><div><div class="bk-who">' + E(who(l.w)) + '</div><div class="bk-py">' + E(l.py) + '</div><div class="bk-fs">' + fsH(l.f) + '</div><div class="bk-ar">' + E(l.ar) + '</div>' + playBtns(l.zh) + '</div></div>' +
      '<button class="bk-big" data-bkrpn="1">' + (L[i + 1] && L[i + 1].w === 'suhan' ? 'دورك ←' : 'التالي ←') + '</button></div>';
  }
  const key = 'rpm_' + s.id + '_' + i; reg(key, l, s.t);
  h += '<div class="bk-ar" style="color:var(--mut)">دورك. قلها بالصيني:</div><div class="bk-q">' + E(l.ar) + '</div>' +
    (t.lvl === 1 ? '<div class="bk-fs" style="margin-bottom:8px">' + fsH(l.f) + '</div>' : t.lvl === 2 ? '<div class="bk-hint" style="margin-bottom:8px">' + E(hintOf(l.py)) + '</div>' : '');
  if (!t.rres[i]) return h + '<div class="bk-rec"><textarea id="bkh_' + key + '" placeholder="قلها بمايك الكيبورد الصيني، أو قلها بصوت عالي واكشف"></textarea><div id="bkr_' + key + '" class="bk-ar"></div></div>' +
    '<div class="bk-row"><button class="btn" data-bkrpchk="' + key + '">تحقق من صوتي</button><button class="bk-ok" data-bkrpsaid="1">قلتها — اكشف</button></div></div>';
  return h + '<div class="item" style="border-color:var(--gold)"><div class="bk-py bk-tgt" id="bkt_' + key + '" style="font-size:20px">' + E(l.py) + '</div><div class="bk-fs">' + fsH(l.f) + '</div><div class="bk-hz">' + E(l.zh) + '</div>' + playBtns(l.zh) + '</div>' +
    (t.rres[i].sc != null ? '<div class="bk-ar" style="margin:6px 0">صوتك: <b style="color:' + (t.rres[i].sc >= 80 ? 'var(--green)' : 'var(--red)') + '">' + ard(t.rres[i].sc) + '٪</b></div>' : '') +
    '<div class="bk-row"><button class="bk-bad" data-bkrpm="0">غلطت</button><button class="bk-ok" data-bkrpm="1">صح</button></div></div>';
}
function tplStep(t) {
  const g = GORDER()[t.tg % BD.gold.length];
  const slot = E(g.tpl).replace('……', '<span class="bk-slot" data-slots="' + E(g.fills.join('|')) + '">' + E(g.fills[0]) + '</span>');
  return '<div class="bk-card"><div class="bk-gold"><img src="' + g.img + '" alt=""><div><span class="bk-num">' + ard(g.n) + '</span>' + (g.top ? '<span class="bk-daily">يومي #' + ard(g.top) + '</span>' : '') +
    '<div class="t" style="font-size:20px;font-weight:800;direction:ltr;text-align:left">' + slot + '</div><div class="bk-hz">' + E(g.zh) + '</div><div class="bk-ar" style="color:var(--gold)">' + E(g.ar) + '</div></div></div>' +
    '<div class="bk-ar" style="margin:8px 0">اسمع كل مثال بالسرعات الثلاث، وسجّله مرة. استعمل القالب اليوم مع زميل حقيقي.</div>' +
    g.ex.map((e, k) => '<div class="bk-ex">' + inner(e, 'g' + g.n + '_' + k, 'قالب ذهبي ' + g.n) + '</div>').join('') +
    '<button class="bk-big" data-bknext="1">سجّلتها، التالي ←</button></div>';
}
function writeStep(t, s) {
  const g = GORDER()[t.tg % BD.gold.length];
  return '<div class="bk-card"><b style="font-size:18px">اكتب ٣ جمل عن شغلك اليوم</b><div class="bk-ar" style="margin:6px 0">بالبنيين (النبرات مو شرط)، واستعمل قالب اليوم <span style="direction:ltr;unicode-bidi:isolate;color:var(--gold)">' + E(g.tpl) + '</span> أو قوالب الموقف. بعدين انسخها وأرسلها لمعلّمك يصحّحها، وارجع اكتب الصحيح بدفترك.</div>' +
    '<textarea id="bkWrite" style="width:100%;min-height:110px;border-radius:12px;border:1px solid var(--line2);background:var(--bg);color:var(--txt);padding:10px;font-size:16px;font-family:inherit" placeholder="Wǒ jīntiān qù zuàntái.">' + E(t.txt || '') + '</textarea>' +
    '<div class="bk-row"><button class="btn" data-bkcopy="1">⧉ انسخ تقرير اليوم مع جملي</button><a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener" style="text-decoration:none">💬 افتح Claude</a></div>' +
    '<button class="bk-big" data-bkfinish="1">سكّر جلسة اليوم ✓</button></div>';
}
function report(t, s) {
  const pct = t.rpt ? Math.round(t.rph / t.rpt * 100) : 0;
  const today = ST().att.filter(a => a.d === t.d);
  return 'تقرير سوهان · ' + t.d + '\nالمراجعة: ' + t.rok + ' من ' + t.rn + '\nموقف اليوم: ' + s.t + ' · ' + pct + '%\n' +
    (today.length ? 'تسجيلاتي:\n' + today.slice(0, 15).map(a => '- ' + a.py + ' → ' + a.sc + '%').join('\n') + '\n' : '') +
    'جملي (صحّحها لي):\n' + (t.txt || '').trim();
}
function doneCard(t, s) {
  const nx = scriptById(ORDER[Math.min(ST().cur, ORDER.length - 1)]);
  return '<div class="bk-card"><b style="font-size:20px">خلصت جلسة اليوم 👏</b><div class="bk-ar" style="margin:6px 0">أيام متتالية: <b>' + ard(ST().streak || 1) + '</b> · باچر: ' + E(nx.t) + (nx.id === s.id ? ' (إعادة حتى ٨٠٪)' : '') + '</div>' +
    '<div class="bk-row"><button class="btn" data-bkcopy="1">⧉ انسخ التقرير</button><button class="btn" data-go="scenes">🎬 تدرّب أكثر</button></div></div>';
}

/* ═══════════ الصفحة الرئيسية: بطاقة المعلّم ═══════════ */
const _home = V.home;
V.home = () => {
  let card = '';
  if (BD) {
    const t = session(), s = scriptById(t.sid);
    card = '<div class="box" style="border-color:var(--gold);display:flex;gap:12px;align-items:center"><div style="font-size:30px">👨‍🏫</div><div style="flex:1;min-width:0"><b>معلّمك اليوم</b><div class="bk-ar" style="color:var(--mut)">' +
      (t.done ? 'خلّصت جلسة اليوم ✓' : 'الخطوة ' + ard(t.step + 1) + ' من ٤ · ' + E(s.t)) + '</div><div class="bk-bar" style="margin-top:6px"><i style="width:' + (t.done ? 100 : t.step * 25) + '%"></i></div></div>' +
      '<button class="bk-step" data-go="teach" style="display:block;padding:9px 12px;background:var(--gold);color:#12233b;border:0;font-weight:800;border-radius:11px">' + (t.done ? 'افتح' : 'كمّل') + '</button></div>' +
      '<div class="bk-acts" style="margin-bottom:12px"><button class="btn" data-go="book">📖 الكتاب</button><button class="btn" data-go="boards">🧩 اللوحات</button><button class="btn" data-go="scenes">🎬 المواقف</button></div>';
  }
  const html = _home();
  let pc = ''; try { pc = profileCard(); } catch (e) {}
  const i = pc ? html.indexOf(pc) : -1;
  return i >= 0 ? html.slice(0, i + pc.length) + card + html.slice(i + pc.length) : card + html;
};

/* ═══════════ الأحداث ═══════════ */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-bkles],[data-bklsec],[data-bkback],[data-bkbsec],[data-bkscn],[data-bkplay],[data-bkstop],[data-bkcover],[data-bkpeek],[data-bkopen],[data-bksave],[data-bkfast],[data-bkgtop],[data-bkpos],[data-bkdir],[data-bkverb],[data-bkcmp],[data-bkrp],[data-bknext],[data-bklearn],[data-bkshow],[data-bkg],[data-bklvl],[data-bkrpn],[data-bkrpchk],[data-bkrpsaid],[data-bkrpm],[data-bkrpagain],[data-bkcopy],[data-bkfinish]');
  if (!t) return;
  const d = t.dataset, b = ST(), u = b.ui;
  const rr = () => { save(); render(); };
  if (d.bkles) { u.les = +d.bkles; u.lsec = 'dlg'; rr(); window.scrollTo(0, 0); return; }
  if (d.bklsec) { u.lsec = d.bklsec; rr(); return; }
  if (d.bkback) { if (d.bkback === 'les') u.les = 0; else u.scn = ''; stopAll(); rr(); window.scrollTo(0, 0); return; }
  if (d.bkbsec) { u.bsec = d.bkbsec; rr(); return; }
  if (d.bkscn) { u.scn = d.bkscn; rr(); window.scrollTo(0, 0); return; }
  if (d.bkplay) { playScript(d.bkplay); return; }
  if (d.bkstop) { stopAll(); return; }
  if (d.bkcover) { u.cover = !u.cover; rr(); return; }
  if (d.bkpeek) { const l = document.getElementById('bkln_' + d.bkpeek); l && l.classList.add('show'); return; }
  if (d.bkopen) { const r = document.getElementById('bkrb_' + d.bkopen); if (r) { r.hidden = !r.hidden; if (!r.hidden) { loadPP(); const ta = document.getElementById('bkh_' + d.bkopen); ta && ta.focus(); } } return; }
  if (d.bksave) { saveRec(d.bksave); return; }
  if (d.bkfast) { say(d.bkfast, 1.2); return; }
  if (d.bkgtop) { u.gtop = !u.gtop; rr(); return; }
  if (d.bkpos) { movePos(d.bkpos); return; }
  if (d.bkdir) { doDir(+d.bkdir); return; }
  if (d.bkverb) { u.verb = +d.bkverb; rr(); const x = BD.verbs[u.verb]; say(x.zh, 0.82); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  if (d.bkcmp) { const q = document.getElementById('bkeq' + d.bkcmp); if (q) { q.classList.remove('play'); void q.offsetWidth; q.classList.add('play'); } say(BD.compounds[+d.bkcmp].rz, 0.82); return; }
  if (d.bkrp) { if (window.BKPLAN) { BKPLAN.roleplay(d.bkrp); return; } const s = session(); s.sid = d.bkrp; s.step = 1; s.rpi = 0; s.rph = 0; s.rpt = 0; s.rres = {}; s.done = false; save(); go('teach'); return; }
  const s = session();
  if (d.bknext) { s.step++; if (s.step === 1) { s.rpi = 0; s.rph = 0; s.rpt = 0; s.rres = {}; } rr(); window.scrollTo(0, 0); return; }
  if (d.bklearn) { const id = s.rq[s.ri].slice(1), it = cardItem(s.rq[s.ri]); b.cards['dr_' + id] = { b: 0, due: addD(tday(), 1), py: it.py, zh: it.zh, ar: it.ar, f: it.f }; s.ri++; rr(); return; }
  if (d.bkshow) { s.show = true; render(); const it = cardItem(s.rq[s.ri]); it && say(it.zh, 0.82); return; }
  if (d.bkg != null) { const q = +d.bkg, id = s.rq[s.ri], it = cardItem(id); grade(id, q, it); s.rn++; if (q) s.rok++; s.ri++; s.show = false; rr(); return; }
  if (d.bklvl) { s.lvl = +d.bklvl; rr(); return; }
  if (d.bkrpn) { s.rpi++; rr(); const sc = scriptById(s.sid), l = sc.lines[s.rpi]; if (l && l.w !== 'suhan') say(l.zh, 0.82); return; }
  if (d.bkrpchk) { const r = check(d.bkrpchk); if (r) { s.rres[s.rpi] = { sc: r.pct }; rr(); const l = scriptById(s.sid).lines[s.rpi]; say(l.zh, 0.82); } else toast('قل الجملة بمايك الكيبورد الصيني أول'); return; }
  if (d.bkrpsaid) { s.rres[s.rpi] = { sc: null }; rr(); const l = scriptById(s.sid).lines[s.rpi]; say(l.zh, 0.82); return; }
  if (d.bkrpm != null) {
    const ok = +d.bkrpm, sc = scriptById(s.sid), l = sc.lines[s.rpi], id = 'c_' + sc.id + '_' + s.rpi;
    s.rpt++; if (ok) s.rph++;
    if (!b.cards[id]) b.cards[id] = { b: ok ? 1 : 0, due: addD(tday(), ok ? 2 : 1), py: l.py, zh: l.zh, ar: l.ar, f: l.f }; else grade(id, ok ? 2 : 0, l);
    s.rpi++; rr(); const n = sc.lines[s.rpi]; if (n && n.w !== 'suhan') say(n.zh, 0.82); return;
  }
  if (d.bkrpagain) { s.rpi = 0; s.rph = 0; s.rpt = 0; s.rres = {}; rr(); return; }
  if (d.bkcopy) {
    const w = document.getElementById('bkWrite'); if (w) s.txt = w.value; save();
    const txt = report(s, scriptById(s.sid));
    (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('⧉ انتسخ — الصقه عند معلّمك'), () => { prompt('انسخ التقرير', txt); });
    return;
  }
  if (d.bkfinish) {
    const w = document.getElementById('bkWrite'); if (w) s.txt = w.value;
    const pct = s.rpt ? s.rph / s.rpt : 1;
    if (pct >= 0.8) { b.mast[s.sid] = Math.max(b.mast[s.sid] || 0, pct); if (ORDER[b.cur] === s.sid && b.cur < ORDER.length - 1) b.cur++; }
    b.tpl = (b.tpl || 0) + 1;
    const dd = tday(); if (b.last !== dd) { b.streak = b.last === addD(dd, -1) ? (b.streak || 0) + 1 : 1; b.last = dd; }
    b.days[dd] = { done: true, s: s.sid, p: Math.round(pct * 100) };
    s.done = true; rr(); window.scrollTo(0, 0); toast('👏 خلصت جلسة اليوم'); return;
  }
});
document.addEventListener('input', e => { const id = e.target.id || ''; if (id.startsWith('bkh_')) check(id.slice(4)); if (id === 'bkWrite' && S.bk && S.bk.t) { S.bk.t.txt = e.target.value; save(); } });

/* الفراغ المتحرك في القوالب الذهبية */
setInterval(() => {
  document.querySelectorAll('.bk-slot[data-slots]').forEach(el => {
    const a = el.dataset.slots.split('|'); if (a.length < 2) return;
    const i = ((+el.dataset.i || 0) + 1) % a.length; el.dataset.i = i; el.textContent = a[i];
    el.classList.remove('bk-slot'); void el.offsetWidth; el.classList.add('bk-slot');
  });
}, 2400);

/* ═══════════ التبويبات والتحميل ═══════════ */
const NEW = [['teach', '👨‍🏫', 'المعلّم'], ['book', '📖', 'الكتاب'], ['boards', '🧩', 'اللوحات'], ['scenes', '🎬', 'المواقف']];
const hi = TABS.findIndex(x => x[0] === 'home');
NEW.slice().reverse().forEach(n => { if (!TABS.some(x => x[0] === n[0])) TABS.splice(hi + 1, 0, n); });
Promise.all([
  fetch('bk/book_data.json').then(r => r.json()),
  fetch('bk/a/list.json', { cache: 'no-cache' }).then(r => r.json()).catch(() => [])
]).then(([d, list]) => {
  const clean = o => typeof o === 'string' ? o.replace(/<span class="py">(.*?)<\/span>/g, '$1').replace(/<\/?[a-z][^>]*>/gi, '') : Array.isArray(o) ? o.map(clean) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, clean(v)])) : o;
  BD = clean(d); list.forEach(h => CLIPS.add(h));
  window.BK = { BD, CLIPS, fnv, say: (t, r) => say(t, r), sayWait, sayPy, sayPyWait, fsH, face, who, ST, ard, tday, addD, sleep, strip, loadPP, gradeX, marks, hasZh, PP, scriptById, scripts, playBtns, inner, frameHTML, grade, GORDER, playScript: id => playScript(id), stop: () => { bkTok++; try { AU.pause(); } catch (e) {} try { seqStop = true; speechSynthesis.cancel(); } catch (e) {} } };
  document.dispatchEvent(new Event('bk-ready'));
  render();
}).catch(() => toast('⚠️ ما تحمّل الكتاب، حدّث الصفحة'));
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
render();
})();
