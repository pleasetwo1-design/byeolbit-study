/* 직접 그린 SVG 그래픽: 몬스터, 캐릭터, 꾸미기 아이템, 배경 */
var Art = {};

Art.rng = function (str) {
  var h = 1779033703 ^ str.length, i;
  for (i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16; return (h >>> 0) / 4294967296;
  };
};

/* ---------- 몬스터 ---------- */
Art.bodies = {
  blob: function (f, d, b) { return '<path d="M16 96 C10 58 34 26 60 26 C86 26 110 58 104 96 Q60 110 16 96Z" fill="' + f + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="60" cy="88" rx="26" ry="12" fill="' + b + '" opacity=".7"/>'; },
  round: function (f, d, b) { return '<ellipse cx="42" cy="104" rx="11" ry="7" fill="' + d + '"/><ellipse cx="78" cy="104" rx="11" ry="7" fill="' + d + '"/><ellipse cx="60" cy="62" rx="42" ry="40" fill="' + f + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="60" cy="80" rx="26" ry="18" fill="' + b + '" opacity=".7"/>'; },
  tall: function (f, d, b) { return '<path d="M26 104 L26 52 C26 14 94 14 94 52 L94 104 Q86 94 77 104 Q68 94 60 104 Q51 94 43 104 Q34 94 26 104Z" fill="' + f + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="60" cy="82" rx="22" ry="14" fill="' + b + '" opacity=".7"/>'; },
  octo: function (f, d, b) { return '<path d="M24 70 Q16 98 30 106 M44 76 Q40 106 50 110 M76 76 Q80 106 70 110 M96 70 Q104 98 90 106" stroke="' + d + '" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M24 70 Q16 98 30 106 M44 76 Q40 106 50 110 M76 76 Q80 106 70 110 M96 70 Q104 98 90 106" stroke="' + f + '" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="52" rx="40" ry="36" fill="' + f + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="60" cy="70" rx="22" ry="10" fill="' + b + '" opacity=".6"/>'; },
  bug: function (f, d, b) { return '<path d="M44 34 Q36 14 24 12 M76 34 Q84 14 96 12" stroke="' + d + '" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="24" cy="12" r="5" fill="' + d + '"/><circle cx="96" cy="12" r="5" fill="' + d + '"/><ellipse cx="22" cy="70" rx="14" ry="22" fill="' + b + '" stroke="' + d + '" stroke-width="2.5" transform="rotate(-20 22 70)"/><ellipse cx="98" cy="70" rx="14" ry="22" fill="' + b + '" stroke="' + d + '" stroke-width="2.5" transform="rotate(20 98 70)"/><ellipse cx="60" cy="68" rx="34" ry="34" fill="' + f + '" stroke="' + d + '" stroke-width="3"/><path d="M40 100 L36 110 M60 102 L60 112 M80 100 L84 110" stroke="' + d + '" stroke-width="4" stroke-linecap="round"/>'; },
  owl: function (f, d, b) { return '<path d="M32 34 L26 12 L46 26Z M88 34 L94 12 L74 26Z" fill="' + d + '"/><ellipse cx="22" cy="72" rx="12" ry="24" fill="' + d + '" opacity=".85"/><ellipse cx="98" cy="72" rx="12" ry="24" fill="' + d + '" opacity=".85"/><ellipse cx="60" cy="64" rx="36" ry="42" fill="' + f + '" stroke="' + d + '" stroke-width="3"/><ellipse cx="60" cy="84" rx="22" ry="20" fill="' + b + '" opacity=".75"/><path d="M50 106 L46 114 M70 106 L74 114" stroke="#f5b83d" stroke-width="4" stroke-linecap="round"/>'; }
};
Art.eyeY = { blob: 58, round: 52, tall: 50, octo: 46, bug: 58, owl: 50 };

Art.monster = function (id, kind, hue, opt) {
  opt = opt || {};
  var r = Art.rng(id), boss = !!opt.boss, mood = opt.mood || 'idle';
  var hh = (hue + Math.floor(r() * 50) - 25 + 360) % 360;
  var f = 'hsl(' + hh + ',72%,' + (60 + Math.floor(r() * 8)) + '%)', d = 'hsl(' + hh + ',55%,32%)', b = 'hsl(' + hh + ',85%,84%)';
  var body = (Art.bodies[kind] || Art.bodies.blob)(f, d, b);
  var ey = Art.eyeY[kind] || 56, ne = [1, 2, 2, 2, 3][Math.floor(r() * 5)];
  if (kind === 'owl') ne = 2;
  var xs = ne === 1 ? [60] : ne === 2 ? [46, 74] : [38, 60, 82], eyes = '', i;
  for (i = 0; i < xs.length; i++) {
    var er = ne === 1 ? 13 : ne === 2 ? 10 : 8;
    if (mood === 'hit') eyes += '<path d="M' + (xs[i] - 6) + ' ' + (ey - 6) + ' L' + (xs[i] + 6) + ' ' + (ey + 6) + ' M' + (xs[i] + 6) + ' ' + (ey - 6) + ' L' + (xs[i] - 6) + ' ' + (ey + 6) + '" stroke="#2b2250" stroke-width="3.5" stroke-linecap="round"/>';
    else eyes += '<g class="blink"><circle cx="' + xs[i] + '" cy="' + ey + '" r="' + er + '" fill="#fff" stroke="#2b2250" stroke-width="2"/><circle cx="' + (xs[i] + 1) + '" cy="' + (ey + 1) + '" r="' + (er * 0.5) + '" fill="#2b2250"/><circle cx="' + (xs[i] + 3) + '" cy="' + (ey - 2) + '" r="' + (er * 0.18) + '" fill="#fff"/></g>';
    if (boss && mood !== 'hit') eyes += '<path d="M' + (xs[i] - er - 2) + ' ' + (ey - er - 2 + (i % 2 ? 0 : 5)) + ' L' + (xs[i] + er + 2) + ' ' + (ey - er - 2 + (i % 2 ? 5 : 0)) + '" stroke="#2b2250" stroke-width="4" stroke-linecap="round"/>';
  }
  var my = ey + 22, mouth;
  if (mood === 'hit') mouth = '<ellipse cx="60" cy="' + my + '" rx="6" ry="5" fill="#2b2250"/>';
  else if (boss) mouth = '<path d="M44 ' + my + ' Q60 ' + (my + 14) + ' 76 ' + my + 'Z" fill="#2b2250"/><path d="M50 ' + my + ' l3 6 l3 -6 M64 ' + my + ' l3 6 l3 -6" fill="#fff" stroke="#fff" stroke-width="1.5"/>';
  else mouth = r() < 0.5 ? '<path d="M50 ' + my + ' Q60 ' + (my + 9) + ' 70 ' + my + '" stroke="#2b2250" stroke-width="3.5" fill="none" stroke-linecap="round"/>' : '<path d="M52 ' + my + ' Q60 ' + (my + 12) + ' 68 ' + my + 'Z" fill="#2b2250"/>';
  var blush = '<circle cx="' + (xs[0] - 14) + '" cy="' + (ey + 14) + '" r="5" fill="#ff8fa8" opacity=".6"/><circle cx="' + (xs[xs.length - 1] + 14) + '" cy="' + (ey + 14) + '" r="5" fill="#ff8fa8" opacity=".6"/>';
  var extra = '';
  if (r() < 0.45 && kind !== 'bug' && kind !== 'owl') extra += '<path d="M34 34 L28 14 L46 28Z M86 34 L92 14 L74 28Z" fill="' + d + '"/>';
  if (r() < 0.4) extra += '<circle cx="' + (30 + Math.floor(r() * 12)) + '" cy="' + (72 + Math.floor(r() * 14)) + '" r="4" fill="' + b + '" opacity=".8"/><circle cx="' + (80 + Math.floor(r() * 12)) + '" cy="' + (76 + Math.floor(r() * 12)) + '" r="3" fill="' + b + '" opacity=".8"/>';
  var crown = boss ? '<path d="M38 22 L44 4 L54 16 L60 0 L66 16 L76 4 L82 22Z" fill="#ffc83d" stroke="#b5821a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="10" r="3" fill="#ff5fa2"/>' : '';
  return '<svg class="mon-svg" viewBox="-6 -6 132 132" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="116" rx="36" ry="5" fill="#000" opacity=".18"/>' + extra + body + eyes + blush + mouth + crown + '</svg>';
};

/* 몬스터를 id로 그리기. 아직 못 만난 몬스터는 그림자로 보여줘요 */
Art.monsterOf = function (stage, opt) {
  opt = opt || {};
  var w = W.world(stage.world), svg = Art.monster(stage.id, stage.mon[1], w.hue, { boss: stage.boss, mood: opt.mood });
  return opt.shadow ? svg.replace('<svg ', '<svg style="filter:brightness(0) opacity(.35)" ') : svg;
};

/* ---------- 캐릭터 ---------- */
Art.face = function (eyeY, mouthY, dark) {
  return '<g class="blink"><circle cx="46" cy="' + eyeY + '" r="5" fill="' + dark + '"/><circle cx="74" cy="' + eyeY + '" r="5" fill="' + dark + '"/><circle cx="47.5" cy="' + (eyeY - 1.5) + '" r="1.6" fill="#fff"/><circle cx="75.5" cy="' + (eyeY - 1.5) + '" r="1.6" fill="#fff"/></g>' +
    '<path d="M54 ' + mouthY + ' Q60 ' + (mouthY + 6) + ' 66 ' + mouthY + '" stroke="' + dark + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="36" cy="' + (eyeY + 9) + '" r="4.5" fill="#ff8fa8" opacity=".55"/><circle cx="84" cy="' + (eyeY + 9) + '" r="4.5" fill="#ff8fa8" opacity=".55"/>';
};
Art.pets = {
  'pet-rabbit': function () { return '<ellipse cx="44" cy="30" rx="9" ry="26" fill="#fff" stroke="#c9b8e8" stroke-width="2.5" transform="rotate(-8 44 30)"/><ellipse cx="76" cy="30" rx="9" ry="26" fill="#fff" stroke="#c9b8e8" stroke-width="2.5" transform="rotate(8 76 30)"/><ellipse cx="44" cy="32" rx="4.5" ry="18" fill="#ffc2d6" transform="rotate(-8 44 32)"/><ellipse cx="76" cy="32" rx="4.5" ry="18" fill="#ffc2d6" transform="rotate(8 76 32)"/><ellipse cx="60" cy="76" rx="36" ry="32" fill="#fff" stroke="#c9b8e8" stroke-width="2.5"/>' + Art.face(72, 88, '#3a2f66') + '<ellipse cx="60" cy="80" rx="4" ry="3" fill="#ff8fa8"/>'; },
  'pet-cat': function () { return '<path d="M26 56 L28 22 L52 44Z M94 56 L92 22 L68 44Z" fill="#f7b267" stroke="#b9722b" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 50 L33 32 L46 44Z M88 50 L87 32 L74 44Z" fill="#ffd9b0"/><ellipse cx="60" cy="76" rx="38" ry="32" fill="#f7b267" stroke="#b9722b" stroke-width="2.5"/><path d="M52 50 L54 58 M60 48 L60 57 M68 50 L66 58" stroke="#b9722b" stroke-width="3" stroke-linecap="round"/>' + Art.face(72, 88, '#3a2f66') + '<path d="M56 80 L64 80 L60 85Z" fill="#ff8fa8"/><path d="M30 82 L16 80 M30 88 L16 91 M90 82 L104 80 M90 88 L104 91" stroke="#b9722b" stroke-width="2" stroke-linecap="round"/>'; },
  'pet-bear': function () { return '<circle cx="30" cy="40" r="14" fill="#b07a4f" stroke="#7a4f2c" stroke-width="2.5"/><circle cx="90" cy="40" r="14" fill="#b07a4f" stroke="#7a4f2c" stroke-width="2.5"/><circle cx="30" cy="40" r="7" fill="#e3b88f"/><circle cx="90" cy="40" r="7" fill="#e3b88f"/><ellipse cx="60" cy="72" rx="38" ry="34" fill="#b07a4f" stroke="#7a4f2c" stroke-width="2.5"/><ellipse cx="60" cy="84" rx="16" ry="12" fill="#e3b88f"/>' + Art.face(66, 92, '#3a2f66') + '<ellipse cx="60" cy="80" rx="5" ry="3.5" fill="#3a2f66"/>'; },
  'pet-fox': function () { return '<path d="M24 62 L26 20 L54 44Z M96 62 L94 20 L66 44Z" fill="#f08a3c" stroke="#a9501a" stroke-width="2.5" stroke-linejoin="round"/><path d="M31 50 L32 32 L46 44Z M89 50 L88 32 L74 44Z" fill="#3a2f66"/><path d="M22 76 Q60 40 98 76 Q86 108 60 108 Q34 108 22 76Z" fill="#f08a3c" stroke="#a9501a" stroke-width="2.5"/><path d="M26 82 Q44 74 60 96 Q76 74 94 82 Q84 106 60 106 Q36 106 26 82Z" fill="#fff6ea"/>' + Art.face(70, 90, '#3a2f66') + '<ellipse cx="60" cy="86" rx="4.5" ry="3.5" fill="#3a2f66"/>'; },
  'pet-panda': function () { return '<circle cx="30" cy="38" r="14" fill="#2f2750"/><circle cx="90" cy="38" r="14" fill="#2f2750"/><ellipse cx="60" cy="72" rx="38" ry="34" fill="#fff" stroke="#cfc5ea" stroke-width="2.5"/><ellipse cx="45" cy="68" rx="9" ry="11" fill="#2f2750" transform="rotate(-20 45 68)"/><ellipse cx="75" cy="68" rx="9" ry="11" fill="#2f2750" transform="rotate(20 75 68)"/><circle cx="46" cy="68" r="4.5" fill="#fff"/><circle cx="74" cy="68" r="4.5" fill="#fff"/><circle cx="47" cy="68" r="2.4" fill="#2f2750"/><circle cx="73" cy="68" r="2.4" fill="#2f2750"/><ellipse cx="60" cy="82" rx="5" ry="3.5" fill="#2f2750"/><path d="M54 90 Q60 96 66 90" stroke="#2f2750" stroke-width="2.5" fill="none" stroke-linecap="round"/>'; },
  'pet-chick': function () { return '<path d="M52 34 Q48 20 56 22 Q58 12 62 22 Q70 18 66 34Z" fill="#ffc83d"/><ellipse cx="60" cy="74" rx="38" ry="36" fill="#ffd95a" stroke="#c9961a" stroke-width="2.5"/><path d="M52 80 L68 80 L60 90Z" fill="#ff9a3c" stroke="#c9641a" stroke-width="2" stroke-linejoin="round"/><g class="blink"><circle cx="45" cy="70" r="5" fill="#3a2f66"/><circle cx="75" cy="70" r="5" fill="#3a2f66"/><circle cx="46.5" cy="68.5" r="1.6" fill="#fff"/><circle cx="76.5" cy="68.5" r="1.6" fill="#fff"/></g><circle cx="34" cy="80" r="4.5" fill="#ff8fa8" opacity=".6"/><circle cx="86" cy="80" r="4.5" fill="#ff8fa8" opacity=".6"/>'; },
  'pet-uni': function () { return '<path d="M52 36 L60 2 L68 36Z" fill="#ffd95a" stroke="#c9961a" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 60 L30 28 L52 46Z M90 60 L90 28 L68 46Z" fill="#fff" stroke="#cfc5ea" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 66 Q14 90 28 104 Q22 84 34 70Z" fill="#ff7fc0"/><path d="M98 66 Q106 90 92 104 Q98 84 86 70Z" fill="#7fc7ff"/><ellipse cx="60" cy="74" rx="36" ry="32" fill="#fff" stroke="#cfc5ea" stroke-width="2.5"/><path d="M40 48 Q60 34 80 48 Q70 54 60 52 Q50 54 40 48Z" fill="#c9a3ff"/>' + Art.face(72, 88, '#3a2f66') + '<ellipse cx="60" cy="80" rx="3.5" ry="2.5" fill="#ff8fa8"/>'; }
};
Art.hats = {
  'hat-ribbon': '<path d="M70 18 L96 8 L96 34Z M70 18 L44 8 L44 34Z" transform="translate(6 6) scale(.9)" fill="#ff5fa2" stroke="#c63a7b" stroke-width="2.5" stroke-linejoin="round"/><circle cx="76" cy="22" r="6" fill="#ff8fc0" stroke="#c63a7b" stroke-width="2.5"/>',
  'hat-cap': '<path d="M30 40 Q30 6 62 6 Q92 6 92 40Z" fill="#4a8cff" stroke="#2755b8" stroke-width="2.5"/><path d="M28 40 L112 40 Q112 32 96 32 L28 34Z" fill="#2f6be0" stroke="#2755b8" stroke-width="2.5" stroke-linejoin="round"/><circle cx="62" cy="6" r="4" fill="#ffc83d"/>',
  'hat-flower': '<g transform="translate(78 14)"><circle cx="0" cy="-9" r="7" fill="#ff8fc0"/><circle cx="9" cy="-3" r="7" fill="#ff8fc0"/><circle cx="6" cy="8" r="7" fill="#ff8fc0"/><circle cx="-6" cy="8" r="7" fill="#ff8fc0"/><circle cx="-9" cy="-3" r="7" fill="#ff8fc0"/><circle cx="0" cy="0" r="6" fill="#ffd95a" stroke="#c9961a" stroke-width="1.5"/></g>',
  'hat-star': '<path d="M60 -6 L66 10 L84 11 L70 22 L75 39 L60 29 L45 39 L50 22 L36 11 L54 10Z" transform="translate(0 4)" fill="#ffc83d" stroke="#b5821a" stroke-width="2.5" stroke-linejoin="round"/>',
  'hat-top': '<rect x="38" y="-6" width="44" height="40" rx="4" fill="#2f2750" stroke="#15112e" stroke-width="2.5"/><rect x="38" y="20" width="44" height="8" fill="#ff5fa2"/><rect x="24" y="32" width="72" height="9" rx="4" fill="#2f2750" stroke="#15112e" stroke-width="2.5"/>',
  'hat-crown': '<path d="M32 36 L38 6 L50 22 L60 0 L70 22 L82 6 L88 36Z" fill="#ffc83d" stroke="#b5821a" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="14" r="3.5" fill="#ff5fa2"/><circle cx="42" cy="26" r="2.6" fill="#4a8cff"/><circle cx="78" cy="26" r="2.6" fill="#3ddcb0"/>'
};
Art.faces = {
  'face-glasses': '<circle cx="46" cy="70" r="12" fill="#cfeaff" fill-opacity=".35" stroke="#3a2f66" stroke-width="3"/><circle cx="74" cy="70" r="12" fill="#cfeaff" fill-opacity=".35" stroke="#3a2f66" stroke-width="3"/><path d="M58 70 L62 70 M34 68 L26 64 M86 68 L94 64" stroke="#3a2f66" stroke-width="3" stroke-linecap="round"/>',
  'face-shades': '<rect x="31" y="62" width="26" height="16" rx="6" fill="#241b4a"/><rect x="63" y="62" width="26" height="16" rx="6" fill="#241b4a"/><path d="M57 67 L63 67 M31 66 L24 62 M89 66 L96 62" stroke="#241b4a" stroke-width="3" stroke-linecap="round"/><path d="M36 66 L42 66 M68 66 L74 66" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>'
};
Art.sides = {
  'side-heart': '<path d="M104 56 C96 44 112 38 106 52 C110 38 126 44 104 66Z" fill="#ff5fa2" stroke="#c63a7b" stroke-width="2" stroke-linejoin="round" transform="translate(-6 -8) scale(1.1)"/><path d="M12 38 C8 32 18 28 14 36 C18 28 26 32 12 46Z" fill="#ff8fc0" transform="scale(1)"/>',
  'side-phones': '<path d="M22 70 Q22 14 60 14 Q98 14 98 70" stroke="#2f2750" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="12" y="58" width="16" height="28" rx="8" fill="#ff5fa2" stroke="#2f2750" stroke-width="3"/><rect x="92" y="58" width="16" height="28" rx="8" fill="#ff5fa2" stroke="#2f2750" stroke-width="3"/>',
  'side-mic': '<g transform="translate(88 78) rotate(25)"><rect x="-4" y="6" width="8" height="26" rx="3" fill="#2f2750"/><ellipse cx="0" cy="0" rx="10" ry="12" fill="#cfd4e8" stroke="#2f2750" stroke-width="2.5"/><path d="M-9 -3 L9 -3 M-9 3 L9 3" stroke="#2f2750" stroke-width="1.5"/></g>',
  'side-wand': '<g transform="translate(96 66) rotate(30)"><rect x="-3" y="0" width="6" height="40" rx="3" fill="#a56bff" stroke="#6a3fc4" stroke-width="2"/><path d="M0 -20 L5 -8 L18 -8 L8 0 L12 12 L0 5 L-12 12 L-8 0 L-18 -8 L-5 -8Z" fill="#ffc83d" stroke="#b5821a" stroke-width="2" stroke-linejoin="round" transform="scale(.8)"/></g>'
};

Art.avatar = function (eq, cls) {
  eq = eq || S.s.eq;
  var pet = Art.pets[eq.pet] || Art.pets['pet-rabbit'];
  return '<svg class="avatar-svg ' + (cls || '') + '" viewBox="-14 -12 148 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="116" rx="34" ry="5" fill="#000" opacity=".18"/>' +
    (eq.side === 'side-phones' ? '' : (Art.sides[eq.side] || '')) + pet() + (Art.faces[eq.face] || '') + (Art.hats[eq.hat] || '') + (eq.side === 'side-phones' ? Art.sides['side-phones'] : '') + '</svg>';
};
Art.itemIcon = function (id) {
  var it = S.item(id);
  if (!it) return '';
  if (it.type === 'bg') return '<span class="swatch" style="background:' + it.css + '"></span>';
  if (it.type === 'pet') return '<svg viewBox="0 0 120 120" class="ico" aria-hidden="true">' + Art.pets[id]() + '</svg>';
  var parts = it.type === 'hat' ? Art.hats[id] : it.type === 'face' ? Art.faces[id] : Art.sides[id];
  return '<svg viewBox="-6 -10 132 132" class="ico" aria-hidden="true">' + parts + '</svg>';
};

/* ---------- 월드 배경 ---------- */
Art.scene = function (wid) {
  var w = W.world(wid), a = w.skyA, b = w.skyB, r = Art.rng('scene' + wid), st = '', i, g = '';
  for (i = 0; i < 26; i++) st += '<circle cx="' + Math.floor(r() * 400) + '" cy="' + Math.floor(r() * 120) + '" r="' + (0.8 + r() * 1.6).toFixed(1) + '" fill="#fff" opacity="' + (0.4 + r() * 0.5).toFixed(2) + '"/>';
  var dk = 'rgba(15,10,40,.55)', dk2 = 'rgba(15,10,40,.8)';
  if (wid === 'math') g = '<path d="M0 200 L0 150 L30 150 L30 120 L40 120 L40 100 L50 120 L60 120 L60 150 L110 150 L110 130 L125 130 L125 90 L140 70 L155 90 L155 130 L170 130 L170 150 L240 150 L240 120 L250 120 L250 105 L260 120 L270 120 L270 150 L330 150 L330 130 L345 130 L345 110 L360 95 L375 110 L375 130 L400 130 L400 200Z" fill="' + dk + '"/>';
  else if (wid === 'korean') { for (i = 0; i < 9; i++) { var x = i * 48 + 10, h = 60 + Math.floor(r() * 50); g += '<path d="M' + x + ' 200 L' + (x + 22) + ' ' + (200 - h) + ' L' + (x + 44) + ' 200Z" fill="' + (i % 2 ? dk : dk2) + '"/>'; } }
  else if (wid === 'english') g = '<path d="M0 150 Q50 128 100 150 T200 150 T300 150 T400 150 L400 200 L0 200Z" fill="' + dk + '"/><path d="M0 172 Q50 152 100 172 T200 172 T300 172 T400 172 L400 200 L0 200Z" fill="' + dk2 + '"/>';
  else if (wid === 'know') g = '<circle cx="320" cy="50" r="26" fill="#ffd9a3" opacity=".9"/><ellipse cx="320" cy="50" rx="42" ry="8" fill="none" stroke="#ffd9a3" stroke-width="3" opacity=".8" transform="rotate(-20 320 50)"/><circle cx="80" cy="60" r="12" fill="#a3d9ff" opacity=".85"/><path d="M0 180 Q100 150 200 176 T400 168 L400 200 L0 200Z" fill="' + dk + '"/>';
  else { for (i = 0; i < 12; i++) { var bx = i * 34, bh = 70 + Math.floor(r() * 50); g += '<rect x="' + bx + '" y="' + (200 - bh) + '" width="28" height="' + bh + '" rx="3" fill="' + (i % 2 ? dk : dk2) + '"/><rect x="' + (bx + 4) + '" y="' + (200 - bh + 10) + '" width="20" height="4" fill="rgba(255,255,255,.18)"/>'; } }
  return '<svg class="scene" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="sk' + wid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs><rect width="400" height="200" fill="url(#sk' + wid + ')"/>' + st + g + '</svg>';
};
