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
  /* 글을 쓰던 칸(처음 값과 다르게 적은 칸)이 있으면 바로 닫지 않고 물어요 */
  function dirty(scope) {
    var fs = (scope || document).querySelectorAll('textarea, input:not([type]), input[type="text"], input[type="number"], input[type="search"]');
    for (var i = 0; i < fs.length; i++) { var v = fs[i].value; if (v && v.trim() && v !== fs[i].defaultValue) return true; }
    return false;
  }
  function askLeave(go) {
    var m = document.createElement('div'); m.className = 'modal bbask';
    m.innerHTML = '<div class="card pop"><h3>작성 중인 내용이 있어요</h3><p class="hint">닫으면 지금 쓴 글이 사라져요.</p>' +
      '<div class="grid2"><button class="btn ghost" type="button" data-k="stay">계속 쓰기</button><button class="btn alt" type="button" data-k="go">닫기</button></div></div>';
    m.addEventListener('click', function (ev) {
      var k = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-k');
      if (ev.target === m || k) { ev.stopPropagation(); m.remove(); if (k === 'go') go(); later(); }
    });
    document.body.appendChild(m);
  }
  function sync() {
    queued = false;
    if (busy || ignore) return;      /* 기록을 지우는 중이면 끝난 뒤(popstate) 다시 맞춰요. 두 번 지우면 앱 밖으로 나가요 */
    if (need()) { if (!onIn()) history.pushState({ bbIn: 1 }, ''); }
    else if (onIn()) { ignore = 1; history.back(); }   /* 화면의 '←'로 홈에 온 경우: 남은 기록 하나를 지워요 */
  }
  function later() { if (!queued) { queued = true; setTimeout(sync, 0); } }
  window.addEventListener('popstate', function () {
    if (ignore) { ignore = 0; later(); return; }
    if (onIn()) return;              /* 앞으로 가기 등으로 안쪽 기록에 다시 선 경우 */
    if (!need()) return;             /* 첫 화면: 종료 파일과 브라우저가 처리 */
    busy = true;
    try {
      var m = topModal(), app = document.getElementById('app');
      if (m && !m.classList.contains('bbask') && dirty(m)) { history.pushState({ bbIn: 1 }, ''); askLeave(function () { m.click(); if (m.parentNode) m.parentNode.removeChild(m); }); }
      else if (m) { m.click(); if (m.parentNode) m.parentNode.removeChild(m); }
      else if (dirty(app)) { history.pushState({ bbIn: 1 }, ''); askLeave(function () { var b = backBtn(); if (b) b.click(); }); }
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
