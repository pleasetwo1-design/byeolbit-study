/* 친구·옷 그림 파일(img/wear/*.webp, 600×744)을 겹쳐 캐릭터를 그려요.
   Art.wear에는 준비된 파일과 그림이 있는 자리([왼쪽, 위, 너비, 높이])를 적어요. 친구 그림은 '-head'와 '-body' 두 장이에요.
   입은 것 가운데 하나라도 파일이 없으면 art_body.js가 그린 그림을 통째로 써요(두 그림체가 섞이지 않게) */
Art.wear = {};
(function () {
  var oa = Art.avatar, oi = Art.itemIcon, K = 0.2, DY = -19.2;
  /* 친구마다 눈 높이가 조금 달라서 모자와 얼굴 꾸미기를 그만큼 올려요(토끼 기준) */
  var LIFT = { 'pet-bear': -4.2, 'pet-fox': -3.8, 'pet-panda': -3.4, 'pet-chick': -1.6, 'pet-uni': -3.8 };
  function img(f, dy) { return '<image href="img/wear/' + f + '.webp" x="0" y="' + (DY + (dy || 0)) + '" width="120" height="148.8"/>'; }
  Art.avatar = function (eq, cls) {
    eq = eq || S.s.eq;
    var pet = eq.pet || 'pet-rabbit', wearing = [eq.shoes, eq.pants, eq.cloth, eq.hat].filter(Boolean);
    var ok = Art.wear[pet + '-head'] && Art.wear[pet + '-body'] && wearing.every(function (id) { return Art.wear[id]; });
    if (!ok) return oa(eq, cls);
    /* 얼굴 꾸미기와 소품은 눈 높이(y 72 → 51.6)에 맞춰 옮겨요 */
    var up = LIFT[pet] || 0, on = function (s) { return s ? '<g transform="translate(3 ' + (up - 13.2) + ') scale(.95 .9)">' + s + '</g>' : ''; };
    var ph = eq.side === 'side-phones', side = Art.sides[eq.side] || '';
    return '<svg class="avatar-svg ' + (cls || '') + '" viewBox="-14 -12 148 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="120" rx="30" ry="4.5" fill="#000" opacity=".18"/>' +
      (ph ? '' : on(side)) + (Art.wear[eq.cloth + '-back'] ? img(eq.cloth + '-back') : '') + img(pet + '-body') + (eq.shoes ? img(eq.shoes) : '') + (eq.pants ? img(eq.pants) : '') + (eq.cloth ? img(eq.cloth) : '') +
      img(pet + '-head') + on(Art.faces[eq.face]) + (eq.hat ? img(eq.hat, up) : '') + (ph ? on(side) : '') + '</svg>';
  };
  Art.itemIcon = function (id) {
    var h = Art.wear[id + '-head'], b = h || Art.wear[id];
    if (!b) return oi(id);
    var v = [b[0] * K - 2, b[1] * K + DY - 2, b[2] * K + 4, b[3] * K + 4].map(function (n) { return Math.round(n * 10) / 10; }).join(' ');
    return '<svg viewBox="' + v + '" class="ico" aria-hidden="true">' + img(h ? id + '-head' : id) + '</svg>';
  };
})();
