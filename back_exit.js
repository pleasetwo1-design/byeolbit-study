/* 뒤로가기 종료 확인 (곳간링크 앱 공통 기준, 12/19 사장님 지시. 입찰AI BackButtonGuard와 같은 동작)
   휴대폰 뒤로가기를 누르면:
   1) 열린 창(.modal, 종료 확인 창)이 있으면 그 창만 닫는다.
   2) 안쪽 화면이면 화면 위 '뒤로'(←) 버튼을 누른 것처럼 이전 화면으로 간다.
   3) 첫 화면이면 "앱을 종료할까요?"(취소/종료)를 띄운다. 종료 = 방문 기록을 끝까지 되돌려 플레이 앱(TWA)을 닫는다.
   - 휴대폰이면 모두 작동(플레이 앱·홈 화면 설치·휴대폰 브라우저). PC 브라우저는 그대로.
   - '종료'를 눌러도 안 꺼지는 폰은 "뒤로가기를 한 번 더 누르면 종료됩니다" 안내 뒤 다음 뒤로가기에 꺼짐.
   - CloseWatcher(안드로이드 크롬 120+)가 있으면 그걸로 뒤로가기를 받는다(앱을 켜자마자 눌러도 작동).
   - 없으면 history 방식: 크롬은 손길 없이 쌓은 기록을 건너뛰므로, 보호용 기록은 화면을 누를 때 쌓는다.
   - 주소에 ?noexit 를 붙이면 끔(검수용). */
(function () {
  if (/[?&]noexit/.test(location.search) || !window.history || !history.pushState) return;
  var mm = function (q) { return window.matchMedia && matchMedia(q).matches; };
  var installed = mm('(display-mode: standalone)') || mm('(display-mode: fullscreen)') ||
    document.referrer.indexOf('android-app://') === 0 || mm('(pointer: coarse)') || /Android|iPhone|iPad/i.test(navigator.userAgent);
  if (!installed) return;
  var GUARD = 'appBackGuard', BRAND = '#4b2fb0';
  var armed = !!(history.state && history.state[GUARD]), leaving = false, exitNext = false, box = null;

  function arm() {
    if (armed || leaving || exitNext) return;
    var st = {}; try { if (history.state) for (var k in history.state) st[k] = history.state[k]; } catch (e) {}
    st[GUARD] = true; history.pushState(st, ''); armed = true;
  }
  function closeBox() { if (box) { box.remove(); box = null; } }
  function leave() {
    leaving = true; closeBox();
    var tries = 0;
    (function step() { if (document.visibilityState === 'hidden' || tries++ > 6) return; history.back(); setTimeout(step, 250); })();
    setTimeout(function () { try { window.close(); } catch (e) {} }, 1800);
    // 그래도 안 꺼지는 폰: 안내를 띄우고, 다음 뒤로가기로 꺼지게 보호 기록을 더 쌓지 않음
    setTimeout(function () {
      if (document.visibilityState === 'hidden') return;
      exitNext = true; leaving = false; toast('뒤로가기를 한 번 더 누르면 종료됩니다');
    }, 2200);
  }
  function toast(msg) {
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;left:50%;bottom:calc(32px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483100;background:rgba(17,17,17,.88);color:#fff;font:600 14px/1.4 Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;padding:10px 16px;border-radius:8px;white-space:nowrap;text-align:center';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2500);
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
    box.querySelector('.yes').onclick = function () { leave(); };
    box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  }
  function onBack() {
    if (leaving || exitNext) return false;
    if (box) { closeBox(); return true; }   // 팝업이 떠 있으면 팝업만 닫기
    if (closeModal() || innerBack()) return true;
    ask(); return true;
  }
  // 1순위: CloseWatcher. 뒤로가기 한 번마다 닫히므로 처리 뒤 새로 만든다
  var CW = window.CloseWatcher, cw = null;
  function watch() {
    if (cw || leaving || exitNext) return;
    try { cw = new CW(); cw.onclose = function () { cw = null; onBack(); watch(); }; } catch (e) { cw = null; }
  }
  if (CW) {
    var oldLeave = leave;
    leave = function () { if (cw) { var c = cw; cw = null; try { c.destroy(); } catch (e) {} } oldLeave(); };
    watch();
    if (cw) {
      // 손길이 생기면 다시 만들 수 있게(크롬은 손길 없이 연달아 만든 것을 한 묶음으로 닫음)
      ['pointerup', 'keydown'].forEach(function (n) { window.addEventListener(n, function () { watch(); }, true); });
      return;
    }
  }
  // 2순위: history 방식
  window.addEventListener('popstate', function () {
    armed = false;
    if (leaving || exitNext) return;
    onBack(); if (box) arm(); // 팝업이 떠 있을 때 뒤로가기는 팝업만 닫도록 한 번 더 보호
  });
  ['touchend', 'pointerup', 'click', 'keydown'].forEach(function (n) { window.addEventListener(n, arm, true); });
})();
