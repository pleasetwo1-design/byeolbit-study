/* 해설 속 분수를 문제처럼 위아래 모양으로 보여 줘요 (3/4 → 위 3, 아래 4). 초등학생은 슬래시(/)를 어려워해요. */
(function () {
  var mk = G.mk;
  function conv(txt) {
    /* 태그 안은 건드리지 않고 글자 부분만 바꿔요 */
    return txt.split(/(<[^>]*>)/).map(function (seg) {
      if (seg.charAt(0) === '<') return seg;
      return seg.replace(/(\d+)\/(\d+)(?![\d/])/g, function (m, n, d, off, all) {
        var before = all.charAt(off - 1);
        if (before === '/' || before === '.' || /\d/.test(before)) return m;
        return G.fr(n, d);
      });
    }).join('');
  }
  G.fixFr = conv;
  G.mk = function () {
    var o = mk.apply(this, arguments);
    if (o && typeof o.exp === 'string') o.exp = conv(o.exp);
    if (o && typeof o.q === 'string') o.q = G.josa(o.q);
    return o;
  };
})();
