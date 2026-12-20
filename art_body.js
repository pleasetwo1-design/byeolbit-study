/* 캐릭터 몸통과 옷(12/20 사장님). 머리(친구·모자·얼굴·소품)는 줄여서 몸 위에 올림 */
(function () {
  var COL = { 'pet-rabbit': ['#fff', '#c9b8e8'], 'pet-cat': ['#f7b267', '#b9722b'], 'pet-bear': ['#b07a4f', '#7a4f2c'], 'pet-fox': ['#f08a3c', '#a9501a'],
    'pet-panda': ['#fff', '#2f2750', '#2f2750'], 'pet-chick': ['#ffc83d', '#d99a1a'], 'pet-uni': ['#fff', '#c9b8e8'] };
  var CL = {
    'cloth-tee': { c: '#ff6b6b', d: '#c94848', n: '빨간 티셔츠', p: 40 },
    'cloth-stripe': { c: '#4fa3ff', d: '#2a6fc0', n: '줄무늬 티', p: 60, stripe: '#fff' },
    'cloth-hood': { c: '#5bcf9a', d: '#2f9a6a', n: '초록 후드티', p: 80, hood: 1 },
    'cloth-dress': { c: '#ff8fc8', d: '#d8589a', n: '분홍 원피스', p: 100, dress: 1 },
    'cloth-hanbok': { c: '#ffd34d', d: '#d9a520', n: '한복', p: 150, hanbok: '#e84a5f' },
    'cloth-cape': { c: '#6a3fc4', d: '#4b2fb0', n: '영웅 망토', p: 200, cape: '#e0353f' }
  };
  Object.keys(CL).forEach(function (id) { if (!S.item(id)) S.ITEMS.push({ id: id, type: 'cloth', name: CL[id].n, price: CL[id].p }); });
  function cloth(id, front) {
    var k = CL[id]; if (!k) return '';
    if (!front) return k.cape ? '<path d="M40 76 Q60 70 80 76 L94 118 Q60 124 26 118Z" fill="' + k.cape + '" stroke="#a5232c" stroke-width="2" stroke-linejoin="round"/>' : '';
    if (k.cape) return '<path d="M42 76 Q60 84 78 76" fill="none" stroke="#ffd34d" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="96" r="7" fill="#ffd34d" stroke="#d9a520" stroke-width="2"/>';
    var s = '<path d="M38 80 Q60 70 82 80 L85 104 Q60 114 35 104Z" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2" stroke-linejoin="round"/>' +
      '<ellipse cx="37" cy="84" rx="8" ry="7" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2"/><ellipse cx="83" cy="84" rx="8" ry="7" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2"/>';
    if (k.stripe) s += '<path d="M38 88 H82 M37 96 H83" stroke="' + k.stripe + '" stroke-width="4" opacity=".9"/>';
    if (k.hood) s += '<path d="M44 76 Q60 86 76 76" fill="none" stroke="' + k.d + '" stroke-width="3"/><rect x="50" y="94" width="20" height="9" rx="3" fill="none" stroke="' + k.d + '" stroke-width="2"/>';
    if (k.dress) s += '<path d="M40 96 L32 118 Q60 124 88 118 L80 96Z" fill="' + k.c + '" stroke="' + k.d + '" stroke-width="2" stroke-linejoin="round"/><circle cx="60" cy="84" r="3" fill="#fff"/>';
    if (k.hanbok) s = '<path d="M40 98 L30 120 Q60 126 90 120 L80 98Z" fill="' + k.hanbok + '" stroke="#a5232c" stroke-width="2" stroke-linejoin="round"/>' + s.replace('L85 104 Q60 114 35 104Z', 'L84 98 Q60 104 36 98Z') +
      '<path d="M52 80 L62 94 L70 80" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M62 92 L58 104 M62 92 L68 104" stroke="#e84a5f" stroke-width="3" stroke-linecap="round"/>';
    return s;
  }
  function body(pet) {
    var c = COL[pet] || COL['pet-rabbit'], f = c[0], st = c[1], limb = c[2] || f;
    return '<ellipse cx="48" cy="114" rx="10" ry="6" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5"/><ellipse cx="72" cy="114" rx="10" ry="6" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5"/>' +
      '<ellipse cx="35" cy="92" rx="7" ry="14" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5" transform="rotate(18 35 92)"/><ellipse cx="85" cy="92" rx="7" ry="14" fill="' + limb + '" stroke="' + st + '" stroke-width="2.5" transform="rotate(-18 85 92)"/>' +
      '<ellipse cx="60" cy="94" rx="25" ry="22" fill="' + f + '" stroke="' + st + '" stroke-width="2.5"/>';
  }
  Art.clothes = CL;
  Art.avatar = function (eq, cls) {
    eq = eq || S.s.eq;
    var pet = Art.pets[eq.pet] || Art.pets['pet-rabbit'], ph = eq.side === 'side-phones';
    var head = (ph ? '' : (Art.sides[eq.side] || '')) + pet() + (Art.faces[eq.face] || '') + (Art.hats[eq.hat] || '') + (ph ? Art.sides['side-phones'] : '');
    return '<svg class="avatar-svg ' + (cls || '') + '" viewBox="-14 -12 148 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="120" rx="34" ry="5" fill="#000" opacity=".18"/>' +
      cloth(eq.cloth, false) + body(eq.pet) + cloth(eq.cloth, true) + '<g transform="translate(16.8 -6) scale(.72)">' + head + '</g></svg>';
  };
  var oi = Art.itemIcon;
  Art.itemIcon = function (id) {
    var it = S.item(id);
    if (it && it.type === 'cloth') return '<svg viewBox="20 62 80 66" class="ico" aria-hidden="true">' + cloth(id, false) + cloth(id, true) + '</svg>';
    return oi(id);
  };
})();
