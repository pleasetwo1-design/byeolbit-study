/* 오늘의 학습 코스: 하루 10~15분 코스를 자동으로 만들고, 끝내면 큰 보상을 줘요 (모두 이 기기 안에서만 계산) */
(function () {
  var REWARD = 40, ROLES = { rv: '🔁', wk: '🎯', nx: '🗺️', ex: '✏️' };

  function weakStage() {
    var best = null, st = S.s.stats;
    Object.keys(st).forEach(function (k) {
      var x = st[k], n = x.r + x.w; if (n < 3) return;
      var rate = x.r / n; if (rate >= 0.7) return;
      if (!best || rate < best.rate) best = { topic: x.topic, rate: rate };
    });
    if (!best) return null;
    var all = W.allStages(), i;
    for (i = 0; i < all.length; i++) if (all[i].name === best.topic && !all[i].boss && W.unlocked(all[i])) return all[i];
    return null;
  }
  function compose() {
    var steps = [], used = {}, nx = A.nextStage(), wk = weakStage(), due = S.dueWrong().length;
    if (due) steps.push({ id: 'rv', t: '틀린 문제 다시 풀기', d: Math.min(5, due) + '문제' });
    if (wk) { steps.push({ id: 'wk', t: wk.name, d: '약한 단원 연습', sid: wk.id }); used[wk.id] = 1; }
    if (nx && !used[nx.id]) { steps.push({ id: 'nx', t: nx.name, d: '오늘의 새 도전', sid: nx.id }); used[nx.id] = 1; }
    if (steps.length < 2) {
      var ex = W.allStages().filter(function (s) { return !s.boss && !used[s.id] && W.unlocked(s); })[0];
      if (ex) steps.push({ id: 'ex', t: ex.name, d: '한 번 더 연습', sid: ex.id });
    }
    return steps;
  }
  function course() {
    var d = S.s.day;
    if (!d.course) d.course = { steps: compose(), done: {}, paid: false };
    return d.course;
  }

  function cardHtml() {
    var c = course(); if (!c.steps.length) return '';
    var n = 0, rows = c.steps.map(function (s) {
      var ok = c.done[s.id]; if (ok) n++;
      var act = s.id === 'rv' ? 'review' : 'stage:' + s.sid;
      return '<button class="crs' + (ok ? ' ok' : '') + '" data-act="' + act + '"><span class="ci">' + (ok ? '✅' : ROLES[s.id]) + '</span><span class="ct"><b>' + V.esc(s.t) + '</b><small>' + V.esc(s.d) + '</small></span></button>';
    }).join('');
    return '<div class="card crsc"><h3>오늘의 학습 코스 <small>' + (c.paid ? '완료! 🎉' : n + '/' + c.steps.length) + '</small></h3>' +
      '<div class="crsl">' + rows + '</div>' +
      '<div class="hint">' + (c.paid ? '오늘 코스를 모두 끝내서 보상을 받았어요.' : '약 10~15분 · 모두 끝내면 🪙 ' + REWARD + ' 상자를 받아요!') + '</div></div>';
  }

  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    var hl = document.querySelector('.hm-l'); if (!hl || document.getElementById('crsbox')) return;
    var html = cardHtml(); if (!html) return;
    var box = document.createElement('div'); box.id = 'crsbox'; box.innerHTML = html;
    var go = hl.querySelector('.m2'); if (go && go.nextSibling) hl.insertBefore(box, go.nextSibling); else hl.insertBefore(box, hl.firstChild);
    S.save();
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
      V.modal('<div style="text-align:center"><div style="font-size:64px">🎁</div><h2>오늘의 학습 코스 완료!</h2><p>🪙 ' + REWARD + ' · 경험치 ' + REWARD + '을 받았어요. 내일도 새 코스가 기다려요!</p><button class="btn" data-close="1">좋아요</button></div>');
      V.beep('win');
    } else S.save();
  };
})();
