/* 12/30 손님 점검 고침: 연속 기록은 마쳤을 때, 받은 코인은 합친 숫자 하나. boot.js 바로 앞에 불러요 */
(function () {
  var touch = S.touch;
  /* 오늘 처음 하나를 마치면 연속 기록을 올리고 출석 코인을 줘요 */
  S.touch = function () {
    touch.apply(this, arguments);
    var att = R.attendance();
    if (!att) return;
    A.attNow = att; S.save();
    setTimeout(function () { V.beep('coin'); V.toast('출석 보상 🪙' + att + ' (' + S.s.streak + '일 연속)', 2600); }, 900);
  };
  /* 며칠 쉬어서 끊긴 연속 기록은 0으로 보여요. 보호권으로 이을 수 있으면 그대로 둬요 */
  S.expire = function () {
    var s = S.s;
    function ago(n) { var d = new Date(); d.setDate(d.getDate() - n); return S.fmt(d); }
    if (!s.streak || s.lastDay === S.today() || s.lastDay === ago(1) || (s.lastDay === ago(2) && s.freeze > 0)) return;
    s.streak = 0; S.save();
  };

  var or = A.result;
  A.result = function () {
    var before = S.s.coins - (A.B ? A.B.coins : 0); A.attNow = 0; A.parts = [];
    or.apply(this, arguments);
    var total = S.s.coins - before, el = document.getElementById('gain'), why = document.getElementById('gainwhy');
    if (!el || !why) return;
    var parts = (A.parts || []).filter(function (p) { return p[1]; });
    if (A.attNow) parts.push(['출석', A.attNow]);
    var rest = total - parts.reduce(function (t, p) { return t + p[1]; }, 0);
    if (rest > 0) parts.push(['오늘의 상자', rest]);
    var sum = {}, keys = [];
    parts.forEach(function (p) { if (!(p[0] in sum)) { sum[p[0]] = 0; keys.push(p[0]); } sum[p[0]] += p[1]; });
    el.textContent = '🪙 +' + total;
    why.textContent = keys.length > 1 ? keys.map(function (k) { return k + ' ' + sum[k]; }).join(' · ') : '';
    var chip = document.querySelector('#app .top .chip.gold'); if (chip) chip.textContent = '🪙 ' + S.s.coins;
  };
})();
