/* ═══════════ مسار الدروس بأسلوب تطبيقات التعلّم ═══════════
   كل درس من الكتاب = ٩ محطات بنفس استراتيجية الكتاب:
   استمع ← الحوار ← البناء ← الكلمات ← القواعد ← التبديل ← التحويل والرد ← الأدوار ← الاختبار
   كل محطة تمارين تفاعلية، ونجوم، ونقاط، والمحطة التالية تنفتح لما تخلص اللي قبلها.
   + شريط سفلي ثابت بخمس أزرار بدل الشريط اللي ينسحب، و«المزيد» يجمع باقي الأقسام. */
(function () {
'use strict';
const HS = s => E(s).replace(/&lt;(\/?)(b|span)(?: class=&quot;py&quot;)?&gt;/g, (m, sl, t) => '<' + sl + (t === 'span' && !sl ? 'span class="py"' : t) + '>');

if (typeof V === 'undefined') return;
let K = null;
const $q = s => document.querySelector(s);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);
const STN = [
  ['listen', '🎧', 'استمع', 'التقط الإيقاع قبل المعنى'],
  ['dlg', '🗣️', 'الحوار', 'ردّد كل جملة خلف المعلّمة'],
  ['build', '🧱', 'البناء', 'الجملة الطويلة من آخرها'],
  ['words', '📚', 'الكلمات', 'اختبار سريع بالكلمات'],
  ['gram', '🧩', 'القواعد', 'رتّب الجملة صح'],
  ['subs', '🔁', 'التبديل', 'بدّل كلمة وقل الجملة'],
  ['trans', '🔄', 'التحويل والرد', 'حوّل وجاوب بسرعة'],
  ['ext', '🪜', 'التوسيع', 'طوّل الجملة درجة درجة'],
  ['retell', '📖', 'احكها كقصة', 'الحوار بكلامك وأسئلة سريعة'],
  ['role', '🎭', 'الأدوار', 'مثّل وقل ما تراه'],
  ['test', '🏁', 'اختبار الدرس', '٨٠٪ وتنفتح الدرس الجاي']
];
function P() {
  const b = K.ST(); b.path = b.path || {}; b.xp = b.xp || 0; b.xpd = b.xpd || {};
  return b;
}
const rec = (n, k) => ((P().path[n] || {})[k]) || null;
function unlocked(n, i) {
  if (n > 1) { const t = rec(n - 1, 'test'); if (!t || t.stars < 1) return false; }
  return i === 0 || !!(rec(n, STN[i - 1][0]) && rec(n, STN[i - 1][0]).stars >= 1);
}
function nextStation() {
  for (const L of K.BD.lessons) for (let i = 0; i < STN.length; i++) {
    const r = rec(L.no, STN[i][0]);
    if (!r || r.stars < 1) return unlocked(L.no, i) ? [L.no, i] : null;
  }
  return null;
}
const xpToday = () => P().xpd[K.tday()] || 0;
const lessonStars = n => STN.reduce((a, s) => a + ((rec(n, s[0]) || {}).stars || 0), 0);

/* ═══════════ الشريط السفلي الثابت ═══════════ */
const MAIN = [['home', '🏠', 'الرئيسية'], ['path', '🗺️', 'الدروس'], ['scenes', '🎬', 'المواقف'], ['boards', '🧩', 'اللوحات'], ['more', '☰', 'المزيد']];
window.nav = function () {
  const d = typeof dueList === 'function' ? dueList().length : 0;
  const cur = MAIN.some(m => m[0] === S.tab) ? S.tab : 'more';
  $q('#nav').innerHTML = MAIN.map(t => '<button class="nb bk-nb' + (cur === t[0] ? ' on' : '') + '" data-tab="' + t[0] + '"><b>' + t[1] + '</b>' + t[2] +
    (t[0] === 'home' && d ? '<span class="dot">' + d + '</span>' : '') + '</button>').join('');
};
V.more = () => {
  const items = [['teach', '👨‍🏫', 'المعلّم', 'جلسة اليوم'], ['book', '📖', 'الكتاب', 'الدروس كمرجع']].concat(
    TABS.filter(t => !['home', 'teach', 'book', 'boards', 'scenes', 'path', 'more'].includes(t[0])).map(t => [t[0], t[1], t[2], '']));
  return '<h2 class="sec">☰ كل الأقسام</h2><div class="bk-more">' + items.map(t => '<button data-tab="' + t[0] + '"><b>' + t[1] + '</b><span>' + E(t[2]) + '</span>' + (t[3] ? '<small>' + E(t[3]) + '</small>' : '') + '</button>').join('') + '</div>';
};

/* ═══════════ صفحة الدروس (المسار) ═══════════ */
V.path = () => {
  if (!K) return '<div class="empty"><b>⏳</b>يتحمّل…</div>';
  const nx = nextStation(), xp = xpToday(), goal = 100, pct = Math.min(100, Math.round(xp / goal * 100));
  let h = '<div class="bk-pathtop"><div class="bk-ring" style="--p:' + pct + '"><span>' + K.ard(xp) + '<small>/' + K.ard(goal) + '</small></span></div>' +
    '<div style="flex:1;min-width:0"><b>هدف اليوم: ' + K.ard(goal) + ' نقطة</b><div class="bk-mut">🔥 ' + K.ard(K.ST().streak || 0) + ' يوم متتالي · ⭐ ' + K.ard(K.BD.lessons.reduce((a, L) => a + lessonStars(L.no), 0)) + ' نجمة</div></div>' +
    (nx ? '<button class="bk-go" data-bkst="' + nx[0] + '_' + nx[1] + '">كمّل ▶</button>' : '') + '</div>';
  let idx = 0;
  K.BD.lessons.forEach(L => {
    const open = unlocked(L.no, 0);
    h += (L.no === 5 ? '<div class="bk-season">🏗️ مسلسل البرج: الأخذ والعطاء · الحلقات ٥–١٢</div>' : '') + '<div class="bk-unit' + (open ? '' : ' lock') + '"><img src="' + L.img + '" alt=""><div><small>' + (L.series ? 'الحلقة ' : 'الدرس ') + K.ard(L.no) + (L.place ? ' · ' + E(L.place) : '') + '</small><b>' + E(L.title) + '</b><span class="py">' + E(L.py) + '</span></div><em>' + K.ard(lessonStars(L.no)) + '/' + K.ard(STN.length * 3) + ' ⭐</em></div><div class="bk-path">';
    STN.forEach((s, i) => {
      const r = rec(L.no, s[0]), un = unlocked(L.no, i), isNext = nx && nx[0] === L.no && nx[1] === i;
      const x = [0, 62, 90, 62, 0, -62, -90, -62][i % 8];
      h += '<div class="bk-node' + (r && r.stars ? ' done' : '') + (un ? '' : ' lock') + (isNext ? ' next' : '') + '" style="--x:' + x + 'px;animation-delay:' + (idx++ * 40) + 'ms">' +
        (isNext ? '<div class="bk-me"><img src="' + K.face('suhan') + '" alt=""><span>ابدأ</span></div>' : '') +
        '<button data-bkst="' + L.no + '_' + i + '" aria-label="' + E(s[2]) + '">' + (un ? s[1] : '🔒') + '</button>' +
        '<div class="bk-st">' + [1, 2, 3].map(k => '<i class="' + (r && r.stars >= k ? 'on' : '') + '">★</i>').join('') + '</div><span>' + E(s[2]) + '</span></div>';
    });
    h += '</div>';
  });
  return h + '<div class="note" style="margin-top:14px">كل محطة تمشي بنفس طريقة الكتاب. تقدر تعيد أي محطة خلّصتها حتى تاخذ ٣ نجوم.</div>';
};

/* ═══════════ بناء التمارين لكل محطة ═══════════ */
const line = (py, zh, ar, f) => ({ py, zh, ar, f });
function mcqListen(lines, n) {
  return pick(lines.filter(l => l.zh), n).map(l => {
    const opts = shuffle([l.ar].concat(pick(lines.filter(x => x.ar !== l.ar), 3).map(x => x.ar)));
    return { type: 'mcq', title: 'اسمع واختار المعنى', audio: l, q: '🔊', opts, ok: opts.indexOf(l.ar), ans: l };
  });
}
function orderOf(l, title) {
  const words = l.py.replace(/[,.!?;:，。！？]/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length < 2 || words.length > 8) return null;
  return { type: 'order', title: title || 'رتّب الكلمات', q: l.ar, words, ans: l };
}
function build(n, st) {
  const L = K.BD.lessons[n - 1], dl = L.dlg.map(d => line(d.py, d.zh, d.ar, d.f));
  if (st === 'listen') {
    return [{ type: 'info', title: 'قبل ما تسمع', html: '<div class="bk-list">' + L.listen.passes.map((p, i) => '<div><b>' + K.ard(i + 1) + '. ' + E(p[0]) + '</b><br>' + E(p[1]) + '</div>').join('') + '</div><div class="bk-mut" style="margin-top:10px">' + L.listen.hear.map(E).join('<br>') + '</div>', playAll: dl }]
      .concat(mcqListen(dl, 4));
  }
  if (st === 'dlg') {
    const steps = dl.map((l, i) => ({ type: 'shadow', title: 'ردّد الجملة ' + K.ard(i + 1) + ' من ' + K.ard(dl.length), who: L.dlg[i].w, ans: l }));
    return steps.concat(dl.map(l => orderOf(l, 'رتّب جملة من الحوار')).filter(Boolean).slice(0, 2));
  }
  if (st === 'build') {
    const out = [{ type: 'info', title: 'البناء من الآخر', html: '<p>' + E(L.build_how) + '</p>' }];
    L.build.forEach(c => {
      out.push({ type: 'chain', title: c.from, steps: c.steps });
      const last = c.steps[c.steps.length - 1]; const o = orderOf(line(last[0], '', last[1]), 'رتّب الجملة اللي بنيتها'); if (o) out.push(o);
    });
    return out;
  }
  if (st === 'words') {
    const v = L.voc.map(x => line(x.py, x.zh, x.ar, x.f));
    const a = pick(v, 5).map(x => { const opts = shuffle([x.py].concat(pick(v.filter(y => y.py !== x.py), 3).map(y => y.py))); return { type: 'mcq', title: 'شنو بالصيني؟', q: x.ar, opts, ok: opts.indexOf(x.py), ans: x, ltr: true }; });
    const b = pick(v, 4).map(x => { const opts = shuffle([x.ar].concat(pick(v.filter(y => y.ar !== x.ar), 3).map(y => y.ar))); return { type: 'mcq', title: 'اسمع واختار المعنى', audio: x, q: '🔊', opts, ok: opts.indexOf(x.ar), ans: x }; });
    return shuffle(a.concat(b));
  }
  if (st === 'gram') {
    const out = [];
    L.gram.forEach(g => {
      out.push({ type: 'info', title: String(g.t || '').replace(/<[^>]+>/g, ''), html: '<p class="bk-rule">' + HS(g.rule) + '</p>' + g.ex.map(e => /^خطأ/.test(e[1] || '') ? '<div class="bk-exl bk-wrong"><span class="bk-x">❌</span><div><div class="bk-py"><s>' + HS(e[0]) + '</s></div><div class="bk-ar">' + HS(e[1]) + '</div></div></div>' : '<div class="bk-exl"><button class="btn play" ' + (e[2] ? 'data-say="' + E(e[2]) + '"' : 'data-bkpy="' + E(e[0]) + '"') + '>🔊</button><div><div class="bk-py">' + HS(e[0]) + '</div><div class="bk-ar">' + HS(e[1]) + '</div></div></div>').join('') });
      const good = g.ex.filter(e => !/^خطأ/.test(e[1] || '')), ge = good[good.length - 1];
      const o = ge && orderOf(line(ge[0], '', ge[1]), 'طبّق القاعدة: رتّب الجملة'); if (o) out.push(o);
    });
    return out;
  }
  if (st === 'subs') {
    const out = [];
    L.subs.forEach(x => {
      out.push({ type: 'info', title: 'الجملة النموذج', html: '<div class="bk-model"><button class="btn play" ' + (x.zh ? 'data-say="' + E(x.zh) + '"' : 'data-bkpy="' + E(x.model) + '"') + '>🔊</button><div><div class="bk-py">' + E(x.model) + '</div><div class="bk-ar">' + E(x.ar) + '</div></div></div><p class="bk-mut">هسة بدّل الكلمة المهمة وقل الجملة كاملة بصوت عالي.</p>', autoPy: x.zh ? null : x.model, autoZh: x.zh || null });
      pick(x.rows, Math.min(3, x.rows.length)).forEach(r => out.push({ type: 'say', title: 'بدّل وقل الجملة', q: 'بدّل بـ: <b class="bk-py" style="display:inline">' + E(r[0]) + '</b>' + (r[1] ? ' <span class="bk-mut">(' + E(r[1]) + ')</span>' : ''), sub: 'النموذج: <span class="bk-py" style="display:inline;font-size:15px">' + E(x.model) + '</span>', ans: line(r[2], r[3] || '', r[4] || r[1] || x.ar) }));
    });
    return out;
  }
  if (st === 'trans') {
    const out = [];
    L.trans.forEach(x => pick(x.rows, Math.min(3, x.rows.length)).forEach(r => out.push({ type: 'say', title: x.desc, q: '<span class="bk-py" style="display:inline;font-size:20px">' + E(r[0]) + '</span>', promptPy: r[2] ? null : r[0], promptZh: r[2] || null, ans: line(r[1], r[3] || '', r[4] || '') })));
    return out;
  }
  if (st === 'ext') {
    const ex = L.ext || [], last = ex[ex.length - 1];
    if (!ex.length) return [{ type: 'info', title: 'التوسيع', html: '<p>ماكو سلّم لهذا الدرس بعد.</p>' }];
    return [{ type: 'info', title: '🪜 سلّم التوسيع', html: '<p>ابدأ من كلمة وحدة، وكل درجة أضف قطعة بمكانها الصيني الثابت:</p><div class="bk-rule">منو ← متى ← وين / ويا منو ← شسوّى ← ليش</div><p class="bk-mut">قل كل درجة بصوت عالي قبل ما تضيف اللي بعدها. هذا التمرين اللي يعلّمك الجملة الطويلة.</p>' },
      { type: 'chain', title: 'ابنِ الجملة الطويلة', steps: ex.map(x => [x.py, x.ar, '', x.zh]) },
      { type: 'say', title: 'قل الدرجة الرابعة من حفظك', q: E(ex[3].ar), ans: ex[3] },
      { type: 'say', title: 'قل الجملة الطويلة كاملة بنفَس واحد', q: E(last.ar), ans: last }];
  }
  if (st === 'retell') {
    const r = L.retell; if (!r) return [{ type: 'info', title: 'القصة', html: '<p>ماكو قصة لهذا الدرس بعد.</p>' }];
    return [{ type: 'info', title: '📖 احكِ الحوار كقصة', html: '<p>اسمع الحوار مرة. بعدين احكيه كقصة بصيغة «هو»: منو راح وين، شنو طلب، شنو صار. ٣ إلى ٤ جمل ورا بعض بدون توقف.</p><p class="bk-mut">هذي طريقة المدرّسين الصينيين حتى تحچي فقرة متصلة مو جملة وحدة.</p>', playAll: dl },
      { type: 'say', title: 'احكِ القصة بصوت عالي (٣٠ ثانية)', q: 'احكِ قصة الحوار بكلامك، وبعدين اكشف القصة النموذج وقارن.', ans: r }]
      .concat((L.qa || []).map(x => ({ type: 'say', title: '⚡ سؤال سريع: جاوب بجملة كاملة', q: '<span class="bk-py" style="display:inline;font-size:20px">' + E(x.q) + '</span><div class="bk-mut">' + E(x.ar) + '</div>', promptZh: x.qz, ans: line(x.a, x.az, '') })));
  }
  if (st === 'role') {
    const out = [];
    L.rps.slice(0, 3).forEach(r => {
      const parts = r.key.split(' — ').map(p => p.replace(/^[AB]:\s*/, '').trim());
      r.lines.forEach((l, i) => { if (parts[i] && /[a-z]/i.test(parts[i])) out.push({ type: 'say', title: '🎭 ' + r.title + ' · ' + (l[0] === 'أ' ? 'الشخص أ' : 'الشخص ب'), q: E(l[1]), ans: line(parts[i], (r.zh || [])[i] || '', l[1]) }); });
    });
    L.see.forEach(x => out.push({ type: 'say', title: '👀 قل ما تراه', q: '<div class="bk-see">' + x.who.map(w => '<img src="' + K.face(w) + '" alt="">').join('') + '<span class="bk-py" style="display:inline">' + E(x.word) + '</span></div>', ans: line(x.py, '', '') }));
    return out;
  }
  // test
  const t = L.test.map(x => ({ type: 'say', title: 'قلها بالصيني', q: E(x[0]), ans: line(x[1], x[2] || '', x[0]), graded: true }));
  return shuffle(t.concat(mcqListen(dl, 2), dl.map(l => orderOf(l)).filter(Boolean).slice(0, 2)));
}

/* ═══════════ مشغّل التمارين ═══════════ */
let G = null;
function open(n, i) {
  if (!unlocked(n, i)) { toast('🔒 خلّص المحطة اللي قبلها أول'); return; }
  const st = STN[i][0];
  G = { n, i, st, steps: build(n, st), k: 0, ok: 0, tot: 0, xp: 0, ans: null, picked: [], show: false, rsc: null };
  document.body.classList.add('bk-playing');
  let el = $q('#bkPlayer');
  if (!el) { el = document.createElement('div'); el.id = 'bkPlayer'; document.body.appendChild(el); }
  draw();
}
function run(steps, meta) {
  G = { custom: meta || {}, n: null, i: null, st: 'custom', steps, k: 0, ok: 0, tot: 0, xp: 0, ans: null, picked: [], show: false, rsc: null };
  document.body.classList.add('bk-playing');
  let el = $q('#bkPlayer');
  if (!el) { el = document.createElement('div'); el.id = 'bkPlayer'; document.body.appendChild(el); }
  draw(); autoPlay(steps[0]);
}
window.BKP = { open: (n, i) => { open(n, i); if (G) autoPlay(G.steps[0]); }, run, rec: (n, k) => rec(n, k), STN, unlocked, nextStation, lessonStars: n => lessonStars(n), shuffle, pick, mcqListen };
function close() { G = null; K.stop(); document.body.classList.remove('bk-playing'); const el = $q('#bkPlayer'); if (el) el.remove(); render(); }
function sayL(l, rate) { if (l.zh && /[\u4e00-\u9fff]/.test(l.zh)) K.say(l.zh, rate); else if (!K.sayPy(l.py, rate)) { /* لا يوجد صوت */ } }
function lis(l) {
  const zh = l.zh && /[\u4e00-\u9fff]/.test(l.zh);
  const a = zh ? 'data-say="' + E(l.zh) + '"' : 'data-bkpy="' + E(l.py) + '"';
  return '<div class="bk-acts" style="justify-content:center"><button class="btn play" ' + a + '>🔊 اسمع</button><button class="btn play" ' + a + ' data-slow="1">🐢 على مهل</button>' +
    (zh ? '<button class="btn play" data-bkfast="' + E(l.zh) + '">⚡ مثل الصينيين</button>' : '') + '</div>';
}
function ansBox(l) {
  return '<div class="bk-ansbox"><div class="bk-py" style="font-size:21px">' + E(l.py) + '</div>' + (l.f ? '<div class="bk-fs">' + K.fsH(l.f) + '</div>' : '') +
    (l.zh ? '<div class="bk-hz">' + E(l.zh) + '</div>' : '') + (l.ar ? '<div class="bk-ar">' + E(l.ar) + '</div>' : '') + lis(l) + '</div>';
}
function draw() {
  const el = $q('#bkPlayer'); if (!el || !G) return;
  const s = G.steps[G.k], pct = Math.round(G.k / G.steps.length * 100);
  let body = '', foot = '';
  if (!s) return result();
  if (s.type === 'info') {
    body = '<h3>' + E(s.title) + '</h3>' + s.html + (s.playAll ? '<button class="bk-big2" data-bkpall="1">▶ شغّل الحوار كامل</button>' : '');
    foot = '<button class="bk-cta" data-bknx="1">متابعة</button>';
  } else if (s.type === 'shadow') {
    body = '<h3>' + E(s.title) + '</h3><div class="bk-shadow"><img src="' + K.face(s.who) + '" alt="" class="bk-av"><div class="bk-bub">' + ansBox(s.ans).replace('bk-ansbox', 'bk-ansbox in') + '</div></div><p class="bk-mut" style="text-align:center">اسمعها على مهل، بعدين عادي، وردّدها ٣ مرات بصوت عالي.</p>';
    foot = '<button class="bk-cta" data-bkshd="1">ردّدتها ✓</button>';
  } else if (s.type === 'chain') {
    const m = G.ci || 1;
    body = '<h3>🧱 ' + E(s.title) + '</h3><div class="bk-chain">' + s.steps.slice(0, m).map((x, j) => '<div class="bk-ch' + (j === m - 1 ? ' new' : '') + '"><button class="btn play" ' + (x[3] ? 'data-say="' + E(x[3]) + '"' : 'data-bkpy="' + E(x[0]) + '"') + '>🔊</button><div><div class="bk-py">' +
      (x[2] ? E(x[0]).replace(E(x[2]), '<mark>' + E(x[2]) + '</mark>') : E(x[0])) + '</div><div class="bk-ar">' + E(x[1]) + '</div></div></div>').join('') + '</div>';
    foot = m < s.steps.length ? '<button class="bk-cta" data-bkchn="1">أضف القطعة التالية ⬇</button>' : '<button class="bk-cta" data-bknx="1">متابعة</button>';
  } else if (s.type === 'mcq') {
    body = '<h3>' + E(s.title) + '</h3>' + (s.audio ? '<button class="bk-bigplay" data-bkreplay="1">🔊</button>' : '<div class="bk-qtext">' + E(s.q) + '</div>') +
      '<div class="bk-opts">' + s.opts.map((o, j) => '<button class="' + (G.ans != null ? (j === s.ok ? 'ok' : j === G.ans ? 'bad' : 'dim') : '') + (s.ltr ? ' ltr' : '') + '" data-bkopt="' + j + '"' + (G.ans != null ? ' disabled' : '') + '>' + E(o) + '</button>').join('') + '</div>';
    foot = G.ans != null ? feedback(G.ans === s.ok, s.ans) : '<button class="bk-cta" disabled>اختار جواب</button>';
  } else if (s.type === 'order') {
    const used = G.picked, left = G.pool || (G.pool = shuffle(s.words.map((w, j) => j)));
    body = '<h3>' + E(s.title) + '</h3><div class="bk-qtext">' + E(s.q) + '</div><div class="bk-answer">' + used.map((j, p) => '<button class="bk-tile" data-bkun="' + p + '">' + E(s.words[j]) + '</button>').join('') + '</div>' +
      '<div class="bk-tiles">' + left.map(j => '<button class="bk-tile' + (used.includes(j) ? ' used' : '') + '" data-bktile="' + j + '"' + (used.includes(j) || G.ans != null ? ' disabled' : '') + '>' + E(s.words[j]) + '</button>').join('') + '</div>';
    foot = G.ans != null ? feedback(G.ans, s.ans) : '<button class="bk-cta" data-bkchk="1"' + (used.length === s.words.length ? '' : ' disabled') + '>تحقق</button>';
  } else if (s.type === 'say') {
    body = '<h3>' + s.title + '</h3><div class="bk-qtext">' + s.q + '</div>' + (s.sub ? '<div class="bk-mut" style="text-align:center">' + s.sub + '</div>' : '') +
      (s.promptZh ? '<div style="text-align:center"><button class="btn play" data-say="' + E(s.promptZh) + '">🔊 اسمع</button></div>' : s.promptPy ? '<div style="text-align:center"><button class="btn play" data-bkpy="' + E(s.promptPy) + '">🔊 اسمع الجملة</button></div>' : '') +
      (!G.show ? '<div class="bk-rec2"><textarea id="bkSayIn" placeholder="اختياري: قلها بمايك الكيبورد الصيني هنا وتشوف نسبتك"></textarea><div id="bkSayR" class="bk-mut"></div></div>' :
        ansBox(s.ans) + (G.rsc != null ? '<div class="bk-mut" style="text-align:center">نسبة صوتك: <b style="color:' + (G.rsc >= 80 ? 'var(--green)' : 'var(--red)') + '">' + K.ard(G.rsc) + '٪</b></div>' : ''));
    foot = !G.show ? '<button class="bk-cta" data-bkreveal="1">قلتها بصوت عالي — اكشف</button>' :
      (G.ans != null ? feedback(G.ans, s.ans, true) : '<div class="bk-two"><button class="bk-no" data-bkself="0">غلطت</button><button class="bk-yes" data-bkself="1">صح ✓</button></div>');
  }
  el.innerHTML = '<div class="bk-ptop"><button data-bkx="1" aria-label="إغلاق">✕</button><div class="bk-pbar"><i style="width:' + pct + '%"></i></div><span>' + K.ard(G.k + 1) + '/' + K.ard(G.steps.length) + '</span></div>' +
    '<div class="bk-pbody" key="' + G.k + '">' + body + '</div><div class="bk-pfoot">' + foot + '</div>';
}
function feedback(ok, l, noAns) {
  return '<div class="bk-sheet ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? ['ممتاز! 🎉', 'صح! 👏', 'أحسنت! 💪'][Math.floor(Math.random() * 3)] : 'الجواب الصحيح:') + '</b>' +
    (!ok && !noAns ? '<div class="bk-py">' + E(l.py) + '</div>' + (l.ar ? '<div class="bk-ar">' + E(l.ar) + '</div>' : '') : '') + '<button class="bk-cta" data-bknx="1">متابعة</button></div>';
}
function score(ok, graded) { if (graded === false) return; G.tot++; if (ok) { G.ok++; G.xp += 10; } }
function next() { G.k++; G.ans = null; G.picked = []; G.pool = null; G.show = false; G.rsc = null; G.ci = 1; draw(); const s = G.steps[G.k]; autoPlay(s); }
function autoPlay(s) {
  if (!s) return;
  if (s.type === 'mcq' && s.audio) sayL(s.audio, 0.82);
  if (s.type === 'shadow') sayL(s.ans, 0.82);
  if (s.type === 'info' && s.autoPy) K.sayPy(s.autoPy, 0.82);
  if (s.type === 'chain') { const f0 = s.steps[0]; f0[3] ? K.say(f0[3], 0.82) : K.sayPy(f0[0], 0.82); }
  if (s.type === 'info' && s.autoZh) K.say(s.autoZh, 0.82);
  if (s.type === 'say' && s.promptZh) K.say(s.promptZh, 0.82);
}
function result() {
  const el = $q('#bkPlayer'), b = P();
  const pct = G.tot ? G.ok / G.tot : 1;
  const stars = pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
  const needPass = (G.st === 'test' || (G.custom && G.custom.pass)) && pct < 0.8;
  const got = needPass ? 0 : stars;
  if (!G.custom) {
    b.path[G.n] = b.path[G.n] || {};
    const old = b.path[G.n][G.st] || { stars: 0 };
    b.path[G.n][G.st] = { stars: Math.max(old.stars, got), best: Math.max(old.best || 0, Math.round(pct * 100)), last: K.tday(), lastOk: got >= 1 ? K.tday() : old.lastOk };
    if (G.st === 'dlg' && got >= 1) K.BD.lessons[G.n - 1].dlg.forEach((l, i) => { const id = 'ld_' + G.n + '_' + i; if (!b.cards[id]) b.cards[id] = { b: 0, due: K.addD(K.tday(), 1), py: l.py, zh: l.zh, ar: l.ar, f: l.f }; });
  } else if (G.custom.onDone) { try { G.custom.onDone(pct, got); } catch (e) { console.log(e); } }
  b.xp += G.xp; b.xpd[K.tday()] = (b.xpd[K.tday()] || 0) + G.xp;
  const dd = K.tday(); if (b.last !== dd) { b.streak = b.last === K.addD(dd, -1) ? (b.streak || 0) + 1 : 1; b.last = dd; }
  save();
  const L = G.custom ? null : K.BD.lessons[G.n - 1];
  el.innerHTML = '<div class="bk-result"><div class="bk-confetti">' + Array.from({ length: 26 }, (_, i) => '<i style="--i:' + i + ';--x:' + (Math.random() * 100) + '%;--d:' + (0.6 + Math.random() * 1.2) + 's;--c:' + ['#f5c451', '#3ec98a', '#5aa9e6', '#ff6b6b', '#b07bff'][i % 5] + '"></i>').join('') + '</div>' +
    '<h2>' + (needPass ? 'قريب! تحتاج ٨٠٪' : stars ? (G.custom ? 'خلصت! ' + E(G.custom.title || '') : 'خلصت المحطة!') : 'عيدها مرة ثانية') + '</h2><div class="bk-stars">' + [1, 2, 3].map(k => '<i class="' + (got >= k ? 'on' : '') + '" style="animation-delay:' + (k * 0.25) + 's">★</i>').join('') + '</div>' +
    '<div class="bk-res"><div><b data-count="' + G.xp + '">0</b><small>نقطة</small></div><div><b>' + K.ard(Math.round(pct * 100)) + '٪</b><small>الدقة</small></div><div><b>' + K.ard(xpToday()) + '</b><small>نقاط اليوم</small></div></div>' +
    (L && G.st === 'test' && !needPass ? '<div class="note"><b>مهمة الموقع:</b> ' + E(L.mission) + '</div>' : '') + (((G.custom && G.custom.next) || (window.BKPLAN && BKPLAN.next && S.tab === 'home')) ? '<div class="note">' + ((G.custom && G.custom.next) || BKPLAN.next)() + '</div>' : '') +
    '<div class="bk-two"><button class="bk-no" data-bkagain="1">↺ ' + (G.custom ? 'عيدها' : 'عيد المحطة') + '</button><button class="bk-yes" data-bkx="1">متابعة ▶</button></div></div>';
  const c = el.querySelector('[data-count]'); let v = 0; const tgt = G.xp; const iv = setInterval(() => { v = Math.min(tgt, v + Math.max(1, Math.ceil(tgt / 20))); c.textContent = K.ard(v); if (v >= tgt) clearInterval(iv); }, 40);
}

/* ═══════════ الأحداث ═══════════ */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-bkst],[data-bkx],[data-bknx],[data-bkopt],[data-bktile],[data-bkun],[data-bkchk],[data-bkreveal],[data-bkself],[data-bkshd],[data-bkchn],[data-bkreplay],[data-bkpall],[data-bkagain],[data-bkpy]');
  if (!t || !K) return;
  const d = t.dataset;
  if (d.bkpy) { K.sayPy(d.bkpy, d.slow ? 0.5 : 0.82); return; }
  if (d.bkst) { const [n, i] = d.bkst.split('_').map(Number); open(n, i); autoPlay(G && G.steps[0]); return; }
  if (!G) return;
  const s = G.steps[G.k];
  if (d.bkx) { close(); return; }
  if (d.bkagain) { if (G.custom) { const c = G.custom, st = G.steps; run(c.rebuild ? c.rebuild() : st, c); return; } const n = G.n, i = G.i; open(n, i); autoPlay(G.steps[0]); return; }
  if (d.bknx) { next(); return; }
  if (d.bkreplay) { sayL(s.audio, 0.82); return; }
  if (d.bkpall) { (async () => { for (const l of s.playAll) { if (!G) return; await K.sayWait(l.zh, 0.9); await K.sleep(400); } })(); return; }
  if (d.bkopt != null) { G.ans = +d.bkopt; score(G.ans === s.ok); if (s.onGrade) s.onGrade(G.ans === s.ok); draw(); sayL(s.ans, 0.82); if (G.ans !== s.ok) { const el = $q('.bk-opts'); el && el.classList.add('bk-shake'); } return; }
  if (d.bktile != null) { G.picked.push(+d.bktile); draw(); return; }
  if (d.bkun != null) { G.picked.splice(+d.bkun, 1); draw(); return; }
  if (d.bkchk) {
    const norm = x => x.toLowerCase().replace(/[^a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g, '');
    const got = G.picked.map(j => s.words[j]).join(' '), ok = norm(got) === norm(s.words.join(' '));
    G.ans = ok; score(ok); draw(); sayL(s.ans, 0.82);
    if (!ok) { const el = $q('.bk-answer'); el && el.classList.add('bk-shake'); }
    return;
  }
  if (d.bkreveal) {
    const ta = $q('#bkSayIn'), v = ta ? ta.value.trim() : '';
    G.rsc = null;
    if (v && K.hasZh(v) && K.PP()) {
      const target = s.ans.zh || '';
      if (target) { const g = K.gradeX(target, v); if (g) G.rsc = g.pct; }
    }
    G.show = true; draw(); sayL(s.ans, 0.82); return;
  }
  if (d.bkself != null) { const ok = d.bkself === '1'; G.ans = ok; score(ok); if (s.onGrade) s.onGrade(ok); draw(); return; }
  if (d.bkshd) { G.xp += 5; next(); return; }
  if (d.bkchn) { G.ci = (G.ci || 1) + 1; draw(); const st = s.steps[G.ci - 1]; st && (st[3] ? K.say(st[3], 0.82) : K.sayPy(st[0], 0.82)); const c = $q('.bk-chain'); c && c.lastElementChild && c.lastElementChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'bkSayIn' || !G) return;
  const v = e.target.value.trim(), r = $q('#bkSayR'), s = G.steps[G.k];
  if (!v || !K.hasZh(v)) { r.textContent = v ? 'بدّل الكيبورد إلى 简体拼音 قبل المايك.' : ''; return; }
  K.loadPP().then(() => { const g = s.ans.zh ? K.gradeX(s.ans.zh, v) : null; r.textContent = g ? 'نسبتك: ' + g.pct + '٪' : 'سمعتك: ' + K.marks(v); });
});

/* ═══════════ الرئيسية: بطاقة «كمّل الدرس» ═══════════ */
const _home = V.home;
V.home = () => {
  const html = _home();
  if (!K) return html;
  const nx = nextStation();
  let card = '';
  if (nx) {
    const L = K.BD.lessons[nx[0] - 1], s = STN[nx[1]], xp = xpToday(), pct = Math.min(100, xp);
    card = '<div class="bk-cont"><img src="' + L.img + '" alt=""><div class="bk-cont-in"><small>كمّل من وين وقفت</small><b>الدرس ' + K.ard(L.no) + ' · ' + s[1] + ' ' + E(s[2]) + '</b><span>' + E(s[3]) + '</span>' +
      '<div class="bk-bar" style="margin:8px 0"><i style="width:' + pct + '%"></i></div><small>' + K.ard(xp) + '/١٠٠ نقطة اليوم</small></div><button class="bk-go" data-bkst="' + nx[0] + '_' + nx[1] + '">▶</button></div>';
  }
  let pc = ''; try { pc = profileCard(); } catch (e) {}
  const i = pc ? html.indexOf(pc) : -1;
  return i >= 0 ? html.slice(0, i + pc.length) + card + html.slice(i + pc.length) : card + html;
};

/* الخط */
const f = document.createElement('link'); f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap'; document.head.appendChild(f);
document.body.classList.add('bk-font');

function ready() { K = window.BK; if (!['home', 'path', 'scenes', 'boards', 'more'].includes(S.tab) && !TABS.some(t => t[0] === S.tab)) S.tab = 'home'; render(); }
if (window.BK) ready(); else document.addEventListener('bk-ready', ready);
render();
})();
