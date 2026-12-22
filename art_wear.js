/* 친구·옷 그림 파일(img/wear/*.webp, 600×744)을 겹쳐 캐릭터를 그려요.
   Art.wear에는 준비된 파일과 그림이 있는 자리([왼쪽, 위, 너비, 높이])를 적어요. 친구 그림은 '-head'와 '-body' 두 장이에요.
   옷이나 신발 파일이 없으면 art_body.js가 그린 그림을 통째로 써요. 모자는 파일이 없으면 코드 그림을 새 머리 위에 얹어요 */
Art.wear = {
  'cloth-cape-back': [139, 528, 323, 144],
  'cloth-cape': [223, 458, 155, 35],
  'cloth-dress': [191, 462, 219, 130],
  'cloth-hanbok': [191, 462, 219, 130],
  'cloth-hood': [191, 433, 219, 166],
  'cloth-stripe': [191, 462, 219, 114],
  'cloth-tee': [208, 461, 186, 141],
  'hat-beret': [125, 176, 318, 145],
  'hat-cap': [132, 176, 313, 158],
  'hat-cowboy': [105, 154, 390, 152],
  'hat-crown': [201, 149, 194, 104],
  'hat-flower': [132, 196, 346, 113],
  'hat-chef': [192, 115, 214, 118],
  'hat-hardhat': [136, 179, 327, 171],
  'hat-santa': [136, 155, 377, 162],
  'hat-straw': [66, 181, 469, 161],
  'hat-catband': [131, 192, 337, 158],
  'hat-halo': [212, 149, 177, 39],
  'hat-party': [194, 91, 212, 177],
  'hat-ribbon': [186, 167, 224, 136],
  'hat-star': [151, 168, 299, 116],
  'hat-top': [146, 148, 312, 151],
  'hat-wizard': [129, 65, 343, 226],
  'pants-cape': [226, 537, 151, 139],
  'pants-dress': [208, 518, 183, 116],
  'pants-hanbok': [196, 462, 207, 219],
  'pants-hood': [220, 515, 167, 155],
  'pants-stripe': [226, 521, 151, 147],
  'pants-tee': [231, 526, 139, 94],
  'pet-bear-body': [190, 457, 220, 232],
  'pet-bear-head': [120, 155, 363, 315],
  'pet-cat-body': [195, 457, 211, 242],
  'pet-cat-head': [128, 163, 347, 307],
  'pet-chick-body': [194, 457, 216, 236],
  'pet-chick-head': [126, 149, 354, 321],
  'pet-fox-body': [199, 457, 267, 224],
  'pet-fox-head': [131, 113, 352, 357],
  'pet-panda-body': [194, 457, 211, 226],
  'pet-panda-head': [121, 160, 352, 310],
  'pet-rabbit-body': [194, 457, 212, 240],
  'pet-rabbit-head': [128, 69, 344, 401],
  'pet-uni-body': [191, 457, 218, 236],
  'pet-uni-head': [118, 61, 363, 409],
  'shoes-blue': [218, 634, 163, 69],
  'shoes-boots': [210, 611, 180, 97],
  'shoes-flat': [224, 648, 152, 51],
  'shoes-sneaker': [218, 634, 163, 69],
  'shoes-space': [208, 611, 184, 101]
};
(function () {
  var oa = Art.avatar, oi = Art.itemIcon, K = 0.2, DY = -19.2;
  /* 친구마다 눈 높이가 조금 달라서 모자와 얼굴 꾸미기를 그만큼 올려요(토끼 기준) */
  var LIFT = { 'pet-bear': -4.2, 'pet-fox': -3.8, 'pet-panda': -3.4, 'pet-chick': -1.6, 'pet-uni': -3.8 };
  function img(f, dy) { return '<image href="img/wear/' + f + '.webp" x="0" y="' + (DY + (dy || 0)) + '" width="120" height="148.8" onerror="Art.wearFail(this)"/>'; }
  /* 인터넷이 끊겨 처음 보는 그림을 못 받으면 코드 그림으로 바꿔요 */
  var alt = {}, no = 0;
  Art.wearFail = function (el) { var v = el.closest('svg'), f = v && alt[v.getAttribute('data-w')]; if (f) v.outerHTML = f(); };
  function tag(f) { no = (no + 1) % 300; alt[no] = f; return ' data-w="' + no + '"'; }
  function hat(id, up) {
    if (!id) return '';
    if (Art.wear[id]) return img(id, up);
    return Art.hats[id] ? '<g transform="translate(-1.8 ' + (25 + up - (Art.hatSeat[id] || 30) * 1.03) + ') scale(1.03)">' + Art.hats[id] + '</g>' : '';
  }
  Art.avatar = function (eq, cls) {
    eq = eq || S.s.eq;
    var pet = eq.pet || 'pet-rabbit', wearing = [eq.shoes, eq.pants, eq.cloth].filter(Boolean);
    var ok = Art.wear[pet + '-head'] && Art.wear[pet + '-body'] && wearing.every(function (id) { return Art.wear[id]; });
    if (!ok) return oa(eq, cls);
    /* 얼굴 꾸미기와 소품은 눈 높이(y 72 → 51.6)에 맞춰 옮겨요 */
    var copy = Object.assign({}, eq);
    var up = LIFT[pet] || 0, on = function (s) { return s ? '<g transform="translate(3 ' + (up - 13.2) + ') scale(.95 .9)">' + s + '</g>' : ''; };
    var ph = eq.side === 'side-phones', side = Art.sides[eq.side] || '';
    return '<svg class="avatar-svg ' + (cls || '') + '"' + tag(function () { return oa(copy, cls); }) + ' viewBox="-14 -12 148 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="120" rx="30" ry="4.5" fill="#000" opacity=".18"/>' +
      (ph ? '' : on(side)) + (Art.wear[eq.cloth + '-back'] ? img(eq.cloth + '-back') : '') + img(pet + '-body') + (eq.shoes ? img(eq.shoes) : '') + (eq.pants ? img(eq.pants) : '') + (eq.cloth ? img(eq.cloth) : '') +
      img(pet + '-head') + on(Art.faces[eq.face]) + hat(eq.hat, up) + (ph ? on(side) : '') + '</svg>';
  };
  Art.itemIcon = function (id) {
    var h = Art.wear[id + '-head'], b = h || Art.wear[id];
    if (!b) return oi(id);
    var v = [b[0] * K - 2, b[1] * K + DY - 2, b[2] * K + 4, b[3] * K + 4].map(function (n) { return Math.round(n * 10) / 10; }).join(' ');
    return '<svg viewBox="' + v + '"' + tag(function () { return oi(id); }) + ' class="ico" aria-hidden="true">' + img(h ? id + '-head' : id) + '</svg>';
  };
})();
