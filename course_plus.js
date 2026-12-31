/* 오늘의 단원과 틀린 문제 다시 풀기를 고르고, 둘 다 끝내면 상자를 줘요(이 기기 안에서만 계산). 화면은 home_order.js의 '오늘의 미션' 칸 */
(function () {
  var REWARD = 40;

  /* 오늘의 단원: 과목이 날마다 돌아가요. 그 과목에 자주 틀린 단원이 있으면 그것, 없으면 다음 단원 */
  function dayStage() {
    var f = A.focusNext && A.focusNext();
    if (f) return { s: f, d: '살펴볼 단원' };
    var d = new Date(), n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    var w = W.worlds[n % W.worlds.length], st = S.s.stats, weak = null;
    var list = W.stageList(w).filter(function (s) { return !s.boss && W.unlocked(s); });
    Object.keys(st).forEach(function (k) {
      var x = st[k], t = x.r + x.w; if (t < 3 || x.r / t >= 0.7) return;
      var s = list.filter(function (y) { return y.name === x.topic || y.name.indexOf(x.topic + ':') === 0; })[0];
      if (s && (!weak || x.r / t < weak.rate)) weak = { s: s, rate: x.r / t };
    });
    return weak ? { s: weak.s, d: '자주 틀린 단원' } : { s: A.nextOf(w.id), d: '오늘의 단원' };
  }
  function compose() {
    var steps = [], due = S.dueWrong().length, dy = dayStage();
    if (due) steps.push({ id: 'rv', t: '틀린 문제 다시 풀기', d: Math.min(5, due) + '문제' });
    if (dy.s) steps.push({ id: 'dy', t: dy.s.name, d: dy.d, sid: dy.s.id, sub: dy.s.world });
    return steps;
  }
  /* 예전 모양의 코스나 학년이 바뀐 코스는 다시 짜요. 오늘 이미 받은 상자는 다시 주지 않아요 */
  function stale(c) {
    var all = W.allStages();
    return c.steps.some(function (s) { return s.id !== 'rv' && (s.id !== 'dy' || !all.some(function (x) { return x.id === s.sid; })); });
  }
  A.course = function () {
    var d = S.s.day, c = d.course;
    if (!c || stale(c)) {
      var old = c || { done: {}, paid: false };
      c = d.course = { steps: compose(), done: {}, paid: old.paid };
      c.steps.forEach(function (s) { if (old.paid || old.done[s.id] && s.id === 'rv') c.done[s.id] = 1; });
      S.save();
    }
    return c;
  };

  /* 진단을 마치면 아직 안 한 오늘의 단원을 살펴볼 단원으로 바꿔요 */
  A.focusToday = function () {
    var c = S.s.day.course, old, y;
    if (!c || c.paid || c.done.dy) return;
    old = c.steps.filter(function (s) { return s.id === 'dy'; })[0];
    /* 다시 진단해 살펴볼 단원이 없어지면 예전 단원(다시 잠길 수 있음)을 남기지 않고 오늘의 단원을 새로 골라요 */
    if (!A.focusNext() && !(old && (old.d === '살펴볼 단원' || !(W.find(old.sid) && W.unlocked(W.find(old.sid)))))) return;
    y = dayStage(); if (!y.s) return;
    c.steps = c.steps.filter(function (s) { return s.id !== 'dy'; }).concat({ id: 'dy', t: y.s.name, d: y.d, sid: y.s.id, sub: y.s.world });
  };

  var or = A.result;
  A.result = function () {
    var B = A.B, mode = B && B.mode, st = B && B.stage, win = B && B.hearts > 0 && B.ok / B.n >= 0.6;
    or.apply(this, arguments);
    var c = S.s.day.course; if (!c || c.paid || !win) return;
    c.steps.forEach(function (s) {
      if (s.id === 'rv' && mode === 'review') c.done.rv = 1;
      if (s.sid && mode === 'stage' && st && st.id === s.sid) c.done[s.id] = 1;
    });
    if (c.steps.every(function (s) { return c.done[s.id]; })) {
      c.paid = true; S.addCoins(REWARD); S.addXp(REWARD);
    S.save();
      V.modal('<div style="text-align:center"><div style="font-size:64px">🎁</div><h2>상자를 열었어요!</h2><p>오늘의 단원까지 마쳐서 🪙 ' + REWARD + ' · 경험치 ' + REWARD + '을 받았어요.</p><button class="btn" data-close="1">좋아요</button></div>');
      V.beep('win');
    } else S.save();
  };
})();
