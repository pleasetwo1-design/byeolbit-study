/* 이번 주 목표와 자동 보상 (12/21 벤치마킹 1번, Prodigy '목표와 보상' 참고)
   보호자가 "이번 주 정답 N개 → 코인 C"를 정하면, 아이가 채우는 순간 코인이 들어와요. 목표는 1개, 그 주 일요일까지.
   아이 폰: 보호자 화면 '선물·칭찬' 탭. 부모 폰과 연결되면 부모 폰 '선물·칭찬' 탭에서 정해요(bb_cmd 종류 goal). */
(function () {
  var NS = [10, 20, 30, 50], CS = [100, 200, 300, 500], PAR = 'bb_parent_v1';
  function cur() { var g = S.s.goal; if (g && g.wk !== S.weekKey()) { S.s.goal = null; S.save(); g = null; } return g; }
  function prog(g) { return Math.max(0, Math.min(g.n, (S.s.totals.right || 0) - g.base)); }
  A.goalSet = function (n, c, by) {
    if (NS.indexOf(+n) < 0 || CS.indexOf(+c) < 0) return;
    S.s.goal = { n: +n, c: +c, base: S.s.totals.right || 0, wk: S.weekKey(), by: by || 'kid', done: false };
    S.save();
  };
  A.goalClear = function () { S.s.goal = null; S.save(); };
  /* 정답을 셀 때마다 확인. 받았다는 표시(done)를 먼저 저장하고 코인을 줘서 두 번 주지 않아요 */
  var orec = S.rec;
  S.rec = function (q, ok) {
    orec.apply(this, arguments);
    var g = cur(); if (!ok || !g || g.done) return;
    if (prog(g) >= g.n) { g.done = true; g.cele = true; S.save(); S.addCoins(g.c); S.save(); }
  };
  A.goalCele = function () {
    var g = S.s.goal; if (!g || !g.cele || document.querySelector('.modal')) return;
    g.cele = false; S.save();
    V.modal('<div class="gcele"><div class="gci">🎯</div><div class="gcn">목표 달성!</div><div class="gcm">이번 주 정답 ' + g.n + '개를 채웠어요.</div><div class="gcc">🪙 +' + g.c + '</div><div style="height:12px"></div><button class="btn mint" data-close>좋아요!</button></div>');
    if (window.Snd) Snd.sfx('win');
  };
  function line() {
    var g = cur(); if (!g) return '';
    var p = prog(g), pct = Math.round(p / g.n * 100);
    return '<div class="goalwk"><div class="gwt">🎯 이번 주 목표 <b>정답 ' + p + '/' + g.n + '</b> → 🪙' + g.c + (g.done ? ' · 받았어요 ✓' : '') + '</div><div class="bar goalbar"><div style="width:' + pct + '%"></div></div></div>';
  }
  /* 목표 카드(아이 폰 보호자 화면과 부모 폰이 같은 모양) */
  function card(g, p, actSet, actClr, wait) {
    var sel = A._gsel || { n: 30, c: 300 };
    var h = '<div class="card"><h3>🎯 이번 주 목표</h3>';
    if (g) {
      var pct = Math.round(Math.min(p, g.n) / g.n * 100);
      h += '<div class="li">정답 <b>' + Math.min(p, g.n) + '/' + g.n + '</b> → 🪙' + g.c + (g.done ? ' · 아이가 받았어요 ✓' : '') + '<div class="bar goalbar"><div style="width:' + pct + '%"></div></div><div class="meta">일요일이 지나면 끝나요</div></div>' +
        (wait ? '<div class="meta">' + wait + '</div>' : '<button class="btn ghost" style="margin-top:8px" data-act="' + actClr + '">목표 지우기</button>');
    } else {
      h += '<div class="hint">정답 개수를 채우면 코인이 저절로 들어가요. 일요일까지예요.</div>' +
        '<div class="meta" style="margin-top:8px">정답 개수</div><div class="chips">' + NS.map(function (n) { return '<button class="chipbtn ' + (n === sel.n ? 'on' : '') + '" data-act="gsel:n:' + n + '">' + n + '개</button>'; }).join('') + '</div>' +
        '<div class="meta" style="margin-top:6px">보상</div><div class="chips">' + CS.map(function (c) { return '<button class="chipbtn ' + (c === sel.c ? 'on' : '') + '" data-act="gsel:c:' + c + '">🪙 ' + c + '</button>'; }).join('') + '</div>' +
        (wait ? '<div class="meta">' + wait + '</div>' : '<div style="height:10px"></div><button class="btn mint" data-act="' + actSet + '">목표 정하기</button>');
    }
    return h + '</div>';
  }
  function linked() { return !!(S.s && S.s.link && S.s.link.pl); }
  /* 홈: '오늘의 목표' 카드 안에 한 줄 */
  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    var gc = document.querySelector('#app .goalc'), l = line();
    if (gc && l) gc.insertAdjacentHTML('beforeend', l);
    setTimeout(A.goalCele, 400);
  };
  /* 아이 폰 보호자 화면 */
  var opv = A.parentView;
  A.parentView = function () {
    opv.apply(this, arguments);
    if (linked() || A.ptab !== 'gift') return;
    var body = document.querySelector('#app .pbody'); if (!body) return;
    var g = cur(); body.insertAdjacentHTML('afterbegin', card(g, g ? prog(g) : 0, 'gset', 'gclr'));
  };
  /* 부모 폰이 볼 진행 상황 */
  var orq = A.reqData;
  if (orq) A.reqData = function () { var r = orq.apply(this, arguments), g = cur(); r.goal = g ? { n: g.n, c: g.c, p: prog(g), done: !!g.done, wk: g.wk } : null; return r; };
  /* 부모 폰에서 온 명령 */
  A.cmdExt = function (c) {
    if (c.t !== 'goal') return;
    if (c.clear) A.goalClear(); else A.goalSet(c.n, c.c, 'parent');
  };
  /* 부모 폰 '선물·칭찬' 탭 */
  var opt = A.plTabs;
  if (opt) A.plTabs = function () {
    opt.apply(this, arguments);
    var r = A._plR, body = document.querySelector('#app .pbody');
    if (!r || !body || (A.pltab || 'learn') !== 'gift' || !r.consent) return;
    var q = r.sum && r.sum.v && r.sum.v.req; if (!q) return;
    var w = (r.cmds || []).filter(function (x) { return x.c && x.c.t === 'goal'; }).pop();
    var wait = w ? (w.c.clear ? '목표 지우기를 보냈어요' : '목표(정답 ' + w.c.n + '개 → 🪙' + w.c.c + ')를 보냈어요') + ' · 아이가 앱을 열면 반영돼요' : '';
    var g = q.goal && q.goal.wk === S.weekKey() ? q.goal : null;
    body.insertAdjacentHTML('afterbegin', card(g, g ? g.p : 0, 'plgoal:set', 'plgoal:clear', wait));
    var seen = false; try { seen = !!localStorage.getItem('bb_goal_note'); } catch (e) {}
    if (!seen) body.insertAdjacentHTML('afterbegin', '<div class="card" id="gnote"><div class="hint" style="line-height:1.6">📢 \'이번 주 목표\' 기능이 생겨서, 목표의 숫자(정답 개수·보상 코인·진행 개수)도 다른 처리 내용과 함께 서버에 저장돼요. 지우는 규칙은 같아요. <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></div><div style="height:8px"></div><button class="btn ghost" data-act="gnoteok">확인했어요</button></div>');
  };
  function send(c) {
    var CFG = window.SYNC_CFG || {}, par = null; try { par = JSON.parse(localStorage.getItem(PAR) || 'null'); } catch (e) {}
    if (!par || !CFG.url) return;
    fetch(CFG.url + '/rest/v1/rpc/bb_cmd', { method: 'POST', headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_code: par.code, p_pkey: par.key, p_id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), p_c: c }) })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (r) {
        if (r && r.err) { V.toast(r.err === 'consent' ? '먼저 보호자 동의를 해 주세요' : r.err === 'denied' ? '연결이 끊겼어요. 다시 연결해 주세요' : '잠시 뒤에 다시 해 주세요'); return; }
        V.toast('보냈어요. 아이가 앱을 열면 반영돼요'); A.plView();
      }, function () { V.toast('잠시 뒤에 다시 해 주세요'); });
  }
  Object.assign(A.acts, {
    gsel: function (a) { var p = a.split(':'); A._gsel = A._gsel || { n: 30, c: 300 }; A._gsel[p[0]] = +p[1]; if (document.querySelector('#app [data-act^="pltab:"]')) A.acts.pltab('gift'); else A.parentView(); },
    gset: function () { var s = A._gsel || { n: 30, c: 300 }; A.goalSet(s.n, s.c, 'kid'); V.toast('이번 주 목표를 정했어요'); A.parentView(); },
    gnoteok: function () { try { localStorage.setItem('bb_goal_note', '1'); } catch (e) {} var n = document.getElementById('gnote'); if (n) n.remove(); },
    gclr: function () { A.goalClear(); V.toast('목표를 지웠어요'); A.parentView(); },
    plgoal: function (a) { var s = A._gsel || { n: 30, c: 300 }; send(a === 'clear' ? { t: 'goal', clear: true } : { t: 'goal', n: s.n, c: s.c }); }
  });
  var st = document.createElement('style');
  st.textContent = '.gcele{text-align:center}.gci{font-size:72px;line-height:1;animation:pop .5s}.gcn{font-family:var(--font);font-size:34px;margin:6px 0 4px;color:#2fbf8f}.gcm{font-size:17px;margin-bottom:8px}.gcc{font-size:26px;font-weight:700}' + '.goalwk{margin-top:10px;padding-top:8px;border-top:1px dashed var(--line)}.gwt{font-size:15px;margin-bottom:6px}';
  document.head.appendChild(st);
})();
