/* 처음 시작(12/23 사장님): 부모인지 학생인지 묻지 않고, 누구나 학년과 별명만 정하고 바로 시작해요(첫 화면은 app.js의 A.intro).
   보호자 비밀번호는 보호자 화면을 처음 열 때 보호자가 정해요 */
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
  function setPin(done, forgot) {
    var m = V.modal('<h3>보호자 비밀번호 ' + (forgot ? '다시 ' : '') + '정하기</h3><p class="hint">' +
      (forgot ? '새로 정하면 이 폰에서 보던 부모 화면은 연결이 풀려요. 아이의 공부 기록은 그대로예요.' : '여기부터는 보호자님이 쓰는 설정이에요. 보호자님이 아이가 모르는 숫자 4자리로 정해 주세요.') + '</p>' +
      '<input id="np1" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="숫자 4자리" autocomplete="new-password">' +
      '<input id="np2" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="한 번 더" autocomplete="new-password">' +
      '<label class="ckl"><input id="npok" type="checkbox"> <span>저는 보호자예요</span></label>' +
      '<button class="btn" id="npgo">정하기</button><div style="height:10px"></div><button class="btn ghost" data-close>취소</button>');
    m.querySelector('#npgo').addEventListener('click', function () {
      var a = m.querySelector('#np1').value, b = m.querySelector('#np2').value;
      if (!/^\d{4}$/.test(a)) { V.toast('숫자 4자리로 정해 주세요'); return; }
      if (a !== b) { V.toast('비밀번호 두 칸이 달라요'); return; }
      if (!m.querySelector('#npok').checked) { V.toast('보호자인지 확인해 주세요'); return; }
      /* 아이가 먼저 정해 둔 비밀번호를 다시 정할 때, 이 폰에 연결된 부모 화면 기록은 보이지 않게 해요 */
      if (forgot) { try { localStorage.removeItem('bb_parent_v1'); } catch (e) {} }
      S.s.pin = a; S.s.setBy = 'parent'; delete S.s.pinBad; delete S.s.pinLock; S.save();
      if (m.parentNode) m.parentNode.removeChild(m);
      V.toast('보호자 비밀번호를 정했어요');
      if (forgot) A.home(); else done(a);
    });
  }
  V.pin = function (title, done) {
    if (S.s.setBy === 'child') { setPin(done); return; }
    var wait = locked();
    if (wait) { V.toast('여러 번 틀렸어요. ' + wait + '분 뒤에 다시 해 주세요'); return; }
    opin.call(this, title, function (v) { count(v === S.s.pin); done(v); });
    var ms = document.querySelectorAll('.modal'), m = ms[ms.length - 1]; if (!m || !m.querySelector('.keys')) return;
    var f = document.createElement('button'); f.className = 'lnktxt'; f.type = 'button'; f.textContent = '비밀번호를 잊었어요';
    f.addEventListener('click', function (ev) { ev.stopPropagation(); m.remove(); setPin(done, true); });
    /* 숫자를 누를 때마다 창을 새로 그려서, 그 뒤에 다시 붙여요 */
    function add() { var c = m.querySelector('.card'); if (c && !c.contains(f)) c.appendChild(f); }
    m.addEventListener('click', add); add();
  };
})();
