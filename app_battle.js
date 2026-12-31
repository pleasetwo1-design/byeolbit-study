/* 화면 2: 배틀과 결과, 오답 복습 */
A.B = null;

A.themeOf = function (st) { return st.boss ? 'boss' : (st.world === 'reading' ? 'reading' : 'battle'); };

A.startStage = function (id) {
  var st = W.find(id);
  if (!st || !W.unlocked(st)) { V.toast('아직 열리지 않았어요'); return; }
  var h = st.boss ? 4 : 3;
  A.B = { stage: st, mode: 'stage', n: st.n, i: 0, hearts: h, maxHearts: h, hp: st.n, ok: 0, coins: 0, xp: 0, combo: 0, maxCombo: 0, q: null, seen: {}, picked: false, prevLv: S.level() };
  Snd.music(A.themeOf(st));
  A.nextQ();
};
A.startReview = function () {
  var pool = S.dueWrong();
  if (!pool.length) pool = S.s.wrong.slice();
  var list = G.shuffle(pool).slice(0, 5);
  if (!list.length) { V.toast('복습할 문제가 없어요'); return; }
  var st = { id: 'review', name: '오답 복습', world: 'math', boss: false, mon: ['오답 괴물', 'blob'], n: list.length };
  A.B = { stage: st, mode: 'review', list: list, n: list.length, i: 0, hearts: 3, maxHearts: 3, hp: list.length, ok: 0, coins: 0, xp: 0, combo: 0, maxCombo: 0, q: null, seen: {}, picked: false, prevLv: S.level(), freed: 0 };
  Snd.music('battle');
  A.nextQ();
};
A.makeQ = function () {
  var B = A.B, q, t = 0, key;
  do { q = W.make(B.stage); key = q.q + (q.passage || ''); t++; } while ((B.seen[key] || G.sameRound(q, B.seen)) && t < 40);
  B.seen[key] = 1; G.markRound(q, B.seen);
  return q;
};
A.nextQ = function () {
  var B = A.B;
  B.q = B.mode === 'review' ? B.list[B.i] : A.makeQ();
  B.picked = false;
  A.question();
};
A.monHTML = function (mood) {
  var st = A.B.stage;
  return st.id === 'review' ? Art.monster('review', 'blob', 280, { mood: mood }) : Art.monsterOf(st, { mood: mood });
};
/* 맞힌 코인은 바로 저장해서 중간에 나가도 줄지 않아요. 별·첫 클리어 같은 상은 마쳤을 때 */
A.coinChip = function () {
  var el = document.querySelector('#app .top .chip.gold');
  if (el) el.textContent = '🪙 ' + S.s.coins;
};
A.question = function () {
  var B = A.B, q = B.q, st = B.stage, h = '';
  for (var i = 0; i < B.maxHearts; i++) h += i < B.hearts ? '❤️' : '🖤';
  var ch = q.choices.map(function (c, k) { return '<button class="choice" data-act="pick:' + k + '">' + c + '</button>'; }).join('');
  var lv = (B.mode === 'stage' && !st.boss && W.world(st.world).adaptive) ? A.lvLabel(st) : '';
  V.render(
    V.top('quit', st.boss ? '보스전!' : '싸우는 중') +
    '<div class="arena ' + (st.boss ? 'bossarena' : '') + '">' + Art.scene(st.id === 'review' ? 'reading' : st.world) +
    '<div class="arow"><span class="chip">' + V.esc(st.name) + ' ' + (B.i + 1) + '/' + B.n + '</span><span class="hearts" id="hearts">' + h + '</span></div>' +
    '<div class="monbox"><div class="monname">' + V.esc(st.mon[0]) + '</div><div class="mon bob" id="mon">' + A.monHTML('idle') + '</div></div>' +
    '<div class="hp"><div id="hpbar" style="width:' + (B.hp / B.n * 100) + '%"></div></div>' +
    '<div class="arow2"><div class="combo" id="combo">' + (B.combo >= 2 ? '🔥 ' + B.combo + '연속!' : '') + '</div>' + lv + '</div></div>' +
    (q.passage ? '<div class="passage">' + q.passage + '</div>' : '') +
    '<div class="qbox">' + q.q + ((q.say && !q.sayAfter) ? '<div style="text-align:center;margin-top:6px"><button class="btn ghost" style="display:inline-block;width:auto;padding:8px 16px;font-size:16px" data-act="say">🔊 발음 듣기</button></div>' : '') + '</div>' +
    '<div id="choices">' + ch + '</div><div id="after"></div>'
  );
  A.coinChip();
};

A.pick = function (i) {
  var B = A.B; if (!B || B.picked) return;
  B.picked = true;
  var q = B.q, ok = (+i === q.ans), st = B.stage;
  S.rec(q, ok);
  document.querySelectorAll('.choice').forEach(function (b, k) {
    b.disabled = true;
    if (k === q.ans) b.classList.add('ok'); else if (k === +i) b.classList.add('no');
  });
  var mon = document.getElementById('mon'), msg = '';
  if (ok) {
    B.ok++; B.combo++; B.hp--;
    if (B.combo > B.maxCombo) B.maxCombo = B.combo;
    if (B.combo > S.s.totals.bestCombo) S.s.totals.bestCombo = B.combo;
    var c = 3 + (B.combo >= 3 ? 2 : 0);
    B.coins += c; S.addCoins(c); B.xp += 10; A.coinChip();
    V.beep('hit'); setTimeout(function () { V.beep('ok'); }, 120);
    V.float(document.querySelectorAll('.choice')[+i], '+' + c + ' 🪙', 'good');
    if (mon) {
      mon.innerHTML = A.monHTML('hit'); mon.classList.add('hit');
      if (B.hp <= 0) setTimeout(function () { mon.classList.add('dead'); }, 350);
      else setTimeout(function () { if (document.getElementById('mon') === mon) { mon.classList.remove('hit'); mon.innerHTML = A.monHTML('idle'); } }, 600);
    }
    document.getElementById('hpbar').style.width = (B.hp / B.n * 100) + '%';
    document.getElementById('combo').textContent = B.combo >= 2 ? '🔥 ' + B.combo + '연속!' : '';
    if (B.mode === 'review') { if (S.reviewRight(q)) { B.freed++; msg = ' 복습 졸업!'; } }
  } else {
    B.combo = 0; B.hearts--;
    V.beep('no');
    if (mon) { mon.classList.add('lunge'); }
    var ar = document.querySelector('.arena'); if (ar) { ar.classList.add('flash'); setTimeout(function () { ar.classList.remove('flash'); }, 450); }
    document.getElementById('hearts').textContent = (function () { var h = ''; for (var k = 0; k < B.maxHearts; k++) h += k < B.hearts ? '❤️' : '🖤'; return h; })();
    document.getElementById('combo').textContent = '';
    if (B.mode === 'review') S.reviewWrong(q); else S.addWrong(q);
  }
  /* 난이도 자동 조절: 보스전에서는 문제가 나온 단원 기준으로 반영해요 */
  var note = ''; /* 난이도 알림은 보기를 가리지 않게 정답 설명 칸 안에 적어요 */
  if (B.mode === 'stage') {
    var sid = q.fromStage || st.id, ch = S.adapt(sid, ok);
    if (ch !== 0 && W.world(W.find(sid).world).adaptive) {
      note = '<div class="lvnote">' + (ch > 0 ? '👍 잘하고 있어요! 다음부터 난이도가 올라가요' : '💪 천천히 해요. 다음부터 조금 쉬워져요') + '</div>';
      if (ch > 0) setTimeout(function () { V.beep('level'); }, 700);
    }
  }
  var last = (B.i >= B.n - 1) || B.hearts <= 0;
  document.getElementById('after').innerHTML =
    '<div class="fb ' + (ok ? 'ok' : 'no') + '">' + (ok ? '<b>정답!</b>' + msg : '<b>아쉬워요. 정답은 “' + q.choices[q.ans] + '”</b>' + (q.why && q.why[q.choices[+i]] ? '<div class="why">내가 고른 “' + q.choices[+i] + '”: ' + q.why[q.choices[+i]] + '</div>' : '')) + '<div class="expl">' + q.exp + '</div>' + note + '</div>' +
    (q.say && q.sayAfter ? '<div style="margin-bottom:10px"><button class="btn ghost" data-act="say">🔊 발음 듣기</button></div>' : '') +
    '<button class="btn mint" data-act="next">' + (last ? '결과 보기' : '다음 문제') + '</button>';
  var after = document.getElementById('after');
  if (after && after.scrollIntoView) after.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  S.save();
};
A.next = function () {
  var B = A.B; if (!B) return;
  if (B.i >= B.n - 1 || B.hearts <= 0) return A.result();
  B.i++; A.nextQ();
};

A.result = function () {
  var B = A.B, st = B.stage, n = B.n, ratio = B.ok / n;
  var win = B.hearts > 0 && ratio >= 0.6;
  var res = { stars: 0, first: false, gained: 0 }, coins = B.coins, xp = B.xp;
  var parts = A.parts = [['문제', B.coins]];
  if (B.mode === 'stage') {
    res = S.stageDone(st, win ? B.ok : 0, n);
    if (win) {
      if (B.ok === n) { coins += 10; parts.push(['모두 맞힘', 10]); }
      if (res.first) { coins += 15; xp += 30; parts.push(['첫 클리어', 15]); if (st.boss) { coins += 60; parts.push(['보스', 60]); } }
      coins += res.gained * 5; if (res.gained) parts.push(['새 별', res.gained * 5]);
    }
  } else if (B.freed) { coins += B.freed * 5; parts.push(['복습 졸업', B.freed * 5]); }
  S.addCoins(coins - B.coins); S.addXp(xp); /* 문제 코인은 맞힐 때 이미 더했어요 */
  S.touch();
  var titles = R.check(), extra = '';
  if (S.allDone() && !S.s.day.bonus) { S.s.day.bonus = true; S.addCoins(50); parts.push(['미션', 50]); extra = '<span class="reward">🎉 미션 완료!</span>'; }
  S.logEvent((B.mode === 'review' ? '오답 복습' : st.name) + ' ' + B.ok + '/' + n + (win ? ' 성공' : ' 실패'));
  S.save();
  Snd.music(win ? 'home' : 'home');
  V.beep(win ? 'win' : 'no');
  var lvUp = S.level() > B.prevLv ? '<span class="reward">⬆️ 레벨 업! Lv.' + S.level() + '</span>' : '';
  var msg = B.mode === 'review' ? (B.freed ? B.freed + '문제를 복습 졸업했어요!' : '복습 끝! 다시 보면 점점 익숙해져요.') :
    win ? (B.ok === n ? '전부 맞혔어요! 완벽해요!' : (st.final ? '끝판대장 불용을 물리쳤어요!' : st.boss ? '보스를 물리쳤어요!' : '몬스터를 물리쳤어요!')) : '아쉽지만 다시 도전하면 이길 수 있어요.';
  var hero = '';
  if (B.mode === 'stage') {
    hero = (win && res.first) ? '<div class="newcard"><div class="intro-mon pop">' + A.monHTML('idle') + '</div><div class="newtag">새 몬스터 도감 등록! ' + V.esc(st.mon[0]) + '</div></div>' :
      '<div class="intro-mon dim">' + A.monHTML(win ? 'hit' : 'idle') + '</div>';
  } else hero = '<div style="font-size:64px">' + (win ? '🎉' : '💪') + '</div>';
  var stars = B.mode === 'stage' ? '<div class="bigstars">' + V.starsRow(res.stars) + '</div>' : '';
  var tt = titles.map(function (t) { parts.push(['칭호', 20]); return '<span class="reward">🏅 칭호 「' + t.name + '」</span>'; }).join('');
  var nextBtn = '', again = '';
  if (B.mode === 'stage') {
    var list = W.stageList(W.world(st.world)), nx = list[st.idx + 1];
    if (win && nx && W.unlocked(nx)) nextBtn = '<button class="btn mint" data-act="go:' + nx.id + '">다음 스테이지!</button><div style="height:10px"></div>';
    again = '<button class="btn" data-act="go:' + st.id + '">' + (win ? '한 번 더' : '다시 도전') + '</button><div style="height:10px"></div>';
  }
  V.render(
    V.top(null, '결과') +
    '<div class="result">' + hero + stars + '<h2>' + msg + '</h2><div>' +
    '<span class="reward">맞힌 문제 ' + B.ok + '/' + n + '</span><span class="reward" id="gain">🪙 +' + coins + '</span><span class="reward">경험치 +' + xp + '</span>' +
    (B.maxCombo >= 3 ? '<span class="reward">🔥 최고 ' + B.maxCombo + '연속</span>' : '') + lvUp + tt + extra + '</div><div class="hint light" id="gainwhy"></div></div>' +
    '<div style="margin-top:18px">' + nextBtn + again +
    (B.mode === 'stage' ? '<button class="btn alt" data-act="world:' + st.world + '">월드로 돌아가기</button>' : '<button class="btn alt" data-act="home">홈으로</button>') + '</div>'
  );
  if (win && res.stars > 0) setTimeout(function () { V.beep('star'); }, 350);
  A.B = null;
};
