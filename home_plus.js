/* 홈 화면: 연속 보호권, 도감 성장 막대 */
(function () {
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

  function growHtml() {
    var list = W.allStages(), all = list.length, c = list.filter(function (s) { return W.stars(s.id) > 0; }).length;
    var nextMs = [5, 10, 20].filter(function (x) { return x > c && x < all; })[0] || (c < all ? all : 0);
    return '<button class="card growc" data-act="ctab:mon"><h3>몬스터 도감 <small>' + c + '/' + all + ' ›</small></h3><div class="bar goalbar"><div style="width:' + Math.round(c / all * 100) + '%"></div></div>' +
      '<div class="hint">' + (c === 0 ? '첫 몬스터를 만나 보세요! 첫 목표는 ' + nextMs + '마리예요.' : nextMs ? nextMs + '마리까지 ' + (nextMs - c) + '마리 남았어요!' : '몬스터를 모두 만났어요. 대단해요!') + '</div></button>';
  }

  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    var hl = document.querySelector('.hm-l'), hr = document.querySelector('.hm-r');
    if (!hl) return;
    S.save();
    var g = document.createElement('div'); g.innerHTML = growHtml();
    if (hr) hr.insertBefore(g, hr.firstChild);
  };
})();
