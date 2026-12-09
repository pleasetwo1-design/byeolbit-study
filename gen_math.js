/* 수학 문제 생성기: G.L(1~3)에 따라 숫자와 모양이 달라져요 */
G.L = 2;
G.lv = function (a, b, c) { return G.L === 1 ? a : G.L === 2 ? b : c; };
G.coprime = function (n, d) { return G.gcd(n, d) === 1; };

G.divisor = function () {
  var n = G.pick(G.lv([12, 18, 20, 24], [24, 30, 36, 40, 42, 48], [48, 60, 72, 84, 90, 96]));
  var divs = [], non = [];
  for (var i = 1; i <= n; i++) { if (n % i === 0) divs.push(i); else if (i < n) non.push(i); }
  var c = G.pick(non);
  return G.mk('math', '약수와 배수', n + '의 약수가 <b>아닌</b> 것은?', c, G.shuffle(divs), n + '을 ' + c + '으로 나누면 나머지가 생겨서 약수가 아니에요.');
};
G.multiple = function () {
  var k = G.lv(G.rnd(2, 5), G.rnd(3, 9), G.rnd(6, 13)), i, mult = [];
  for (i = 1; i <= 9; i++) mult.push(k * i);
  var c = k * G.rnd(2, 9) + G.rnd(1, k - 1);
  return G.mk('math', '약수와 배수', k + '의 배수가 <b>아닌</b> 것은?', c, G.shuffle(mult), c + '은 ' + k + '으로 나누어떨어지지 않아요.');
};
G.gcdQ = function () {
  var g = G.pick(G.lv([2, 3], [2, 3, 4, 5, 6], [4, 6, 7, 8, 9]));
  var a = G.lv(G.rnd(2, 4), G.rnd(2, 6), G.rnd(3, 9)), b = G.lv(G.rnd(2, 4), G.rnd(2, 6), G.rnd(3, 9)), t = 0;
  while ((G.gcd(a, b) !== 1) && t++ < 60) b = G.rnd(2, 9);
  if (G.gcd(a, b) !== 1) { a = 2; b = 3; }
  var x = g * a, y = g * b;
  return G.mk('math', '최대공약수·최소공배수', x + '과 ' + y + '의 <b>최대공약수</b>는?', g, [g * 2, Math.max(1, g - 1), g + 1, Math.abs(x - y), g + 2, g * 3], '두 수를 모두 나눌 수 있는 가장 큰 수는 ' + g + '이에요.');
};
G.lcmQ = function () {
  var x = G.pick(G.lv([2, 3, 4, 5], [4, 6, 8, 9, 10, 12], [6, 8, 9, 12, 15]));
  var y = G.pick(G.lv([3, 4, 5, 6], [3, 5, 6, 8, 9, 15], [10, 14, 16, 18, 20]));
  if (x === y) y += 1;
  var l = G.lcm(x, y);
  return G.mk('math', '최대공약수·최소공배수', x + '과 ' + y + '의 <b>최소공배수</b>는?', l, [x * y === l ? l + x : x * y, l * 2, l + x, l - y > 0 ? l - y : l + y, l + y, l + x * 2], '두 수의 배수 중 처음으로 같아지는 수는 ' + l + '이에요.');
};
G.wpBus = function () {
  var x = G.pick([6, 8, 10, 12, 15]), y = G.pick([9, 10, 12, 14, 18, 20]);
  if (x === y) y += 2;
  var l = G.lcm(x, y);
  var o = G.mk('math', '최대공약수·최소공배수', '가 버스는 ' + x + '분마다, 나 버스는 ' + y + '분마다 출발해요. 두 버스가 동시에 출발한 뒤 <b>다시 동시에 출발</b>하는 것은 몇 분 뒤일까요?', l, [x * y === l ? l + x : x * y, l + x, l - x, l + y, l * 2, G.gcd(x, y)], x + '과 ' + y + '의 최소공배수가 ' + l + '이라서 ' + l + '분 뒤예요.');
  return o;
};
G.wpBus.wp = true;

G.fracAdd = function () {
  var lo = G.lv(2, 2, 4), hi = G.lv(6, 9, 12), b, d, a, c, t = 0;
  do {
    b = G.rnd(lo, hi); d = G.rnd(lo, hi);
    a = G.rnd(1, G.lv(b - 1, b - 1, 2 * b - 1)); c = G.rnd(1, d - 1); t++;
  } while ((b === d || !G.coprime(a, b) || !G.coprime(c, d)) && t < 200);
  if (b === d) { b = 3; d = 4; a = 1; c = 1; }
  var L = G.lcm(b, d), n = a * (L / b) + c * (L / d);
  var wr = [G.frac(a + c, b + d), G.frac(n + 1, L), G.frac(Math.max(1, n - 1), L), G.frac(n, L + 1), G.frac(n + 2, L), G.frac(n + 3, L)];
  return G.mk('math', '분수의 덧셈과 뺄셈', G.frac(a, b) + ' + ' + G.fr(c, d) + ' = ?', G.frac(n, L), wr, '통분해서 더해요. 공통분모는 ' + L + '이고 분자를 더하면 ' + n + '이에요.');
};
G.fracSub = function (wp) {
  var lo = G.lv(2, 2, 4), hi = G.lv(6, 9, 12), b, d, a, c, t = 0, L, ok;
  do {
    b = G.rnd(lo, hi); d = G.rnd(lo, hi);
    a = G.rnd(b + 1, 2 * b - 1); c = G.rnd(1, d - 1); t++;
    L = G.lcm(b, d); ok = b !== d && G.coprime(a, b) && G.coprime(c, d) && a * (L / b) > c * (L / d);
  } while (!ok && t < 300);
  if (!ok) { b = 2; d = 3; a = 3; c = 1; L = 6; }
  var n = a * (L / b) - c * (L / d);
  var wr = [G.frac(n + 1, L), G.frac(n + 2, L), G.frac(Math.max(1, n - 1), L), G.frac(n + 3, L), G.frac(n + 1, L + 1), G.frac(n + 4, L)];
  var q = wp ? '주스가 ' + G.frac(a, b) + 'L 있었어요. 그중 ' + G.fr(c, d) + 'L를 마셨다면 <b>남은 주스</b>는 몇 L일까요?' : G.frac(a, b) + ' − ' + G.fr(c, d) + ' = ?';
  return G.mk('math', '분수의 덧셈과 뺄셈', q, G.frac(n, L), wr, '통분해서 빼요. 공통분모 ' + L + '로 맞춘 뒤 분자끼리 빼면 ' + n + '이에요.');
};
G.wpJuice = function () { return G.fracSub(true); };
G.wpJuice.wp = true;

G.reduce = function () {
  var pairs = G.lv([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]], [[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6], [3, 8], [5, 7]], [[3, 8], [5, 7], [7, 9], [5, 12], [7, 10], [5, 8]]);
  var p = G.pick(pairs), g = G.lv(G.rnd(2, 4), G.rnd(2, 6), G.rnd(3, 9));
  var n = p[0] * g, d = p[1] * g;
  var wr = [G.fr(p[0] + 1, p[1]), G.fr(p[0], p[1] + 1), G.fr(p[1], p[0]), G.fr(p[0] + 1, p[1] + 1), G.fr(p[0] * 2, p[1] * 2), G.fr(Math.max(1, p[0] - 1), p[1])];
  return G.mk('math', '약분과 통분', G.fr(n, d) + '을 <b>기약분수</b>로 나타내면?', G.fr(p[0], p[1]), wr, '분자와 분모를 ' + g + '(최대공약수)로 나누면 ' + p[0] + '/' + p[1] + '이에요.');
};
G.common = function () {
  var b = G.pick(G.lv([2, 3, 4], [4, 6, 8, 9, 10, 12], [8, 9, 12, 15])), d = G.pick(G.lv([3, 5, 6], [3, 5, 6, 8, 9, 15], [10, 14, 16, 18]));
  if (b === d) d += 1;
  var L = G.lcm(b, d);
  return G.mk('math', '약분과 통분', G.fr(1, b) + '과 ' + G.fr(1, d) + '을 통분할 때 <b>가장 작은 공통분모</b>는?', L, [b * d === L ? L + b : b * d, L * 2, L + b, L - 1, L + d], '두 분모의 최소공배수가 가장 작은 공통분모예요.');
};

G.decMul = function () {
  var q, v, sc, a, b;
  if (G.L === 1) { a = G.rnd(2, 9); b = G.rnd(2, 5); q = G.dec(a, 1) + ' × ' + b + ' = ?'; v = a * b; sc = 1; }
  else if (G.L === 2) {
    a = G.rnd(2, 19); b = G.rnd(2, 9);
    if (G.rnd(0, 1)) { q = G.dec(a, 1) + ' × ' + b + ' = ?'; v = a * b; sc = 1; }
    else { q = G.dec(a, 1) + ' × ' + G.dec(b, 1) + ' = ?'; v = a * b; sc = 2; }
  } else { a = G.rnd(11, 99); b = G.rnd(2, 9); q = G.dec(a, 2) + ' × ' + G.dec(b, 1) + ' = ?'; v = a * b; sc = 3; }
  var cor = G.dec(v, sc);
  var wr = [G.dec(v, sc + 1), G.dec(v, Math.max(0, sc - 1)), G.dec(v + 1, sc), G.dec(v * 10, sc), G.dec(v - 1, sc), G.dec(v + 10, sc)];
  return G.mk('math', '소수의 곱셈', q, cor, wr, '자연수처럼 곱한 뒤 소수점 아래 자리 수만큼 소수점을 찍어요. 답은 ' + cor + '이에요.');
};
G.wpBottle = function () {
  var a = G.rnd(12, 29), c = G.rnd(3, 9), v = a * c, cor = G.dec(v, 1);
  return G.mk('math', '소수의 곱셈', '한 병에 물이 ' + G.dec(a, 1) + 'L 들어 있어요. ' + c + '병에 들어 있는 물은 모두 몇 L일까요?', cor, [G.dec(v, 2), G.dec(v + 1, 1), G.dec(v - 1, 1), G.dec(v * 10, 1), G.dec(v + 10, 1)], G.dec(a, 1) + ' × ' + c + ' = ' + cor + '이에요.');
};
G.wpBottle.wp = true;

G.mixed = function () {
  var a = G.rnd(3, 9), b = G.rnd(3, 9), c = G.rnd(3, 9), d = G.rnd(1, 9), q, v, exp, w, t = G.lv(0, G.rnd(0, 2), 3);
  if (t === 0) { v = a + b * c; q = a + ' + ' + b + ' × ' + c; w = [(a + b) * c, v + b, v - a]; exp = '곱셈을 먼저 계산해요. ' + b + ' × ' + c + ' = ' + (b * c) + ', 거기에 ' + a + '을 더해요.'; }
  else if (t === 1) { v = (a + b) * c; q = '(' + a + ' + ' + b + ') × ' + c; w = [a + b * c, v + c, v - b]; exp = '괄호 안을 먼저 계산해요. ' + a + ' + ' + b + ' = ' + (a + b) + ', 거기에 ' + c + '을 곱해요.'; }
  else if (t === 2) { var e = a * b; v = e + d - b; q = a + ' × ' + b + ' + ' + d + ' − ' + b; w = [a * d, v + b, v - d]; exp = '곱셈 ' + a + ' × ' + b + ' = ' + e + '을 먼저 하고, 앞에서부터 차례로 계산해요.'; }
  else { var m = G.rnd(2, 5), k = G.rnd(2, 9); v = (a + b) * c - k; q = '(' + a + ' + ' + b + ') × ' + c + ' − ' + (m * k) + ' ÷ ' + m; w = [(a + b) * c - m * k, v + k, (a + b) * c - m, v - k]; exp = '괄호 안 → 곱셈·나눗셈 → 뺄셈 순서예요. ' + (a + b) * c + ' − ' + k + ' = ' + v + '.'; }
  return G.mk('math', '자연수의 혼합 계산', q + ' = ?', v, w.concat([v + 2, v - 2, v + 1, v - 1, v + 4]), exp);
};
G.wpShop = function () {
  var p = G.pick([300, 400, 500, 600, 700]), q = G.pick([800, 1000, 1200, 1500]), m = G.rnd(2, 5), n = G.rnd(2, 4);
  var total = p * m + q * n, pay = Math.ceil(total / 1000) * 1000;
  if (pay === total) pay += 1000;
  var ch = pay - total;
  return G.mk('math', '자연수의 혼합 계산', '지우개 한 개에 ' + p + '원, 공책 한 권에 ' + q + '원이에요. 지우개 ' + m + '개와 공책 ' + n + '권을 사고 ' + pay + '원을 냈다면 <b>거스름돈</b>은 얼마일까요?', ch + '원', [(ch + 100) + '원', Math.abs(ch - 100) + '원', (ch + 200) + '원', total + '원', (ch + 300) + '원'], p + ' × ' + m + ' + ' + q + ' × ' + n + ' = ' + total + '원이고, ' + pay + ' − ' + total + ' = ' + ch + '원이에요.');
};
G.wpShop.wp = true;

G.area = function () {
  var t = G.pick(G.lv([0, 5, 2], [0, 1, 2, 3, 4], [1, 3, 4, 6]));
  var a = G.lv(G.rnd(3, 9), G.rnd(3, 12), G.rnd(8, 24)), b = G.lv(G.rnd(3, 9), G.rnd(3, 12), G.rnd(8, 24));
  var h = G.lv(G.rnd(2, 5) * 2, G.rnd(2, 10) * 2, G.rnd(4, 15) * 2), q, v, exp, w;
  if (t === 0) { v = (a + b) * 2; q = '가로 ' + a + 'cm, 세로 ' + b + 'cm인 직사각형의 <b>둘레</b>는? (cm)'; exp = '(가로 + 세로) × 2 = ' + v; w = [a * b, a + b, v + 2, v - 2]; }
  else if (t === 5) { v = a * b; q = '가로 ' + a + 'cm, 세로 ' + b + 'cm인 직사각형의 <b>넓이</b>는? (cm²)'; exp = '가로 × 세로 = ' + v; w = [(a + b) * 2, a + b, v + a, v - b]; }
  else if (t === 1) { v = a * h / 2; q = '밑변 ' + a + 'cm, 높이 ' + h + 'cm인 <b>삼각형의 넓이</b>는? (cm²)'; exp = '밑변 × 높이 ÷ 2 = ' + v; w = [a * h, v + a, v - 2, a + h]; }
  else if (t === 2) { v = a * b; q = '밑변 ' + a + 'cm, 높이 ' + b + 'cm인 <b>평행사변형의 넓이</b>는? (cm²)'; exp = '밑변 × 높이 = ' + v; w = [Math.floor(v / 2), (a + b) * 2, v + a, v - 1]; }
  else if (t === 3) { var s = a + b; v = s * h / 2; q = '윗변 ' + a + 'cm, 아랫변 ' + b + 'cm, 높이 ' + h + 'cm인 <b>사다리꼴의 넓이</b>는? (cm²)'; exp = '(윗변 + 아랫변) × 높이 ÷ 2 = ' + v; w = [s * h, v + h, a * b, v - 2]; }
  else if (t === 4) { var d2 = G.rnd(2, 8) * 2; v = a * d2 / 2; q = '두 대각선이 ' + a + 'cm, ' + d2 + 'cm인 <b>마름모의 넓이</b>는? (cm²)'; exp = '한 대각선 × 다른 대각선 ÷ 2 = ' + v; w = [a * d2, v + a, v - 1, a + d2]; }
  else { var e1 = G.rnd(4, 14), e2 = G.rnd(4, 14) * 2; var S = e1 * e2 / 2; v = e2; q = '한 대각선이 ' + e1 + 'cm이고 넓이가 ' + S + 'cm²인 마름모예요. <b>다른 대각선</b>의 길이는? (cm)'; exp = '넓이 = 두 대각선의 곱 ÷ 2 이므로 ' + S + ' × 2 ÷ ' + e1 + ' = ' + v; w = [S - e1, S / 2 | 0, v + 2, v - 2, S]; }
  return G.mk('math', '다각형의 둘레와 넓이', q, v, w.concat([v + 3, v + 1]), exp);
};
G.wpFence = function () {
  var a = G.rnd(6, 30), b = G.rnd(6, 30), v = (a + b) * 2;
  return G.mk('math', '다각형의 둘레와 넓이', '가로 ' + a + 'm, 세로 ' + b + 'm인 직사각형 모양 텃밭 둘레에 울타리를 치려고 해요. 울타리는 모두 몇 m가 필요할까요?', v, [a * b, a + b, v + 4, v - 4, v + 2], '(가로 + 세로) × 2 = ' + v + 'm예요.');
};
G.wpFence.wp = true;

G.round = function () {
  var r, cor, w, q, mode = G.pick(['반올림', '올림', '버림']), v, sc, N, place;
  var fn = { '반올림': Math.round, '올림': Math.ceil, '버림': Math.floor };
  if (G.L === 3) {
    N = G.rnd(1001, 9999); place = G.pick([10, 100]);
    r = fn[mode](N / place) * place; cor = String(r);
    w = [r + place, r - place, Math.round(N / place) * place + place, Math.ceil(N / place) * place, Math.floor(N / place) * place, r + 2 * place];
    q = N + '을 <b>' + mode + '</b>하여 ' + (place === 10 ? '십' : '백') + '의 자리까지 나타내면?';
    return G.mk('math', '올림·버림·반올림', q, cor, w, (place === 10 ? '일' : '십') + '의 자리 숫자를 보고 ' + mode + '해요. 답은 ' + cor + '이에요.');
  }
  if (G.L === 1) { v = G.rnd(101, 999); sc = 1; r = fn[mode](v / 10); q = G.dec(v, 2) + '을 <b>' + mode + '</b>하여 소수 첫째 자리까지 나타내면?'; }
  else { v = G.rnd(1001, 9999); sc = 2; r = fn[mode](v / 10); q = G.dec(v, 3) + '을 <b>' + mode + '</b>하여 소수 둘째 자리까지 나타내면?'; }
  cor = G.dec(r, sc);
  w = [G.dec(r + 1, sc), G.dec(r - 1, sc), G.dec(Math.round(v / 10), sc), G.dec(Math.floor(v / 10), sc), G.dec(Math.ceil(v / 10), sc), G.dec(r + 2, sc), G.dec(r - 2, sc), G.dec(r + 10, sc)];
  return G.mk('math', '올림·버림·반올림', q, cor, w, '바로 아래 자리 숫자를 보고 ' + mode + '해요. 답은 ' + cor + '이에요.');
};

G.avg = function () {
  var n = G.lv(3, 4, 5), s = [], sum = 0, i;
  for (i = 0; i < n; i++) { s.push(G.rnd(60, 98)); sum += s[i]; }
  var t = 0;
  while (sum % n !== 0 && t++ < 100) { sum -= s[n - 1]; s[n - 1] = G.rnd(60, 98); sum += s[n - 1]; }
  if (sum % n !== 0) { s = [80, 90, 70, 80, 85].slice(0, n); sum = s.reduce(function (x, y) { return x + y; }, 0) - (n === 5 ? 5 : n === 4 ? 0 : 0); }
  var v = sum / n;
  if (G.L === 3) {
    var last = s[n - 1], part = s.slice(0, n - 1);
    return G.mk('math', '평균', n + '과목의 평균이 ' + v + '점이에요. 네 과목이 ' + part.join(', ') + '점일 때 <b>나머지 한 과목</b>의 점수는?', last, [last + 5, last - 5, last + 10, last - 10, v, last + 3], '전체 합은 ' + v + ' × ' + n + ' = ' + (v * n) + '이고, 네 과목의 합을 빼면 ' + last + '점이에요.');
  }
  return G.mk('math', '평균', n + '과목의 점수가 ' + s.join(', ') + '점일 때 <b>평균</b>은?', v, [v + 2, v - 2, v + 5, s[0], v + 1, v - 1], '모두 더한 ' + sum + '을 ' + n + '으로 나누면 ' + v + '이에요.');
};
G.wpAvg = function () {
  var s = [], sum = 0, t = 0, i;
  do { s = []; sum = 0; for (i = 0; i < 4; i++) { s.push(G.rnd(20, 60)); sum += s[i]; } } while (sum % 4 !== 0 && t++ < 200);
  if (sum % 4 !== 0) { s = [30, 40, 50, 40]; sum = 160; }
  var v = sum / 4;
  return G.mk('math', '평균', '민지가 4일 동안 줄넘기를 ' + s.join('번, ') + '번 했어요. 하루 평균 몇 번 했을까요?', v + '번', [(v + 2) + '번', (v - 2) + '번', (v + 5) + '번', s[0] + '번', (v + 1) + '번'], '모두 더한 ' + sum + '을 4로 나누면 ' + v + '번이에요.');
};
G.wpAvg.wp = true;

/* 단원별 문제 모음 */
G.mathTopics = {
  divmul: [G.divisor, G.multiple],
  gcdlcm: [G.gcdQ, G.lcmQ, G.wpBus],
  reduce: [G.reduce, G.common],
  fracaddsub: [G.fracAdd, G.fracSub, G.wpJuice],
  decmul: [G.decMul, G.wpBottle],
  mixed: [G.mixed, G.wpShop],
  area: [G.area, G.wpFence],
  round: [G.round],
  avg: [G.avg, G.wpAvg]
};
G.fromMath = function (id, lv) {
  G.L = lv || 2;
  var list = G.mathTopics[id].filter(function (f) { return G.L > 1 || !f.wp; });
  return G.pick(list)();
};
