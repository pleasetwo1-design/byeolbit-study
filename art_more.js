/* 꾸미기 아이템 추가: 모자·얼굴·소품·배경 각 10개 */
(function () {
  function heart(cx, cy, k, fill, st) { return '<path d="M' + cx + ' ' + (cy + 10 * k) + ' C' + (cx - 16 * k) + ' ' + cy + ' ' + (cx - 12 * k) + ' ' + (cy - 12 * k) + ' ' + cx + ' ' + (cy - 6 * k) + ' C' + (cx + 12 * k) + ' ' + (cy - 12 * k) + ' ' + (cx + 16 * k) + ' ' + cy + ' ' + cx + ' ' + (cy + 10 * k) + 'Z" fill="' + fill + '" stroke="' + st + '" stroke-width="2.5" stroke-linejoin="round"/>'; }
  function star(cx, cy, R, fill, st) {
    var p = [], i, a, r;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; r = i % 2 ? R * 0.45 : R; p.push((cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1)); }
    return '<path d="M' + p.join(' L') + 'Z" fill="' + fill + '" stroke="' + st + '" stroke-width="2" stroke-linejoin="round"/>';
  }
  function spark(cx, cy, s, fill) { return '<path d="M' + cx + ' ' + (cy - s) + ' Q' + cx + ' ' + cy + ' ' + (cx + s) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy + s) + ' Q' + cx + ' ' + cy + ' ' + (cx - s) + ' ' + cy + ' Q' + cx + ' ' + cy + ' ' + cx + ' ' + (cy - s) + 'Z" fill="' + fill + '"/>'; }

  var H = {
    'hat-beret': '<ellipse cx="62" cy="30" rx="34" ry="14" fill="#d8404f" stroke="#8f1f2c" stroke-width="2.5" transform="rotate(-8 62 30)"/><circle cx="76" cy="17" r="4" fill="#d8404f" stroke="#8f1f2c" stroke-width="2"/>',
    'hat-wizard': '<path d="M36 40 L60 -14 L84 40Z" fill="#6a3fc4" stroke="#3d2085" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="60" cy="40" rx="44" ry="8" fill="#7d52dc" stroke="#3d2085" stroke-width="2.5"/>' + star(60, 18, 8, '#ffd95a', '#b5821a'),
    'hat-party': '<path d="M44 40 L60 -8 L76 40Z" fill="#ff5fa2" stroke="#c63a7b" stroke-width="2.5" stroke-linejoin="round"/><path d="M50 28 L70 28 M54 16 L66 16" stroke="#ffd95a" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="-8" r="6" fill="#3ddcb0" stroke="#1d9e7c" stroke-width="2"/>',
    'hat-cowboy': '<path d="M38 36 Q40 8 60 10 Q80 8 82 36Z" fill="#b8793c" stroke="#7a4a1c" stroke-width="2.5"/><path d="M12 34 Q22 46 40 38 L80 38 Q98 46 108 34 Q96 30 80 34 L40 34 Q24 30 12 34Z" fill="#c98a4a" stroke="#7a4a1c" stroke-width="2.5" stroke-linejoin="round"/><rect x="39" y="26" width="42" height="6" fill="#7a4a1c"/>',
    'hat-chef': '<path d="M38 40 L38 22 Q24 20 28 8 Q32 -2 44 2 Q50 -10 62 -5 Q74 -10 78 2 Q92 -2 94 10 Q96 20 82 22 L82 40Z" fill="#fff" stroke="#cfc5ea" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 32 L82 32" stroke="#cfc5ea" stroke-width="2"/>',
    'hat-hardhat': '<path d="M32 40 Q32 8 60 8 Q88 8 88 40Z" fill="#ffc83d" stroke="#b5821a" stroke-width="2.5"/><rect x="54" y="8" width="12" height="28" fill="#ffd95a" stroke="#b5821a" stroke-width="2"/><rect x="26" y="36" width="68" height="8" rx="4" fill="#ffb21a" stroke="#b5821a" stroke-width="2.5"/>',
    'hat-santa': '<path d="M32 40 Q34 6 66 6 Q86 6 100 22 Q88 14 80 18 Q90 26 88 40Z" fill="#e0353f" stroke="#8f1f2c" stroke-width="2.5" stroke-linejoin="round"/><rect x="30" y="34" width="60" height="11" rx="5.5" fill="#fff" stroke="#cfc5ea" stroke-width="2"/><circle cx="100" cy="22" r="7" fill="#fff" stroke="#cfc5ea" stroke-width="2"/>',
    'hat-halo': '<ellipse cx="60" cy="16" rx="26" ry="7" fill="none" stroke="#ffd95a" stroke-width="6"/><ellipse cx="60" cy="14" rx="26" ry="7" fill="none" stroke="#fff3b0" stroke-width="2" opacity=".85"/>',
    'hat-straw': '<path d="M38 38 Q40 10 60 10 Q80 10 82 38Z" fill="#f0d27a" stroke="#b58f2a" stroke-width="2.5"/><path d="M39 31 Q60 37 81 31 L82 38 Q60 44 38 38Z" fill="#e0353f"/><ellipse cx="60" cy="39" rx="46" ry="8" fill="none" stroke="#b58f2a" stroke-width="2.5"/><path d="M14 39 Q60 52 106 39 Q60 30 14 39Z" fill="#f6dc8d" stroke="#b58f2a" stroke-width="2.5" opacity=".95"/>',
    'hat-catband': '<path d="M30 46 Q60 -2 90 46" stroke="#2f2750" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M28 38 L30 14 L48 28Z" fill="#ff8fc0" stroke="#2f2750" stroke-width="3" stroke-linejoin="round"/><path d="M92 38 L90 14 L72 28Z" fill="#ff8fc0" stroke="#2f2750" stroke-width="3" stroke-linejoin="round"/>'
  };
  var F = {
    'face-heartglasses': heart(46, 70, 1, '#ff8fc0', '#c63a7b').replace('fill="#ff8fc0"', 'fill="#ff8fc0" fill-opacity=".55"') + heart(74, 70, 1, '#ff8fc0', '#c63a7b').replace('fill="#ff8fc0"', 'fill="#ff8fc0" fill-opacity=".55"') + '<path d="M58 66 L62 66" stroke="#c63a7b" stroke-width="3"/>',
    'face-starglasses': star(46, 70, 15, '#ffe27a', '#b5821a').replace('fill="#ffe27a"', 'fill="#ffe27a" fill-opacity=".6"') + star(74, 70, 15, '#ffe27a', '#b5821a').replace('fill="#ffe27a"', 'fill="#ffe27a" fill-opacity=".6"') + '<path d="M60 68 L60 68" stroke="#b5821a" stroke-width="3"/>',
    'face-roundglasses': '<circle cx="46" cy="70" r="11" fill="none" stroke="#c9961a" stroke-width="2.5"/><circle cx="74" cy="70" r="11" fill="none" stroke="#c9961a" stroke-width="2.5"/><path d="M57 68 Q60 65 63 68 M35 68 L27 64 M85 68 L93 64" stroke="#c9961a" stroke-width="2.5" fill="none" stroke-linecap="round"/>',
    'face-whiskers': '<path d="M30 78 L10 72 M30 83 L10 84 M90 78 L110 72 M90 83 L110 84" stroke="#3a2f66" stroke-width="2.5" stroke-linecap="round"/><circle cx="60" cy="78" r="3.5" fill="#ff8fa8"/>',
    'face-mustache': '<path d="M60 80 Q50 73 36 80 Q46 90 60 83 Q74 90 84 80 Q70 73 60 80Z" fill="#4a3220" stroke="#2a1a0e" stroke-width="2" stroke-linejoin="round"/>',
    'face-freckles': '<g fill="#b9722b"><circle cx="34" cy="78" r="1.8"/><circle cx="40" cy="82" r="1.8"/><circle cx="46" cy="79" r="1.8"/><circle cx="74" cy="79" r="1.8"/><circle cx="80" cy="82" r="1.8"/><circle cx="86" cy="78" r="1.8"/></g>',
    'face-eyepatch': '<path d="M24 56 L96 70" stroke="#2f2750" stroke-width="3" stroke-linecap="round"/><ellipse cx="46" cy="70" rx="13" ry="11" fill="#2f2750"/><path d="M40 66 L52 74" stroke="#6a5fa0" stroke-width="2" stroke-linecap="round"/>',
    'face-monocle': '<circle cx="74" cy="70" r="12" fill="#cfeaff" fill-opacity=".35" stroke="#c9961a" stroke-width="3"/><path d="M85 78 Q98 92 90 110" stroke="#c9961a" stroke-width="2" fill="none"/>',
    'face-rednose': '<circle cx="60" cy="78" r="8" fill="#ff4a4a" stroke="#b02020" stroke-width="2.5"/><circle cx="57" cy="75" r="2.4" fill="#fff" opacity=".8"/>',
    'face-goggles': '<path d="M16 66 L34 68 M104 66 L86 68" stroke="#ff8a3c" stroke-width="5" stroke-linecap="round"/><circle cx="46" cy="70" r="13" fill="#7fd0ff" fill-opacity=".45" stroke="#ff8a3c" stroke-width="4"/><circle cx="74" cy="70" r="13" fill="#7fd0ff" fill-opacity=".45" stroke="#ff8a3c" stroke-width="4"/><path d="M59 70 L61 70" stroke="#ff8a3c" stroke-width="4"/>'
  };
  var S2 = {
    'side-balloon': '<path d="M104 56 Q98 76 102 98" stroke="#8a7fc0" stroke-width="1.8" fill="none"/><ellipse cx="104" cy="38" rx="13" ry="16" fill="#ff5fa2" stroke="#c63a7b" stroke-width="2.5"/><path d="M104 54 L100 60 L108 60Z" fill="#c63a7b"/><ellipse cx="99" cy="32" rx="3" ry="5" fill="#fff" opacity=".6"/>',
    'side-flag': '<rect x="102" y="16" width="4" height="86" rx="2" fill="#cfd4e8" stroke="#8a7fc0" stroke-width="1.5"/><path d="M106 18 L132 27 L106 38Z" fill="#ff5fa2" stroke="#c63a7b" stroke-width="2.5" stroke-linejoin="round"/>',
    'side-book': '<g transform="translate(90 80) rotate(12)"><rect x="0" y="0" width="28" height="34" rx="3" fill="#4a8cff" stroke="#2755b8" stroke-width="2.5"/><rect x="5" y="6" width="18" height="7" rx="1.5" fill="#fff" opacity=".85"/><path d="M5 20 L23 20 M5 25 L18 25" stroke="#fff" stroke-width="2" opacity=".7"/></g>',
    'side-lollipop': '<g transform="translate(102 62) rotate(15)"><rect x="-2" y="10" width="4" height="36" fill="#fff" stroke="#cfc5ea" stroke-width="1.5"/><circle cx="0" cy="0" r="15" fill="#ff8fc0" stroke="#c63a7b" stroke-width="2.5"/><path d="M0 0 m-8 0 a8 8 0 1 1 8 8 a4 4 0 1 1 -4 -4" fill="none" stroke="#fff" stroke-width="2.5"/></g>',
    'side-icecream': '<g transform="translate(100 68)"><path d="M-11 0 L11 0 L0 38Z" fill="#e0a85c" stroke="#9a6a28" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-3" r="13" fill="#ffd9ec" stroke="#c63a7b" stroke-width="2.5"/><circle cx="0" cy="-17" r="9" fill="#9be8d0" stroke="#1d9e7c" stroke-width="2"/></g>',
    'side-lightstick': '<g transform="translate(102 62) rotate(15)"><circle cx="0" cy="-8" r="22" fill="#ff5fa2" opacity=".22"/><rect x="-3.5" y="10" width="7" height="40" rx="3.5" fill="#2f2750"/><path d="M0 -24 C-15 -11 -15 4 0 13 C15 4 15 -11 0 -24Z" fill="#ff5fa2" stroke="#fff" stroke-width="2.5"/><circle cx="-4" cy="-8" r="3.5" fill="#fff" opacity=".75"/></g>',
    'side-butterfly': '<g transform="translate(106 40)"><path d="M0 0 C-14 -16 -24 -4 -10 6 C-22 10 -10 24 0 9Z" fill="#a56bff" stroke="#6a3fc4" stroke-width="2"/><path d="M0 0 C14 -16 24 -4 10 6 C22 10 10 24 0 9Z" fill="#ff8fc0" stroke="#c63a7b" stroke-width="2"/><rect x="-1.8" y="-5" width="3.6" height="18" rx="1.8" fill="#2f2750"/><path d="M-1 -5 L-6 -12 M1 -5 L6 -12" stroke="#2f2750" stroke-width="1.5" stroke-linecap="round"/></g>',
    'side-sparkles': spark(108, 36, 12, '#ffd95a') + spark(14, 44, 10, '#fff') + spark(112, 82, 8, '#ff8fc0') + spark(10, 92, 7, '#9be8d0'),
    'side-bouquet': '<g transform="translate(100 80)"><path d="M-9 0 L9 0 L3 30 L-3 30Z" fill="#7be0b0" stroke="#1d9e7c" stroke-width="2"/><circle cx="-8" cy="-4" r="8" fill="#ff8fc0" stroke="#c63a7b" stroke-width="2"/><circle cx="8" cy="-6" r="8" fill="#ffd95a" stroke="#b5821a" stroke-width="2"/><circle cx="0" cy="-14" r="8" fill="#c9a0ff" stroke="#6a3fc4" stroke-width="2"/></g>',
    'side-rocket': '<g transform="translate(102 64) rotate(30)"><path d="M-4 16 L0 32 L4 16Z" fill="#ffc83d"/><path d="M0 -26 C12 -14 12 6 8 16 L-8 16 C-12 6 -12 -14 0 -26Z" fill="#fff" stroke="#8a7fc0" stroke-width="2.5"/><circle cx="0" cy="-4" r="5" fill="#4a8cff" stroke="#2755b8" stroke-width="2"/><path d="M-8 6 L-17 19 L-8 16Z M8 6 L17 19 L8 16Z" fill="#ff5fa2" stroke="#c63a7b" stroke-width="1.5"/></g>'
  };
  var k, n;
  for (k in H) Art.hats[k] = H[k];
  for (k in F) Art.faces[k] = F[k];
  for (k in S2) Art.sides[k] = S2[k];

  var list = [
    ['hat-beret', 'hat', '베레모', 40], ['hat-party', 'hat', '고깔모자', 40], ['hat-straw', 'hat', '밀짚모자', 50], ['hat-catband', 'hat', '고양이 머리띠', 60], ['hat-chef', 'hat', '요리사 모자', 70],
    ['hat-hardhat', 'hat', '안전모', 70], ['hat-cowboy', 'hat', '카우보이', 90], ['hat-santa', 'hat', '산타 모자', 100], ['hat-halo', 'hat', '천사 링', 120], ['hat-wizard', 'hat', '마법사 모자', 140],
    ['face-freckles', 'face', '주근깨', 30], ['face-rednose', 'face', '빨간 코', 40], ['face-whiskers', 'face', '고양이 수염', 40], ['face-roundglasses', 'face', '동그란 안경', 50], ['face-mustache', 'face', '콧수염', 60],
    ['face-goggles', 'face', '물안경', 60], ['face-monocle', 'face', '외알 안경', 70], ['face-heartglasses', 'face', '하트 안경', 80], ['face-starglasses', 'face', '별 안경', 90], ['face-eyepatch', 'face', '해적 안대', 100],
    ['side-lollipop', 'side', '막대사탕', 40], ['side-icecream', 'side', '아이스크림', 50], ['side-balloon', 'side', '풍선', 50], ['side-book', 'side', '책', 60], ['side-flag', 'side', '깃발', 60],
    ['side-butterfly', 'side', '나비', 80], ['side-bouquet', 'side', '꽃다발', 90], ['side-lightstick', 'side', '응원봉', 100], ['side-sparkles', 'side', '반짝이', 110], ['side-rocket', 'side', '로켓', 130],
    ['bg-lemon', 'bg', '라벤더', 40, 'linear-gradient(160deg,#c9a0ff,#6a5acd)'], ['bg-candy', 'bg', '사탕나라', 50, 'linear-gradient(160deg,#ff9fd0,#b58cff)'], ['bg-forest', 'bg', '숲속', 60, 'linear-gradient(160deg,#4cc38a,#1d5e5a)'],
    ['bg-mint', 'bg', '민트', 60, 'linear-gradient(160deg,#5ee0c0,#2f7fd8)'], ['bg-peach', 'bg', '복숭아', 70, 'linear-gradient(160deg,#ff9a8a,#d8509a)'], ['bg-desert', 'bg', '사막', 80, 'linear-gradient(160deg,#f0a040,#b8402a)'],
    ['bg-snow', 'bg', '눈 오는 밤', 90, 'linear-gradient(160deg,#6a9cf0,#2a2f7a)'], ['bg-deep', 'bg', '깊은 바다', 100, 'linear-gradient(160deg,#1a6a9c,#071a3d)'], ['bg-aurora', 'bg', '오로라', 130, 'linear-gradient(160deg,#1b1b5a,#1fa88a 55%,#7b5cff)'],
    ['bg-rainbow', 'bg', '무지개', 160, 'linear-gradient(160deg,#ff6b6b,#e8a020 28%,#3dbb6a 55%,#3a78e8 80%,#8a50e0)']
  ];
  list.forEach(function (x) { var o = { id: x[0], type: x[1], name: x[2], price: x[3] }; if (x[4]) o.css = x[4]; S.ITEMS.push(o); });
})();
