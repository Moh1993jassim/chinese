/* ═══════════ «جولة بالبرج» داخل التطبيق ═══════════
   اللعبة نفسها صارت موقعاً مستقلاً بـ game/ (رابط خاص يشتغل بأي متصفح).
   هنا نفتحها فوق التطبيق بإطار كامل، ونقرأ تقدّمها من نفس التخزين حتى تنحسب بخطة اليوم. */
(function () {
'use strict';
if (typeof V === 'undefined') return;
const GKEY = 'suhan_rig2_v1', URL_ = 'https://moh1993jassim.github.io/chinese/game/';
let GQ = [];
const GSt = () => { try { return JSON.parse(localStorage.getItem(GKEY)) || {}; } catch (e) { return {}; } };
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function open(ep) {
  if (document.getElementById('rigFrame')) return;
  const f = document.createElement('iframe');
  f.id = 'rigFrame'; f.src = 'game/?embed=1' + (ep ? '&ep=' + ep : '');
  f.setAttribute('allow', 'autoplay');
  f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#2b241a';
  document.body.appendChild(f);
  try { if (typeof stopAll === 'function') stopAll(); } catch (e) {}
}
function close() { const f = document.getElementById('rigFrame'); if (f) f.remove(); try { render(); } catch (e) {} }
window.addEventListener('message', e => { if (e.data === 'rig-game-close') close(); });
const done = ep => { const g = GSt(), n = (g.done || []).length; return n >= Math.min(ep, 7) || (ep > 7 && g.lastPlay === new Date().toISOString().slice(0, 10)); };
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gplay]'); if (b) { e.preventDefault(); e.stopPropagation(); open(+b.dataset.gplay || 0); return; }
  const c = e.target.closest('[data-gcopy]'); if (c) { try { navigator.clipboard.writeText(URL_); toast('✓ انسخ الرابط'); } catch (x) {} }
}, true);
V.game = () => {
  const g = GSt(), n = (g.done || []).length;
  const WDN = ['الاثنين: الأرقام والتعارف', 'الثلاثاء: الساعة', 'الأربعاء: أيام الأسبوع', 'الخميس: الاتجاهات', 'الجمعة: التواريخ والأشهر', 'السبت: الفلوس والطلبات', 'الأحد: تمرين الإخلاء والمراجعة'];
  return '<div class="gm-card"><div class="gm-card-in"><b>🎮 جولة بالبرج · 井场生活</b><span>أسبوع كامل بالموقع، وكل يوم مهارة من الحياة اليومية: الأرقام، الساعة، أيام الأسبوع، الاتجاهات، التواريخ، والفلوس. وبعد الأسبوع لعب حر. كل جملة بصوت.</span>' +
    '<div class="gm-stats"><span>🪙 ' + ard(g.coins || 0) + '</span><span>✓ ' + ard(Math.min(n, 7)) + ' من ٧ أيام</span><span>📒 ' + ard(Object.keys(g.book || {}).length) + ' كلمة</span></div></div>' +
    '<button class="bk-go" data-gplay="0">العب ▶</button></div>' +
    '<div class="note" style="margin-top:10px">' + (n < 7 ? 'اليوم الجاي باللعبة: <b>' + WDN[n] + '</b>' : 'خلّصت الأسبوع ✓ — هسه كل يوم مهمات عشوائية') + '</div>' +
    '<div class="note" style="margin-top:10px">اللعبة إلها رابط خاص تفتحه بأي متصفح، وتگدر تضيفها للشاشة الرئيسية كتطبيق لحالها:<br><b dir="ltr">' + URL_ + '</b><br><button class="bk-go" data-gcopy="1" style="margin-top:8px">نسخ الرابط</button></div>';
};
window.BKGAME = { open, done, close };
fetch('bk/game.json').then(r => r.json()).then(d => { GQ = d.quests; }).catch(() => {});
})();
