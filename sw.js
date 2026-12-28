/* Service Worker: الموقع يفتح فوراً ويشتغل بدون إنترنت. الأصوات تنحفظ أول ما تنسمع أو تنزّلها من «بدون إنترنت». */
const VER = '202612280952', SHELL = 'shell-' + VER, AUD = 'audio-v1', EXT = 'ext-v1';
const CORE = ["./", "index.html", "bk/book.css", "bk/theme.css?v=3", "bk/dict.css?v=2", "bk/stpvo.css?v=5", "bk/daftar.css?v=3", "bk/book.js?v=3", "bk/path.js", "bk/shadow.js", "bk/dict.js?v=4", "bk/stpvo.js?v=5", "bk/daftar.js?v=3", "bk/offline.js?v=1", "bk/plan.js", "bk/book_data.json", "bk/packs.json", "bk/plan.json", "bk/shadow.json", "bk/stpvo.json", "bk/stpvo_nb.json", "bk/daftar.json", "bk/lr_path.json", "bk/a/list.json", "bk/img/stpvo_paper.jpg"];
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    if (/\/bk\/a\/[^/]+\.mp3$/.test(u.pathname)) { e.respondWith(audio(r)); return; }
    if (r.mode === 'navigate') { e.respondWith(nav(r)); return; }
    e.respondWith(asset(r)); return;
  }
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$|(^|\.)cdn\.jsdelivr\.net$/.test(u.hostname)) e.respondWith(ext(r));
});
async function nav(r) {
  const c = await caches.open(SHELL);
  try {
    const res = await Promise.race([fetch(r), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3500))]);
    if (res && res.ok) { c.put('index.html', res.clone()); return res; }
  } catch (e) {}
  return (await c.match('index.html')) || (await c.match('./')) || fetch(r);
}
async function asset(r) {
  const c = await caches.open(SHELL), exact = await c.match(r);
  if (exact) { fetch(r).then(res => { if (res && res.ok && res.status === 200) c.put(r, res); }).catch(() => {}); return exact; }
  try {
    const res = await fetch(r);
    if (res.ok && res.status === 200) { const p = new URL(r.url).pathname; (await c.keys()).forEach(k => { if (new URL(k.url).pathname === p && k.url !== r.url) c.delete(k); }); c.put(r, res.clone()); }
    return res;
  } catch (e) { return (await c.match(r, { ignoreSearch: true })) || new Response('', { status: 504 }); }
}
async function audio(r) {
  const c = await caches.open(AUD), range = r.headers.get('range');
  let hit = await c.match(r.url, { ignoreSearch: true });
  if (!hit) {
    try { const res = await fetch(r.url); if (!res.ok || res.status !== 200) return res; await c.put(r.url, res.clone()); hit = res; }
    catch (e) { return new Response('', { status: 504 }); }
  }
  return range ? part(hit, range) : hit;
}
async function part(res, range) {
  const buf = await res.clone().arrayBuffer(), size = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range || '');
  let s = m && m[1] ? +m[1] : 0, en = m && m[2] ? +m[2] : size - 1; if (en >= size) en = size - 1; if (s > en) s = 0;
  return new Response(buf.slice(s, en + 1), { status: 206, statusText: 'Partial Content', headers: { 'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': 'bytes ' + s + '-' + en + '/' + size, 'Content-Length': String(en - s + 1), 'Accept-Ranges': 'bytes' } });
}
async function ext(r) {
  const c = await caches.open(EXT), hit = await c.match(r);
  if (hit) return hit;
  try { const res = await fetch(r); if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; } catch (e) { return new Response('', { status: 504 }); }
}
