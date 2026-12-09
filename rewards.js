/* 보상: 칭호, 출석, 주간 목표, 도감. 모두 코인으로만 보상하고 확률 뽑기는 없어요 */
var R = {};

R.bossCount = function () {
  var n = 0; W.worlds.forEach(function (w) { if (W.stars(w.id + '-boss') > 0) n++; }); return n;
};
R.allMathMax = function () {
  var w = W.world('math');
  return w.stages.every(function (s) { var m = S.s.mast[s.id]; return m && m.lv >= 3; });
};
R.titles = [
  { id: 'first', name: '첫 걸음', desc: '첫 스테이지 클리어', ok: function () { return S.cleared() >= 1; } },
  { id: 'solver50', name: '문제 사냥꾼', desc: '문제 50개 풀기', ok: function () { return S.s.totals.solved >= 50; } },
  { id: 'solver300', name: '문제 대장', desc: '문제 300개 풀기', ok: function () { return S.s.totals.solved >= 300; } },
  { id: 'right100', name: '정답 콜렉터', desc: '정답 100개 맞히기', ok: function () { return S.s.totals.right >= 100; } },
  { id: 'combo10', name: '콤보 달인', desc: '10연속 정답', ok: function () { return S.s.totals.bestCombo >= 10; } },
  { id: 'stars15', name: '별 수집가', desc: '별 15개 모으기', ok: function () { return S.totalStars() >= 15; } },
  { id: 'stars40', name: '별빛 대장', desc: '별 40개 모으기', ok: function () { return S.totalStars() >= 40; } },
  { id: 'boss1', name: '보스 사냥꾼', desc: '보스 1마리 물리치기', ok: function () { return R.bossCount() >= 1; } },
  { id: 'boss5', name: '왕국 정복자', desc: '보스 5마리 모두 물리치기', ok: function () { return R.bossCount() >= 5; } },
  { id: 'cards10', name: '도감 수집가', desc: '몬스터 10종 만나기', ok: function () { return S.cleared() >= 10; } },
  { id: 'streak3', name: '꾸준이', desc: '3일 연속 출석', ok: function () { return S.s.maxStreak >= 3; } },
  { id: 'streak7', name: '일주일의 힘', desc: '7일 연속 출석', ok: function () { return S.s.maxStreak >= 7; } },
  { id: 'books3', name: '책 읽는 아이', desc: '독서 기록 3권', ok: function () { return S.s.reads.length >= 3; } },
  { id: 'books10', name: '독서왕', desc: '독서 기록 10권', ok: function () { return S.s.reads.length >= 10; } },
  { id: 'news3', name: '꼬마 기자', desc: '신문 요약에 보호자 도장 3번', ok: function () { return (S.s.news || []).filter(function (e) { return e.status === 'ok'; }).length >= 3; } },
  { id: 'news10', name: '신문 박사', desc: '신문 요약에 보호자 도장 10번', ok: function () { return (S.s.news || []).filter(function (e) { return e.status === 'ok'; }).length >= 10; } },
  { id: 'mathmax', name: '수학 달인', desc: '수학 모든 단원 난이도 최고 단계', ok: function () { return R.allMathMax(); } }
];
R.title = function (id) { for (var i = 0; i < R.titles.length; i++) if (R.titles[i].id === id) return R.titles[i]; return null; };

/* 새로 얻은 칭호 목록을 돌려주고 코인을 줘요 */
R.check = function () {
  var got = [];
  R.titles.forEach(function (t) {
    if (S.s.titles.indexOf(t.id) < 0 && t.ok()) { S.s.titles.push(t.id); S.addCoins(20); got.push(t); }
  });
  return got;
};

/* 출석 보상: 7일 주기로 점점 커져요 */
R.attendance = function () {
  var s = S.s, t = S.today();
  if (s.att.last === t || s.streak < 1) return 0;
  var amt = [10, 10, 15, 15, 20, 20, 50][(s.streak - 1) % 7];
  s.att.last = t; S.addCoins(amt);
  return amt;
};

/* 주간 목표: 이번 주 문제 50개와 독서 3번 */
R.weekGoal = { solved: 50, reads: 3, coins: 80 };
R.weekDone = function () { var w = S.s.week; return w.solved >= R.weekGoal.solved && w.reads >= R.weekGoal.reads; };
R.claimWeek = function () {
  var w = S.s.week;
  if (w.claimed || !R.weekDone()) return 0;
  w.claimed = true; S.addCoins(R.weekGoal.coins);
  return R.weekGoal.coins;
};

/* 도감 */
R.cards = function () {
  return W.allStages().map(function (s) { return { stage: s, got: W.stars(s.id) > 0 }; });
};
