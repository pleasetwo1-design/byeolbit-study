/* 문장제 스테이지: 글을 읽고 식을 세워 푸는 문제 (학년마다 다른 문제, 풀이는 단계별로 보여줘요)
   2022 개정 교육과정의 '문제 해결·추론·의사소통' 역량을 겨냥한 문제예요. 모두 직접 만든 문제입니다. */
(function () {
  var T = '문장제';
  /* 보기가 모자라면 정답 숫자 근처 값으로 채워요 */
  function mk(q, ans, wrongs, exp, why) {
    ans = String(ans);
    var m = ans.match(/^(\D*)(-?[\d,]*\.?\d+)(.*)$/), seen = {}, out = [];
    seen[ans] = 1;
    wrongs.forEach(function (w) { w = String(w); if (!seen[w] && !/NaN|undefined|^-/.test(w)) { seen[w] = 1; out.push(w); } });
    if (m && !/<|\//.test(ans)) {
      var v = parseFloat(m[2].replace(/,/g, '')), isInt = v === Math.floor(v), steps = [1, -1, 2, -2, 3, 10, -10, 5];
      for (var i = 0; i < steps.length && out.length < 3; i++) {
        var x = v + (isInt ? steps[i] : steps[i] / 10); if (x <= 0) continue;
        x = Math.round(x * 100) / 100;
        var w2 = m[1] + (m[2].indexOf(',') >= 0 ? G.com(x) : x) + m[3];
        if (!seen[w2]) { seen[w2] = 1; out.push(w2); }
      }
    }
    return G.mk('math', T, q, ans, out, exp, why ? { why: why } : undefined);
  }
  function lvr(a, b, c) { return G.lv(a, b, c); }

  /* ---------- 4학년 ---------- */
  var g4 = [];
  g4.push(function () { /* 거스름돈 */
    var a = G.rnd(2, 6), p = G.pick([500, 700, 800, 1200, 1500]), b = G.rnd(2, 5), q = G.pick([300, 400, 600, 900]);
    var total = a * p + b * q, pay = Math.ceil((total + 1) / 1000) * 1000; if (pay - total > 5000) pay = total + 1000 - (total % 1000);
    var ans = pay - total;
    return mk('연필 ' + a + '자루(한 자루 ' + G.com(p) + '원)와 지우개 ' + b + '개(한 개 ' + G.com(q) + '원)를 사고 ' + G.com(pay) + '원을 냈어요. <b>거스름돈</b>은 얼마일까요?',
      G.com(ans) + '원', [G.com(total) + '원', G.com(ans + q) + '원', G.com(Math.abs(ans - p)) + '원', G.com(a * p + q) + '원'],
      '① 연필값 ' + G.com(p) + ' × ' + a + ' = ' + G.com(a * p) + '원<br>② 지우개값 ' + G.com(q) + ' × ' + b + ' = ' + G.com(b * q) + '원<br>③ 모두 ' + G.com(total) + '원<br>④ 거스름돈 ' + G.com(pay) + ' − ' + G.com(total) + ' = ' + G.com(ans) + '원');
  });
  g4.push(function () { /* 똑같이 나누고 남는 것 */
    var k = G.rnd(4, 9), per = G.rnd(5, 12), r = G.rnd(1, k - 1), n = k * per + r, who = G.pick(['사탕', '구슬', '스티커']);
    var ask = G.pick(['한 명이 받는 ' + who, '남는 ' + who]);
    var ans = ask.indexOf('남는') === 0 ? r : per;
    var nun = (who.charCodeAt(who.length - 1) - 0xAC00) % 28 ? '은' : '는';
    return mk(who + ' ' + n + '개를 ' + k + '명에게 똑같이 나누어 주려고 해요. <b>' + ask + '</b>' + nun + ' 몇 개일까요?',
      ans + '개', [per + 1, r + 1, k, Math.floor(n / (k + 1))].map(function (x) { return x + '개'; }),
      '① ' + n + ' ÷ ' + k + ' = ' + per + ' … ' + r + '<br>② 한 명이 받는 ' + who + nun + ' ' + per + '개, 남는 ' + who + nun + ' ' + r + '개예요.');
  });
  g4.push(function () { /* 시간 계산 */
    var sh = G.rnd(1, 4), sm = G.pick([10, 20, 30, 40, 50]), lh = G.rnd(1, 2), lm = G.pick([20, 30, 40, 50]);
    var t = (sh + 12) * 60 + sm + lh * 60 + lm, eh = Math.floor(t / 60) % 12 || 12, em = t % 60;
    function f(h, m) { return '오후 ' + h + '시' + (m ? ' ' + m + '분' : ''); }
    var ans = f(eh, em), wr = [f(eh, (em + 10) % 60), f(eh === 12 ? 1 : eh + 1, em), f(eh === 1 ? 12 : eh - 1, em)];
    return mk('영화가 오후 ' + sh + '시 ' + sm + '분에 시작해서 ' + lh + '시간 ' + lm + '분 동안 상영돼요. 영화가 <b>끝나는 시각</b>은?', ans, wr,
      '① ' + sh + '시 ' + sm + '분 + ' + lh + '시간 = ' + (sh + lh) + '시 ' + sm + '분<br>② 여기에 ' + lm + '분을 더하면 ' + ans.replace('오후 ', '') + (em ? '이에요.' : '예요.'));
  });
  g4.push(function () { /* 몇 배 */
    var a = G.rnd(12, 40), m = G.rnd(3, 8), add = G.rnd(5, 20);
    var ans = a * m + add;
    return mk('은우는 구슬이 ' + a + '개 있어요. 동생은 은우의 ' + m + '배보다 ' + add + '개 더 많아요. 동생의 구슬은 몇 개일까요?', ans + '개',
      [a * m - add, a * (m + add), a + m + add, a * m].map(function (x) { return x + '개'; }),
      '① 은우의 ' + m + '배: ' + a + ' × ' + m + ' = ' + a * m + '개<br>② ' + add + '개 더 많으니 ' + a * m + ' + ' + add + ' = ' + ans + '개');
  });

  /* ---------- 5학년 ---------- */
  var g5 = [];
  g5.push(function () { /* 합과 차 */
    var big = G.rnd(20, 60), small = G.rnd(8, big - 6), S = big + small, D = big - small;
    return mk('두 수의 합은 ' + S + '이고 차는 ' + D + '이에요. <b>큰 수</b>는 얼마일까요?', String(big), [String(small), String((S + D) / 2 + 1), String(S - D), String(S + D)],
      '① 큰 수 = (합 + 차) ÷ 2<br>② (' + S + ' + ' + D + ') ÷ 2 = ' + S + D === '' ? '' : '① 합과 차의 합은 큰 수의 2배예요: ' + S + ' + ' + D + ' = ' + (S + D) + '<br>② 2로 나누면 ' + (S + D) + ' ÷ 2 = ' + big);
  });
  g5.push(function () { /* 분수 사용 후 남은 양 */
    var d = G.pick([5, 6, 7, 8, 9]), n1 = G.rnd(1, d - 3), n2 = G.rnd(1, d - n1 - 1), rest = d - n1 - n2, ws = [];
    var ks = [];
    for (var k = 1; k < d; k++) if (k !== rest && k !== n1 + n2) ks.push(k);
    ks = G.shuffle(ks);
    if (n1 + n2 !== rest) ks.unshift(n1 + n2);
    ks = ks.slice(0, 3);
    ws = ks.map(function (x) { return G.fr(x, d); });
    return mk('리본 한 줄 중에서 어제 전체의 ' + G.fr(n1, d) + ' 만큼, 오늘 전체의 ' + G.fr(n2, d) + ' 만큼을 썼어요. 쓰고 남은 리본은 전체의 얼마일까요?', G.fr(rest, d), ws,
      '① 쓴 양: ' + G.fr(n1, d) + ' + ' + G.fr(n2, d) + ' = ' + G.fr(n1 + n2, d) + '<br>② 남은 양: 1 − ' + G.fr(n1 + n2, d) + ' = ' + G.fr(d, d) + ' − ' + G.fr(n1 + n2, d) + ' = ' + G.fr(rest, d));
  });
  g5.push(function () { /* 평균으로 부족한 점수 찾기 */
    var sc = [G.rnd(70, 95), G.rnd(70, 95), G.rnd(70, 95)], goal = G.rnd(82, 92), need = goal * 4 - sc[0] - sc[1] - sc[2];
    if (need < 50 || need > 100) { sc = [80, 85, 90]; goal = 86; need = 89; }
    return mk('수학 시험 점수가 ' + sc.join('점, ') + '점이에요. 네 번 시험의 <b>평균을 ' + goal + '점</b>으로 만들려면 네 번째 시험은 몇 점이어야 할까요?', need + '점',
      [goal, goal * 4, need + 4, need - 4].map(function (x) { return x + '점'; }),
      '① 평균 ' + goal + '점 × 4번 = ' + goal * 4 + '점 (네 번의 합)<br>② 지금까지 합: ' + sc.join(' + ') + ' = ' + (sc[0] + sc[1] + sc[2]) + '점<br>③ 부족한 점수: ' + goal * 4 + ' − ' + (sc[0] + sc[1] + sc[2]) + ' = ' + need + '점');
  });
  g5.push(function () { /* 소수 곱 */
    var p = G.pick([1200, 1500, 2000, 2500, 3000]), kg = G.pick([1.5, 2.5, 3.5, 0.5, 4.5]), ans = p * kg;
    return mk('사과 1kg의 값이 ' + G.com(p) + '원이에요. 사과 ' + kg + 'kg의 값은 얼마일까요?', G.com(ans) + '원',
      [G.com(p * Math.floor(kg)) + '원', G.com(p + kg * 1000) + '원', G.com(ans * 10) + '원', G.com(ans / 2) + '원'],
      '① (1kg의 값) × ' + kg + ' = ' + G.com(p) + ' × ' + kg + '<br>② ' + G.com(p) + ' × ' + kg + ' = ' + G.com(ans) + '원');
  });
  g5.push(function () { /* 직사각형 둘레와 넓이 */
    var w = G.rnd(4, 9), h = G.rnd(10, 18), per = 2 * (w + h);
    return mk('가로 ' + h + 'm, 세로 ' + w + 'm인 직사각형 밭 둘레에 울타리를 세워요. 울타리는 모두 몇 m 필요할까요?', per + 'm',
      [h * w, h + w, per + 4, per - 4].map(function (x) { return x + (x === h * w ? '㎡' : 'm'); }).map(function (x, i) { return i === 0 ? h * w + 'm' : x; }),
      '① 둘레 = (가로 + 세로) × 2<br>② (' + h + ' + ' + w + ') × 2 = ' + per + 'm');
  });

  /* ---------- 6학년 ---------- */
  var g6 = [];
  g6.push(function () { /* 비례배분 */
    var a = G.rnd(2, 5), b = G.rnd(2, 5); if (a === b) b++;
    var u = G.rnd(4, 12), tot = (a + b) * u;
    return mk('사탕 ' + tot + '개를 지민이와 서아가 ' + a + ' : ' + b + '로 나누어 가지려고 해요. 지민이는 몇 개를 가질까요?', a * u + '개',
      [b * u, a * (u + 1), tot / 2, a * b].map(function (x) { return x + '개'; }),
      '① 전체 비의 합: ' + a + ' + ' + b + ' = ' + (a + b) + '<br>② 지민이 몫: ' + tot + ' × ' + G.fr(a, a + b) + ' = ' + a * u + '개');
  });
  g6.push(function () { /* 할인율 */
    var p = G.pick([20000, 30000, 40000, 25000, 50000]), r = G.pick([10, 20, 30, 15, 25]), ans = p * (100 - r) / 100;
    return mk('정가가 ' + G.com(p) + '원인 가방을 <b>' + r + '% 할인</b>해서 팔아요. 할인된 값은 얼마일까요?', G.com(ans) + '원',
      [G.com(p * r / 100) + '원', G.com(p - r) + '원', G.com(p + p * r / 100) + '원', G.com(p * (100 - r) / 1000) + '원'],
      '① 깎아 주는 돈: ' + G.com(p) + ' × ' + r + '/100 = ' + G.com(p * r / 100) + '원<br>② 파는 값: ' + G.com(p) + ' − ' + G.com(p * r / 100) + ' = ' + G.com(ans) + '원'.replace(/(\d+)\/(\d+)/, '$1/$2'));
  });
  g6.push(function () { /* 속력 */
    var v = G.pick([40, 60, 75, 80]), t = G.pick([1.5, 2.5, 3, 4]), ans = v * t;
    return mk('시속 ' + v + 'km로 달리는 버스가 ' + t + '시간 동안 가면 모두 몇 km를 갈까요?', ans + 'km',
      [v + t, v / t, ans + v, v * Math.floor(t)].map(function (x) { return (Math.round(x * 10) / 10) + 'km'; }),
      '① 거리 = 속력 × 시간<br>② ' + v + ' × ' + t + ' = ' + ans + 'km');
  });
  g6.push(function () { /* 분수의 나눗셈 */
    var d = G.pick([3, 4, 5]), L = G.rnd(2, 4) * d / d * 2, c = G.pick([2, 3, 4]);
    var tot = c * d, ans = (tot * d) / (d * 1);
    /* 물 tot L를 1/d L짜리 컵에 나누어 담기 → tot × d 개 */
    var cups = tot * d;
    return mk('물 ' + tot + 'L를 ' + G.fr(1, d) + 'L짜리 컵에 가득 채워 나누어 담아요. 컵은 몇 개 필요할까요?', cups + '개',
      [tot + d, tot / d, cups + d, tot * (d + 1)].map(function (x) { return (Math.round(x * 100) / 100) + '개'; }),
      '① ' + tot + ' ÷ ' + G.fr(1, d) + '<br>② 나누는 수를 뒤집어 곱해요: ' + tot + ' × ' + d + ' = ' + cups + '개');
  });
  g6.push(function () { /* 원의 넓이 */
    var r = G.pick([3, 5, 10, 4]), ans = Math.round(r * r * 3.14 * 100) / 100;
    return mk('반지름이 ' + r + 'cm인 원 모양 접시의 넓이는? (원주율 3.14)', ans + '㎠',
      [r * 2 * 3.14, r * r * 3, r * 3.14, r * r * 2 * 3.14].map(function (x) { return (Math.round(x * 100) / 100) + '㎠'; }),
      '① 원의 넓이 = 반지름 × 반지름 × 원주율<br>② ' + r + ' × ' + r + ' × 3.14 = ' + ans + '㎠');
  });

  /* 합차 풀이 문자열을 안전하게 다시 정리 */
  var sumDiff = g5[0];
  g5[0] = function () {
    var big = G.rnd(20, 60), small = G.rnd(8, big - 6), S = big + small, D = big - small;
    return mk('두 수의 합은 ' + S + '이고 차는 ' + D + '이에요. <b>큰 수</b>는 얼마일까요?', String(big), [String(small), String((S + D) / 2 + 1), String(S - D), String(S + D)],
      '① 합과 차를 더하면 큰 수의 2배예요: ' + S + ' + ' + D + ' = ' + (S + D) + '<br>② 2로 나누면 ' + (S + D) + ' ÷ 2 = ' + big);
  };
  /* 직사각형: 보기 단위를 맞춰요 */
  g5[4] = function () {
    var w = G.rnd(4, 9), h = G.rnd(10, 18), per = 2 * (w + h);
    return mk('가로 ' + h + 'm, 세로 ' + w + 'm인 직사각형 밭 둘레에 울타리를 세워요. 울타리는 모두 몇 m 필요할까요?', per + 'm',
      [(h * w) + 'm', (h + w) + 'm', (per + 4) + 'm', (per - 4) + 'm'],
      '① 둘레 = (가로 + 세로) × 2<br>② (' + h + ' + ' + w + ') × 2 = ' + per + 'm');
  };

  var pool = { 4: g4, 5: g5, 6: g6 };
  G.wordProblem = function (g) { return G.pick(pool[g] || g5)(); };
  G.mathTopics.wp4 = g4; G.mathTopics.wp5 = g5; G.mathTopics.wp6 = g6;

  /* 수학 월드 맨 뒤에 문장제 스테이지를 하나 더해요 (보스 전에 만나요) */
  [4, 5, 6].forEach(function (g) {
    var w = W.byGrade[g][0], pre = g === 5 ? 'm' : 'g' + g + 'm', n = w.stages.length + 1;
    if (w.stages.some(function (s) { return s.name === T; })) return;
    w.stages.push({ id: pre + n, name: T, mon: ['문장이', 'owl'], gen: W.m('wp' + g) });
  });
})();
