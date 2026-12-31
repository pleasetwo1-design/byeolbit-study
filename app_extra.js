A.subName = function (k) { return { math: '수학', korean: '국어', english: '영어', know: '과학·사회', reading: '독해' }[k] || k; };
/* 화면 흐름 2: 독서, 오답 복습, 보호자, 시작 */
A.stripTags = function (h) { return String(h).replace(/(\d*)<span class="fr"><i>(\d+)<\/i><b>(\d+)<\/b><\/span>/g, function (m, w, n, d) { return (w ? w + '과 ' : '') + d + '분의 ' + n; }).replace(/<u>\(?(&nbsp;|\s)*\)?<\/u>/g, '(\u00a0\u00a0)').replace(/&nbsp;/g, ' ').replace(/<\/?b>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); };
A.stopTimer = function () { if (A.timer && A.timer.iv) clearInterval(A.timer.iv); A.timer = null; };

A.reading = function () {
  A.stopTimer();
  var recent = S.s.reads.slice(0, 4).map(function (r) {
    return '<div class="li"><b>' + V.esc(r.title) + '</b> ' + '⭐'.repeat(r.star || 0) + '<div class="meta">' + r.date + (r.pages ? ' · ' + r.pages + '쪽' : '') + (r.memo ? ' · ' + V.esc(r.memo) : '') + '</div></div>';
  }).join('') || '<div class="hint">아직 기록이 없어요. 첫 책을 기록해 봐요!</div>';
  V.render(
    V.top(A.rback || 'home', '독서 기록') +
    '<div class="card"><h3>📖 오늘의 독서</h3><div class="grid2"><button class="btn" data-act="readlog">기록장 쓰기</button><button class="btn alt" data-act="timer">독서 타이머</button></div>' +
    '<div style="height:10px"></div><button class="btn mint" data-act="world:reading">독해 퀴즈 도전</button></div>' +
    '<div class="card list"><h3>최근 기록</h3>' + recent + '</div>'
  );
};

A.readStar = 4;
A.readlog = function () {
  var st = '';
  for (var i = 1; i <= 5; i++) st += '<button class="' + (i <= A.readStar ? 'on' : '') + '" data-act="star:' + i + '">⭐</button>';
  V.render(
    V.top('reading', '기록장') +
    '<div class="card"><h3>읽은 책 기록</h3>' +
    '<input id="rt" class="field" placeholder="책 제목" maxlength="40">' +
    '<input id="rp" class="field" placeholder="읽은 쪽수 (숫자)" inputmode="numeric" maxlength="4">' +
    '<div class="hint">재미있었나요?</div><div class="stars-in">' + st + '</div>' +
    '<input id="rm" class="field" placeholder="한 줄 느낌" maxlength="60">' +
    '<button class="btn" data-act="readsave">저장하고 코인 받기</button></div>'
  );
};
A.readsave = function () {
  var t = document.getElementById('rt').value.trim();
  var p = parseInt(document.getElementById('rp').value, 10) || 0;
  var m = document.getElementById('rm').value.trim();
  if (!t) { V.toast('책 제목을 적어 주세요'); return; }
  var d = S.s.day; d.logs = (d.logs || 0) + 1;
  var coins = d.logs <= 3 ? Math.min(30, 10 + Math.floor(p / 10)) : 0;
  S.s.reads.unshift({ date: S.today(), title: t, pages: p, star: A.readStar, memo: m });
  if (S.s.reads.length > 200) S.s.reads.length = 200;
  d.read++; S.s.week.reads++; S.touch(); S.addCoins(coins); S.addXp(coins ? 10 : 0);
  var extra = '';
  if (S.allDone() && !d.bonus) { d.bonus = true; S.addCoins(50); extra = ' · 미션 보너스 🪙50'; }
  S.save(); V.beep('coin');
  V.toast(coins ? '기록 완료! 🪙 +' + coins + extra : '기록 완료! (코인은 하루 3번까지)');
  A.reading();
};

A.timerMenu = function () {
  V.render(
    V.top('reading', '독서 타이머') +
    '<div class="card"><h3>몇 분 읽을까요?</h3><div class="hint">끝까지 읽으면 읽은 시간만큼 코인을 받아요. (최대 30)</div><div style="height:10px"></div>' +
    '<div class="grid2"><button class="btn" data-act="tstart:10">10분</button><button class="btn" data-act="tstart:15">15분</button><button class="btn" data-act="tstart:20">20분</button><button class="btn" data-act="tstart:30">30분</button></div></div>'
  );
};
A.tstart = function (min) {
  A.stopTimer();
  var end = Date.now() + min * 60000;
  A.timer = { end: end, min: min, iv: null };
  V.render(V.top(null, '읽는 중') + '<div class="card" style="text-align:center"><h3>📚 책에 집중해요</h3><div class="tmr" id="tm">--:--</div><div class="tbar"><div id="tb" style="width:0%"></div></div><div style="height:14px"></div><button class="btn ghost" data-act="tstop">그만 읽기</button></div>');
  var tick = function () {
    var left = Math.max(0, A.timer.end - Date.now());
    var sec = Math.ceil(left / 1000);
    var el = document.getElementById('tm');
    if (!el) { A.stopTimer(); return; }
    el.textContent = ('0' + Math.floor(sec / 60)).slice(-2) + ':' + ('0' + sec % 60).slice(-2);
    document.getElementById('tb').style.width = (100 - left / (A.timer.min * 60000) * 100) + '%';
    if (left <= 0) A.tdone();
  };
  A.timer.iv = setInterval(tick, 500); tick();
};
A.tdone = function () {
  var min = A.timer ? A.timer.min : 10;
  A.stopTimer();
  var coins = Math.min(30, min);
  S.s.day.read++; S.s.week.reads++; S.touch(); S.addCoins(coins); S.addXp(10);
  var extra = '';
  if (S.allDone() && !S.s.day.bonus) { S.s.day.bonus = true; S.addCoins(50); extra = '<div class="reward">🎉 미션 완료 보너스 🪙50</div>'; }
  S.save(); V.beep('win');
  V.render(V.top(null, '독서 완료') + '<div class="result"><div style="font-size:80px">🎉</div><h2>' + min + '분 독서 완료!</h2><div><span class="reward">🪙 +' + coins + '</span>' + extra + '</div></div><div style="margin-top:18px"><button class="btn" data-act="readlog">읽은 책 기록하기</button><div style="height:10px"></div><button class="btn alt" data-act="home">홈으로</button></div>');
};

/* ---------- 오답 복습 ---------- */
A.wrong = function () {
  var w = S.s.wrong, due = S.dueWrong().length, now = Math.min(5, due || w.length);
  var list = w.slice(0, 8).map(function (q) {
    var t = A.stripTags(q.q); if (t.length > 40) t = t.slice(0, 40) + '…';
    return '<div class="li">' + V.esc(t) + '<div class="meta">' + A.subName(q.subject) + ' · ' + q.topic + '</div></div>';
  }).join('') || '<div class="hint">틀린 문제가 없어요. 멋져요!</div>';
  V.render(
    V.top('home', '오답 복습') +
    '<div class="card"><h3>틀린 문제 ' + w.length + '개' + (w.length ? ' · 지금 풀 문제 ' + now + '개' : '') + '</h3><div class="hint">세 번 맞히면 목록에서 사라져요. 맞힌 문제는 며칠 뒤에 다시 나와요.</div><div style="height:10px"></div>' +
    '<button class="btn" data-act="review"' + (w.length ? '' : ' disabled') + '>복습 시작' + (w.length ? ' (' + now + '문제)' : '') + '</button></div>' +
    '<div class="card list"><h3>목록</h3>' + list + '</div>'
  );
};
A.review = function () { A.startReview(); };

/* ---------- 보호자 ---------- */
A.parent = function () {
  V.pin('보호자 비밀번호 (처음은 1234)', function (v) {
    if (v === S.s.pin) A.parentView(); else V.toast('비밀번호가 달라요');
  });
};
A.parentView = function () {
  var s = S.s, tr = 0, tw = 0, bySub = {}, topics = [];
  Object.keys(s.stats).forEach(function (k) {
    var x = s.stats[k]; tr += x.r; tw += x.w;
    var b = bySub[x.sub] = bySub[x.sub] || { r: 0, w: 0 };
    b.r += x.r; b.w += x.w;
    if (x.r + x.w >= 3) topics.push({ t: x.topic, sub: x.sub, rate: x.r / (x.r + x.w), n: x.r + x.w });
  });
  topics.sort(function (a, b) { return a.rate - b.rate; });
  var weak = topics.slice(0, 3).map(function (t) {
    return '<div class="li">' + t.t + ' <span class="hint">(' + A.subName(t.sub) + ')</span><div class="meta">정답률 ' + Math.round(t.rate * 100) + '% · ' + t.n + '문제</div></div>';
  }).join('') || '<div class="hint">문제를 더 풀면 약한 단원이 나와요. (단원별 3문제 이상)</div>';
  var bars = ['math','korean','english','know','reading'].map(function (k) {
    var b = bySub[k]; if (!b) return '';
    var p = Math.round(b.r / (b.r + b.w) * 100);
    return '<div class="li">' + A.subName(k) + ' ' + p + '%<div class="tbar"><div style="width:' + p + '%"></div></div><div class="meta">' + (b.r + b.w) + '문제</div></div>';
  }).join('') || '<div class="hint">아직 푼 문제가 없어요.</div>';
  var pages = s.reads.reduce(function (a, r) { return a + (r.pages || 0); }, 0);
  V.render(
    V.top('home', '보호자 화면') +
    '<div class="card"><h3>요약</h3><div class="li">푼 문제 ' + (tr + tw) + '개 · 정답률 ' + (tr + tw ? Math.round(tr / (tr + tw) * 100) : 0) + '%</div>' +
    '<div class="li">연속 출석 ' + s.streak + '일 · 레벨 ' + S.level() + '</div>' +
    '<div class="li">독서 기록 ' + s.reads.length + '권 · 읽은 쪽수 ' + pages + '쪽</div>' +
    '<div class="li">복습할 오답 ' + s.wrong.length + '개</div></div>' +
    '<div class="card list"><h3>과목별 정답률</h3>' + bars + '</div>' +
    '<div class="card list"><h3>더 연습하면 좋은 단원</h3>' + weak + '</div>' +
    A.giftAdmin() +
    '<div class="card"><h3>설정</h3>' + A.gradeSet() + '<input id="pn" class="field" placeholder="아이 별명" maxlength="8" value="' + V.esc(s.name) + '">' +
    '<input id="pp" class="field" placeholder="새 비밀번호 숫자 4자리 (바꿀 때만)" inputmode="numeric" maxlength="4">' +
    '<button class="btn alt" data-act="setinfo">저장</button><div style="height:10px"></div>' +
    '<button class="btn ghost" data-act="togglesound">효과음 ' + (s.sound ? '끄기' : '켜기') + '</button><div style="height:10px"></div>' +
    '<button class="btn ghost" data-act="reset">모든 기록 지우기</button>' +
    '<p class="hint" style="margin-top:12px">기록은 이 기기 안에 저장돼요(부모 연결을 켠 경우만 별명·학습 통계가 서버로 올라가요). <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a><br>일부 그림은 AI 도구로 만들었습니다.</p></div>'
  );
};
A.giftAdmin = function () {
  var s = S.s, wait = (s.gifts || []).map(function (g, i) { return { g: g, i: i }; }).filter(function (x) { return !x.g.done; });
  var w = wait.map(function (x) { return '<div class="li">' + x.g.e + ' ' + V.esc(x.g.n) + ' <span class="hint">(' + x.g.date + ' · 🪙' + x.g.p + ')</span><br><button class="btn mint" style="margin-top:6px" data-act="givedone:' + x.i + '">전달 완료</button></div>'; }).join('') || '<div class="hint">받을 선물이 없어요.</div>';
  var l = (s.giftList || []).map(function (g, i) { return '<div class="li">' + g.e + ' ' + V.esc(g.n) + ' · 🪙' + g.p + ' <button class="mini" data-act="giftdel:' + i + '">지우기</button></div>'; }).join('');
  return '<div class="card list"><h3>선물 신청</h3>' + w + '</div>' +
    '<div class="card list"><h3>선물 목록 관리</h3>' + l + '<div style="height:8px"></div>' +
    '<input id="ge" class="field" placeholder="그림 (이모지 1개, 비워도 돼요)" maxlength="2"><input id="gn" class="field" placeholder="선물 이름" maxlength="20"><input id="gp" class="field" placeholder="필요한 코인 (숫자)" inputmode="numeric" maxlength="5">' +
    '<button class="btn alt" data-act="giftadd">선물 추가</button></div>';
};
A.setinfo = function () {
  var n = document.getElementById('pn').value.trim(), p = document.getElementById('pp').value.trim();
  if (n) S.s.name = n;
  if (p) { if (/^\d{4}$/.test(p)) S.s.pin = p; else { V.toast('비밀번호는 숫자 4자리예요'); return; } }
  S.save(); V.toast('저장했어요'); A.parentView();
};
A.reset = function () {
  var el = document.querySelector('[data-act="reset"]');
  /* 12/29: 부모님과 연결된 폰은 연결(과 서버 기록)을 먼저 지워야 해요. 폰만 지우면 서버에 남고 여기서 다시 지울 수 없어요 */
  if (S.s.link) {
    if (!document.getElementById('needoff')) el.insertAdjacentHTML('afterend', '<div id="needoff" style="margin-top:8px"><p class="hint">부모님 연결을 먼저 끊어 주세요.</p><button class="btn mint" data-act="ptab:link">연결 끊으러 가기</button></div>');
    return;
  }
  if (el.getAttribute('data-sure')) {
    /* 깨진 자료 보관본도 함께 지워요 */
    try { localStorage.removeItem(S.KEY + '.broken'); } catch (e) {}
    A._pcode = null; A.B = null; S.noSave = false; S.markWipe();
    S.s = S.fresh(); S.rollDay(); S.save(); V.toast('모두 지웠어요'); A.home(); return; }
  el.setAttribute('data-sure', '1'); el.textContent = '정말 지울까요? 한 번 더 누르면 지워져요';
};

/* PC: 입력 칸에서 Enter를 누르면 그 칸의 단추를 눌러요. 칸마다 짝을 정해 두어 다른 단추가 눌리지 않게 해요 */
var ENTER = { nm: '[data-act="introgo"]', plm: '[data-act="plsend:x"]', plc: '[data-act="plgo"]', np1: '#npgo', np2: '#npgo' };
document.addEventListener('keydown', function (ev) {
  if (ev.key !== 'Enter' || ev.isComposing || ev.repeat) return;
  var b = ENTER[ev.target.id] && document.querySelector(ENTER[ev.target.id]);
  if (b) { ev.preventDefault(); b.click(); }
});

/* ---------- 버튼 처리와 시작 ---------- */
A.acts = {
  grade: function (g) { var f = document.getElementById('nm'); if (f && f.value.trim()) S.s.name = f.value.trim(); S.s.grade = +g; W.useGrade(+g); S.save(); A.intro(); },
  gradeset: function (g) { S.s.grade = +g; W.useGrade(+g); S.save(); V.toast(g + '학년으로 바꿨어요'); A.parentView(); },
  introgo: function () { var n = document.getElementById('nm').value.trim(); if (n) S.s.name = n; S.s.seenIntro = true; S.save(); Snd.init(); A.home(); },
  home: function () { A.stopTimer(); A.B = null; A.home(); },
  map: function () { A.map(); },
  mission: function (g) { A.mission(g); },
  world: function (id) { A.world(id); },
  stage: function (id) { A.stageIntro(id); },
  go: function (id) { A.startStage(id); },
  pick: A.pick, next: A.next,
  quit: function () { /* 싸우는 중 ← : 하던 월드의 스테이지 목록으로(복습·특수 모드는 홈) */ var B = A.B, st = B && B.stage, w = st && st.world && W.world(st.world); A.B = null; if (B && B.mode === 'stage' && w) A.world(st.world); else A.home(); },
  say: function () { var q = A.B && A.B.q; if (q && q.say) V.say(q.say); },
  coll: function () { A.coll(); }, ctab: function (t) { A.ctab = t; A.coll(); }, card: function (id) { A.card(id); },
  claimweek: function () { var c = R.claimWeek(); if (c) { S.save(); V.beep('win'); V.toast('주간 보상 🪙' + c + ' 받았어요!'); } A.home(); },
  shop: A.shop, tab: function (t) { A.tab = t; A.shop(); }, buy: A.buy, buyok: A.buyok, gift: A.gift, giftok: A.giftok, givedone: A.givedone, giftdel: A.giftdel, giftadd: A.giftadd,
  reading: A.reading, readlog: A.readlog, readsave: A.readsave,
  star: function (n) { A.readStar = +n; var t = document.getElementById('rt').value, p = document.getElementById('rp').value, m = document.getElementById('rm').value; A.readlog(); document.getElementById('rt').value = t; document.getElementById('rp').value = p; document.getElementById('rm').value = m; },
  timer: A.timerMenu, tstart: function (m) { A.tstart(+m); },
  tstop: function () { A.stopTimer(); A.reading(); },
  wrong: A.wrong, review: A.review, parent: A.parent, setinfo: A.setinfo,
  togglesound: function () { S.s.sound = !S.s.sound; S.save(); A.parentView(); },
  togglemusic: function () { S.s.music = !S.s.music; S.save(); Snd.refresh(); A.parentView(); },
  reset: A.reset
};
A.boot = function () {
  S.load(); if (S.s.grade) W.useGrade(S.s.grade); V.stars();
  V.app().addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-act]'); if (!el || el.disabled) return;
    Snd.init(); V.beep('click');
    var parts = el.getAttribute('data-act').split(':');
    var fn = A.acts[parts[0]];
    if (fn) fn(parts.slice(1).join(':'));
  });
  /* 안내 창 안의 버튼(data-act)도 처리 */
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('.modal [data-act]'); if (!el) return;
    var parts = el.getAttribute('data-act').split(':'), fn = A.acts[parts[0]];
    var m = el.closest('.modal'); if (m && m.parentNode) m.parentNode.removeChild(m);
    if (fn) fn(parts.slice(1).join(':'));
  });
  A.start();
};
/* 아이 화면으로 시작: 출석은 여기로 들어올 때만 세요 */
A.start = function () {
  if (!S.s.seenIntro) { A.intro(); return; }
  S.expire();
  A.home();
};
