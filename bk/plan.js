/* ═══════════ خطة سوهان اليومية + المعلّم المتابع + الكلام الحي + الربط مع Claude Duet ═══════════
   - الخطة: bk/plan.json (٤٢ يوماً). اليوم يكتمل لما يخلص «الأساسي»، والتقدّم بالإنجاز لا بالتقويم.
   - المعلّم: يعرض مهام اليوم ويشغّلها وحدة وحدة، ويعلّم المنجز تلقائياً، ويكتب تقرير اليوم لـ Duet.
   - الكلام الحي: bk/packs.json (١٨ حزمة: جمل الموقع ولسان الزملاء) مع صوت مسجّل لكل جملة. */
(function () {
'use strict';
if (typeof V === 'undefined') return;
let K = null, PL = null, PK = [], PKM = {}, BKPf = null;
if (typeof TABS !== 'undefined' && !TABS.some(t => t[0] === 'talk')) TABS.push(['talk', '🗣️', 'الكلام الحي'], ['plan', '📅', 'الخطة'], ['shadow', '🎙️', 'الشادونگ']);
const $q = s => document.querySelector(s);
const DUET = 'https://claude.ai/duet';
const APP = 'https://moh1993jassim.github.io/chinese/';
const BOOK_AUDIO = 'https://routledgetextbooks.com/textbooks/colloquial/language/chinese.php';
const STK = new Proxy([], { get: (t, i) => (window.BKP && BKP.STN[i] ? BKP.STN[i][0] : undefined) });
const TAGS = { s: ['😎', 'دارجة'], ne: ['🧭', 'شمالية'], x: ['⚠️', 'افهمها ولا تقلها'], p: ['🎩', 'مؤدبة للمدير'] };
const ard = n => K ? K.ard(n) : String(n);
const today = () => K.tday();
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);

/* ═══════════ الحالة ═══════════ */
function PS() {
  const b = K.ST(); b.pl = b.pl || {};
  const p = b.pl;
  p.cur = p.cur || 1; p.done = p.done || {}; p.t = p.t || {}; p.site = p.site || {}; p.rep = p.rep || {}; p.since = p.since || {};
  p.txt = p.txt || {}; p.score = p.score || {}; p.ui = p.ui || {};
  return p;
}
const dayObj = n => PL && PL.days[n - 1];
const calDay = () => { const [y, m, d] = PL.start.split('-').map(Number); const t = new Date(); t.setHours(0, 0, 0, 0); return Math.floor((t - new Date(y, m - 1, d)) / 864e5) + 1; };
const dueCards = () => Object.entries(K.ST().cards || {}).filter(([id, c]) => c && c.due && c.due <= today());
const recCount = n => (K.ST().att || []).filter(a => a.d >= (PS().since[n] || today())).length;
const keyOf = (n, sec, i) => n + '|' + sec + i;
const taskOf = (n, sec, i) => { const D = dayObj(n); return D && (sec === 'c' ? D.core : D.extra)[i]; };
function isDone(n, x, key) {
  const p = PS();
  if (p.t[key]) return true;
  if (x.k === 'st') {
    const r = ((K.ST().path || {})[x.n] || {})[STK[x.i]];
    if (!r) return false;
    return x.again ? !!(r.lastOk && r.lastOk >= (p.since[n] || today())) : r.stars >= 1;
  }
  if (x.k === 'rec') return recCount(n) >= x.c;
  if (x.k === 'shadow') return !!(window.BKSH && BKSH.done(x.ep, p.since[n]));
  return false;
}
function stat(n) {
  const D = dayObj(n); if (!D) return { c: 0, ct: 0, e: 0, et: 0 };
  const c = D.core.filter((x, i) => isDone(n, x, keyOf(n, 'c', i))).length;
  const e = D.extra.filter((x, i) => isDone(n, x, keyOf(n, 'e', i))).length;
  return { c, ct: D.core.length, e, et: D.extra.length };
}
function nextTask(n) {
  const D = dayObj(n); if (!D) return null;
  for (const [sec, arr] of [['c', D.core], ['e', D.extra]]) for (let i = 0; i < arr.length; i++) if (!isDone(n, arr[i], keyOf(n, sec, i))) return [sec, i, arr[i]];
  return null;
}
function mark(key) { PS().t[key] = today(); save(); }
let justDone = false;
function prepare() {
  if (!PL) return;
  const p = PS();
  if (p.v !== PL.version) { const keep = { linked: p.linked, ui: p.ui, rep: {} }; Object.keys(p).forEach(k => delete p[k]); Object.assign(p, keep, { v: PL.version, cur: 1, done: {}, t: {}, site: {}, since: {}, txt: {}, score: {} }); }
  if (!p.since[p.cur]) p.since[p.cur] = today();
  while (p.done[p.cur] && p.done[p.cur] < today() && p.cur <= PL.days.length) { p.cur++; p.since[p.cur] = p.since[p.cur] || today(); }
  const n = p.cur, D = dayObj(n); if (!D) return;
  D.core.forEach((x, i) => { const k = keyOf(n, 'c', i); if (x.k === 'rev' && !p.t[k] && !dueCards().length) p.t[k] = today(); });
  const s = stat(n);
  if (s.c === s.ct && !p.done[n]) {
    p.done[n] = today(); justDone = true;
    const b = K.ST(), dd = today(); if (b.last !== dd) { b.streak = b.last === K.addD(dd, -1) ? (b.streak || 0) + 1 : 1; b.last = dd; }
  }
  save();
}

/* ═══════════ بناء التمارين لكل نوع مهمة ═══════════ */
const L4 = s => ({ py: s.py, zh: s.zh, ar: s.ar, f: s.f || '' });
function card(id, s, ok) { if (K.grade) K.grade(id, ok ? 2 : 0, L4(s)); }
const wordsInfo = (title, ws) => ({ type: 'info', title, html: '<div class="pl-words">' + ws.map(w => '<button class="pl-w" data-say="' + E(w.zh) + '"><b class="py">' + E(w.py) + '</b><span>' + E(w.ar) + '</span></button>').join('') + '</div><p class="bk-mut">اضغط كل كلمة واسمعها، وقلها بصوت عالي.</p>' });
function packSteps(pid, a, b, words) {
  const P = PKM[pid], L = P.s.slice(a, b).map((s, j) => Object.assign({ id: 'pk_' + pid + '_' + (a + j) }, s));
  const who = ['slang', 'ne', 'chat', 'fault'].includes(pid) ? 'zhang' : ['meet', 'safety', 'time'].includes(pid) ? 'mgr' : 'li';
  const st = [];
  if (words) st.push(wordsInfo('كلمات حزمة «' + P.t + '»', P.w));
  L.forEach((s, j) => st.push({ type: 'shadow', title: 'ردّد ' + ard(j + 1) + ' من ' + ard(L.length) + (TAGS[s.tag] ? ' · ' + TAGS[s.tag].join(' ') : ''), who, ans: L4(s) }));
  const q = shuffle(L), pool = P.s.map(L4);
  q.slice(0, Math.ceil(L.length / 2)).forEach(s => {
    const opts = shuffle([s.ar].concat(pick(pool.filter(x => x.ar !== s.ar), 3).map(x => x.ar)));
    st.push({ type: 'mcq', title: 'اسمع واختار المعنى', audio: L4(s), q: '🔊', opts, ok: opts.indexOf(s.ar), ans: L4(s) });
  });
  q.filter(s => s.tag !== 'x').forEach(s => st.push({ type: 'say', title: 'قلها بالصيني', q: E(s.ar), ans: L4(s), onGrade: ok => card(s.id, s, ok) }));
  return st;
}
function revSteps() {
  return dueCards().slice(0, 20).map(([id, c]) => ({ type: 'say', title: '🧠 مراجعة: شلون تقولها؟', q: E(c.ar || ''), ans: L4(c), onGrade: ok => card(id, c, ok) }));
}
const gold = n => K.BD.gold.find(g => g.n === n);
function goldSteps(g) {
  const slot = E(g.tpl).replace('……', '<span class="bk-slot" data-slots="' + E(g.fills.join('|')) + '">' + E(g.fills[0]) + '</span>');
  const st = [{ type: 'info', title: '🏆 القالب الذهبي ' + ard(g.n), html: '<div class="bk-gold"><img src="' + g.img + '" alt=""><div><div class="t" style="font-size:21px;font-weight:800;direction:ltr;text-align:left">' + slot + '</div><div class="bk-hz">' + E(g.zh) + '</div><div class="bk-ar" style="color:var(--gold)">' + E(g.ar) + '</div></div></div><p class="bk-mut">شوف الفراغ يتبدّل: نفس القالب، كلمة جديدة، جملة جديدة.</p>' }];
  g.ex.forEach((e, k) => st.push({ type: 'shadow', title: 'مثال ' + ard(k + 1) + ' على القالب', who: 'li', ans: L4(e) }));
  pick(g.ex.map((e, k) => [e, k]), Math.min(2, g.ex.length)).forEach(([e, k]) => st.push({ type: 'say', title: 'قلها بالقالب', q: E(e.ar), sub: 'القالب: <span class="bk-py" style="display:inline;font-size:15px">' + E(g.tpl) + '</span>', ans: L4(e), onGrade: ok => card('g' + g.n + '_' + k, e, ok) }));
  return st;
}
function goldsSteps(a, b) {
  return K.GORDER().slice(a, b).map(g => { const e = g.ex[Math.floor(Math.random() * g.ex.length)]; return { type: 'say', title: '⚡ جولة سرعة · قالب ' + ard(g.n), q: E(e.ar), sub: 'القالب: <span class="bk-py" style="display:inline;font-size:15px">' + E(g.tpl) + '</span>', ans: L4(e) }; });
}
function frameSteps(n) {
  const st = [];
  K.BD.lessons[n - 1].frames.forEach(i => {
    const f = K.BD.frames[i];
    st.push({ type: 'info', title: '🔤 قالب صغير ' + ard(f.n), html: '<div class="bk-py" style="font-size:22px;text-align:center">' + E(f.tpl) + '</div><div class="bk-fs" style="text-align:center">' + K.fsH(f.f) + '</div><div class="bk-ar" style="text-align:center;color:var(--gold);font-weight:700">' + E(f.ar) + '</div><p class="bk-mut">✎ ' + E(f.tip) + '</p>' });
    f.ex.forEach((e, k) => st.push({ type: 'say', title: 'طبّق القالب', q: E(e.ar), ans: L4(e), onGrade: ok => card('fr' + f.n + '_' + k, e, ok) }));
  });
  return st;
}
const hintOf = py => py.split(/\s+/).map(w => w.replace(/(\p{L})(\p{L}*)/u, (m, a, c) => a + '·'.repeat(c.length))).join(' ');
function sceneSteps(sid, cover) {
  const s = K.scripts().find(x => x.id === sid); if (!s) return [];
  const st = [{ type: 'info', title: '🎭 ' + s.t, html: '<p>' + E(s.sub || '') + '</p><p class="bk-mut">' + (cover ? 'بدون نص: تسمع الطرف الثاني، وتقول دورك من راسك.' : 'اسمعها كاملة أول، بعدين تمشي سطر سطر وتقول دورك.') + '</p>', playAll: s.lines.map(L4) }];
  s.lines.forEach((l, i) => {
    if (l.w !== 'suhan') st.push({ type: 'shadow', title: K.who(l.w) + ' يقول:', who: l.w, ans: L4(l) });
    else st.push({ type: 'say', title: '🎭 دورك', q: E(l.ar), sub: cover ? '' : '<span class="bk-py" style="display:inline;font-size:15px;letter-spacing:1px">' + E(hintOf(l.py)) + '</span>', ans: L4(l), onGrade: ok => card('c_' + sid + '_' + i, l, ok) });
  });
  return st;
}
function roleplay(sid, cover, onDone) {
  BKPf.run(sceneSteps(sid, cover), { title: (K.scripts().find(x => x.id === sid) || {}).t || '', rebuild: () => sceneSteps(sid, cover),
    onDone: pct => { const b = K.ST(); b.mast[sid] = Math.max(b.mast[sid] || 0, pct); if (onDone) onDone(pct); } });
}
const nextLine = () => { const n = PS().cur, nx = nextTask(n); return nx ? '<b>التالي بخطة اليوم:</b> ' + E(nx[2].t) : '<b>خلّصت كل مهام اليوم 👏</b> سلّم التقرير لمعلّمك.'; };

/* ═══════════ تشغيل مهمة ═══════════ */
function start(n, sec, i) {
  const x = taskOf(n, sec, i), key = keyOf(n, sec, i), p = PS();
  if (!x) return;
  const meta = (title, steps, extra) => Object.assign({ title, next: nextLine, onDone: (pct, got) => { if (got >= 1 || pct >= 0.5) mark(key); } }, extra || {});
  switch (x.k) {
    case 'st': BKPf.open(x.n, x.i); return;
    case 'pack': BKPf.run(packSteps(x.p, x.a, x.b, x.words), meta('حزمة «' + PKM[x.p].t + '»', null, { rebuild: () => packSteps(x.p, x.a, x.b, x.words), onDone: () => mark(key) })); return;
    case 'rev': {
      const st = revSteps();
      if (!st.length) { mark(key); toast('ماكو جمل مستحقة اليوم ✓'); render(); return; }
      BKPf.run(st, meta('المراجعة', null, { onDone: () => mark(key) })); return;
    }
    case 'gold': BKPf.run(goldSteps(gold(x.g)), meta('القالب الذهبي', null, { rebuild: () => goldSteps(gold(x.g)), onDone: () => mark(key) })); return;
    case 'golds': BKPf.run(goldsSteps(x.a, x.b), meta('جولة السرعة', null, { rebuild: () => goldsSteps(x.a, x.b), onDone: () => mark(key) })); return;
    case 'frames': BKPf.run(frameSteps(x.n), meta('القوالب الصغيرة', null, { rebuild: () => frameSteps(x.n), onDone: () => mark(key) })); return;
    case 'scene': roleplay(x.s, x.cover, () => mark(key)); return;
    case 'board': p.ret = { key, t: x.t }; K.ST().ui.bsec = x.s; save(); go('boards'); return;
    case 'shadow': if (window.BKSH) BKSH.open('b' + x.ep); return;
    default: p.mode = { n, sec, i }; save(); render(); window.scrollTo(0, 0);
  }
}

/* ═══════════ النسخ وفتح Duet ═══════════ */
function copy(txt, msg) {
  return (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(txt) : Promise.reject())
    .then(() => toast(msg || '⧉ انتسخ'), () => { window.prompt('انسخ النص', txt); });
}
function openDuet() { try { window.open(DUET, '_blank', 'noopener'); } catch (e) { location.href = DUET; } }
const SETUP = () => [
  'أنت معلّمي اليومي للصينية المنطوقة. أنا محمد، اسمي الصيني 苏涵 Sū Hán (سوهان)، مترجم في COSL على برج حفر بالعراق.',
  'تطبيقي «中文 chinese» فيه خطة ٤٢ يوماً بدأت ' + PL.start + ':',
  '- الخطة كاملة للقراءة: ' + APP + 'bk/plan.md',
  '- نفس الخطة كبيانات: ' + APP + 'bk/plan.json',
  'التقدّم يمشي بالإنجاز: أبقى على نفس اليوم حتى أخلّص مهامه «الأساسية».',
  '',
  'سوّ الآن روتينين يوميين واحفظ هذه القواعد:',
  '1) كل يوم الساعة 8:30 مساءً بتوقيت بغداد: رسالة «مهام الليلة»: رقم اليوم اللي وصلته (من آخر تقرير مني)، المهام الأساسية بأسمائها كما في الخطة مع دقائقها كقائمة مرقّمة، ثم الإضافي بسطر واحد، وكم يوم متأخر عن التقويم إن وجد. بدون مقدّمات.',
  '2) في موجز الصباح: سطر واحد بـ«مهمة الموقع» لليوم (البنيين + المعنى) حتى أستعملها مع زميل صيني.',
  '3) لما أرسل رسالة تبدأ بـ #تقرير_سوهان: أكّد ما خلّصته وما بقي، صحّح جملي المكتوبة (البنيين بالنبرات + صيغة أطبع إن وجدت)، أعطني ملاحظة نطق واحدة من تسجيلاتي، ثم مهام باچر. احفظ رقم اليوم حتى تبني عليه.',
  '4) إذا مرّ يوم بلا تقرير: ذكّرني بلطف وحزم برسالة المساء، ولا تقفز بالخطة.',
  '5) لما أرسل #اختبار_سوهان: اختبرني بمكالمة صوتية على الجمل المرفقة: تقول المعنى بالعربي وأنا أقولها بالصيني، تصحّح النطق والنبرات، وبالنهاية درجة من ١٠.',
  'قواعد ثابتة: البنيين فقط بدون كتابة حروف، وأي جملة صينية تكتبها لي اكتب معناها بالعربي، والرد بالعربي العراقي المختصر، ولا تضيف مصادر أو مهام من خارج الخطة.',
  'أكّد لي الروتينين بعد ما تسويهم.'].join('\n');
function report(n) {
  const D = dayObj(n), p = PS(), s = stat(n), b = K.ST();
  const line = (x, k) => (isDone(n, x, k) ? '✅ ' : '⬜ ') + x.t.replace(/^\S+\s/, '') + (x.k === 'st' ? stars(x) : '') + (x.k === 'duet' && p.score[n] ? ' · درجتي ' + p.score[n] + '/10' : '');
  const recs = (b.att || []).filter(a => a.d >= (p.since[n] || today())).slice(0, 12);
  const nx = dayObj(n + 1), cd = Math.min(calDay(), PL.days.length);
  return ['#تقرير_سوهان', 'اليوم ' + n + ' من ' + PL.days.length + ' · ' + today() + ' · ' + D.theme,
    'الأساسي: ' + s.c + '/' + s.ct + (s.c === s.ct ? ' ✅' : ''), ...D.core.map((x, i) => line(x, keyOf(n, 'c', i))),
    'الإضافي: ' + s.e + '/' + s.et, ...D.extra.map((x, i) => line(x, keyOf(n, 'e', i))),
    'مهمة الموقع: ' + (D.site.py ? '«' + D.site.py + '»' : D.site.ar) + ' · استعملتها ' + (p.site[n] || 0) + ' مرة',
    ...(recs.length ? ['تسجيلاتي:'].concat(recs.map(a => '- ' + a.py + ' → ' + a.sc + '%')) : []),
    ...(p.txt[n] ? ['جملي (صحّحها لي):', p.txt[n].trim()] : []),
    'الجدول: ' + (cd > n ? 'التقويم يقول اليوم ' + cd + ' (متأخر ' + (cd - n) + ')' : 'ماشي على الجدول'),
    nx ? 'باچر (اليوم ' + (n + 1) + '): ' + nx.core.map(x => x.t.replace(/^\S+\s/, '')).join(' + ') : 'باچر: آخر الخطة'].join('\n');
}
const stars = x => { const r = ((K.ST().path || {})[x.n] || {})[STK[x.i]]; return r && r.stars ? ' ' + '⭐'.repeat(r.stars) : ''; };
function testText(n, x) {
  return ['#اختبار_سوهان · ' + x.t.replace(/^\S+\s/, '') + ' · اليوم ' + n, 'اختبرني بمكالمة صوتية: تقول المعنى بالعربي وأنا أقوله بالصيني. الجواب المتوقع بين قوسين، لا تقراه لي:',
    ...x.items.map((it, k) => (k + 1) + ') ' + it.ar + '  (' + it.py + ')'), 'بالنهاية: درجة من ١٠ وأكثر ٣ أخطاء نطق تكرّرت.'].join('\n');
}

/* ═══════════ الصفحة الرئيسية = المعلّم ═══════════ */
const ICON = x => (x.t.match(/^\S+/) || [''])[0];
function taskRow(n, sec, i, x, nx, past) {
  const k = keyOf(n, sec, i), d = isDone(n, x, k), isNext = nx && nx[0] === sec && nx[1] === i;
  const info = x.k === 'rec' ? ' · سجّلت ' + ard(Math.min(recCount(n), x.c)) + '/' + ard(x.c) : x.k === 'st' && d ? stars(x) : '';
  return '<button class="pl-task' + (d ? ' done' : '') + (isNext ? ' next' : '') + '" data-plt="' + n + '_' + sec + '_' + i + '"' + (past ? ' disabled' : '') + '><i>' + (d ? '✓' : ICON(x)) + '</i><span><b>' + E(x.t.replace(/^\S+\s/, '')) + '</b><small>' + ard(x.min) + ' دقيقة' + E(info) + '</small></span><em>' + (d ? 'تم' : isNext ? 'ابدأ ▶' : 'افتح') + '</em></button>';
}
function siteCard(n) {
  const D = dayObj(n), s = D.site, c = PS().site[n] || 0;
  return '<div class="pl-site"><small>☀️ مهمة الموقع: قلها اليوم لزميل صيني حقيقي</small>' +
    (s.py ? '<div class="bk-py" style="font-size:21px">' + E(s.py) + '</div><div class="bk-ar">' + E(s.ar) + '</div>' : '<div class="bk-ar" style="font-size:15px">' + E(s.ar) + '</div>') +
    '<div class="bk-acts">' + (s.zh ? '<button class="btn play" data-say="' + E(s.zh) + '">🔊 اسمع</button><button class="btn play" data-say="' + E(s.zh) + '" data-slow="1">🐢</button>' : s.py ? '<button class="btn play" data-bkpy="' + E(s.py) + '">🔊 اسمع</button>' : '') +
    '<button class="pl-tally' + (c ? ' on' : '') + '" data-plsite="' + n + '">✔ استعملتها' + (c ? ' · ' + ard(c) : '') + '</button></div></div>';
}
function duetCard(n) {
  const p = PS(), last = Object.keys(p.rep).map(Number).sort((a, b) => b - a)[0];
  if (p.linked && !p.ui.dopen) return '<button class="pl-duet small" data-pldopen="1"><b>🔗 مربوط مع Claude Duet</b><span>' + (last ? 'آخر تقرير سلّمته: اليوم ' + ard(last) : 'سلّم تقرير أول يوم لما تخلص') + '</span></button>';
  return '<div class="pl-duet"><b>🔗 الربط مع Claude Duet</b><ol><li>اضغط «انسخ رسالة الربط»، يفتح Duet، الصقها وأرسلها <u>مرة وحدة</u>. Duet يسوّي روتين: كل ليلة ٨:٣٠ يرسلك مهام اليوم، وبالصبح مهمة الموقع.</li>' +
    '<li>كل ليلة لما تخلص: «📤 سلّم تقرير اليوم» ← الصقه في Duet ← يصحّح جملك ويعطيك مهام باچر.</li><li>اليوم السابع: «📞 الاختبار الشفهي» بمكالمة صوتية مع Duet.</li></ol>' +
    '<div class="bk-acts"><button class="btn ok" data-plsetup="1">⧉ انسخ رسالة الربط وافتح Duet</button>' + (p.linked ? '<button class="btn" data-pldopen="0">طيّ</button>' : '') + '</div></div>';
}
function modeView(n) {
  const p = PS(), m = p.mode, x = taskOf(m.n, m.sec, m.i), key = keyOf(m.n, m.sec, m.i), D = dayObj(m.n);
  let h = '<button class="btn" data-plback="1" style="margin-bottom:10px">→ رجوع لخطة اليوم</button><div class="pl-mode"><h2 class="sec">' + E(x.t) + '</h2>';
  if (x.k === 'rec') {
    const pk = D.core.concat(D.extra).find(t => t.k === 'pack');
    const items = pk ? PKM[pk.p].s.slice(pk.a, pk.b).filter(s => s.tag !== 'x') : PK[0].s.slice(0, 8);
    h += '<div class="note">اضغط 🎙 سجّل تحت أي جملة، بدّل الكيبورد إلى 简体拼音، اضغط المايك وقلها، وبعدين «💾 احفظ المحاولة». سجّلت <b>' + ard(Math.min(recCount(m.n), x.c)) + '</b> من ' + ard(x.c) + '.</div>' +
      items.map((s, j) => '<div class="box">' + K.inner(L4(s), 'plr_' + m.n + '_' + j, 'تسجيل اليوم ' + m.n) + '</div>').join('');
  } else if (x.k === 'book') {
    h += '<div class="box"><div class="bk-py" style="font-size:19px">' + E(x.ref) + '</div><div class="bk-ar" style="margin:8px 0">' + E(x.how) + '</div>' +
      '<div class="bk-ar" style="color:var(--mut)">كتاب Colloquial Mandarin (Kan Qian) اللي عندك، والصوت مجاني من موقع الناشر: افتح الرابط واختار الدرس ثم الحوار.</div>' +
      '<div class="bk-acts"><a class="btn play" href="' + BOOK_AUDIO + '" target="_blank" rel="noopener" style="text-decoration:none">🎧 صوت الكتاب</a><button class="btn ok" data-pldone="1">✓ خلصت</button></div></div>';
  } else if (x.k === 'write') {
    h += '<div class="box"><div class="bk-ar">اكتب ٣ جمل عن شغلك اليوم بالبنيين (النبرات مو شرط). استعمل كلمات حزمة اليوم أو مهمة الموقع.</div>' +
      '<textarea id="plWrite" class="pl-ta" placeholder="Wǒ jīntiān qù zuàntái.">' + E(p.txt[m.n] || '') + '</textarea>' +
      '<div class="bk-acts"><button class="btn ok" data-plwsend="1">📤 انسخها وافتح Duet يصحّحها</button><button class="btn" data-pldone="1">✓ خلصت</button></div></div>';
  } else if (x.k === 'duet') {
    h += '<div class="note">اضغط الزر: ينسخ طلب الاختبار ويفتح Duet. الصقه هناك، وبعدين اضغط زر الموجة الصوتية «Talk with Claude» وابدأ. لما يخلص اختار درجتك.</div>' +
      '<div class="box">' + x.items.map((it, k) => '<div class="pl-qi"><span>' + ard(k + 1) + '. ' + E(it.ar) + '</span><button class="btn" data-plpeek="' + k + '">اكشف</button><b class="bk-py" id="plq' + k + '" hidden>' + E(it.py) + '</b></div>').join('') + '</div>' +
      '<div class="bk-acts"><button class="btn ok" data-pltest="1">📞 انسخ طلب الاختبار وافتح Duet</button></div><h3 class="sub2">درجتك من ١٠</h3><div class="pl-score">' +
      [5, 6, 7, 8, 9, 10].map(v => '<button class="' + (p.score[m.n] === v ? 'on' : '') + '" data-plscore="' + v + '">' + ard(v) + '</button>').join('') + '</div>';
  }
  return h + '</div>';
}
function homeView() {
  if (!PL || !K) return '<div class="empty"><b>⏳</b>يتحمّل…</div>';
  prepare();
  const p = PS();
  let pc = ''; try { pc = profileCard(); } catch (e) {}
  if (p.mode && taskOf(p.mode.n, p.mode.sec, p.mode.i)) return pc + modeView();
  p.mode = null;
  const n = p.cur, D = dayObj(n);
  if (!D) return pc + '<div class="pl-hero" style="display:block"><b style="font-size:20px">🎉 خلّصت الخطة كاملة: ٤٢ يوماً!</b><div class="bk-ar" style="margin-top:6px">الوحدة الثانية تنبني هسه. لحد ما تنزل: كل ليلة مراجعة + موقف + حزمة من «الكلام الحي».</div></div>' + duetCard(n);
  const s = stat(n), nx = nextTask(n), cd = Math.min(calDay(), PL.days.length), pct = Math.round(s.c / s.ct * 100);
  const lag = cd - n, status = lag > 0 ? 'متأخر ' + ard(lag) + ' يوم عن الجدول: عادي، كمّل من هنا' : lag < 0 ? 'متقدّم ' + ard(-lag) + ' يوم 👏' : 'ماشي على الجدول ✓';
  const coreMin = D.core.reduce((a, x) => a + x.min, 0), allMin = coreMin + D.extra.reduce((a, x) => a + x.min, 0);
  let h = pc + '<div class="pl-hero"><div class="bk-ring pl-ring" style="--p:' + pct + '"><span>' + ard(s.c) + '<small>/' + ard(s.ct) + '</small></span></div><div class="pl-hd"><small>👨‍🏫 معلّمك · اليوم ' + ard(n) + ' من ' + ard(PL.days.length) + '</small><b>' + E(D.theme) + '</b><span>' + status + ' · 🔥 ' + ard(K.ST().streak || 0) + '</span></div></div>' +
    '<div class="pl-tip">💡 ' + E(D.tip) + '</div>';
  if (s.c === s.ct) {
    h += '<div class="pl-done"><b>🎉 خلّصت أساسي اليوم ' + ard(n) + '!</b><span>سلّم التقرير لمعلّمك، وإذا عندك وقت كمّل الإضافي حتى تكمل الساعتين.</span><div class="bk-acts"><button class="btn ok" data-plrep="' + n + '">📤 سلّم تقرير اليوم لـ Duet</button>' +
      (dayObj(n + 1) ? '<button class="btn" data-plnext="1">▶ ابدأ اليوم ' + ard(n + 1) + ' الآن</button>' : '') + '</div>' + (p.rep[n] ? '<small>✓ سلّمته</small>' : '') + '</div>';
  } else if (nx) {
    h += '<button class="pl-cta" data-plt="' + n + '_' + nx[0] + '_' + nx[1] + '"><small>' + (nx[0] === 'c' ? 'التالي' : 'الإضافي') + '</small>▶ ' + E(nx[2].t.replace(/^\S+\s/, '')) + '</button>';
  }
  h += siteCard(n) +
    '<h2 class="sec">الأساسي <small class="pl-min">' + ard(coreMin) + ' دقيقة · لازم يخلص الليلة</small></h2><div class="pl-list">' + D.core.map((x, i) => taskRow(n, 'c', i, x, nx)).join('') + '</div>' +
    '<h2 class="sec">الإضافي <small class="pl-min">حتى تكمل الساعتين (' + ard(allMin) + ' دقيقة كلها)</small></h2><div class="pl-list">' + D.extra.map((x, i) => taskRow(n, 'e', i, x, nx)).join('') + '</div>' +
    duetCard(n) +
    '<div class="pl-tiles"><button data-tab="plan">📅<span>الخطة كاملة</span></button><button data-tab="path">🗺️<span>الحلقات</span></button><button data-tab="shadow">🎙️<span>الشادونگ</span></button><button data-tab="talk">🗣️<span>الكلام الحي</span></button><button data-tab="stpvo">🧱<span>قالب الجملة</span></button><button data-tab="daftar">📔<span>دفتر المواقف</span></button></div>';
  if (justDone) { justDone = false; setTimeout(() => toast('🎉 خلّصت أساسي اليوم ' + ard(n)), 60); }
  return h;
}
V.home = homeView;
V.teach = homeView;

/* ═══════════ الخطة كاملة ═══════════ */
V.plan = () => {
  if (!PL) return '<div class="empty"><b>⏳</b>يتحمّل…</div>';
  prepare();
  const p = PS(), open = p.ui.pd || p.cur;
  let h = '<h2 class="sec">📅 ' + E(PL.title) + '</h2><div class="note">' + E(PL.how) + '</div>', th = '';
  PL.days.forEach(D => {
    if (D.theme !== th) { th = D.theme; h += '<h3 class="sub2">' + E(th) + '</h3>'; }
    const s = stat(D.d), cur = D.d === p.cur, done = !!p.done[D.d];
    h += '<button class="pl-day' + (cur ? ' cur' : '') + (done ? ' done' : '') + '" data-plday="' + D.d + '"><i>' + (done ? '✓' : ard(D.d)) + '</i><span><b>اليوم ' + ard(D.d) + (cur ? ' · أنت هنا' : '') + '</b><small>' + E(D.core.filter(x => x.k !== 'rev').map(x => x.t.replace(/^\S+\s/, '')).join(' + ')) + '</small></span><em>' + (D.d <= p.cur ? ard(s.c) + '/' + ard(s.ct) : '') + '</em></button>';
    if (open === D.d && !cur) h += '<div class="pl-dd">' + D.core.concat(D.extra).map((x, i) => '<div>' + (i < D.core.length ? '• ' : '◦ ') + E(x.t) + ' · ' + ard(x.min) + ' د</div>').join('') + '<div>☀️ ' + E(D.site.py || D.site.ar) + '</div></div>';
  });
  return h;
};

/* ═══════════ الكلام الحي ═══════════ */
const learned = P => P.s.filter((s, i) => (K.ST().cards || {})['pk_' + P.id + '_' + i]).length;
V.talk = () => {
  if (!PK.length) return '<div class="empty"><b>⏳</b>يتحمّل…</div>';
  const u = K.ST().ui;
  const seg = '<div class="pl-seg"><button class="on">🗣️ الحزم</button><button data-tab="scenes">🎬 المواقف والحوارات</button></div>';
  if (!u.pk || !PKM[u.pk]) {
    const tot = PK.reduce((a, P) => a + P.s.length, 0), got = PK.reduce((a, P) => a + learned(P), 0);
    return '<h2 class="sec">🗣️ الكلام الحي</h2>' + seg + '<div class="note">جمل الموقع ولسان زملائك: ' + ard(PK.length) + ' حزمة، ' + ard(tot) + ' جملة بصوت مسجّل. الخطة توزّعها عليك يوم بيوم، وهنا تقدر تفتح أي حزمة. حفظت منها <b>' + ard(got) + '</b>.</div><div class="pl-packs">' +
      PK.map(P => { const g = learned(P); return '<button class="pl-pack" data-plpk="' + P.id + '"><i>' + P.em + '</i><span><b>' + E(P.t) + '</b><small>' + E(P.sub) + '</small><span class="bk-bar"><i style="width:' + Math.round(g / P.s.length * 100) + '%"></i></span></span><em>' + ard(g) + '/' + ard(P.s.length) + '</em></button>'; }).join('') + '</div>';
  }
  const P = PKM[u.pk];
  return '<button class="btn" data-plpk="" style="margin-bottom:10px">→ كل الحزم</button><div class="pl-hero" style="display:block"><b style="font-size:20px">' + P.em + ' ' + E(P.t) + '</b><div class="bk-ar" style="color:var(--mut)">' + E(P.sub) + '</div>' +
    '<div class="bk-acts" style="margin-top:8px"><button class="btn ok" data-pltrain="' + P.id + '">▶ تدرّب على الحزمة</button>' + (P.dlg ? '<button class="btn" data-plsc="' + P.dlg.id + '">🎭 حوار: ' + E(P.dlg.t) + '</button>' : '') + '</div></div>' +
    '<h3 class="sub2">الكلمات</h3><div class="pl-words">' + P.w.map(w => '<button class="pl-w" data-say="' + E(w.zh) + '"><b class="py">' + E(w.py) + '</b><span>' + E(w.ar) + '</span></button>').join('') + '</div>' +
    '<h3 class="sub2">الجمل</h3>' + P.s.map((s, i) => '<div class="box' + (s.tag === 'x' ? ' pl-x' : '') + '">' + (TAGS[s.tag] ? '<span class="pl-tag t-' + s.tag + '">' + TAGS[s.tag].join(' ') + '</span>' : '') + K.inner(L4(s), 'pk_' + P.id + '_' + i, 'حزمة ' + P.t) + '</div>').join('');
};

/* ═══════════ الشريط السفلي والمزيد ═══════════ */
const MAIN = [['home', '🏠', 'اليوم'], ['path', '🗺️', 'الحلقات'], ['talk', '🗣️', 'الكلام الحي'], ['shadow', '🎙️', 'الشادونگ'], ['more', '☰', 'المزيد']];
const ALIAS = { teach: 'home', plan: 'home', scenes: 'talk' };
window.nav = function () {
  const t = ALIAS[S.tab] || S.tab, cur = MAIN.some(m => m[0] === t) ? t : 'more';
  let dot = 0; try { if (PL && K) { const s = stat(PS().cur); dot = s.ct - s.c; } } catch (e) {}
  $q('#nav').innerHTML = MAIN.map(m => '<button class="nb bk-nb' + (cur === m[0] ? ' on' : '') + '" data-tab="' + m[0] + '"><b>' + m[1] + '</b>' + m[2] + (m[0] === 'home' && dot ? '<span class="dot">' + dot + '</span>' : '') + '</button>').join('');
};
V.more = () => {
  const items = [['daftar', '📔', 'دفتر المواقف', 'سنة كاملة · ٤٨ صفحة'], ['offline', '📶', 'بدون إنترنت', 'نزّل الأصوات'], ['stpvo', '🧱', 'قالب الجملة', 'STPVO · ابنِ جملتك'], ['dict', '📒', 'قاموسي', 'جملك المحفوظة'], ['lr', '🎧', 'مسار الاستماع', 'Language Reactor'], ['boards', '🧩', 'اللوحات', 'لوحات الذاكرة'], ['plan', '📅', 'الخطة كاملة', '٤٢ يوماً'], ['scenes', '🎬', 'المواقف', 'حوارات بالصوت'], ['book', '📖', 'الكتاب', 'الدروس كمرجع']].concat(
    TABS.filter(t => !['home', 'teach', 'book', 'boards', 'scenes', 'path', 'more', 'talk', 'plan', 'listen', 'game', 'shadow', 'stpvo', 'dict', 'lr', 'daftar', 'offline'].includes(t[0])).map(t => [t[0], t[1], t[2], '']));
  return '<h2 class="sec">☰ كل الأقسام</h2><div class="bk-more">' + items.map(t => '<button data-tab="' + t[0] + '"><b>' + t[1] + '</b><span>' + E(t[2]) + '</span>' + (t[3] ? '<small>' + E(t[3]) + '</small>' : '') + '</button>').join('') + '</div>' +
    '<div class="note" style="margin-top:12px">الأقسام القديمة (الشبكات، المفردات، الإنقاذ…) باقية هنا كمراجع، والخطة اليومية تمشي من «اليوم».</div>';
};

/* ═══════════ شريط اليوم بالأعلى + زر الرجوع للمعلّم ═══════════ */
const _render = window.render;
window.render = function () {
  _render.apply(this, arguments);
  try {
    if (PL && K) {
      const p = PS(), s = stat(p.cur), chip = $q('#daychip');
      if (chip) chip.innerHTML = 'اليوم <b>' + ard(Math.min(p.cur, PL.days.length)) + '</b>/' + ard(PL.days.length) + ' · ✓ <b>' + ard(s.c) + '/' + ard(s.ct) + '</b>';
      let pill = $q('#plPill');
      if (p.ret && S.tab === 'boards') {
        if (!pill) { pill = document.createElement('div'); pill.id = 'plPill'; document.body.appendChild(pill); }
        pill.innerHTML = '<span>📋 ' + E(p.ret.t.replace(/^\S+\s/, '')) + '</span><button data-plret="done">✓ خلصت</button><button data-plret="x" aria-label="إلغاء">✕</button>';
      } else if (pill) pill.remove();
    }
  } catch (e) { console.log(e); }
};

/* ═══════════ الأحداث ═══════════ */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-plt],[data-plsite],[data-plrep],[data-plnext],[data-plsetup],[data-pldopen],[data-plback],[data-pldone],[data-plwsend],[data-pltest],[data-plscore],[data-plpeek],[data-plday],[data-plpk],[data-pltrain],[data-plsc],[data-plret]');
  if (!t || !K || !PL) return;
  const d = t.dataset, p = PS();
  if (d.plt) { const [n, sec, i] = d.plt.split('_'); start(+n, sec, +i); return; }
  if (d.plsite) { const n = +d.plsite; p.site[n] = (p.site[n] || 0) + 1; save(); render(); toast('✔ خط بسجل الاستعمال: ' + ard(p.site[n])); return; }
  if (d.plrep) { const n = +d.plrep; openDuet(); copy(report(n), '⧉ انتسخ التقرير: الصقه في Duet'); p.rep[n] = today(); save(); setTimeout(render, 300); return; }
  if (d.plnext) { const n = p.cur; if (p.done[n]) { p.cur = n + 1; p.since[p.cur] = today(); save(); render(); window.scrollTo(0, 0); } return; }
  if (d.plsetup) { openDuet(); copy(SETUP(), '⧉ انتسخت رسالة الربط: الصقها في Duet'); p.linked = today(); p.ui.dopen = false; save(); setTimeout(render, 300); return; }
  if (d.pldopen != null) { p.ui.dopen = d.pldopen === '1'; save(); render(); return; }
  if (d.plback) { p.mode = null; save(); render(); return; }
  if (d.pldone) { const m = p.mode; if (m) { mark(keyOf(m.n, m.sec, m.i)); p.mode = null; save(); render(); window.scrollTo(0, 0); toast('✓ ' + nextLineText()); } return; }
  if (d.plwsend) { const m = p.mode, w = $q('#plWrite'); if (w) p.txt[m.n] = w.value; openDuet(); copy('#تصحيح_سوهان · اليوم ' + m.n + '\nصحّح جملي (البنيين بالنبرات + الصيغة الأطبع + المعنى بالعربي):\n' + (p.txt[m.n] || ''), '⧉ انتسخت جملك: الصقها في Duet'); mark(keyOf(m.n, m.sec, m.i)); save(); return; }
  if (d.pltest) { const m = p.mode, x = taskOf(m.n, m.sec, m.i); openDuet(); copy(testText(m.n, x), '⧉ انتسخ طلب الاختبار: الصقه في Duet'); return; }
  if (d.plscore) { const m = p.mode; p.score[m.n] = +d.plscore; mark(keyOf(m.n, m.sec, m.i)); p.mode = null; save(); render(); window.scrollTo(0, 0); toast('✓ سجّلت درجتك ' + ard(+d.plscore) + '/١٠'); return; }
  if (d.plpeek != null) { const q = document.getElementById('plq' + d.plpeek); if (q) q.hidden = !q.hidden; return; }
  if (d.plday) { const n = +d.plday; p.ui.pd = p.ui.pd === n ? 0 : n; save(); render(); return; }
  if (d.plpk != null) { K.ST().ui.pk = d.plpk; save(); render(); window.scrollTo(0, 0); return; }
  if (d.pltrain) { const P = PKM[d.pltrain]; BKPf.run(packSteps(P.id, 0, P.s.length, true), { title: 'حزمة «' + P.t + '»', rebuild: () => packSteps(P.id, 0, P.s.length, true) }); return; }
  if (d.plsc) { K.ST().ui.scn = d.plsc; save(); go('scenes'); return; }
  if (d.plret) { const r = p.ret; p.ret = null; if (d.plret === 'done' && r) { mark(r.key); toast('✓ ' + nextLineText()); } save(); go('home'); return; }
});
const nextLineText = () => { const nx = nextTask(PS().cur); return nx ? 'التالي: ' + nx[2].t.replace(/^\S+\s/, '') : 'خلّصت كل مهام اليوم 👏'; };
document.addEventListener('input', e => { if (e.target.id === 'plWrite' && PS().mode) { PS().txt[PS().mode.n] = e.target.value; save(); } });
document.addEventListener('click', e => { if (e.target.closest('[data-bksave]') && PS().mode && S.tab === 'home') setTimeout(render, 80); });

/* بطاقة الملف الشخصي: أرقام الخطة الجديدة بدل القديمة */
window.profileCard = function () {
  const b = K ? K.ST() : {}, cards = Object.values(b.cards || {}), n = PL && K ? Math.min(PS().cur, PL.days.length) : 1;
  return '<div class="profile"><img src="' + AVATAR + '" alt="محمد جاسم"><div style="flex:1;min-width:0"><div class="pn">محمد جاسم · 苏涵</div><div class="pr">مترجم COSL · متعلّم الصينية</div><div class="pt">' +
    '<span style="color:var(--gold)">🔥 اليوم ' + ard(n) + '/' + ard(PL ? PL.days.length : 42) + '</span><span style="color:var(--green)">✅ ' + ard(cards.filter(c => (c.b || 0) >= 1).length) + ' جملة ثابتة</span><span style="color:var(--blue)">⏰ ' + ard(K ? dueCards().length : 0) + ' مراجعة</span></div></div></div>';
};
window.BKPLAN = { roleplay: sid => roleplay(sid, false), report, SETUP: () => SETUP(), next: () => nextLine(), curEp: () => { const D = PL && dayObj(Math.min(PS().cur, PL.days.length)); return (D && D.ep) || 1; } };

/* ═══════════ التحميل ═══════════ */
function ready() {
  K = window.BK; BKPf = window.BKP;
  Promise.all([fetch('bk/plan.json').then(r => r.json()), fetch('bk/packs.json').then(r => r.json())]).then(([pl, pk]) => {
    PL = pl; PK = pk.packs; PK.forEach(P => { PKM[P.id] = P; });
    PK.forEach(P => { if (P.dlg && !K.BD.scripts.some(s => s.id === P.dlg.id)) K.BD.scripts.push({ id: P.dlg.id, t: P.dlg.t, sub: P.em + ' ' + P.t, grp: 'الكلام الحي', tpl: [], lines: P.dlg.lines }); });
    if (!TABS.some(t => t[0] === 'talk')) TABS.push(['talk', '🗣️', 'الكلام الحي'], ['plan', '📅', 'الخطة']);
    if (S.tab === 'teach') S.tab = 'home';
    render();
  }).catch(err => { console.log(err); toast('⚠️ ما تحمّلت الخطة، حدّث الصفحة'); });
}
if (window.BK && window.BKP) ready(); else document.addEventListener('bk-ready', () => setTimeout(ready, 0));
})();
