/* ═══════════ 🧱 قالب الجملة · STPVO ═══════════
   لوحة القالب الثابت: الفاعل · الزمان · المكان · الفعل · المفعول به.
   تختار الفعل ← تنزل جملة كاملة ← تلبّسها قالب ذهبي ← تضيف المكان والزمان ← أداة السؤال.
   كل خانة تتصفّى حسب اللي على يسارها والفعل، فالجملة دائماً صحيحة وكاملة.
   الترجمة عراقية مثل باقي التطبيق. التقدّم بـ S.stp ولا يمس خطة الـ٤٢ يوماً. */
(function () {
'use strict';
if (typeof V === 'undefined') return;
try { if (typeof TABS !== 'undefined' && !TABS.some(x => x[0] === 'stpvo')) TABS.push(['stpvo', '🧱', 'قالب الجملة']); } catch (e) {}

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ard = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const today = () => new Date().toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const tst = m => { try { toast(m); } catch (e) {} };
const $q = s => document.querySelector(s);

let D = null; const M = {};
let ldD = false;
const loadD = () => { if (ldD) return; ldD = true; fetch('bk/stpvo.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { D = d; idx(); ready(); if (S.tab === 'stpvo') render(); }).catch(() => { ldD = false; }); fetch('bk/stpvo_nb.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { NB = d; ready(); if (S.tab === 'stpvo') render(); }).catch(() => {}); };
function idx() {
  const map = a => { const o = {}; a.forEach(x => o[x.id] = x); return o; };
  M.v = map(D.verbs); M.o = map(D.obj); M.p = map(D.places); M.t = map(D.times); M.s = map(D.subj.concat(D.things));
  M.tp = map(D.tpl); M.q = map(D.qs); M.op = map(D.op); M.fp = map(D.fp);
  D.verbs.forEach((v, i) => v.rank = i + 1);
}

/* ── الحالة ── */
const BLANK = () => ({ s: 'wo', t: null, p: null, v: null, o: null, tp: 'base', q: null, op: null, fp: null });
const ST = () => { const s = S.stp = S.stp || {}; s.cur = s.cur || BLANK(); s.m = s.m || {}; s.mode = s.mode || 'build'; s.hz = !!s.hz; s.cnt = s.cnt || 0; return s; };
const UI = { sheet: null, qslot: null, anim: null, find: '', res: null, bad: null, hide: 0, nbo: new Set(['rules']), nbv: null, saved: null };
const cur = () => { const s = ST(); return s.mode === 'ch' ? (s.cc = s.cc || Object.assign(BLANK(), { s: null })) : s.cur; };
const clone = o => Object.assign({}, o);

/* ── قواعد الصحّة (الفلترة من اليسار لليمين) ── */
const IMPT = new Set(['bie', 'qing', 'yiqi', 'yixia', 'bangwo', 'xian']);
const K_TPL = { cop: ['base', 'bu'], loc: ['base', 'bu', 'yinggai', 'dei'], poss: ['base', 'mei'], thing: ['le', 'mei', 'kuai', 'yijing'], wx: ['base', 'le', 'bu', 'mei', 'kuai', 'yao', 'hui', 'zhengzai'] };
const LEOK = new Set(['tingjian', 'kanjian', 'shengbing']);
const NOBU = new Set(['tingjian', 'kanjian', 'shoudao', 'diu', 'wang']);
function tplOK(v, tp) {
  if (K_TPL[v.k]) return K_TPL[v.k].includes(tp);
  if (v.nomod) return ['base', 'bu', 'mei'].includes(tp);
  if (v.st) {
    const leOK = v.lek || v.leV || LEOK.has(v.id);
    const ok = ['base'].concat(NOBU.has(v.id) ? [] : ['bu'], leOK ? ['le', 'yijing'] : [], leOK && v.id !== 'zhidao' ? ['mei', 'haimei'] : [],
      v.leV ? ['bie'] : [], ['zhidao', 'renshi'].includes(v.id) ? ['xiang'] : [], v.id === 'zhidao' ? ['yinggai'] : []);
    if (v.leV && tp === 'base') return false;
    return ok.includes(tp);
  }
  if (v.noimp && ['bie', 'qing', 'bangwo', 'yixia', 'yiqi', 'xian'].includes(tp)) return false;
  if (tp === 'kuai' && !v.kq) return false;
  if (tp === 'yixia' && !v.yx) return false;
  if (tp === 'guo' && !v.guo) return false;
  if (tp === 'wan' && v.ms === undefined) return false;
  if (tp === 'bangwo' && v.nobang) return false;
  if (tp === 'qing' && v.noqing) return false;
  return true;
}
const grp = c => c ? c[0] : '';
function objOK(v, st, O, S_, qs) {
  if (['loc', 'thing', 'wx'].includes(v.k)) return !O;
  if (v.vo && !v.pre) return !O;
  if (qs === 'o' || qs === 'v') return true;
  if (!O) return !v.oc || v.od == null || !!v.pre;
  if (!v.oc || !v.oc.includes(O.c)) return false;
  if (v.osub && O.c === 'ppe' && !v.osub.includes(O.sub)) return false;
  if (v.oids && !v.oids.includes(O.id)) return false;
  if (O.sfx) {
    const sp = S_ ? S_.p : (st.tp === 'yiqi' ? '1p' : IMPT.has(st.tp) ? '2s' : '');
    if (sp && (S_ ? S_.pron : true) && grp(O.sfx) === grp(sp) && grp(sp) !== '3') return false;
    if (st.tp === 'bangwo' && O.sfx[0] === '1') return false;
  }
  if (S_ && !S_.pron && O.c === 'person' && O.zh === S_.zh) return false;
  if (O.id === 'yisi' && (!S_ ? IMPT.has(st.tp) : S_.p[0] === '2')) return false;
  return true;
}
function placeOK(v, st, P, qs) {
  if (['cop', 'poss', 'thing', 'wx'].includes(v.k)) return !P && qs !== 'p';
  if (qs === 'p') return true;
  if (!P) return !v.pa;
  if (v.mv) {
    const d = v.dest;
    if (d === 'up') return !!P.up; if (d === 'down') return !!P.down || P.id === 'zuantai';
    if (d === 'back') return !!P.back; if (d === 'in') return !!P.inn;
    return P.dest !== false;
  }
  if (v.id === 'zhu' && !['sleep', 'home', 'city'].some(t => P.tg.includes(t))) return false;
  if (st.q === 'zenme' && !v.pa) return false;
  if (!v.pa && (v.noP || v.nomod || (v.st && !['diu', 'kanjian'].includes(v.id)))) return false;
  return true;
}
const OKT = { p: ['base', 'mei', 'le', 'xiang', 'guo', 'wan', 'yijing', 'bangwo'],
  f: ['base', 'yao', 'xiang', 'keyima', 'nengma', 'hui', 'yinggai', 'dei', 'bu', 'bie', 'qing', 'bangwo', 'yixia', 'yiqi', 'xian', 'keyi'],
  h: ['base', 'bu', 'yao', 'xiang', 'hui', 'yinggai', 'dei', 'bie', 'keyi', 'qing'] };
function timeOK(v, st, T, tp, qs) {
  if (qs === 't') T = null;
  if (v.k === 'cop') return !T;
  if (!T) return true;
  if (v.k === 'loc' || v.k === 'poss') return true;
  if (v.st) { if (['le', 'mei', 'yijing', 'haimei'].includes(tp)) return T.tn !== 'f' && T.tn !== 'h'; return T.tn === 'h' || T.id === 'xz' || T.id === 'jt'; }
  if (tp === 'mashang') return false;
  if (tp === 'zhengzai') return T.id === 'xz';
  return OKT[T.tn] ? OKT[T.tn].includes(tp) : true;
}
const THINGY = ['tool', 'ppe', 'thing', 'equip', 'vehicle', 'doc', 'food', 'drink', 'wear', 'media', 'power', 'door'];
function qOK(v, st, q, tp, S_) {
  if (tp === 'keyima' || tp === 'nengma') return false;
  const id = q.id, k = v.k;
  if (IMPT.has(tp)) return ['haoma', 'xingma'].includes(id) && tp !== 'bie' && tp !== 'qing';
  switch (q.slot) {
    case 'all':
      if (id === 'ma') return true;
      if (id === 'ab') return !v.noab && k !== 'thing' && (tp === 'base' || (['yao', 'xiang', 'hui', 'yinggai', 'keyi'].includes(tp) && (k === 'v' || k === 'wx')));
      if (id === 'lemei') return tp === 'le';
      if (id === 'shiba') return ['base', 'le', 'yijing', 'hui', 'yinggai', 'dei', 'bu', 'mei'].includes(tp);
      return ['base', 'yao'].includes(tp) && k === 'v' && !v.st && (!S_ || ['1p', '2s', '2p', '1s'].includes(S_.p));
    case 's': return id === 'shei' ? ['v', 'cop', 'loc', 'poss'].includes(k) : k === 'thing';
    case 't': return ['v', 'loc', 'poss', 'wx'].includes(k) && !v.st && v.id !== 'zhu' && !['le', 'yijing', 'haimei', 'zhengzai', 'kuai', 'mashang', 'mei', 'guo', 'wan'].includes(tp);
    case 'p': if (k === 'loc') return true; if (k !== 'v' || v.st || v.nomod || v.noP) return false; return !['kuai', 'wan', 'yijing', 'haimei', 'zhengzai'].includes(tp);
    case 'o': {
      if (k === 'cop') return id === 'shei_o';
      if (!['base', 'yao', 'xiang', 'le', 'keyi', 'yinggai', 'dei', 'zhengzai', 'hui', 'guo'].includes(tp)) return false;
      const cats = v.oc || []; if (!cats.length || (v.vo && !v.pre)) return false;
      if (id === 'shei_o') return cats.includes('person');
      const th = cats.filter(c => !['person', 'dir', 'speak', 'clause', 'give', 'teach', 'role', 'mean'].includes(c));
      if (!th.length) return false;
      if ((v.st || k === 'poss') && (id === 'nage')) return false;
      if (tp === 'zhengzai' && id !== 'shenme') return false;
      if (v.st && id !== 'shenme') return false;
      if (id === 'nage' || id === 'jige') return th.some(c => THINGY.includes(c));
      if (id === 'duoshao') return th.some(c => ['money', 'food', 'drink', 'fluid', 'thing', 'tool', 'have'].includes(c));
      return true;
    }
    case 'v': return k === 'v' && ['base', 'yao', 'xiang', 'zhengzai', 'le', 'dei', 'yinggai', 'keyi'].includes(tp);
    case 'how': return k === 'v' && !v.st && ['base', 'yao', 'xiang', 'yinggai', 'dei', 'keyi'].includes(tp);
    case 'why': return ['v', 'loc', 'poss', 'thing'].includes(k) && tp !== 'zhengzai';
  }
  return false;
}
function fpOK(fp, tp, q, v) {
  const qid = q && q.id, wh = q && q.slot !== 'all';
  if (tp === 'keyima' || tp === 'nengma') return false;
  if (['ma', 'shiba', 'haoma', 'xingma'].includes(qid)) return false;
  const busy = ['yiqi', 'zhengzai', 'haimei', 'qing'].includes(tp);
  switch (fp) {
    case 'a': return !busy;
    case 'ba': case 'ma2': case 'ha': return !q && !busy;
    case 'ne': return !!(wh || qid === 'ab' || qid === 'lemei');
    case 'la': return !q && ['le', 'yijing', 'kuai'].includes(tp) && !(v.leV);
    case 'bei': return !q && ['base', 'xian', 'dei', 'keyi'].includes(tp);
  }
  return true;
}
function valid(st) {
  const v = M.v[st.v]; if (!v) return false;
  const tp = st.tp || 'base', q = st.q ? M.q[st.q] : null, qs = q ? q.slot : null;
  const S_ = st.s ? M.s[st.s] : null, T = st.t ? M.t[st.t] : null, P = st.p ? M.p[st.p] : null, O = st.o ? M.o[st.o] : null;
  if ((st.s && !S_) || (st.t && !T) || (st.p && !P) || (st.o && !O) || (st.q && !q) || !M.tp[tp]) return false;
  if (!tplOK(v, tp)) return false;
  if (v.k === 'wx') { if (S_ || qs === 's') return false; }
  else if (v.k === 'thing') { if (qs === 's') { if (st.q !== 'shenme_s') return false; } else if (!S_ || !S_.thing) return false; }
  else { if (S_ && S_.thing) return false; if (!S_ && qs !== 's' && !IMPT.has(tp)) return false; if (st.q === 'shenme_s') return false; }
  if ((tp === 'bie' || tp === 'qing') && S_ && !['ni', 'nimen'].includes(S_.id)) return false;
  if (tp === 'yiqi' && S_ && !['women', 'dajia'].includes(S_.id)) return false;
  if (tp === 'bangwo' && S_ && (S_.p === '1s' || S_.p === '1p')) return false;
  if (!objOK(v, st, O, S_, qs)) return false;
  if (!placeOK(v, st, P, qs)) return false;
  if (!timeOK(v, st, T, tp, qs)) return false;
  if (q && !qOK(v, st, q, tp, S_)) return false;
  if (tp === 'zhengzai' && v.nozz) return false;
  if (tp === 'hui' && v.k === 'v' && !v.hui && !(T && T.tn === 'f')) return false;
  if (st.fp && !fpOK(st.fp, tp, q, v)) return false;
  return true;
}
/* إصلاح ذكي: لو اختيارك ما يركب ويا الباقي، أغيّر أقل شي ممكن */
const NAMES = { fp: 'النكهة', op: 'الافتتاحية', q: 'السؤال', tp: 'القالب', o: 'المفعول', p: 'المكان', t: 'الزمان', s: 'الفاعل' };
function defS(v) { return v.k === 'wx' ? null : v.k === 'thing' ? 'th_fdj' : 'wo'; }
function repair(st, keep) {
  if (valid(st)) return { st, ch: [] };
  const v = M.v[st.v]; if (!v) return null;
  const steps = [['fp', null], ['q', null], ['tp', 'base'], ['o', v.od || null], ['o', null], ['p', v.pd || null], ['p', null], ['t', null], ['s', defS(v)], ['s', 'ni'], ['s', null], ['tp', 'le']];
  const ok = steps.filter(s => s[0] !== keep && !(keep === 'v' && false));
  for (const [f, val] of ok) { if (st[f] === val) continue; const t = clone(st); t[f] = val; if (valid(t)) return { st: t, ch: [f] }; }
  let t = clone(st); const ch = [];
  for (const [f, val] of ok) { if (t[f] === val) continue; t[f] = val; ch.push(f); if (valid(t)) return { st: t, ch: [...new Set(ch)] }; }
  return null;
}
function trialVerb(st, id) {
  const v = M.v[id], t = clone(st); t.v = id;
  if (v.k === 'wx') t.s = null; else if (v.k === 'thing') { if (!t.s || !M.s[t.s] || !M.s[t.s].thing) t.s = 'th_fdj'; }
  else if (!t.s || (M.s[t.s] && M.s[t.s].thing)) t.s = 'wo';
  const O = t.o && M.o[t.o]; if (!O || !(v.oc || []).includes(O.c)) t.o = v.od || null;
  const P = t.p && M.p[t.p];
  if (v.mv || v.pa || v.k === 'loc') { if (!P || !placeOK(v, t, P, null)) t.p = v.pd || null; }
  else if (['cop', 'poss', 'thing', 'wx'].includes(v.k)) t.p = null;
  if (v.k === 'thing' && !['le', 'mei', 'kuai', 'yijing'].includes(t.tp)) t.tp = 'le';
  return repair(t, 'v');
}

/* ── تركيب الجملة الصينية ── */
const MODZ = { yao: ['要', 'yào'], xiang: ['想', 'xiǎng'], keyima: ['可以', 'kěyǐ'], keyi: ['可以', 'kěyǐ'], nengma: ['能', 'néng'], hui: ['会', 'huì'],
  yinggai: ['应该', 'yīnggāi'], dei: ['得', 'děi'], bu: ['不', 'bù'], mei: ['没', 'méi'], bie: ['别', 'bié'], zhengzai: ['正在', 'zhèngzài'],
  yijing: ['已经', 'yǐjīng'], haimei: ['还没', 'hái méi'], mashang: ['马上', 'mǎshàng'], kuai: ['快', 'kuài'], yiqi: ['一起', 'yìqǐ'], xian: ['先', 'xiān'] };
const MODAB = { yao: ['要不要', 'yào bu yào'], xiang: ['想不想', 'xiǎng bu xiǎng'], hui: ['会不会', 'huì bu huì'], yinggai: ['应不应该', 'yīng bu yīnggāi'], keyi: ['可不可以', 'kě bu kěyǐ'] };
const TONE = { 'ā': 1, 'ē': 1, 'ī': 1, 'ō': 1, 'ū': 1, 'ǖ': 1, 'á': 2, 'é': 2, 'í': 2, 'ó': 2, 'ú': 2, 'ǘ': 2, 'ǎ': 3, 'ě': 3, 'ǐ': 3, 'ǒ': 3, 'ǔ': 3, 'ǚ': 3, 'à': 4, 'è': 4, 'ì': 4, 'ò': 4, 'ù': 4, 'ǜ': 4 };
const tone1 = py => { const w = String(py || '').split(/\s+/)[0]; const m = w.match(/[āēīōūǖáéíóúǘǎěǐǒǔǚàèìòùǜ]/); return m ? TONE[m[0]] : 0; };
function parts(st) {
  const v = M.v[st.v], tp = st.tp || 'base', q = st.q ? M.q[st.q] : null, qs = q && q.slot;
  return { v, tp, q, qs, S_: st.s ? M.s[st.s] : null, T: st.t && qs !== 't' ? M.t[st.t] : null, P: st.p && qs !== 'p' ? M.p[st.p] : null,
    O: st.o && qs !== 'o' && qs !== 'v' ? M.o[st.o] : null };
}
function zhTokens(st) {
  const { v, tp, q, qs, S_, T, P, O } = parts(st);
  const tk = [], A = (zh, py, r, x) => tk.push(Object.assign({ zh, py, r }, x || {}));
  const ab = st.q === 'ab', placeQ = qs === 'p', objQ = qs === 'o';
  if (st.op) { const o = M.op[st.op]; A(o.zh, o.py, 'f'); }
  if (tp === 'qing') A('请', 'qǐng', 'g');
  if (qs === 's') A(q.zh, q.py, 'q'); else if (S_) A(S_.zh, S_.py, 's');
  if (st.q === 'weishenme') A(q.zh, q.py, 'q');
  if (qs === 't') A(q.zh, q.py, 'q'); else if (T) A(T.zh, T.py, 't');
  if (MODZ[tp]) { if (ab && MODAB[tp]) A(MODAB[tp][0], MODAB[tp][1], 'g'); else A(MODZ[tp][0], MODZ[tp][1], 'g', { neg: tp === 'bu' }); }
  const staticP = v.k === 'v' && !v.mv && !v.pa;
  if (staticP && (P || placeQ)) { if (tp !== 'zhengzai') A('在', 'zài', 'p'); placeQ ? A(q.zh, q.py, 'q') : A(P.zh, P.py, 'p'); }
  if (tp === 'bangwo') A('帮我', 'bāng wǒ', 'g');
  if (st.q === 'zenme') A(q.zh, q.py, 'q');
  if (qs === 'v') A(q.zh, q.py, 'q');
  else {
    let objDone = false;
    if (v.pre && (O || objQ)) { A(v.pre, v.pre === '给' ? 'gěi' : 'xiàng', 'o'); objQ ? A(q.zh, q.py, 'q') : A(O.zh, O.py, 'o'); objDone = true; }
    else if (O && O.pre) { A(O.zh, O.py, 'o'); objDone = true; }
    else if (v.pa && (O || objQ)) { A('把', 'bǎ', 'o'); objQ ? A(q.zh, q.py, 'q') : A(O.zh, O.py, 'o'); objDone = true; }
    let vz = v.zh, vp = v.py;
    if (v.k === 'loc') { vz = '在'; vp = 'zài'; }
    if (v.zh0 && !P && !placeQ) { vz = v.zh0; vp = v.py0; }
    if (ab && tp === 'base') { if (v.k === 'poss') { vz = '有没有'; vp = 'yǒu méiyǒu'; } else if (v.ab) { vz = v.ab; vp = v.abpy; } }
    A(vz, vp, 'v');
    if (tp === 'yixia') A('一下', 'yíxià', 'g');
    if (tp === 'guo') A('过', 'guo', 'g');
    if (tp === 'wan') A('完', 'wán', 'g');
    const leV = v.leV && ['le', 'yijing'].includes(tp);
    if (leV && (O || objQ) && !objDone) A('了', 'le', 'g', { fin: 1 });
    if (v.k === 'loc') { if (placeQ) A(q.zh, q.py, 'q'); else if (P) A(P.zh, P.py, 'p'); }
    else if (v.mv && (P || placeQ)) { placeQ ? A(q.zh, q.py, 'q') : A(P.zm || P.zh, P.pym || P.py, 'p'); }
    if (!objDone && v.k !== 'loc') { if (objQ) A(q.zh, q.py, 'q'); else if (O) A(O.zh, O.py, 'o'); }
    if (v.pa && (P || placeQ)) { A('在', 'zài', 'p'); placeQ ? A(q.zh, q.py, 'q') : A(P.zh, P.py, 'p'); }
    if (leV && (!(O || objQ) || objDone)) A('了', 'le', 'g', { fin: 1 });
  }
  const leV = v.leV && ['le', 'yijing'].includes(tp);
  if (['le', 'yijing', 'kuai', 'wan'].includes(tp) && !leV) A('了', 'le', 'g', { fin: 1 });
  if ((tp === 'zhengzai' || tp === 'haimei') && st.q !== 'ma') A('呢', 'ne', 'g');
  if (tp === 'yiqi') A('吧', 'ba', 'g');
  if (tp === 'keyima' || tp === 'nengma') A('吗', 'ma', 'g');
  if (st.q === 'ma') A('吗', 'ma', 'q');
  if (st.q === 'lemei') { const L = tk.filter(t => t.fin).pop(); if (L) { L.zh = '了没有'; L.py = 'le méiyǒu'; L.r = 'q'; } }
  if (['shiba', 'haoma', 'xingma'].includes(st.q)) A(q.zh, q.py, 'q', { comma: 1 });
  if (st.fp) { if (st.fp === 'la') { const L = tk.filter(t => t.fin).pop(); if (L) { L.zh = '啦'; L.py = 'la'; L.r = 'f'; } } else { const f = M.fp[st.fp]; A(f.zh, f.py, 'f'); } }
  const isQ = !!q || tp === 'keyima' || tp === 'nengma';
  A(isQ ? '？' : (tp === 'bie' || (v.id === 'xiaoxin' && !S_)) ? '！' : '。', '', 'x', { punct: 1 });
  for (let i = 0; i < tk.length; i++) if (tk[i].neg) { const nx = tk[i + 1]; tk[i].py = nx && tone1(nx.py) === 4 ? 'bú' : 'bù'; tk[i].sandhi = tk[i].py === 'bú'; }
  return tk;
}
const zhStr = tk => tk.map(t => t.zh).join('');
const PUN = { '。': '.', '？': '?', '！': '!' };
function pyHTML(tk, plain) {
  let out = '', first = true, ti = 0;
  tk.forEach(t => {
    if (t.punct) { out = out.replace(/\s+$/, '') + (PUN[t.zh] || ''); return; }
    if (t.comma) { out = out.replace(/\s+$/, '') + (plain ? ', ' : '<span class="stp-pc">,</span> '); }
    let py = t.py;
    if (first) { py = py.replace(/[A-Za-zĀ-ɏǖǘǚǜ]/, c => c.toUpperCase()); first = false; }
    out += (plain ? py : '<span data-ti="' + (ti++) + '" class="stp-t r-' + t.r + (t.sandhi ? ' sd' : '') + '">' + esc(py) + '</span>') + ' ';
  });
  return out.trim();
}
const zhHTML = tk => tk.map(t => t.punct ? esc(t.zh) : '<span class="stp-t r-' + t.r + '">' + esc(t.zh) + '</span>').join('');

/* ── الترجمة العراقية ── */
const SFX = { '1s': 'ني', '2s': 'ك', '3m': 'ه', '3f': 'ها', '1p': 'نا', '2p': 'كم', '3p': 'هم' };
const POS = { '1s': 'ي', '2s': 'ك', '3m': 'ه', '3f': 'ها', '1p': 'نا', '2p': 'كم', '3p': 'هم' };
const PRON = { '1s': 'آني', '2s': 'انت', '3m': 'هو', '3f': 'هي', '1p': 'احنا', '2p': 'انتو', '3p': 'همه' };
const PP = { 'على': { '1s': 'عليّ', '2s': 'عليك', '3m': 'عليه', '3f': 'عليها', '1p': 'علينا', '2p': 'عليكم', '3p': 'عليهم' },
  'لـ': { '1s': 'إلي', '2s': 'إلك', '3m': 'إله', '3f': 'إلها', '1p': 'إلنا', '2p': 'إلكم', '3p': 'إلهم' },
  'من': { '1s': 'مني', '2s': 'منك', '3m': 'منه', '3f': 'منها', '1p': 'منا', '2p': 'منكم', '3p': 'منهم' },
  'بـ': { '1s': 'بيّ', '2s': 'بيك', '3m': 'بيه', '3f': 'بيها', '1p': 'بينا', '2p': 'بيكم', '3p': 'بيهم' } };
const FF = s => { const a = s.split('|'); return { pr: a[0], pr1: a[1], pa: a[2], pa1: a[3], im: a[4] || '' }; };
const F_REED = FF('يريد|أريد|راد|ردت|'), F_GDR = FF('يگدر|أگدر|گدر|گدرت|'), F_SAED = FF('يساعد|أساعد|ساعد|ساعدت|ساعد'),
  F_ARF = FF('يعرف|أعرف|عرف|عرفت|'), F_KHLS = FF('يخلّص|أخلّص|خلّص|خلّصت|خلّص'), F_KUN = FF('يكون|أكون|چان|چنت|كون'), F_SAWI = FF('يسوّي|أسوّي|سوّى|سوّيت|سوّي');
const plur = st => /[يىو]$/.test(st) ? st.slice(0, -1) + 'ون' : st + 'ون';
function pres(f, p) {
  const st = f.pr.slice(1);
  switch (p) { case '1s': return f.pr1 || 'أ' + st; case '2s': case '3f': return 'ت' + st; case '3m': return f.pr; case '1p': return 'ن' + st; case '2p': return 'ت' + plur(st); default: return 'ي' + plur(st); }
}
function past(f, p) {
  const pa = f.pa, pa1 = f.pa1 || pa + 'ت', cut = /[ىيا]$/.test(pa) ? pa.slice(0, -1) : pa;
  if (pa1 === 'چنت' && p === '1p') return 'چنا';
  switch (p) { case '1s': case '2s': return pa1; case '3m': return pa; case '3f': return cut + 'ت'; case '1p': return pa1.replace(/ت$/, '') + 'نا'; case '2p': return pa1 + 'وا'; default: return cut + 'وا'; }
}
function imp(f, p) { const im = f.im; if (!im) return pres(f, p === '2p' ? '2p' : '2s'); return p === '2p' ? (/[يى]$/.test(im) ? im.slice(0, -1) : im) + 'وا' : im; }
function att(w, code, noun) {
  const s = noun ? POS[code] : SFX[code];
  if (/وا$/.test(w)) w = w.slice(0, -1); else if (/ى$/.test(w)) w = w.slice(0, -1) + 'ا'; else if (/ة$/.test(w)) w = w.slice(0, -1) + 'ت';
  return w + s;
}
function prepN(pp, n) { if (!pp || !n) return n || ''; if (pp === 'لـ') return /^ال/.test(n) ? 'لل' + n.slice(2) : 'ل' + n; if (pp === 'بـ') return 'ب' + n; return pp + ' ' + n; }
function fv(v, O) { const o = v.ov && O && v.ov[O.c]; return (o && o.f) || v.f; }
function objAr(v, O) {
  if (!O) return { sfx: null, txt: '' };
  const ap = v.ap || '';
  if (O.sfx) { if (ap) return { sfx: null, txt: PP[ap][O.sfx] + (O.ar ? ' ' + O.ar : '') }; return { sfx: O.sfx, txt: O.ar || '' }; }
  let n = O.ar; if (v.indef || v.k === 'poss') n = n.replace(/^ال/, '');
  if (v.id === 'chi' && O.id === 'fan') n = '';
  return { sfx: null, txt: ap ? prepN(ap, n) : n };
}
function roleAr(O, p) { return p === '3f' ? O.f : ['1p', '2p', '3p'].includes(p) ? O.pl : O.ar; }
const mawjud = p => p === '3f' ? 'موجودة' : ['1p', '2p', '3p'].includes(p) ? 'موجودين' : 'موجود';
const INVITE = new Set(['zuo2', 'jin', 'lai', 'he', 'chi', 'guolai']);
function arOf(st) {
  const { v, tp, q, qs, S_, T, P, O } = parts(st);
  if (!v) return '';
  const p = qs === 's' ? '3m' : v.k === 'wx' ? v.sub.p : S_ ? S_.p : (tp === 'yiqi' ? '1p' : '2s');
  const tn = T ? T.tn : 'n';
  const vv = qs === 'v' ? { f: F_SAWI, k: 'v' } : v;
  const inSitu = qs === 'o' && q.id !== 'shenme' && v.k !== 'cop';
  const qc = (v.oc || []).find(c => (q && q.id === 'shei_o') ? c === 'person' : c !== 'person') || 'q';
  const Oe = inSitu ? { ar: q.ar, c: qc, id: 'q' } : O;
  const f = qs === 'v' ? F_SAWI : fv(v, Oe || (qs === 'o' ? { c: qc } : null));
  const VP = (mode, pp) => {
    let w = mode === 'pa' ? past(f, pp) : mode === 'im' ? imp(f, pp) : pres(f, pp);
    if (qs === 'v') return w;
    const o = objAr(v, Oe); if (o.sfx) w = att(w, o.sfx);
    const out = [w];
    if (v.tail && v.tail.indexOf('own:') === 0) out.push(v.tail.slice(4) + POS[pp]);
    if (v.voAr) out.push(v.voAr);
    if (o.txt) out.push(o.txt);
    if (v.tail === 'wy') out.push('ويا' + POS[pp]);
    return out.join(' ');
  };
  let placeAr = '';
  if (P) {
    if (v.mv) { let pp = v.mv; if (pp !== 'من') { if (P.mp === '') pp = ''; else if (P.mp && v.dest === 'up') pp = P.mp; } placeAr = prepN(pp, P.ar); }
    else placeAr = prepN(P.pp, P.ar);
  }
  const timeAr = T ? T.ar : '';
  let pred = '', subjFront = true, qPre = '', qPost = '', endW = '';
  if (v.k === 'cop') {
    const role = O ? roleAr(O, p) : '';
    pred = qs === 's' ? '' : tp === 'bu' ? 'مو ' + role : role;
  } else if (v.k === 'loc') {
    const where = placeAr || (qs === 'p' ? '' : mawjud(p));
    if (tp === 'bu') pred = tn === 'f' ? 'ما راح ' + pres(F_KUN, p) + ' ' + where : 'مو ' + where;
    else if (tp === 'yinggai' || tp === 'dei') pred = (tp === 'dei' ? 'لازم ' : 'المفروض ') + pres(F_KUN, p) + ' ' + where;
    else pred = tn === 'p' ? past(F_KUN, p) + ' ' + where : tn === 'f' ? 'راح ' + pres(F_KUN, p) + ' ' + where : where;
    placeAr = '';
  } else if (v.k === 'poss') {
    const have = 'عند' + POS[p], o = objAr(v, Oe).txt;
    const base = tn === 'p' ? 'چان ' + have : tn === 'f' ? 'راح يكون ' + have : have;
    pred = (tp === 'mei' ? 'ما ' : '') + base + (o ? ' ' + o : '');
    if (S_ && S_.pron) subjFront = false;
  } else {
    switch (tp) {
      case 'base': pred = tn === 'p' ? VP('pa', p) : tn === 'f' ? 'راح ' + VP('pr', p) : VP('pr', p); break;
      case 'yao': pred = 'راح ' + VP('pr', p); break;
      case 'xiang': pred = (tn === 'p' ? past(F_REED, p) : pres(F_REED, p)) + ' ' + VP('pr', p); break;
      case 'keyima': case 'keyi': pred = 'ممكن ' + VP('pr', p); break;
      case 'nengma': pred = pres(F_GDR, p) + ' ' + VP('pr', p); break;
      case 'bu': pred = (tn === 'f' ? 'ما راح ' : 'ما ') + VP('pr', p); break;
      case 'mei': pred = 'ما ' + VP('pa', p); break;
      case 'le': pred = VP('pa', p); break;
      case 'zhengzai': pred = 'دا ' + VP('pr', p); break;
      case 'bie': pred = 'لا ' + VP('pr', p === '2p' ? '2p' : '2s'); subjFront = false; break;
      case 'bangwo':
        if (!S_ || ['2s', '2p'].includes(p)) { pred = att(imp(F_SAED, p === '2p' ? '2p' : '2s'), '1s') + ' ' + VP('pr', '1s'); subjFront = false; }
        else pred = att(tn === 'p' ? past(F_SAED, p) : pres(F_SAED, p), '1s') + ' ' + VP('pr', '1s');
        break;
      case 'yixia':
        if (p === '1s') pred = 'خليني ' + VP('pr', '1s');
        else if (p === '1p') pred = 'خلينا ' + VP('pr', '1p');
        else if (!S_ || ['2s', '2p'].includes(p)) { pred = VP('im', p === '2p' ? '2p' : '2s'); endW = 'لحظة'; }
        else { pred = VP('pr', p); endW = 'شوية'; }
        if (p === '1s' || p === '1p' || !S_ || ['2s', '2p'].includes(p)) subjFront = false;
        break;
      case 'yijing': pred = VP('pa', p); endW = 'خلص'; break;
      case 'haimei': pred = 'بعد ما ' + VP('pa', p); break;
      case 'qing': pred = (INVITE.has(v.id) ? 'تفضّل ' : p === '2p' ? 'من فضلكم ' : 'من فضلك ') + VP('im', p === '2p' ? '2p' : '2s'); subjFront = false; break;
      case 'mashang': pred = 'هسه ' + VP('pr', p); break;
      case 'hui': pred = (v.k === 'wx' || tn === 'f') ? 'راح ' + VP('pr', p) : pres(F_ARF, p) + ' ' + VP('pr', p); break;
      case 'yinggai': pred = 'المفروض ' + VP('pr', p); break;
      case 'dei': pred = 'لازم ' + VP('pr', p); break;
      case 'kuai': pred = 'قريب ' + VP('pr', p); break;
      case 'wan': {
        const o = objAr(v, O), ms = (v.ov && O && v.ov[O.c] && v.ov[O.c].ms !== undefined) ? v.ov[O.c].ms : v.ms;
        pred = [past(F_KHLS, p), o.sfx && ms ? att(ms, o.sfx, true) : ms, v.voAr, o.txt].filter(Boolean).join(' ');
        break;
      }
      case 'guo': pred = 'سبق و' + VP('pa', p); break;
      case 'yiqi': pred = 'يلا ' + VP('pr', '1p'); endW = 'سوية'; subjFront = false; break;
      case 'xian':
        if (!S_ || (S_.pron && ['2s', '2p'].includes(p))) { pred = VP('im', p === '2p' ? '2p' : '2s'); subjFront = false; }
        else pred = VP('pr', p);
        endW = 'بالأول';
        break;
      default: pred = VP('pr', p);
    }
  }
  // الفاعل
  let subj = '';
  if (qs === 's') subj = v.k === 'cop' && O ? q.ar + ' ' + (/^ال| /.test(O.ar) ? O.ar : 'ال' + O.ar) : q.ar;
  else if (v.k === 'wx') subj = v.sub.ar;
  else if (S_) subj = S_.pron ? PRON[S_.p] : S_.ar;
  const isQ = !!q || tp === 'keyima' || tp === 'nengma';
  const pronSubj = S_ && S_.pron && qs !== 's';
  if (isQ && pronSubj && !['cop', 'loc'].includes(v.k) && !(q && q.id === 'shiba')) subjFront = false;
  if (!subjFront && qs !== 's') subj = '';
  // السؤال
  let words;
  if (q && q.slot !== 'all' && q.slot !== 's' && !inSitu) {
    if (q.slot === 'p' && v.k === 'loc' && tp === 'base' && tn === 'n' && !T) {
      words = [pronSubj ? 'وين' + POS[p] : 'وين' + (subj ? ' ' + subj : '')];
    } else {
      const pre = q.slot === 'p' ? 'وين' : q.slot === 'how' ? 'شلون' : q.slot === 'why' ? 'ليش' : q.slot === 'v' ? 'شنو' : q.ar;
      const sj = pronSubj && !['cop', 'loc'].includes(v.k) ? '' : subj;
      words = [pre, sj, pred, q.slot === 'p' ? '' : placeAr, timeAr, endW];
      if (v.k === 'cop' && q.id === 'shei_o') words = ['منو', subj];
    }
  } else if (v.k === 'wx') words = [timeAr, subj, pred];
  else words = [subj, timeAr, pred, placeAr, endW];
  if (st.q === 'ab') qPost = ' لو لا';
  if (st.q === 'lemei') qPost = ' لو بعد';
  if (st.q === 'shiba') qPost = '، صح';
  if (st.q === 'haoma') qPost = '، زين';
  if (st.q === 'xingma') qPost = '، يصير';
  if (st.fp === 'ba' && !q) { if (p === '1p' && tp === 'base') { words = words.map(w => w === PRON['1p'] ? '' : w); qPre = 'يلا '; } else if (['le', 'yijing'].includes(tp)) qPre = 'أظن '; }
  let s = (st.op ? M.op[st.op].ar + ' ' : '') + qPre + words.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim() + qPost;
  s = s.replace(/\s+([،؟!.])/g, '$1');
  return s + (isQ ? '؟' : (tp === 'bie' || (v.id === 'xiaoxin' && !S_)) ? '!' : '.');
}

/* ── تلميحات القواعد ── */
function hints(st, tk) {
  const { v, tp, P, O, qs } = parts(st), h = [];
  if (!v) return h;
  if (v.mv && (P || qs === 'p')) h.push('🧭 فعل حركة: المكان يجي <b>بعد</b> الفعل وبلا 在.');
  if (v.pa && (P || qs === 'p')) h.push('📦 ' + esc(v.zh) + ': «在 + المكان» بعد الفعل' + ((O || qs === 'o') ? '، والمفعول يتقدّم بـ <b>把</b>.' : '.'));
  if (v.pre && (O || qs === 'o')) h.push('📞 الشخص يتقدّم على الفعل بـ <b>' + esc(v.pre) + '</b>.');
  if (v.vo && !v.pre) h.push('🔗 ' + esc(v.zh) + ' فعل واسم ملزوقين، ما ياخذ مفعول ثاني.');
  if (v.k === 'loc') h.push('📍 هنا 在 هو الفعل نفسه: «موجود بـ».');
  if (v.k === 'poss') h.push('有 ينفى دائماً بـ <b>没</b> ← 没有، مو 不有.');
  if (v.k === 'cop' && tp === 'bu') h.push('是 ينفى بـ 不 ← 不是.');
  if (tk.some(t => t.sandhi)) h.push('🎵 不 قبل النغمة الرابعة تنقلب <b>bú</b>.');
  if (st.q === 'ab') h.push('❓ «V不V» سؤال بلا 吗: الفعل يتكرر والنفي بنصه.');
  if (tp === 'le' && v.leV) h.push('了 هنا لزگ بالفعل: ' + esc(v.zh) + '了.');
  return h;
}

/* ── الإتقان (تراكمي) ── */
const BOX = [0, 1, 2, 4, 7, 15];
const mk = k => { const m = ST().m; return (m[k] = m[k] || { n: 0, b: 0, d: today() }); };
const stars = k => { const x = ST().m[k]; if (!x) return ''; const n = x.b >= 5 ? 3 : x.b >= 3 ? 2 : x.b >= 1 ? 1 : 0; return n ? '<i class="stp-star">' + '★'.repeat(n) + '</i>' : (x.n ? '<i class="stp-star dim">•</i>' : ''); };
function used(st) { if (!st.v) return; mk('v:' + st.v).n++; mk('t:' + (st.tp || 'base')).n++; if (st.q) mk('q:' + st.q).n++; ST().cnt++; save(); }
function grade(st, ok) {
  ['v:' + st.v, 't:' + (st.tp || 'base')].forEach(k => { const x = mk(k); if (ok) { x.b = Math.min(5, x.b + 1); x.d = addDays(today(), BOX[x.b]); } else { x.b = 0; x.d = today(); } });
  save();
}

/* ── الخيارات لكل خانة ── */
function optsFor(slot, st) {
  const v = st.v && M.v[st.v]; let list = [];
  if (slot === 'v') return D.verbs.map(x => ({ x, r: trialVerb(st, x.id) }));
  if (!v) return [];
  if (slot === 's') list = (v.k === 'thing' ? D.things : D.subj).concat([{ id: null }]);
  else if (slot === 'o') { list = D.obj.filter(o => (v.oc || []).includes(o.c)); const od = list.find(o => o.id === v.od); if (od) list = [od].concat(list.filter(o => o !== od)); list.push({ id: null }); }
  else if (slot === 'p') {
    const tg = (v.tg || '').split(' ').filter(Boolean);
    const sc = p => tg.filter(t => p.tg.includes(t)).length;
    list = D.places.slice().sort((a, b) => sc(b) - sc(a)).concat([{ id: null }]);
  } else if (slot === 't') list = D.times.concat([{ id: null }]);
  else if (slot === 'tp') list = D.tpl;
  else if (slot === 'q') list = D.qs.concat([{ id: null }]);
  else if (slot === 'op') list = D.op.concat([{ id: null }]);
  else if (slot === 'fp') list = D.fp.concat([{ id: null }]);
  const key = slot === 'tp' ? 'tp' : slot;
  return list.map(x => { const t = clone(st); t[key] = x.id; return { x, r: repair(t, key) }; }).filter(o => o.r);
}
function apply(slot, id) {
  const st = cur(); let r;
  if (slot === 'v') r = trialVerb(st, id);
  else { const t = clone(st); t[slot] = id; r = repair(t, slot); }
  if (!r) { tst('ما يركب ويا الجملة'); return false; }
  Object.assign(st, r.st);
  if (r.ch.length) tst('عدّلت ' + r.ch.map(c => NAMES[c]).join(' و') + ' حتى تبقى الجملة صحيحة');
  UI.anim = slot === 'tp' || slot === 'q' || slot === 'op' || slot === 'fp' ? 'out' : slot; UI.res = null; UI.bad = null;
  save(); return true;
}

/* ── الواجهة ── */
const ROLE = { s: ['S', 'الفاعل', 'منو؟'], t: ['T', 'الزمان', 'شوكت؟'], p: ['P', 'المكان', 'وين؟'], v: ['V', 'الفعل', 'شيسوّي؟'], o: ['O', 'المفعول به', 'شنو؟'] };
function slotWord(st, s) {
  const { v, q, qs, S_, T, P, O } = parts(st);
  if (qs === s || (s === 'v' && qs === 'v')) return { py: q.py, zh: q.zh, ar: q.ar, q: 1 };
  if (!v && s !== 's') return null;
  if (s === 's') { if (v && v.k === 'wx') return { py: '—', zh: '', ar: v.sub.ar, dim: 1 }; return S_ ? { py: S_.py, zh: S_.zh, ar: S_.ar } : (v ? { py: '—', zh: '', ar: st.tp === 'yiqi' ? 'احنا (مفهوم)' : 'انت (مفهوم)', dim: 1 } : null); }
  if (s === 't') return T ? { py: T.py, zh: T.zh, ar: T.ar } : null;
  if (s === 'p') return P ? { py: (v.mv && P.pym) || P.py, zh: (v.mv && P.zm) || P.zh, ar: P.ar } : null;
  if (s === 'v') return { py: v.py, zh: v.zh, ar: v.ar };
  if (s === 'o') { if (O) return { py: O.py, zh: O.zh, ar: O.ar || (O.sfx ? PRON[O.sfx] : '') }; if (v.vo && !v.pre) return { py: '—', zh: '', ar: 'ملزوق بالفعل', dim: 1 }; return null; }
}
function board(st, hz) {
  const empty = !st.v, tp = M.tp[st.tp || 'base'];
  const cells = ['s', 't', 'p', 'v', 'o'].map(s => {
    const w = slotWord(st, s), r = ROLE[s], bad = UI.bad && UI.bad.has(s);
    return '<button class="stp-slot s-' + s + (w ? ' on' : '') + (w && w.q ? ' isq' : '') + (UI.anim === s ? ' drop' : '') + (bad ? ' bad' : '') + (UI.bad && !bad && w ? ' good' : '') + '" data-stx="open" data-k="' + s + '">' +
      '<b class="L">' + r[0] + '</b>' +
      '<span class="w">' + (w ? '<em' + (w.dim ? ' class="dim"' : '') + '>' + esc(w.py) + '</em>' + (hz && w.zh ? '<i>' + esc(w.zh) + '</i>' : '') : '<em class="ph">＋</em>') + '</span>' +
      '<small>' + (w && w.ar && !w.dim ? esc(w.ar) : r[1]) + '</small></button>';
  }).join('');
  return '<div class="stp-board' + (empty ? ' stp-empty' : '') + (st.tp && st.tp !== 'base' ? ' gold' : '') + '">' +
    (st.tp && st.tp !== 'base' ? '<div class="stp-frame">🏅 ' + esc(tp.zh) + ' · ' + esc(tp.ar) + '</div>' : '') +
    '<div class="stp-row">' + cells + '</div></div>';
}
function chips(st) {
  const tp = M.tp[st.tp || 'base'], q = st.q && M.q[st.q], op = st.op && M.op[st.op], fp = st.fp && M.fp[st.fp];
  const dis = !st.v ? ' disabled' : '';
  return '<div class="stp-chips">' +
    '<button class="c-tp' + (st.tp && st.tp !== 'base' ? ' on' : '') + '" data-stx="open" data-k="tp"' + dis + '><b>🏅</b><span>القالب الذهبي</span><small>' + esc(st.tp && st.tp !== 'base' ? tp.zh : 'الأساس') + stars('t:' + (st.tp || 'base')) + '</small></button>' +
    '<button class="c-q' + (q ? ' on' : '') + '" data-stx="open" data-k="q"' + dis + '><b>❓</b><span>أداة السؤال</span><small>' + esc(q ? q.zh : (st.tp === 'keyima' || st.tp === 'nengma') ? 'بالقالب' : 'بدون') + '</small></button>' +
    '<button class="c-fl' + (op || fp ? ' on' : '') + '" data-stx="open" data-k="fl"' + dis + '><b>🗣️</b><span>نكهة الكلام</span><small>' + esc([op && op.zh.replace(/[，…]/g, ''), fp && fp.zh].filter(Boolean).join(' · ') || 'بدون') + '</small></button></div>';
}
function output(st, hz, ch) {
  if (!st.v) return '';
  const tk = zhTokens(st), v = M.v[st.v], op = st.op && M.op[st.op], fp = st.fp && M.fp[st.fp], tp = M.tp[st.tp || 'base'];
  const notes = [];
  const cl = x => esc(x.py.replace(/[,…]/g, ''));
  if (op) notes.push('<bdi dir="ltr">' + cl(op) + '</bdi> · ' + esc(op.note));
  if (fp) notes.push('<bdi dir="ltr">' + cl(fp) + '</bdi> · ' + esc(fp.note));
  const hs = hints(st, tk);
  const res = UI.res ? '<div class="stp-res ' + (UI.res.s >= .8 ? 'ok' : UI.res.s >= .5 ? 'mid' : 'no') + '">' + esc(UI.res.msg) + '</div>' : '';
  return '<div class="stp-out' + (UI.anim === 'out' ? ' pop' : '') + '">' +
    '<div class="stp-py" dir="ltr">' + pyHTML(tk) + '</div>' +
    (UI.natOn ? '<div class="stp-nat">🇨🇳 بلسانهم: ' + natLine(tk) + '</div>' : '') +
    (hz ? '<div class="stp-zh" dir="ltr">' + zhHTML(tk) + '</div>' : '') +
    (ch ? '' : '<div class="stp-ar">' + esc(arOf(st)) + '</div>') +
    (notes.length ? '<div class="stp-nt">' + notes.map(n => '<p>🗣️ ' + n + '</p>').join('') + '</div>' : '') +
    (!ch ? '<div class="stp-pat inb"><small>📓 ترتيب هالفعل:</small>' + fx(vPat(v)) + '<small>' + esc(vNote(v)) + '</small></div>' : '') +
    (hs.length && !ch ? '<div class="stp-hint">' + hs.map(x => '<p>' + x + '</p>').join('') + '</div>' : '') +
    '<div class="stp-act">' +
    '<button data-stx="say" title="اسمع">🔊<span>اسمع</span></button><button data-stx="seq" title="خانة خانة">🧩<span>خانة خانة</span></button><button data-stx="nat" title="مثل الصينيين">🇨🇳<span>مثل الصينيين</span></button>' +
    '<button data-stx="rec" title="قلها">🎙️<span>قلها</span></button>' +
    (ch ? '' : '<button data-stx="keep" title="احفظ">💾<span>احفظ</span></button><button data-stx="rand" title="عشوائية">🎲<span>غيرها</span></button>') +
    '</div><div class="stp-spd"><span>🎚️ السرعة</span><input type="range" id="stpSpd" min="0.6" max="1.5" step="0.05" value="' + (+S.spd || 1) + '"><b id="stpSpdV">×' + ard(String(+S.spd || 1).replace('.', '٫')) + '</b></div><div class="stp-rec" id="stpRec" hidden></div>' + savedBox() + res +
    (v.met && !ch ? '<div class="stp-met"><span>📖 مرّت بدروسك · ' + esc(ard(v.met.lab)) + '</span><button data-stx="met">🔊</button><b dir="ltr">' + esc(v.met.py) + '</b><small>' + esc(v.met.ar) + '</small></div>' : '') +
    '</div>';
}
function stats() {
  const m = ST().m, vs = Object.keys(m).filter(k => k.startsWith('v:') && m[k].n).length, ts = Object.keys(m).filter(k => k.startsWith('t:') && m[k].n).length;
  const due = Object.keys(m).filter(k => (k.startsWith('v:') || k.startsWith('t:')) && m[k].n && m[k].d <= today()).length;
  return '<div class="stp-stats"><span><b>' + ard(vs) + '</b>/١٠٠ فعل</span><span><b>' + ard(ts) + '</b>/٢٥ قالب</span><span><b>' + ard(ST().cnt) + '</b> جملة</span>' + (due ? '<span class="due"><b>' + ard(due) + '</b> للمراجعة</span>' : '') + '</div>';
}

V.stpvo = () => {
  if (!D) { loadD(); return '<div class="empty"><b>🧱</b>جاري تحميل القالب…</div>'; }
  const s = ST(); if (!s.v2) { s.v2 = 1; s.mode = 'nb'; }
  const st = cur(), ch = s.mode === 'ch', md = s.mode;
  const MD = [['nb', '📓', 'الدفتر'], ['build', '🧱', 'ابنِ'], ['lo', '🎧', 'اسمع ورتّب'], ['ch', '🎯', 'تحدّي']];
  let h = '<div class="stp">' +
    '<div class="stp-hd"><div><h2>🧱 قالب الجملة</h2><small>STPVO · دفترك للأفعال وحروف الجر والقوالب، وتدريبك على السمع والترتيب</small></div>' +
    '<button class="stp-hz' + (s.hz ? ' on' : '') + '" data-stx="hz">汉字</button></div>' +
    '<div class="stp-mode m4">' + MD.map(m => '<button class="' + (md === m[0] ? 'on' : '') + '" data-stx="mode" data-k="' + m[0] + '"><b>' + m[1] + '</b>' + m[2] + '</button>').join('') + '</div>';
  if (md === 'nb') return h + nbView() + '</div>';
  if (md === 'lo') return h + loView() + '</div>';
  h += stats();
  if (ch) {
    const c = s.ch;
    h += c ? '<div class="stp-goal"><small>🎯 ركّب هاي الجملة بالصيني:</small><b>' + esc(c.ar) + '</b>' +
      '<div class="row"><button data-stx="check" class="go">✅ تحقّق</button><button data-stx="reveal">👀 كشف</button><button data-stx="next">⏭️ غيرها</button></div></div>' : '';
  }
  h += board(st, s.hz) + chips(st);
  if (!st.v && ch) h += '<button class="stp-cta" data-stx="open" data-k="v">ابدأ بالفعل ←</button>';
  else if (!st.v) h += '<button class="stp-cta" data-stx="open" data-k="v">ابدأ بالفعل ←</button><div class="stp-how"><b>شلون تلعب؟</b><p>١. اختار <b>الفعل</b> V من أهم ١٠٠ فعل، وتنزل لك جملة كاملة.</p><p>٢. لبّسها <b>قالب ذهبي</b> (要، 没، 了، 别…).</p><p>٣. أضف <b>المكان</b> P و<b>الزمان</b> T، واستعمل <b>أداة السؤال</b>.</p><p>٤. اسمعها، قلها بصوتك، واحفظها بقاموسك.</p></div>';
  else h += output(st, s.hz, ch);
  h += '</div>' + sheet();
  setTimeout(() => { UI.anim = null; }, 0);
  return h;
};

/* ── اللوائح المنبثقة ── */
const TITLE = { s: '👤 الفاعل · S', t: '⏰ الزمان · T', p: '📍 المكان · P', v: '⚡ الفعل · V', o: '🎯 المفعول به · O', tp: '🏅 القالب الذهبي', q: '❓ أداة السؤال', fl: '🗣️ نكهة الكلام' };
function optBtn(slot, x, extra, isCur) {
  if (x.id === null) return '<button class="stp-op none' + (isCur ? ' cur' : '') + '" data-stx="pick" data-k="' + slot + '" data-id="">— بدون</button>';
  return '<button class="stp-op' + (isCur ? ' cur' : '') + '" data-stx="pick" data-k="' + slot + '" data-id="' + esc(x.id) + '">' + extra + '</button>';
}
function wordBtn(slot, x, hz, isCur, more) {
  return optBtn(slot, x, '<b dir="ltr">' + esc(x.py) + '</b>' + (hz ? '<i>' + esc(x.zh) + '</i>' : '') + '<small>' + esc(x.ar || (x.sfx ? PRON[x.sfx] : '')) + '</small>' + (more || ''), isCur);
}
function sheetBody(k) {
  const st = cur(), hz = ST().hz;
  if (k === 'v') {
    const f = UI.find.trim().toLowerCase(), norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const os = optsFor('v', st).filter(o => o.r && (!f || norm(o.x.py).includes(norm(f)) || o.x.ar.includes(f) || o.x.zh.includes(f)));
    return D.tiers.map(([a, b, lab]) => {
      const g = os.filter(o => o.x.rank >= a && o.x.rank <= b); if (!g.length) return '';
      return '<h4>' + esc(lab) + ' <small>' + ard(a) + '–' + ard(b) + '</small></h4><div class="stp-grid">' + g.map(o => wordBtn('v', o.x, hz, st.v === o.x.id,
        '<u>' + ard(o.x.rank) + '</u>' + (o.x.met ? '<em class="met" title="مرّ بدروسك">📖</em>' : '') + stars('v:' + o.x.id))).join('') + '</div>';
    }).join('') || '<p class="stp-nohit">ماكو فعل بهالبحث</p>';
  }
  if (k === 'tp') {
    const os = optsFor('tp', st), hid = D.tpl.length - os.length;
    return os.map(o => { const x = o.x; return '<button class="stp-tpl' + ((st.tp || 'base') === x.id ? ' cur' : '') + '" data-stx="pick" data-k="tp" data-id="' + x.id + '">' +
      '<div class="h"><b dir="ltr">' + esc(x.zh) + '</b>' + (x.py ? '<span dir="ltr">' + esc(x.py) + '</span>' : '') + '<em>' + esc(x.ar) + '</em>' + stars('t:' + x.id) + (o.r.ch.length ? '<i class="fx">يغيّر ' + esc(o.r.ch.map(c => NAMES[c]).join('، ')) + '</i>' : '') + '</div>' +
      '<p>' + esc(x.note) + '</p><div class="ex" dir="ltr"><span data-stx="sayx" data-z="' + esc(x.ex.zh) + '">🔊</span> ' + esc(x.ex.py) + '</div><div class="exa">' + esc(x.ex.ar) + '</div></button>'; }).join('') +
      (hid ? '<p class="stp-hid">🔒 ' + ard(hid) + ' قوالب ما تركب ويا هالفعل</p>' : '');
  }
  if (k === 'q') {
    const slots = D.qslots, os = optsFor('q', st), has = sl => os.some(o => o.x.slot === sl);
    let qs = UI.qslot || (st.q && M.q[st.q] ? M.q[st.q].slot : null);
    if (!qs || !has(qs)) qs = (slots.find(s => has(s[0])) || ['all'])[0];
    const tabs = '<div class="stp-qtabs">' + slots.map(([id, lab]) => '<button class="' + (id === qs ? 'on' : '') + (has(id) ? '' : ' off') + '" data-stx="qslot" data-k="' + id + '"' + (has(id) ? '' : ' disabled') + '>' + esc(lab) + '</button>').join('') + '</div>';
    const list = os.filter(o => o.x.slot === qs);
    if (st.tp === 'keyima' || st.tp === 'nengma') return '<p class="stp-hid">هالقالب بيه سؤال جاهز (吗). غيّر القالب حتى تستعمل الأداة.</p>';
    return tabs + '<div class="stp-grid">' + list.map(o => optBtn('q', o.x, '<b dir="ltr">' + esc(o.x.zh) + '</b><i dir="ltr">' + esc(o.x.py) + '</i><small>' + esc(o.x.ar) + '</small><p>' + esc(o.x.note) + '</p>', st.q === o.x.id)).join('') + '</div>' +
      (st.q ? '<button class="stp-op none" data-stx="pick" data-k="q" data-id="">❌ بدون سؤال</button>' : '');
  }
  if (k === 'fl') {
    const a = optsFor('op', st), b = optsFor('fp', st);
    return '<h4>🎬 افتتاحية الكلام <small>حشوات وكلمات بداية</small></h4><div class="stp-grid">' + a.map(o => o.x.id === null ? optBtn('op', o.x, '', !st.op) :
      optBtn('op', o.x, '<b dir="ltr">' + esc(o.x.py) + '</b>' + (hz ? '<i>' + esc(o.x.zh) + '</i>' : '') + '<small>' + esc(o.x.ar) + '</small><p>' + esc(o.x.note) + '</p>', st.op === o.x.id)).join('') + '</div>' +
      '<h4>🎯 أداة آخر الجملة <small>啊 吧 呢 嘛…</small></h4><div class="stp-grid">' + b.map(o => o.x.id === null ? optBtn('fp', o.x, '', !st.fp) :
      optBtn('fp', o.x, '<b dir="ltr">' + esc(o.x.py) + '</b>' + (hz ? '<i>' + esc(o.x.zh) + '</i>' : '') + '<small>' + esc(o.x.ar) + '</small><p>' + esc(o.x.note) + '</p>', st.fp === o.x.id)).join('') + '</div>' +
      (D.fp.length + 1 - b.length ? '<p class="stp-hid">🔒 بعض الأدوات مخفية لأن الجملة بيها سؤال أو أداة جاهزة.</p>' : '');
  }
  const os = optsFor(k, st), all = k === 's' ? (M.v[st.v] && M.v[st.v].k === 'thing' ? D.things.length : D.subj.length) + 1 : k === 'o' ? (D.obj.filter(o => (M.v[st.v].oc || []).includes(o.c)).length + 1) : k === 'p' ? D.places.length + 1 : D.times.length + 1;
  const hid = all - os.length, curId = st[k] || null;
  const fx = o => o.r.ch.length ? '<i class="fx">يغيّر ' + esc(o.r.ch.map(c => NAMES[c]).join('، ')) + '</i>' : '';
  let body = '';
  if (k === 't') {
    const none = os.find(o => o.x.id === null);
    body = (none ? '<div class="stp-grid">' + optBtn('t', none.x, '', !curId) + '</div>' : '') + D.tgroups.map(([g, lab], i) => {
      const it = os.filter(o => o.x.g === g); if (!it.length) return '';
      const open = i === 0 || it.some(o => o.x.id === curId);
      return '<details class="stp-dd"' + (open ? ' open' : '') + '><summary>' + esc(lab) + ' <small>' + ard(it.length) + '</small></summary><div class="stp-grid">' + it.map(o => wordBtn('t', o.x, hz, curId === o.x.id, fx(o))).join('') + '</div></details>';
    }).join('');
  } else if (k === 'p') {
    const v = M.v[st.v], tg = (v.tg || '').split(' ').filter(Boolean);
    const sug = os.filter(o => o.x.id && tg.some(t => o.x.tg.includes(t))).slice(0, 8);
    const none = os.find(o => o.x.id === null);
    body = (none ? '<div class="stp-grid">' + optBtn('p', none.x, '', !curId) + '</div>' : '') +
      (sug.length ? '<h4>⭐ مقترحة لـ ' + esc(v.ar) + '</h4><div class="stp-grid">' + sug.map(o => wordBtn('p', o.x, hz, curId === o.x.id, fx(o))).join('') + '</div>' : '') +
      D.pgroups.map(([g, lab]) => { const it = os.filter(o => o.x.g === g); return it.length ? '<details class="stp-dd"' + (it.some(o => o.x.id === curId) ? ' open' : '') + '><summary>' + esc(lab) + ' <small>' + ard(it.length) + '</small></summary><div class="stp-grid">' + it.map(o => wordBtn('p', o.x, hz, curId === o.x.id, fx(o))).join('') + '</div></details>' : ''; }).join('');
  } else {
    body = '<div class="stp-grid">' + os.map(o => o.x.id === null ? optBtn(k, o.x, '', !curId) : wordBtn(k, o.x, hz, curId === o.x.id, fx(o))).join('') + '</div>';
  }
  return body + (hid > 0 ? '<p class="stp-hid">🔒 ' + ard(hid) + ' ما تركب ويا هالجملة (الفلترة من اليسار لليمين)</p>' : '');
}
function sheet() {
  const k = UI.sheet; if (!k) return '';
  return '<div class="stp-bg" data-stx="close"></div><div class="stp-sheet" role="dialog"><div class="stp-sh"><b>' + esc(TITLE[k]) + '</b><button data-stx="close">✕</button></div>' +
    (k === 'v' ? '<input id="stpFind" class="stp-find" placeholder="دوّر بالعربي أو البنيين… مثل: يروح / qu" value="' + esc(UI.find) + '" autocomplete="off">' : '') +
    '<div class="stp-sb" id="stpBody">' + sheetBody(k) + '</div></div>';
}

/* ── الصوت والنطق ── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const norm = s => String(s || '').replace(/[^\u4e00-\u9fff]/g, '').replace(/两/g, '二');
function lcs(a, b) { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0)); for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = a[i - 1] === b[j - 1] ? d[i - 1][j - 1] + 1 : Math.max(d[i - 1][j], d[i][j - 1]); return d[m][n]; }
function listen() {
  if (!SR) { tst('التعرّف على الصوت ما مدعوم بهالمتصفح — جرّب Chrome أو Safari'); return; }
  const st = cur(), tgt = norm(zhStr(zhTokens(st)));
  UI.res = { s: .5, msg: '🔴 تكلّم هسه… قول الجملة' }; render();
  let done = false; const r = new SR(); r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 3;
  r.onresult = e => { done = true; let best = 0, heard = ''; for (let k = 0; k < e.results[0].length; k++) { const a = e.results[0][k].transcript, sc = lcs(tgt, norm(a)) / (tgt.length || 1); if (sc > best) { best = sc; heard = a; } }
    UI.res = { s: best, msg: (best >= .8 ? '👏 ممتاز! ' : best >= .5 ? '👍 قريب، عيدها مرة. ' : '🔁 ما وصلت، اسمعها وعيد. ') + ard(Math.round(best * 100)) + '٪ · سمعتك: ' + heard };
    if (best >= .8 && ST().mode !== 'ch') used(st); render(); };
  r.onerror = e => { if (!done) { done = true; UI.res = { s: 0, msg: e.error === 'not-allowed' ? '🎙️ اسمح للمايك من إعدادات المتصفح' : '🎙️ ما وصلني صوت، جرّب مرة ثانية' }; render(); } };
  r.onend = () => { if (!done) { done = true; UI.res = { s: 0, msg: '🎙️ ما وصلني صوت، جرّب مرة ثانية' }; render(); } };
  try { r.start(); setTimeout(() => { try { r.stop(); } catch (e) {} }, 7000); } catch (e) { UI.res = null; tst('ما گدرت أشغّل المايك'); }
}

/* ── عشوائي + تحدّي ── */
const pick = a => a[Math.floor(Math.random() * a.length)];
function randomState(pool) {
  for (let tries = 0; tries < 40; tries++) {
    const vid = pick(pool || D.verbs.slice(0, 60).map(v => v.id)); let r = trialVerb(BLANK(), vid); if (!r) continue; let st = r.st;
    const tps = optsFor('tp', st).filter(o => !o.r.ch.length).map(o => o.x.id); st.tp = Math.random() < .3 ? 'base' : pick(tps);
    const fill = (k, pr) => { if (Math.random() > pr) return; const os = optsFor(k, st).filter(o => o.x.id && !o.r.ch.length); if (os.length) st[k] = pick(os.slice(0, 14)).x.id; };
    fill('s', .7); fill('o', .9); fill('t', .45);
    const vv = M.v[st.v], tg = (vv.tg || '').split(' ').filter(Boolean);
    if (vv.mv || vv.pa || vv.k === 'loc') fill('p', .8);
    else if (tg.length && Math.random() < .5) { const os = optsFor('p', st).filter(o => o.x.id && !o.r.ch.length && tg.some(t => o.x.tg.includes(t))); if (os.length) st.p = pick(os).x.id; }
    if (Math.random() < .25) { const qs = optsFor('q', st).filter(o => o.x.id && !o.r.ch.length); if (qs.length) st.q = pick(qs).x.id; }
    if (valid(st)) return st;
  }
  return trialVerb(BLANK(), 'qu').st;
}
function newChallenge() {
  const s = ST(), m = s.m, t = today();
  let pool = D.verbs.filter(v => (m['v:' + v.id] && m['v:' + v.id].n) || v.met || v.rank <= 20);
  const due = pool.filter(v => { const x = m['v:' + v.id]; return x && x.n && x.d <= t; });
  if (due.length) pool = due.concat(pool.slice(0, 10));
  const st = randomState(pool.map(v => v.id));
  s.ch = { tgt: st, ar: arOf(st) }; s.cc = Object.assign(BLANK(), { s: null }); UI.bad = null; UI.res = null; save();
}
function check() {
  const s = ST(), c = s.ch; if (!c) return;
  const a = s.cc, t = c.tgt;
  if (!a.v) { tst('اختار الفعل أول'); return; }
  const nz = st => zhStr(zhTokens(st)).replace(/做什么|干嘛/g, '干什么').replace(/哪里/g, '哪儿').replace(/[，。？！]/g, '');
  const same = nz(a) === nz(t) || arOf(a) === arOf(t);
  const sw = (st, k) => { const w = slotWord(st, k); return w ? w.zh.replace(/做什么|干嘛/g, '干什么').replace(/哪里/g, '哪儿') : ''; };
  const bad = new Set(['s', 't', 'p', 'v', 'o'].filter(k => sw(a, k) !== sw(t, k)));
  if ((a.tp || 'base') !== (t.tp || 'base') || !!a.q !== !!t.q) bad.add('v');
  if (same) { grade(t, true); UI.bad = null; UI.res = { s: 1, msg: '🎉 صح! ' + pyHTML(zhTokens(t), true) }; tst('🎉 صح! جملة جديدة'); s.cnt++; newChallenge(); UI.res = { s: 1, msg: '🎉 الجملة اللي فاتت صح. هاي جديدة.' }; }
  else { UI.bad = bad; UI.res = { s: .3, msg: '✗ الخانات الحمرة مو مثل المطلوب' + ((a.tp || 'base') !== (t.tp || 'base') ? ' — وانتبه للقالب الذهبي' : '') + ((a.q || null) !== (t.q || null) ? ' — وأداة السؤال' : '') }; grade(t, false); }
  save();
}

/* ── الأحداث ── */
document.addEventListener('click', e => {
  if (S.tab !== 'stpvo') return;
  const b = e.target.closest('[data-stx]'); if (!b) return;
  const a = b.dataset.stx, k = b.dataset.k, s = ST();
  if (a === 'exp' || a === 'exq') { const e = EX[k]; if (!e) return; const sc = '[data-ex="' + k + '"]'; stopP(); if (a === 'exp') playFull(e.zh, e.tk, 1, sc, false); else playTokens(e.tk, .95, sc, false); return; }
  if (a === 'wsay' || a === 'sayz') { const z0 = b.dataset.z || '', u = clipOf(z0.replace(NPX, '')) || clipOf(z0); stopP(); if (u) playUrl(u, 1); else ttsWait(z0, 1); return; }
  if (a === 'tolo') { stopP(); s.mode = 'lo'; loSet(k); render(); window.scrollTo(0, 0); return; }
  if (a === 'tobuild') { const e = EX[k]; if (!e || !e.st) return; stopP(); s.mode = 'build'; s.cur = Object.assign(BLANK(), e.st); UI.saved = null; UI.res = null; UI.anim = 'out'; save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'nbv') { UI.nbv = UI.nbv === k ? null : k; const box = $q('[data-nb="verbs"] .stp-nbb'); if (box && SECB.verbs) { box.innerHTML = SECB.verbs(); const el = $q('.stp-vd'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } return; }
  if (a === 'vbuild') { stopP(); s.mode = 'build'; s.cur = BLANK(); apply('v', k); UI.sheet = null; UI.saved = null; save(); render(); window.scrollTo(0, 0); return; }
  if (a === 'godict') { stopP(); go('dict'); return; }
  if (a === 'losay' || a === 'loslow') { const e = EX[LO().k]; if (e) { stopP(); playFull(e.zh, e.tk, a === 'loslow' ? .7 : 1, null, false); } return; }
  if (a === 'lohint') { LO().hint = 1; save(); render(); return; }
  if (a === 'loput') { const L = LO(), e = EX[L.k], i = +k; if (!e || L.pl.includes(i)) return; L.pl.push(i); const u = clipOf(String(e.tk[i].zh).replace(NPX, '')); stopP(); if (u) playUrl(u, 1); save(); if (L.pl.length === e.tk.length) loCheck(); else render(); return; }
  if (a === 'lounput') { const L = LO(); L.pl.splice(+k, 1); save(); render(); return; }
  if (a === 'loreset' || a === 'loretry') { const L = LO(); L.pl = []; L.st = 0; save(); render(); return; }
  if (a === 'loseq') { const e = EX[LO().k]; if (e) { stopP(); playTokens(e.tk, .9, '[data-ex="LOA"]', false); } return; }
  if (a === 'lorec') { const e = EX[LO().k]; if (e) sayIt({ zh: e.zh, tk: e.tk, scope: '[data-ex="LOA"]', st: false }); return; }
  if (a === 'lonext') { stopP(); loNext(); render(); window.scrollTo(0, 0); return; }
  if (a === 'mine') { if (MINE) { stopP(); playUrl(MINE, 1); } return; }
  if (a === 'cmp') { if (RECTGT && MINE) { stopP(); (async () => { await playFull(RECTGT.zh, RECTGT.tk, 1, RECTGT.scope, RECTGT.st); await new Promise(r => setTimeout(r, 300)); await playUrl(MINE, 1); })(); } return; }
  if (a === 'ai') { aiScore(); return; }
  if (a === 'seq') { speak((+S.spd || 1) * .95, true); return; }
  if (a === 'sayx') { e.stopPropagation(); e.preventDefault(); try { window.say(b.dataset.z, .9); } catch (x) {} return; }
  if (a === 'open') {
    if (!D) return;
    if (k !== 'v' && k !== 'fl' && k !== 'tp' && k !== 'q' && !cur().v) { UI.sheet = 'v'; UI.find = ''; render(); return; }
    UI.sheet = k; UI.find = ''; UI.qslot = k === 'q' ? null : UI.qslot; render(); setTimeout(() => { const el = $q('.stp-sheet'); if (el) el.scrollTop = 0; }, 0); return;
  }
  if (a === 'close') { UI.sheet = null; render(); return; }
  if (a === 'qslot') { UI.qslot = k; const bd = $q('#stpBody'); if (bd) bd.innerHTML = sheetBody('q'); return; }
  if (a === 'pick') { UI.saved = null;
    const id = b.dataset.id || null, wasV = !cur().v;
    if (apply(k, id)) {
      if (k === 'v') { UI.sheet = 'tp'; UI.find = ''; }
      else if (k === 'op' || k === 'fp') { UI.sheet = 'fl'; }
      else UI.sheet = null;
      if (k === 'v' && wasV) tst('نزلت الجملة 👇 هسه اختار القالب الذهبي');
      render();
      if (UI.sheet === 'fl') setTimeout(() => { const el = $q('.stp-sheet'); if (el) el.scrollTop = 0; }, 0);
    }
    return;
  }
  if (a === 'hz') { s.hz = !s.hz; save(); render(); return; }
  if (a === 'mode') { s.mode = k; UI.sheet = null; UI.bad = null; UI.res = null; if (k === 'ch' && !s.ch) newChallenge(); save(); render(); return; }
  if (a === 'say') { speak(+S.spd || 1); return; }
  if (a === 'slow') { speak(.7); return; }
  if (a === 'nat') { if (!UI.natOn) { UI.natOn = true; render(); } speak(1.22); return; }
  if (a === 'lonat') { const e = EX[LO().k]; if (e) { stopP(); playFull(e.zh, e.tk, 1.22, null, false); } return; }
  if (a === 'rec') { const st = cur(); if (RECTGT && S.stp.mode === 'lo') { sayIt(RECTGT); return; } if (!st.v) return; const tk = zhTokens(st); sayIt({ zh: zhStr(tk), tk, scope: '.stp-out .stp-py', st }); return; }
  if (a === 'met') { const v = M.v[cur().v]; if (v && v.met) { const u = clipOf(v.met.zh); stopP(); if (u) playUrl(u, 1); else ttsWait(v.met.zh, .9); } return; }
  if (a === 'keep') {
    const st = cur();
    try {
      if (!window.BKDICT || !window.BKDICT.add) throw new Error('القاموس ما تحمّل، حدّث الصفحة');
      const tk = zhTokens(st), id = window.BKDICT.add({ zh: zhStr(tk), py: pyHTML(tk, true), ar: arOf(st), src: 'stpvo', tags: ['STPVO'] });
      const it = (S.dict && S.dict.items) || [];
      UI.saved = { ok: !!id, n: it.length }; used(st);
    } catch (x) { UI.saved = { err: String((x && x.message) || x) }; }
    render(); const el = $q('.stp-saved'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
  }
  if (a === 'rand') { UI.saved = null; const st = cur(); Object.assign(st, randomState()); UI.anim = 'out'; UI.res = null; save(); render(); return; }
  if (a === 'check') { check(); render(); return; }
  if (a === 'reveal') { if (s.ch) { s.cc = clone(s.ch.tgt); grade(s.ch.tgt, false); UI.bad = null; UI.res = { s: .5, msg: '👀 هاي الجملة المطلوبة. اسمعها، وبعدين «غيرها».' }; save(); render(); } return; }
  if (a === 'next') { newChallenge(); render(); return; }
});
document.addEventListener('input', e => {
  if (e.target && e.target.id === 'stpSpd') { S.spd = +e.target.value; save(); try { AU2.playbackRate = S.spd; } catch (x) {} const l = $q('#stpSpdV'); if (l) l.textContent = '×' + ard(String(S.spd).replace('.', '٫')); return; }
  if (e.target && e.target.id === 'stpFind') { UI.find = e.target.value; const bd = $q('#stpBody'); if (bd) bd.innerHTML = sheetBody('v'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && UI.sheet && S.tab === 'stpvo') { UI.sheet = null; render(); } });

/* ══════════ v2 · الدفتر + اسمع ورتّب + صوت mp3 يشتغل بالآيفون + تسجيل صوتك ══════════ */
let NB = null, EX = {}, POOL = [];
const natLine = tk => tk.filter(t => !t.punct).map(t => { const f = NB && NB.fs && NB.fs[String(t.zh).replace(/[，。？！…,\s]/g, '')]; try { return f ? (window.BK && BK.fsH ? BK.fsH(f) : esc(f)) : esc(t.py); } catch (e) { return esc(t.py); } }).join(' ');
function ready() { if (!D || !NB) return; buildEX(); }
const T_ = t => Array.isArray(t) ? { zh: t[0], py: t[1], r: t[2] } : t;
function buildEX() {
  EX = {}; POOL = [];
  const reg = (k, e, lab) => { if (!e) return; e.key = k; e.lab = lab; e.tk = (e.tk || []).map(T_); EX[k] = e; if (e.tk.length > 1) POOL.push(k); };
  (NB.rules || []).forEach(r => r.ex.forEach((e, i) => reg('r:' + r.id + ':' + i, e, '🧭 ' + r.t)));
  (NB.preps || []).forEach(p => p.ex.forEach((e, i) => reg('pr:' + p.id + ':' + i, e, '🔗 ' + p.zh + ' · ' + p.ar)));
  D.verbs.forEach(v => (NB.verbs[v.id] || []).forEach((e, i) => reg('v:' + v.id + ':' + i, e, '⚡ ' + v.py + ' · ' + v.ar)));
  D.tpl.forEach(t => { if (t.ex) EX['tx:' + t.id] = Object.assign({ key: 'tx:' + t.id, lab: '🏅 ' + t.zh, tk: [] }, t.ex); (NB.tpl[t.id] || []).forEach((e, i) => reg('tp:' + t.id + ':' + i, e, '🏅 ' + t.zh)); });
  ['q', 'op', 'fp'].forEach(g => Object.keys(NB[g] || {}).forEach(id => (NB[g][id] || []).forEach((e, i) => reg(g + ':' + id + ':' + i, e, (g === 'q' ? '❓ ' : '🗣️ ') + ((M[g] && M[g][id] && M[g][id].zh) || '').replace(/[，…]/g, '')))));
}

/* ── الصوت: ملفات mp3 جاهزة (تشتغل حتى لو الآيفون على الصامت) ── */
const AU2 = new Audio(); AU2.preload = 'auto';
const NPX = /[，。？！…,\s]/g;
const clipOf = z => { const B = window.BK; if (!B || !B.CLIPS || !B.fnv || !z) return null; const h = B.fnv(z); return B.CLIPS.has(h) ? 'bk/a/' + h + '.mp3' : null; };
let PT = 0;
function stopP() { PT++; try { AU2.pause(); } catch (e) {} unlit(); }
function playUrl(u, rate) {
  return new Promise(res => { let done = false; const fin = () => { if (!done) { done = true; res(); } };
    AU2.onended = fin; AU2.onerror = fin; AU2.src = u; AU2.defaultPlaybackRate = AU2.playbackRate = rate || 1;
    const p = AU2.play(); if (p && p.catch) p.catch(fin); setTimeout(fin, 15000); });
}
function ttsWait(z, rate) {
  return new Promise(res => { try { if (!('speechSynthesis' in window)) { res(); return; } const u = new SpeechSynthesisUtterance(z); u.lang = 'zh-CN'; u.rate = (rate || 1) * .85;
    try { if (typeof VOICE !== 'undefined' && VOICE) u.voice = VOICE; } catch (e) {} u.onend = res; u.onerror = res; speechSynthesis.speak(u); setTimeout(res, 900 + z.length * 450); } catch (e) { res(); } });
}
function unlit() { document.querySelectorAll('.stp .lit').forEach(x => x.classList.remove('lit')); }
function lit(sel) { unlit(); if (sel) try { document.querySelectorAll(sel).forEach(x => x.classList.add('lit')); } catch (e) {} }
const SLOTS = 'stpvo';
const slotOf = (r, st) => SLOTS.includes(r) ? r : (r === 'q' && st && st.q && M.q[st.q] && SLOTS.includes(M.q[st.q].slot)) ? M.q[st.q].slot : null;
async function playTokens(tk, rate, scope, st) {
  const my = ++PT, toks = tk.map(T_).filter(t => !t.punct);
  for (let i = 0; i < toks.length; i++) {
    if (my !== PT) return;
    const t = toks[i], z = String(t.zh).replace(NPX, ''); if (!z) continue;
    const sl = st !== false ? slotOf(t.r, st) : null, sel = [];
    if (scope) sel.push(scope + ' [data-ti="' + i + '"]'); if (sl) sel.push('.stp-board .s-' + sl);
    lit(sel.join(','));
    const u = clipOf(z); if (u) await playUrl(u, rate); else await ttsWait(z, rate);
    if (my !== PT) return; await new Promise(r0 => setTimeout(r0, 70));
  }
  if (my === PT) unlit();
}
async function playFull(zh, tk, rate, scope, st) {
  const u = clipOf(zh);
  if (u) { const my = ++PT; if (scope) lit(scope + ' [data-ti]'); await playUrl(u, rate); if (my === PT) unlit(); return; }
  return playTokens(tk, rate, scope, st);
}
function speak(rate, seq) {
  const st = cur(); if (!st.v) return;
  const tk = zhTokens(st), zh = zhStr(tk);
  (seq ? playTokens(tk, rate, '.stp-out .stp-py', st) : playFull(zh, tk, rate, '.stp-out .stp-py', st));
  if (ST().mode !== 'ch') used(st);
}

/* ── تسجيل صوتك (نفس طريقة استوديو الشادونگ المضبوطة للآيفون) ── */
let MS = null, MINE = null;
const MT2 = (() => { if (!window.MediaRecorder) return null; for (const t of ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/aac']) { try { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t; } catch (e) {} } return ''; })();
function relMic() { if (MS) { MS.getTracks().forEach(t => { try { t.stop(); } catch (e) {} }); MS = null; } }
function recMsg(h) { const r = $q('#stpRec'); if (r) { r.innerHTML = h; r.hidden = false; } }
const recCtl = () => '<span class="stp-rc"><button data-stx="mine">▶️ صوتي</button><button data-stx="cmp">🔁 قارن</button><button data-stx="rec">🎙️ عيدها</button>' + (SR ? '<button data-stx="ai">🤖 قيّم نطقي</button>' : '') + '</span>';
async function recordMe(sec) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) { recMsg('❌ هذا المتصفح ما يدعم التسجيل. افتح الموقع بسفاري وحدّث الآيفون.'); return null; }
  try { MS = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { recMsg('🎤 المايك مسدود: الإعدادات ← تطبيقات ← سفاري ← المايكروفون ← «سماح»، وبعدين عيدها.'); return null; }
  return new Promise(res => {
    const ch = []; let r;
    try { r = MT2 ? new MediaRecorder(MS, { mimeType: MT2 }) : new MediaRecorder(MS); } catch (e) { try { r = new MediaRecorder(MS); } catch (e2) { relMic(); recMsg('❌ التسجيل ما اشتغل.'); res(null); return; } }
    r.ondataavailable = e => { if (e.data && e.data.size) ch.push(e.data); };
    r.onstop = () => { relMic(); if (!ch.length) { recMsg('❌ ما انسجّل صوت. قرّب الموبايل وعيدها.'); res(null); return; }
      if (MINE) URL.revokeObjectURL(MINE); MINE = URL.createObjectURL(new Blob(ch, { type: r.mimeType || MT2 || 'audio/mp4' })); res(MINE); };
    try { r.start(200); } catch (e) { relMic(); recMsg('❌ ما گدرت أبدي التسجيل.'); res(null); return; }
    recMsg('<b class="red">🔴 قولها هسه!</b><i class="stp-bar"><i style="animation-duration:' + sec + 's"></i></i>');
    setTimeout(() => { if (r.state === 'recording') r.stop(); }, sec * 1000);
  });
}
let RECTGT = null;
async function sayIt(tgt) {
  RECTGT = tgt; stopP();
  recMsg('🔊 اسمع الأصل… وبعدها ردّدها');
  const t0 = performance.now(); await playFull(tgt.zh, tgt.tk, 1, tgt.scope, tgt.st);
  const sec = Math.min(9, Math.max(3, (performance.now() - t0) / 1000 * 1.6 + 1));
  const u = await recordMe(sec); if (!u) return;
  recMsg('▶️ هذا صوتك…'); await playUrl(u, 1);
  recMsg('✅ قارن صوتك بالأصل' + recCtl());
}

/* ── الدفتر ── */
const RL = { s: 'S', t: 'T', p: 'P', v: 'V', o: 'O' };
function fx(str) {
  return '<span class="stp-fx" dir="ltr">' + String(str).split(/(\s\+\s|\s·\s)/).map(p => {
    if (/^\s[+·]\s$/.test(p)) return '<i>' + p.trim() + '</i>';
    const k = /^S$/.test(p) ? 's' : /^T$/.test(p) ? 't' : /^(P|المكان|الاتجاه)$/.test(p) ? 'p' : /^V/.test(p) ? 'v' : /^O$|الشي/.test(p) ? 'o' : /الشخص|الأداة|الوسيلة|A|B/.test(p) ? 'p' : /[\u4e00-\u9fff]/.test(p) ? 'g' : '';
    return '<b class="' + (k ? 'r-' + k : '') + '">' + esc(p) + '</b>';
  }).join('') + '</span>';
}
function vPat(v) {
  if (v.k === 'loc') return 'S + T + 在 + المكان';
  if (v.k === 'poss') return 'S + T + 有 + O';
  if (v.k === 'cop') return 'S + 是 + O';
  if (v.k === 'wx') return 'T + V';
  if (v.k === 'thing') return 'الشي + T + V';
  if (v.mv) return 'S + T + V + المكان';
  if (v.pa) return 'S + T + 把 + O + V + 在 + المكان';
  if (v.pre) return 'S + T + ' + v.pre + ' + الشخص + V';
  if (v.vo) return 'S + T + 在 + المكان + V';
  const oc = v.oc || [];
  if (oc.includes('give') || oc.includes('teach')) return 'S + T + V + الشخص + O';
  if (oc.length === 1 && oc[0] === 'person') return 'S + T + V + الشخص';
  return 'S + T + 在 + المكان + V + O';
}
function vNote(v) {
  if (v.k === 'loc') return '在 هنا هو الفعل نفسه: «موجود بـ».';
  if (v.k === 'poss') return 'نفيه دائماً 没有، مو 不有.';
  if (v.k === 'cop') return 'نفيه 不是. والصفة ما تاخذ 是: 很好.';
  if (v.k === 'wx') return 'فعل طقس بلا فاعل: 下雨 = تمطر.';
  if (v.mv) return 'فعل حركة: المكان بعد الفعل مباشرة وبلا 在.';
  if (v.pa) return 'الشي يتقدّم بـ 把، و«在 + المكان» يجي بعد الفعل.';
  if (v.pre) return 'الشخص يتقدّم على الفعل بـ ' + v.pre + '.';
  if (v.vo) return 'فعل واسم ملزوقين، ما ياخذ مفعول ثاني.';
  const oc = v.oc || [];
  if (oc.includes('give') || oc.includes('teach')) return 'ياخذ مفعولين: الشخص أولاً وبعده الشي — ' + v.zh + '你这个.';
  if (oc.length === 1 && oc[0] === 'person') return 'الشخص يجي بعد الفعل مباشرة: ' + v.zh + '他.';
  return 'الزمان والمكان قبل الفعل، والمفعول بعده.';
}
function exRow(e) {
  if (!e) return '';
  const tk = (e.tk || []).filter(t => !t.punct);
  const py = tk.length ? tk.map((t, i) => '<span data-ti="' + i + '" class="stp-t r-' + t.r + '">' + esc(i ? t.py : t.py.replace(/[A-Za-zĀ-ɏǖǘǚǜ]/, c => c.toUpperCase())) + '</span>').join(' ') + esc((e.py.match(/[.?!]$/) || [''])[0]) : esc(e.py);
  const hz = ST().hz;
  return '<div class="stp-ex" data-ex="' + esc(e.key) + '"><button class="pl" data-stx="exp" data-k="' + esc(e.key) + '" aria-label="اسمع">🔊</button>' +
    '<div class="tx"><b dir="ltr">' + py + '</b>' + (hz ? '<i dir="ltr">' + esc(e.zh) + '</i>' : '') + '<small>' + esc(e.ar) + '</small></div>' +
    '<div class="bt">' + (tk.length > 1 ? '<button data-stx="exq" data-k="' + esc(e.key) + '" title="بالتسلسل">🧩</button><button data-stx="tolo" data-k="' + esc(e.key) + '" title="رتّبها">🎧</button>' : '') +
    (e.st ? '<button data-stx="tobuild" data-k="' + esc(e.key) + '" title="ركّبها">🧱</button>' : '') + '</div></div>';
}
const SECB = {};
const sec = (id, title, sub, body) => { SECB[id] = body; return '<details class="stp-nbs"' + (UI.nbo.has(id) ? ' open' : '') + ' data-nb="' + id + '"><summary><b>' + title + '</b><small>' + sub + '</small></summary><div class="stp-nbb">' + (UI.nbo.has(id) ? body() : '') + '</div></details>'; };
function nbView() {
  if (!NB) return '<div class="empty"><b>📓</b>جاري تحميل الدفتر…</div>';
  const m = ST().m;
  let h = '<button class="stp-dfl" data-tab="daftar">📔 <b>دفتر المواقف</b><span>١٠ حوارات من الموقع تنحفظ حفظ ←</span></button><div class="stp-nbhd"><b>📓 دفترك</b><span>كل شي مهم مكتوب هنا بالتسلسل: اسمع المثال 🔊، اسمعه خانة خانة 🧩، رتّبه بنفسك 🎧، أو ركّبه باللوحة 🧱.</span></div>';
  h += sec('rules', '🧭 خريطة الجملة', 'الترتيب ووين يقعد كل شي', () => NB.rules.map(r => '<div class="stp-card"><h4>' + esc(r.t) + '</h4><p>' + esc(r.d) + '</p>' + r.ex.map(exRow).join('') + '</div>').join(''));
  h += sec('preps', '🔗 حروف الجر وأماكنها', 'في · من · إلى · لـ · ويا · بـ…', () => NB.preps.map(p => '<div class="stp-card"><div class="stp-ph"><b class="zh">' + esc(p.zh) + '</b><span dir="ltr">' + esc(p.py) + '</span><em>' + esc(p.ar) + '</em></div>' +
    '<div class="stp-pat">' + fx(p.pat) + '<small>📍 ' + esc(p.pos) + '</small></div><p>' + esc(p.note) + '</p>' + p.ex.map((e, i) => exRow(EX['pr:' + p.id + ':' + i])).join('') + '</div>').join(''));
  h += sec('verbs', '⚡ الأفعال المهمة', '١٠٠ فعل حسب الأهمية', () => D.tiers.map(([a, b, lab]) => '<h5 class="stp-tier">' + esc(lab) + ' <small>' + ard(a) + '–' + ard(b) + '</small></h5><div class="stp-vg">' +
    D.verbs.slice(a - 1, b).map(v => '<button class="stp-vc' + (UI.nbv === v.id ? ' on' : '') + '" data-stx="nbv" data-k="' + v.id + '"><b dir="ltr">' + esc(v.py) + '</b><small>' + esc(v.ar) + '</small>' + (v.met ? '<i>📖</i>' : '') + stars('v:' + v.id) + '</button>' +
      (UI.nbv === v.id ? vDetail(v) : '')).join('') + '</div>').join(''));
  h += sec('tpl', '🏅 القوالب اليومية', '٢٥ قالب تحتاجه كل يوم', () => D.tpl.filter(t => t.id !== 'base').map(t => '<div class="stp-card"><div class="stp-ph"><b class="zh">' + esc(t.zh) + '</b><span dir="ltr">' + esc(t.py) + '</span><em>' + esc(t.ar) + '</em>' + stars('t:' + t.id) + '</div><p>' + esc(t.note || '') + '</p>' +
    exRow(EX['tx:' + t.id]) + (NB.tpl[t.id] || []).map((e, i) => exRow(EX['tp:' + t.id + ':' + i])).join('') + '</div>').join(''));
  h += sec('q', '❓ أدوات السؤال', 'السؤال يقعد بمكان الجواب', () => D.qslots.map(([sl, lab]) => { const qs = D.qs.filter(q => q.slot === sl); return qs.length ? '<h5 class="stp-tier">' + esc(lab) + '</h5>' + qs.map(q => '<div class="stp-card sm"><div class="stp-ph"><b class="zh">' + esc(q.zh.replace(/^，/, '')) + '</b><span dir="ltr">' + esc(q.py) + '</span><em>' + esc(q.ar) + '</em></div><p>' + esc(q.note || '') + '</p>' + (NB.q[q.id] || []).map((e, i) => exRow(EX['q:' + q.id + ':' + i])).join('') + '</div>').join('') : ''; }).join(''));
  const words = (arr, groups, k) => groups.map(([g, lab]) => { const it = arr.filter(x => x.g === g); return it.length ? '<h5 class="stp-tier">' + esc(lab) + '</h5><div class="stp-wg">' + it.map(x => '<button data-stx="wsay" data-z="' + esc(x.zh) + '"><b dir="ltr">' + esc(x.py) + '</b><small>' + esc(x.ar) + '</small></button>').join('') + '</div>' : ''; }).join('');
  h += sec('time', '⏰ الزمان', 'يقعد بعد الفاعل وقبل المكان', () => '<div class="stp-pat">' + fx('S + T + 在 + المكان + V') + '</div>' + words(D.times, D.tgroups));
  h += sec('place', '📍 المكان', '在 + المكان قبل الفعل', () => '<div class="stp-pat">' + fx('S + T + 在 + المكان + V') + '<small>ويا أفعال الحركة: ' + fx('去 + المكان') + '</small></div>' + words(D.places, D.pgroups));
  h += sec('flav', '🗣️ نكهة الكلام', 'كلمات الحشو والنَّفَس', () => D.op.concat(D.fp).map(f => '<div class="stp-card sm"><div class="stp-ph"><b class="zh">' + esc(f.zh.replace(/[，…]/g, '')) + '</b><span dir="ltr">' + esc(f.py.replace(/[,…]/g, '')) + '</span><em>' + esc(f.ar) + '</em></div><p>' + esc(f.note) + '</p>' +
    [].concat(NB.op[f.id] || [], NB.fp[f.id] || []).map((e, i) => exRow(EX[(NB.op[f.id] ? 'op:' : 'fp:') + f.id + ':' + i])).join('') + '</div>').join(''));
  return h;
}
function vDetail(v) {
  const L = (NB.verbs[v.id] || []).map((e, i) => EX['v:' + v.id + ':' + i]);
  return '<div class="stp-vd"><div class="stp-ph"><b class="zh">' + esc(v.zh) + '</b><span dir="ltr">' + esc(v.py) + '</span><em>' + esc(v.ar) + '</em></div>' +
    '<div class="stp-pat">' + fx(vPat(v)) + '<small>' + esc(vNote(v)) + '</small></div>' + L.map(exRow).join('') +
    (v.met ? '<div class="stp-ex met"><button class="pl" data-stx="sayz" data-z="' + esc(v.met.zh) + '">🔊</button><div class="tx"><b dir="ltr">' + esc(v.met.py) + '</b><small>📖 ' + esc(ard(v.met.lab)) + ' · ' + esc(v.met.ar) + '</small></div></div>' : '') +
    '<button class="stp-go" data-stx="vbuild" data-k="' + v.id + '">🧱 ركّب جملة بهذا الفعل</button></div>';
}

/* ── اسمع ورتّب (تختبر السمع والتسلسل) ── */
const LO = () => { const s = ST(); s.lo = s.lo || { m: {}, k: null, ord: [], pl: [], st: 0, n: 0 }; return s.lo; };
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
function loSet(k) {
  const L = LO(), e = EX[k]; if (!e) return;
  const n = e.tk.length; let ord = shuffle([...Array(n).keys()]);
  for (let t = 0; t < 6 && n > 1 && ord.every((x, i) => x === i); t++) ord = shuffle(ord);
  Object.assign(L, { k, ord, pl: [], st: 0, hint: 0 }); UI.saved = null; save();
}
function loNext() {
  const L = LO(), t = today();
  const due = POOL.filter(k => k !== L.k && L.m[k] && L.m[k].d <= t);
  const fresh = POOL.filter(k => !L.m[k]);
  loSet(due[0] || fresh[0] || shuffle(POOL)[0]);
}
function loGrade(ok) {
  const L = LO(), x = L.m[L.k] = L.m[L.k] || { b: 0, d: today() };
  x.b = ok ? Math.min(x.b + 1, BOX.length - 1) : 0; x.d = ok ? addDays(today(), BOX[x.b]) : today(); L.n++; save();
}
function loView() {
  if (!NB || !POOL.length) return '<div class="empty"><b>🎧</b>جاري التحميل…</div>';
  const L = LO(); if (!L.k || !EX[L.k]) loNext();
  const e = EX[L.k], hz = ST().hz, done = L.st !== 0, n = e.tk.length;
  const seen = Object.keys(L.m).length, due = Object.keys(L.m).filter(k => L.m[k].d <= today() && k !== L.k).length;
  const tile = (i, cls, act) => { const t = e.tk[i]; return '<button class="stp-tl ' + cls + '" data-stx="' + act + '" data-k="' + i + '"><b dir="ltr">' + esc(t.py) + '</b>' + (hz ? '<i>' + esc(t.zh) + '</i>' : '') + '</button>'; };
  const ok = L.st === 1;
  let h = '<div class="stp-lo">' +
    '<div class="stp-lohd"><span>' + esc(e.lab || '') + '</span><small>🎧 ' + ard(seen) + ' جملة سمعتها' + (due ? ' · <b>' + ard(due) + '</b> للمراجعة' : '') + '</small></div>' +
    '<div class="stp-loctl"><button class="big" data-stx="losay">🔊 اسمعها</button><button data-stx="lonat">🇨🇳 مثل الصينيين</button><button data-stx="lohint">💡 المعنى</button></div>' +
    (L.hint || done ? '<div class="stp-loar">' + esc(e.ar) + '</div>' : '') +
    '<p class="stp-lohow">' + (done ? '' : 'رتّب الكلمات بنفس ترتيب اللي سمعته — اضغط الكلمة حتى تنزل وتسمعها.') + '</p>' +
    '<div class="stp-lorow" dir="ltr" data-ex="LO">' + [...Array(n).keys()].map(p => {
      const i = L.pl[p];
      if (i == null) return '<span class="stp-tl box">' + ard(p + 1) + '</span>';
      const t = e.tk[i], good = done ? e.tk[p].zh === t.zh : null;
      return '<button class="stp-tl put' + (done ? ' r-' + t.r + (good ? ' good' : ' bad') : '') + '" data-ti="' + p + '" data-stx="lounput" data-k="' + p + '"' + (done ? ' disabled' : '') + '><b>' + esc(t.py) + '</b>' + (hz || done ? '<i>' + esc(t.zh) + '</i>' : '') + '</button>';
    }).join('') + '</div>';
  if (!done) h += '<div class="stp-lopool" dir="ltr">' + L.ord.filter(i => !L.pl.includes(i)).map(i => tile(i, '', 'loput')).join('') + '</div>' + (L.pl.length ? '<button class="stp-lnk" data-stx="loreset">↺ رجّع الكل</button>' : '');
  else h += '<div class="stp-res ' + (ok ? 'ok' : 'no') + '">' + (ok ? '👏 صح! الترتيب مضبوط.' : '🔁 الترتيب الصح بالملوّن — الأحمر بغير مكانه.') + '</div>' +
    '<div class="stp-loans" dir="ltr" data-ex="LOA">' + e.tk.map((t, i) => '<span data-ti="' + i + '" class="stp-t r-' + t.r + '">' + esc(t.py) + '</span>').join(' ') + '</div>' +
    '<div class="stp-loctl"><button data-stx="loseq">🧩 خانة خانة</button><button data-stx="lorec">🎙️ قلها</button>' + (ok ? '' : '<button data-stx="loretry">🔁 عيدها</button>') + '<button class="big" data-stx="lonext">⏭️ التالية</button></div>';
  h += '<div class="stp-rec" id="stpRec" hidden></div></div>';
  return h;
}
function loCheck() {
  const L = LO(), e = EX[L.k]; if (L.pl.length < e.tk.length) return;
  const ok = L.pl.every((i, p) => e.tk[i].zh === e.tk[p].zh);
  L.st = ok ? 1 : 2; loGrade(ok); render();
  if (ok) setTimeout(() => playFull(e.zh, e.tk, 1, '[data-ex="LOA"]', false), 250);
}

function savedBox() {
  const v = UI.saved; if (!v) return '';
  if (v.err) return '<div class="stp-saved no">❌ ما انحفظت: ' + esc(v.err) + '</div>';
  return '<div class="stp-saved' + (v.ok ? '' : ' dup') + '"><span>' + (v.ok ? '✅ انحفظت بقاموسك · صار عندك <b>' + ard(v.n) + '</b> جملة' : '📒 هاي الجملة موجودة أصلاً بقاموسك') + '</span><button data-stx="godict">📒 افتح القاموس</button></div>';
}
function aiScore() {
  if (!SR) { recMsg('🤖 التقييم الآلي ما مدعوم بهالمتصفح' + recCtl()); return; }
  if (!RECTGT) return; const tgt = norm(RECTGT.zh);
  recMsg('🔴 قول الجملة هسه… دا أسمعك');
  let done = false; const r = new SR(); r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 3;
  r.onresult = e => { done = true; let best = 0, heard = ''; for (let j = 0; j < e.results[0].length; j++) { const al = e.results[0][j].transcript, sc = lcs(tgt, norm(al)) / (tgt.length || 1); if (sc > best) { best = sc; heard = al; } }
    recMsg('<b class="' + (best >= .8 ? 'ok' : best >= .5 ? 'mid' : 'no') + '">' + (best >= .8 ? '👏 ممتاز' : best >= .5 ? '👍 قريب، عيدها' : '🔁 اسمعها وعيدها') + ' · ' + ard(Math.round(best * 100)) + '٪</b><small dir="ltr">' + esc(heard) + '</small>' + recCtl()); };
  r.onerror = e => { if (!done) { done = true; recMsg((e.error === 'not-allowed' || e.error === 'service-not-allowed' ? '🎙️ اسمح للمايك والتعرّف على الكلام (Siri) من الإعدادات' : '🎙️ ما وصلني صوت، جرّب مرة ثانية') + recCtl()); } };
  r.onend = () => { if (!done) { done = true; recMsg('🎙️ ما وصلني صوت، جرّب مرة ثانية' + recCtl()); } };
  try { r.start(); setTimeout(() => { try { r.stop(); } catch (e) {} }, 7000); } catch (e) { recMsg('ما گدرت أشغّل المايك' + recCtl()); }
}
document.addEventListener('toggle', e => {
  const d = e.target; if (!d || !d.matches || !d.matches('.stp-nbs')) return;
  const id = d.dataset.nb;
  if (d.open) { UI.nbo.add(id); const bx = d.querySelector('.stp-nbb'); if (bx && !bx.innerHTML && SECB[id]) bx.innerHTML = SECB[id](); } else UI.nbo.delete(id);
}, true);
window.BKSTP = { valid, zhTokens, zhStr, arOf, pyText: st => pyHTML(zhTokens(st), true), randomState, optsFor, apply, data: () => D, cur, M, newChallenge };
})();
