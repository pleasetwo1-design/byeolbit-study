/* 처음 시작: 보호자인지 학생인지 먼저 묻고, 학년·보호자 비밀번호는 보호자가 정한다(12/20 사장님) */
(function () {
  var role = '', tmp = { p1: '', p2: '' }, oldIntro = A.intro;
  function head(t) {
    return '<div class="intro"><div class="intro-av">' + V.avatar('big') + '</div><h1>별빛공부</h1>' +
      '<p class="hint light">' + t + '</p>';
  }
  A.intro = function () {
    Snd.want = 'home';
    if (role === 'parent') {
      oldIntro();
      var go = document.querySelector('[data-act="introgo"]');
      if (go) {
        var c = document.createElement('div'); c.className = 'card';
        c.innerHTML = '<h3>보호자 비밀번호</h3><p class="hint">학년 바꾸기, 선물, 학습 기록을 볼 때 써요. 아이가 모르는 숫자 4자리로 정해 주세요.</p>' +
          '<input id="ip1" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="숫자 4자리" value="' + tmp.p1 + '">' +
          '<input id="ip2" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="한 번 더" value="' + tmp.p2 + '">';
        var card = go.closest('.card'); card.parentNode.insertBefore(c, card);
        var t = document.querySelector('.intro .hint.light'); if (t) t.textContent = '보호자님, 아이가 쓸 학년과 별명, 비밀번호를 정해 주세요.';
      }
      return;
    }
    if (role === 'child') {
      V.render(head('반가워요! 처음 한 번은 보호자와 함께 시작해요.') +
        '<div class="card"><h3>보호자에게 기기를 건네주세요</h3><p class="hint">학년과 보호자 비밀번호는 보호자가 정해요. 다 정하면 바로 모험을 시작할 수 있어요.</p>' +
        '<button class="btn" data-act="introrole:parent">보호자가 이어서 하기</button><div style="height:10px"></div>' +
        '<button class="btn ghost" data-act="introrole:">처음으로</button></div></div>');
      return;
    }
    V.render(head('문제를 풀어 몬스터를 물리치고, 별을 모아 나만의 캐릭터를 꾸며요!') +
      '<div class="card"><h3>누가 앱을 열었나요?</h3><div class="grid2">' +
      '<button class="btn" data-act="introrole:parent">보호자예요</button>' +
      '<button class="btn alt" data-act="introrole:child">학생이에요</button></div></div></div>');
  };
  function keep() { var a = document.getElementById('ip1'), b = document.getElementById('ip2'); if (a) tmp.p1 = a.value.replace(/\D/g, ''); if (b) tmp.p2 = b.value.replace(/\D/g, ''); }
  A.acts.introrole = function (r) { role = r || ''; A.intro(); };
  var og = A.acts.grade; A.acts.grade = function (g) { keep(); og(g); };
  var oi = A.acts.introgo;
  A.acts.introgo = function () {
    keep();
    if (role === 'parent') {
      if (!/^\d{4}$/.test(tmp.p1)) { V.toast('보호자 비밀번호를 숫자 4자리로 정해 주세요'); return; }
      if (tmp.p1 !== tmp.p2) { V.toast('비밀번호 두 칸이 달라요'); return; }
      S.s.pin = tmp.p1; S.s.setBy = 'parent';
    }
    oi();
  };
})();
