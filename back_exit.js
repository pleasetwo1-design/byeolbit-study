/* 뒤로가기 종료 확인 (곳간링크 앱 공통 기준, 12/19 사장님 지시. 입찰AI BackButtonGuard와 같은 동작)
   휴대폰 뒤로가기를 누르면:
   1) 열린 창(.modal, 종료 확인 창)이 있으면 그 창만 닫는다.
   2) 안쪽 화면이면 화면 위 '뒤로'(←) 버튼을 누른 것처럼 이전 화면으로 간다.
   3) 첫 화면이면 "앱을 종료할까요?"(취소/종료)를 띄운다. 종료 = 방문 기록을 끝까지 되돌려 플레이 앱(TWA)을 닫는다.
   - 플레이 앱·홈 화면 설치·휴대폰에서만 작동(PC 브라우저 탭은 그대로).
   - 크롬은 손길 없이 쌓은 기록을 뒤로가기에서 건너뛰므로, 보호용 기록은 화면을 누를 때 쌓는다.
   - 주소에 ?noexit 를 붙이면 끔(검수용). */
(function () {
  if (/[?&]noexit/.test(location.search) || !window.history || !history.pushState) return;
  var mm = function (q) { return window.matchMedia && matchMedia(q).matches; };
  var installed = mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') ||
    document.referrer.indexOf('android-app://') === 0 || mm('(pointer: coarse)') || /Android|iPhone|iPad/i.test(navigator.userAgent);
  if (!installed) return;
  var GUARD = 'appBackGuard', BRAND = '#4b2fb0';
  var armed = !!(history.state && history.state[GUARD]), leaving = false, box = null;

  function arm() {
    if (armed || leaving) return;
    var st = {}; try { if (history.state) for (var k in history.state) st[k] = history.state[k]; } catch (e) {}
    st[GUARD] = true; history.pushState(st, ''); armed = true;
  }
  function closeBox() { if (box) { box.remove(); box = null; } }
  function leave() {
    leaving = true; closeBox();
    var tries = 0;
    (function step() { if (document.visibilityState === 'hidden' || tries++ > 6) return; history.back(); setTimeout(step, 250); })();
    setTimeout(function () { try { window.close(); } catch (e) {} }, 1800);
  }
  // 1) 열린 안내 창 닫기
  function closeModal() {
    var ms = document.querySelectorAll('.modal'); var top = ms[ms.length - 1];
    if (!top) return false;
    top.click(); // ui.js V.modal: 바깥(배경)을 누르면 닫힘
    if (top.parentNode) top.parentNode.removeChild(top);
    return true;
  }
  // 2) 안쪽 화면이면 화면 위 '뒤로' 버튼
  function innerBack() {
    var b = document.querySelector('#app .top button[aria-label="뒤로"]');
    if (!b) return false;
    b.click(); return true;
  }
  function ask() {
    box = document.createElement('div');
    box.id = 'ggexit';
    box.innerHTML =
      '<style>#ggexit{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:24px;font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}' +
      '#ggexit .bx{width:100%;max-width:320px;background:#fff;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:24px 20px 16px;color:#111}' +
      '#ggexit h2,#ggexit button{font-family:inherit;letter-spacing:normal}#ggexit h2{margin:0 0 20px;font-size:18px;font-weight:700;text-align:center}' +
      '#ggexit .bt{display:flex;gap:8px}#ggexit button{flex:1;height:48px;border-radius:8px;font:inherit;font-size:16px;font-weight:600;cursor:pointer}' +
      '#ggexit .no{background:#fff;border:1px solid #d0d0d0;color:#111}#ggexit .yes{background:' + BRAND + ';border:1px solid ' + BRAND + ';color:#fff}</style>' +
      '<div class="bx" role="alertdialog" aria-modal="true" aria-labelledby="ggexit-t"><h2 id="ggexit-t">앱을 종료할까요?</h2>' +
      '<div class="bt"><button type="button" class="no">취소</button><button type="button" class="yes">종료</button></div></div>';
    document.body.appendChild(box);
    box.querySelector('.no').onclick = closeBox;
    box.querySelector('.yes').onclick = leave;
    box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  }
  window.addEventListener('popstate', function () {
    armed = false;
    if (leaving) return;
    if (box) { closeBox(); return; }        // 팝업이 떠 있으면 팝업만 닫기
    if (closeModal() || innerBack()) return;
    ask(); arm(); // 팝업이 떠 있을 때 뒤로가기는 팝업만 닫도록 한 번 더 보호
  });
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (n) { window.addEventListener(n, arm, true); });
})();
