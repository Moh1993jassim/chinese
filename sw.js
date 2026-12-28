/* Service Worker: الموقع يفتح فوراً ويشتغل بدون إنترنت. الأصوات تنحفظ أول ما تنسمع أو تنزّلها من «بدون إنترنت». */
const VER = '202612281040', SHELL = 'shell-' + VER, AUD = 'audio-v1', EXT = 'ext-v1';
const CORE = ["./", "index.html", "bk/book.css", "bk/theme.css?v=3", "bk/dict.css?v=2", "bk/stpvo.css?v=5", "bk/daftar.css?v=3", "bk/book.js?v=3", "bk/path.js", "bk/shadow.js", "bk/dict.js?v=4", "bk/stpvo.js?v=5", "bk/daftar.js?v=4", "bk/offline.js?v=1", "bk/plan.js", "bk/book_data.json", "bk/packs.json", "bk/plan.json", "bk/shadow.json", "bk/stpvo.json", "bk/stpvo_nb.json", "bk/daftar.json", "bk/lr_path.json", "bk/a/list.json", "bk/img/stpvo_paper.jpg"];
const FIXED = ["01bd5102", "02433fe6", "024e8ec2", "0326081a", "06bf8196", "06c2c966", "07c84837", "07d1e7eb", "07e766a9", "07e955e8", "088b935a", "08af78ab", "0918d33e", "0983d71e", "0989d98e", "0afed30b", "0c64a69c", "0cbc8aec", "0d0c0985", "0d5489d2", "0e20dc27", "0f852022", "10c0acf5", "1143595e", "12386b81", "12961f67", "1437f725", "1467549e", "1516f488", "1580e27d", "15c0063b", "16246772", "16303f96", "167cd0ce", "1737430d", "186af10a", "195d7b13", "199aa6b2", "1a119a23", "1a2913e0", "1ad00476", "1b1838a2", "1b8329a3", "1bcde3d6", "1bdd757f", "1ca2f8a9", "1dea1c38", "1ec86e15", "1f6208f2", "1fa0a1ab", "1ffba0c3", "20ac57c9", "22404c2e", "22f67fa2", "23c4b88f", "23d5795d", "2492a0ec", "266d5a34", "27a66de3", "27c919b4", "27fbad5b", "28c75df4", "28d17047", "2aa37424", "2ae3e4f5", "2af0ccd4", "2c1533b0", "2c5d98fc", "2caa64f9", "2d82e35e", "2daa7eb8", "2f1a4234", "2f20799a", "2f37feaa", "2f7de2e6", "304a6a9b", "30df257e", "31340d12", "3199d752", "32c1a2d6", "32ed2bb6", "34dfff44", "35ee5586", "361f52ba", "379555ca", "37f6a0b1", "39280ad7", "396b24fd", "3b63e19f", "3c09c2d9", "3c1ec506", "3c3c47c7", "3c74d08e", "3e8f2234", "3e917ed0", "40ab662a", "41688ae1", "42e50b03", "4380fb0a", "43a6f0f6", "43fcb953", "456e9c9c", "45dee669", "46061670", "480f4893", "483f91d9", "4862423e", "487fdb7e", "49735de0", "497a7e05", "49991e01", "49e36169", "4a0b73a5", "4b2f4916", "4b9c1fde", "4bb8f246", "4bc2be7a", "4c6a840b", "4c8348b5", "4cbae4d0", "4cee91ea", "4d144056", "4d8f2e1a", "4ea973b7", "5114ba26", "51309e26", "51811114", "52be251b", "5304181c", "53ce1996", "54535643", "54c50b54", "553c0412", "57124bba", "5753fdb0", "57b9a29d", "586872fe", "5953146a", "596b7685", "59ce8f73", "5b929e4e", "5c0ec8df", "5cc1686e", "5d3fd10b", "5d6b4872", "5ddb094e", "5ea49ef6", "5f3cc9ef", "5fa9d66b", "60d18990", "61aa1832", "63019dc8", "63829d47", "63ca612f", "64526ea4", "6699452f", "66c0b625", "67101062", "6724ad9a", "6761adbe", "69160a51", "696707d2", "69b6fc17", "6a82aef6", "6a962bcd", "6a98f157", "6b16374e", "6bfc0156", "6c3d57ea", "6c868283", "6d558aba", "6dcf3d61", "6ec599ab", "6f218986", "6f6bb4cc", "707c120a", "72068488", "72378980", "72b9a0ba", "73e511e2", "7455b0a6", "74d9bb2e", "750cffa0", "757329bc", "7664a5ce", "76978f5d", "78c0e249", "7a6401fd", "7b627bba", "7c3ce30a", "7c7fc9e7", "7cbdd068", "7d0547bb", "7d5f1557", "7e27bb35", "7ec5429b", "7f8bbb7e", "80962b88", "80a75976", "817e9045", "827ee95f", "82ad9def", "82c80fba", "851e73d1", "85b08dab", "87eec497", "887ea6d3", "88ca3dcf", "891de7b0", "89284f4a", "89451d3e", "8a807f9b", "8c04ca0e", "8c273d23", "8d3e8dfd", "8e31b126", "8f9b7421", "900b3a7a", "903caee9", "9076afa6", "911a22b1", "91696424", "919e3c99", "91ad8d1d", "91dd86c5", "93099d19", "930bf737", "9366f311", "942fe392", "950f0a18", "961efc29", "96469e6e", "96c3de1e", "96ca6e42", "96f0b9d6", "97f40ee6", "9811606e", "9868b10d", "989a6ed1", "98cd0109", "991ed6ef", "997818d4", "997f1612", "998bafaf", "99b26db9", "9b319c48", "9beae232", "9c4f8a9a", "9caa786c", "9d3b8a49", "9d79c040", "9dd1b9c4", "9e9990d0", "9ecfa136", "9f0ccea0", "9fb48034", "a0502be9", "a05f20ad", "a11a3be1", "a1819423", "a33cb29b", "a3de5522", "a46e4997", "a4b740f0", "a4d131e4", "a5254d3f", "a58c7511", "a60585e1", "a6ed41cf", "a7ff2b66", "a81ec27c", "a865f9de", "a8ed9553", "a9bfa442", "aa3b13ee", "ae22068e", "ae3e81d1", "ae87bdc7", "af46c5c9", "b01bc71b", "b0ceea8c", "b11c5a89", "b193660e", "b25b22e7", "b40432b4", "b5087a47", "b5e392af", "b63a3810", "b63c856d", "b738dcce", "b78b778b", "b7d9cc22", "b8f6633c", "ba780286", "bab1b129", "bcabba4e", "bd0f2587", "bd35ade7", "be68141c", "bf2eefbe", "bff5af8b", "c0ce4dc8", "c183626a", "c2214fca", "c2c9b95e", "c4ca434a", "c4e0ef7d", "c559f953", "c5bb4636", "c5d2772b", "c61fe8eb", "c626de70", "c63159f7", "c72db58c", "c84cfa34", "c92e2de6", "ca3ada68", "cb079ee6", "cb27c944", "cbd95e92", "cc1f1f16", "cc74beda", "cd992ba6", "cda5c951", "cea413af", "cee648af", "d0487416", "d0fe6b53", "d2ad1ee2", "d6e02762", "d8573ac7", "d867a21c", "d8b4a374", "d9973504", "db79780d", "db9fa0ee", "dcddc496", "dd9b6b37", "dea28060", "ded660e4", "df22ec40", "df231524", "df450d83", "e008f0a0", "e05281cf", "e0beff3b", "e12d00b2", "e1a28519", "e320566b", "e4333726", "e4683e8b", "e4ed9e12", "e5288fd2", "e5d04e45", "e6ed1576", "e759844a", "e76eb328", "e7837601", "e8e6d378", "ea32ff45", "eb3fc23c", "ec6b4838", "ec91fc89", "ef6e97ae", "f008bf27", "f015d76d", "f48bdd22", "f538718e", "f54cdc4c", "f8282f05", "f86b4834", "f8714816", "f970f579", "f97df91a", "f9ca6b12", "fc0f6a44", "fd62e57f", "fdf3f221", "fe18d4ba", "ff7d4793", "ffbc30e3"]; /* أصوات انصلحت: تنمسح من المحفوظ حتى تنزل النسخة الجديدة */
self.addEventListener('install', e => { e.waitUntil(caches.open(SHELL).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k))))
  .then(() => caches.open(AUD)).then(c => c.keys().then(keys => Promise.all(keys.filter(k => FIXED.includes(k.url.split('/').pop().replace('.mp3', '').split('?')[0])).map(k => c.delete(k)))))
  .then(() => self.clients.claim())); });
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
