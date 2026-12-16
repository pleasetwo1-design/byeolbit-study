/* 개념 카드(스테이지 시작 전 핵심 정리)와 기초·심화 이어가기 */
(function () {
  var f = function (n, d) { return G.fr(n, d); };
  var C = {
    4: {
      '큰 수': '일, 십, 백, 천이 10개 모이면 한 칸 위로 올라가요. 만 · 억은 네 자리마다 이름이 바뀌어요. 숫자가 있는 <b>자리</b>가 그 숫자의 값을 정해요.',
      '각도': '직각은 90°예요. 삼각형의 세 각을 더하면 180°, 사각형의 네 각을 더하면 360°예요.',
      '곱셈과 나눗셈': '세 자리 수 × 두 자리 수는 <b>일의 자리 → 십의 자리</b> 순서로 곱해 더해요. 나눗셈은 <b>나누는 수 × 몫 + 나머지 = 나누어지는 수</b>로 확인해요.',
      '막대그래프': '막대의 <b>길이</b>가 자료의 크기예요. 눈금 한 칸이 얼마인지 먼저 확인해요.',
      '규칙 찾기': '수가 <b>얼마씩 변하는지</b> 먼저 찾아요. 더하는지, 곱하는지 살펴보면 다음 수를 알 수 있어요.',
      '분수의 덧셈과 뺄셈': '분모가 같으면 <b>분자끼리만</b> 더하고 빼요. 분모는 그대로예요. 대분수는 자연수끼리, 분수끼리 계산해요.',
      '소수의 덧셈과 뺄셈': '<b>소수점의 줄을 맞춰</b> 계산해요. 자리가 모자라면 0이 있다고 생각해요.',
      '다각형': '변이 모두 같고 각이 모두 같으면 <b>정다각형</b>이에요. 대각선은 이웃하지 않는 두 꼭짓점을 이은 선이에요.',
      '문장제': '① 구하는 것에 밑줄 ② 주어진 수 찾기 ③ 식 세우기 ④ 계산하고 단위 쓰기. 이 순서로 풀어요.'
    },
    5: {
      '약수와 배수': '약수는 어떤 수를 <b>나누어떨어지게 하는 수</b>, 배수는 어떤 수에 1, 2, 3…을 <b>곱한 수</b>예요. 12의 약수: 1, 2, 3, 4, 6, 12',
      '최대공약수·최소공배수': '<b>공약수 중 가장 큰 수</b>가 최대공약수, <b>공배수 중 가장 작은 수</b>가 최소공배수예요. 나누기를 반복하면 쉽게 구해요.',
      '약분과 통분': '약분은 분모와 분자를 <b>같은 수로 나누기</b>, 통분은 분모를 <b>같게 만들기</b>예요. 크기는 그대로예요.',
      '분수의 덧셈과 뺄셈': '분모가 다르면 먼저 <b>통분</b>해요. 분모를 같게 만든 뒤 분자끼리 계산하고, 마지막에 약분해요.',
      '소수의 곱셈': '소수점을 무시하고 자연수처럼 곱한 뒤, 곱하는 두 수의 <b>소수점 아래 자릿수를 합한 만큼</b> 소수점을 찍어요.',
      '자연수의 혼합 계산': '<b>( ) 안 → 곱셈·나눗셈 → 덧셈·뺄셈</b> 순서예요. 같은 단계는 왼쪽부터 계산해요.',
      '다각형의 둘레와 넓이': '직사각형 넓이는 가로 × 세로, 평행사변형은 밑변 × 높이, 삼각형은 밑변 × 높이 ÷ 2예요.',
      '올림·버림·반올림': '올림은 구하려는 자리 아래가 <b>0이 아니면 올려요</b>, 버림은 <b>모두 버려요</b>, 반올림은 5 이상이면 올려요.',
      '평균': '평균은 <b>모두 더해서 개수로 나눈 값</b>이에요. 거꾸로 합 = 평균 × 개수도 기억해요.',
      '문장제': '① 구하는 것에 밑줄 ② 주어진 수 찾기 ③ 식 세우기 ④ 계산하고 단위 쓰기. 평균·합차 문제는 <b>합 = 평균 × 개수</b>를 떠올려요.'
    },
    6: {
      '분수의 나눗셈': '분수로 나눌 때는 나누는 분수를 <b>뒤집어서 곱해요.</b> ' + f(3, 4) + ' ÷ ' + f(2, 5) + ' = ' + f(3, 4) + ' × ' + f(5, 2),
      '각기둥과 각뿔': '각기둥은 위·아래 면이 <b>서로 평행하고 합동</b>이에요. 각뿔은 꼭짓점이 하나예요. 밑면이 n각형이면 각기둥 면은 n+2개예요.',
      '소수의 나눗셈': '나누는 수가 자연수가 되도록 <b>소수점을 같이 옮겨서</b> 계산해요. 나누어지는 수의 소수점도 같은 만큼 옮겨요.',
      '비와 비율': '비 a : b에서 <b>비율 = 비교하는 양 ÷ 기준량</b>이에요. 백분율은 비율에 100을 곱한 값이에요.',
      '직육면체의 부피와 겉넓이': '부피 = 가로 × 세로 × 높이, 겉넓이 = 여섯 면의 넓이의 합이에요. 1m³ = 1,000,000cm³',
      '비례식과 비례배분': '비례식은 <b>안쪽 두 수의 곱 = 바깥쪽 두 수의 곱</b>이에요. 비례배분은 전체를 비의 합으로 나눈 뒤 각자의 비를 곱해요.',
      '원의 넓이': '원의 넓이 = <b>반지름 × 반지름 × 원주율</b>이에요. 지름이 주어지면 2로 나누어 반지름부터 구해요.',
      '문장제': '① 구하는 것에 밑줄 ② 주어진 수 찾기 ③ 식 세우기 ④ 계산하고 단위 쓰기. 거리 = 속력 × 시간, 할인 가격 = 정가 − 할인액을 기억해요.'
    }
  };

  var oi = A.stageIntro;
  A.stageIntro = function (id) {
    oi.apply(this, arguments);
    var s = W.find(id); if (!s) return;
    var w = W.world(s.world), txt = w && w.id === 'math' && C[W.grade] && C[W.grade][s.name];
    if (!txt || s.boss) return;
    var modals = document.querySelectorAll('.modal .card'), m = modals[modals.length - 1];
    if (!m || m.querySelector('.concept')) return;
    var go = m.querySelector('[data-act^="go:"]'); if (!go) return;
    var d = document.createElement('div'); d.className = 'concept';
    d.innerHTML = '<b>💡 먼저 알아봐요</b><div>' + txt + '</div>';
    m.insertBefore(d, go);
  };

  /* 결과 화면: 많이 틀렸으면 기초부터, 전부 맞혔으면 심화 도전 */
  var or = A.result;
  A.result = function () {
    var B = A.B, st = B && B.stage, mode = B && B.mode, n = B && B.n, ok = B && B.ok;
    or.apply(this, arguments);
    if (mode !== 'stage' || !st) return;
    var w = W.world(st.world); if (!w || !w.adaptive || st.boss) return;
    var lv = W.level(st), ratio = ok / n, html = '';
    if (ratio < 0.7 && lv > 1) html = '<button class="btn mint" data-act="easy:' + st.id + '">🌱 쉬운 단계부터 다시</button><div style="height:10px"></div>';
    else if (ratio >= 1 && lv < 3) html = '<button class="btn mint" data-act="hard:' + st.id + '">🚀 어려운 단계 도전!</button><div style="height:10px"></div>';
    if (!html) return;
    var alt = document.querySelector('#app .btn.alt[data-act^="world:"]'); if (!alt) return;
    var d = document.createElement('div'); d.innerHTML = html; alt.parentNode.insertBefore(d, alt);
  };
  function setLv(id, lv) {
    var m = S.s.mast[id] || (S.s.mast[id] = { lv: 2, streak: 0, miss: 0, n: 0 });
    m.lv = lv; m.streak = 0; m.miss = 0; S.save(); A.startStage(id);
  }
  A.acts.easy = function (id) { setLv(id, 1); };
  A.acts.hard = function (id) { setLv(id, 3); };
})();
