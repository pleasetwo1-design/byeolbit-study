/* 저장소: 기기 안에만 저장해요 (회원가입 없음) */
var S = {};
S.KEY = 'byeolbit-study-v1';

S.ITEMS = [
  { id: 'pet-rabbit', type: 'pet', name: '토끼', price: 0 },
  { id: 'pet-cat', type: 'pet', name: '고양이', price: 40 },
  { id: 'pet-bear', type: 'pet', name: '곰', price: 60 },
  { id: 'pet-fox', type: 'pet', name: '여우', price: 80 },
  { id: 'pet-panda', type: 'pet', name: '판다', price: 100 },
  { id: 'pet-chick', type: 'pet', name: '병아리', price: 120 },
  { id: 'pet-uni', type: 'pet', name: '유니콘', price: 250 },
  { id: 'hat-ribbon', type: 'hat', name: '리본', price: 30 },
  { id: 'hat-cap', type: 'hat', name: '모자', price: 40 },
  { id: 'hat-flower', type: 'hat', name: '꽃', price: 50 },
  { id: 'hat-star', type: 'hat', name: '별', price: 60 },
  { id: 'hat-top', type: 'hat', name: '실크햇', price: 80 },
  { id: 'hat-crown', type: 'hat', name: '왕관', price: 150 },
  { id: 'face-glasses', type: 'face', name: '안경', price: 40 },
  { id: 'face-shades', type: 'face', name: '선글라스', price: 50 },
  { id: 'side-heart', type: 'side', name: '하트', price: 60 },
  { id: 'side-phones', type: 'side', name: '헤드폰', price: 70 },
  { id: 'side-mic', type: 'side', name: '마이크', price: 100 },
  { id: 'side-wand', type: 'side', name: '요술봉', price: 120 },
  { id: 'bg-night', type: 'bg', name: '별빛 무대', price: 0, css: 'linear-gradient(160deg,#5b3fd1,#2a2260)' },
  { id: 'bg-sakura', type: 'bg', name: '벚꽃', price: 40, css: 'linear-gradient(160deg,#ff8fb8,#c46bd8)' },
  { id: 'bg-sea', type: 'bg', name: '바다', price: 60, css: 'linear-gradient(160deg,#35c6e8,#3a55d8)' },
  { id: 'bg-sunset', type: 'bg', name: '노을', price: 80, css: 'linear-gradient(160deg,#ff9a5a,#d8399a)' },
  { id: 'bg-space', type: 'bg', name: '우주', price: 120, css: 'linear-gradient(160deg,#0f0c29,#4a2c8a)' }
];
S.item = function (id) { for (var i = 0; i < S.ITEMS.length; i++) if (S.ITEMS[i].id === id) return S.ITEMS[i]; return null; };

S.fresh = function () {
  return {
    name: '별이', grade: 0, coins: 0, xp: 0, streak: 0, lastDay: '', maxStreak: 0,
    owned: ['pet-rabbit', 'bg-night'],
    eq: { pet: 'pet-rabbit', hat: '', face: '', side: '', bg: 'bg-night' },
    news: [], stats: {}, items: {}, mast: {}, prog: {}, titles: [], wrong: [], reads: [],
    totals: { solved: 0, right: 0, bestCombo: 0 },
    att: { last: '' }, week: { key: '', solved: 0, reads: 0, claimed: false },
    day: { date: '', math: 0, lang: 0, read: 0, bonus: false, logs: 0 },
    pin: '1234', gifts: [], giftList: [{e:'🍦',n:'아이스크림',p:200},{e:'🍪',n:'좋아하는 간식',p:300},{e:'📺',n:'영상 30분 더 보기',p:400},{e:'🎬',n:'가족 영화 보기',p:800},{e:'🍗',n:'먹고 싶은 메뉴 고르기',p:1500},{e:'🎁',n:'작은 문구·장난감',p:2000}], sound: true, music: true, best: {}, seenIntro: false, log: []
  };
};

S.fmt = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
S.today = function () { return S.fmt(new Date()); };
S.weekKey = function () { var d = new Date(); var k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return S.fmt(d); };

S.load = function () {
  var raw = null;
  try { raw = localStorage.getItem(S.KEY); } catch (e) {}
  var st = S.fresh(), bad = {};
  /* 저장 자료가 일부 잘못돼도 나머지는 살려요. 잘못된 원본은 KEY.broken에 따로 보관하고 지우지 않아요 */
  function keep(o) { try { localStorage.setItem(S.KEY + '.broken', JSON.stringify({ at: new Date().toISOString(), data: o })); return true; } catch (e) { return false; } }
  if (raw) {
    var p = null;
    try { p = JSON.parse(raw); } catch (e2) { p = null; }
    if (!p || typeof p !== 'object' || Array.isArray(p)) {
      if (!keep(raw)) S.noSave = true;   /* 보관도 못 하면 원본을 덮어쓰지 않아요 */
    } else {
      var f0 = S.fresh();
      for (var k in p) {
        var v = p[k], d = f0[k];
        if (d === undefined) { st[k] = v; continue; }            /* 나중에 생긴 칸은 그대로 */
        var ok = Array.isArray(d) ? Array.isArray(v) : (d && typeof d === 'object') ? (v && typeof v === 'object' && !Array.isArray(v)) : (typeof v === typeof d);
        if (ok) st[k] = v; else bad[k] = v;
      }
      ['totals', 'att', 'week', 'day', 'eq'].forEach(function (n) { var f = f0[n]; for (var kk in f) if (st[n][kk] == null || typeof st[n][kk] !== typeof f[kk]) { if (st[n][kk] != null) bad[n + '.' + kk] = st[n][kk]; st[n][kk] = f[kk]; } });
      ['wrong', 'reads', 'news', 'gifts', 'giftList', 'log'].forEach(function (n) {
        var a = st[n], out = [];
        for (var i = 0; i < a.length; i++) { if (a[i] && typeof a[i] === 'object') out.push(a[i]); else (bad[n] = bad[n] || []).push(a[i]); }
        st[n] = out;
      });
      ['owned', 'titles'].forEach(function (n) { st[n] = st[n].filter(function (x) { if (typeof x === 'string') return true; (bad[n] = bad[n] || []).push(x); return false; }); });
      for (var b in bad) { keep(bad); break; }
    }
  }
  S.s = st;
  S.rollDay();
  return st;
};
/* 기록을 지우거나 연결을 끊으면 표시를 새로 남겨요. 열려 있던 다른 탭은 이 표시를 보고 새로 열려서,
   지운 기록이 화면에 남거나 다시 저장되지 않아요. 표시에는 시각만 있고 아이 정보는 없어요 */
S.WIPE = 'bb_wipe';
S.wipeNow = function () { try { return localStorage.getItem(S.WIPE) || ''; } catch (e) { return ''; } };
S.wipeSeen = S.wipeNow();
S.markWipe = function () { S.wipeSeen = Date.now() + '-' + Math.random().toString(36).slice(2, 8); try { localStorage.setItem(S.WIPE, S.wipeSeen); } catch (e) { S.wipeSeen = S.wipeNow(); } };
S.checkWipe = function () {
  if (S.leaving) return true;
  if (S.wipeNow() === S.wipeSeen) return false;
  S.leaving = true;
  document.body.innerHTML = '';
  location.reload();
  return true;
};
window.addEventListener('storage', function (e) { if (e.key === S.WIPE || e.key === null) S.checkWipe(); });
window.addEventListener('pageshow', function (e) { if (e.persisted) S.checkWipe(); });
document.addEventListener('visibilitychange', function () { if (!document.hidden) S.checkWipe(); });

S.save = function () { if (S.noSave || S.checkWipe()) return; try { localStorage.setItem(S.KEY, JSON.stringify(S.s)); } catch (e) {} };

S.rollDay = function () {
  var t = S.today(), s = S.s;
  if (s.day.date !== t) s.day = { date: t, math: 0, lang: 0, read: 0, bonus: false, logs: 0 };
  var wk = S.weekKey();
  if (s.week.key !== wk) s.week = { key: wk, solved: 0, reads: 0, claimed: false };
};
S.touch = function () {
  var s = S.s, t = S.today();
  if (s.lastDay === t) return;
  var y = new Date(); y.setDate(y.getDate() - 1);
  s.streak = (s.lastDay === S.fmt(y)) ? s.streak + 1 : 1;
  if (s.streak > s.maxStreak) s.maxStreak = s.streak;
  s.lastDay = t;
};

S.level = function () { return Math.floor(S.s.xp / 100) + 1; };
S.addCoins = function (n) { S.s.coins += n; };
S.addXp = function (n) { S.s.xp += n; };

/* 문제를 풀 때마다 기록: 통계, 항목별 숙련도, 오늘/이번 주 진행 */
S.rec = function (q, ok) {
  var s = S.s, key = q.subject + '/' + q.topic;
  if (!s.stats[key]) s.stats[key] = { r: 0, w: 0, sub: q.subject, topic: q.topic };
  if (ok) s.stats[key].r++; else s.stats[key].w++;
  if (q.ik) {
    var it = s.items[q.ik] || (s.items[q.ik] = { c: 0, w: 0 });
    if (ok) it.c++; else it.w++;
  }
  s.totals.solved++; if (ok) s.totals.right++;
  if (q.subject === 'math') s.day.math++;
  else if (q.subject === 'korean' || q.subject === 'english') s.day.lang++;
  s.week.solved++;
};

/* 적응형 난이도: 4연속 정답이면 한 단계 올리고, 2연속 오답이면 한 단계 내려요 */
S.adapt = function (stageId, ok) {
  var m = S.s.mast[stageId] || (S.s.mast[stageId] = { lv: 2, streak: 0, miss: 0, n: 0 });
  m.n++;
  var change = 0;
  if (ok) { m.streak++; m.miss = 0; } else { m.miss++; m.streak = 0; }
  if (m.streak >= 4 && m.lv < 3) { m.lv++; m.streak = 0; change = 1; }
  if (m.miss >= 2 && m.lv > 1) { m.lv--; m.miss = 0; change = -1; }
  return change;
};

/* 스테이지 결과 저장. 새로 얻은 별 수를 돌려줘요 */
S.stageDone = function (stage, ok, n) {
  var ratio = ok / n, stars = ratio >= 1 ? 3 : ratio >= 0.8 ? 2 : ratio >= 0.6 ? 1 : 0;
  var p = S.s.prog[stage.id] || (S.s.prog[stage.id] = { stars: 0, best: 0, tries: 0 });
  p.tries++;
  var first = p.stars === 0 && stars > 0;
  var gained = Math.max(0, stars - p.stars);
  if (stars > p.stars) p.stars = stars;
  if (ok > p.best) p.best = ok;
  return { stars: stars, first: first, gained: gained };
};
S.totalStars = function () { var t = 0; for (var k in S.s.prog) t += S.s.prog[k].stars; return t; };
S.cleared = function () { var t = 0; for (var k in S.s.prog) if (S.s.prog[k].stars > 0) t++; return t; };

/* 틀린 문제 복습: 1일, 3일, 7일 간격으로 다시 나오고 세 번 맞히면 사라져요 */
S.qkey = function (q) { return q.subject + '|' + q.q + '|' + (q.choices[q.ans]); };
S.addDays = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return S.fmt(d); };
S.addWrong = function (q) {
  var k = S.qkey(q), arr = S.s.wrong;
  for (var i = 0; i < arr.length; i++) if (S.qkey(arr[i]) === k) { arr[i].box = 0; arr[i].due = S.addDays(1); return; }
  q.box = 0; q.due = S.addDays(1);
  arr.unshift(q);
  if (arr.length > 60) arr.length = 60;
};
S.reviewRight = function (q) {
  var k = S.qkey(q), arr = S.s.wrong;
  for (var i = 0; i < arr.length; i++) if (S.qkey(arr[i]) === k) {
    arr[i].box = (arr[i].box || 0) + 1;
    if (arr[i].box >= 3) { arr.splice(i, 1); return true; }
    arr[i].due = S.addDays([1, 3, 7][arr[i].box]);
    return false;
  }
  return false;
};
S.reviewWrong = function (q) {
  var k = S.qkey(q), arr = S.s.wrong;
  for (var i = 0; i < arr.length; i++) if (S.qkey(arr[i]) === k) { arr[i].box = 0; arr[i].due = S.addDays(1); }
};
S.dueWrong = function () { var t = S.today(); return S.s.wrong.filter(function (q) { return !q.due || q.due <= t; }); };

S.missions = function () {
  var d = S.s.day;
  return [
    { t: '수학 5문제 풀기', n: Math.min(d.math, 5), need: 5, go: 'math' },
    { t: '국어·영어 5문제 풀기', n: Math.min(d.lang, 5), need: 5, go: 'lang' },
    { t: '책 읽기 1번 (기록, 타이머, 독해)', n: Math.min(d.read, 1), need: 1, go: 'reading' }
  ];
};
S.allDone = function () {
  var m = S.missions();
  for (var i = 0; i < m.length; i++) if (m[i].n < m[i].need) return false;
  return true;
};
S.logEvent = function (text) {
  S.s.log.unshift({ at: S.today(), text: text });
  if (S.s.log.length > 30) S.s.log.length = 30;
};
