/* ═══════════ لعبة «جولة بالبرج» ═══════════
   تتمشّى بالمخيم والحفّارة بصورتك، والزملاء يوقفوك بمواقف من الحلقات اللي تعلّمتها.
   مهمات «جيب وانطي» من bk/game.json، ومواقف حرّة من حوارات الدروس المفتوحة. */
(function () {
'use strict';
if (typeof V === 'undefined') return;
let K = null, GQ = [], G = null, busy = false;
const $q = s => document.querySelector(s);
const W = 360, H = 640;
const Z = {
  gate: { x: 16, y: 22, w: 136, h: 78, em: '🚧', t: 'بوابة المخيم', c: '#cdb98f', d: [164, 61] },
  dorm: { x: 208, y: 22, w: 136, h: 98, em: '🛏️', t: 'السكن', c: '#8fb4d9', d: [196, 71] },
  canteen: { x: 16, y: 126, w: 136, h: 94, em: '🍲', t: 'المطعم', c: '#e7a96b', d: [164, 173] },
  shop: { x: 208, y: 142, w: 136, h: 72, em: '🛒', t: 'الدكان', c: '#c39be0', d: [196, 178] },
  office: { x: 208, y: 238, w: 136, h: 98, em: '🏢', t: 'المكتب', c: '#7fc8b0', d: [196, 287] },
  store: { x: 16, y: 248, w: 136, h: 94, em: '📦', t: 'المخزن', c: '#d6c26e', d: [164, 295] },
  doghouse: { x: 208, y: 364, w: 136, h: 76, em: '🚐', t: 'كرفان الدوام', c: '#9fb0c4', d: [196, 402] },
  well: { x: 16, y: 372, w: 136, h: 88, em: '🛢️', t: 'موقع البئر', c: '#b9906d', d: [164, 416] },
  rig: { x: 92, y: 484, w: 176, h: 140, em: '🏗️', t: 'الحفّارة', c: '#d98c5f', d: [180, 474] }
};
const HOME = { li: 'rig', zhang: 'well', wang: 'canteen', mgr: 'office', chen: 'store' };
const NAME = { li: 'المهندس لي', zhang: 'لاو جانغ', wang: 'شياو وانغ', mgr: 'المدير وانغ', chen: 'شياو تشن', lin: 'السيد لين' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

function GS() { const b = K.ST(); b.game = b.game || {}; const g = b.game; g.coins = g.coins || 0; g.done = g.done || {}; g.step = g.step || {}; g.hearts = g.hearts || {}; g.mode = g.mode || 'choose'; g.at = g.at || 'gate'; return g; }
function maxEp() {
  let m = 1;
  try { m = Math.max(m, window.BKPLAN && BKPLAN.curEp ? BKPLAN.curEp() : 1); } catch (e) {}
  const p = K.ST().path || {};
  K.BD.lessons.forEach(L => { const t = (p[L.no] || {}).test; if (t && t.stars >= 1) m = Math.max(m, L.no + 1); });
  return Math.min(m, K.BD.lessons.length);
}
function activeQuest(pref) {
  const g = GS(), me = maxEp();
  const open = GQ.filter(q => q.ep <= me && !g.done[q.id]);
  return (pref && open.find(q => q.ep === pref)) || open[0] || null;
}
function pool() {
  const me = maxEp(), out = [];
  K.BD.lessons.filter(L => L.no <= me).forEach(L => L.dlg.forEach((l, i) => {
    const n = L.dlg[i + 1];
    if (l.w !== 'suhan' && n && n.w === 'suhan' && l.zh && n.zh) out.push({ npc: HOME[l.w] ? l.w : 'li', py: l.py, zh: l.zh, ar: l.ar, f: l.f, r: { py: n.py, zh: n.zh, ar: n.ar, f: n.f } });
  }));
  return out;
}
function npcsNow() {
  const q = activeQuest(G && G.pref), g = GS(), at = {};
  Object.keys(HOME).forEach(n => { at[n] = HOME[n]; });
  if (q) { const s = q.steps[g.step[q.id] || 0]; if (s) at[s.npc] = s.at; }
  return at;
}
const pct = (x, y) => 'left:' + (x / W * 100) + '%;top:' + (y / H * 100) + '%';

/* ═══════════ الرسم ═══════════ */
function mapSVG() {
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="gm-svg" aria-hidden="true"><defs><pattern id="gmDots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="rgba(120,90,40,.18)"/></pattern></defs>' +
    '<rect width="' + W + '" height="' + H + '" fill="#ead7a8"/><rect width="' + W + '" height="' + H + '" fill="url(#gmDots)"/>' +
    '<path d="M180 20 V480" stroke="#bfa678" stroke-width="30" stroke-linecap="round"/><path d="M180 20 V480" stroke="#f6e9c8" stroke-width="2" stroke-dasharray="10 10"/>';
  Object.entries(Z).forEach(([k, z]) => {
    s += '<path d="M' + (z.d[0] < 180 ? z.x + z.w : z.x) + ' ' + z.d[1] + ' H180" stroke="#bfa678" stroke-width="16"/>' +
      '<g class="gm-zone" data-gz="' + k + '"><rect x="' + z.x + '" y="' + z.y + '" width="' + z.w + '" height="' + z.h + '" rx="14" fill="' + z.c + '" stroke="rgba(0,0,0,.18)" stroke-width="2"/>' +
      '<text x="' + (z.x + z.w / 2) + '" y="' + (z.y + z.h / 2 + 2) + '" text-anchor="middle" font-size="30">' + z.em + '</text>' +
      '<text x="' + (z.x + z.w / 2) + '" y="' + (z.y + z.h - 9) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#2b2418">' + z.t + '</text></g>';
  });
  const r = Z.rig;
  s += '<g stroke="#6b3d1e" stroke-width="3" fill="none" opacity=".75"><path d="M' + (r.x + 40) + ' ' + (r.y + r.h - 12) + ' L180 ' + (r.y + 14) + ' L' + (r.x + r.w - 40) + ' ' + (r.y + r.h - 12) + '"/><path d="M' + (r.x + 58) + ' ' + (r.y + 80) + ' H' + (r.x + r.w - 58) + '"/><path d="M' + (r.x + 72) + ' ' + (r.y + 44) + ' H' + (r.x + r.w - 72) + '"/></g></svg>';
  return s;
}
function draw() {
  const el = $q('#bkGame'); if (!el || !G) return;
  const g = GS(), q = activeQuest(G.pref), at = npcsNow(), step = q ? q.steps[g.step[q.id] || 0] : null;
  const occ = {};
  const npcs = Object.keys(at).map(n => {
    const z = Z[at[n]]; occ[at[n]] = (occ[at[n]] || 0) + 1;
    const off = (occ[at[n]] - 1) * 34, x = z.x + z.w / 2 + (z.d[0] < 180 ? 28 : -28) - off, y = z.y + 22;
    const target = step && step.npc === n;
    return '<button class="gm-npc' + (target ? ' target' : '') + '" data-gn="' + n + '" style="' + pct(x, y) + '"><img src="' + K.face(n) + '" alt=""><span>' + NAME[n] + '</span>' + (target ? '<b class="gm-arrow">▼</b>' : '') + '</button>';
  }).join('');
  const me = Z[g.at];
  el.innerHTML = '<div class="gm-top"><button data-gx="1" aria-label="خروج">✕</button><div class="gm-coins">🪙 ' + K.ard(g.coins) + '</div>' +
    '<button class="gm-mode" data-gmode="1">' + (g.mode === 'say' ? '🎤 تكلّم' : '👆 اختار') + '</button></div>' +
    '<div class="gm-quest">' + (step ? '<b>🎯 ' + E(q.t) + ' · ' + K.ard((g.step[q.id] || 0) + 1) + '/' + K.ard(q.steps.length) + '</b><span>روح لـ«' + Z[step.at].t + '» وكلّم ' + NAME[step.npc] + '</span>'
      : '<b>🌟 خلّصت مهمات الحلقات المفتوحة</b><span>اضغط أي زميل وتدرّب على موقف حر.</span>') + '</div>' +
    '<div class="gm-scroll" id="gmScroll"><div class="gm-map">' + mapSVG() + npcs +
    '<div class="gm-me" id="gmMe" style="' + pct(me.d[0], me.d[1]) + '"><img src="' + (typeof AVATAR !== 'undefined' ? AVATAR : K.face('suhan')) + '" alt="سوهان"></div></div></div>' +
    '<div class="gm-sheet" id="gmSheet" hidden></div>';
  setTimeout(() => center(me.d[1], false), 30);
}
function center(y, smooth) {
  const sc = $q('#gmScroll'); if (!sc) return;
  const map = sc.firstElementChild, top = y / H * map.offsetHeight - sc.clientHeight / 2;
  sc.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
}

/* ═══════════ المشي ═══════════ */
async function walk(zone) {
  const g = GS(), me = $q('#gmMe'); if (!me || g.at === zone) return;
  const a = Z[g.at].d, b = Z[zone].d, pts = [[180, a[1]], [180, b[1]], b];
  me.classList.add('walking');
  let cur = a;
  for (const p of pts) {
    const dist = Math.hypot(p[0] - cur[0], p[1] - cur[1]), ms = Math.max(120, dist / 0.32);
    me.style.transitionDuration = ms + 'ms'; me.style.left = (p[0] / W * 100) + '%'; me.style.top = (p[1] / H * 100) + '%';
    center(p[1], true); await sleep(ms); cur = p;
  }
  me.classList.remove('walking');
  g.at = zone; save();
}

/* ═══════════ الكلام ═══════════ */
function sheet(npc, line, opts, kind) {
  const sh = $q('#gmSheet'); if (!sh) return;
  G.cur = { npc, line, opts, kind, answered: false, showAr: false, said: false };
  sh.hidden = false; renderSheet(); K.say(line.zh, 0.85);
}
function renderSheet() {
  const sh = $q('#gmSheet'), c = G.cur; if (!sh || !c) return;
  const g = GS();
  let h = '<div class="gm-who"><img src="' + K.face(c.npc) + '" alt=""><div><b>' + NAME[c.npc] + '</b><small>' + (c.kind === 'quest' ? 'مهمة' : 'موقف حر') + '</small></div><button class="btn play" data-say="' + E(c.line.zh) + '">🔊</button><button class="btn play" data-say="' + E(c.line.zh) + '" data-slow="1">🐢</button></div>' +
    '<div class="gm-line"><div class="bk-py">' + E(c.line.py) + '</div>' + (c.line.f ? '<div class="bk-fs">' + K.fsH(c.line.f) + '</div>' : '') +
    (c.showAr ? '<div class="bk-ar">' + E(c.line.ar) + '</div>' : '<button class="gm-ar" data-gar="1">شنو يعني؟</button>') + '</div>';
  if (g.mode === 'choose') {
    h += '<div class="gm-q">شلون ترد؟</div><div class="gm-opts">' + c.opts.map((o, i) => '<button class="' + (c.answered ? (o.ok ? 'ok' : c.pick === i ? 'bad' : 'dim') : '') + '" data-gopt="' + i + '"' + (c.answered && c.pick !== i && !o.ok ? ' disabled' : '') + '><b>' + E(o.py) + '</b>' + (c.answered ? '<small>' + E(o.ar) + '</small>' : '') + '</button>').join('') + '</div>';
  } else {
    const ok = c.opts.find(o => o.ok);
    h += '<div class="gm-q">قلها بالصيني: <b>' + E(ok.ar) + '</b></div>' + (c.said ? '<div class="gm-ans"><div class="bk-py">' + E(ok.py) + '</div>' + (ok.f ? '<div class="bk-fs">' + K.fsH(ok.f) + '</div>' : '') + '<button class="btn play" data-say="' + E(ok.zh) + '">🔊 اسمع</button></div>' : '');
  }
  if (c.answered) h += '<button class="gm-next" data-gnext="1">' + (c.right ? 'متابعة ▶' : 'عيدها ↺') + '</button>';
  else if (g.mode === 'say') h += c.said ? '<div class="gm-two"><button class="bk-no" data-gself="0">غلطت</button><button class="bk-yes" data-gself="1">قلتها صح ✓</button></div>' : '<button class="gm-next" data-gsaid="1">قلتها بصوت عالي — اكشف</button>';
  sh.innerHTML = h;
}
function optionsFor(right, extra) {
  const me = maxEp(), others = shuffle(pool().map(p => p.r).concat(GQ.filter(q => q.ep <= me).flatMap(q => q.steps.map(s => s.r))).filter(r => r.py !== right.py && r.ar !== right.ar));
  const uniq = []; others.forEach(o => { if (!uniq.some(u => u.py === o.py) && uniq.length < 2) uniq.push(o); });
  return shuffle([Object.assign({ ok: true }, right)].concat(uniq.map(o => Object.assign({ ok: false }, o))));
}
async function talk(npc) {
  if (busy) return; busy = true;
  try {
    const g = GS(), at = npcsNow(), q = activeQuest(G.pref);
    await walk(at[npc]);
    const step = q && q.steps[g.step[q.id] || 0];
    if (step && step.npc === npc) { sheet(npc, step, optionsFor(step.r), 'quest'); return; }
    const p = pool().filter(x => x.npc === npc), all = p.length ? p : pool();
    if (!all.length) { toast('ماكو موقف هسه'); return; }
    const e = all[Math.floor(Math.random() * all.length)];
    sheet(npc, e, optionsFor(e.r), 'free');
  } finally { busy = false; }
}
function result(right) {
  const g = GS(), c = G.cur; c.answered = true; c.right = right;
  const ok = c.opts.find(o => o.ok);
  if (right) {
    K.say(ok.zh, 0.85); g.coins += c.kind === 'quest' ? 10 : 5; g.hearts[c.npc] = (g.hearts[c.npc] || 0) + 1;
    if (c.kind === 'quest') {
      const q = activeQuest(G.pref); g.step[q.id] = (g.step[q.id] || 0) + 1;
      if (g.step[q.id] >= q.steps.length) { g.done[q.id] = K.tday(); g.coins += 30; c.finished = q.t; }
    }
  } else { const o = $q('.gm-opts'); o && o.classList.add('bk-shake'); }
  save(); renderSheet();
  const coins = $q('.gm-coins'); if (coins && right) { coins.textContent = '🪙 ' + K.ard(g.coins); coins.classList.remove('pop'); void coins.offsetWidth; coins.classList.add('pop'); }
}
function closeSheet() {
  const c = G.cur, sh = $q('#gmSheet'); G.cur = null;
  if (sh) sh.hidden = true;
  if (c && c.finished) {
    const el = $q('#bkGame');
    const f = document.createElement('div'); f.className = 'gm-win';
    f.innerHTML = '<div class="bk-confetti">' + Array.from({ length: 24 }, (_, i) => '<i style="--i:' + i + ';--x:' + (Math.random() * 100) + '%;--d:' + (0.6 + Math.random()) + 's;--c:' + ['#f5c451', '#3ec98a', '#5aa9e6', '#ff6b6b', '#b07bff'][i % 5] + '"></i>').join('') + '</div><b>✓ خلصت المهمة</b><span>' + E(c.finished) + ' · +٣٠ 🪙</span>';
    el.appendChild(f); setTimeout(() => f.remove(), 2200);
  }
  draw();
}

/* ═══════════ الفتح والأحداث ═══════════ */
function open(pref) {
  if (!K || !GQ.length) { toast('اللعبة تتحمّل…'); return; }
  G = { pref: pref || null, cur: null };
  document.body.classList.add('bk-playing');
  let el = $q('#bkGame'); if (!el) { el = document.createElement('div'); el.id = 'bkGame'; document.body.appendChild(el); }
  draw();
}
function close() { G = null; K.stop(); document.body.classList.remove('bk-playing'); const el = $q('#bkGame'); if (el) el.remove(); render(); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-gx],[data-gmode],[data-gz],[data-gn],[data-gar],[data-gopt],[data-gnext],[data-gsaid],[data-gself],[data-gplay]');
  if (!t || !K) return;
  const d = t.dataset;
  if (d.gplay) { open(+d.gplay || null); return; }
  if (!G) return;
  if (d.gx) { close(); return; }
  if (d.gmode) { const g = GS(); g.mode = g.mode === 'say' ? 'choose' : 'say'; save(); if (G.cur) renderSheet(); else draw(); toast(g.mode === 'say' ? '🎤 وضع الكلام: تقولها من راسك' : '👆 وضع الاختيار'); return; }
  if (d.gar) { G.cur.showAr = true; renderSheet(); return; }
  if (d.gopt != null && G.cur && !G.cur.answered) { G.cur.pick = +d.gopt; result(G.cur.opts[+d.gopt].ok); return; }
  if (d.gsaid) { G.cur.said = true; renderSheet(); const ok = G.cur.opts.find(o => o.ok); K.say(ok.zh, 0.85); return; }
  if (d.gself != null) { result(d.gself === '1'); return; }
  if (d.gnext) { if (G.cur && !G.cur.right) { G.cur.answered = false; G.cur.pick = null; G.cur.said = false; renderSheet(); K.say(G.cur.line.zh, 0.85); return; } closeSheet(); return; }
  if (G.cur) return;
  if (d.gn) { talk(d.gn); return; }
  if (d.gz) { const who = Object.entries(npcsNow()).find(([n, z]) => z === d.gz); if (who) talk(who[0]); else { walk(d.gz).then(() => toast('ماكو أحد بـ«' + Z[d.gz].t + '» هسه')); } return; }
});

V.game = () => {
  if (!K || !GQ.length) return '<div class="empty"><b>⏳</b>يتحمّل…</div>';
  const g = GS(), q = activeQuest(), me = maxEp();
  return '<div class="gm-card"><div class="gm-card-in"><b>🎮 جولة بالبرج</b><span>تتمشّى بالمخيم والحفّارة، والزملاء يوقفوك بمواقف من الحلقات اللي تعلّمتها (لحد الحلقة ' + K.ard(me) + ').</span>' +
    '<div class="gm-stats"><span>🪙 ' + K.ard(g.coins) + '</span><span>✓ ' + K.ard(Object.keys(g.done).length) + '/' + K.ard(GQ.length) + ' مهمة</span></div></div>' +
    '<button class="bk-go" data-gplay="0">العب ▶</button></div>' +
    '<h2 class="sec">المهمات</h2><div class="pl-list">' + GQ.map(x => { const d = g.done[x.id], lock = x.ep > me; return '<button class="pl-task' + (d ? ' done' : '') + (q && q.id === x.id ? ' next' : '') + '" data-gplay="' + x.ep + '"' + (lock ? ' disabled' : '') + '><i>' + (d ? '✓' : lock ? '🔒' : '🎯') + '</i><span><b>' + E(x.t) + '</b><small>الحلقة ' + K.ard(x.ep) + ' · ' + K.ard(x.steps.length) + ' خطوات</small></span><em>' + (d ? 'تم' : lock ? 'مقفولة' : 'العب') + '</em></button>'; }).join('') + '</div>' +
    '<div class="note" style="margin-top:12px">بوضع «👆 اختار» تختار الرد الصحيح، وبوضع «🎤 تكلّم» تقول الرد من راسك وبعدين تكشف. الوضع الثاني هو اللي يبني لسانك.</div>';
};
window.BKGAME = { open, done: ep => { const q = GQ.find(x => x.ep === ep); return !!(q && K && GS().done[q.id]); } };
function ready() { K = window.BK; fetch('bk/game.json').then(r => r.json()).then(d => { GQ = d.quests; if (S.tab === 'game') render(); }).catch(() => {}); }
if (window.BK) ready(); else document.addEventListener('bk-ready', ready);
})();
