/* 캐릭터 몸통과 옷(12/20 사장님). 머리(친구·모자·얼굴·소품)는 줄여서 몸 위에 올림 */
(function () {
  var COL = { 'pet-rabbit': ['#fff', '#c9b8e8'], 'pet-cat': ['#f7b267', '#b9722b'], 'pet-bear': ['#b07a4f', '#7a4f2c'], 'pet-fox': ['#f08a3c', '#a9501a'],
    'pet-panda': ['#fff', '#2f2750', '#2f2750'], 'pet-chick': ['#ffc83d', '#d99a1a'], 'pet-uni': ['#fff', '#c9b8e8'] };
  var CL = {
    'cloth-tee': { c: '#ff6b6b', d: '#c94848', n: '빨간 티셔츠', p: 25 },
    'cloth-stripe': { c: '#4fa3ff', d: '#2a6fc0', n: '줄무늬 티', p: 40, stripe: '#fff' },
    'cloth-hood': { c: '#5bcf9a', d: '#2f9a6a', n: '초록 후드티', p: 50, hood: 1 },
    'cloth-dress': { c: '#ff8fc8', d: '#d8589a', n: '분홍 블라우스', p: 60, dress: 1 },
    'cloth-hanbok': { c: '#ffd34d', d: '#d9a520', n: '한복 저고리', p: 90, hanbok: '#e84a5f' },
    'cloth-cape': { c: '#6a3fc4', d: '#4b2fb0', n: '영웅 망토', p: 130, cape: '#e0353f' }
  };
  /* 12/22 사장님: 옷장을 상의·하의·신발로 나눔. 예전 한 벌 값 = 상의 + 하의 값이고, 예전에 산 사람은 하의도 가져요(아래 S.wardrobe) */
  var PT = {
    'pants-tee': { c: '#d94f4f', d: '#a33434', n: '빨간 반바지', p: 15 },
    'pants-stripe': { c: '#3f6fb5', d: '#2a4c80', n: '청바지', p: 20, long: 1 },
    'pants-hood': { c: '#3fae7e', d: '#24805a', n: '초록 운동복 바지', p: 30, long: 1, line: '#fff' },
    'pants-dress': { c: '#ff8fc8', d: '#d8589a', n: '분홍 치마', p: 40, skirt: 1 },
    'pants-hanbok': { c: '#e84a5f', d: '#a5232c', n: '한복 치마', p: 60, skirt: 1 },
    'pants-cape': { c: '#4b2fb0', d: '#321d80', n: '영웅 바지', p: 70, long: 1, line: '#ffd34d' }
  };
  var SH = {
    'shoes-sneaker': { c: '#ff5f6d', d: '#a8323e', n: '빨간 운동화', p: 30, sole: '#fff' },
    'shoes-blue': { c: '#4fa3ff', d: '#2a6fc0', n: '파란 운동화', p: 30, sole: '#fff' },
    'shoes-boots': { c: '#ffc83d', d: '#b5821a', n: '노란 장화', p: 50, tall: 1 },
    'shoes-flat': { c: '#ff8fc0', d: '#c63a7b', n: '리본 구두', p: 60, bow: '#fff' },
    'shoes-space': { c: '#e8ecff', d: '#7a83b8', n: '우주 부츠', p: 90, tall: 1, sole: '#6a3fc4' }
  };
  [[PT, 'pants'], [SH, 'shoes']].forEach(function (x) { Object.keys(x[0]).forEach(function (id) { if (!S.item(id)) S.ITEMS.push({ id: id, type: x[1], name: x[0][id].n, price: x[0][id].p }); }); });
  function pants(id) {
    var k = PT[id]; if (!k) return '';
    var a = ' fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2" stroke-linejoin="round"/>';
    if (k.skirt) return '<path d="M37 97 Q60 104 83 97 L91 116 Q60 124 29 116Z"' + a + '<path d="M48 103 L44 118 M60 104 L60 120 M72 103 L76 118" stroke="' + k.d + '" stroke-width="1.5" opacity=".5"/>';
    var y = k.long ? 113 : 108;
    return '<path d="M36 96 Q60 104 84 96 Q86 104 82 ' + y + ' Q72 ' + (y + 4) + ' 62 ' + y + ' L60 107 L58 ' + y + ' Q48 ' + (y + 4) + ' 38 ' + y + ' Q34 104 36 96Z"' + a + (k.line ? '<path d="M40 101 L42 ' + (y - 1) + ' M80 101 L78 ' + (y - 1) + '" stroke="' + k.line + '" stroke-width="2.5" stroke-linecap="round"/>' : '');
  }
  function shoes(id) {
    var k = SH[id]; if (!k) return '';
    function one(x) {
      return (k.tall ? '<path d="M' + (x - 9) + ' 104 Q' + x + ' 101 ' + (x + 9) + ' 104 L' + (x + 10) + ' 114 L' + (x - 10) + ' 114Z" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2"/>' : '') +
        '<ellipse cx="' + x + '" cy="114" rx="11.5" ry="7" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2.2"/>' + (k.sole ? '<path d="M' + (x - 10.5) + ' 117 Q' + x + ' 123 ' + (x + 10.5) + ' 117" fill="none" stroke="' + k.sole + '" stroke-width="3" stroke-linecap="round"/>' : '') +
        (k.bow ? '<path d="M' + x + ' 111 l-5 -3 v6z M' + x + ' 111 l5 -3 v6z" fill="' + k.bow + '"/>' : '');
    }
    return one(47) + one(73);
  }
  /* 예전에 산 옷 한 벌은 짝이 되는 하의까지 가진 것으로. 입고 있던 옷이면 하의도 입혀요. 기기마다 한 번만 */
  S.wardrobe = function () {
    var s = S.s; if (!s || !s.eq || 'pants' in s.eq) return 0;
    var n = 0, on = (s.eq.cloth || '').replace('cloth-', 'pants-');
    s.owned.slice().forEach(function (id) { var p = id.replace('cloth-', 'pants-'); if (p !== id && PT[p] && s.owned.indexOf(p) < 0) { s.owned.push(p); n++; } });
    s.eq.pants = PT[on] && s.owned.indexOf(on) >= 0 ? on : ''; s.eq.shoes = '';
    S.save(); return n;
  };
  Object.keys(CL).forEach(function (id) { if (!S.item(id)) S.ITEMS.push({ id: id, type: 'cloth', name: CL[id].n, price: CL[id].p }); });
  function cloth(id, front) {
    var k = CL[id]; if (!k) return '';
    if (!front) return k.cape ? '<path d="M40 76 Q60 70 80 76 L94 118 Q60 124 26 118Z" fill="' + k.cape + '" stroke="#a5232c" stroke-width="2" stroke-linejoin="round"/>' : '';
    if (k.cape) return '<path d="M42 76 Q60 84 78 76" fill="none" stroke="#ffd34d" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="96" r="7" fill="#ffd34d" stroke="#d9a520" stroke-width="2"/>';
    var s = '<path d="M38 80 Q60 70 82 80 L85 100 Q60 109 35 100Z" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<ellipse cx="37" cy="84" rx="8" ry="7" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2"/><ellipse cx="83" cy="84" rx="8" ry="7" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2"/>';
    if (k.stripe) s += '<path d="M38 88 H82 M37 96 H83" stroke="' + k.stripe + '" stroke-width="4" opacity=".9"/>';
    if (k.hood) s += '<path d="M44 76 Q60 86 76 76" fill="none" stroke="' + k.d + '" stroke-width="3"/><rect x="50" y="92" width="20" height="8" rx="3" fill="none" stroke="' + k.d + '" stroke-width="2"/>';
    if (k.dress) s += '<circle cx="60" cy="82" r="2.5" fill="#fff"/><circle cx="60" cy="90" r="2.5" fill="#fff"/><circle cx="60" cy="98" r="2.5" fill="#fff"/>';
    if (k.hanbok) s = s.replace('L85 100 Q60 109 35 100Z', 'L84 96 Q60 102 36 96Z') +
      '<path d="M52 80 L62 92 L70 80" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M62 90 L58 102 M62 90 L68 102" stroke="#e84a5f" stroke-width="3" stroke-linecap="round"/>';
    return s;
  }
  function body(pet) {
    var c = COL[pet] || COL['pet-rabbit'], f = c[0], st = c[1], limb = c[2] || f;
    return '<ellipse cx="48" cy="114" rx="10" ry="6" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5"/><ellipse cx="72" cy="114" rx="10" ry="6" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5"/>' +
      '<ellipse cx="35" cy="92" rx="7" ry="14" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5" transform="rotate(18 35 92)"/><ellipse cx="85" cy="92" rx="7" ry="14" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5" transform="rotate(-18 85 92)"/>' +
      '<ellipse cx="60" cy="94" rx="25" ry="22" fill="' + f + '" stroke="' + st + '" stroke-width="2.5"/>';
  }
  /* 모자 자리(12/22 사장님 사진): 친구마다 머리 꼭대기 높이(TOP)가 달라서, 모자의 기준선(SEAT: 챙 아래쪽)을 이마에 맞춰 내려요. 귀는 모자 뒤로 올라와요 */
  var TOP = { 'pet-rabbit': 44, 'pet-cat': 44, 'pet-bear': 38, 'pet-fox': 48, 'pet-panda': 38, 'pet-chick': 38, 'pet-uni': 43 };
  var SEAT = { 'hat-ribbon': 21, 'hat-cap': 29, 'hat-flower': 6, 'hat-star': 34, 'hat-top': 30, 'hat-crown': 27, 'hat-beret': 33, 'hat-wizard': 35, 'hat-party': 33, 'hat-cowboy': 30, 'hat-chef': 30,
    'hat-hardhat': 33, 'hat-santa': 33, 'hat-halo': 28, 'hat-straw': 34, 'hat-catband': 21 };
  function hatOn(id, pet) {
    if (!Art.hats[id]) return '';
    var y = (TOP[pet] || 44) - (SEAT[id] == null ? 30 : SEAT[id]);
    return '<g transform="translate(0 ' + y + ')">' + Art.hats[id] + '</g>';
  }
  Art.clothes = CL;
  Art.hatSeat = SEAT;
  Art.avatar = function (eq, cls) {
    eq = eq || S.s.eq;
    var pet = Art.pets[eq.pet] || Art.pets['pet-rabbit'], ph = eq.side === 'side-phones';
    var head = (ph ? '' : (Art.sides[eq.side] || '')) + pet() + (Art.faces[eq.face] || '') + hatOn(eq.hat, eq.pet) + (ph ? Art.sides['side-phones'] : '');
    return '<svg class="avatar-svg ' + (cls || '') + '" viewBox="-14 -12 148 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="120" rx="34" ry="5" fill="#000" opacity=".18"/>' +
      cloth(eq.cloth, false) + body(eq.pet) + shoes(eq.shoes) + pants(eq.pants) + cloth(eq.cloth, true) + '<g transform="translate(16.8 -6) scale(.72)">' + head + '</g></svg>';
  };
  /* 상점 그림: 그림이 있는 부분만 재서 칸 가운데에 꽉 차게 */
  var oi = Art.itemIcon, boxes = {};
  function fit(id, parts) {
    if (!boxes[id]) {
      var d = document.createElement('div'); d.style.cssText = 'position:absolute;left:-999px;top:0;width:120px;height:120px;visibility:hidden';
      d.innerHTML = '<svg viewBox="0 0 120 120" width="120" height="120"><g>' + parts + '</g></svg>';
      document.body.appendChild(d);
      try { var b = d.querySelector('g').getBBox(); if (b.width && b.height) boxes[id] = [b.x - 4, b.y - 4, b.width + 8, b.height + 8].map(function (n) { return Math.round(n * 10) / 10; }).join(' '); } catch (e) {}
      d.remove();
    }
    return '<svg viewBox="' + (boxes[id] || '-6 -10 132 132') + '" class="ico" aria-hidden="true">' + parts + '</svg>';
  }
  /* 얼굴에 붙어야 뜻이 보이는 것은 토끼 얼굴과 함께, 흩어진 소품은 모아서 보여 줘요 */
  var ICON = {
    'side-heart': '<g transform="scale(2)"><path d="M27 30 C2 14 14 -4 27 8 C40 -4 52 14 27 30Z" fill="#ff5fa2" stroke="#c63a7b" stroke-width="1.5" stroke-linejoin="round"/></g>',
    'side-sparkles': '<path d="M40 20 L46 38 L64 44 L46 50 L40 68 L34 50 L16 44 L34 38Z" fill="#ffd95a" stroke="#b5821a" stroke-width="2"/><path d="M72 12 L75 21 L84 24 L75 27 L72 36 L69 27 L60 24 L69 21Z" fill="#ff8fc0" stroke="#c63a7b" stroke-width="1.5"/><path d="M72 54 L75 63 L84 66 L75 69 L72 78 L69 69 L60 66 L69 63Z" fill="#9be8d0" stroke="#1d9e7c" stroke-width="1.5"/>'
  };
  ['face-freckles', 'face-whiskers', 'face-rednose'].forEach(function (id) { if (Art.faces[id]) ICON[id] = Art.pets['pet-rabbit']() + Art.faces[id]; });
  Art.itemIcon = function (id) {
    if (ICON[id]) return fit(id, ICON[id]);
    var it = S.item(id), p = it && { cloth: cloth(id, false) + cloth(id, true), pants: pants(id), shoes: shoes(id), hat: Art.hats[id], face: Art.faces[id], side: Art.sides[id] }[it.type];
    return p ? fit(id, p) : oi(id);
  };
})();
