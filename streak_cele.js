/* 연속 출석 축하 (12/21 벤치마킹 4번). 3·7·14·30·50·100일이 되는 날, 홈에 올 때 큰 축하 창을 한 번만 띄워요.
   코인·배지는 기존 그대로(여기서는 주지 않음). 다른 창이 떠 있으면 다음에 홈에 올 때 띄워요. */
(function () {
  var MS = [3, 7, 14, 30, 50, 100];
  var MSG = { 3: '사흘 동안 한 번도 안 빠졌어요!', 7: '일주일을 해냈어요!', 14: '2주 연속! 공부가 습관이 되고 있어요.', 30: '한 달 연속! 정말 대단해요.', 50: '50일 연속! 별빛 마을의 자랑이에요.', 100: '100일 연속! 전설이 되었어요.' };
  A.celeCheck = function () {
    var s = S.s, n = s.streak || 0, key = n + ':' + s.lastDay;
    if (MS.indexOf(n) < 0 || s.lastDay !== S.today() || s.celeAt === key) return;
    if (document.querySelector('.modal')) return;
    s.celeAt = key; S.save();
    var next = 0; for (var i = 0; i < MS.length; i++) if (MS[i] > n) { next = MS[i]; break; }
    var fires = ''; for (var k = 0; k < Math.min(n, 7); k++) fires += '<span class="cf" style="animation-delay:' + (k * 0.08) + 's">🔥</span>';
    V.modal(
      '<div class="cele"><div class="cflame">🔥</div><div class="cnum">' + n + '일 연속!</div>' +
      '<div class="cmsg">' + MSG[n] + (s.gotFreeze === S.today() ? ' 🛡️ 보호권도 받았어요.' : '') + '</div><div class="crow">' + fires + '</div>' +
      (next ? '<div class="hint">다음 목표 ' + next + '일까지 ' + (next - n) + '일 남았어요</div>' : '') +
      '<div style="height:12px"></div><button class="btn mint" data-close>좋아요!</button></div>'
    );
    Snd.sfx('win');
  };
  var oh = A.home;
  A.home = function () { oh.apply(this, arguments); setTimeout(A.celeCheck, 350); };
  var st = document.createElement('style');
  st.textContent = '.cele{text-align:center}.cflame{font-size:72px;line-height:1;animation:cfb 1s ease-in-out infinite alternate}' +
    '.cnum{font-family:var(--font);font-size:34px;margin:6px 0 4px;color:#ff6b3d}.cmsg{font-size:17px;margin-bottom:10px}' +
    '.crow{font-size:24px;margin-bottom:8px}.cf{display:inline-block;animation:pop .4s both}' +
    '@keyframes cfb{from{transform:scale(1)}to{transform:scale(1.12)}}';
  document.head.appendChild(st);
})();
