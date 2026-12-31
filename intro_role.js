/* 처음 시작(12/23 사장님): 부모인지 학생인지 묻지 않고, 누구나 학년과 별명만 정하고 바로 시작해요(첫 화면은 app.js의 A.intro).
   보호자 비밀번호는 보호자 화면을 처음 열 때 보호자가 정해요.
   12/31 사장님: 잊었을 때 아무나 바로 새로 정하던 길은 없애요. 연결한 집은 부모 폰에서 새로 정하고(pin_send.js),
   연결 안 한 집은 처음에 적어 둔 '되찾는 번호' 8자리를 써요 */
(function () {
  var oi = A.acts.introgo;
  A.acts.introgo = function () { S.s.setBy = 'child'; oi(); };

  /* 법무(12/23): 비밀번호를 정하기 전에는 처음 번호 1234로도 보호자 화면·연결·선물·학년 바꾸기가 열리지 않아야 해요 */
  var opin = V.pin;
  /* 12/31 사장님: 쉬운 네 자리를 쓰되 아이가 찍어서 맞히지 못하게, 5번 틀리면 5분 멈춰요 */
  var TRIES = 5, HOLD = 5 * 60000;
  function locked() {
    var left = (S.s.pinLock || 0) - Date.now();
    if (left > HOLD) { S.s.pinLock = Date.now() + HOLD; S.save(); left = HOLD; } /* 폰 시계를 뒤로 돌린 경우 */
    return left > 0 ? Math.ceil(left / 60000) : 0;
  }
  function count(ok) {
    if (ok) { if (S.s.pinBad || S.s.pinLock) { delete S.s.pinBad; delete S.s.pinLock; S.save(); } return; }
    S.s.pinBad = (S.s.pinBad || 0) + 1;
    if (S.s.pinBad >= TRIES) { delete S.s.pinBad; S.s.pinLock = Date.now() + HOLD; setTimeout(function () { V.toast('5번 틀려서 5분 멈춰요'); }, 50); }
    S.save();
  }
  function setPin(done) {
    var m = V.modal('<h3>보호자 비밀번호 정하기</h3><p class="hint">여기부터는 보호자님이 쓰는 설정이에요. 보호자님이 아이가 모르는 숫자 4자리로 정해 주세요.</p>' +
      '<input id="np1" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="숫자 4자리" autocomplete="new-password">' +
      '<input id="np2" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="한 번 더" autocomplete="new-password">' +
      '<label class="ckl"><input id="npok" type="checkbox"> <span>저는 보호자예요</span></label>' +
      '<button class="btn" id="npgo">정하기</button><div style="height:10px"></div><button class="btn ghost" data-close>취소</button>');
    m.querySelector('#npgo').addEventListener('click', function () {
      var a = m.querySelector('#np1').value, b = m.querySelector('#np2').value;
      if (!/^\d{4}$/.test(a)) { V.toast('숫자 4자리로 정해 주세요'); return; }
      if (a !== b) { V.toast('비밀번호 두 칸이 달라요'); return; }
      if (!m.querySelector('#npok').checked) { V.toast('보호자인지 확인해 주세요'); return; }
      A.newPin(a);
      close(m);
      V.toast('보호자 비밀번호를 정했어요');
      delete S.s.rc; showCode(function () { done(a); });
    });
  }
  A.newPin = function (p) { S.s.pin = p; S.s.setBy = 'parent'; delete S.s.pinBad; delete S.s.pinLock; S.save(); };
  function close(m) { if (m.parentNode) m.parentNode.removeChild(m); }

  /* ⓘ를 누르면 설명이 펴지는 작은 창. 바깥을 눌러도 닫히지 않아요 */
  function card(title, body, info) {
    var m = document.createElement('div'); m.className = 'modal';
    m.innerHTML = '<div class="card pop lockc">' + (info ? '<button type="button" class="lockq" aria-label="설명" aria-expanded="false">ⓘ</button>' : '') + '<h3>' + title + '</h3>' +
      (info ? '<p class="hint lockinfo" hidden>' + info + '</p>' : '') + body + '</div>';
    if (info) m.querySelector('.lockq').addEventListener('click', function () {
      var p = m.querySelector('.lockinfo'); p.hidden = !p.hidden; this.setAttribute('aria-expanded', String(!p.hidden));
    });
    document.body.appendChild(m); return m;
  }
  A.lockCard = card;

  /* 되찾는 번호: 만들 때 한 번만 보여 줘요. '적었어요'를 눌러야 닫혀요 */
  function showCode(then) {
    if (S.s.rc) { then(); return; }
    var a = new Uint32Array(2), c; crypto.getRandomValues(a);
    c = ('000' + a[0] % 10000).slice(-4) + ('000' + a[1] % 10000).slice(-4);
    var m = card('되찾는 번호', '<div class="locktime">' + c.slice(0, 4) + ' ' + c.slice(4) + '</div><p class="locksub">종이에 적어 두세요</p><button type="button" class="btn">적었어요</button>',
      '비밀번호를 잊었을 때 이 번호로 새로 정해요. 다시 볼 수 없으니 아이가 모르는 곳에 적어 두세요.');
    m.querySelector('.btn').addEventListener('click', function () { S.s.rc = c; S.save(); close(m); then(); });
  }

  /* 아이 폰에 부모 폰이 따로 연결돼 있는지. 한 폰으로 부모 화면까지 쓰는 집은 따로 있는 것으로 보지 않아요 */
  function hasParentPhone() {
    var l = S.s.link; if (!l || !l.send) return false;
    try { return JSON.parse(localStorage.getItem('bb_parent_v1')).code !== l.code; } catch (e) { return true; }
  }
  function forgot(done) { if (hasParentPhone()) askParent(); else askCode(done, true); }

  function askParent() {
    var m = card('부모님께 부탁해요', '<p class="locksub">부모님 폰 ‘설정’에서<br><b>아이 폰 비밀번호 새로 정하기</b></p>' +
      '<p class="hint" data-w>이 창을 열어 두면 바로 바뀌어요</p><button type="button" class="btn ghost" data-k="x">닫기</button>' +
      (S.s.rc ? '<button type="button" class="lnktxt" data-k="code">되찾는 번호 넣기</button>' : ''),
      '부모님 폰을 쓸 수 없고 적어 둔 번호도 없으면 cs@gotganlink.com으로 알려 주세요.');
    m.id = 'pinask';
    var was = S.s.pin + '|' + (S.s.pinAt || 0), n = 0;
    var t = setInterval(function () {
      if (!m.parentNode) { clearInterval(t); return; }
      if (S.s.pin + '|' + (S.s.pinAt || 0) !== was) { clearInterval(t); close(m); return; }
      if (++n <= 150 && !document.hidden && A.cmdSync) A.cmdSync();
    }, 4000);
    if (A.cmdSync) A.cmdSync();
    m.addEventListener('click', function (ev) {
      var k = ev.target.getAttribute && ev.target.getAttribute('data-k'); if (!k) return;
      clearInterval(t); close(m); if (k === 'code') askCode(null, false);
    });
  }

  /* 8자리를 누르면 확인해요. 틀리면 비밀번호와 같이 세어 5번에 5분 멈춰요 */
  function askCode(done, canWipe) {
    var val = '';
    var keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, '취소', 0, '←'].map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join('');
    var m = card('되찾는 번호 8자리', '<div class="locktime"></div><div class="keys" style="margin-top:8px">' + keys + '</div>' +
      (canWipe ? '<button type="button" class="lnktxt" data-k="none">번호가 없어요</button>' : ''), '비밀번호를 처음 정할 때 종이에 적어 둔 번호예요.');
    function draw() { var t = val + '········'.slice(val.length); m.querySelector('.locktime').textContent = t.slice(0, 4) + ' ' + t.slice(4); }
    function press(k) {
      if (k === '취소') { close(m); return; }
      if (k === 'none') { close(m); wipe(); return; }
      var wait = locked();
      if (wait) { V.toast('여러 번 틀렸어요. ' + wait + '분 뒤에 다시 해 주세요'); return; }
      if (k === '←') val = val.slice(0, -1); else if (val.length < 8) val += k;
      draw();
      if (val.length < 8) return;
      var ok = val === S.s.rc; count(ok);
      if (!ok) { val = ''; draw(); V.toast('번호가 달라요'); return; }
      close(m); setPin(function () { A.home(); });
    }
    m.addEventListener('click', function (ev) { var b = ev.target.closest('[data-k]'); if (b) press(b.getAttribute('data-k')); });
    document.addEventListener('keydown', function kd(ev) {
      if (!m.parentNode) { document.removeEventListener('keydown', kd); return; }
      var k = ev.key === 'Backspace' ? '←' : ev.key === 'Escape' ? '취소' : /^[0-9]$/.test(ev.key) ? ev.key : '';
      if (k) { ev.preventDefault(); press(k); }
    });
    draw();
  }

  /* 번호도 없으면 기록을 모두 지우고 새로 시작해요. 서버에 남은 연결이 있으면 먼저 지워요 */
  function wipe() {
    var m = card('새로 시작하기', '<p class="locksub">코인, 몬스터, 공부 기록이<br>모두 지워져요</p><input class="field" id="rmok" placeholder="지우기 라고 적어 주세요" autocomplete="off">' +
      '<button type="button" class="btn" data-k="go">모두 지우고 새로 시작</button><div style="height:8px"></div><button type="button" class="btn ghost" data-k="x">취소</button>');
    var busy = false;
    function fresh() {
      try { localStorage.removeItem(S.KEY + '.broken'); } catch (e) {}
      A._pcode = null; A.B = null; S.noSave = false; S.markWipe();
      S.s = S.fresh(); S.s.setBy = 'child'; S.rollDay(); S.save(); close(m); V.toast('모두 지웠어요'); A.intro(); /* 학년·별명부터 다시 */
    }
    m.addEventListener('click', function (ev) {
      var k = ev.target.getAttribute && ev.target.getAttribute('data-k'); if (!k || busy) return;
      if (k === 'x') { close(m); return; }
      if (m.querySelector('#rmok').value.trim() !== '지우기') { V.toast('‘지우기’라고 적어 주세요'); return; }
      var l = S.s.link;
      if (!l) { fresh(); return; }
      busy = true;
      A.parRpc('bb_kid_delete', { p_code: l.code, p_ck: A.kidKey(l) }).then(function () {
        try { if (JSON.parse(localStorage.getItem('bb_parent_v1')).code === l.code) localStorage.removeItem('bb_parent_v1'); } catch (e) {}
        fresh();
      }, function () { busy = false; V.toast('인터넷 연결을 확인해 주세요'); });
    });
  }

  V.pin = function (title, done) {
    if (S.s.setBy === 'child') { setPin(done); return; }
    var wait = locked();
    if (wait) { V.toast('여러 번 틀렸어요. ' + wait + '분 뒤에 다시 해 주세요'); return; }
    /* 예전에 정한 집은 되찾는 번호가 없어서, 비밀번호를 맞게 누른 김에 한 번 보여 줘요 */
    opin.call(this, title, function (v) { var ok = v === S.s.pin; count(ok); if (ok && S.s.setBy === 'parent') showCode(function () { done(v); }); else done(v); });
    var ms = document.querySelectorAll('.modal'), m = ms[ms.length - 1]; if (!m || !m.querySelector('.keys')) return;
    var f = document.createElement('button'); f.className = 'lnktxt'; f.type = 'button'; f.textContent = '비밀번호를 잊었어요';
    f.addEventListener('click', function (ev) { ev.stopPropagation(); m.remove(); forgot(done); });
    /* 숫자를 누를 때마다 창을 새로 그려서, 그 뒤에 다시 붙여요 */
    function add() { var c = m.querySelector('.card'); if (c && !c.contains(f)) c.appendChild(f); }
    m.addEventListener('click', add); add();
  };
})();
