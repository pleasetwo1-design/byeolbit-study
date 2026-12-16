/* 홈 화면 개선: 오늘의 길(다음 스테이지), 오늘 목표·연속 학습, 연속 보호권, 도감 성장 막대 */
(function () {
  var GOAL = 10;

  /* 연속 보호권: 7일 연속마다 1개(최대 2개). 하루 빠져도 보호권 1개가 연속 기록을 지켜 줘요 */
  S.touch = function () {
    var s = S.s, t = S.today();
    if (s.lastDay === t) return;
    s.freeze = s.freeze || 0;
    var y = new Date(); y.setDate(y.getDate() - 1);
    var y2 = new Date(); y2.setDate(y2.getDate() - 2);
    if (s.lastDay === S.fmt(y)) s.streak = s.streak + 1;
    else if (s.lastDay === S.fmt(y2) && s.freeze > 0 && s.streak > 0) { s.freeze--; s.streak = s.streak + 1; s.usedFreeze = t; }
    else s.streak = 1;
    if (s.streak > s.maxStreak) s.maxStreak = s.streak;
    if (s.streak > 0 && s.streak % 7 === 0 && s.freeze < 2) { s.freeze++; s.gotFreeze = t; }
    s.lastDay = t;
  };

  function pathHtml(nx) {
    var w = W.world(nx.world), list = W.stageList(w), i = 0, k;
    for (k = 0; k < list.length; k++) if (list[k].id === nx.id) i = k;
    var from = Math.max(0, Math.min(i - 1, list.length - 5)), nodes = '';
    for (k = from; k < Math.min(list.length, from + 5); k++) {
      var st = list[k], stars = W.stars(st.id), cur = st.id === nx.id, un = W.unlocked(st);
      var face = cur ? Art.monsterOf(st, { shadow: false }) : stars > 0 ? '<b class="pk">' + (stars >= 3 ? '⭐' : '✓') + '</b>' : un ? '<b class="pk">●</b>' : '<b class="pk">🔒</b>';
      nodes += '<button class="pn' + (cur ? ' cur' : stars > 0 ? ' done' : '') + (un ? '' : ' lk') + '" data-act="stage:' + st.id + '"><span class="pf">' + face + '</span><small>' + V.esc(st.name) + '</small></button>';
    }
    return '<div class="card pathc"><h3>오늘의 길 <small>' + V.esc(w.name) + '</small></h3><div class="pline">' + nodes + '</div>' +
      '<div class="hint">동그라미가 큰 곳이 오늘 갈 곳이에요!</div></div>';
  }
  function goalHtml() {
    var s = S.s, d = s.day, n = (d.math || 0) + (d.lang || 0), pct = Math.min(100, Math.round(n / GOAL * 100)), done = n >= GOAL;
    var fz = s.freeze || 0, msg = '';
    if (s.gotFreeze === S.today()) msg = '<div class="hint">🛡️ 7일 연속! 연속 보호권을 받았어요.</div>';
    else if (s.usedFreeze === S.today()) msg = '<div class="hint">🛡️ 어제 쉬었지만 보호권으로 연속 기록을 지켰어요.</div>';
    return '<div class="card goalc"><h3>오늘의 목표 <small>' + (done ? '달성! 🎉' : n + '/' + GOAL + '문제') + '</small></h3>' +
      '<div class="bar goalbar"><div style="width:' + pct + '%"></div></div>' +
      '<div class="gmeta"><span>🔥 연속 ' + s.streak + '일</span><span>🛡️ 보호권 ' + fz + '/2</span></div>' + msg +
      '<div class="hint">7일 연속으로 오면 보호권을 받아요. 하루 쉬어도 연속 기록을 지켜 줘요.</div></div>';
  }
  function growHtml() {
    var all = W.allStages().length, c = S.cleared(), nextMs = [5, 10, 20, 30, 50, 80, 120].filter(function (x) { return x > c; })[0];
    return '<div class="card"><h3>몬스터 도감 <small>' + c + '/' + all + '</small></h3><div class="bar goalbar"><div style="width:' + Math.round(c / all * 100) + '%"></div></div>' +
      '<div class="hint">' + (nextMs ? (nextMs - c) + '마리만 더 만나면 ' + nextMs + '마리 달성!' : '대단해요! 많은 몬스터를 만났어요.') + '</div></div>';
  }

  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    var hl = document.querySelector('.hm-l'), hr = document.querySelector('.hm-r');
    if (!hl || document.getElementById('pathc')) return;
    S.save();
    var nx = A.nextStage(), box = document.createElement('div');
    box.id = 'pathc'; box.innerHTML = pathHtml(nx);
    var go = hl.querySelector('.m2'); if (go && go.nextSibling) hl.insertBefore(box, go.nextSibling); else hl.appendChild(box);
    var g = document.createElement('div'); g.innerHTML = goalHtml() + growHtml();
    if (hr) hr.insertBefore(g, hr.firstChild);
  };
})();
