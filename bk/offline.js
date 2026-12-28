/* 📶 بدون إنترنت: تسجيل الـService Worker + تنزيل الأصوات مرة وحدة وتشتغل بعدها بلا نت */
(function () {
'use strict';
const AUD = 'audio-v1';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const $q = s => document.querySelector(s);
const tst = m => { try { toast(m); } catch (e) {} };
if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => {}); });
if (window.TABS && !TABS.some(t => t[0] === 'offline')) TABS.push(['offline', '📶', 'بدون إنترنت']);
const OK = 'caches' in window;
const st = { busy: null, n: 0, tot: 0, err: 0, have: null, sets: null, est: null, del: 0 };
const base = u => u.split('?')[0].split('/').pop();
async function getSets() {
  if (st.sets) return st.sets;
  const B = window.BK; if (!B || !B.CLIPS || !B.CLIPS.size) return null;
  const df = await (await fetch('bk/daftar.json')).json();
  const s = new Set(), add = z => { if (!z) return; [z, z.replace(/[，。？！、…,\s]/g, '')].forEach(x => { const h = B.fnv(x); if (B.CLIPS.has(h)) s.add('bk/a/' + h + '.mp3'); }); };
  Object.values(df.pages).forEach(p => { p.lines.forEach(l => { add(l.zh); l.ch.forEach(c => add(c[0])); }); p.fav.forEach(f => add(f.zh.replace(/，/g, ''))); (p.voc || []).forEach(w => add(w.zh)); p.tpl.forEach(t => add(t.zh.replace(/……/g, ''))); });
  const ch = Object.values(df.chants).map(c => c.audio).filter(Boolean);
  Object.values(df.chants).forEach(c => c.lines.forEach(l => add(l.zh)));
  ch.forEach(u => s.add(u));
  st.sets = { daftar: [...s], all: [...B.CLIPS].map(h => 'bk/a/' + h + '.mp3').concat(ch) };
  return st.sets;
}
async function count() {
  if (!OK) return;
  const S0 = await getSets(); if (!S0) return;
  const keys = await (await caches.open(AUD)).keys(), have = new Set(keys.map(r => base(r.url)));
  st.have = { daftar: S0.daftar.filter(u => have.has(base(u))).length, all: S0.all.filter(u => have.has(base(u))).length, n: have.size };
  try { if (navigator.storage && navigator.storage.estimate) st.est = await navigator.storage.estimate(); } catch (e) {}
}
async function dl(kind) {
  if (!OK) { tst('هذا المتصفح ما يدعم الحفظ بدون نت'); return; }
  if (st.busy) return;
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
  const S0 = await getSets(); if (!S0) { tst('لحظة… بعده دا يحمّل'); return; }
  const urls = S0[kind], c = await caches.open(AUD), keys = await c.keys(), have = new Set(keys.map(r => base(r.url)));
  const todo = urls.filter(u => !have.has(base(u)));
  Object.assign(st, { busy: kind, tot: urls.length, n: urls.length - todo.length, err: 0 }); paint();
  let i = 0;
  const worker = async () => { while (i < todo.length && st.busy) { const u = todo[i++]; try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok) await c.put(u, r); else st.err++; } catch (e) { st.err++; } st.n++; if (st.n % 12 === 0 || st.n === st.tot) paint(); } };
  await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
  const done = st.busy; st.busy = null; await count(); paint();
  if (done) tst(st.err ? '⚠️ نزلت أغلبها، ' + ard(st.err) + ' ما نزلت — عيد الضغط لما يصير نت' : '✅ نزلت كلها: هسه تشتغل بدون إنترنت');
}
const mb = (n, avg) => ard(Math.max(1, Math.round(n * avg / 1048576)));
function card(kind, em, title, sub, avg) {
  const S0 = st.sets, tot = S0 ? S0[kind].length : 0, h = st.have ? st.have[kind] : 0, full = tot && h >= tot, busy = st.busy === kind;
  const pct = busy ? Math.round(st.n / Math.max(1, st.tot) * 100) : tot ? Math.round(h / tot * 100) : 0;
  return '<div class="of-card' + (full ? ' ok' : '') + '"><div class="of-h"><b>' + em + ' ' + esc(title) + '</b><small>' + esc(sub) + '</small></div>' +
    '<div class="of-bar"><i style="width:' + pct + '%"></i></div>' +
    '<div class="of-r"><span>' + (busy ? '⬇️ ' + ard(st.n) + ' / ' + ard(st.tot) : full ? '✅ كلها محفوظة (' + ard(tot) + ' صوت)' : ard(h) + ' / ' + ard(tot) + ' محفوظة · ≈ ' + mb(tot, avg) + ' م.ب') + '</span>' +
    (busy ? '<button data-ofx="stop">⏸ وگّف</button>' : full ? '' : '<button class="go" data-ofx="dl" data-k="' + kind + '">⬇️ ' + (h ? 'كمّل التنزيل' : 'نزّلها') + '</button>') + '</div></div>';
}
V.offline = () => {
  if (!st.sets || !st.have) { setTimeout(() => count().then(() => { if (S.tab === 'offline') render(); }), 30); }
  const ctl = 'serviceWorker' in navigator && navigator.serviceWorker.controller;
  const used = st.est && st.est.usage ? ard(Math.round(st.est.usage / 1048576)) + ' م.ب مستعملة' : '';
  return '<div class="of"><h2 class="sec">📶 بدون إنترنت</h2>' +
    '<div class="of-st' + (ctl ? ' ok' : '') + '">' + (ctl ? '✅ الموقع نفسه محفوظ بالجهاز ويفتح بدون إنترنت.' : '⏳ أول مرة: سكّر الموقع وافتحه مرة ثانية حتى ينحفظ بالجهاز.') + (used ? '<small>' + used + '</small>' : '') + '</div>' +
    (OK ? card('daftar', '📔', 'أصوات دفتر المواقف', 'الحوارات والدفعات والمفردات والأغاني — ٤٨ صفحة', 9000) + card('all', '🗂️', 'كل أصوات الموقع', 'الدروس والشادونگ والقالب والدفتر', 11500) : '<div class="note warn">هذا المتصفح ما يدعم الحفظ. افتح الموقع بسفاري.</div>') +
    '<div class="of-tip"><b>📲 مهم بالآيفون</b><p>افتح الموقع بسفاري ← زر المشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية». من الأيقونة يشتغل مثل تطبيق، والآيفون ما يمسح الأصوات المحفوظة.</p>' +
    '<p>الصوت اللي تسمعه مرة ينحفظ وحده، والتنزيل هنا يحفظ كلشي مرة وحدة وانت على واي فاي.</p></div>' +
    (st.have && st.have.n ? '<button class="of-del" data-ofx="del">' + (st.del ? '⚠️ متأكد؟ اضغط مرة ثانية للمسح' : '🗑️ امسح الأصوات المحفوظة (' + ard(st.have.n) + ')') + '</button>' : '') + '</div>';
};
function paint() { if (S.tab === 'offline') render(); else { const d = $q('[data-ofmini]'); if (d) d.outerHTML = mini(); } }
let counting = false;
function mini() {
  const S0 = st.sets, tot = S0 ? S0.daftar.length : 0, h = st.have ? st.have.daftar : 0;
  if (!OK) return '';
  if (!st.have && !counting) { counting = true; setTimeout(() => count().then(() => { const d = $q('[data-ofmini]'); if (d) d.outerHTML = mini(); }), 400); }
  const busy = st.busy === 'daftar', full = tot && h >= tot;
  return '<button class="of-mini' + (full ? ' ok' : '') + '" data-ofmini="1" data-ofx="' + (full ? 'go' : 'dl') + '" data-k="daftar">' + (busy ? '⬇️ دا ينزّل أصوات الدفتر ' + ard(st.n) + '/' + ard(st.tot) : full ? '✅ الدفتر وأصواته يشتغلون بدون إنترنت' : '📶 خلّي الدفتر يشتغل بدون نت: نزّل أصواته مرة وحدة (≈ ' + mb(tot || 1500, 9000) + ' م.ب)') + '</button>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ofx]'); if (!b) return;
  const a = b.dataset.ofx;
  if (a === 'dl') { dl(b.dataset.k); return; }
  if (a === 'go') { go('offline'); return; }
  if (a === 'stop') { st.busy = null; paint(); return; }
  if (a === 'del') { if (!st.del) { st.del = 1; render(); setTimeout(() => { st.del = 0; }, 4000); return; } st.del = 0; caches.delete(AUD).then(() => count()).then(() => { render(); tst('🗑️ انمسحت الأصوات المحفوظة'); }); return; }
});
/* يسخّن أصوات الصفحة الحالية بالخلفية حتى ما يصير تأخير وقت الضغط */
function warm(urls) {
  if (!OK || !urls || !urls.length) return;
  const go2 = async () => { const c = await caches.open(AUD), keys = await c.keys(), have = new Set(keys.map(r => base(r.url)));
    for (const u of urls.filter(x => !have.has(base(x))).slice(0, 40)) { try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch (e) { return; } } };
  (window.requestIdleCallback || (f => setTimeout(f, 600)))(() => { go2(); });
}
window.BKOFF = { mini, warm, count, dl };
})();
