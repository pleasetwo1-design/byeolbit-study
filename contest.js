/* 경시대회: 혼자 도전하는 시간제한 대회 모드 (서버 없이 이 기기 안에만 기록) */
(function () {
  var N = 20, LIMIT = 15 * 60;
  var C = { h: null, list: [], i: 0, ans: [], t0: 0, limit: LIMIT, done: false };
  A.contestCfg = { n: N, limit: LIMIT };

  function store() { var s = S.s; s.contest = s.contest || { best: {}, hist: [] }; s.contest.best = s.contest.best || {}; s.contest.hist = s.contest.hist || []; return s.contest; }
  function mmss(sec) { sec = Math.max(0, Math.ceil(sec)); return (sec < 600 ? '0' : '') + Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60); }
  function award(r) { return r >= 0.95 ? ['🥇', '금상'] : r >= 0.85 ? ['🥈', '은상'] : r >= 0.7 ? ['🥉', '동상'] : ['🎖️', '참가상']; }
  function stop() { if (C.h) { clearInterval(C.h); C.h = null; } }

  var ost = A.stopTimer;
  A.stopTimer = function () { stop(); if (ost) ost(); };

  /* 시작 화면 */
  A.contest = function () {
    stop(); A.B = null;
    var g = W.grade, c = store(), b = c.best[g];
    var hist = c.hist.slice(-5).reverse().map(function (x) {
      return '<div class="li">' + x.aw + ' ' + x.date + ' · ' + x.g + '학년 · ' + x.ok + '/' + x.n + ' · <b>' + x.score + '점</b></div>';
    }).join('') || '<div class="hint">아직 도전 기록이 없어요.</div>';
    V.render(
      V.top('home', '경시대회') +
      '<div class="card"><h3>🏆 ' + g + '학년 경시대회</h3>' +
      '<div class="hint">모든 과목에서 섞어 낸 ' + N + '문제를 ' + (LIMIT / 60) + '분 안에 풀어요.<br>풀 때는 맞았는지 알려 주지 않아요. 끝나면 점수와 상장을 받고, 틀린 문제를 확인할 수 있어요.<br>점수 = 맞힌 개수 × 10 + 남은 시간 보너스</div>' +
      '<div style="margin-top:10px">' + (b ? '<span class="reward">내 최고 ' + b.aw + ' ' + b.score + '점 (' + b.ok + '/' + b.n + ')</span>' : '<span class="reward">첫 도전을 기다려요!</span>') + '</div></div>' +
      '<button class="btn" data-act="cstart">대회 시작!</button><div style="height:12px"></div>' +
      '<div class="card list"><h3>최근 기록</h3>' + hist + '</div>'
    );
  };

  function build() {
    var stages = [], list = [], seen = {}, tries = 0;
    W.worlds.forEach(function (w) {
      var l = W.stageList(w).filter(function (s) { return !s.boss && s.gen; });
      if (l.length) stages.push(l);
    });
    if (!stages.length) return list;
    while (list.length < N && tries < N * 30) {
      var grp = stages[tries % stages.length], st = grp[Math.floor(Math.random() * grp.length)], q;
      tries++;
      try { q = W.make(st); } catch (e) { continue; }
      if (!q || !q.choices) continue;
      var key = q.q + (q.passage || '');
      if (seen[key]) continue;
      seen[key] = 1; q.fromStage = st.id; list.push(q);
    }
    return list;
  }

  A.contestStart = function () {
    stop();
    C.list = build();
    if (C.list.length < 5) { V.toast('문제를 만들지 못했어요'); return; }
    C.i = 0; C.ans = []; C.done = false; C.limit = A.contestCfg.limit; C.t0 = Date.now();
    S.touch && S.touch();
    try { Snd.music('battle'); } catch (e) {}
    C.h = setInterval(function () {
      var left = C.limit - (Date.now() - C.t0) / 1000, el = document.getElementById('ctimer');
      if (el) { el.textContent = '⏱ ' + mmss(left); el.classList.toggle('late', left <= 60); }
      if (left <= 0) A.contestFinish();
    }, 250);
    A.contestQ();
  };

  A.contestQ = function () {
    var q = C.list[C.i], n = C.list.length, left = C.limit - (Date.now() - C.t0) / 1000;
    A.B = { mode: 'contest', q: q };
    A.padData = null;
    var ch = q.choices.map(function (c, k) { return '<button class="choice" data-act="cpick:' + k + '">' + c + '</button>'; }).join('');
    V.render(
      V.top('home', '경시대회') +
      '<div class="cbar"><span class="chip">' + (C.i + 1) + ' / ' + n + '</span><span id="ctimer" class="ctimer' + (left <= 60 ? ' late' : '') + '">⏱ ' + mmss(left) + '</span></div>' +
      '<div class="cprog"><div style="width:' + (C.i / n * 100) + '%"></div></div>' +
      (q.passage ? '<div class="passage">' + q.passage + '</div>' : '') +
      '<div class="qbox">' + q.q + ((q.say && !q.sayAfter) ? '<div style="text-align:center;margin-top:6px"><button class="btn ghost" style="display:inline-block;width:auto;padding:8px 16px;font-size:16px" data-act="say">🔊 발음 듣기</button></div>' : '') + '</div>' +
      '<div style="text-align:center;margin:-4px 0 12px"><button class="btn ghost" style="display:inline-block;width:auto;padding:8px 18px;font-size:16px" data-act="pad">✏️ 연습장</button></div>' +
      '<div id="choices">' + ch + '</div>'
    );
  };

  A.contestPick = function (k) {
    if (C.done || C.picking) return;
    C.picking = true;
    var btns = document.querySelectorAll('.choice');
    btns.forEach(function (b, j) { b.disabled = true; if (j === +k) b.classList.add('sel'); });
    C.ans[C.i] = +k;
    setTimeout(function () {
      C.picking = false;
      if (C.done) return;
      if (C.i >= C.list.length - 1) A.contestFinish(); else { C.i++; A.contestQ(); }
    }, 280);
  };

  A.contestFinish = function () {
    if (C.done) return; C.done = true; stop();
    var used = Math.min(C.limit, (Date.now() - C.t0) / 1000), left = Math.max(0, C.limit - used), n = C.list.length, ok = 0, wrong = [];
    C.list.forEach(function (q, i) {
      var good = C.ans[i] === q.ans;
      try { S.rec(q, good); } catch (e) {}
      if (good) ok++; else { wrong.push(i); try { S.addWrong(q); } catch (e) {} }
    });
    var ratio = ok / n, aw = award(ratio), score = ok * 10 + Math.round(ratio * left / 15);
    var coins = ok * 2 + { '금상': 50, '은상': 30, '동상': 20, '참가상': 10 }[aw[1]], g = W.grade, c = store(), rec = c.best[g], isBest = !rec || score > rec.score;
    var d = new Date(), date = (d.getMonth() + 1) + '/' + d.getDate();
    var r = { g: g, ok: ok, n: n, score: score, aw: aw[0], awn: aw[1], date: date, used: Math.round(used) };
    if (isBest) c.best[g] = r;
    c.hist.push(r); if (c.hist.length > 20) c.hist.shift();
    S.addCoins(coins); S.addXp(ok * 5);
    try { S.logEvent('경시대회 ' + g + '학년 ' + ok + '/' + n + ' ' + score + '점 ' + aw[1]); } catch (e) {}
    S.save();
    C.result = { r: r, wrong: wrong, coins: coins, isBest: isBest, name: S.s.name };
    try { Snd.music('home'); V.beep('win'); } catch (e) {}
    A.B = null;
    A.contestResult();
  };

  A.contestResult = function () {
    var R2 = C.result, r = R2.r;
    V.render(
      V.top('home', '경시대회 결과') +
      '<div class="cert"><div class="cert-t">상 장</div><div class="cert-aw">' + r.aw + ' ' + r.awn + '</div>' +
      '<div class="cert-n">' + V.esc(R2.name) + ' <small>(' + r.g + '학년)</small></div>' +
      '<div class="cert-d">위 학생은 별빛공부 ' + r.g + '학년 경시대회에서<br>' + r.n + '문제 중 ' + r.ok + '문제를 맞혀 <b>' + r.score + '점</b>을 얻었기에<br>이 상장을 줍니다.</div>' +
      '<div class="cert-f">' + new Date().getFullYear() + '년 ' + r.date.replace('/', '월 ') + '일 · 별빛공부</div></div>' +
      '<div style="text-align:center;margin:12px 0"><span class="reward">🪙 +' + R2.coins + '</span><span class="reward">걸린 시간 ' + mmss(r.used) + '</span>' + (R2.isBest ? '<span class="reward">🎉 내 최고 기록!</span>' : '') + '</div>' +
      (R2.wrong.length ? '<button class="btn mint" data-act="cwrong">틀린 문제 ' + R2.wrong.length + '개 보기</button><div style="height:10px"></div>' : '<div class="hint" style="text-align:center;margin-bottom:10px">전부 맞혔어요! 대단해요!</div>') +
      '<button class="btn" data-act="contest">다시 도전</button><div style="height:10px"></div><button class="btn alt" data-act="home">홈으로</button>'
    );
  };

  A.contestWrong = function () {
    var R2 = C.result; if (!R2) return A.contest();
    var h = R2.wrong.map(function (i) {
      var q = C.list[i], mine = C.ans[i];
      return '<div class="card wq"><div class="qbox" style="box-shadow:none;padding:0 0 8px">' + (q.passage ? '<div class="passage">' + q.passage + '</div>' : '') + q.q + '</div>' +
        '<div class="fb no"><b>내 답: ' + (mine == null ? '(못 풀었어요)' : q.choices[mine]) + '</b></div>' +
        '<div class="fb ok"><b>정답: ' + q.choices[q.ans] + '</b>' + (q.why && mine != null && q.why[q.choices[mine]] ? '<div class="why">' + q.why[q.choices[mine]] + '</div>' : '') + '</div></div>';
    }).join('');
    V.render(V.top('home', '틀린 문제') + h + '<button class="btn alt" data-act="cres">결과로 돌아가기</button>');
  };

  A.acts.contest = A.contest; A.acts.cstart = A.contestStart; A.acts.cpick = A.contestPick; A.acts.cwrong = A.contestWrong; A.acts.cres = A.contestResult;

  /* 홈 화면에 입구 만들기 */
  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    if (!(window.APP_CFG && APP_CFG.contest)) return;
    var m2 = document.querySelector('#app .hm2');
    if (m2 && !document.getElementById('contestbtn')) {
      var d = document.createElement('div'); d.style.cssText = 'margin-bottom:12px';
      d.innerHTML = '<button id="contestbtn" class="btn contest" data-act="contest">🏆 경시대회 <small>혼자 도전 · ' + N + '문제 ' + (LIMIT / 60) + '분</small></button>';
      m2.insertBefore(d, m2.firstChild);
    }
  };
})();
