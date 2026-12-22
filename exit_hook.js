/* 뒤로가기를 별빛 화면에 연결해요 (PC 크롬과 휴대폰 공통).
   - 안쪽 화면(위에 '←'가 있는 화면)이나 열린 창(.modal)이 있으면 방문 기록을 1개 쌓아요.
     뒤로를 누르면 열린 창을 먼저 닫고, 없으면 화면 위 '←'를 누른 것처럼 이전 화면으로 가요.
   - 첫 화면(홈)에서는 기록을 쌓지 않아요. PC는 그대로 앱 밖으로, 휴대폰은 공통 종료 파일(exit-guard.js)이
     "한 번 더 누르면 종료됩니다"를 보여 줘요. 그래서 window.ggIsRoot(첫 화면이면 true)만 만들고 ggCloseTop은 만들지 않아요. */
(function () {
  if (!window.history || !history.pushState) return;
  var ignore = 0, busy = false, queued = false;
  function topModal() { var ms = document.querySelectorAll('.modal'); return ms[ms.length - 1] || null; }
  function backBtn() { return document.querySelector('#app .top button[aria-label="뒤로"]'); }
  function need() { return !!(topModal() || backBtn()); }
  function onIn() { return !!(history.state && history.state.bbIn); }
  window.ggIsRoot = function () { return !need(); };
  function sync() {
    queued = false;
    if (busy) return;
    if (need()) { if (!onIn()) history.pushState({ bbIn: 1 }, ''); }
    else if (onIn()) { ignore++; history.back(); }   /* 화면의 '←'로 홈에 온 경우: 남은 기록 하나를 지워요 */
  }
  function later() { if (!queued) { queued = true; setTimeout(sync, 0); } }
  window.addEventListener('popstate', function () {
    if (ignore) { ignore--; return; }
    if (onIn()) return;              /* 앞으로 가기 등으로 안쪽 기록에 다시 선 경우 */
    if (!need()) return;             /* 첫 화면: 종료 파일과 브라우저가 처리 */
    busy = true;
    try {
      var m = topModal();
      if (m) { m.click(); if (m.parentNode) m.parentNode.removeChild(m); }
      else { var b = backBtn(); if (b) b.click(); }
    } catch (e) {}
    busy = false;
    later();
  });
  var orr = V.render;
  V.render = function () { var r = orr.apply(this, arguments); later(); return r; };
  try { new MutationObserver(later).observe(document.body, { childList: true }); } catch (e) {}
  later();
})();
