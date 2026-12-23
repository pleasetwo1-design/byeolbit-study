/* 처음 시작(12/23 사장님): 누구인지 묻지 않고 바로 학년과 별명을 정하고 시작해요.
   부모님도 이렇게 써 보고 아이 폰에 깔아 줄 수 있어요. 연결은 share_link.js, 연결된 부모 폰은 열면 바로 부모 화면이에요 */
(function () {
  A.intro = function () {
    Snd.want = 'home';
    V.render('<div class="intro intro1"><div class="intro-av">' + V.avatar('big') + '</div><h1>별빛공부</h1>' +
      '<p class="hint light">문제를 풀어 몬스터를 물리치고, 별을 모아 나만의 캐릭터를 꾸며요!</p>' +
      A.gradePick() +
      '<div class="card"><h3>별명을 정해 주세요</h3><p class="hint">진짜 이름은 쓰지 마세요. 이 기기에만 저장돼요.</p>' +
      '<input id="nm" class="field" maxlength="8" placeholder="별명 (최대 8글자)" value="' + V.esc(S.s.name === '별이' ? '' : S.s.name) + '">' +
      '<button class="btn" data-act="introgo">모험 시작!</button></div>' +
      '</div>');
  };
  var oi = A.acts.introgo;
  A.acts.introgo = function () { S.s.setBy = 'child'; oi(); };

  /* 아이가 바로 시작한 기기에는 보호자 비밀번호가 아직 없어요. 비밀번호를 물을 자리마다 보호자가 먼저 정하게 해요.
     법무(12/23): 정하기 전에는 처음 번호 1234로도 보호자 화면이 열리지 않아야 해요 */
  var opin = V.pin;
  function setPin(done, forgot) {
    var m = V.modal('<h3>보호자 비밀번호 ' + (forgot ? '다시 ' : '') + '정하기</h3><p class="hint">' +
      (forgot ? '새로 정하면 이 폰에서 보던 부모 화면은 닫혀요. 아이의 공부 기록은 그대로예요.' : '여기부터는 보호자 화면이에요. 보호자님이 아이가 모르는 숫자 4자리로 정해 주세요.') + '</p>' +
      '<input id="np1" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="숫자 4자리" autocomplete="new-password">' +
      '<input id="np2" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="한 번 더" autocomplete="new-password">' +
      '<label class="ckl"><input id="npok" type="checkbox"> 저는 보호자예요</label>' +
      '<button class="btn" id="npgo">정하기</button><div style="height:10px"></div><button class="btn ghost" data-close>취소</button>');
    m.querySelector('#npgo').addEventListener('click', function () {
      var a = m.querySelector('#np1').value, b = m.querySelector('#np2').value;
      if (!/^\d{4}$/.test(a)) { V.toast('숫자 4자리로 정해 주세요'); return; }
      if (a !== b) { V.toast('비밀번호 두 칸이 달라요'); return; }
      if (!m.querySelector('#npok').checked) { V.toast('보호자인지 확인해 주세요'); return; }
      /* 아이가 먼저 정해 둔 폰에서 다시 정할 때, 이미 연결된 부모 화면 기록은 보이지 않게 해요 */
      if (forgot && A.getPar()) A.setPar(null);
      S.s.pin = a; S.s.setBy = 'parent'; S.save();
      if (m.parentNode) m.parentNode.removeChild(m);
      V.toast('보호자 비밀번호를 정했어요');
      if (forgot) A.start(); else done(a);
    });
  }
  V.pin = function (title, done) {
    if (S.s.setBy === 'child') { setPin(done); return; }
    opin.apply(this, arguments);
    var ms = document.querySelectorAll('.modal'), m = ms[ms.length - 1]; if (!m || !m.querySelector('.keys')) return;
    var f = document.createElement('button'); f.className = 'lnktxt pinf'; f.type = 'button'; f.textContent = '비밀번호를 잊었어요';
    f.addEventListener('click', function (ev) { ev.stopPropagation(); m.remove(); setPin(done, true); });
    m.appendChild(f);
  };
})();
