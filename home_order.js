/* 12/22 사장님: 첫 화면 순서와 과목 고르기. 홈 카드를 만드는 파일들보다 뒤, boot.js 앞에 불러요.
   순서: 캐릭터 → 이어서 모험 → 오늘의 미션(목표·학습 코스·이번 주 목표를 합침) → 과목별 단원 지도 → 몬스터 도감 */
(function () {
  var NAMES = { math: '수학', korean: '국어', english: '영어', know: '과학·사회', reading: '독해' };

  function picked() {
    var id = S.s.hsub;
    return W.worlds.some(function (w) { return w.id === id; }) ? id : '';
  }
  /* 고른 과목 안에서 아직 안 깬 첫 단원, 다 깼으면 별이 가장 적은 단원 */
  function nextOf(id) {
    var list = W.stageList(W.world(id)).filter(function (s) { return W.unlocked(s); }), best = list[0], i;
    for (i = 0; i < list.length; i++) if (W.stars(list[i].id) === 0) return list[i];
    for (i = 1; i < list.length; i++) if (W.stars(list[i].id) < W.stars(best.id)) best = list[i];
    return best;
  }
  A.nextOf = nextOf;
  var on = A.nextStage;
  A.nextStage = function () { var id = picked(); return (id && nextOf(id)) || on.apply(this, arguments); };

  A.subjTabs = function (cur) {
    return '<div class="subj">' + W.worlds.map(function (w) {
      return '<button class="' + (w.id === cur ? 'on' : '') + '" aria-pressed="' + (w.id === cur) + '" data-act="hsub:' + w.id + '">' + (NAMES[w.id] || V.esc(w.name)) + '</button>';
    }).join('') + '</div>';
  };
  function goBtn(nx) {
    var b = document.querySelector('#app .m2'); if (!b) return;
    b.setAttribute('data-act', 'world:' + nx.world);
    b.querySelector('.go-mon').innerHTML = Art.monsterOf(nx);
    b.querySelector('.go-t small').textContent = (NAMES[nx.world] ? NAMES[nx.world] + ' · ' : '') + nx.name;
  }
  /* 과목을 누르면 지도와 '이어서 모험'만 바꿔요(화면 위치는 그대로) */
  A.acts.hsub = function (id) {
    S.s.hsub = id; S.save();
    var nx = A.nextStage(), box = document.getElementById('pathc');
    if (box) box.innerHTML = A.pathHtml(nx);
    goBtn(nx);
  };

  function row(done, act, t, sub, n) {
    return '<button class="mission link' + (done ? ' done' : '') + '" data-act="' + act + '"><div class="ck">' + (done ? '✓' : '') + '</div><div class="t">' + t + '<small>' + sub + '</small></div><div class="n">' + n + '</div><div class="go">›</div></button>';
  }
  /* '오늘의 미션' 한 칸: 틀린 문제(있을 때만) → 오늘의 단원 → 문제 10개 → 책 읽기, 맨 아래 이번 주 목표.
     보상 조건은 합치기 전과 같아요. 위 두 줄은 상자(course_plus.js), 아래 두 줄은 미션 보너스(S.allDone) */
  function missionHtml() {
    var s = S.s, d = s.day, c = A.course(), m = Math.min(d.math, 5), l = Math.min(d.lang, 5), rows = [];
    c.steps.forEach(function (x) {
      var ok = !!c.done[x.id];
      rows.push([ok, x.id === 'rv' ? 'review' : 'stage:' + x.sid, x.id === 'rv' ? x.t : NAMES[x.sub] + ' · ' + V.esc(x.t), V.esc(x.d), ok ? '1/1' : '0/1']);
    });
    var box = c.steps.length > 1 ? '틀린 문제와 오늘의 단원' : '오늘의 단원';
    rows.push([m + l >= 10, 'mission:' + (m < 5 ? 'math' : l < 5 ? 'lang' : 'any'), '문제 10개 풀기', '수학 ' + m + '/5 · 국어·영어 ' + l + '/5', (m + l) + '/10']);
    rows.push([d.read >= 1, 'mission:reading', '책 읽기 1번', '기록, 타이머, 독해 중 하나', Math.min(d.read, 1) + '/1']);
    var done = rows.filter(function (r) { return r[0]; }).length, w = s.week, G = R.weekGoal;
    var ws = Math.min(w.solved, G.solved), wr = Math.min(w.reads, G.reads), fz = '';
    if (s.gotFreeze === S.today()) fz = '🛡️ 7일 연속! 연속 보호권을 받았어요.';
    else if (s.usedFreeze === S.today()) fz = '🛡️ 어제 쉬었지만 보호권으로 연속 기록을 지켰어요.';
    else fz = '🛡️ 보호권 ' + (s.freeze || 0) + '/2 · 7일 연속으로 오면 받고, 하루 쉬어도 연속 기록을 지켜 줘요.';
    return '<div class="card goalc"><h3>오늘의 미션 <small>' + (done === rows.length ? '모두 완료! 🎉' : done + '/' + rows.length) + '</small></h3>' +
      rows.map(function (r) { return row.apply(null, r); }).join('') +
      '<div class="rw"><span' + (c.paid ? ' class="got"' : '') + '>' + (c.paid ? '✓ ' : '') + box + ' 🎁 🪙40</span><span' + (d.bonus ? ' class="got"' : '') + '>' + (d.bonus ? '✓ ' : '') + '문제 10개와 책 읽기 🪙50</span></div>' +
      '<div class="hint">' + fz + '</div>' +
      '<div class="wkl"><div class="gmeta"><b>이번 주 목표</b><span>문제 ' + ws + '/' + G.solved + ' · 책 ' + wr + '/' + G.reads + (w.claimed ? ' · 받았어요 ✓' : ' → 🪙' + G.coins) + '</span></div>' +
      '<div class="bar goalbar"><div style="width:' + Math.round((ws / G.solved + wr / G.reads) * 50) + '%"></div></div>' +
      (R.weekDone() && !w.claimed ? '<button class="btn mint" data-act="claimweek">주간 보상 받기 🪙' + G.coins + '</button>' : '') +
      (A.goalLine ? A.goalLine() : '') + '</div></div>';
  }

  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    var app = document.getElementById('app'), hl = app.querySelector('.hm-l'), hr = app.querySelector('.hm-r');
    if (!hl || !hr || hl.querySelector('.goalc')) return;
    hl.insertAdjacentHTML('beforeend', missionHtml());
    var p = document.getElementById('pathc'); if (p) hr.insertBefore(p, hr.firstChild);
    goBtn(A.nextStage());
  };
})();
