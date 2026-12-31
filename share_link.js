/* 12/23 사장님: 아이가 '부모님께 링크 보내기'를 누르고, 부모님이 그 링크를 열어 동의하면 두 폰이 연결돼요. 서버 함수는 link.sql.
   순서: 링크 만들기(아이) → 열기·동의(부모) → 바로 연결. 동의하기 전에는 아무것도 보내지 않고, 연결되면 아이 폰에 알려요.
   부모님이 옆에 계실 때 QR로 연결해요(12/23 사장님). QR이 안 되면 문자로 링크를 보내요.
   링크와 번호 6자리는 30분 동안 각각 한 번만 쓸 수 있고, 링크의 열쇠 글자는 주소의 # 뒤에 있어 웹 서버 기록에 남지 않아요. */
(function () {
  var CFG = window.SYNC_CFG || {}, DOC = '2027-01-01' /* 동의문을 고친 날 */;
  var AL = 'abcdefghjkmnpqrstuvwxyz23456789', KAKAO = /KAKAOTALK/i.test(navigator.userAgent);
  function rand(n) {
    var a = new Uint8Array(n), o = ''; crypto.getRandomValues(a);
    for (var i = 0; i < n; i++) o += AL.charAt(a[i] % AL.length); return o;
  }
  /* 아이 폰만 아는 열쇠. 부모 폰에는 가족 코드만 가고 이 열쇠는 가지 않아서, 끊긴 폰이 스스로 다시 연결할 수 없어요 */
  A.kidKey = function (l) { if (!l.ck) { l.ck = rand(24); if (S.s.link === l) S.save(); } return l.ck; };
  function urlOf(t) { return location.origin + location.pathname.replace(/index\.html$/, '') + '#p=' + t; }
  function hashKey() { var m = /^#p=([a-z0-9]{32})$/.exec(location.hash); return m ? m[1] : ''; }
  function clearHash() { try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} }

  /* ---------- 아이 폰: 링크 보내기 ---------- */
  A.acts.plink = function () {
    if (S.s.link && S.s.link.send) { A.parent('link'); return; }
    ask();
  };
  /* 4~6학년이 혼자 하기는 어려워서 부모님과 함께 하도록 먼저 알려요 */
  function ask() {
    V.modal('<div class="invbox"><h3>👪 부모님 연결</h3><p class="askp">부모님이 옆에 계실 때 연결해 주세요.<br>부모님께 도와 달라고 말해 보세요.</p><p class="hint">부모님은 과목별 정답률과 더 연습하면 좋은 단원을 볼 수 있어요.</p>' +
      '<button class="btn" data-act="lnkinvite" data-close>연결 시작하기</button><div style="height:10px"></div><button class="btn ghost" data-close>다음에 할게요</button>' +
      '<button class="lnktxt" data-act="plcode" data-close>아이 폰에서 본 번호 넣기</button></div>');
  }
  /* 12/31: 새 부모 폰을 연결할 때도 비밀번호를 물어요. 아이가 다른 폰을 부모 폰으로 연결해 비밀번호를 새로 정하지 못하게 */
  A.acts.lnkinvite = function () {
    if (A.parOnly && A.parOnly()) { V.toast('이 폰은 부모 폰이에요. 연결은 아이 폰에서 해 주세요'); return; }
    V.pin('보호자 비밀번호', function (v) { if (v === S.s.pin) invite(); else V.toast('비밀번호가 달라요'); });
  };
  function invite() {
    var l = S.s.link; if (!l) l = { code: rand(12), seen: [] };
    A.parRpc('bb_invite', { p_code: l.code, p_ck: A.kidKey(l) }).then(function (r) {
      if (r && r.err === 'denied' && S.s.link) { delete S.s.link; S.save(); invite(); return; }
      if (!r || r.err) { V.toast(r && r.err === 'full' ? '부모님 폰은 4대까지 연결할 수 있어요' : '잠시 뒤에 다시 눌러 주세요'); return; }
      l.inv = r.t; S.s.link = l; S.save(); inviteBox(r);
    }, function () { V.toast('인터넷 연결을 확인해 주세요'); });
  }
  function copy(t) {
    function old() {
      var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); V.toast(ok ? '링크를 복사했어요' : '복사하지 못했어요. QR을 찍어 주세요');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { V.toast('링크를 복사했어요'); }, old); else old();
  }
  /* QR은 바깥 서비스 없이 이 기기에서 그려요(qrcode.js, MIT) */
  function drawQr(el, u) {
    function go() {
      var q = window.qrcode(0, 'M'), d = '', n, x, y; q.addData(u); q.make(); n = q.getModuleCount();
      for (y = 0; y < n; y++) for (x = 0; x < n; x++) if (q.isDark(y, x)) d += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
      el.innerHTML = '<svg viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="부모님 연결 QR"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
    }
    if (window.qrcode) { go(); return; }
    var s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = go; s.onerror = function () { el.remove(); }; document.head.appendChild(s);
  }
  /* 전화번호는 문자 앱에서 골라요. 이 앱은 번호를 받거나 저장하지 않아요 */
  var PHONE = /iPhone|Android.*Mobile/i.test(navigator.userAgent);
  function inviteBox(r) {
    var u = urlOf(r.t), num = r.pc.slice(0, 3) + ' ' + r.pc.slice(3), text = '별빛공부에서 제 공부 기록을 볼 수 있어요. 30분 안에 눌러서 연결해 주세요.';
    var m = V.modal('<div class="invbox"><h3>👪 부모님 연결</h3><div data-p="qr"><p class="askp">부모님 폰 카메라로 찍어 주세요</p><div class="qr"></div>' +
      '<button class="btn ghost" data-close>닫기</button><button class="lnktxt" data-k="noqr">QR이 안 찍히나요?</button></div>' +
      '<div data-p="sms" hidden><p class="askp">부모님께 문자를 보내고, 받은 문자의 링크를 눌러 달라고 해 주세요.' + (PHONE ? '<br><small>문자 요금이 나올 수 있어요.</small>' : '') + '</p>' +
      '<button class="btn" data-k="' + (PHONE ? 'sms' : 'share') + '">' + (PHONE ? '문자로 보내기' : '부모님께 보내기') + '</button><div style="height:10px"></div><button class="btn ghost" data-k="qr">QR 다시 보기</button>' +
      '<p class="hint invn">설치한 앱에 넣는 번호 ' + num + ' (30분)</p></div></div>');
    drawQr(m.querySelector('.qr'), u);
    function show(p) { [].forEach.call(m.querySelectorAll('[data-p]'), function (x) { x.hidden = x.getAttribute('data-p') !== p; }); }
    m.addEventListener('click', function (ev) {
      var k = ev.target.getAttribute && ev.target.getAttribute('data-k');
      if (k === 'noqr') show('sms');
      if (k === 'qr') show('qr');
      if (k === 'sms') location.href = 'sms:?&body=' + encodeURIComponent(text + '\n' + u);
      if (k === 'share') { if (navigator.share) navigator.share({ title: '별빛공부', text: text, url: u }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(text + '\n' + u); }); else copy(text + '\n' + u); }
    });
    /* 부모님이 바로 옆에서 여는 일이 많아, 창이 열려 있는 동안만 10분까지 살펴봐요 */
    var n = 0, made = Date.now(), t = setInterval(function () {
      if (!m.parentNode) { clearInterval(t); return; }
      if (Date.now() - made > 29 * 60000) {      /* 서버에서는 30분 뒤 못 쓰게 돼요. 못 쓰는 QR이 남아 있지 않게 바꿔요 */
        clearInterval(t);
        m.querySelector('.invbox').innerHTML = '<h3>👪 부모님 연결</h3><p class="askp">QR을 쓸 수 있는 시간이 지났어요.</p><button class="btn" data-act="lnkinvite" data-close>새 QR 만들기</button><div style="height:10px"></div><button class="btn ghost" data-close>닫기</button>';
        return;
      }
      if (++n <= 120 && !document.hidden) A.cmdSync();
    }, 5000);
  }
  A.acts.plcode = function () { A.parShell(A.codeHtml()); };
  /* 연결되면 아이 폰에 알리고, 잘못 간 링크면 여기서 바로 끊어요 */
  A.askPar = function () {
    if (document.getElementById('askpar') || !S.s.link) return;
    [].forEach.call(document.querySelectorAll('.invbox'), function (b) { var m = b.closest('.modal'); if (m) m.remove(); });
    var m = V.modal('<div id="askpar"><h3>👪 부모님 폰과 연결됐어요</h3><p class="hint">이제 부모님이 별명과 공부 기록을 볼 수 있어요. 부모님이 연결한 것이 아니면 끊어 주세요.</p>' +
      '<button class="btn mint" data-k="y">확인</button><div style="height:10px"></div><button class="btn ghost" data-k="n">부모님이 아니에요, 끊기</button></div>');
    m.addEventListener('click', function (ev) {
      var k = ev.target.getAttribute && ev.target.getAttribute('data-k'), l = S.s.link; if (!k || !l) return;
      A.parRpc('bb_kid_ok', { p_code: l.code, p_ck: A.kidKey(l), p_yes: k === 'y' }).then(function () {
        m.remove(); S.save(); if (k === 'n') V.toast('연결을 끊었어요');
        A.cmdSync().then(function () { if (document.querySelector('#app #plbtn')) A.home(); });
      }, function () { V.toast('인터넷 연결을 확인해 주세요'); });
    });
  };

  /* ---------- 부모 폰: 링크 열기와 동의 ---------- */
  A.agreeHtml = function (act, label) {
    return '<div class="card agr"><h3>보호자 동의</h3><p>만 14세 미만 아이의 정보는 보호자(법정대리인)가 동의해야 저장할 수 있습니다.</p><ul>' +
      '<li><b>저장하는 것</b> 아이 별명, 학년, 학습 통계(푼 문제 수, 과목·단원별 정답률, 연속 출석일, 레벨, 이번 주와 지난주 요약), 보호자가 보낸 칭찬 메시지, 연결과 비밀번호 바꾸기에 쓰는 임의의 코드와 열쇠, 동의한 시각</li>' +
      '<li><b>쓰는 곳</b> 보호자가 아이의 학습 현황을 보고 격려하는 데만</li>' +
      '<li><b>보관</b> 연결을 끊을 때까지. 아이 폰에서 끊으면 모두 바로 지웁니다. 연결된 부모 폰이 모두 끊으면 아이의 별명과 기록, 동의한 시각을 바로 지우고, 임의의 연결 코드와 열쇠의 암호화한 값은 7일이 지난 뒤 다음 정리 때 지웁니다.</li>' +
      '<li><b>동의하지 않으면</b> 아이는 앱을 그대로 쓸 수 있고, 부모 폰에서 기록만 볼 수 없습니다.</li></ul>' +
      '<p><a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></p>' +
      '<label class="ckl"><input id="agrok" type="checkbox"> <span>저는 이 아이의 부모 또는 법정대리인이며, 위 내용에 동의합니다.</span></label>' +
      '<button class="btn" data-act="' + act + '">' + label + '</button></div>';
  };
  A.codeHtml = function () {
    return '<div class="card"><h3>번호로 연결하기</h3><div class="hint">아이 폰에서 ‘부모님 연결’ → ‘연결 시작하기’ → ‘QR이 안 찍히나요?’를 누르면 번호 6자리가 나와요. 30분 동안 한 번 쓸 수 있어요.</div><div style="height:10px"></div>' +
      '<input id="plc" class="field" placeholder="번호 6자리" inputmode="numeric" autocomplete="off" maxlength="7">' +
      '<button class="btn" data-act="plgo">다음</button></div>';
  };
  A.waitHtml = function () {
    return '<div class="card" id="plwait"><h3>연결됐어요 👪</h3><div class="hint">아이 폰에서 별빛공부를 한 번 열면 공부 기록이 여기에 보여요. 앞으로 이 폰에서 별빛공부를 열면 바로 이 부모 화면이 나와요.</div><div style="height:10px"></div>' +
      '<button class="btn alt" data-act="plview">다시 확인하기</button><div style="height:8px"></div><button class="btn ghost" data-act="plout">연결 끊기</button></div>';
  };
  function msg(h, t, btn) { A.parShell('<div class="card"><h3>' + h + '</h3><div class="hint">' + t + '</div>' + (btn || '') + '</div>'); }
  var joinKey = '';
  function join(k, stay) {
    /* 열쇠는 기억해 두고 주소에서는 바로 지워요. 남겨 두면 뒤로가기 처리(exit_hook.js) 때 이미 쓴 링크를 다시 열어요 */
    joinKey = k; clearHash();
    if (S.s.link && S.s.link.inv === k) {
      msg('부모님 폰에서 열어 주세요', '이 링크는 아이 폰에서 만든 링크예요. 부모님 폰에서 열어야 연결돼요.', '<div style="height:12px"></div><button class="btn" data-act="home">돌아가기</button>'); return;
    }
    /* 카카오톡 안의 창은 저장하는 곳이 따로라, 나중에 앱이나 인터넷으로 열면 연결이 안 보여요. 폰의 인터넷으로 옮겨서 열어요 */
    if (KAKAO && !stay) {
      msg('인터넷 앱에서 열어 주세요', '카카오톡 안에서 연결하면 나중에 별빛공부를 열었을 때 연결이 안 보일 수 있어요.', '<div style="height:12px"></div><button class="btn" data-act="joinout">인터넷 앱으로 열기</button><div style="height:10px"></div><button class="btn ghost" data-act="joinstay">여기서 계속하기</button>');
      return;
    }
    msg('잠시만요', '링크를 확인하고 있어요.');
    A.parRpc('bb_invite_see', { p_t: k }).then(function (r) {
      if (r && r.err === 'locked') { msg('잠시 뒤에 다시 해 주세요', '번호를 여러 번 틀려서 잠시 멈췄어요.', '<div style="height:12px"></div><button class="btn alt" data-act="plview">돌아가기</button>'); return; }
      if (!r || r.err) { msg(k.length === 6 ? '쓸 수 없는 번호예요' : '쓸 수 없는 링크예요', '이미 썼거나 시간이 지났어요. 아이 폰에서 ‘부모님 연결’을 다시 눌러 주세요.', '<div style="height:12px"></div><button class="btn alt" data-act="plview">' + (A.getPar() ? '부모 화면으로' : '번호로 연결하기') + '</button>'); return; }
      A.parShell(A.agreeHtml('joinok', '동의하고 연결하기') + (S.s.seenIntro ? '<p class="hint light parline">연결하면 이 폰은 부모 화면으로 열려요. 이 폰에서 풀어 본 기록은 아이 기록과 섞이지 않아요.</p>' : ''));
    }, function () { msg('연결하지 못했어요', '인터넷 연결을 확인해 주세요.', '<div style="height:12px"></div><button class="btn alt" data-act="joinstay">다시 시도</button>'); });
  }
  A.acts.joinout = function () { location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(urlOf(joinKey)); };
  A.acts.joinstay = function () { join(joinKey, true); };
  A.acts.plgo = function () {
    var c = String((document.getElementById('plc') || {}).value || '').toLowerCase().replace(/\D/g, '');
    if (c.length !== 6) { V.toast('번호 6자리를 넣어 주세요'); return; }
    join(c, true);
  };
  function agreed() { var c = document.getElementById('agrok'); if (c && c.checked) return true; V.toast('내용을 읽고 동의 칸을 눌러 주세요'); return false; }
  A.acts.joinok = function () {
    if (!agreed()) return;
    var key = rand(24);
    A.parRpc('bb_invite_agree', { p_t: joinKey, p_pkey: key, p_doc: DOC }).then(function (r) {
      if (r && r.err === 'full') { V.toast('부모님 폰은 4대까지 연결할 수 있어요'); return; }
      if (!r || r.err) { join(joinKey, true); return; }
      A.setPar({ code: r.code, key: key }); A.plView();
    }, function () { V.toast('인터넷 연결을 확인해 주세요'); });
  };
  /* 예전에 비밀번호로 연결한 부모 폰: 한 번만 동의를 받아요 */
  A.acts.plagree = function () {
    var p = A.getPar(); if (!p || !agreed()) return;
    A.parRpc('bb_agree', { p_code: p.code, p_pkey: p.key, p_doc: DOC }).then(function () { A.plView(); }, function () { V.toast('인터넷 연결을 확인해 주세요'); });
  };
  var os = A.start;
  A.start = function () { var k = CFG.url && hashKey(); if (k) { join(k); return; } return os.apply(this, arguments); };
  window.addEventListener('hashchange', function () { var k = hashKey(); if (k) join(k); });
})();
