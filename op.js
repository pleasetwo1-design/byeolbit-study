/* 운영자 모드: 사장님 기기에서 모든 스테이지를 잠금 없이 열어 확인하는 용도.
   켜기 study.gotganlink.com/?op=f8e688dc  끄기 ?op=off  (이 기기에만 저장, 학습 기록은 그대로) */
(function () {
  var K = 'bb-op', on = false, m = /[?&]op=([^&]+)/.exec(location.search);
  try {
    if (m && m[1] === 'f8e688dc') localStorage.setItem(K, '1');
    if (m && m[1] === 'off') localStorage.removeItem(K);
    on = localStorage.getItem(K) === '1';
  } catch (e) {}
  if (m) setTimeout(function () { if (window.V && V.toast) V.toast(on ? '🔓 운영자 모드: 모든 스테이지가 열려요' : '운영자 모드를 껐어요', 2600); }, 1200);
  window.BB_OP = on;   /* 부모 화면에 '아이 화면으로 보기' 단추를 보여 줘요(parent_link.js, guardian.js) */
  if (!on || !window.W) return;
  W.unlocked = function () { return true; };
})();
