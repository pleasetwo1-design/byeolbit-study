/* 친구·옷 그림 파일(img/wear/*.webp, 600×744)을 겹쳐 캐릭터를 그려요.
   Art.wear에는 준비된 파일과 그림이 있는 자리([왼쪽, 위, 너비, 높이])를 적어요. 친구 그림은 '-head'와 '-body' 두 장이에요.
   옷이나 신발 파일이 없으면 art_body.js가 그린 그림을 통째로 써요. 모자는 파일이 없으면 코드 그림을 새 머리 위에 얹어요 */
Art.wear = {
  'cloth-cape-back': [125, 449, 350, 237],
  'cloth-cape': [225, 444, 150, 62],
  'cloth-dress': [185, 443, 230, 159],
  'cloth-hanbok': [185, 443, 230, 170],
  'cloth-hood': [185, 443, 230, 159],
  'cloth-stripe': [185, 445, 230, 157],
  'cloth-tee': [193, 445, 214, 157],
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
  'pants-cape': [223, 549, 154, 118],
  'pants-dress': [201, 549, 198, 95],
  'pants-hanbok': [181, 463, 238, 223],
  'pants-hood': [223, 549, 154, 118],
  'pants-stripe': [223, 549, 154, 118],
  'pants-tee': [219, 549, 162, 92],
  'pet-bear-body': [190, 442, 220, 247],
  'pet-bear-head': [120, 171, 363, 298],
  'pet-cat-body': [195, 457, 211, 242],
  'pet-cat-head': [128, 163, 347, 307],
  'pet-chick-body': [194, 457, 216, 236],
  'pet-chick-head': [126, 149, 354, 320],
  'pet-fox-body': [199, 440, 268, 241],
  'pet-fox-head': [131, 131, 352, 338],
  'pet-panda-body': [194, 447, 211, 236],
  'pet-panda-head': [121, 172, 352, 297],
  'pet-rabbit-body': [194, 457, 212, 240],
  'pet-rabbit-head': [128, 69, 344, 399],
  'pet-uni-body': [191, 444, 218, 249],
  'pet-uni-head': [118, 75, 363, 394],
  'shoes-blue': [218, 634, 163, 69],
  'shoes-boots': [210, 611, 180, 97],
  'shoes-flat': [206, 650, 189, 56],
  'shoes-sneaker': [218, 634, 163, 69],
  'shoes-space': [208, 611, 184, 101]
};
(function () {
  var oa = Art.avatar, oi = Art.itemIcon, K = 0.2, DY = -19.2;
  /* 친구마다 눈 높이가 조금 달라서 모자와 얼굴 꾸미기를 그만큼 올려요(토끼 기준) */
  var LIFT = { 'pet-bear': -1, 'pet-fox': -.2, 'pet-panda': -1, 'pet-chick': -1.6, 'pet-uni': -1 };
  function img(f, dy) { return '<image href="img/wear/' + f + '.webp" x="0" y="' + (DY + (dy || 0)) + '" width="120" height="148.8" onerror="Art.wearFail(this)"/>'; }
  /* 인터넷이 끊겨 처음 보는 그림을 못 받으면 코드 그림으로 바꿔요 */
  var alt = {}, no = 0;
  Art.wearFail = function (el) { var v = el.closest('svg'), f = v && alt[v.getAttribute('data-w')]; if (f) v.outerHTML = f(); };
  function tag(f) { no = (no + 1) % 300; alt[no] = f; return ' data-w="' + no + '"'; }
  /* 몸 뒤에 깔리는 그림(망토, 꼬리, 날개, 튜브 뒤쪽)은 '-back' 파일이에요 */
  function back(id) { return Art.wear[id + '-back'] ? img(id + '-back') : ''; }
  function hat(id, up) {
    if (!id) return '';
    if (Art.wear[id]) return img(id, up);
    return Art.hats[id] ? '<g transform="translate(-1.8 ' + (25 + up - (Art.hatSeat[id] || 30) * 1.03) + ') scale(1.03)">' + Art.hats[id] + '</g>' : '';
  }
  /* 신발은 발을 다 덮게 크기를 고르게 맞춰요. 값: 옆으로 늘리는 비율, 그림 바닥(px). 오리발은 원래 커서 그대로예요 */
  var FIT = { 'shoes-blue': [1.16, 703], 'shoes-sneaker': [1.16, 703], 'shoes-sandal': [1.17, 708], 'shoes-robot': [1.17, 703],
    'shoes-bolt': [1.18, 702], 'shoes-dino': [1.18, 701], 'shoes-fairy': [1.18, 701], 'shoes-pirate': [1.18, 702], 'shoes-skate': [1.18, 720], 'shoes-soccer': [1.18, 702],
    'shoes-boots': [1.05, 708], 'shoes-space': [1.02, 711] };
  function shoe(id) {
    var f = FIT[id];
    if (!f) return img(id);
    var y = Math.round((f[1] * K + DY) * 10) / 10;
    return '<g transform="translate(60 ' + y + ') scale(' + f[0] + ' 1.05) translate(-60 ' + -y + ')">' + img(id) + '</g>';
  }
  /* 목이 긴 신발은 바지를 신발 안에 넣어 신어요. 치마 모양 하의는 치마가 신발 위를 덮어요 */
  var TALL = /^shoes-(boots|space|pirate|soccer|skate|bolt)$/, SKIRT = /^pants-(hanbok|dress|princess|fairy|jungle)$/;
  function legs(eq) {
    var s = eq.shoes ? shoe(eq.shoes) : '', p = eq.pants ? img(eq.pants) : '';
    return eq.pants && TALL.test(eq.shoes) && !SKIRT.test(eq.pants) ? p + s : s + p;
  }
  /* 몸이 옷과 신발 밖으로 비어져 나오지 않게 가려요. 신발을 신으면 발 아래쪽을(샌들과 구두는 발이 보이는 모양이라 조금만), 윗옷을 입으면 어깨 끝을 가려요 */
  var CUT = { 'shoes-sandal': 690, 'shoes-flat': 668, 'shoes-flipper': 668 };
  var clipNo = 0;
  function body(pet, eq) {
    if (!eq.shoes && !eq.cloth) return img(pet + '-body');
    var y1 = (eq.shoes ? CUT[eq.shoes] || 662 : 744) * K + DY, top = 480 * K + DY, id = 'bc' + (++clipNo);
    /* 윗부분은 가운데(x 228~372px)와 꼬리 쪽만 남겨요 */
    var d = eq.cloth ? 'M45.6 -30H' + (pet === 'pet-fox' ? 140 : 74.4) + 'V' + top + 'H45.6Z M-20 ' + top + 'H140V' + y1 + 'H-20Z M84 -30H140V' + top + 'H84Z' : 'M-20 -30H140V' + y1 + 'H-20Z';
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><g clip-path="url(#' + id + ')">' + img(pet + '-body') + '</g>';
  }
  /* 소품은 4개까지 달아요. 첫 칸은 예전 그대로 eq.side, 둘째부터 side2~side4, 자리는 at1~at4 */
  /* 몸에 입는 것은 자리를 고르지 않고 제자리에 달아요 */
  Art.onBody = { 'side-phones': 1, 'side-sparkles': 1, 'side-bowtie': 1, 'side-scarf': 1, 'side-necklace': 1, 'side-pack': 1, 'side-wings': 1, 'side-angel': 1, 'side-tube': 1, 'side-duck': 1 };
  /* 그림이 몸 뒤에 그려져 머리에 가려지는 것(마이크·요술봉·로켓 등)은 제자리가 없어요 */
  Art.hides = function (id) { return !Art.onBody[id] && !Art.wear[id]; };
  var AUTO = ['right', 'left', 'head', 'legs', 'waist'];
  Art.worn = function (eq) {
    var l = [[eq.side, eq.at1], [eq.side2, eq.at2], [eq.side3, eq.at3], [eq.side4, eq.at4]].filter(function (w) { return w[0]; }).map(function (w) { return { id: w[0], at: w[1] || '' }; });
    /* 자리 없이 저장된 가려지는 소품은 빈자리에 보여 줘요 */
    var used = {};
    l.forEach(function (w) { if (w.at) used[w.at] = 1; });
    l.forEach(function (w) { if (!w.at && Art.hides(w.id)) { w.at = AUTO.filter(function (a) { return !used[a]; })[0]; used[w.at] = 1; } });
    return l;
  };
  /* 고른 자리의 가운데와 크기 */
  /* 왼손·오른손은 손끝(x 39·81)에 걸치게 크게, 왼손 것은 좌우를 뒤집어 손잡이가 손 쪽으로 가게 해요 */
  var SPOT = { left: [30, 81, 40], right: [90, 81, 40], head: [102, 20, 34], waist: [79, 95, 20], legs: [36, 104, 34] };
  function placed(w) {
    var p = SPOT[w.at], s = p[2];
    var svg = Art.itemIcon(w.id).replace(/ data-w="\d+"/, '').replace(' class="ico"', '').replace('<svg ', '<svg x="' + (p[0] - s / 2) + '" y="' + (p[1] - s / 2) + '" width="' + s + '" height="' + s + '" ');
    return w.at === 'left' ? '<g transform="translate(' + p[0] * 2 + ' 0) scale(-1 1)">' + svg + '</g>' : svg;
  }
  Art.avatar = function (eq, cls) {
    eq = eq || S.s.eq;
    var pet = eq.pet || 'pet-rabbit', wearing = [eq.shoes, eq.pants, eq.cloth].filter(Boolean);
    var ok = Art.wear[pet + '-head'] && Art.wear[pet + '-body'] && wearing.every(function (id) { return Art.wear[id]; });
    if (!ok) return oa(eq, cls);
    /* 얼굴 꾸미기와 소품은 눈 높이(y 72 → 51.6)에 맞춰 옮겨요 */
    var copy = Object.assign({}, eq);
    var up = LIFT[pet] || 0, on = function (s) { return s ? '<g transform="translate(3 ' + (up - 13.2) + ') scale(.95 .9)">' + s + '</g>' : ''; };
    var worn = Art.worn(eq), own = worn.filter(function (w) { return !SPOT[w.at]; }).map(function (w) { return w.id; });
    var ph = own.indexOf('side-phones') >= 0;
    var vec = function (id) { return Art.wear[id] || id === 'side-phones' ? '' : on(Art.sides[id] || ''); };
    return '<svg class="avatar-svg ' + (cls || '') + '"' + tag(function () { return oa(copy, cls); }) + ' viewBox="-14 -12 148 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="120" rx="30" ry="4.5" fill="#000" opacity=".18"/>' +
      own.map(vec).join('') + own.map(back).join('') + back(eq.pants) + back(eq.cloth) + body(pet, eq) + legs(eq) + (eq.cloth ? img(eq.cloth) : '') +
      own.map(function (id) { return Art.wear[id] ? img(id) : ''; }).join('') +
      img(pet + '-head') + (Art.wear[eq.face] ? img(eq.face, up) : on(Art.faces[eq.face])) + hat(eq.hat, up) + (ph ? on(Art.sides['side-phones']) : '') +
      worn.filter(function (w) { return SPOT[w.at]; }).map(placed).join('') + '</svg>';
  };
  /* 상점 그림: 뒤쪽 그림까지 함께, 그림이 있는 자리만 꽉 차게 */
  Art.itemIcon = function (id) {
    var fs = Art.wear[id + '-head'] ? [id + '-head'] : [id + '-back', id].filter(function (f) { return Art.wear[f]; });
    if (!fs.length) return oi(id);
    /* 따로 두면 무엇인지 모르는 것은 토끼와 함께 보여 줘요 */
    if (id === 'face-stickers') fs.unshift('pet-rabbit-head');
    var x0 = 600, y0 = 744, x1 = 0, y1 = 0;
    fs.forEach(function (f) { var b = Art.wear[f]; x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[0] + b[2]); y1 = Math.max(y1, b[1] + b[3]); });
    var v = [x0 * K - 2, y0 * K + DY - 2, (x1 - x0) * K + 4, (y1 - y0) * K + 4].map(function (n) { return Math.round(n * 10) / 10; }).join(' ');
    return '<svg viewBox="' + v + '"' + tag(function () { var h = oi(id); return h.indexOf('undefined') < 0 ? h : '<span class="ico">🎁</span>'; }) + ' class="ico" aria-hidden="true">' + fs.map(function (f) { return img(f); }).join('') + '</svg>';
  };
})();
