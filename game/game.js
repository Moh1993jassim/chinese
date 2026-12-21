/* جولة بالبرج · 井场之旅 — لعبة استكشاف تعليمية لسوهان
   خريطة مخيم وحفّارة متساوية القياس، شفت نهاري وليلي يتبدّل، زملاء يحتاجون أغراض،
   مخزن ودكان ومطعم، أحداث سلامة ولاسلكي، مهمات الحلقات، ودفتر كلمات. كل جملة بصوت مسجّل. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const fsH = s => E(s).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<span class="w">$1</span>').replace(/\{(.+?)\}/g, '<em>$1</em>');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const EMBED = /embed=1/.test(location.search);
const BASE = '../bk/';

/* ═══════════ الصوت ═══════════ */
const CL = new Set(), AU = new Audio(); AU.preload = 'auto';
const fnv = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
function say(zh, rate) {
  if (!zh) return Promise.resolve();
  const h = fnv(zh);
  if (CL.has(h)) return new Promise(res => { AU.onended = res; AU.onerror = res; AU.src = BASE + 'a/' + h + '.mp3'; AU.playbackRate = rate || 0.92; AU.play().catch(res); });
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(zh); u.lang = 'zh-CN'; u.rate = rate || 0.9; speechSynthesis.speak(u); } catch (e) {}
  return Promise.resolve();
}

/* ═══════════ الحالة ═══════════ */
const KEY = 'suhan_rig_game_v1';
const S = Object.assign({ coins: 30, bag: {}, book: {}, qdone: {}, qstep: {}, hearts: {}, mode: 'choose', t: 6 * 60 + 40, at: [9, 5], needs: {}, ev: null, seen: false, done: 0 }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
let dirty = false;
const save = () => { dirty = true; };
const flush = () => { if (dirty) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} dirty = false; } };
setInterval(flush, 1500);
window.addEventListener('pagehide', () => { dirty = true; flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { dirty = true; flush(); } });
let D = null;

/* ═══════════ الخريطة ═══════════ */
const COLS = 16, ROWS = 16, TW = 64, TH = 32, OX = ROWS * TW / 2 + 24, OY = 170;
const MW = (COLS + ROWS) * TW / 2 + 48, MH = OY + (COLS + ROWS) * TH / 2 + 50;
const iso = (c, r) => [OX + (c - r) * TW / 2, OY + (c + r) * TH / 2];
const ctr = (c, r) => iso(c + 0.5, r + 0.5);
const B = [
  { id: 'dorm', c: 1, r: 1, w: 3, h: 2, z: 48, col: '#8fb4d9', roof: '#5f86b0' },
  { id: 'canteen', c: 5, r: 1, w: 3, h: 2, z: 42, col: '#eaa56a', roof: '#c4743b' },
  { id: 'shop', c: 12, r: 1, w: 2, h: 2, z: 34, col: '#c39be0', roof: '#9467b8' },
  { id: 'office', c: 12, r: 6, w: 3, h: 2, z: 50, col: '#7fc8b0', roof: '#4e9a83' },
  { id: 'store', c: 1, r: 6, w: 3, h: 3, z: 40, col: '#d8c470', roof: '#aa9536' },
  { id: 'doghouse', c: 12, r: 10, w: 2, h: 1, z: 30, col: '#a9b8ca', roof: '#73859c' },
  { id: 'gen', c: 14, r: 12, w: 2, h: 2, z: 32, col: '#b2b2b2', roof: '#7d7d7d' },
  { id: 'rig', c: 5, r: 9, w: 4, h: 4, z: 26, col: '#d98c5f', roof: '#b9693d' },
  { id: 'tanks', c: 5, r: 14, w: 3, h: 1, z: 22, col: '#8f857a', roof: '#6d655c' },
  { id: 'pumps', c: 10, r: 14, w: 2, h: 1, z: 20, col: '#4d7fb3', roof: '#2f5d8c' },
  { id: 'catwalk', c: 1, r: 10, w: 3, h: 1, z: 6, col: '#b7b7b7', roof: '#9a9a9a' }
];
const ROAD = (c, r) => c === 9 || c === 10 || r === 4 || r === 5;
const SPOT = { gate: [9, 0], dorm: [2, 3], dorm2: [3, 3], canteen: [6, 3], canteen2: [7, 3], shop: [12, 3], office: [11, 7], office2: [11, 6], store: [4, 7], doghouse: [11, 10],
  rigA: [9, 10], rigB: [9, 11], rigC: [4, 11], rigD: [6, 13], tanks: [8, 15], well: [8, 15], rig: [9, 11], gen: [13, 13], muster: [14, 15], guest: [13, 8] };
const blocked = new Set();
B.forEach(b => { for (let c = b.c; c < b.c + b.w; c++) for (let r = b.r; r < b.r + b.h; r++) blocked.add(c + ',' + r); });
const NPC = {
  li: { n: 'المهندس لي', face: 'li', ch: true }, zhang: { n: 'لاو جانغ', face: 'zhang', ch: true, crew: 'day', lead: true }, wang: { n: 'شياو وانغ', face: 'wang', ch: true, crew: 'night', lead: true },
  ali: { n: 'أبو علي', em: '👷🏽‍♂️', crew: 'day' }, haidar: { n: 'حيدر', em: '👷🏽', crew: 'night' }, mgr: { n: 'المدير وانغ', face: 'mgr', ch: true },
  chen: { n: 'شياو تشن · المخزن', face: 'chen', ch: true, fixed: 'store' }, xu: { n: 'شياو شو · الدكان', em: '🧑🏻‍💼', ch: true, fixed: 'shop' }, liu: { n: 'لاو ليو · الطبّاخ', em: '👨🏻‍🍳', ch: true, fixed: 'canteen' },
  lin: { n: 'السيد لين', face: 'lin', ch: true, guest: true }
};
const isDay = () => S.t % 1440 >= 420 && S.t % 1440 < 1140;
function homeOf(id) {
  const n = NPC[id], d = isDay();
  if (n.fixed) return n.fixed;
  if (id === 'li') return d ? 'rigC' : 'office2';
  if (id === 'mgr') return d ? 'office' : 'dorm2';
  if (n.crew) { const on = (n.crew === 'day') === d; return on ? (n.lead ? 'rigA' : 'rigB') : (n.lead ? 'canteen2' : 'dorm'); }
  return null;
}
const onShift = id => { const n = NPC[id]; return n.crew ? (n.crew === 'day') === isDay() : !n.fixed && !n.guest; };
const pos = {};

function poly(pts, fill, extra) { return '<polygon points="' + pts.map(p => p.join(',')).join(' ') + '" fill="' + fill + '"' + (extra || '') + '/>'; }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = x => Math.max(0, Math.min(255, Math.round(x * k))); return '#' + [f(n >> 16), f(n >> 8 & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join(''); }
function building(b) {
  const p = [iso(b.c, b.r), iso(b.c + b.w, b.r), iso(b.c + b.w, b.r + b.h), iso(b.c, b.r + b.h)], up = q => [q[0], q[1] - b.z];
  let s = '<g class="bld" data-b="' + b.id + '">' + poly([p[1], p[2], up(p[2]), up(p[1])], shade(b.col, 0.78)) + poly([p[3], p[2], up(p[2]), up(p[3])], shade(b.col, 0.92)) + poly(p.map(up), b.roof);
  if (b.z > 25 && b.id !== 'rig') {
    for (let i = 0; i < b.h; i++) { const a = iso(b.c + b.w, b.r + i + 0.3), c = iso(b.c + b.w, b.r + i + 0.7); s += poly([[a[0], a[1] - b.z * 0.62], [c[0], c[1] - b.z * 0.62], [c[0], c[1] - b.z * 0.3], [a[0], a[1] - b.z * 0.3]], '#2c3a4d', ' class="win"'); }
    for (let i = 0; i < b.w; i++) { const a = iso(b.c + i + 0.3, b.r + b.h), c = iso(b.c + i + 0.7, b.r + b.h); s += poly([[a[0], a[1] - b.z * 0.62], [c[0], c[1] - b.z * 0.62], [c[0], c[1] - b.z * 0.3], [a[0], a[1] - b.z * 0.3]], '#2c3a4d', ' class="win"'); }
  }
  if (b.id === 'tanks') for (let i = 0; i < 3; i++) { const q = ctr(b.c + i, b.r); s += '<ellipse cx="' + q[0] + '" cy="' + (q[1] - b.z) + '" rx="20" ry="9" fill="#5e564d"/>'; }
  return s + '</g>';
}
function derrick() {
  const base = ctr(7, 11), top = [base[0], base[1] - 250], L = [base[0] - 42, base[1] - 26], R = [base[0] + 42, base[1] - 26], F = [base[0], base[1] - 4];
  let s = '<g class="derrick" stroke="#7a3d1a" stroke-width="3.2" fill="none" stroke-linecap="round">';
  s += '<path d="M' + L + ' L' + top + ' L' + R + ' M' + F + ' L' + top + '"/>';
  for (let k = 1; k < 7; k++) { const t = k / 7, a = [L[0] + (top[0] - L[0]) * t, L[1] + (top[1] - L[1]) * t], b2 = [R[0] + (top[0] - R[0]) * t, R[1] + (top[1] - R[1]) * t], f = [F[0], F[1] + (top[1] - F[1]) * t]; s += '<path d="M' + a + ' L' + f + ' L' + b2 + '" stroke-width="2"/>'; if (k % 2) s += '<path d="M' + a + ' L' + [f[0], f[1] - 30] + '" stroke-width="1.4" opacity=".7"/>'; }
  s += '</g><rect x="' + (top[0] - 9) + '" y="' + (top[1] - 10) + '" width="18" height="12" rx="2" fill="#e14b2b"/><circle class="beacon" cx="' + top[0] + '" cy="' + (top[1] - 14) + '" r="4" fill="#ff3b2f"/>';
  return s;
}
function drawMap() {
  let g = '<svg id="svg" width="' + MW + '" height="' + MH + '" viewBox="0 0 ' + MW + ' ' + MH + '"><defs><radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6d0"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient></defs>';
  g += '<rect width="' + MW + '" height="' + MH + '" fill="#e9cf98"/>';
  for (let i = 0; i < 26; i++) g += '<ellipse cx="' + (Math.random() * MW) + '" cy="' + (Math.random() * MH) + '" rx="' + (30 + Math.random() * 60) + '" ry="' + (8 + Math.random() * 14) + '" fill="#e2c387" opacity=".55"/>';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const p = [iso(c, r), iso(c + 1, r), iso(c + 1, r + 1), iso(c, r + 1)], road = ROAD(c, r);
    g += poly(p, road ? ((c + r) % 2 ? '#c9a46b' : '#c49f66') : ((c * 7 + r * 3) % 5 === 0 ? '#e6c98c' : '#ead39f'), ' class="t" data-c="' + c + '" data-r="' + r + '" stroke="' + (road ? '#b8925a' : '#dfc38b') + '" stroke-width=".6"');
  }
  const m = ctr(14, 15); g += '<circle cx="' + m[0] + '" cy="' + m[1] + '" r="18" fill="#3ec98a" opacity=".35"/>';
  B.filter(b => b.id !== 'rig').concat([]).sort((a, b) => (a.c + a.r) - (b.c + b.r)).forEach(b => { if ((b.c + b.r) < 14) g += building(b); });
  g += building(B.find(b => b.id === 'rig')) + derrick();
  B.filter(b => b.id !== 'rig' && (b.c + b.r) >= 14).forEach(b => { g += building(b); });
  g += '</svg>';
  const deco = [['🌴', 0, 3], ['🌴', 4, 2], ['🌴', 15, 3], ['🌴', 0, 12], ['🌴', 15, 8], ['🌴', 2, 15], ['🌴', 11, 15], ['🛢️', 12, 15], ['🛢️', 13, 15], ['🚛', 7, 6], ['🚧', 8, 0], ['🚧', 11, 0], ['🚩', 14, 15], ['🧯', 10, 9], ['🪵', 3, 12]];
  const labels = B.map(b => { const q = iso(b.c + b.w / 2, b.r + b.h / 2), P = D.places[b.id]; return '<button class="lbl" data-place="' + b.id + '" style="left:' + q[0] + 'px;top:' + (q[1] - b.z - (b.id === 'rig' ? 70 : 18)) + 'px"><b>' + E(P.zh) + '</b><span>' + E(P.ar) + '</span></button>'; }).join('') +
    ['gate', 'muster'].map(k => { const q = ctr(...(k === 'gate' ? [10, 0] : [14, 15])); return '<button class="lbl sm" data-place="' + k + '" style="left:' + q[0] + 'px;top:' + (q[1] - 30) + 'px"><b>' + E(D.places[k].zh) + '</b><span>' + E(D.places[k].ar) + '</span></button>'; }).join('');
  $('#map').style.width = MW + 'px'; $('#map').style.height = MH + 'px';
  $('#map').innerHTML = g + deco.map(([e, c, r]) => { const q = ctr(c, r); return '<span class="deco" style="left:' + q[0] + 'px;top:' + q[1] + 'px;z-index:' + (c + r + 10) + '">' + e + '</span>'; }).join('') + labels +
    '<div id="night"></div><div id="ents"></div>';
  blocked.add('7,6'); deco.forEach(([e, c, r]) => { if (e !== '🚧' && e !== '🚩') blocked.add(c + ',' + r); });
}
let Z = 1;
function fit() { const v = $('#view'), w = v.clientWidth, h = v.clientHeight; Z = Math.min(1, Math.max(0.62, w / 560, (h - 20) / MH * 0.9)); $('#map').style.transform = 'scale(' + Z + ')'; $('#mapWrap').style.width = Math.max(w, MW * Z) + 'px'; $('#mapWrap').style.height = Math.max(h, MH * Z) + 'px'; $('#map').style.top = Math.max(0, (h - MH * Z) / 2) + 'px'; $('#map').style.left = Math.max(0, (w - MW * Z) / 2) + 'px'; }
function look(c, r, smooth) { const q = ctr(c, r), v = $('#view'), m = $('#map'); v.scrollTo({ left: q[0] * Z + m.offsetLeft - v.clientWidth / 2, top: q[1] * Z + m.offsetTop - v.clientHeight / 2, behavior: smooth ? 'smooth' : 'auto' }); }

/* ═══════════ الكائنات والمشي ═══════════ */
function entHTML(id) {
  if (id === 'me') return '<div class="ent me" id="e_me"><img src="' + BASE + 'faces/suhan.jpg" alt=""><i class="sh"></i></div>';
  const n = NPC[id];
  return '<button class="ent npc" id="e_' + id + '" data-npc="' + id + '">' + (n.face ? '<img src="' + BASE + 'faces/' + n.face + '.jpg" alt="">' : '<span class="em">' + n.em + '</span>') + '<i class="sh"></i><small>' + E(n.n.split(' · ')[0]) + '</small><b class="bub" hidden></b></button>';
}
function place(id, c, r) { const el = $('#e_' + id); if (!el) return; const q = ctr(c, r); el.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)'; el.style.zIndex = 100 + c + r; pos[id] = [c, r]; }
function path(a, b) {
  const k = (c, r) => c + ',' + r, prev = {}, q = [a], seen = new Set([k(...a)]);
  const free = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && (!blocked.has(k(c, r)) || (c === b[0] && r === b[1]));
  while (q.length) { const [c, r] = q.shift(); if (c === b[0] && r === b[1]) break; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c + dc, r + dr]; if (free(...n) && !seen.has(k(...n))) { seen.add(k(...n)); prev[k(...n)] = [c, r]; q.push(n); } } }
  if (!seen.has(k(...b))) return [];
  const out = []; let cur = b; while (cur && k(...cur) !== k(...a)) { out.unshift(cur); cur = prev[k(...cur)]; } return out;
}
let walking = 0;
async function walkEnt(id, to, cam) {
  const el = $('#e_' + id); if (!el) return;
  const p = path(pos[id] || to, to); el.classList.add('walk'); walking++;
  for (let i = 0; i < p.length; i++) { const [c, r] = p[i]; const f = pos[id]; el.classList.toggle('flip', f && (c - r) < (f[0] - f[1])); place(id, c, r); if (cam && i % 3 === 0) look(c, r, true); await sleep(175); }
  el.classList.remove('walk'); walking--;
  if (id === 'me') { S.at = pos.me.slice(); save(); }
}
function near(c, r) { const opts = [[c + 1, r], [c, r + 1], [c - 1, r], [c, r - 1], [c + 1, r + 1], [c - 1, r - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !blocked.has(x + ',' + y)); const me = pos.me; return opts.sort((a, b) => Math.abs(a[0] - me[0]) + Math.abs(a[1] - me[1]) - Math.abs(b[0] - me[0]) - Math.abs(b[1] - me[1]))[0] || [c, r]; }
async function goTo(id) { const t = pos[id]; if (!t) return; await walkEnt('me', near(...t), true); }

/* ═══════════ المهام ═══════════ */
const ITEM = id => D.items.find(i => i.id === id);
const PREF = +(new URLSearchParams(location.search).get('ep') || 0);
const curQuest = () => D.quests.find(q => q.ep === PREF && !S.qdone[q.id]) || D.quests.find(q => !S.qdone[q.id]);
function questStep() { const q = curQuest(); return q ? { q, s: q.steps[S.qstep[q.id] || 0], i: S.qstep[q.id] || 0 } : null; }
function syncGuest() { const qs = questStep(), need = qs && qs.s.npc === 'lin'; const el = $('#e_lin'); if (need && !el) { $('#ents').insertAdjacentHTML('beforeend', entHTML('lin')); place('lin', ...SPOT.guest); } if (!need && el) { el.remove(); delete pos.lin; } }
function bubbles() {
  const qs = questStep();
  Object.keys(NPC).forEach(id => {
    const b = document.querySelector('#e_' + id + ' .bub'); if (!b) return;
    let t = '';
    const nd = S.needs[id];
    if (nd) t = (S.bag[nd.k] ? '✅' : '') + ITEM(nd.k.split('|')[0]).em + AR(nd.k.split('|')[1]);
    if (S.ev && S.ev.who === id) t = { shift: '🔁', safety: '⚠️', radio: '📻', worker: '⛑️', slang: '💬' }[S.ev.type] || '❗';
    if (qs && qs.s.npc === id && !t) t = '📜';
    b.hidden = !t; b.textContent = t; b.classList.toggle('quest', t === '📜');
  });
}
function tasks() {
  const out = [], qs = questStep();
  if (S.ev) out.push(['ev', { shift: '🔁 تسليم الشفت: روح لكرفان الدوام', safety: '⚠️ سلامة: ' + NPC[S.ev.who].n + ' يناديك', radio: '📻 المدير يناديك: روح للمكتب', worker: '⛑️ گول لـ' + NPC[S.ev.who].n + ' يلبس الخوذة', safety2: '⚠️ ارجع لـ' + NPC[S.ev.who].n + ' وبلّغه', slang: '💬 ' + NPC[S.ev.who].n + ' يحچي وياك' }[S.ev.type], S.ev.who]);
  Object.entries(S.needs).forEach(([id, nd]) => { const [it, n] = nd.k.split('|'), I = ITEM(it), who = NPC[id].n.split(' · ')[0];
    if (S.bag[nd.k]) out.push(['need', '✅ سلّم ' + I.em + ' ' + D.q[nd.k].ar + ' لـ' + who, id]);
    else if (!nd.seen) out.push(['need', I.em + ' ' + who + ' يحتاج شي ← كلّمه', id]);
    else out.push(['need', I.em + ' ' + who + ' يريد ' + D.q[nd.k].ar + ' ← ' + { store: 'المخزن', shop: 'الدكان', canteen: 'المطعم' }[I.src], { store: 'chen', shop: 'xu', canteen: 'liu' }[I.src]]); });
  if (qs) out.push(['q', '📜 ' + qs.q.t + ' (' + AR(qs.i + 1) + '/' + AR(qs.q.steps.length) + '): كلّم ' + NPC[qs.s.npc].n.split(' · ')[0], qs.s.npc]);
  $('#tasks').innerHTML = out.map(t => '<button class="task ' + t[0] + '" data-k="' + t[0] + '" data-go="' + t[2] + '">' + E(t[1]) + '</button>').join('') || '<div class="task idle">🌴 تمشّى، اضغط أي بناية تتعلم اسمها، أو كلّم أي زميل</div>';
  bubbles();
  const bag = Object.values(S.bag).reduce((a, b) => a + b, 0); $('#bagN').textContent = bag ? AR(bag) : '';
  $('#coins').textContent = '🪙 ' + AR(S.coins);
}
function coin(n, why) { S.coins = Math.max(0, S.coins + n); save(); const c = $('#coins'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); if (n > 0) toast('+' + AR(n) + ' 🪙 ' + (why || '')); tasks(); }
function addWord(w) { if (w && w.zh && !S.book[w.zh]) { S.book[w.zh] = { py: w.py, ar: w.ar, f: w.f || '' }; save(); toast('📒 كلمة جديدة بالدفتر: ' + w.py); } }

/* ═══════════ صفحة الحوار ═══════════ */
let resolver = null;
const sheet = h => { const s = $('#sheet'); s.innerHTML = h; s.hidden = false; s.scrollTop = 0; };
const closeSheet = () => { $('#sheet').hidden = true; };
const waitA = () => new Promise(r => { resolver = r; });
function head(id, kind) { const n = NPC[id] || { n: 'سوهان', face: 'suhan' }; return '<div class="who">' + (n.face ? '<img src="' + BASE + 'faces/' + n.face + '.jpg" alt="">' : '<span class="em">' + n.em + '</span>') + '<div><b>' + E(n.n) + '</b><small>' + E(kind || '') + '</small></div><button class="x" data-a="x">✕</button></div>'; }
function lineBox(l, showAr) { return '<div class="line"><div class="py">' + E(l.py) + '</div>' + (l.f ? '<div class="fs">' + fsH(l.f) + '</div>' : '') + '<div class="hz">' + E(l.zh) + '</div>' + (showAr ? '<div class="ar">' + E(l.ar) + '</div>' : '<button class="arb" data-a="ar">شنو يعني؟</button>') + '<div class="pl"><button data-a="say">🔊</button><button data-a="slow">🐢</button></div></div>'; }
/* سؤال: يقول الشخص جملة، وأنت تختار أو تقول الرد. يرجّع true لو صح */
async function ask(o) {
  let showAr = !!o.showAr, done = false, ok = false, pickI = -1, said = false;
  const right = o.opts.find(x => x.ok);
  const speak = S.mode === 'say' && o.speak !== false && right && right.zh;
  if (o.line) say(o.line.zh);
  for (;;) {
    let h = head(o.who, o.kind) + (o.line ? lineBox(o.line, showAr) : '') + (o.note ? '<div class="note">' + o.note + '</div>' : '') + '<div class="q">' + E(o.q || 'شلون ترد؟') + '</div>';
    if (speak && !done) {
      h += '<div class="target">قلها بالصيني: <b>' + E(right.ar) + '</b></div>' + (said ? '<div class="ans"><div class="py">' + E(right.py) + '</div>' + (right.f ? '<div class="fs">' + fsH(right.f) + '</div>' : '') + '</div><div class="two"><button class="no" data-a="bad">غلطت</button><button class="yes" data-a="good">قلتها صح ✓</button></div>' : '<button class="cta" data-a="said">قلتها بصوت عالي — اكشف</button>');
    } else {
      h += '<div class="opts">' + o.opts.map((x, i) => '<button class="' + (done ? (x.ok ? 'ok' : i === pickI ? 'bad' : 'dim') : '') + (x.ltr === false ? ' rtl' : '') + '" data-a="o' + i + '"' + (done ? ' disabled' : '') + '>' + (x.em ? '<i>' + x.em + '</i>' : '') + '<b>' + E(x.py || x.t) + '</b>' + (done && x.ar ? '<small>' + E(x.ar) + '</small>' : '') + '</button>').join('') + '</div>';
      if (done) h += '<div class="fb ' + (ok ? 'good' : 'badf') + '">' + (ok ? pick(['ممتاز! 🎉', 'صح! 👏', 'أحسنت! 💪']) : 'الصحيح: <b>' + E(right.py || right.t) + '</b>') + '</div><button class="cta" data-a="next">متابعة ▶</button>';
    }
    sheet(h);
    const a = await waitA();
    if (a === 'x') { closeSheet(); return null; }
    if (a === 'ar') { showAr = true; continue; }
    if (a === 'say') { say(o.line && o.line.zh); continue; }
    if (a === 'slow') { say(o.line && o.line.zh, 0.6); continue; }
    if (a === 'said') { said = true; say(right.zh); continue; }
    if (a === 'good' || a === 'bad') { ok = a === 'good'; done = true; pickI = o.opts.indexOf(right); if (ok) break; continue; }
    if (a === 'next') break;
    if (a[0] === 'o' && !done) { pickI = +a.slice(1); ok = !!o.opts[pickI].ok; done = true; if (right.zh) say(right.zh); if (!ok) { const el = document.querySelector('.opts'); el && el.classList.add('shake'); } continue; }
  }
  return ok;
}
async function tell(who, l, kind) { say(l.zh); sheet(head(who, kind) + lineBox(l, true) + '<button class="cta" data-a="next">متابعة ▶</button>'); const a = await waitA(); if (a === 'x') { closeSheet(); return false; } return true; }
function distract(pool, right, n) { return shuffle(pool.filter(x => x.py !== right.py)).slice(0, n || 2); }
const allReplies = () => D.talk.map(t => t.r).concat(D.quests.flatMap(q => q.steps.map(s => s.r)));

/* ═══════════ الحوارات حسب الحالة ═══════════ */
async function interact(id, k) {
  if (busy) return; busy = true;
  try { await goTo(id); await talkTo(id, k); } finally { busy = false; closeSheet(); tasks(); }
}
let busy = false;
async function talkTo(id, k) {
  const qs = questStep(), nd = S.needs[id], isQ = qs && qs.s.npc === id, isE = S.ev && S.ev.who === id;
  const shopNeed = () => { const src = { chen: 'store', xu: 'shop', liu: 'canteen' }[id]; return src && Object.entries(S.needs).find(([w, n]) => !S.bag[n.k] && ITEM(n.k.split('|')[0]).src === src); };
  if (k === 'ev' && isE) return runEvent(id);
  if (k === 'q' && isQ) return questTalk(qs);
  if (k === 'need') { if (nd) return needTalk(id, nd); const w = shopNeed(); if (w) return shopTalk(id, w[0], w[1]); }
  if (isE) return runEvent(id);
  if (nd && S.bag[nd.k]) return needTalk(id, nd);
  if (isQ) return questTalk(qs);
  if (nd) return needTalk(id, nd);
  const w = shopNeed(); if (w) return shopTalk(id, w[0], w[1]);
  return freeTalk(id);
}
async function needTalk(id, nd) {
  const [it, n] = nd.k.split('|'), Q = D.q[nd.k], I = ITEM(it);
  if (S.bag[nd.k]) {
    if (!NPC[id].ch) { sheet(head(id, 'عامل عراقي') + '<div class="line"><div class="ar big">«تسلم إيدك أستاذ سوهان!»</div></div><button class="cta" data-a="next">متابعة ▶</button>'); await waitA(); }
    else {
      const wrong = shuffle(Object.keys(D.q).filter(k => k !== nd.k && (k.split('|')[0] === it || k.split('|')[1] === n))).slice(0, 2).map(k => D.q[k].give);
      const ok = await ask({ who: id, kind: 'تسليم', q: 'سلّمه الغرض وقل:', opts: shuffle([Object.assign({ ok: true }, Q.give)].concat(wrong)) });
      if (ok === null) return;
      await tell(id, pick(D.fx.thx), 'شكر');
    }
    delete S.bag[nd.k]; delete S.needs[id]; S.done++; S.hearts[id] = (S.hearts[id] || 0) + 1; addWord(I.w); coin(15, 'تسليم'); return;
  }
  if (nd.seen) { const where = { store: 'المخزن (شياو تشن)', shop: 'الدكان (شياو شو)', canteen: 'المطعم (لاو ليو)' }[I.src]; sheet(head(id, 'ينتظر') + (NPC[id].ch ? lineBox(Q.ask, true) : '<div class="line"><div class="ar big">«أستاذ، ' + E(Q.ar) + ' الله يخليك.»</div></div>') + '<div class="note">لسه ما جبته. روح لـ' + where + ' واطلبه بالصيني.</div><button class="cta" data-a="next">حاضر ▶</button>'); await waitA(); return; }
  if (!NPC[id].ch) {
    sheet(head(id, 'عامل عراقي') + '<div class="line"><div class="ar big">«أستاذ سوهان، نحتاج ' + E(Q.ar) + '.»</div></div><div class="note">روح لـ' + { store: '«المخزن» وگول لشياو تشن', shop: '«الدكان» وگول لشياو شو', canteen: '«المطعم» وگول للطبّاخ' }[I.src] + ' بالصيني شنو يحتاجون العمال.</div><button class="cta" data-a="next">حاضر ▶</button>');
    await waitA(); nd.seen = true; save(); return;
  }
  const others = shuffle(Object.keys(D.q).filter(k => k !== nd.k)).slice(0, 2);
  const ok = await ask({ who: id, kind: 'طلب', line: Q.ask, q: 'شنو طلب منك؟', speak: false, opts: shuffle([{ ok: true, t: Q.ar, em: I.em, ltr: false }].concat(others.map(k => ({ t: D.q[k].ar, em: ITEM(k.split('|')[0]).em, ltr: false })))) });
  if (ok === null) return;
  nd.seen = true; save();
  await tell('suhan', D.fx.go, 'ردّك');
  addWord(I.w);
}
async function shopTalk(id, who, nd) {
  const [it, n] = nd.k.split('|'), Q = D.q[nd.k], I = ITEM(it), worker = !NPC[who].ch;
  const greet = id === 'liu' ? D.fx.he : D.fx.shenme;
  const key = id === 'xu' ? 'buy' : id === 'liu' ? 'lai' : worker ? 'wwant' : 'want';
  const wrong = shuffle(Object.keys(D.q).filter(k => k !== nd.k && D.q[k][key] && (k.split('|')[0] === it || k.split('|')[1] === n))).slice(0, 2).map(k => D.q[k][key]);
  while (wrong.length < 2) { const k = pick(Object.keys(D.q).filter(k => k !== nd.k && D.q[k][key])); if (!wrong.includes(D.q[k][key])) wrong.push(D.q[k][key]); }
  const ok = await ask({ who: id, kind: id === 'chen' ? 'المخزن' : id === 'xu' ? 'الدكان' : 'المطعم', line: greet, note: (worker ? 'العمال (' + E(NPC[who].n) + ') يحتاجون ' : NPC[who].n.split(' · ')[0] + ' يريد ') + E(Q.ar) + '.', q: 'اطلبه بالصيني:', opts: shuffle([Object.assign({ ok: true }, Q[key])].concat(wrong)) });
  if (ok === null) return;
  if (id === 'xu') { const price = { shuǐ: 1, yān: 3, chōngdiànqì: 5 }[it] * +n; await tell('xu', D.prices[String(price)], 'السعر'); await tell('suhan', D.fx.money, 'ردّك'); coin(-price, ''); }
  else await tell(id, D.fx.here, 'تسليم');
  S.bag[nd.k] = 1; save(); addWord(I.w); toast('🎒 ' + I.em + ' ' + Q.ar + ' بالحقيبة'); if (ok) coin(5, 'طلب صحيح');
}
async function questTalk(qs) {
  const st = qs.s, opts = shuffle([Object.assign({ ok: true }, st.r)].concat(distract(allReplies(), st.r)));
  const ok = await ask({ who: st.npc, kind: '📜 ' + qs.q.t, line: st, opts });
  if (ok === null) return;
  S.qstep[qs.q.id] = qs.i + 1;
  if (S.qstep[qs.q.id] >= qs.q.steps.length) { S.qdone[qs.q.id] = new Date().toISOString().slice(0, 10); win('✓ خلصت المهمة', qs.q.t + '  +٣٠ 🪙'); coin(30, ''); syncGuest(); }
  else coin(ok ? 10 : 3, '');
  save();
}
async function freeTalk(id) {
  const me = maxEp(), pool = D.talk.filter(t => t.ep <= me && (t.w === id || !NPC[t.w] || NPC[id].fixed)), t = pool.length ? pick(pool) : pick(D.talk.filter(x => x.ep <= me));
  if (!NPC[id].ch) { sheet(head(id, 'عامل عراقي') + '<div class="line"><div class="ar big">«' + E(pick(['الله بالخير أستاذ!', 'شلونك أستاذ سوهان؟ عاشت إيدك على الترجمة!', 'أستاذ، الصينيين اليوم كلش مستعجلين!'])) + '»</div></div><button class="cta" data-a="next">متابعة ▶</button>'); await waitA(); return; }
  if (Math.random() < 0.35) return slangTalk(id);
  const ok = await ask({ who: id, kind: 'سالفة', line: t.q, opts: shuffle([Object.assign({ ok: true }, t.r)].concat(distract(allReplies(), t.r))) });
  if (ok) coin(3, 'سالفة');
}
async function slangTalk(id) {
  const l = pick(D.slang), wrong = distract(D.slang, l).map(x => ({ t: x.ar, ltr: false }));
  const ok = await ask({ who: id, kind: 'لسان الزملاء', line: l, showAr: false, speak: false, q: 'شنو قصده؟', opts: shuffle([{ ok: true, t: l.ar, ltr: false }].concat(wrong)) });
  if (ok) { addWord(l); coin(4, 'فهمت'); }
}
async function runEvent(id) {
  const ev = S.ev, seq = D.ev[ev.type === 'worker' ? 'safety_end' : ev.type] || [];
  if (ev.type === 'worker') {
    sheet(head(id, 'عامل عراقي') + '<div class="line"><div class="ar big">أنت: «أبو علي، البس الخوذة الله يخليك، الصينيين ملاحظين.»<br>هو: «حاضر أستاذ!»</div></div><button class="cta" data-a="next">متابعة ▶</button>');
    await waitA(); S.ev = { type: 'safety2', who: ev.boss }; save(); tasks(); return;
  }
  if (ev.type === 'safety2') { for (const l of D.ev.safety_end) { if (l.w === 'o') { if (!(await tell(id, l, 'سلامة'))) return; } else { const ok = await ask({ who: id, kind: 'سلامة', q: 'ردّك:', opts: shuffle([Object.assign({ ok: true }, l)].concat(distract(allReplies(), l))) }); if (ok === null) return; } } S.ev = null; coin(20, 'سلامة'); return; }
  if (ev.type === 'slang') { S.ev = null; return slangTalk(id); }
  const lines = ev.type === 'radio' && ev.stage === 2 ? D.ev.radio_end : seq;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.w === 'o') { const nxt = lines[i + 1]; if (nxt && nxt.w === 's') { const ok = await ask({ who: id, kind: { shift: '🔁 تسليم الشفت', radio: '📻 اللاسلكي', safety: '⚠️ سلامة' }[ev.type], line: l, opts: shuffle([Object.assign({ ok: true }, nxt)].concat(distract(D.ev.shift.concat(D.ev.radio, D.ev.safety).filter(x => x.w === 's'), nxt))) }); if (ok === null) return; i++; } else if (!(await tell(id, l, ''))) return; }
  }
  if (ev.type === 'shift') { S.ev = null; closeSheet(); coin(20, 'تسليم الشفت'); swapShift(); }
  else if (ev.type === 'radio') { if (ev.stage === 2) { S.ev = null; coin(15, 'اللاسلكي'); } else { S.ev = { type: 'radio', who: 'mgr', stage: 2 }; toast('📻 روح لمكتب المدير'); } }
  else if (ev.type === 'safety') { const w = ['ali', 'haidar'].find(x => onShift(x)); S.ev = w ? { type: 'worker', who: w, boss: id } : null; }
  save();
}
function win(t, s) { const f = document.createElement('div'); f.className = 'win'; f.innerHTML = '<div class="conf">' + Array.from({ length: 22 }, (_, i) => '<i style="--x:' + (Math.random() * 100) + '%;--d:' + (0.6 + Math.random()) + 's;--c:' + ['#f5c451', '#3ec98a', '#5aa9e6', '#ff6b6b', '#b07bff'][i % 5] + '"></i>').join('') + '</div><b>' + E(t) + '</b><span>' + E(s) + '</span>'; $('#app').appendChild(f); setTimeout(() => f.remove(), 2400); }
function maxEp() { const done = D.quests.filter(q => S.qdone[q.id]).length; return Math.min(12, done + 1); }

/* ═══════════ الساعة والشفت والأحداث ═══════════ */
async function swapShift() { const moves = Object.keys(NPC).filter(id => pos[id] && !NPC[id].fixed && !NPC[id].guest).map(id => walkEnt(id, SPOT[homeOf(id)], false)); await Promise.all(moves); }
function clock() {
  const t = S.t % 1440, h = Math.floor(t / 60), m = t % 60;
  $('#clock').innerHTML = (isDay() ? '☀️' : '🌙') + ' ' + AR(String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0')) + ' <small>' + (isDay() ? '白班 نهاري' : '夜班 ليلي') + '</small>';
  const dusk = (t >= 390 && t < 450) || (t >= 1110 && t < 1170);
  document.body.classList.toggle('night', !dusk && (t < 390 || t >= 1170));
  document.body.classList.toggle('dusk', dusk);
}
let evTimer = 25;
function tick() {
  if (document.hidden || !D) return;
  const before = isDay(); S.t += 1; if (S.t % 5 === 0) save(); const after = isDay(); clock();
  if (before !== after) { const lead = after ? 'wang' : 'zhang'; S.ev = { type: 'shift', who: lead }; walkEnt(lead, SPOT.doghouse, false); toast('🔁 وقت تسليم الشفت! روح لكرفان الدوام'); tasks(); }
  if (S.ev && S.ev.type === 'shift' && (S.t % 1440 === 480 || S.t % 1440 === 1200)) { S.ev = null; swapShift(); tasks(); }
  if (busy || walking) return;
  if (--evTimer <= 0) {
    evTimer = 28 + Math.floor(Math.random() * 20);
    const active = Object.keys(S.needs).length;
    const r = Math.random();
    if (!S.ev && r < 0.18) { S.ev = { type: 'radio', who: 'mgr', stage: 1 }; toast('📻 اللاسلكي يرن! اضغط 📻'); $('#bRadio').classList.add('ring'); }
    else if (!S.ev && r < 0.33) { const boss = ['zhang', 'wang'].find(onShift); if (boss) { S.ev = { type: 'safety', who: boss }; toast('⚠️ ' + NPC[boss].n + ' يناديك'); } }
    else if (!S.ev && r < 0.45) { const w = pick(['li', 'zhang', 'wang', 'chen', 'mgr'].filter(x => pos[x])); S.ev = { type: 'slang', who: w }; }
    else if (active < 3) {
      const cands = ['li', 'zhang', 'wang', 'ali', 'haidar', 'mgr'].filter(id => onShift(id) && !S.needs[id] && pos[id]);
      if (cands.length) { const id = pick(cands); const I = pick(D.items.filter(i => NPC[id].ch || i.src === 'store' || i.id === 'shuǐ')); const n = I.id === 'chōngdiànqì' ? 1 : 1 + Math.floor(Math.random() * 3); S.needs[id] = { k: I.id + '|' + n }; toast(I.em + ' ' + NPC[id].n.split(' · ')[0] + ' يحتاج شي'); }
    }
    save(); tasks();
  }
}

/* ═══════════ أوراق: الحقيبة والدفتر والترحيب ═══════════ */
function bagSheet() { const it = Object.keys(S.bag); sheet('<div class="who"><span class="em">🎒</span><div><b>الحقيبة</b><small>الأغراض اللي تحملها</small></div><button class="x" data-a="x">✕</button></div>' + (it.length ? it.map(k => { const [i, n] = k.split('|'), I = ITEM(i); return '<div class="row"><i>' + I.em + '</i><b>' + E(D.q[k].ar) + '</b><span class="py">' + E(D.q[k].give.py.replace(/^Gěi nǐ, /, '')) + '</span></div>'; }).join('') : '<div class="note">الحقيبة فارغة. لما أحد يطلب شي، روح للمخزن أو الدكان أو المطعم واطلبه بالصيني.</div>')); }
function bookSheet() { const w = Object.entries(S.book); sheet('<div class="who"><span class="em">📒</span><div><b>الدفتر: ' + AR(w.length) + ' كلمة</b><small>كل كلمة لگيتها باللعبة</small></div><button class="x" data-a="x">✕</button></div>' + (w.length ? w.reverse().map(([zh, x]) => '<button class="row" data-sayz="' + E(zh) + '"><i>🔊</i><b class="py">' + E(x.py) + '</b><span>' + E(x.ar) + '</span></button>').join('') : '<div class="note">اضغط أي بناية أو غرض بالخريطة حتى تجمع أسماءها.</div>')); }
async function placeInfo(id) { const P = D.places[id]; addWord(P); say(P.zh); sheet('<div class="who"><span class="em">📍</span><div><b>' + E(P.ar) + '</b><small>مكان بالموقع</small></div><button class="x" data-a="x">✕</button></div>' + lineBox(P, true) + '<button class="cta" data-a="go">امشي لهناك ▶</button>'); const a = await waitA(); closeSheet(); if (a === 'go') { const b = B.find(x => x.id === id); const t = b ? near(b.c + Math.floor(b.w / 2), b.r + b.h) : SPOT[id] || SPOT.gate; walkEnt('me', t, true); } }
async function welcome() {
  sheet('<div class="welcome"><div class="big">🏗️</div><b>جولة بالبرج · 井场之旅</b><p>أنت سوهان، مترجم الموقع. تمشّى بالمخيم والحفّارة، والزملاء يحتاجونك:</p><ul><li><b>🧤 الطلبات:</b> واحد يريد غرض؟ افهم شنو طلب، اطلبه بالصيني من المخزن أو الدكان، وسلّمه.</li><li><b>🔁 تسليم الشفت:</b> الساعة ٧ الصبح و٧ بالليل يتبدّل الطاقم، وأنت تدير التسليم بالصيني.</li><li><b>⚠️ السلامة و📻 اللاسلكي:</b> تنبيهات وأوامر لازم ترد عليها.</li><li><b>📜 المهمات:</b> قصص حلقات «مسلسل البرج» بالترتيب.</li><li><b>📒 الدفتر:</b> اضغط أي بناية تتعلم اسمها.</li></ul><p class="mut">«👆 اختار» تختار الرد، و«🎤 تكلّم» تقوله من راسك وتكشف. الثاني يبني لسانك.</p><button class="cta" data-a="next">يلا نبدأ ▶</button></div>');
  await waitA(); closeSheet(); S.seen = true; save();
}
let toastT = 0;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }

/* ═══════════ الأحداث ═══════════ */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'); if (a && resolver) { const r = resolver; resolver = null; r(a.dataset.a); return; }
  if (a && a.dataset.a === 'x') { closeSheet(); return; }
  const z = e.target.closest('[data-sayz]'); if (z) { say(z.dataset.sayz); return; }
  if (!D || !$('#sheet').hidden) return;
  const n = e.target.closest('[data-npc]'); if (n) { interact(n.dataset.npc); return; }
  const g = e.target.closest('[data-go]'); if (g) { if (pos[g.dataset.go]) interact(g.dataset.go, g.dataset.k); return; }
  const p = e.target.closest('[data-place]'); if (p) { placeInfo(p.dataset.place); return; }
  const t = e.target.closest('.t'); if (t && !busy) { walkEnt('me', [+t.dataset.c, +t.dataset.r], true); return; }
});
function rosterSheet() {
  const W = D.shiftw, d = isDay(), crew = c => Object.keys(NPC).filter(id => NPC[id].crew === c).map(id => NPC[id].n).join('، ');
  const row = (w, x) => '<button class="row" data-sayz="' + E(w.zh) + '"><i>🔊</i><b class="py">' + E(w.py) + '</b><b style="font-family:Noto Sans SC,sans-serif">' + E(w.zh) + '</b><span>' + E(w.ar) + (x ? ' · ' + E(x) : '') + '</span></button>';
  W.forEach(addWord);
  sheet('<div class="who"><span class="em">🕖</span><div><b>جدول الشفتات</b><small>التسليم الساعة ٧ الصبح و٧ بالليل بكرفان الدوام</small></div><button class="x" data-a="x">✕</button></div>' +
    '<div class="note">' + (d ? '☀️ هسه الشفت النهاري بالحفّارة' : '🌙 هسه الشفت الليلي بالحفّارة') + '</div>' +
    row(W[0], crew('day')) + row(W[1], crew('night')) + row(W[2]) + row(W[3]) + row(W[4]) + row(W[5]) +
    '<div class="note" style="margin-top:10px">المهندس لي والمدير بالنهار بالموقع وبالليل بالمكتب والسكن. شياو تشن (المخزن)، شياو شو (الدكان)، لاو ليو (المطعم) ثابتين بمكانهم.</div>');
}
$('#clock').onclick = () => { if ($('#sheet').hidden) rosterSheet(); };
$('#bBag').onclick = () => { if ($('#sheet').hidden) bagSheet(); };
$('#bBook').onclick = () => { if ($('#sheet').hidden) bookSheet(); };
$('#bRadio').onclick = () => { $('#bRadio').classList.remove('ring'); if (S.ev && S.ev.type === 'radio' && S.ev.stage === 1 && $('#sheet').hidden && !busy) { busy = true; runEvent('mgr').finally(() => { busy = false; closeSheet(); tasks(); }); } else toast('📻 ماكو نداء هسه'); };
$('#bMode').onclick = () => { S.mode = S.mode === 'say' ? 'choose' : 'say'; save(); $('#bMode').textContent = S.mode === 'say' ? '🎤 تكلّم' : '👆 اختار'; toast(S.mode === 'say' ? '🎤 تقول الرد من راسك وبعدين تكشف' : '👆 تختار الرد'); };
if (EMBED) { $('#bExit').hidden = false; $('#bExit').onclick = () => { try { parent.postMessage('rig-game-close', '*'); } catch (e) {} }; }
window.addEventListener('resize', () => { fit(); });

/* ═══════════ التحميل ═══════════ */
Promise.all([fetch('data.json').then(r => r.json()), fetch(BASE + 'a/list.json').then(r => r.json()).catch(() => [])]).then(async ([d, list]) => {
  D = d; list.forEach(h => CL.add(h));
  drawMap(); fit();
  $('#ents').innerHTML = entHTML('me') + Object.keys(NPC).filter(id => !NPC[id].guest).map(entHTML).join('');
  Object.keys(NPC).filter(id => !NPC[id].guest).forEach(id => place(id, ...SPOT[homeOf(id)]));
  if (blocked.has(S.at.join(','))) S.at = [9, 5];
  place('me', ...S.at); syncGuest();
  if (S.ev && S.ev.type === 'shift') place(S.ev.who, ...SPOT.doghouse);
  $('#bMode').textContent = S.mode === 'say' ? '🎤 تكلّم' : '👆 اختار';
  clock(); tasks(); setTimeout(() => look(...S.at, false), 60);
  setInterval(() => { tick(); }, 1000);
  setInterval(() => { syncGuest(); }, 3000);
  if (!S.seen) welcome();
  if (/debug=1/.test(location.search)) window.__G = { S, D, tasks, bubbles, place };
});
})();
