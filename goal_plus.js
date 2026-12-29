/* 이번 주 목표와 자동 보상 (12/21 벤치마킹 1번, Prodigy '목표와 보상' 참고)
   보호자가 "이번 주 정답 N개 → 코인 C"를 정하면, 아이가 채우는 순간 코인이 들어와요. 목표는 1개, 그 주 일요일까지.
   아이 폰: 보호자 화면 '선물·칭찬' 탭. 부모 폰과 연결되면 부모 폰 '선물·칭찬' 탭에서 정해요(bb_cmd 종류 goal). */
(function () {
  var NS = [10, 20, 30, 50], CS = [100, 200, 300, 500], GIFT = [50, 100, 200, 300], PAR = 'bb_parent_v1';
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
    V.modal('<div class="gcele"><div class="gci">🎯</div><div class="gcn">약속을 지켰어요!</div><div class="gcm">이번 주 정답 ' + g.n + '개를 채웠어요.</div><div class="gcc">🪙 +' + g.c + '</div><div style="height:12px"></div><button class="btn mint" data-close>좋아요!</button></div>');
    if (window.Snd) Snd.sfx('win');
  };
  function line() {
    var g = cur(); if (!g) return '';
    var p = prog(g), pct = Math.round(p / g.n * 100);
    return '<div class="goalwk"><div class="gwt">🤙 부모님과 약속 <b>정답 ' + p + '/' + g.n + '</b> → 🪙' + g.c + (g.done ? ' · 받았어요 ✓' : '') + '</div><div class="bar goalbar"><div style="width:' + pct + '%"></div></div></div>';
  }
  /* 목표 카드(아이 폰 보호자 화면과 부모 폰이 같은 모양) */
  function card(g, p, actSet, actClr, wait) {
    var sel = A._gsel || { n: 30, c: 300 };
    var h = '<div class="card"><h3>🤙 이번 주 약속</h3>';
    if (g) {
      var pct = Math.round(Math.min(p, g.n) / g.n * 100);
      h += '<div class="li">정답 <b>' + Math.min(p, g.n) + '/' + g.n + '</b> → 🪙' + g.c + (g.done ? ' · 아이가 받았어요 ✓' : '') + '<div class="bar goalbar"><div style="width:' + pct + '%"></div></div><div class="meta">일요일이 지나면 끝나요</div></div>' +
        (wait ? '<div class="meta">' + wait + '</div>' : '<button class="btn ghost" style="margin-top:8px" data-act="' + actClr + '">약속 지우기</button>');
    } else {
      h += '<div class="hint">아이와 약속해요. 정답 개수를 채우면 코인이 저절로 들어가요. 일요일까지예요.</div>' +
        '<div class="meta" style="margin-top:8px">정답 개수</div><div class="chips">' + NS.map(function (n) { return '<button class="chipbtn ' + (n === sel.n ? 'on' : '') + '" data-act="gsel:n:' + n + '">' + n + '개</button>'; }).join('') + '</div>' +
        '<div class="meta" style="margin-top:6px">보상</div><div class="chips">' + CS.map(function (c) { return '<button class="chipbtn ' + (c === sel.c ? 'on' : '') + '" data-act="gsel:c:' + c + '">🪙 ' + c + '</button>'; }).join('') + '</div>' +
        (wait ? '<div class="meta">' + wait + '</div>' : '<div style="height:10px"></div><button class="btn mint" data-act="' + actSet + '">약속하기</button>');
    }
    return h + '</div>';
  }
  function linked() { return !!(S.s && S.s.link && S.s.link.pl); }
  /* 홈: '오늘의 미션' 칸 맨 아래에 한 줄(home_order.js) */
  A.goalLine = line;
  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    setTimeout(function () { A.goalCele(); A.giftCele(); }, 400);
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
    /* 부모가 먼저 보내는 선물 코인. 같은 명령은 한 번만 적용돼요(guardian.js의 l.done) */
    if (c.t === 'coin') {
      var n = +c.n; if (GIFT.indexOf(n) < 0) return;
      S.s.pgift = [].concat(S.s.pgift || [], { n: n, m: String(c.m || '').slice(0, 40) }); S.addCoins(n); /* 아이가 열기 전에 여러 번 보내도 한마디가 모두 남게 모아 둠 */ S.save(); return;
    }
    if (c.t !== 'goal') return;
    if (c.clear) A.goalClear(); else A.goalSet(c.n, c.c, 'parent');
  };
  /* 부모 폰 '선물·칭찬' 탭 */
  var opt = A.plTabs;
  if (opt) A.plTabs = function () {
    opt.apply(this, arguments);
    var r = A._plR, body = document.querySelector('#app .pbody');
    if (!r || !body || (A.pltab || 'learn') !== 'gift' || !r.consent || !(window.APP_CFG && (APP_CFG.parentCoin || APP_CFG.parentGift))) return;
    /* 코인 선물은 아이 기록이 아직 안 와도 보낼 수 있어요. 약속은 진행 상황이 있어야 보여요 */
    var q = r.sum && r.sum.v && r.sum.v.req;
    var w = (r.cmds || []).filter(function (x) { return x.c && x.c.t === 'goal'; }).pop();
    var wait = w ? (w.c.clear ? '약속 지우기를 보냈어요' : '약속(정답 ' + w.c.n + '개 → 🪙' + w.c.c + ')를 보냈어요') + ' · 아이가 앱을 열면 반영돼요' : '';
    var g = q && q.goal && q.goal.wk === S.weekKey() ? q.goal : null;
    if (APP_CFG.parentGift && q) body.insertAdjacentHTML('afterbegin', card(g, g ? g.p : 0, 'plgoal:set', 'plgoal:clear', wait));
    body.insertAdjacentHTML('afterbegin', giftCard(r));
    var note = noteCard(); if (note) body.insertAdjacentHTML('afterbegin', note);
  };
  function noteCard() {
    var seen = false; try { seen = !!localStorage.getItem('bb_goal_note'); } catch (e) {}
    return seen ? '' : '<div class="card" id="gnote"><div class="hint" style="line-height:1.6">📢 ' + (APP_CFG.parentGift ? '\'이번 주 약속\'과 \'코인 선물\'이 생겨서, 약속의 숫자(정답 개수·보상 코인·진행 개수)와 선물 코인·한마디도' : '\'코인 선물\'이 생겨서, 선물 코인과 한마디도') + ' 다른 처리 내용과 함께 서버에 저장돼요. 지우는 규칙은 같아요. <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></div><div style="height:8px"></div><button class="btn ghost" data-act="gnoteok">확인했어요</button></div>';
  }
  /* 방금 연결해 아이 기록이 아직 없는 화면에서도 코인을 보낼 수 있게. 보호자 동의를 해야 하는 것은 같아요 */
  A.waitExtra = function (r) {
    if (!(window.APP_CFG && APP_CFG.parentCoin)) return '';
    if (!r.consent) return A.consentCard ? A.consentCard() : '';
    return noteCard() + giftCard(r);
  };
  /* 약속이 없어도 부모가 먼저 보내는 선물(앱 안 코인만) */
  function giftCard(r) {
    var n = A._gift || 100, w = (r.cmds || []).filter(function (x) { return x.c && x.c.t === 'coin'; });
    return '<div class="card"><h3>🪙 코인 선물하기</h3><div class="hint">아이가 신청하지 않아도 코인을 선물할 수 있어요. 코인은 상점에서 꾸미기를 살 때와 부모님이 정한 선물에 써요. 회사가 돈으로 바꿔 주지는 않아요.</div>' +
      '<div class="chips" style="margin-top:8px">' + GIFT.map(function (c) { return '<button class="chipbtn ' + (c === n ? 'on' : '') + '" data-act="plgiftn:' + c + '">🪙 ' + c + '</button>'; }).join('') + '</div>' +
      '<input id="plgm" class="field" style="margin-top:8px" maxlength="40" placeholder="한마디 (선택, 이름·학교·전화번호는 적지 마세요)"><button class="btn mint" data-act="plgift">코인 보내기</button>' +
      (w.length ? '<div class="meta" style="margin-top:14px">🪙 ' + w.map(function (x) { return +x.c.n; }).join(', ') + ' 선물을 보냈어요 · 아이가 앱을 열면 받아요. 30일 안에 열어야 해요.</div>' : '') + '</div>';
  }
  A.giftCele = function () {
    var g = [].concat(S.s.pgift || []), sum = 0; if (!g.length || document.querySelector('.modal')) return;
    g.forEach(function (x) { sum += x.n; });
    S.s.pgift = null; S.save();
    V.modal('<div class="gcele"><div class="gci">🎁</div><div class="gcn">부모님 선물이에요!</div>' + '<div style="max-height:34vh;overflow-y:auto">' + g.map(function (x) { return x.m ? '<div class="gcm">“' + V.esc(x.m) + '”' + (g.length > 1 ? ' 🪙 ' + x.n : '') + '</div>' : ''; }).join('') + '</div><div class="gcc">🪙 +' + sum + '</div><div style="height:12px"></div><button class="btn mint" data-close>고맙습니다!</button></div>');
    if (window.Snd) Snd.sfx('win');
  };
  /* 서버 답이 올 때까지 단추를 잠금. 답을 못 받아 다시 누르면 같은 번호로 보내서 선물이 두 번 가지 않음 */
  var busy = false, last = null;
  function lock(on) {
    busy = on;
    document.querySelectorAll('[data-act="plgift"],[data-act^="plgoal"]').forEach(function (b) { b.disabled = on; if (b.dataset.act === 'plgift') b.textContent = on ? '보내는 중…' : '코인 보내기'; });
  }
  function send(c) {
    if (busy) return;
    var CFG = window.SYNC_CFG || {}, par = null; try { par = JSON.parse(localStorage.getItem(PAR) || 'null'); } catch (e) {}
    if (!par || !CFG.url) return;
    var key = par.code + JSON.stringify(c);
    if (!last || last.key !== key) last = { key: key, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };
    lock(true);
    var ac = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ac) ac.abort(); }, 10000); /* 인터넷이 멈추면 10초 뒤 단추를 풂 */
    fetch(CFG.url + '/rest/v1/rpc/bb_cmd', { method: 'POST', signal: ac ? ac.signal : undefined, headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_code: par.code, p_pkey: par.key, p_id: last.id, p_c: c }) })
      .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
      .then(function (r) {
        clearTimeout(tm); last = null; lock(false);
        if (r && r.err) { V.toast(r.err === 'consent' ? '먼저 보호자 동의를 해 주세요' : A.parErr(r.err)); return; }
        V.toast('보냈어요. 아이가 앱을 열면 반영돼요'); A.plView();
      }, function () { clearTimeout(tm); lock(false); V.toast('잠시 뒤에 다시 해 주세요'); });
  }
  Object.assign(A.acts, {
    gsel: function (a) { var p = a.split(':'); A._gsel = A._gsel || { n: 30, c: 300 }; A._gsel[p[0]] = +p[1]; if (document.querySelector('#app [data-act^="pltab:"]')) A.acts.pltab('gift'); else A.parentView(); },
    gset: function () { var s = A._gsel || { n: 30, c: 300 }; A.goalSet(s.n, s.c, 'kid'); V.toast('이번 주 약속을 정했어요'); A.parentView(); },
    plgiftn: function (n) { var m = (document.getElementById('plgm') || {}).value || ''; A._gift = +n; if (!document.querySelector('#app .pnav')) { document.querySelectorAll('[data-act^="plgiftn:"]').forEach(function (b) { b.classList.toggle('on', b.dataset.act === 'plgiftn:' + n); }); return; } A.acts.pltab('gift'); var i = document.getElementById('plgm'); if (i) i.value = m; },
    plgift: function () { var m = ((document.getElementById('plgm') || {}).value || '').trim().slice(0, 40); send(m ? { t: 'coin', n: A._gift || 100, m: m } : { t: 'coin', n: A._gift || 100 }); },
    gnoteok: function () { try { localStorage.setItem('bb_goal_note', '1'); } catch (e) {} var n = document.getElementById('gnote'); if (n) n.remove(); },
    gclr: function () { A.goalClear(); V.toast('약속을 지웠어요'); A.parentView(); },
    plgoal: function (a) { var s = A._gsel || { n: 30, c: 300 }; send(a === 'clear' ? { t: 'goal', clear: true } : { t: 'goal', n: s.n, c: s.c }); }
  });
  var st = document.createElement('style');
  st.textContent = '.gcele{text-align:center}.gci{font-size:72px;line-height:1;animation:pop .5s}.gcn{font-family:var(--font);word-break:keep-all;font-size:29px;margin:6px 0 4px;color:#2fbf8f}.gcm{font-size:17px;margin-bottom:8px}.gcc{font-size:26px;font-weight:700}' + '.goalwk{margin-top:10px;padding-top:8px;border-top:1px dashed var(--line)}.gwt{font-size:15px;margin-bottom:6px}';
  document.head.appendChild(st);
})();
