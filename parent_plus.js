/* 보호자 화면 보강: 약한 단원의 "이유 + 이렇게 도와주세요", 이번 주 요약, 카톡으로 보낼 요약 복사 (서버 없이 이 기기 안에서만) */
(function () {
  var CAUSE = {
    '큰 수': ['자릿값(일·십·백·천·만·억)을 잘못 읽어요', '큰 수를 4자리씩 끊어 읽는 연습을 해요'],
    '각도': ['삼각형은 180°, 사각형은 360°라는 각의 합을 기억하지 못해요', '각의 합 공식을 소리 내어 외우고 직접 그려 보게 해요'],
    '곱셈과 나눗셈': ['자리별로 나눠 곱하거나 나머지를 확인하는 과정이 흔들려요', '세로셈을 자리 맞춰 쓰고, 나눗셈은 검산(나누는 수 × 몫 + 나머지)을 하게 해요'],
    '막대그래프': ['눈금과 값을 읽는 데 실수가 있어요', '그래프에서 눈금 한 칸이 몇인지 먼저 말해 보게 해요'],
    '규칙 찾기': ['이웃한 수의 차나 배수를 찾지 못해요', '수 사이에 +, × 를 써 넣어 보며 규칙을 찾게 해요'],
    '분수의 덧셈과 뺄셈': ['통분(최소공배수)이나 가분수·대분수 바꾸기에서 막혀요', '분모를 먼저 같게 만드는 순서를 말로 설명해 보게 해요'],
    '소수의 덧셈과 뺄셈': ['소수점 자리를 맞추지 못해요', '세로로 소수점 위치를 맞춰 쓰는 습관을 들여요'],
    '다각형': ['대각선 수나 내각의 합 공식을 헷갈려요', '삼각형으로 나누는 그림을 직접 그려 보게 해요'],
    '약수와 배수': ['나누어떨어지는지 확인하는 방법이 부족해요', '구구단으로 약수 쌍을 찾는 연습을 해요'],
    '최대공약수·최소공배수': ['공약수와 공배수를 구하는 방법을 서로 헷갈려요', '“약수는 나누기, 배수는 곱하기”로 구분해서 기억하게 해요'],
    '약분과 통분': ['약분(나누기)과 통분(분모 맞추기)을 서로 헷갈려요', '약분은 작게, 통분은 같게라고 한 줄로 기억하게 해요'],
    '소수의 곱셈': ['소수점을 찍는 위치를 틀려요', '소수점을 없애고 곱한 뒤 자리 수만큼 되살리는 순서를 연습해요'],
    '자연수의 혼합 계산': ['계산 순서(괄호 → 곱셈·나눗셈 → 덧셈·뺄셈)를 지키지 않아요', '식에 계산 순서 번호를 먼저 써 보게 해요'],
    '다각형의 둘레와 넓이': ['도형마다 넓이 공식이 달라 헷갈려요', '도형 공식을 한 장에 정리해서 붙여 두고 그림과 함께 외워요'],
    '올림·버림·반올림': ['구하려는 자리 바로 아래 숫자를 보지 않아요', '“어느 자리까지?”에 먼저 밑줄 치고 바로 아래 자리를 보게 해요'],
    '평균': ['“합 ÷ 개수”를 거꾸로 활용하는 문제가 어려워요', '평균 × 개수 = 합 이라는 관계를 그림으로 이해하게 해요'],
    '분수의 나눗셈': ['나누는 분수를 뒤집어 곱하는 순서를 틀려요', '뒤집는 건 나누는 수(뒤쪽)라는 점을 반복해서 확인해요'],
    '각기둥과 각뿔': ['면·꼭짓점·모서리 개수의 규칙을 헷갈려요', '직접 종이 모형이나 그림으로 세어 보게 해요'],
    '소수의 나눗셈': ['소수점을 옮기는 방법과 몫의 소수점 위치가 헷갈려요', '나누는 수를 자연수로 만드는 단계를 먼저 쓰게 해요'],
    '비와 비율': ['기준량과 비교하는 양을 구분하지 못해요', '“~에 대한”의 뒤쪽이 기준량이라고 짚어 주세요'],
    '직육면체의 부피와 겉넓이': ['부피 공식과 겉넓이의 6개 면을 헷갈려요', '상자를 펼쳐 6개 면을 직접 세어 보게 해요'],
    '비례식과 비례배분': ['외항의 곱 = 내항의 곱을 적용하는 순서가 어려워요', '바깥 두 수와 안쪽 두 수에 먼저 색칠하며 연습해요'],
    '원의 넓이': ['반지름과 지름, 원주율 곱하는 위치를 헷갈려요', '“넓이는 반지름 × 반지름 × 3.14”를 말로 외우게 해요'],
    '맞춤법': ['소리는 같지만 쓰는 방법이 다른 낱말을 헷갈려요', '틀린 낱말만 모아 문장을 직접 만들어 보게 해요'],
    '속담': ['속담에 담긴 교훈을 연결하지 못해요', '속담이 쓰이는 실제 상황을 이야기로 말해 보게 해요'],
    '사자성어': ['한자 글자와 뜻을 연결하지 못해요', '한 글자씩 뜻풀이를 하며 그림으로 기억하게 해요'],
    '낱말 뜻': ['낱말의 뜻을 문장 속에서 쓰는 경험이 부족해요', '모르는 낱말로 짧은 문장을 직접 만들어 보게 해요'],
    '영어 단어': ['단어의 철자와 뜻을 짝지어 기억하지 못해요', '소리 내어 읽고 한 번씩 써 보며 반복해요'],
    '영어 문장': ['be동사·시제·전치사 같은 문장 규칙이 흔들려요', '틀린 문장을 바른 문장으로 다시 써 보게 해요'],
    '과학': ['개념과 용어를 정확하게 연결하지 못해요', '배운 개념을 가족에게 설명해 보게 해요'],
    '사회': ['용어와 사건의 의미를 연결하지 못해요', '교과서 속 사진·지도와 함께 정리하게 해요'],
    '독해': ['질문이 묻는 내용을 글에서 찾지 못해요', '질문에 밑줄 치고 근거 문장을 글에서 먼저 찾게 해요']
  };
  function p2(n) { return n < 10 ? '0' + n : '' + n; }
  function monKey() { var d = new Date(), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function snap() { var o = {}; Object.keys(S.s.stats || {}).forEach(function (k) { o[k] = { r: S.s.stats[k].r, w: S.s.stats[k].w }; }); return o; }
  function ensure() {
    var s = S.s; if (!s) return; var m = monKey();
    if (!s.wk) { s.wk = { m: m, base: snap() }; return; }
    if (s.wk.m !== m) { var last = diff(s.wk.base); s.wk = { m: m, base: snap(), last: { m: s.wk.m, r: last.r, w: last.w } }; }
  }
  function diff(base) {
    var tr = 0, tw = 0, topics = {}, subs = {};
    Object.keys(S.s.stats).forEach(function (k) {
      var x = S.s.stats[k], b = (base && base[k]) || { r: 0, w: 0 }, r = x.r - b.r, w = x.w - b.w;
      if (r + w <= 0) return; tr += r; tw += w;
      topics[k] = { t: x.topic, sub: x.sub, r: r, w: w }; var sb = subs[x.sub] = subs[x.sub] || { r: 0, w: 0 }; sb.r += r; sb.w += w;
    });
    return { r: tr, w: tw, topics: topics, subs: subs };
  }
  var orec = S.rec; S.rec = function () { ensure(); return orec.apply(this, arguments); };
  var SN = function (k) { return A.subName(k); };

  function weekData() {
    ensure(); var d = diff(S.s.wk && S.s.wk.base), list = Object.keys(d.topics).map(function (k) { return d.topics[k]; });
    list.forEach(function (t) { t.n = t.r + t.w; t.rate = t.r / t.n; });
    var weak = list.filter(function (t) { return t.n >= 3 && t.rate < 0.7; }).sort(function (a, b) { return a.rate - b.rate; }).slice(0, 3);
    var good = list.filter(function (t) { return t.n >= 3 && t.rate >= 0.85; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 2);
    return { d: d, weak: weak, good: good, n: d.r + d.w, rate: d.r + d.w ? Math.round(d.r / (d.r + d.w) * 100) : 0 };
  }
  function text() {
    var w = weekData(), s = S.s, lines = ['📚 ' + s.name + '의 이번 주 별빛공부', '푼 문제 ' + w.n + '개 · 정답률 ' + w.rate + '% · 연속 출석 ' + s.streak + '일'];
    if (w.good.length) lines.push('👍 잘한 단원: ' + w.good.map(function (t) { return t.t + '(' + Math.round(t.rate * 100) + '%)'; }).join(', '));
    w.weak.forEach(function (t) { var c = CAUSE[t.t]; lines.push('🔎 ' + t.t + ' (' + Math.round(t.rate * 100) + '%): ' + (c ? c[0] + ' → ' + c[1] : '이 단원을 조금 더 연습해요')); });
    if (!w.weak.length && w.n) lines.push('이번 주는 약한 단원 없이 잘 해냈어요. 칭찬 한마디 부탁해요! 🌟');
    if (!w.n) lines.push('이번 주에는 아직 푼 문제가 없어요.');
    return lines.join('\n');
  }
  A.wkCopy = function () {
    var t = text();
    function fallback() { V.modal('<h3>이번 주 요약</h3><textarea class="field" style="height:180px;font-size:15px" readonly onclick="this.select()">' + V.esc(t) + '</textarea><div class="hint">글을 길게 눌러 복사한 뒤 카톡에 붙여 넣어요.</div><button class="btn" data-close>닫기</button>'); }
    try { navigator.clipboard.writeText(t).then(function () { V.toast('복사했어요. 카톡에 붙여 넣어 보내요'); }, fallback); } catch (e) { fallback(); }
  };
  A.acts.wkcopy = A.wkCopy;
  A.wkData = weekData; A.wkCause = CAUSE;

  var opv = A.parentView;
  A.parentView = function () {
    ensure(); opv.apply(this, arguments);
    var cards = document.querySelectorAll('#app .card'), anchor = null;
    cards.forEach(function (c) { var h = c.querySelector('h3'); if (h && h.textContent === '더 연습하면 좋은 단원') anchor = c; });
    if (!anchor) return;
    /* 약한 단원 카드에 이유와 도움말 붙이기 */
    anchor.querySelectorAll('.li').forEach(function (li) {
      var nm = (li.firstChild && li.firstChild.textContent || '').trim(), c = CAUSE[nm];
      if (c) { var e = document.createElement('div'); e.className = 'meta'; e.style.cssText = 'margin-top:4px;line-height:1.5'; e.innerHTML = '🔎 ' + V.esc(c[0]) + '<br>💡 ' + V.esc(c[1]); li.appendChild(e); }
    });
    var w = weekData(), last = S.s.wk && S.s.wk.last, lastTxt = last && (last.r + last.w) ? '지난주 ' + (last.r + last.w) + '문제 · 정답률 ' + Math.round(last.r / (last.r + last.w) * 100) + '%' : '지난주 기록은 아직 없어요';
    var subs = ['math', 'korean', 'english', 'know', 'reading'].filter(function (k) { return w.d.subs[k]; }).map(function (k) { var b = w.d.subs[k]; return SN(k) + ' ' + Math.round(b.r / (b.r + b.w) * 100) + '% (' + (b.r + b.w) + '문제)'; }).join(' · ') || '아직 없어요';
    var div = document.createElement('div'); div.className = 'card';
    div.innerHTML = '<h3>📅 이번 주 요약</h3><div class="li">푼 문제 ' + w.n + '개 · 정답률 ' + w.rate + '%<div class="meta">' + lastTxt + '</div></div>' +
      '<div class="li">과목별: ' + V.esc(subs) + '</div>' +
      (w.good.length ? '<div class="li">👍 잘한 단원: ' + V.esc(w.good.map(function (t) { return t.t; }).join(', ')) + '</div>' : '') +
      (w.weak.length ? '<div class="li">🔎 이번 주 약한 단원: ' + V.esc(w.weak.map(function (t) { return t.t; }).join(', ')) + '</div>' : '') +
      '<button class="btn mint" style="margin-top:8px" data-act="wkcopy">카톡으로 보낼 요약 복사</button>';
    anchor.parentNode.insertBefore(div, anchor);
  };
})();
