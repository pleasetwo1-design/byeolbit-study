/* 공통 종료 방식(exit-guard.js, 뒤로 두 번)에 별빛 화면을 연결해요.
   별빛은 화면을 바꿀 때 방문 기록을 쓰지 않으므로, 뒤로가기는 언제나 아래 순서로 처리해요.
   1) 열린 창(.modal)이 있으면 그 창만 닫기  2) 안쪽 화면이면 화면 위 '←' 버튼 누르기
   둘 다 아니면(첫 화면) 공통 파일이 "한 번 더 누르면 종료됩니다"를 보여 줘요. ggIsRoot는 만들지 않아요(늘 막는 장치 유지). */
(function () {
  window.ggCloseTop = function () {
    var ms = document.querySelectorAll('.modal'), top = ms[ms.length - 1];
    if (top) { top.click(); if (top.parentNode) top.parentNode.removeChild(top); return true; }
    var b = document.querySelector('#app .top button[aria-label="뒤로"]');
    if (b) { b.click(); return true; }
    return false;
  };
})();
