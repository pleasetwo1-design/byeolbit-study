/* 4학년·6학년 수학 문제 생성기 (2022 개정 교육과정 내용 영역 기준, 문제는 모두 직접 만든 것)
   G.L(1~3)에 따라 숫자 크기와 문제 모양이 달라져요 */
G.com = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
/* 4학년은 약분을 배우기 전이라 약분하지 않은 분수(대분수)로 보여 줘요 */
G.frNR = function (n, d) {
  if (n === 0) return '0';
  if (n % d === 0) return String(n / d);
  if (n > d) return Math.floor(n / d) + G.fr(n % d, d);
  return G.fr(n, d);
};

/* ===================== 4학년 ===================== */
G.g4BigNum = function () {
  var places = [[4, '만'], [5, '십만'], [6, '백만'], [7, '천만'], [8, '억']];
  var len = G.lv(7, 9, 10), p = G.pick(places.filter(function (x) { return x[0] < len; }));
  var d = G.rnd(2, 9), digits = [], i;
  for (i = 0; i < len; i++) digits.push(i === len - 1 ? G.rnd(1, 9) : G.rnd(0, 9));
  for (i = 0; i < len; i++) if (digits[i] === d) digits[i] = (d === 9 ? 1 : d + 1); /* 같은 숫자가 두 번 나오지 않게 */
  digits[p[0]] = d;
  var n = digits.slice().reverse().join('');
  var val = d * Math.pow(10, p[0]);
  return G.mk('math', '큰 수', G.com(n) + '에서 숫자 <b>' + d + '</b>가 나타내는 값은?', G.com(val), [G.com(val * 10), G.com(val / 10), G.com(val * 100), G.com(d * 1000)], '① 오른쪽 끝(일의 자리)부터 일, 십, 백, 천, 만, 십만, 백만, 천만, 억 순서로 자리를 세요.<br>② 숫자 ' + d + '는 ' + p[1] + '의 자리에 있어요.<br>③ ' + d + '가 ' + p[1] + '의 자리에 있으면 ' + d + ' × ' + G.com(Math.pow(10, p[0])) + ' = ' + G.com(val) + '를 나타내요.<br>💡 같은 숫자도 어느 자리에 있느냐에 따라 값이 달라요.');
};
G.g4BigRead = function () {
  var eok = G.rnd(1, 9), man = G.rnd(100, 9999), il = G.lv(0, G.rnd(1, 9) * 1000, G.rnd(1, 9999));
  var n = eok * 100000000 + man * 10000 + il;
  var txt = eok + '억 ' + man + '만' + (il ? ' ' + il : '');
  return G.mk('math', '큰 수', '<b>' + txt + '</b>을 숫자로 쓰면?', G.com(n), [G.com(eok * 10000000 + man * 10000 + il), G.com(eok * 100000000 + man * 1000 + il), G.com(eok * 1000000000 + man * 10000 + il), G.com(n + 10000)], '① 억은 1 뒤에 0이 8개, 만은 0이 4개예요.<br>② ' + eok + '억 → ' + G.com(eok * 100000000) + ', ' + man + '만 → ' + G.com(man * 10000) + (il ? ', ' + il + ' → ' + G.com(il) : '') + '<br>③ 모두 더하면 ' + G.com(n) + '이에요.<br>💡 빈 자리는 0으로 채워요.');
};
G.g4Angle = function () {
  var a, b, c, v, q, exp;
  if (G.L === 1) {
    a = G.rnd(3, 12) * 5; b = G.rnd(3, 12) * 5;
    if (G.rnd(0, 1)) { v = a + b; q = a + '° + ' + b + '° = ?'; exp = '① 각도도 자연수처럼 더해요: ' + a + ' + ' + b + ' = ' + v + '<br>② 단위(°)를 꼭 붙여요. 답은 ' + v + '°예요.'; }
    else { if (a < b) { c = a; a = b; b = c; } if (a === b) a += 5; v = a - b; q = a + '° − ' + b + '° = ?'; exp = '① 각도도 자연수처럼 빼요: ' + a + ' − ' + b + ' = ' + v + '<br>② 단위(°)를 꼭 붙여요. 답은 ' + v + '°예요.'; }
  } else if (G.L === 2) {
    a = G.rnd(30, 90); b = G.rnd(20, 150 - a); v = 180 - a - b;
    q = '삼각형의 두 각이 ' + a + '°, ' + b + '°예요. <b>나머지 한 각</b>은?'; exp = '① 삼각형 세 각의 합은 항상 180°예요.<br>② 알고 있는 두 각의 합: ' + a + ' + ' + b + ' = ' + (a + b) + '<br>③ 나머지 한 각 = 180 − ' + (a + b) + ' = ' + v + '°예요.';
  } else {
    a = G.rnd(60, 120); b = G.rnd(60, 120); c = G.rnd(50, 110); v = 360 - a - b - c;
    if (v <= 20) { c -= 40; v += 40; }
    q = '사각형의 세 각이 ' + a + '°, ' + b + '°, ' + c + '°예요. <b>나머지 한 각</b>은?'; exp = '① 사각형 네 각의 합은 항상 360°예요.<br>② 알고 있는 세 각의 합: ' + a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + '<br>③ 나머지 한 각 = 360 − ' + (a + b + c) + ' = ' + v + '°예요.';
  }
  return G.mk('math', '각도', q, v + '°', [(v + 10) + '°', Math.abs(v - 10) + '°', (180 - v > 0 ? 180 - v : v + 20) + '°', (v + 5) + '°', (v + 20) + '°'], exp);
};
G.g4MulDiv = function () {
  var a, b, v;
  if (G.L === 1) {
    a = G.rnd(101, 499); b = G.rnd(2, 9) * 10; v = a * b;
    return G.mk('math', '곱셈과 나눗셈', a + ' × ' + b + ' = ?', G.com(v), [G.com(a * b / 10), G.com(v + 10), G.com(v - b), G.com(v + a)], '① 끝의 0을 떼고 계산해요: ' + a + ' × ' + (b / 10) + ' = ' + G.com(a * b / 10) + '<br>② 떼어 둔 0을 다시 붙여요: ' + G.com(a * b / 10) + ' → ' + G.com(v) + '<br>💡 ' + b + ' = ' + (b / 10) + ' × 10 이라서 곱한 값에 10배를 해 주는 거예요.');
  }
  if (G.L === 2) {
    a = G.rnd(120, 789); b = G.rnd(12, 48); v = a * b;
    return G.mk('math', '곱셈과 나눗셈', a + ' × ' + b + ' = ?', G.com(v), [G.com(v + 10), G.com(v - 10), G.com(v + a), G.com(v - a), G.com(v + 100)], '① ' + b + '을 일의 자리와 나머지로 나눠 곱해요.<br>② ' + a + ' × ' + (b % 10) + ' = ' + G.com(a * (b % 10)) + ', ' + a + ' × ' + (b - b % 10) + ' = ' + G.com(a * (b - b % 10)) + '<br>③ 두 값을 더해요: ' + G.com(a * (b % 10)) + ' + ' + G.com(a * (b - b % 10)) + ' = ' + G.com(v) + '이에요.<br>💡 어림: ' + a + '을 약 ' + (Math.round(a / 100) * 100) + ', ' + b + '를 약 ' + (Math.round(b / 10) * 10) + '으로 보면 ' + G.com(Math.round(a / 100) * 100 * Math.round(b / 10) * 10) + ' 정도예요.');
  }
  b = G.rnd(12, 39); var qt = G.rnd(11, 29), r = G.rnd(1, b - 1); a = b * qt + r;
  var cor = '몫 ' + qt + ', 나머지 ' + r;
  return G.mk('math', '곱셈과 나눗셈', a + ' ÷ ' + b + '의 몫과 나머지는?', cor, ['몫 ' + (qt + 1) + ', 나머지 ' + r, '몫 ' + qt + ', 나머지 ' + (r + 1 < b ? r + 1 : r - 1), '몫 ' + (qt - 1) + ', 나머지 ' + (r + b), '몫 ' + (qt + 1) + ', 나머지 ' + Math.max(0, r - 1)], '① ' + b + '에 몫을 곱해 ' + a + '에 가장 가깝지만 넘지 않는 수를 찾아요: ' + b + ' × ' + qt + ' = ' + (b * qt) + '<br>② 나머지 = ' + a + ' − ' + (b * qt) + ' = ' + r + '<br>③ 확인: ' + b + ' × ' + qt + ' + ' + r + ' = ' + a + ' ✔<br>💡 나머지는 나누는 수 ' + b + '보다 작아야 해요.');
};
G.g4WpMul = function () {
  var p = G.rnd(12, 48) * 10, n = G.rnd(12, 35), v = p * n;
  return G.mk('math', '곱셈과 나눗셈', '한 개에 ' + p + '원인 사탕을 ' + n + '개 샀어요. 모두 얼마일까요?', G.com(v) + '원', [G.com(v + 100) + '원', G.com(v - 100) + '원', G.com(p * (n + 1)) + '원', G.com(p * (n - 1)) + '원'], '① (한 개의 값) × (개수)로 구해요: ' + p + ' × ' + n + '<br>② ' + p + ' × ' + n + ' = ' + G.com(v) + '<br>③ 답은 ' + G.com(v) + '원이에요.');
};
G.g4WpMul.wp = true;
G.g4Frac = function () {
  var d = G.pick(G.lv([5, 6, 7, 8], [6, 7, 8, 9, 10, 12], [7, 8, 9, 11, 12])), a, b, n, q, exp;
  if (G.L === 1) {
    a = G.rnd(1, d - 2); b = G.rnd(1, d - 1 - a); n = a + b;
    q = G.fr(a, d) + ' + ' + G.fr(b, d) + ' = ?'; exp = '① 분모가 같으면 분모는 그대로 두고 분자끼리 더해요.<br>② ' + a + ' + ' + b + ' = ' + n + '이라서 ' + n + '/' + d + '이에요.<br>💡 분모끼리 더하지 않도록 조심해요.';
  } else if (G.L === 2) {
    a = G.rnd(2, d - 1); b = G.rnd(1, a - 1); n = a - b;
    if (G.rnd(0, 1)) { q = G.fr(a, d) + ' − ' + G.fr(b, d) + ' = ?'; exp = '① 분모가 같으면 분모는 그대로 두고 분자끼리 빼요.<br>② ' + a + ' − ' + b + ' = ' + n + '이라서 ' + n + '/' + d + '이에요.'; }
    else { a = G.rnd(2, d - 1); b = G.rnd(d - a + 1, d - 1); n = a + b; q = G.fr(a, d) + ' + ' + G.fr(b, d) + ' = ?'; exp = '① 분자끼리 더해요: ' + a + ' + ' + b + ' = ' + n + ' → ' + n + '/' + d + '<br>② 분자가 분모 ' + d + '보다 크거나 같은 가분수예요. ' + n + ' ÷ ' + d + ' = ' + Math.floor(n / d) + ' … ' + (n % d) + '<br>③ 자연수 ' + Math.floor(n / d) + '과 진분수 ' + (n % d) + '/' + d + '로 나타내면 대분수가 돼요.'; }
  } else {
    var w1 = G.rnd(2, 5), w2 = G.rnd(1, w1 - 1), f1 = G.rnd(1, d - 1), f2 = G.rnd(1, d - 1);
    a = w1 * d + f1; b = w2 * d + f2; n = a - b;
    q = w1 + G.fr(f1, d) + ' − ' + w2 + G.fr(f2, d) + ' = ?'; exp = '① 대분수를 가분수로 바꿔요: ' + w1 + '와 ' + f1 + '/' + d + ' → ' + a + '/' + d + ', ' + w2 + '와 ' + f2 + '/' + d + ' → ' + b + '/' + d + '<br>② 분자끼리 빼요: ' + a + ' − ' + b + ' = ' + n + ' → ' + n + '/' + d + '<br>③ 다시 대분수나 진분수로 고쳐 써요.<br>💡 (자연수 × 분모 + 분자)가 가분수의 분자예요.';
  }
  return G.mk('math', '분수의 덧셈과 뺄셈', q, G.frNR(n, d), [G.frNR(n + 1, d), G.frNR(Math.max(1, n - 1), d), G.frNR(n, d * 2), G.frNR(n + d, d), G.frNR(n + 2, d)], exp);
};
G.g4Dec = function () {
  var a, b, v, op = G.rnd(0, 1), sc = G.lv(1, 2, 2);
  a = G.lv(G.rnd(12, 89), G.rnd(105, 899), G.rnd(1005, 4999)); b = G.lv(G.rnd(11, 59), G.rnd(101, 599), G.rnd(105, 999));
  if (op && a < b) { var t = a; a = b; b = t; }
  if (op && a === b) a += G.rnd(3, 9);
  v = op ? a - b : a + b;
  var cor = G.dec(v, sc);
  return G.mk('math', '소수의 덧셈과 뺄셈', G.dec(a, sc) + (op ? ' − ' : ' + ') + G.dec(b, sc) + ' = ?', cor, [G.dec(v + 10, sc), G.dec(v > 1 ? v - 1 : v + 2, sc), G.dec(v, sc + 1), G.dec(v + 1, sc), G.dec(v * 10, sc)], '① 소수점의 위치를 세로로 맞춰 써요. 자릿수가 모자라면 0을 채워요.<br>② 자연수처럼 ' + (op ? '빼요' : '더해요') + ': ' + a + ' ' + (op ? '−' : '+') + ' ' + b + ' = ' + v + ' (소수점은 잠시 잊어요)<br>③ 맞춰 둔 자리에 소수점을 찍으면 ' + cor + '이에요.<br>💡 소수점끼리 줄을 맞추는 것이 가장 중요해요.');
};
G.g4Poly = function () {
  var names = { 4: '사각형', 5: '오각형', 6: '육각형', 7: '칠각형', 8: '팔각형', 9: '구각형', 10: '십각형' };
  var n = G.rnd(4, G.lv(6, 8, 10)), k = G.L === 1 ? 0 : G.rnd(0, 2), v;
  if (k === 0) { var s = G.rnd(3, 15); v = s * n; return G.mk('math', '다각형', '한 변이 ' + s + 'cm인 <b>정' + names[n] + '</b>의 둘레는?', v + 'cm', [(s * (n - 1)) + 'cm', (s * (n + 1)) + 'cm', (s + n) + 'cm', (s * 4) + 'cm'], '① 정다각형은 변의 길이가 모두 같아요.<br>② 변이 ' + n + '개이니 둘레 = (한 변) × (변의 수) = ' + s + ' × ' + n + ' = ' + v + 'cm예요.'); }
  if (k === 1) { v = n * (n - 3) / 2; return G.mk('math', '다각형', '<b>' + names[n] + '</b>의 대각선은 모두 몇 개일까요?', v + '개', [(v + 1) + '개', (n) + '개', (n * (n - 3)) + '개', Math.max(1, v - 1) + '개'], '① 한 꼭짓점에서 자기 자신과 이웃한 두 꼭짓점을 빼고 ' + (n - 3) + '개를 그을 수 있어요.<br>② 꼭짓점이 ' + n + '개이니 ' + n + ' × ' + (n - 3) + ' = ' + (n * (n - 3)) + '개인데, 같은 선을 두 번씩 센 거예요.<br>③ 2로 나누면 ' + (n * (n - 3)) + ' ÷ 2 = ' + v + '개예요.'); }
  v = (n - 2) * 180;
  return G.mk('math', '다각형', '<b>' + names[n] + '</b>의 모든 각의 크기의 합은?', v + '°', [(v + 180) + '°', (v - 180) + '°', (n * 180) + '°', '360°'], '① 한 꼭짓점에서 대각선을 그으면 ' + names[n] + '을 삼각형 ' + (n - 2) + '개로 나눌 수 있어요.<br>② 삼각형 한 개의 세 각의 합은 180°예요.<br>③ 180 × ' + (n - 2) + ' = ' + v + '°예요.');
};
G.g4Pattern = function () {
  var a = G.rnd(2, 30), d = G.rnd(2, G.lv(9, 15, 25)), seq = [], i, v;
  if (G.L === 3 && G.rnd(0, 1)) { a = G.rnd(1, 5); d = G.rnd(2, 3); for (i = 0; i < 5; i++) seq.push(a * Math.pow(d, i)); v = a * Math.pow(d, 5); return G.mk('math', '규칙 찾기', seq.join(', ') + ', <b>?</b>', v, [v + d, v - a, seq[4] + d, v * 2], '① 이웃한 두 수를 비교해요: ' + seq[0] + ' → ' + seq[1] + ' → ' + seq[2] + '<br>② 매번 ' + d + '배가 되니 곱하는 규칙이에요.<br>③ 마지막 수에 ' + d + '을 곱해요: ' + seq[4] + ' × ' + d + ' = ' + v + '이에요.'); }
  var down = G.L > 1 && G.rnd(0, 1); if (down) a = d * 6 + G.rnd(5, 40);
  for (i = 0; i < 5; i++) seq.push(down ? a - d * i : a + d * i);
  v = down ? a - d * 5 : a + d * 5;
  return G.mk('math', '규칙 찾기', seq.join(', ') + ', <b>?</b>', v, [v + 1, v - 1, down ? v - d : v + d, down ? v + d * 2 : v - d * 2], '① 이웃한 두 수의 차를 구해요: ' + Math.max(seq[0], seq[1]) + ' − ' + Math.min(seq[0], seq[1]) + ' = ' + d + '<br>② 계속 ' + d + '씩 ' + (down ? '작아지는' : '커지는') + ' 규칙이에요.<br>③ 마지막 수 ' + seq[seq.length - 1] + (down ? ' − ' : ' + ') + d + ' = ' + v + '이에요.');
};
G.g4Graph = function () {
  var names = ['봄', '여름', '가을', '겨울'], unit = G.lv(1, 2, 5), vals = names.map(function () { return G.rnd(2, 9) * unit; });
  var mx = 0, i; for (i = 1; i < 4; i++) if (vals[i] > vals[mx]) mx = i;
  for (i = 0; i < 4; i++) if (i !== mx && vals[i] === vals[mx]) vals[i] -= unit;
  var mn = 0; for (i = 1; i < 4; i++) if (vals[i] < vals[mn]) mn = i;
  var tbl = '<div class="sub">좋아하는 계절 조사: ' + names.map(function (n, j) { return n + ' ' + vals[j] + '명'; }).join(', ') + '</div>';
  if (G.L === 1) return G.mk('math', '막대그래프', '막대그래프로 나타내면 <b>가장 긴 막대</b>는 어느 계절일까요?' + tbl, names[mx], names.filter(function (_, j) { return j !== mx; }), '① 막대가 길수록 값이 커요.<br>② 가장 많은 사람이 고른 ' + names[mx] + '(' + vals[mx] + '명)의 막대가 가장 길어요.<br>💡 표의 숫자를 모두 비교해 가장 큰 수를 찾아요.');
  var dif = vals[mx] - vals[mn];
  return G.mk('math', '막대그래프', '가장 많은 계절과 가장 적은 계절의 <b>차이</b>는 몇 명일까요?' + tbl, dif + '명', [(dif + unit) + '명', Math.max(1, dif - unit) + '명', vals[mx] + '명', (vals[mx] + vals[mn]) + '명'], '① 가장 많은 쪽: ' + names[mx] + ' ' + vals[mx] + '명, 가장 적은 쪽: ' + names[mn] + ' ' + vals[mn] + '명<br>② 차이는 큰 수에서 작은 수를 빼요: ' + vals[mx] + ' − ' + vals[mn] + ' = ' + dif + '<br>③ 답은 ' + dif + '명이에요.');
};

/* ===================== 6학년 ===================== */
G.g6FracDiv = function () {
  var a, b, c, d, n, m, q, exp;
  if (G.L === 1) {
    c = G.rnd(2, 5); b = G.rnd(2, 9); a = c * G.rnd(1, Math.max(1, Math.floor((b - 1) / c))); if (a >= b) b = a + 1;
    n = a; m = b * c; q = G.fr(a, b) + ' ÷ ' + c + ' = ?'; exp = '① (분수) ÷ (자연수)는 분모에 자연수를 곱해요: ' + a + '/' + b + ' ÷ ' + c + ' = ' + a + '/(' + b + ' × ' + c + ') = ' + a + '/' + (b * c) + '<br>② 분자와 분모를 나눌 수 있으면 약분해서 기약분수로 나타내요.';
  } else {
    b = G.rnd(2, 9); a = G.rnd(1, b - 1); while (G.gcd(a, b) !== 1) a = G.rnd(1, b - 1);
    d = G.rnd(2, 9); c = G.rnd(1, d - 1); while (G.gcd(c, d) !== 1) c = G.rnd(1, d - 1);
    if (G.L === 3) a = a + b * G.rnd(1, 2);
    n = a * d; m = b * c; q = G.frac(a, b) + ' ÷ ' + G.fr(c, d) + ' = ?'; exp = '① 나눗셈은 나누는 분수의 분모와 분자를 뒤집어 곱셈으로 바꿔요.<br>② ' + a + '/' + b + ' ÷ ' + c + '/' + d + ' = ' + a + '/' + b + ' × ' + d + '/' + c + ' = ' + n + '/' + m + '<br>③ 약분하고, 가분수는 대분수로 고쳐 나타내요.<br>💡 뒤집는 건 나누는 수(뒤쪽)예요.';
  }
  return G.mk('math', '분수의 나눗셈', q, G.frac(n, m), [G.frac(n + 1, m), G.frac(m, n), G.frac(n, m + 1), G.frac(n * 2, m), G.frac(n + m, m)], exp);
};
G.g6DecDiv = function () {
  var ans, dv, q, sa, sd, a;
  if (G.L === 1) { ans = G.rnd(11, 49); dv = G.rnd(2, 9); a = ans * dv; q = G.dec(a, 1) + ' ÷ ' + dv + ' = ?'; sa = 1; }
  else if (G.L === 2) { ans = G.rnd(2, 12); dv = G.rnd(2, 9); a = ans * dv; q = G.dec(a, 1) + ' ÷ ' + G.dec(dv, 1) + ' = ?'; sa = 0; }
  else { ans = G.rnd(11, 39); dv = G.rnd(11, 25); a = ans * dv; q = G.dec(a, 2) + ' ÷ ' + G.dec(dv, 1) + ' = ?'; sa = 1; }
  var cor = G.dec(ans, sa);
  return G.mk('math', '소수의 나눗셈', q, cor, [G.dec(ans, sa + 1), G.dec(ans * 10, sa), G.dec(ans + 1, sa), G.dec(ans, Math.max(0, sa - 1)) === cor ? G.dec(ans + 2, sa) : G.dec(ans, Math.max(0, sa - 1))], '① 나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 오른쪽으로 옮겨요.<br>② 옮긴 뒤 자연수처럼 나눠요. 몫의 소수점은 옮긴 나누어지는 수의 소수점 위치에 맞춰 찍어요.<br>③ 계산하면 ' + cor + '이에요.<br>💡 어림해서 몫의 크기가 맞는지 확인해 보세요.');
};
G.g6Prism = function () {
  var names = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각', 7: '칠각', 8: '팔각' };
  var n = G.rnd(3, G.lv(5, 7, 8)), pyr = G.rnd(0, 1), k = G.rnd(0, 2), v, what = ['면은', '꼭짓점은', '모서리는'][k], exp;
  if (!pyr) { v = [n + 2, 2 * n, 3 * n][k]; exp = '① ' + n + '각기둥은 밑면이 ' + n + '각형 2개예요.<br>② 면 ' + (n + 2) + '개(밑면 2 + 옆면 ' + n + '), 꼭짓점 ' + (2 * n) + '개(' + n + ' × 2), 모서리 ' + (3 * n) + '개(' + n + ' × 3)예요.'; }
  else { v = [n + 1, n + 1, 2 * n][k]; exp = '① ' + n + '각뿔은 밑면이 ' + n + '각형 1개이고 꼭대기에 뾰족한 점이 하나 있어요.<br>② 면 ' + (n + 1) + '개(밑면 1 + 옆면 ' + n + '), 꼭짓점 ' + (n + 1) + '개(밑면 ' + n + ' + 꼭대기 1), 모서리 ' + (2 * n) + '개(' + n + ' × 2)예요.'; }
  return G.mk('math', '각기둥과 각뿔', '<b>' + names[n] + (pyr ? '뿔' : '기둥') + '</b>의 ' + what + ' 몇 개일까요?', v + '개', [(v + 1) + '개', (v - 1) + '개', (v + n) + '개', (n) + '개', (v + 2) + '개'], exp);
};
G.g6Ratio = function () {
  var k = G.L === 1 ? 0 : G.rnd(0, 2), v;
  if (k === 0) { var base = G.pick([20, 25, 50]), p = G.rnd(1, base - 1); v = p * 100 / base; return G.mk('math', '비와 비율', base + '명 중 ' + p + '명이 안경을 썼어요. 안경 쓴 학생의 비율을 <b>백분율</b>로 나타내면?', v + '%', [(v + 5) + '%', Math.abs(v - 5) + '%', p + '%', (base - p) + '%', (v * 2) + '%'], '① 비율 = (비교하는 양) ÷ (기준량)이고, 백분율은 비율에 100을 곱해요.<br>② 비교하는 양은 ' + p + '명, 기준량은 ' + base + '명이에요.<br>③ ' + p + ' ÷ ' + base + ' × 100 = ' + v + '%예요.'); }
  if (k === 1) { var price = G.rnd(2, 20) * 1000, dc = G.pick([10, 20, 25, 30, 40]); v = price * (100 - dc) / 100; return G.mk('math', '비와 비율', G.com(price) + '원짜리 물건을 <b>' + dc + '% 할인</b>해서 사면 얼마를 내야 할까요?', G.com(v) + '원', [G.com(price * dc / 100) + '원', G.com(price - dc * 10) + '원', G.com(v + 1000) + '원', G.com(v - 500) + '원'], '① 할인 금액을 구해요: ' + G.com(price) + ' × ' + dc + '/100 = ' + G.com(price * dc / 100) + '원<br>② 내야 할 돈 = 원래 값 − 할인 금액: ' + G.com(price) + ' − ' + G.com(price * dc / 100) + ' = ' + G.com(v) + '원이에요.<br>💡 할인 금액이 답이 아니에요. 문제가 “내야 할 돈”을 물었는지 확인해요.'); }
  var a = G.rnd(1, 9), b = G.rnd(2, 10); while (a === b) b = G.rnd(2, 10);
  return G.mk('math', '비와 비율', '비 <b>' + a + ' : ' + b + '</b>에서 기준량은?', b, [a, a + b, a * b, Math.abs(b - a), b + 1, b * 2, a + 2], '① 비 ' + a + ' : ' + b + '는 "' + a + '의 ' + b + '에 대한 비"라고 읽어요.<br>② “~에 대한”의 앞쪽 수가 비교하는 양(' + a + '), 뒤쪽 수가 기준량(' + b + ')이에요.<br>③ 그래서 기준량은 ' + b + '이에요.');
};
G.g6Prop = function () {
  if (G.L === 1 || G.rnd(0, 1)) {
    var a = G.rnd(1, 9), b = G.rnd(2, 9); while (a === b) b = G.rnd(2, 9); var m = G.rnd(2, G.lv(5, 9, 12)), c = a * m, x = b * m;
    return G.mk('math', '비례식과 비례배분', a + ' : ' + b + ' = ' + c + ' : <b>□</b>  □ 안의 수는?', x, [x + 1, x - 1, c + b, b * a, x + m], '① 비례식에서 바깥쪽 두 수(외항)의 곱과 안쪽 두 수(내항)의 곱은 같아요.<br>② 외항: ' + a + ', □ / 내항: ' + b + ', ' + c + '<br>③ ' + a + ' × □ = ' + b + ' × ' + c + ' = ' + (b * c) + ' → □ = ' + (b * c) + ' ÷ ' + a + ' = ' + x + '이에요.');
  }
  var p = G.rnd(1, 5), q = G.rnd(1, 5); while (p === q || G.gcd(p, q) !== 1) q = G.rnd(1, 5);
  var unit = G.rnd(2, 9) * 10, total = (p + q) * unit, v = p * unit;
  return G.mk('math', '비례식과 비례배분', '구슬 ' + total + '개를 형과 동생이 <b>' + p + ' : ' + q + '</b>로 나누면 형은 몇 개를 가질까요?', v + '개', [q * unit + '개', (total / 2) + '개', (v + unit) + '개', (p * 10) + '개'], '① 전체를 ' + p + ' : ' + q + '로 나누면 전체는 ' + (p + q) + '묶음이에요.<br>② 형의 몫 = 전체 × ' + p + '/' + (p + q) + ' = ' + total + ' × ' + p + '/' + (p + q) + '<br>③ ' + total + ' ÷ ' + (p + q) + ' = ' + unit + ', ' + unit + ' × ' + p + ' = ' + v + '개예요.');
};
G.g6Circle = function () {
  var r = G.rnd(2, G.lv(6, 10, 15)), k = G.rnd(0, 1), v;
  if (k === 0) { v = G.dec(2 * r * 314, 2); return G.mk('math', '원의 넓이', '반지름이 ' + r + 'cm인 원의 <b>원주</b>는? (원주율 3.14)', v + 'cm', [G.dec(r * 314, 2) + 'cm', G.dec(r * r * 314, 2) + 'cm', G.dec(2 * r * 314 + 314, 2) + 'cm', (2 * r * 3) + 'cm'], '① 원주(원의 둘레) = 지름 × 원주율이에요.<br>② 지름 = 반지름 × 2 = ' + r + ' × 2 = ' + (2 * r) + 'cm<br>③ ' + (2 * r) + ' × 3.14 = ' + v + 'cm예요.<br>💡 반지름 ' + r + '을 그대로 곱하면 반쪽만 구한 거예요.'); }
  v = G.dec(r * r * 314, 2);
  return G.mk('math', '원의 넓이', '반지름이 ' + r + 'cm인 원의 <b>넓이</b>는? (원주율 3.14)', v + 'cm²', [G.dec(2 * r * 314, 2) + 'cm²', G.dec(4 * r * r * 314, 2) + 'cm²', G.dec(r * 314, 2) + 'cm²', G.dec((r * r + 1) * 314, 2) + 'cm²'], '① 원의 넓이 = 반지름 × 반지름 × 원주율이에요.<br>② ' + r + ' × ' + r + ' = ' + (r * r) + '<br>③ ' + (r * r) + ' × 3.14 = ' + v + 'cm²예요.<br>💡 지름이 아니라 반지름을 써야 해요. 단위는 cm²예요.');
};
G.g6Volume = function () {
  var a = G.rnd(2, 9), b = G.rnd(2, 9), c = G.rnd(2, 9), v;
  if (G.L === 1) { v = a * b * c; return G.mk('math', '직육면체의 부피와 겉넓이', '가로 ' + a + 'cm, 세로 ' + b + 'cm, 높이 ' + c + 'cm인 직육면체의 <b>부피</b>는?', v + 'cm³', [(a * b + c) + 'cm³', (2 * (a * b + b * c + c * a)) + 'cm³', (v + a) + 'cm³', ((a + b + c) * 4) + 'cm³'], '① 직육면체의 부피 = 가로 × 세로 × 높이예요.<br>② ' + a + ' × ' + b + ' × ' + c + ' = ' + (a * b) + ' × ' + c + ' = ' + v + '<br>③ 단위는 cm³(세제곱센티미터)예요.'); }
  if (G.L === 2 && G.rnd(0, 1)) { v = 6 * a * a; return G.mk('math', '직육면체의 부피와 겉넓이', '한 모서리가 ' + a + 'cm인 정육면체의 <b>겉넓이</b>는?', v + 'cm²', [(a * a * a) + 'cm²', (4 * a * a) + 'cm²', (a * a) + 'cm²', (12 * a) + 'cm²'], '① 정육면체는 모든 면이 같은 정사각형이고 면이 6개예요.<br>② 한 면의 넓이: ' + a + ' × ' + a + ' = ' + (a * a) + '<br>③ ' + (a * a) + ' × 6 = ' + v + 'cm²예요.'); }
  v = 2 * (a * b + b * c + c * a);
  return G.mk('math', '직육면체의 부피와 겉넓이', '가로 ' + a + 'cm, 세로 ' + b + 'cm, 높이 ' + c + 'cm인 직육면체의 <b>겉넓이</b>는?', v + 'cm²', [(a * b * c) + 'cm²', (a * b + b * c + c * a) + 'cm²', (v + 2 * a * b) + 'cm²', (v - 2 * c * a) + 'cm²', (v + 2) + 'cm²', (v + 10) + 'cm²'], '① 직육면체는 서로 마주 보는 면이 같은 모양으로 2개씩, 모두 6개예요.<br>② 세 종류 면의 넓이: ' + a + '×' + b + ' = ' + (a * b) + ', ' + b + '×' + c + ' = ' + (b * c) + ', ' + c + '×' + a + ' = ' + (c * a) + '<br>③ 겉넓이 = (' + (a * b) + ' + ' + (b * c) + ' + ' + (c * a) + ') × 2 = ' + v + 'cm²예요.');
};
G.g6WpRatio = function () {
  var sec = G.rnd(2, 6), dist = G.rnd(3, 9) * 10, t = G.rnd(2, 5) * sec, v = dist * t / sec;
  return G.mk('math', '비례식과 비례배분', '장난감 자동차가 ' + sec + '초에 ' + dist + 'cm를 가요. 같은 빠르기로 ' + t + '초 동안 가면 몇 cm를 갈까요?', v + 'cm', [(v + dist) + 'cm', (v - dist) + 'cm', (dist * t) + 'cm', (dist + t) + 'cm'], '① 같은 빠르기이니 시간과 거리의 비가 같아요: ' + sec + ' : ' + dist + ' = ' + t + ' : □<br>② 외항의 곱 = 내항의 곱: ' + sec + ' × □ = ' + dist + ' × ' + t + ' = ' + (dist * t) + '<br>③ □ = ' + (dist * t) + ' ÷ ' + sec + ' = ' + v + 'cm예요.');
};
G.g6WpRatio.wp = true;

G.mathTopics.g4big = [G.g4BigNum, G.g4BigRead];
G.mathTopics.g4angle = [G.g4Angle];
G.mathTopics.g4muldiv = [G.g4MulDiv, G.g4WpMul];
G.mathTopics.g4frac = [G.g4Frac];
G.mathTopics.g4dec = [G.g4Dec];
G.mathTopics.g4poly = [G.g4Poly];
G.mathTopics.g4pattern = [G.g4Pattern];
G.mathTopics.g4graph = [G.g4Graph];
G.mathTopics.g6fracdiv = [G.g6FracDiv];
G.mathTopics.g6decdiv = [G.g6DecDiv];
G.mathTopics.g6prism = [G.g6Prism];
G.mathTopics.g6ratio = [G.g6Ratio];
G.mathTopics.g6prop = [G.g6Prop, G.g6WpRatio];
G.mathTopics.g6circle = [G.g6Circle];
G.mathTopics.g6volume = [G.g6Volume];
