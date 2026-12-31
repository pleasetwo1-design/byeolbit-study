/* 진단평가: 학원의 레벨테스트처럼 단원마다 2문제씩 풀어 어디가 약한지 찾고, 먼저 공부할 단원을 알려 줘요 (서버 없이 이 기기 안에만 기록) */
(function () {
  var D = { list: [], i: 0, ans: [], world: null, done: false };
  function store() { var s = S.s; s.diag = s.diag || { hist: [] }; s.diag.hist = s.diag.hist || []; return s.diag; }
  var SUBS = { math: '수학', korean: '국어', english: '영어', know: '과학·사회', reading: '독해' };

  /* 12/29 사장님: 진단 결과가 매일 공부로 이어지게. 살펴볼 단원은 잠겨 있어도 연습할 수 있고, 연습해서 깨기 전까지 '오늘의 미션'에 먼저 나와요(이 기기 안에서만) */
  function focus() { var d = S.s.diag; return d && Array.isArray(d.focus) ? d.focus : []; }
  function inFocus(id) { return focus().filter(function (f) { return f && f.g === W.grade && f.id === id; }); }
  var ounl = W.unlocked;
  W.unlocked = function (stage) { return ounl.apply(this, arguments) || W.stars(stage.id) > 0 || inFocus(stage.id).length > 0 || isGood(stage.id); };
  function isGood(id) { var d = S.s.diag; return !!d && Array.isArray(d.good) && d.good.some(function (f) { return f && f.g === W.grade && f.id === id; }); }
  A.focusNext = function () {
    var l = focus(), i, st;
    for (i = 0; i < l.length; i++) if (l[i] && l[i].g === W.grade && !l[i].done && (st = W.find(l[i].id))) return st;
    return null;
  };
  var ores = A.result;
  A.result = function () {
    var B = A.B;
    if (B && B.mode === 'stage' && B.stage && B.hearts > 0 && B.ok / B.n >= 0.6) inFocus(B.stage.id).forEach(function (f) { f.done = true; });
    return ores.apply(this, arguments);
  };

  A.diag = function () {
    A.B = null;
    var h = store().hist.slice(-4).reverse().map(function (x) {
      return '<div class="li">' + x.date + ' · ' + x.sub + ' · ' + x.g + '학년 · ' + x.ok + '/' + x.n + '<div class="meta">살펴볼 단원: ' + (x.weak.length ? V.esc(x.weak.join(', ')) : '없음, 잘하고 있어요!') + '</div></div>';
    }).join('') || '<div class="hint">아직 진단 기록이 없어요.</div>';
    var btns = W.worlds.map(function (w) {
      var n = W.stageList(w).filter(function (s) { return !s.boss && s.gen; }).length;
      return n ? '<button class="btn alt" style="margin-bottom:8px" data-act="dstart:' + w.id + '">' + (SUBS[w.id] || w.name) + ' 진단 <small>(' + n + '단원 · ' + (n * 2) + '문제)</small></button>' : '';
    }).join('');
    V.render(
      V.top('home', '진단평가') +
      '<div class="card"><h3>📋 ' + W.grade + '학년 진단평가</h3><details class="info"><summary>ⓘ 설명</summary><div class="hint">학원의 레벨테스트처럼 단원마다 2문제씩 풀어요. 풀 때는 맞았는지 알려 주지 않고, 끝나면 단원별로 잘하는지 · 더 연습할지 알려 줘요.<br>시간 제한은 없어요. 어려우면 끝까지 천천히 풀어 봐요.</div></details></div>' +
      btns + '<div class="card list"><h3>최근 진단 기록</h3>' + h + '</div>'
    );
  };

  A.diagStart = function (wid) {
    var w = W.worlds.filter(function (x) { return x.id === wid; })[0]; if (!w) return;
    var stages = W.stageList(w).filter(function (s) { return !s.boss && s.gen; }), list = [], seen = {};
    stages.forEach(function (st) {
      var got = 0, tries = 0;
      while (got < 2 && tries++ < 40) {
        var q; try { q = W.make(st); } catch (e) { continue; }
        if (!q || !q.choices) continue;
        var key = q.q + (q.passage || ''); if (seen[key] || (tries < 30 && G.sameRound(q, seen))) continue;
        seen[key] = 1; G.markRound(q, seen); q.fromStage = st.id; q.fromName = st.name; list.push(q); got++;
      }
    });
    if (list.length < 2) { V.toast('문제를 만들지 못했어요'); return; }
    D.list = list; D.i = 0; D.ans = []; D.world = w; D.done = false;
    A.diagQ();
  };

  A.diagQ = function () {
    var q = D.list[D.i], n = D.list.length;
    A.B = { mode: 'contest', q: q }; A.padData = null;
    var ch = q.choices.map(function (c, k) { return '<button class="choice" data-act="dpick:' + k + '">' + c + '</button>'; }).join('');
    V.render(
      V.top('home', '진단평가') +
      '<div class="cbar"><span class="chip">' + (D.i + 1) + ' / ' + n + '</span><span class="chip">' + V.esc(q.fromName) + '</span></div>' +
      '<div class="cprog"><div style="width:' + (D.i / n * 100) + '%"></div></div>' +
      (q.passage ? '<div class="passage">' + q.passage + '</div>' : '') +
      '<div class="qbox">' + q.q + ((q.say && !q.sayAfter) ? '<div style="text-align:center;margin-top:6px"><button class="btn ghost" style="display:inline-block;width:auto;padding:8px 16px;font-size:16px" data-act="say">🔊 발음 듣기</button></div>' : '') + '</div>' +
      '<div style="text-align:center;margin:-4px 0 12px"><button class="btn ghost" style="display:inline-block;width:auto;padding:8px 18px;font-size:16px" data-act="pad">✏️ 연습장</button></div>' +
      '<div id="choices">' + ch + '</div>'
    );
  };

  A.diagPick = function (k) {
    if (D.done || D.picking) return; D.picking = true;
    document.querySelectorAll('.choice').forEach(function (b, j) { b.disabled = true; if (j === +k) b.classList.add('sel'); });
    D.ans[D.i] = +k;
    setTimeout(function () {
      D.picking = false; if (D.done) return;
      if (D.i >= D.list.length - 1) A.diagFinish(); else { D.i++; A.diagQ(); }
    }, 280);
  };

  A.diagFinish = function () {
    if (D.done) return; D.done = true; S.touch();
    var by = {}, order = [], ok = 0, wrong = [];
    D.list.forEach(function (q, i) {
      var good = D.ans[i] === q.ans;
      try { S.rec(q, good); } catch (e) {}
      var u = by[q.fromId = q.fromStage] = by[q.fromStage] || { id: q.fromStage, name: q.fromName, ok: 0, n: 0 };
      if (u.n === 0) order.push(u);
      u.n++; if (good) { u.ok++; ok++; } else { wrong.push(i); try { S.addWrong(q); } catch (e) {} }
    });
    var weak = order.filter(function (u) { return u.ok < u.n; }).map(function (u) { return u.name; });
    var d = new Date(), date = (d.getMonth() + 1) + '/' + d.getDate(), c = store();
    c.hist.push({ date: date, g: W.grade, sub: SUBS[D.world.id] || D.world.name, ok: ok, n: D.list.length, weak: weak });
    if (c.hist.length > 20) c.hist.shift();
    /* 같은 과목을 다시 진단하면 그 과목의 목록을 새 결과로 바꿔요. 많이 틀린 단원부터 */
    c.focus = focus().filter(function (f) { return !(f.g === W.grade && f.w === D.world.id); }).concat(
      order.filter(function (u) { return u.ok < u.n; }).sort(function (a, b) { return a.ok - b.ok; }).map(function (u) { return { g: W.grade, w: D.world.id, id: u.id, done: false }; }));
    /* '잘해요'가 나온 단원은 잠겨 있어도 열어요 */
    c.good = (c.good || []).filter(function (f) { return !(f.g === W.grade && f.w === D.world.id); }).concat(
      order.filter(function (u) { return u.ok === u.n; }).map(function (u) { return { g: W.grade, w: D.world.id, id: u.id }; }));
    if (A.focusToday) A.focusToday();
    S.addCoins(ok); S.addXp(ok * 3);
    try { S.logEvent('진단평가 ' + (SUBS[D.world.id] || '') + ' ' + ok + '/' + D.list.length); } catch (e) {}
    S.save(); A.B = null;
    D.result = { order: order, ok: ok, n: D.list.length, wrong: wrong, coins: ok, weak: weak };
    A.diagResult();
  };

  A.diagResult = function () {
    var R2 = D.result; if (!R2) return A.diag();
    var rows = R2.order.map(function (u) {
      var lv = u.ok === u.n ? ['🟢', '잘해요'] : u.ok ? ['🟡', '조금 더 연습'] : ['🔴', '꼭 살펴봐요'];
      return '<div class="li">' + lv[0] + ' ' + V.esc(u.name) + ' <span class="hint">' + u.ok + '/' + u.n + ' · ' + lv[1] + '</span>' +
        (u.ok < u.n ? '<br><button class="btn mint" style="margin-top:6px;padding:10px 12px;min-height:38px;font-size:15px" data-act="stage:' + u.id + '">이 단원 연습하기</button>' : '') + '</div>';
    }).join('');
    var c = A.course && A.course(), dy = c && c.steps.filter(function (s) { return s.id === 'dy'; })[0];
    var inToday = !!dy && !c.paid && !c.done.dy && R2.order.some(function (u) { return u.ok < u.n && u.id === dy.sid; });
    var msg = R2.weak.length ? '살펴볼 단원 ' + R2.weak.length + '개를 찾았어요. ' + (inToday ? '오늘의 미션에도 나와요.' : '아래에서 바로 연습할 수 있어요. 오늘의 미션에는 한 번에 한 단원씩 나와요.') : '모든 단원을 잘해요!' + (window.APP_CFG && APP_CFG.contest ? ' 경시대회에 도전해 봐도 좋아요.' : ' 다음 단원에도 도전해 봐요.');
    V.render(
      V.top('home', '진단 결과') +
      '<div class="card"><h3>' + (SUBS[D.world.id] || D.world.name) + ' 진단 결과: ' + R2.ok + ' / ' + R2.n + '</h3><div class="hint">' + msg + '</div><div style="margin-top:8px"><span class="reward">🪙 +' + R2.coins + '</span></div></div>' +
      '<div class="card list"><h3>단원별 결과</h3>' + rows + '</div>' +
      (R2.wrong.length ? '<button class="btn mint" data-act="dwrong">틀린 문제 풀이 보기 (' + R2.wrong.length + '개)</button><div style="height:10px"></div>' : '') +
      '<button class="btn alt" data-act="diag">다른 과목 진단하기</button><div style="height:10px"></div><button class="btn ghost" data-act="home">홈으로</button>'
    );
  };

  A.diagWrong = function () {
    var R2 = D.result; if (!R2) return A.diag();
    var h = R2.wrong.map(function (i) {
      var q = D.list[i], mine = D.ans[i];
      return '<div class="card wq"><div class="hint">' + V.esc(q.fromName) + '</div><div class="qbox" style="box-shadow:none;padding:0 0 8px">' + (q.passage ? '<div class="passage">' + q.passage + '</div>' : '') + q.q + '</div>' +
        '<div class="fb no"><b>내 답: ' + (mine == null ? '(못 풀었어요)' : q.choices[mine]) + '</b></div>' +
        '<div class="fb ok"><b>정답: ' + q.choices[q.ans] + '</b><div class="expl">' + q.exp + '</div></div></div>';
    }).join('');
    V.render(V.top('home', '틀린 문제 풀이') + h + '<button class="btn alt" data-act="dres">결과로 돌아가기</button>');
  };

  A.acts.diag = A.diag;
  A.acts.dstart = function (id) { A.diagStart(id); };
  A.acts.dpick = A.diagPick; A.acts.dwrong = A.diagWrong; A.acts.dres = A.diagResult;
})();
