/* جولة بالبرج ٢ · 井场生活 — لعبة تعلّم الحياة اليومية بموقع الحفر
   Phaser للعالم (رسومات Gemini)، وواجهة HTML للحوار واللوحات. أسبوع كامل بمهارة لكل يوم، وبعدها لعب حر. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const E = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const fsH = s => E(s).replace(/\*(.+?)\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<span class="w">$1</span>').replace(/\{(.+?)\}/g, '<em>$1</em>');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const EMBED = /embed=1/.test(location.search), BASE = '../bk/', ART = 'art/';
const DPR = Math.min(3, window.devicePixelRatio || 1);
const WD_AR = ['', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت', 'الأحد'];
const MO_AR = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];

/* ═════ الصوت ═════ */
const CL = new Set(), AU = new Audio(); AU.preload = 'auto';
const fnv = s => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(s)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };
function say(zh, slow) {
  if (!zh) return Promise.resolve();
  const h = fnv(zh), rate = slow ? 0.62 : (S.set.slow ? 0.8 : 0.95);
  if (CL.has(h)) return new Promise(res => { AU.onended = res; AU.onerror = res; AU.src = BASE + 'a/' + h + '.mp3'; AU.playbackRate = rate; AU.play().catch(res); });
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(zh); u.lang = 'zh-CN'; u.rate = rate; speechSynthesis.speak(u); } catch (e) {}
  return Promise.resolve();
}
let AC = null;
function sfx(kind) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const seq = { ok: [[660, .08], [880, .12]], bad: [[220, .18]], coin: [[988, .06], [1319, .12]], step: [[523, .06], [659, .06], [784, .14]], tap: [[440, .03]], alarm: [[880, .25], [660, .25], [880, .25], [660, .25]] }[kind] || [];
    let t = AC.currentTime;
    seq.forEach(([f, d]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = kind === 'alarm' ? 'sawtooth' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(kind === 'alarm' ? .08 : .15, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); t += d; });
  } catch (e) {}
}

/* ═════ الحالة ═════ */
const KEY = 'suhan_rig2_v1';
const S = Object.assign({ day: 0, step: 0, coins: 0, bag: {}, book: {}, mode: 'choose', clock: 420, seen: false, done: [], free: null, set: { hz: true, fs: true, slow: false, far: false } }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
let dirty = false;
const save = () => { dirty = true; };
const flush = () => { if (dirty) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} dirty = false; } };
setInterval(flush, 1500);
window.addEventListener('pagehide', () => { dirty = true; flush(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { dirty = true; flush(); } });
let D = null;

/* ═════ العالم ═════ */
const WW = 2400, WH = 1700, CELL = 40;
const BLD = [
  { id: 'dorm', img: 'b_dorm', x: 300, y: 770, s: 1.0 }, { id: 'canteen', img: 'b_canteen', x: 690, y: 770, s: 1.0 }, { id: 'store', img: 'b_store', x: 1075, y: 770, s: 0.95 },
  { id: 'prayer', img: 'b_prayer', x: 480, y: 450, s: 0.8 }, { id: 'water', img: 'b_water', x: 880, y: 440, s: 0.8 },
  { id: 'office', img: 'b_office', x: 300, y: 1190, s: 1.0 }, { id: 'shop', img: 'b_shop', x: 650, y: 1180, s: 0.9 },
  { id: 'gate', img: 'b_gate', x: 120, y: 935, s: 0.75, nosolid: 1 },
  { id: 'doghouse', img: 'b_doghouse', x: 1440, y: 770, s: 0.85 }, { id: 'rig', img: 'b_rig', x: 1790, y: 790, s: 1.6, foot: 0.55 }, { id: 'pipes', img: 'b_pipes', x: 2160, y: 770, s: 0.9 },
  { id: 'tanks', img: 'b_tanks', x: 1560, y: 1200, s: 1.0 }, { id: 'pumps', img: 'b_pumps', x: 1930, y: 1200, s: 0.9 }, { id: 'gen', img: 'b_gen', x: 2250, y: 1200, s: 0.85 },
  { id: 'muster', img: 'b_muster', x: 1930, y: 1510, s: 0.7, nosolid: 1 }, { id: 'diesel', img: 'b_diesel', x: 2250, y: 1530, s: 0.85 }];
const DECO = [['b_tanker', 1180, 450, .8], ['b_pickup', 930, 1150, .7], ['d_palm', 110, 520, .9], ['d_palm', 560, 300, .9], ['d_palm', 1250, 330, .85], ['d_palm', 120, 1420, .9],
  ['d_palm', 520, 1500, .95], ['d_palm', 1150, 1420, .9], ['d_palm', 820, 1560, .85], ['d_shrub', 300, 300, .5], ['d_shrub', 1000, 1600, .5], ['d_shrub', 1350, 1650, .45], ['d_shrub', 700, 230, .45],
  ['d_barrel_b', 2370, 1080, .45], ['d_barrel_r', 2330, 1100, .45], ['d_barrel_b', 1310, 1050, .45], ['d_pallet', 1220, 760, .5], ['d_cone', 1260, 950, .35], ['d_cone', 1300, 950, .35],
  ['d_cone', 40, 840, .3], ['d_barrel_r', 2360, 640, .45], ['i_ext', 1505, 780, .3], ['i_ext', 2330, 1240, .3]];
const SPOT = {};
BLD.forEach(b => { SPOT[b.id] = [b.x + (b.id === 'gate' ? 110 : 0), b.y + 42]; });
SPOT.gate = [240, 975]; SPOT.rig = [1790, 840]; SPOT.muster = [1930, 1560];
const NPC = {
  li: { img: 'ch_li', role: 'المهندس' }, zhang: { img: 'ch_zhang', role: 'رئيس الشفت النهاري' }, wang: { img: 'ch_wang', role: 'رئيس الشفت الليلي' }, mgr: { img: 'ch_mgr', role: 'مدير الموقع' },
  chen: { img: 'ch_chen', role: 'أمينة المخزن' }, xu: { img: 'ch_xu', role: 'صاحب الدكان' }, liu: { img: 'ch_liu', role: 'الطبّاخ' }, lin: { img: 'ch_lin', role: 'ضيف' },
  ali: { img: 'ch_ali', role: 'عامل عراقي', iq: 1 }, haidar: { img: 'ch_haidar', role: 'عامل عراقي', iq: 1 }, guard: { img: 'ch_guard', role: 'الحارس', iq: 1 } };
const OFF = { li: [60, 0], zhang: [-60, 6], wang: [64, 10], mgr: [-55, 0], chen: [-50, 0], xu: [-48, 0], liu: [52, 0], lin: [70, 4], ali: [-70, 14], haidar: [90, 10], guard: [40, 0] };
function homeOf(id, m) {
  const h = Math.floor(m / 60) % 24, day = h >= 7 && h < 19;
  switch (id) {
    case 'zhang': return day ? 'rig' : 'dorm'; case 'wang': return day ? 'canteen' : 'rig'; case 'li': return day ? 'rig' : 'office';
    case 'mgr': return h >= 7 && h < 21 ? 'office' : 'dorm'; case 'ali': return day ? 'pumps' : 'dorm'; case 'haidar': return day ? 'dorm' : 'pumps';
    case 'chen': return 'store'; case 'xu': return 'shop'; case 'liu': return 'canteen'; case 'guard': return 'gate'; default: return null;
  }
}
/* شبكة المشي */
const GW = Math.ceil(WW / CELL), GH = Math.ceil(WH / CELL), BLOCK = new Uint8Array(GW * GH);
function block(x0, y0, x1, y1) { for (let gx = Math.max(0, Math.floor(x0 / CELL)); gx <= Math.min(GW - 1, Math.floor(x1 / CELL)); gx++) for (let gy = Math.max(0, Math.floor(y0 / CELL)); gy <= Math.min(GH - 1, Math.floor(y1 / CELL)); gy++) BLOCK[gy * GW + gx] = 1; }
const free = (gx, gy) => gx >= 0 && gy >= 0 && gx < GW && gy < GH && !BLOCK[gy * GW + gx];
const freeXY = (x, y) => free(Math.floor(x / CELL), Math.floor(y / CELL));
function los(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / (CELL / 3)); for (let i = 1; i <= n; i++) { const t = i / n; if (!freeXY(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false; } return true; }
function findPath(a, b) {
  let sx = Math.floor(a[0] / CELL), sy = Math.floor(a[1] / CELL), tx = Math.floor(b[0] / CELL), ty = Math.floor(b[1] / CELL);
  if (!free(tx, ty)) { let best = null, bd = 1e9; for (let r = 1; r < 6 && !best; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (free(tx + dx, ty + dy)) { const dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = [tx + dx, ty + dy]; } } if (!best) return []; [tx, ty] = best; b = [tx * CELL + CELL / 2, ty * CELL + CELL / 2]; }
  if (los(a, b)) return [b];
  const prev = new Int32Array(GW * GH).fill(-1), q = [sy * GW + sx]; prev[sy * GW + sx] = sy * GW + sx; let found = false;
  while (q.length) { const c = q.shift(), cx = c % GW, cy = (c / GW) | 0; if (cx === tx && cy === ty) { found = true; break; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = cx + dx, ny = cy + dy; if (!free(nx, ny) || (dx && dy && (!free(cx + dx, cy) || !free(cx, cy + dy)))) continue; const k = ny * GW + nx; if (prev[k] < 0) { prev[k] = c; q.push(k); } } }
  if (!found) return [];
  const pts = []; let c = ty * GW + tx; while (c !== sy * GW + sx) { pts.unshift([(c % GW) * CELL + CELL / 2, ((c / GW) | 0) * CELL + CELL / 2]); c = prev[c]; }
  pts[pts.length - 1] = b;
  const out = []; let cur = a, i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !los(cur, pts[j])) j--; out.push(pts[j]); cur = pts[j]; i = j + 1; }
  return out;
}

/* ═════ المشهد ═════ */
let SC = null, ENT = {}, busy = false, joy = null, follower = null, marker = null, Zc = 1;
class World extends Phaser.Scene {
  constructor() { super('world'); }
  preload() {
    const imgs = new Set(BLD.map(b => b.img).concat(DECO.map(d => d[0]), Object.values(NPC).map(n => n.img), ['ch_suhan']));
    imgs.forEach(k => this.load.image(k, ART + k + '.png'));
    ['g_sand', 'g_asphalt', 'g_gravel'].forEach(k => this.load.image(k, ART + k + '.jpg'));
  }
  create() {
    SC = this;
    const cam = this.cameras.main;
    this.add.tileSprite(0, 0, WW, WH, 'g_sand').setOrigin(0).setTileScale(0.55).setDepth(-10);
    this.add.tileSprite(1300, 0, WW - 1300, WH, 'g_gravel').setOrigin(0).setTileScale(0.32).setDepth(-9);
    const g = this.add.graphics().setDepth(-8);
    g.fillStyle(0x6b5a3e, .35).fillRect(1292, 0, 8, WH);
    this.add.tileSprite(0, 842, WW, 76, 'g_asphalt').setOrigin(0).setTileScale(0.22).setDepth(-7);
    g.fillStyle(0xd9cfb6, 1).fillRect(0, 838, WW, 5).fillRect(0, 917, WW, 5);
    g.fillStyle(0xf2e6a6, .95); for (let x = 20; x < WW; x += 90) g.fillRect(x, 878, 46, 5);
    g.fillStyle(0xc9b183, .5).fillCircle(1930, 1520, 70);
    BLD.forEach(b => {
      const tx = this.textures.get(b.img).getSourceImage(), w = tx.width * b.s, h = tx.height * b.s;
      this.add.ellipse(b.x, b.y - 6, w * .9, 34, 0x000000, .16).setDepth(b.y - 2);
      b.spr = this.add.image(b.x, b.y, b.img).setOrigin(.5, 1).setScale(b.s).setDepth(b.y);
      b.w = w; b.h = h;
      if (!b.nosolid) { const f = b.foot || 0.84; block(b.x - w * f / 2, b.y - Math.min(h * .42, 130), b.x + w * f / 2, b.y - 14); }
      const P = D.places[b.id]; if (!P) return;
      const lbl = this.add.container(b.x, b.y - h - 6).setDepth(50000);
      const tz = this.add.text(0, -14, P.zh, { fontFamily: '"Noto Sans SC","PingFang SC",sans-serif', fontSize: '26px', fontStyle: 'bold', color: '#3a2a12' }).setOrigin(.5).setResolution(DPR * 2);
      const ta = this.add.text(0, 14, P.ar, { fontFamily: '"IBM Plex Sans Arabic",sans-serif', fontSize: '15px', color: '#7a6544' }).setOrigin(.5).setResolution(DPR * 2);
      const bw = Math.max(tz.width, ta.width) + 26, bg = this.add.graphics();
      bg.fillStyle(0x000000, .18).fillRoundedRect(-bw / 2 + 2, -34, bw, 66, 14).fillStyle(0xfffaf0, .96).fillRoundedRect(-bw / 2, -37, bw, 66, 14).lineStyle(2, 0xe0a23c, 1).strokeRoundedRect(-bw / 2, -37, bw, 66, 14);
      lbl.add([bg, tz, ta]); b.lbl = lbl;
    });
    DECO.forEach(([k, x, y, s]) => { const im = this.add.image(x, y, k).setOrigin(.5, 1).setScale(s).setDepth(y); if (k !== 'd_shrub' && k !== 'd_cone' && k !== 'i_ext') block(x - im.displayWidth * .3, y - 26, x + im.displayWidth * .3, y - 4); });
    block(0, 0, WW, 4); block(0, WH - 4, WW, WH);
    ENT.me = mkEnt(this, 'ch_suhan', 'سوهان', true);
    Object.keys(NPC).forEach(id => { ENT[id] = mkEnt(this, NPC[id].img, D.names[id] ? D.names[id].split(' (')[0] : id, false); ENT[id].id = id; });
    marker = this.add.container(0, 0).setDepth(60000);
    const mg = this.add.graphics(); mg.fillStyle(0xff7a2f, 1).fillTriangle(-16, -20, 16, -20, 0, 6).lineStyle(4, 0xffffff, 1).strokeTriangle(-16, -20, 16, -20, 0, 6);
    marker.add(mg); this.tweens.add({ targets: mg, y: -14, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const me = ENT.me; me.c.setPosition(...(S.pos || SPOT.dorm));
    cam.setBounds(0, 0, WW, WH); fitCam(); cam.startFollow(me.c, true, .12, .12);
    this.input.on('pointerdown', onDown); this.input.on('pointermove', onMove); this.input.on('pointerup', onUp); this.input.on('pointerupoutside', onUp);
    window.addEventListener('resize', () => { const w = innerWidth, h = innerHeight; this.scale.resize(w * DPR, h * DPR); this.scale.setZoom(1 / DPR); fitCam(); });
    boot();
  }
  update(t, dt) {
    const me = ENT.me;
    if (joy && joy.v && !busy) {
      const sp = 300 * dt / 1000 * joy.k, nx = me.c.x + joy.v[0] * sp, ny = me.c.y + joy.v[1] * sp;
      if (freeXY(nx, me.c.y) && nx > 20 && nx < WW - 20) me.c.x = nx; if (freeXY(me.c.x, ny) && ny > 40 && ny < WH - 10) me.c.y = ny;
      if (Math.abs(joy.v[0]) > .2) me.img.setFlipX(joy.v[0] < 0); walkAnim(me, true);
    }
    Object.values(ENT).forEach(e => e.c.setDepth(e.c.y));
    if (follower) { const f = ENT[follower], d = Math.hypot(me.c.x - f.c.x, me.c.y - f.c.y); if (d > 90) { const k = Math.min(1, 240 * dt / 1000 / d); f.c.x += (me.c.x - 50 - f.c.x) * k * 1.4; f.c.y += (me.c.y - f.c.y) * k * 1.4; walkAnim(f, true); f.img.setFlipX(me.c.x < f.c.x); } else walkAnim(f, false); }
    guide(); proximity();
  }
}
function mkEnt(sc, img, name, isMe) {
  const tex = sc.textures.get(img).getSourceImage(), s = 100 / tex.height;
  const c = sc.add.container(0, 0);
  const sh = sc.add.ellipse(0, -3, 54, 16, 0x000000, .22);
  const ring = isMe ? sc.add.ellipse(0, -3, 70, 24).setStrokeStyle(4, 0xff7a2f, .95) : null;
  const im = sc.add.image(0, 0, img).setOrigin(.5, 1).setScale(s);
  const nt = sc.add.text(0, 14, name, { fontFamily: '"IBM Plex Sans Arabic",sans-serif', fontSize: '13px', fontStyle: 'bold', color: '#fff', backgroundColor: isMe ? '#e0702cdd' : '#2b241acc', padding: { x: 7, y: 2 } }).setOrigin(.5, 0).setResolution(DPR * 2);
  const bub = sc.add.text(0, -118, '', { fontFamily: 'sans-serif', fontSize: '22px', backgroundColor: '#ffffff', padding: { x: 6, y: 2 } }).setOrigin(.5, 1).setResolution(DPR * 2).setVisible(false);
  c.add([sh].concat(ring ? [ring] : [], [im, nt, bub]));
  const e = { c, img: im, bub, s, walking: false };
  sc.tweens.add({ targets: im, scaleY: s * 1.025, duration: 1100 + Math.random() * 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return e;
}
function walkAnim(e, on) {
  if (on === e.walking) return; e.walking = on;
  if (e.wt) { e.wt.stop(); e.wt = null; e.img.y = 0; e.img.angle = 0; }
  if (on) e.wt = SC.tweens.add({ targets: e.img, y: -7, angle: { from: -3, to: 3 }, duration: 170, yoyo: true, repeat: -1 });
}
function fitCam() { const w = innerWidth; Zc = Math.max(.55, Math.min(1.15, w / (S.set.far ? 760 : 560))); SC.cameras.main.setZoom(DPR * Zc); }
function walkTo(e, x, y, speed) {
  return new Promise(res => {
    SC.tweens.killTweensOf(e.c); const pts = findPath([e.c.x, e.c.y], [x, y]); if (!pts.length) { res(); return; }
    walkAnim(e, true); let i = 0;
    const next = () => { if (i >= pts.length) { walkAnim(e, false); res(); return; } const [px, py] = pts[i++], d = Math.hypot(px - e.c.x, py - e.c.y); if (Math.abs(px - e.c.x) > 4) e.img.setFlipX(px < e.c.x);
      SC.tweens.add({ targets: e.c, x: px, y: py, duration: Math.max(60, d / (speed || 300) * 1000), onComplete: next }); };
    next();
  });
}
function npcPoint(id, place) { const sp = SPOT[place] || SPOT.office, o = OFF[id] || [0, 0]; return [sp[0] + o[0], sp[1] + o[1]]; }
function placeNPCs(animate) {
  const st = curStep(), at = (st && st.at) || {}; follower = null;
  Object.keys(NPC).forEach(id => {
    const e = ENT[id]; let p = at[id] || homeOf(id, S.clock);
    if (p === 'follow') { follower = id; e.c.setVisible(true); if (!e.placed) { e.c.setPosition(ENT.me.c.x - 60, ENT.me.c.y); e.placed = true; } return; }
    if (!p) { e.c.setVisible(false); e.placed = false; return; }
    const [x, y] = npcPoint(id, p);
    if (!e.c.visible || !e.placed || !animate) { e.c.setVisible(true).setPosition(x, y); e.placed = true; }
    else if (Math.hypot(e.c.x - x, e.c.y - y) > 8) walkTo(e, x, y, 220);
  });
}

/* ═════ الإدخال: لمسة = امشي، سحبة = عصا تحكّم ═════ */
let down = null;
function onDown(p) { if (busy || !$('#dlg').hidden || !$('#panel').hidden) return; down = { x: p.event.clientX || p.x / DPR, y: p.event.clientY || p.y / DPR, wx: p.worldX, wy: p.worldY, t: Date.now() }; }
function onMove(p) {
  if (!down || busy) return; const cx = p.event.clientX || p.x / DPR, cy = p.event.clientY || p.y / DPR, dx = cx - down.x, dy = cy - down.y, d = Math.hypot(dx, dy);
  if (!joy && d > 14) { joy = { v: null, k: 0 }; SC.tweens.killTweensOf(ENT.me.c); const j = $('#joy'); j.style.left = down.x + 'px'; j.style.top = down.y + 'px'; j.hidden = false; }
  if (joy) { const m = Math.min(d, 56); joy.v = [dx / (d || 1), dy / (d || 1)]; joy.k = Math.min(1, d / 40); $('#knob').style.transform = 'translate(' + (dx / (d || 1) * m) + 'px,' + (dy / (d || 1) * m) + 'px)'; }
}
function onUp(p) {
  if (!down) return; const was = joy; joy = null; $('#joy').hidden = true; walkAnim(ENT.me, false);
  if (!was && Date.now() - down.t < 600) tapWorld(down.wx, down.wy);
  down = null; S.pos = [Math.round(ENT.me.c.x), Math.round(ENT.me.c.y)]; save();
}
async function tapWorld(x, y) {
  sfx('tap');
  const hitN = Object.keys(NPC).find(id => { const e = ENT[id]; return e.c.visible && x > e.c.x - 34 && x < e.c.x + 34 && y > e.c.y - 104 && y < e.c.y + 10; });
  if (hitN) { await goNear(ENT[hitN].c.x, ENT[hitN].c.y); return talkTo(hitN); }
  const b = BLD.filter(b => x > b.x - b.w / 2 && x < b.x + b.w / 2 && y > b.y - b.h - 40 && y < b.y).sort((a, c) => c.y - a.y)[0];
  if (b) { await walkTo(ENT.me, ...SPOT[b.id]); return arrivePlace(b.id, true); }
  walkTo(ENT.me, x, y);
}
async function goNear(x, y) { const me = ENT.me, side = me.c.x < x ? -1 : 1; let tx = x + side * 62; if (!freeXY(tx, y)) tx = x - side * 62; await walkTo(me, tx, y + 4); me.img.setFlipX(x < me.c.x); }

/* ═════ الخطوات ═════ */
function dayData() { if (S.day < 7) return D.days[S.day]; if (!S.free) S.free = genFree(); return S.free; }
function curStep() { const d = dayData(); return d && d.steps[S.step]; }
function curWD() { return S.day < 7 ? D.days[S.day].wd : ((S.day % 7) + 1); }
function curDate() { if (S.day < 7) return D.days[S.day].date; const t = new Date(2026, 11, 21 + S.day); return [t.getMonth() + 1, t.getDate()]; }
function tgtPos(go) { if (!go) return null; if (ENT[go] && NPC[go]) return ENT[go].c.visible ? [ENT[go].c.x, ENT[go].c.y] : null; return SPOT[go] || null; }
function applyStep(animate) {
  const st = curStep(); if (!st) return;
  if (st.t) { const [h, m] = st.t.split(':').map(Number); S.clock = h * 60 + m; }
  placeNPCs(animate); hud(); light(); armed = true; save();
  if (st.start && !st._started) { st._started = 1; runSeq(st.start, null).then(() => { hud(); }); }
}
let armed = true;
function proximity() {
  if (busy || !$('#dlg').hidden) return; const st = curStep(); if (!st) return; const t = tgtPos(st.go); if (!t) return;
  const d = Math.hypot(ENT.me.c.x - t[0], ENT.me.c.y - t[1]);
  if (d > 150) armed = true;
  if (armed && d < (NPC[st.go] ? 95 : 80) && !walkingMe()) { armed = false; if (NPC[st.go]) talkTo(st.go); else arrivePlace(st.go, false); }
}
const walkingMe = () => SC.tweens.getTweensOf(ENT.me.c).length > 0;
async function talkTo(id) {
  if (busy) return; const st = curStep();
  if (st && st.go === id) return runStep();
  if (st && st.go && !NPC[st.go] && st.at && st.at[id] && SPOT[st.go] && Math.hypot(ENT.me.c.x - SPOT[st.go][0], ENT.me.c.y - SPOT[st.go][1]) < 160) return runStep();
  busy = true;
  try {
    if (NPC[id].iq) await tell(id, null, pick(['هلا أستاذ سوهان! الله يقويك.', 'أستاذ، الصينيين اليوم مستعجلين!', 'عاشت إيدك على الترجمة أستاذ.']));
    else { const l = pick(D.slang.concat(D.fx.thx)); await tell(id, l, null, true); }
  } finally { busy = false; closeDlg(); }
}
async function arrivePlace(id, tapped) {
  const st = curStep();
  if (st && st.go === id) return runStep();
  if (!tapped || busy) return; const P = D.places[id]; if (!P) return;
  busy = true; addBook(P); say(P.zh);
  try { await tell(null, P, null, true, '📍 ' + P.ar); } finally { busy = false; closeDlg(); }
}
async function runStep() {
  if (busy) return; busy = true; const st = curStep();
  try {
    const ok = await runSeq(st.seq, st);
    if (ok === null) return;
    sfx('step'); S.step++; save();
    if (S.step >= dayData().steps.length) return;
    applyStep(true);
    const n = curStep(); toast('🎯 ' + n.goal);
  } finally { busy = false; closeDlg(); hud(); }
}
async function runSeq(seq, st) {
  for (const a of seq) {
    const r = await act(a, st);
    if (r === null) return null;
  }
  return true;
}
async function act(a, st) {
  const k = a[0];
  if (k === 'say') { addBook(a[2]); return tell(a[1], a[2]); }
  if (k === 'ask') return askReply({ who: 'suhan', right: a[1], wrong: a[2], note: a[3] });
  if (k === 'mean') { if (a[2]) addBook(a[2]); return askMean(a[1], a[2], a[3], a[4], a[5], a[6]); }
  if (k === 'ar') return tell(a[1], null, a[2]);
  if (k === 'arq') return askMean('suhan', null, a[1], a[2], a[3], null, true);
  if (k === 'count') return askCount(a[1], a[2], a[3], a[4]);
  if (k === 'clock') return askClock(a[1], a[2], a[3]);
  if (k === 'cal') return askCal(a[1], a[2], a[3], a[4], a[5]);
  if (k === 'order') return askOrder(a[1], a[2], a[3]);
  if (k === 'quiz') { for (let i = 0; i < a[2]; i++) { const r = Math.random(); const x = r < .34 ? await askClock(a[1], D.fx.now, pick(Object.keys(D.clk))) : r < .67 ? await askCal(a[1], D.fx.today, 'today') : await askCount(a[1], D.fx.howmany, pick(['shǒutào', 'ānquánmào', 'shuǐ', 'bānshǒu']), 3 + Math.floor(Math.random() * 7)); if (x === null) return null; } return true; }
  if (k === 'bag') { const key = a[2]; if (a[1] === '+') { S.bag[key] = 1; toast('🎒 ' + bagName(key) + ' بالحقيبة'); } else delete S.bag[key]; hud(); return true; }
  if (k === 'coins') { S.coins += a[1]; coinFx(a[1]); hud(); return true; }
  if (k === 'find') { if (a[2]) S.bag[a[2] + '|1'] = 1; return tell(null, null, a[1]); }
  if (k === 'alarm') { alarm(); return true; }
  if (k === 'sleep') { await endDay(); return null; }
  return true;
}
function bagName(k) { const [it, n] = k.split('|'); return (D.q[k] && D.q[k].ar) || (D.cnt[it] && D.cnt[it].ar) || (it === 'mièhuǒqì' ? 'مطفأة' : it); }
function addBook(l) { if (l && l.zh && !S.book[l.zh]) { S.book[l.zh] = { py: l.py, ar: l.ar, d: S.day }; save(); } }

/* ═════ صندوق الحوار ═════ */
let resolver = null;
const waitA = () => new Promise(r => { resolver = r; });
function face(id) { if (id === 'suhan' || !id) return ART + 'p_suhan.png'; return ART + 'p_' + id + '.png'; }
function dlg(html) { const d = $('#dlg'); d.innerHTML = html; d.hidden = false; d.scrollTop = 0; }
function closeDlg() { $('#dlg').hidden = true; resolver = null; }
function head(who, extra) {
  if (!who) return '<div class="dh"><div class="dn"><b>' + E(extra || '') + '</b></div><button class="x" data-a="x">✕</button></div>';
  const n = D.names[who] || 'سوهان', z = D.npcz[who];
  return '<div class="dh"><img class="pf" src="' + face(who) + '" alt=""><div class="dn"><b>' + E(n) + '</b>' + (z ? '<small>' + E(z.zh) + ' · ' + E((NPC[who] || {}).role || '') + '</small>' : '<small>' + E((NPC[who] || {}).role || 'أنت') + '</small>') + '</div><button class="x" data-a="x">✕</button></div>';
}
function lineHTML(l, showAr) {
  return '<div class="ln"><div class="ctl"><button data-a="say">🔊</button><button data-a="slow">🐢</button></div><div class="py">' + E(l.py) + '</div>' +
    (S.set.fs && l.f ? '<div class="fs">' + fsH(l.f) + '</div>' : '') + (S.set.hz ? '<div class="hz">' + E(l.zh) + '</div>' : '') +
    (showAr ? '<div class="ar">' + E(l.ar) + '</div>' : '<button class="arb" data-a="ar">شنو يعني؟</button>') + '</div>';
}
async function tell(who, l, arText, showAr, title) {
  if (l) say(l.zh);
  let sa = !!showAr;
  for (;;) {
    dlg(head(who, title) + (l ? lineHTML(l, sa) : '') + (arText ? '<div class="arsay">' + E(arText) + '</div>' : '') + '<button class="cta" data-a="next">متابعة ◀</button>');
    const a = await waitA();
    if (a === 'x') { closeDlg(); return null; }
    if (a === 'ar') { sa = true; continue; } if (a === 'say') { say(l && l.zh); continue; } if (a === 'slow') { say(l && l.zh, true); continue; }
    return true;
  }
}
/* سؤال عام: خيارات (نص عربي أو جمل صينية) */
async function choose(o) {
  const right = o.opts.find(x => x.ok); let done = false, pickI = -1, ok = false, sa = !!o.showAr, said = false;
  const speak = o.speak && S.mode === 'say';
  if (o.line) say(o.line.zh);
  for (;;) {
    let h = head(o.who, o.title) + (o.vis || '') + (o.line ? lineHTML(o.line, sa) : '') + (o.note ? '<div class="note">' + E(o.note) + '</div>' : '') + '<div class="q">' + E(o.q) + '</div>';
    if (speak && !done) h += '<div class="tgt">قلها بالصيني: <b>' + E(right.ar) + '</b></div>' + (said ? '<div class="ans">' + lineHTML(right, true) + '</div><div class="two"><button class="no" data-a="bad">غلطت</button><button class="yes" data-a="good">قلتها صح ✓</button></div>' : '<button class="cta" data-a="said">🎤 قلتها بصوت عالي — اكشف</button>');
    else {
      h += '<div class="opts' + (o.zhOpts ? ' zh' : '') + '">' + o.opts.map((x, i) => '<button class="' + (done ? (x.ok ? 'ok' : i === pickI ? 'bad' : 'dim') : '') + '" data-a="o' + i + '"' + (done ? ' disabled' : '') + '>' + (o.zhOpts ? '<b>' + E(x.py) + '</b>' + (S.set.hz ? '<i>' + E(x.zh) + '</i>' : '') + (done ? '<small>' + E(x.ar) + '</small>' : '') : '<b>' + E(x.t) + '</b>') + '</button>').join('') + '</div>';
      if (done) h += '<div class="fb ' + (ok ? 'good' : 'badf') + '">' + (ok ? pick(['ممتاز! 🎉', 'صح! 👏', 'أحسنت! 💪', 'عفية! ⭐']) : 'الصحيح: <b>' + E(right.py || right.t) + '</b>') + (o.tip ? '<div class="tip">💡 ' + E(o.tip) + '</div>' : '') + '</div><button class="cta" data-a="next">متابعة ◀</button>';
    }
    dlg(h);
    const a = await waitA();
    if (a === 'x') { closeDlg(); return null; }
    if (a === 'ar') { sa = true; continue; } if (a === 'say') { say(o.line && o.line.zh); continue; } if (a === 'slow') { say(o.line && o.line.zh, true); continue; }
    if (a === 'said') { said = true; say(right.zh); continue; }
    if (a === 'good' || a === 'bad') { ok = a === 'good'; done = true; pickI = o.opts.indexOf(right); sfx(ok ? 'ok' : 'bad'); if (ok) { S.coins += 2; hud(); break; } continue; }
    if (a === 'next') break;
    if (a[0] === 'o' && !done) { pickI = +a.slice(1); ok = !!o.opts[pickI].ok; done = true; sfx(ok ? 'ok' : 'bad'); if (right.zh) say(right.zh); if (ok) { S.coins += 2; hud(); } continue; }
  }
  if (right.zh) addBook(right);
  return true;
}
const zo = (r, ws) => shuffle([Object.assign({ ok: true }, r)].concat(ws.filter(Boolean)));
const askReply = o => choose({ who: 'suhan', title: 'ردّك', q: o.note ? 'شلون تگولها؟' : 'شلون ترد؟', note: o.note, opts: zo(o.right, o.wrong), zhOpts: true, speak: true });
const askMean = (who, line, q, right, wrongs, tip, iraqi) => choose({ who, line, q, tip, opts: shuffle([{ ok: true, t: right }].concat(wrongs.map(t => ({ t })))), showAr: false, title: iraqi ? 'ردّك بالعربي' : '' });
function near(list, key, n) { const ks = Object.keys(list).filter(k => k !== String(key)); return shuffle(ks).slice(0, n || 2).map(k => list[k]); }
async function askCount(who, line, item, n) {
  const C = D.cnt[item], right = C.n[n], wrongs = [C.n[n === 10 ? 9 : n + 1], C.n[n <= 2 ? 3 : n - 1]].filter(x => x && x !== right);
  const pics = item === 'rén' ? shuffle(['ch_li', 'ch_zhang', 'ch_wang', 'ch_chen', 'ch_ali', 'ch_haidar', 'ch_mgr', 'ch_xu', 'ch_liu', 'ch_guard']).slice(0, n) : Array(n).fill(C.img);
  const vis = '<div class="vis cnt">' + pics.map(p => '<img src="' + ART + p + '.png" alt="">').join('') + '</div>';
  return choose({ who, line, vis, q: 'احسب وجاوب:', opts: zo(right, wrongs), zhOpts: true, speak: true });
}
function clockSVG(t) {
  const [h, m] = t.split(':').map(Number), ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  let s = '<svg viewBox="0 0 120 120" class="clk"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#3a2a12" stroke-width="5"/>';
  for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; s += '<line x1="' + (60 + 46 * Math.sin(a)) + '" y1="' + (60 - 46 * Math.cos(a)) + '" x2="' + (60 + 52 * Math.sin(a)) + '" y2="' + (60 - 52 * Math.cos(a)) + '" stroke="#3a2a12" stroke-width="' + (i % 3 ? 2 : 4) + '"/>'; s += '<text x="' + (60 + 37 * Math.sin(a)) + '" y="' + (64 - 37 * Math.cos(a)) + '" font-size="11" text-anchor="middle" fill="#7a6544">' + (i || 12) + '</text>'; }
  return s + '<line x1="60" y1="60" x2="' + (60 + 26 * Math.sin(ha * Math.PI / 180)) + '" y2="' + (60 - 26 * Math.cos(ha * Math.PI / 180)) + '" stroke="#3a2a12" stroke-width="6" stroke-linecap="round"/><line x1="60" y1="60" x2="' + (60 + 40 * Math.sin(ma * Math.PI / 180)) + '" y2="' + (60 - 40 * Math.cos(ma * Math.PI / 180)) + '" stroke="#e0702c" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="5" fill="#3a2a12"/></svg>';
}
async function askClock(who, line, t) {
  const keys = Object.keys(D.clk), i = keys.indexOf(t), wr = shuffle(keys.filter(k => k !== t && Math.abs(keys.indexOf(k) - i) <= 3)).slice(0, 2).map(k => D.clk[k]);
  const vis = '<div class="vis">' + clockSVG(t) + '<div class="dig">' + AR(t) + '</div></div>';
  S.clock = (+t.slice(0, 2)) * 60 + (+t.slice(3)); hud(); light();
  return choose({ who, line, vis, q: 'شوف الساعة وجاوب:', opts: zo(D.clk[t], wr), zhOpts: true, speak: true });
}
function calHTML(m, d, wd, hl) { return '<div class="vis"><div class="cal"><div class="cm">' + E(MO_AR[m - 1]) + ' <small>(الشهر ' + AR(m) + ')</small></div><div class="cd">' + AR(d) + '</div><div class="cw">' + (hl ? E(WD_AR[wd]) : '؟') + '</div></div></div>'; }
async function askCal(who, line, kind, right, wrongs) {
  const wd = curWD(), [m, d] = curDate();
  if (kind === 'date') return choose({ who, line, vis: calHTML(m, d, wd, true), q: 'شوف الروزنامة وجاوب:', opts: zo(right, wrongs), zhOpts: true, speak: true });
  const tw = kind === 'tom' ? (wd % 7) + 1 : kind === 'yest' ? ((wd + 5) % 7) + 1 : wd, L = D.wk[kind];
  const ws = [L[(tw % 7) + 1], L[((tw + 5) % 7) + 1]];
  return choose({ who, line, vis: calHTML(m, d, wd, true), q: kind === 'today' ? 'اليوم شنو؟ گولها:' : kind === 'tom' ? 'اليوم ' + WD_AR[wd] + '، يعني باچر؟' : 'اليوم ' + WD_AR[wd] + '، يعني البارحة؟', opts: zo(L[tw], ws), zhOpts: true, speak: true });
}
async function askOrder(who, title, set) {
  const items = set === 'wd' ? [1, 2, 3, 4, 5, 6, 7].map(i => D.wdw[i]) : [1, 2, 3, 4, 5, 6, 7].map(i => D.mow[i]);
  const order = shuffle(items.map((x, i) => i)); let got = 0, bad = -1;
  for (;;) {
    dlg(head(who) + '<div class="q">' + E(title) + '</div><div class="ordr">' + items.slice(0, got).map(x => '<span class="ok">' + E(x.py) + '</span>').join('') + '</div>' +
      '<div class="chips">' + order.map(i => i < got ? '' : '<button data-a="c' + i + '" class="' + (i === bad ? 'shake' : '') + '"><b>' + E(items[i].py) + '</b>' + (S.set.hz ? '<i>' + E(items[i].zh) + '</i>' : '') + '</button>').join('') + '</div>' +
      (got >= items.length ? '<div class="fb good">ممتاز! رتّبتها كلها 🎉</div><button class="cta" data-a="next">متابعة ◀</button>' : '<div class="note">اضغط بالترتيب. كل ضغطة تسمعها.</div>'));
    const a = await waitA();
    if (a === 'x') { closeDlg(); return null; }
    if (a === 'next') return true;
    if (a[0] === 'c') { const i = +a.slice(1); if (i === got) { say(items[i].zh); got++; bad = -1; sfx('tap'); } else { bad = i; sfx('bad'); } }
  }
}

/* ═════ نهاية اليوم + بدايته ═════ */
async function endDay() {
  const d = dayData(), wasDay = S.day;
  if (!S.done.includes(wasDay)) S.done.push(wasDay);
  S.day++; S.step = 0; S.free = null; S.bag = {}; S.pos = SPOT.dorm.slice(); S.lastPlay = new Date().toISOString().slice(0, 10); save(); flush();
  const nd = dayData();
  dlg('<div class="sum"><div class="moon">🌙</div><b>خلص اليوم ' + AR(wasDay + 1) + ' · ' + E(d.t) + '</b><p>المهارة: ' + E(d.skill) + '</p><div class="st"><span>🪙 ' + AR(S.coins) + '</span><span>📒 ' + AR(Object.keys(S.book).length) + ' جملة</span></div>' +
    '<p class="nx">باچر: <b>' + E(nd.t) + '</b> — ' + E(nd.skill) + '</p><button class="cta" data-a="next">نام ◀ ويوم جديد</button></div>');
  await waitA(); closeDlg();
  const f = $('#fade'); f.classList.add('on'); await sleep(700);
  ENT.me.c.setPosition(...SPOT.dorm); applyStep(false); await sleep(300); f.classList.remove('on');
  await dayIntro();
}
async function dayIntro() {
  const d = dayData(), wd = curWD(), [m, dd] = curDate();
  dlg('<div class="intro"><div class="dno">اليوم ' + AR(S.day + 1) + (S.day >= 7 ? ' · لعب حر' : ' من ٧') + '</div><div class="wdz">星期' + '一二三四五六天'[wd - 1] + '</div><div class="wda">' + WD_AR[wd] + ' · ' + AR(dd) + ' ' + MO_AR[m - 1] + '</div>' +
    '<b>' + E(d.t) + '</b><p>🎯 ' + E(d.skill) + '</p><p class="mut">' + AR(d.steps.length) + ' مهمات. السهم البرتقالي يدلّك، والمهمات اللي بيها 🧭 بدون سهم.</p><button class="cta" data-a="next">يلا نبدأ ◀</button></div>');
  await waitA(); closeDlg(); toast('🎯 ' + curStep().goal);
}
function genFree() {
  const P = (who, l) => ['say', who, l], wd = ((S.day % 7) + 1), steps = [];
  const morning = S.day % 2 ? 'zhang' : 'wang';
  steps.push({ t: '07:00', goal: '🔁 الساعة ٧ — تسليم الشفت بكرفان الدوام', go: 'wang', at: { wang: 'doghouse' }, seq: [P('wang', D.fx.jiaoban), ['ask', D.fx.shunli, [], null], P('wang', D.fx.rest)] });
  const kinds = shuffle(['fetch', 'clock', 'cal', 'count', 'slang', 'fetch']).slice(0, 5);
  let t = 8 * 60;
  kinds.forEach(k => {
    const tt = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); t += 95;
    const who = pick(['li', 'zhang', 'mgr']);
    if (k === 'fetch') {
      const key = pick(Object.keys(D.q)), it = key.split('|')[0], src = D.items[it].src, sw = { store: 'chen', shop: 'xu', canteen: 'liu' }[src], q = D.q[key];
      const others = shuffle(Object.keys(D.q).filter(x => x !== key && (x.split('|')[0] === it || x.split('|')[1] === key.split('|')[1]))).slice(0, 2), wk = src === 'shop' ? 'buy' : 'want';
      steps.push({ t: tt, goal: '🧰 ' + D.names[who] + ' يحتاج شي — روح اسمع', go: who, seq: [P(who, q.ask), ['mean', who, null, 'شنو يريد؟', q.ar, others.map(o => D.q[o].ar)], ['ask', D.fx.go, [], null]] });
      steps.push({ goal: '📦 روح لـ' + D.names[sw] + ' واطلب: ' + q.ar, go: sw, seq: [P(sw, D.fx.shenme), ['ask', q[wk], others.map(o => D.q[o][wk]).filter(Boolean), 'اطلب ' + q.ar]].concat(src === 'shop' ? [P(sw, D.prices[Math.min(9, +key.split('|')[1] * 2)]), ['ask', D.fx.money, [], null]] : [P(sw, D.fx.here)], [['bag', '+', key]]) });
      steps.push({ goal: '✅ رجّع ' + q.ar + ' لـ' + D.names[who], go: who, seq: [['ask', q.give, others.map(o => D.q[o].give), 'سلّمه وگول:'], P(who, pick(D.fx.thx)), ['bag', '-', key], ['coins', 15]] });
    } else if (k === 'clock') steps.push({ t: tt, goal: '⏰ ' + D.names[who] + ' يسألك عن الساعة', go: who, seq: [['clock', who, D.fx.now, pick(Object.keys(D.clk))], ['coins', 8]] });
    else if (k === 'cal') steps.push({ t: tt, goal: '📅 ' + D.names[who] + ' يسألك عن اليوم', go: who, seq: [['cal', who, D.fx.today, 'today'], ['cal', who, D.fx.tom, 'tom'], ['coins', 10]] });
    else if (k === 'count') steps.push({ t: tt, goal: '📦 شياو تشن تحتاجك بالجرد', go: 'chen', seq: [['count', 'chen', D.fx.howmany, pick(['shǒutào', 'ānquánmào', 'shuǐ', 'bānshǒu', 'hùmùjìng']), 3 + Math.floor(Math.random() * 7)], ['coins', 8]] });
    else { const l = pick(D.slang); steps.push({ t: tt, goal: '💬 ' + D.names[who] + ' يحچي بلهجتهم', go: who, seq: [['mean', who, l, 'شنو قصده؟', l.ar, shuffle(D.slang.filter(x => x !== l)).slice(0, 2).map(x => x.ar)], ['coins', 6]] }); }
  });
  steps.push({ t: '19:00', goal: '🌙 الساعة ٧ بالليل — لاو جانغ يسلّم الشفت', go: 'zhang', at: { zhang: 'doghouse' }, seq: [P('zhang', D.fx.jiaoban), ['ask', D.fx.shunli, [], null], P('zhang', D.fx.rest)] });
  steps.push({ t: '21:00', goal: '🛏️ روح للسكن ونام', go: 'dorm', seq: [['sleep']] });
  steps.forEach(s => s.seq.forEach(a => { if (a[0] === 'ask' && !a[2].length) a[2] = [{ py: 'Wǒ bù zhīdào.', zh: '我不知道。', ar: 'ما أدري.' }, { py: 'Bú kèqi.', zh: '不客气。', ar: 'العفو.' }]; }));
  return { t: 'يوم عمل عادي', skill: 'مراجعة حرّة: طلبات، ساعة، أيام، جرد، لهجة', steps };
}

/* ═════ HUD والإرشاد ═════ */
function hud() {
  const wd = curWD(), [m, d] = curDate(), h = Math.floor(S.clock / 60) % 24, mi = S.clock % 60;
  $('#cday').innerHTML = '<b>星期' + '一二三四五六天'[wd - 1] + '</b><small>' + WD_AR[wd] + ' ' + AR(d) + '/' + AR(m) + '</small>';
  $('#ctime').innerHTML = (h >= 7 && h < 19 ? '☀️' : '🌙') + ' <b>' + AR(String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0')) + '</b>';
  $('#ccoin').textContent = '🪙 ' + AR(S.coins);
  $('#cmode').textContent = S.mode === 'say' ? '🎤' : '👆';
  const st = curStep(), dd = dayData();
  if (st) {
    $('#goal').innerHTML = '<div class="gt">' + E(st.goal) + (st.zg ? '<div class="zg" data-z="' + E(st.zg) + '">🔊 ' + E(st.zg) + '</div>' : '') + '</div><div class="gp">' + dd.steps.map((x, i) => '<i class="' + (i < S.step ? 'd' : i === S.step ? 'c' : '') + '"></i>').join('') + '</div>';
    $('#goal').hidden = false;
  }
  const bagN = Object.keys(S.bag).length; $('#bagn').textContent = bagN ? AR(bagN) : '';
}
function guide() {
  const st = curStep(), arw = $('#edge'); if (!st || st.hide || !SC) { marker.setVisible(false); arw.hidden = true; return; }
  const t = tgtPos(st.go); if (!t) { marker.setVisible(false); arw.hidden = true; return; }
  const isN = !!NPC[st.go]; marker.setPosition(t[0], t[1] - (isN ? 132 : 30)).setVisible(true);
  const v = SC.cameras.main.worldView, m = 30;
  if (t[0] > v.x + m && t[0] < v.right - m && t[1] - 60 > v.y + m && t[1] < v.bottom - m) { arw.hidden = true; return; }
  const cx = v.centerX, cy = v.centerY, ang = Math.atan2(t[1] - cy, t[0] - cx), W = innerWidth, H = innerHeight, top = 150, bot = $('#dlg').hidden ? 40 : 300;
  const hw = W / 2 - 34, hh = (H - top - bot) / 2 - 10, ccx = W / 2, ccy = top + (H - top - bot) / 2;
  const sx = Math.cos(ang), sy = Math.sin(ang), k = Math.min(hw / Math.abs(sx || 1e-6), hh / Math.abs(sy || 1e-6));
  arw.style.left = (ccx + sx * k) + 'px'; arw.style.top = (ccy + sy * k) + 'px'; arw.style.transform = 'translate(-50%,-50%) rotate(' + ang + 'rad)'; arw.hidden = false;
  const dist = Math.round(Math.hypot(t[0] - ENT.me.c.x, t[1] - ENT.me.c.y) / 40); arw.dataset.d = AR(dist) + 'م';
}
function light() {
  const m = S.clock % 1440, el = $('#tint');
  let c = 'transparent', o = 0;
  if (m < 360 || m >= 1200) { c = 'radial-gradient(ellipse at 50% 45%, #1a2a6688, #070d2ccc)'; o = 1; }
  else if (m < 450) { c = 'linear-gradient(#ffb36b55,#7a4fa055)'; o = 1; }
  else if (m >= 1080) { c = 'linear-gradient(#ff8a3d66,#3b1d5c88)'; o = 1; }
  el.style.background = c; el.style.opacity = o;
}
setInterval(() => { if (!D || busy || document.hidden || !$('#dlg').hidden) return; S.clock += 1; if (S.clock % 5 === 0) { hud(); light(); } }, 2500);
let toastT = 0;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
function coinFx(n) { sfx('coin'); const c = $('#ccoin'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); toast('+' + AR(n) + ' 🪙'); }
function alarm() { sfx('alarm'); const a = $('#alarm'); a.classList.add('on'); setTimeout(() => a.classList.remove('on'), 3200); }

/* ═════ اللوحات والقوائم ═════ */
function panel(html) { const p = $('#panel'); p.innerHTML = '<div class="pin">' + html + '</div>'; p.hidden = false; }
function closePanel() { $('#panel').hidden = true; }
function menu() {
  panel('<div class="ph"><b>☰ القائمة</b><button class="x" data-p="close">✕</button></div><div class="mgrid">' +
    [['map', '🗺️', 'الخريطة', 'اضغط مكان وامشي له'], ['boards', '📚', 'لوحات التعلّم', 'أرقام، ساعة، أيام، أشهر، اتجاهات'], ['book', '📒', 'دفتر الجمل', AR(Object.keys(S.book).length) + ' جملة'],
     ['bag', '🎒', 'الحقيبة', AR(Object.keys(S.bag).length) + ' غرض'], ['week', '📅', 'الأسبوع', 'شنو تعلّمت بكل يوم'], ['set', '⚙️', 'الإعدادات', 'الوضع، الحروف، الحجم']]
      .map(x => '<button data-p="' + x[0] + '"><i>' + x[1] + '</i><b>' + x[2] + '</b><small>' + x[3] + '</small></button>').join('') + '</div>' + (EMBED ? '<button class="cta ghost" data-p="exit">↩ رجوع للتطبيق</button>' : ''));
}
function mapPanel() {
  const sx = 340 / WW, sy = 240 / WH, st = curStep(), tg = st && !st.hide ? tgtPos(st.go) : null;
  let s = '<svg viewBox="0 0 340 240" class="mm"><rect width="340" height="240" fill="#ead39f"/><rect x="' + 1300 * sx + '" width="' + (WW - 1300) * sx + '" height="240" fill="#c9bda5"/><rect y="' + 842 * sy + '" width="340" height="' + 76 * sy + '" fill="#555"/>';
  BLD.forEach(b => { const P = D.places[b.id]; if (!P) return; s += '<g data-go="' + b.id + '"><rect x="' + (b.x - b.w * .4) * sx + '" y="' + (b.y - b.h * .5) * sy + '" width="' + b.w * .8 * sx + '" height="' + b.h * .5 * sy + '" rx="3" fill="#fffaf0" stroke="#e0a23c"/><text x="' + b.x * sx + '" y="' + (b.y - b.h * .25) * sy + '" font-size="9" text-anchor="middle" font-family="Noto Sans SC,sans-serif">' + E(P.zh) + '</text><text x="' + b.x * sx + '" y="' + ((b.y - b.h * .25) * sy + 9) + '" font-size="6" text-anchor="middle" fill="#7a6544">' + E(P.ar) + '</text></g>'; });
  s += '<circle cx="' + ENT.me.c.x * sx + '" cy="' + ENT.me.c.y * sy + '" r="5" fill="#e0702c" stroke="#fff" stroke-width="2"/>' + (tg ? '<circle cx="' + tg[0] * sx + '" cy="' + tg[1] * sy + '" r="7" fill="none" stroke="#e14b2b" stroke-width="2.5"><animate attributeName="r" values="5;9;5" dur="1.2s" repeatCount="indefinite"/></circle>' : '') + '</svg>';
  panel('<div class="ph"><b>🗺️ خريطة الموقع</b><button class="x" data-p="close">✕</button></div>' + s + '<div class="note">اضغط على أي بناية تمشي لها. النقطة البرتقالية = أنت' + (tg ? '، والدائرة الحمرا = هدفك' : '') + '.</div>');
}
let boardTab = 'num';
function boardsPanel() {
  const b = D.boards.find(x => x.id === boardTab);
  let extra = '';
  if (b.clk) extra = '<div class="clkgrid">' + Object.keys(D.clkw).map(t => '<button data-z="' + E(D.clkw[t].zh) + '">' + clockSVG(t) + '<b>' + E(D.clkw[t].py) + '</b><i>' + E(D.clkw[t].zh) + '</i></button>').join('') + '</div>';
  panel('<div class="ph"><b>📚 لوحات التعلّم</b><button class="x" data-p="close">✕</button></div><div class="tabs">' + D.boards.map(x => '<button class="' + (x.id === boardTab ? 'on' : '') + '" data-bt="' + x.id + '">' + x.t + '</button>').join('') + '</div>' +
    '<div class="note">' + E(b.note) + '</div>' + extra + '<div class="wl">' + b.w.map(w => '<button data-z="' + E(w.zh) + '"><b>' + E(w.py) + '</b><i>' + E(w.zh) + '</i><span>' + E(w.ar) + '</span></button>').join('') + '</div>');
}
function bookPanel() {
  const w = Object.entries(S.book).reverse();
  panel('<div class="ph"><b>📒 دفتر الجمل (' + AR(w.length) + ')</b><button class="x" data-p="close">✕</button></div>' + (w.length ? '<div class="wl one">' + w.map(([zh, x]) => '<button data-z="' + E(zh) + '"><b>' + E(x.py) + '</b><i>' + E(zh) + '</i><span>' + E(x.ar) + '</span></button>').join('') + '</div>' : '<div class="note">كل جملة تسمعها أو تگولها صح تنحفظ هنا.</div>'));
}
function bagPanel() {
  const k = Object.keys(S.bag);
  panel('<div class="ph"><b>🎒 الحقيبة</b><button class="x" data-p="close">✕</button></div>' + (k.length ? '<div class="wl one">' + k.map(x => { const it = D.items[x.split('|')[0]]; return '<div class="bi">' + (it ? '<img src="' + ART + it.img + '.png" alt="">' : '🧯') + '<b>' + E(bagName(x)) + '</b></div>'; }).join('') + '</div>' : '<div class="note">الحقيبة فارغة. الأغراض تجيبها من المخزن أو الدكان أو المطعم.</div>'));
}
function weekPanel() {
  panel('<div class="ph"><b>📅 أسبوعك بالموقع</b><button class="x" data-p="close">✕</button></div><div class="wl one">' + D.days.map((d, i) => '<div class="wk ' + (S.done.includes(i) ? 'dn' : i === S.day ? 'cur' : '') + '"><i>' + (S.done.includes(i) ? '✓' : i === S.day ? '▶' : '🔒') + '</i><b>' + WD_AR[d.wd] + ' · ' + E(d.t) + '</b><small>' + E(d.skill) + '</small></div>').join('') +
    '<div class="wk ' + (S.day >= 7 ? 'cur' : '') + '"><i>♾️</i><b>بعد الأسبوع: لعب حر</b><small>كل يوم مهمات عشوائية من كل المهارات</small></div></div>');
}
function setPanel() {
  const t = (k, on, lbl) => '<button class="tg ' + (on ? 'on' : '') + '" data-s="' + k + '"><span>' + lbl + '</span><i></i></button>';
  panel('<div class="ph"><b>⚙️ الإعدادات</b><button class="x" data-p="close">✕</button></div><div class="sets">' +
    t('mode', S.mode === 'say', '🎤 وضع الكلام (تگول الجواب من راسك وبعدين تكشف)') + t('hz', S.set.hz, '汉字 إظهار الحروف الصينية') + t('fs', S.set.fs, 'إظهار اللفظ بالعربي') + t('slow', S.set.slow, '🐢 صوت أبطأ') + t('far', S.set.far, '🔭 خريطة أبعد (تشوف أكثر)') +
    '</div><button class="cta ghost" data-p="restart">↺ أعد اليوم من البداية</button><button class="cta ghost danger" data-p="reset">مسح كل التقدّم</button>');
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-a]'); if (a && resolver) { const r = resolver; resolver = null; r(a.dataset.a); return; }
  if (a && a.dataset.a === 'x') { closeDlg(); return; }
  const z = e.target.closest('[data-z]'); if (z) { say(z.dataset.z); return; }
  const p = e.target.closest('[data-p]');
  if (p) { const k = p.dataset.p;
    if (k === 'close') closePanel(); else if (k === 'map') mapPanel(); else if (k === 'boards') boardsPanel(); else if (k === 'book') bookPanel(); else if (k === 'bag') bagPanel(); else if (k === 'week') weekPanel(); else if (k === 'set') setPanel();
    else if (k === 'exit') { try { parent.postMessage('rig-game-close', '*'); } catch (x) {} }
    else if (k === 'restart') { S.step = 0; S.bag = {}; save(); closePanel(); applyStep(false); toast('🎯 ' + curStep().goal); }
    else if (k === 'reset') { if (confirmReset()) { localStorage.removeItem(KEY); location.reload(); } }
    return; }
  const bt = e.target.closest('[data-bt]'); if (bt) { boardTab = bt.dataset.bt; boardsPanel(); return; }
  const s = e.target.closest('[data-s]'); if (s) { const k = s.dataset.s; if (k === 'mode') S.mode = S.mode === 'say' ? 'choose' : 'say'; else S.set[k] = !S.set[k]; if (k === 'far') fitCam(); save(); setPanel(); hud(); return; }
  const g = e.target.closest('[data-go]'); if (g) { closePanel(); walkTo(ENT.me, ...SPOT[g.dataset.go]).then(() => arrivePlace(g.dataset.go, true)); return; }
});
let resetArm = 0;
function confirmReset() { if (Date.now() - resetArm < 3000) return true; resetArm = Date.now(); toast('اضغط مرة ثانية خلال ٣ ثواني حتى تمسح'); return false; }
$('#bmenu').onclick = menu; $('#cday').onclick = () => { boardTab = 'week'; boardsPanel(); }; $('#ctime').onclick = () => { boardTab = 'clock'; boardsPanel(); };
$('#cmode').onclick = () => { S.mode = S.mode === 'say' ? 'choose' : 'say'; save(); hud(); toast(S.mode === 'say' ? '🎤 وضع الكلام: تگول الجواب وبعدين تكشف' : '👆 وضع الاختيار'); };
$('#bbag').onclick = bagPanel; $('#bmap').onclick = mapPanel;
$('#goal').onclick = e => { if (e.target.closest('[data-z]')) return; const st = curStep(); if (st && !st.hide) { const t = tgtPos(st.go); if (t) { SC.cameras.main.stopFollow(); SC.cameras.main.pan(t[0], t[1], 450, 'Sine.easeInOut'); setTimeout(() => { SC.cameras.main.pan(ENT.me.c.x, ENT.me.c.y, 450, 'Sine.easeInOut'); setTimeout(() => SC.cameras.main.startFollow(ENT.me.c, true, .12, .12), 480); }, 1300); } } };

/* ═════ الإقلاع ═════ */
async function boot() {
  applyStep(false); hud(); light();
  $('#loading').classList.add('done');
  if (!S.seen) {
    dlg('<div class="intro"><img class="hero" src="' + ART + 'ch_suhan.png" alt=""><b>جولة بالبرج · 井场生活</b><p>أنت سوهان، مترجم الموقع. أسبوع كامل بالبرج، وكل يوم تتعلّم مهارة من الحياة اليومية: الأرقام، الساعة، أيام الأسبوع، الاتجاهات، التواريخ، والفلوس.</p>' +
      '<ul><li><b>المشي:</b> المس أي مكان تمشي له، أو اسحب إصبعك بالشاشة كعصا تحكّم.</li><li><b>الحچي:</b> المس أي شخص، أو امشي للسهم البرتقالي.</li><li><b>🎤 وضع الكلام:</b> تگول الجواب بصوتك قبل ما تشوف الخيارات. هذا اللي يبني لسانك.</li></ul><button class="cta" data-a="next">يلا نبدأ ◀</button></div>');
    await waitA(); closeDlg(); S.seen = true; save(); await dayIntro();
  } else toast('🎯 ' + curStep().goal);
  if (/debug=1/.test(location.search)) window.__G = { S, D, ENT, SC, runStep, applyStep, curStep, walkTo };
}
Promise.all([fetch('data.json').then(r => r.json()), fetch(BASE + 'a/list.json').then(r => r.json()).catch(() => []), document.fonts ? document.fonts.ready : 0]).then(([d, list]) => {
  D = d; list.forEach(h => CL.add(h));
  new Phaser.Game({ type: Phaser.AUTO, parent: 'stage', backgroundColor: '#e9cf98', width: innerWidth * DPR, height: innerHeight * DPR,
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / DPR }, render: { antialias: true, roundPixels: false }, scene: World });
});
})();
