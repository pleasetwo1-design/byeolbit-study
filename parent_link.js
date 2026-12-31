/* 부모 연결: 아이 폰의 학습 요약을 부모 폰에서 보고, 칭찬 메시지를 보내요. 링크를 주고받는 부분은 share_link.js.
   서버로 가는 정보는 별명과 학습 통계뿐이고, 부모님이 동의하기 전에는 보내지 않아요. */
(function () {
  var CFG = window.SYNC_CFG || {};
  var AL = 'abcdefghjkmnpqrstuvwxyz23456789';
  var PAR = 'bb_parent_v1';
  var lastSend = 0, timer = null;

  function rpc(fn, body) {
    return fetch(CFG.url + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.status === 204 ? null : r.json();
    });
  }
  function errMsg(e) {
    if (e === 'denied') return '연결이 끊겼어요. 아이 폰에서 ‘부모님 연결’을 다시 눌러 주세요';
    if (e === 'agree') return '부모 화면을 다시 열어 동의해 주세요';
    if (e === 'locked') return '너무 많이 틀렸어요. 잠시 뒤에 다시 해 주세요';
    return '인터넷 연결을 확인해 주세요';
  }
  function ago(ts) {
    var m = Math.round((Date.now() - new Date(ts).getTime()) / 60000);
    if (m < 1) return '방금'; if (m < 60) return m + '분 전';
    var h = Math.round(m / 60); if (h < 24) return h + '시간 전';
    return Math.round(h / 24) + '일 전';
  }

  /* ---------- 아이 폰: 요약 올리기 ---------- */
  function payload() {
    var s = S.s, tr = 0, tw = 0, subs = {}, list = [];
    Object.keys(s.stats || {}).forEach(function (k) {
      var x = s.stats[k]; tr += x.r; tw += x.w;
      var b = subs[x.sub] = subs[x.sub] || { r: 0, w: 0 }; b.r += x.r; b.w += x.w;
      if (x.r + x.w >= 3) list.push({ t: x.topic, sub: x.sub, r: x.r, w: x.w });
    });
    var w = A.wkData ? A.wkData() : { n: 0, rate: 0, weak: [], good: [] };
    var last = s.wk && s.wk.last;
    return {
      nick: s.name, grade: s.grade || (window.W && W.grade) || null, streak: s.streak, level: S.level(),
      tot: { r: tr, w: tw }, subs: subs,
      weak: list.filter(function (t) { return t.r / (t.r + t.w) < 0.7; }).sort(function (a, b) { return a.r / (a.r + a.w) - b.r / (b.r + b.w); }).slice(0, 6),
      week: {
        n: w.n, rate: w.rate,
        subs: w.d ? w.d.subs : {},
        good: w.good.map(function (t) { return { t: t.t, rate: Math.round(t.rate * 100) }; }),
        weak: w.weak.map(function (t) { return { t: t.t, rate: Math.round(t.rate * 100) }; })
      },
      lastWeek: last ? { r: last.r, w: last.w } : null,
      req: A.reqData && s.link && s.link.cons ? A.reqData() : null,
      pk: (s.link && s.link.pub) || null /* 부모 폰이 새 비밀번호를 암호로 바꿀 때 쓰는 아이 폰의 공개 열쇠 */
    };
  }
  A.linkSync = function (force) {
    var l = S.s && S.s.link; if (!l || !l.send || !CFG.url) return Promise.resolve(false); /* 부모님이 동의하기 전에는 보내지 않아요 */
    if (!force && Date.now() - lastSend < 60000) return Promise.resolve(false);
    lastSend = Date.now();
    return rpc('bb_put', { p_code: l.code, p_ck: A.kidKey(l), p_v: payload() }).then(function () { l.at = Date.now(); S.save(); return true; }, function () { lastSend = 0; return false; });
  };
  var osave = S.save;
  S.save = function () {
    var r = osave.apply(this, arguments);
    if (S.s && S.s.link && !timer) timer = setTimeout(function () { timer = null; A.linkSync(); }, 25000);
    return r;
  };

  /* ---------- 아이 폰: 칭찬 받기 ---------- */
  function fetchPraises() {
    var l = S.s && S.s.link; if (!l || !CFG.url) return;
    rpc('bb_praises', { p_code: l.code, p_ck: A.kidKey(l) }).then(function (list) {
      if (!list || !list.length) return;
      l.seen = l.seen || [];
      var fresh = list.filter(function (p) { return l.seen.indexOf(p.id) < 0; });
      l.msgs = list.slice(0, 5).map(function (p) { return { id: p.id, t: p.v && p.v.t, ts: p.ts }; });
      if (fresh.length) {
        fresh.forEach(function (p) { l.seen.push(p.id); }); l.seen = l.seen.slice(-40);
        S.save();
        V.modal('<h3>💌 부모님이 보낸 메시지</h3>' + fresh.slice(0, 3).map(function (p) { return '<div class="li" style="font-size:18px">' + V.esc(p.v && p.v.t || '') + '</div>'; }).join('') + '<button class="btn" data-close style="margin-top:10px">고마워요!</button>');
        if (window.Snd && Snd.play) { try { Snd.play('ok'); } catch (e) {} }
      } else S.save();
      drawMsg();
    }, function () {});
  }
  function drawMsg() {
    var l = S.s && S.s.link, app = document.getElementById('app');
    if (!app || !l || !l.msgs || !l.msgs.length || !app.querySelector('#diagbtn,.mission')) return;
    if (app.querySelector('#lnkmsg')) return;
    var first = app.querySelector('.card'); if (!first) return;
    var d = document.createElement('div'); d.className = 'card'; d.id = 'lnkmsg';
    d.innerHTML = '💌 ' + V.esc(l.msgs[0].t || '');
    first.parentNode.insertBefore(d, first);
  }
  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    var app = document.getElementById('app'); if (!app) return;
    drawMsg();
    if (S.s.link) { fetchPraises(); A.linkSync(); }
    if (!app.querySelector('#plbtn')) {
      var b = document.createElement('div'); b.id = 'plbtn'; b.style.cssText = 'text-align:center;margin:14px 0 6px';
      b.innerHTML = '<button class="mini" style="padding:10px 14px;min-height:38px;font-size:15px" data-act="plview">👪 부모 폰에서 아이 기록 보기</button>';
      app.appendChild(b);
    }
  };

  /* ---------- 아이 폰 보호자 화면: 연결 만들기 ---------- */
  function linkCard() {
    var l = S.s.link;
    if (!l || !l.send) return '<div class="card"><h3>👪 부모 폰과 연결</h3>' +
      '<div class="hint">부모님이 자기 폰으로 QR을 찍고 동의하면 두 폰이 연결돼요. 그 뒤에 아이의 별명, 학년, 학습 통계가 서버로 올라가요. 문제 내용과 사진은 올라가지 않아요.</div><div style="height:10px"></div>' +
      '<button class="btn mint" data-act="lnkinvite">연결 시작하기</button>' +
      /* 예전 방식으로 연결하고 아직 다시 동의하지 않은 집도 서버 기록을 지울 수 있어야 해요(법무 12/24) */
      (l ? '<div style="height:12px"></div><div class="hint">아직 부모님이 동의하지 않은 연결이 있어요. 서버에 남은 연결 정보와 예전 기록을 지울 수 있어요.</div><div style="height:8px"></div><button class="btn ghost" data-act="lnkoff">연결 끊고 서버 기록 지우기</button>' : '') + '</div>';
    return '<div class="card"><h3>👪 부모 폰과 연결됨</h3><div class="li">마지막 전송: ' + (l.at ? ago(l.at) : '아직 없음') + '</div>' +
      (getPar() ? '<button class="btn" data-act="plview" style="margin-top:8px">아이 기록 보러 가기</button>' : '') +
      '<button class="btn alt" data-act="lnksend" style="margin-top:8px">지금 보내기</button><div style="height:8px"></div>' +
      '<button class="btn mint" data-act="lnkinvite">다른 부모님 폰도 연결하기</button><div style="height:8px"></div>' +
      '<button class="btn ghost" data-act="lnkoff">연결 끊고 서버 기록 지우기</button></div>';
  }
  var opv = A.parentView;
  A.parentView = function () {
    opv.apply(this, arguments);
    var app = document.getElementById('app'), cards = app.querySelectorAll('.card'), anchor = null;
    cards.forEach(function (c) { var h = c.querySelector('h3'); if (h && h.textContent === '설정') anchor = c; });
    if (!anchor || !CFG.url) return;
    var d = document.createElement('div'); d.innerHTML = linkCard();
    anchor.parentNode.insertBefore(d.firstChild, anchor);
    if (S.s.link) {
      var hs = app.querySelectorAll('p.hint');
      hs.forEach(function (h) { if (h.textContent.indexOf('이 기기 안에만') >= 0) h.firstChild.textContent = '연결 전 기록은 이 기기 안에 저장돼요. 연결하면 별명과 학습 통계만 서버로 올라가요. '; });
    }
  };
  A.acts.lnksend = function () { A.linkSync(true).then(function (ok) { V.toast(ok ? '보냈어요' : '보내지 못했어요. 인터넷을 확인해 주세요'); A.parentView(); }); };
  A.acts.lnkoff = function () {
    var b = document.querySelector('[data-act="lnkoff"]'), l = S.s.link; if (!l) return;
    if (b && !b.getAttribute('data-sure')) { b.setAttribute('data-sure', '1'); b.textContent = '정말 끊을까요? 한 번 더 누르면 지워져요'; return; }
    rpc('bb_kid_delete', { p_code: l.code, p_ck: A.kidKey(l) }).then(function () {
      /* 같이 쓰는 폰이면 이 아이의 부모 화면 연결 정보도 지워요 */
      var p = getPar(); if (p && p.code === l.code) setPar(null);
      delete S.s.link; S.save(); S.markWipe(); V.toast('연결을 끊고 서버 기록을 지웠어요'); A.parentView();
    }, function () { V.toast(errMsg()); });
  };

  /* ---------- 부모 폰: 아이 기록 보기 ---------- */
  function getPar() { try { return JSON.parse(localStorage.getItem(PAR) || 'null'); } catch (e) { return null; } }
  function setPar(v) { try { if (v) localStorage.setItem(PAR, JSON.stringify(v)); else localStorage.removeItem(PAR); } catch (e) {} }
  /* 부모 폰의 연결 정보와 받아 둔 아이 기록을 지워요. 다른 탭도 새로 열려요 */
  function forget() { setPar(null); A._plR = A._plHtml = A._plQuick = null; S.markWipe(); }
  function app() { return document.getElementById('app'); }
  /* 12/23 사장님: 부모 폰에는 문제 풀기가 필요 없어요. 12/24 사장님: 열면 부모 화면이 먼저 나오고, 옆 단추로 아이 화면을 볼 수 있어요 */
  function shell(inner) {
    /* 연결된 부모 폰에서는 이 화면이 첫 화면이라 '←'가 없어요 */
    app().innerHTML = '<div class="top">' + (getPar() ? '<div class="grow"><span class="chip">👪 부모 화면</span>' + ' <button class="mini kidgo" data-act="kidgo">아이 화면으로 보기</button></div>' :
      '<button class="iconbtn" data-act="home" aria-label="뒤로">←</button><div class="grow"><span class="chip">👪 부모 화면</span></div>') + '</div>' + inner;
  }
  /* 받은 아이 학년을 연결 정보에 적어 둬요. 연결을 끊거나 새로 연결하면 함께 지워져요. 그사이 '아이 화면' 홈을 보고 있으면 다시 그려요 */
  function noteGrade(p, r) {
    var v = r && !r.err && r.sum && r.sum.v, g = v && +((v.req && v.req.grade) || v.grade), n = getPar();
    if (!g || !n || n.code !== p.code || n.grade === g) return;
    n.grade = g; setPar(n);
    if (document.querySelector('#app .parbar') && document.querySelector('#app .mission')) A.home();
  }
  A.plView = function (quiet) {
    var p = getPar();
    if (!p) {
      shell(A.codeHtml());
      return;
    }
    if (quiet !== true) shell('<div class="card"><div class="hint">불러오는 중이에요…</div></div>');
    /* 답이 늦게 왔을 때 연결을 끊었거나 다른 화면으로 갔으면 그리지 않아요 */
    var box = app().firstChild;
    function live() { var n = getPar(); return !!(n && n.code === p.code && app().firstChild === box); }
    /* 앱을 켜면 바로 이 화면이라, 서버 답이 8초 넘게 없으면 '다시 시도'를 보여 줘요 */
    Promise.race([rpc('bb_parent_get', { p_code: p.code, p_pkey: p.key }), new Promise(function (_, no) { setTimeout(no, 8000); })]).then(function (r) {
      noteGrade(p, r);
      if (!live()) return;
      if (r.err) { if (r.err === 'denied') forget(); shell('<div class="card"><div class="li">' + errMsg(r.err) + '</div><button class="btn alt" data-act="plview">' + (r.err === 'denied' ? '번호 넣기' : '다시 시도') + '</button></div>'); return; }
      if (r.agreed === false) { shell(A.agreeHtml('plagree', '동의하고 계속 보기')); return; }
      render(r);
    }, function () { if (!live()) return; shell('<div class="card"><div class="li">' + errMsg() + '</div><button class="btn alt" data-act="plview">다시 시도</button></div>'); });
  };
  A.acts.plview = function () { waits = 0; A.plView(); };
  A.parShell = shell; A.parErr = errMsg; A.parRpc = rpc; A.getPar = getPar; A.setPar = setPar;
  /* 12/29: 서버가 지웠다고 답한 뒤에만 이 폰의 연결을 지워요. 인터넷이 끊기면 서버에 남는데 화면만 끊기던 것을 고침 */
  var outBusy = false;
  A.acts.plout = function () {
    var p = getPar();
    if (!p) { forget(); A.plView(); return; }
    if (outBusy) return;
    outBusy = true; V.toast('연결을 끊는 중이에요…');
    function fail(e) { outBusy = false; V.toast('아직 연결을 끊지 못했어요. ' + errMsg(e), 3500); }
    Promise.race([rpc('bb_unplink', { p_code: p.code, p_pkey: p.key }), new Promise(function (_, no) { setTimeout(no, 8000); })]).then(function (r) {
      /* 'denied'는 서버에 이미 이 연결이 없다는 뜻이라 폰에서도 지워요 */
      if (r && r.err && r.err !== 'denied') return fail(r.err);
      outBusy = false; forget(); A.plView();
    }, function () { fail(); });
  };
  /* 12/22 사장님: 주간 공부 리포트와 '어디에 힘을 줄까요?'를 한 장으로. 이미 받는 통계만 쓰고 새로 올리는 자료는 없어요.
     점수·등수·다른 아이와 비교는 넣지 않고, 10문제보다 적게 푼 것은 판단하지 않아요 */
  var MIN = 10, SUBS = ['math', 'korean', 'english', 'know', 'reading'];
  function reportHtml(sm, SN) {
    var wk = sm.week || {}, cause = A.wkCause || {}, G = { more: [], some: [], good: [], few: [] }, seen = {};
    function add(g, t) { if (seen[t]) return; seen[t] = 1; G[g].push('<span>' + V.esc(t) + '</span>'); }
    SUBS.forEach(function (k) {
      var b = sm.subs && sm.subs[k], n = b ? b.r + b.w : 0, p = n ? b.r / n : 0;
      add(n < MIN ? 'few' : p < 0.7 ? 'more' : p < 0.85 ? 'some' : 'good', SN(k));
    });
    (sm.weak || []).forEach(function (t) { add(t.r + t.w < MIN ? 'few' : 'more', t.t); });
    function line(g, icon, name, tip) { return G[g].length ? '<div class="sta ' + g + '"><b>' + icon + ' ' + name + '</b><small>' + tip + '</small><div>' + G[g].join('') + '</div></div>' : ''; }
    var did = SUBS.filter(function (k) { return wk.subs && wk.subs[k]; }).map(function (k) { return SN(k) + ' ' + (wk.subs[k].r + wk.subs[k].w) + '개'; }).join(' · ');
    var good = (wk.good || [])[0], weak = (wk.weak || [])[0], c = weak && cause[weak.t];
    return '<div class="rpr"><b>📅 이번 주 한 것</b><div>' + (wk.n ? '문제 ' + wk.n + '개를 풀었어요.' + (did ? '<small>' + V.esc(did) + '</small>' : '') : '이번 주에는 아직 푼 문제가 없어요.') + '</div></div>' +
      (wk.n ? '<div class="rpr"><b>👍 잘한 단원</b><div>' + (good ? V.esc(good.t) + '<small>칭찬 한마디 부탁해요.</small>' : '조금 더 풀면 알려 드릴게요.') + '</div></div>' +
        '<div class="rpr"><b>🤝 같이 볼 단원</b><div>' + (weak ? V.esc(weak.t) + (c ? '<small>' + V.esc(c[1]) + '</small>' : '') : '이번 주에는 없어요.') + '</div></div>' : '') +
      '<h4>어디에 힘을 줄까요?</h4>' +
      line('more', '🔴', '더 해야 해요', '많이 틀려요. 먼저 해요.') +
      line('some', '🟡', '조금 더', '조금만 더 하면 돼요.') +
      line('good', '🟢', '잘하고 있어요', '가볍게 해도 돼요.') +
      line('few', '⚪', '아직 더 풀어 봐야 알아요', MIN + '문제보다 적게 풀었어요.') +
      '<div class="hint" style="margin-top:10px">앱에서 푼 문제 기준이며 학교 성적이 아니에요.</div>';
  }
  /* 인쇄용(인쇄 모양은 sheet_plus.js의 .sheet) */
  A.acts.plreport = function () {
    var r = A._plR, sm = r && r.sum && r.sum.v; if (!sm) return;
    V.render('<div class="noprint top"><button class="iconbtn" data-act="plview" aria-label="뒤로">←</button><div class="grow"><span class="chip">주간 공부 리포트</span></div></div>' +
      '<div class="noprint card"><button class="btn mint" data-act="sheetprint">🖨️ 인쇄하기</button><div class="hint" style="margin-top:8px">인쇄 창에서 \'PDF로 저장\'도 돼요.</div></div>' +
      '<div class="sheet rpt"><div class="shd"><b>' + V.esc(sm.nick || '아이') + '의 주간 공부 리포트</b><span>' + S.fmt(new Date(r.sum.ts)) + ' 기준 · 별빛공부</span></div>' + reportHtml(sm, A.subName) + '</div>');
  };
  var waits = 0;
  /* 다른 앱으로 간 동안은 서버에 묻지 않고, 돌아오면 이어서 봐요 */
  function again() {
    if (!getPar() || !document.getElementById('plwait')) return;
    if (document.hidden) { document.addEventListener('visibilitychange', again, { once: true }); return; }
    A.plView(true);
  }
  /* 아이 기록이 오기 전 안내 화면. 5초마다 살피지만 바뀐 것이 없으면 다시 그리지 않아 쓰던 한마디와 자판이 그대로 있어요 */
  var waitT = 0, waitH = '';
  function drawWait(r) {
    var h = A.waitHtml() + (A.waitExtra ? A.waitExtra(r) : '');
    if (h === waitH && document.getElementById('plwait')) return;
    var old = document.getElementById('plgm'), m = old ? old.value : '';
    shell(h); waitH = h;
    var i = document.getElementById('plgm'); if (i) i.value = m;
  }
  /* 아이 폰이 올린 숫자 칸은 숫자로만 읽어요. 글자가 섞여 오면 부모 화면에서 실행될 수 있어요(1/1 보안 점검) */
  function nums(o, keys) { if (o) keys.forEach(function (k) { if (k in o) o[k] = +o[k] || 0; }); return o; }
  function clean(sm) {
    if (!sm) return sm;
    nums(sm, ['streak', 'level', 'grade']); sm.tot = nums(sm.tot || { r: 0, w: 0 }, ['r', 'w']);
    nums(sm.week, ['n', 'rate']); nums(sm.lastWeek, ['r', 'w']);
    [sm.subs, sm.week && sm.week.subs].forEach(function (m) { Object.keys(m || {}).forEach(function (k) { nums(m[k], ['r', 'w']); }); });
    (Array.isArray(sm.weak) ? sm.weak : (sm.weak = [])).forEach(function (t) { nums(t, ['r', 'w']); });
    return sm;
  }
  function render(r) {
    A._plR = r;
    var sm = clean(r.sum && r.sum.v), wCause = A.wkCause || {};
    /* 방금 연결했을 때: 아이 폰이 기록을 보내면 바로 보이게 잠시 살펴봐요 */
    if (!sm) { drawWait(r); clearTimeout(waitT); if (++waits < 60) waitT = setTimeout(again, 5000); return; }
    waits = 0;
    var SN = A.subName, tot = sm.tot.r + sm.tot.w;
    var bars = ['math', 'korean', 'english', 'know', 'reading'].filter(function (k) { return sm.subs && sm.subs[k]; }).map(function (k) {
      var b = sm.subs[k], pc = Math.round(b.r / (b.r + b.w) * 100);
      if (b.r + b.w < MIN) return '<div class="li">' + SN(k) + '<div class="meta">아직 적게 풀었어요 · ' + (b.r + b.w) + '문제</div></div>';
      return '<div class="li">' + SN(k) + ' ' + pc + '%<div class="tbar"><div style="width:' + pc + '%"></div></div><div class="meta">' + (b.r + b.w) + '문제</div></div>';
    }).join('') || '<div class="hint">아직 푼 문제가 없어요.</div>';
    var weak = (sm.weak || []).map(function (t) {
      var c = wCause[t.t];
      return '<div class="li">' + V.esc(t.t) + (t.r + t.w < MIN ? ' <span class="hint">아직 적게 풀었어요</span>' : ' ' + Math.round(t.r / (t.r + t.w) * 100) + '%') + (c ? '<div class="meta" style="line-height:1.5">🔎 ' + V.esc(c[0]) + '<br>💡 ' + V.esc(c[1]) + '</div>' : '') + '</div>';
    }).join('') || '<div class="hint">약한 단원이 아직 없어요.</div>';
    var quick = ['🌟 오늘도 잘했어!', '👏 끝까지 해냈구나', '💪 어려운 단원도 도전해 보자', '🎉 정말 자랑스러워'];
    var sent = (r.praises || []).slice(0, 5).map(function (p) { return '<div class="li">' + V.esc(p.v && p.v.t || '') + ' <span class="hint">' + ago(p.ts) + '</span></div>'; }).join('') || '<div class="hint">아직 보낸 메시지가 없어요.</div>';
    shell(
      '<div class="card"><h3>📚 ' + V.esc(sm.nick || '아이') + '의 별빛공부</h3>' +
      '<div class="li">푼 문제 ' + tot + '개 · 연속 출석 ' + (sm.streak || 0) + '일 · 레벨 ' + (sm.level || 1) + '</div>' +
      '<div class="meta">아이 폰에서 ' + ago(r.sum.ts) + ' 받은 기록</div></div>' +
      '<div class="card"><h3>📄 이번 주 공부 리포트</h3>' + reportHtml(sm, SN) + '<div style="height:10px"></div><button class="btn ghost" data-act="plreport">🖨️ 한 장으로 보기·인쇄</button></div>' +
      '<div class="card list"><h3>과목별 정답률</h3>' + bars + '</div>' +
      '<div class="card list"><h3>더 연습하면 좋은 단원</h3>' + weak + '</div>' +
      '<div class="card"><h3>💌 칭찬 메시지 보내기</h3>' +
      quick.map(function (q, i) { return '<button class="btn mint" style="margin-bottom:8px" data-act="plsend:' + i + '">' + q + '</button>'; }).join('') +
      '<input id="plm" class="field" placeholder="직접 쓰기 (최대 100자)" maxlength="100"><button class="btn alt" data-act="plsend:x">보내기</button></div>' +
      '<div class="card list"><h3>보낸 메시지 (최근 5개)</h3>' + sent + '</div>' +
      '<div class="card"><button class="btn ghost" data-act="plview">새로고침</button><div style="height:8px"></div><button class="btn ghost" data-act="plout">이 폰에서 연결 해제</button></div>'
    );
    A._plQuick = quick;
    if (A.plTabs) A.plTabs();
  }
  A.acts.plsend = function (i) {
    var p = getPar(), t = i === 'x' ? ((document.getElementById('plm') || {}).value || '').trim() : (A._plQuick || [])[+i];
    if (!p || !t) { V.toast('메시지를 골라 주세요'); return; }
    rpc('bb_praise', { p_code: p.code, p_pkey: p.key, p_id: Date.now().toString(36), p_text: t.slice(0, 100) }).then(function (r) {
      if (r && r.err) { V.toast(errMsg(r.err)); return; }
      V.toast('아이에게 보냈어요 💌'); A.plView();
    }, function () { V.toast(errMsg()); });
  };
})();
