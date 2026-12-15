/* 풀이 설명을 학원 해설처럼 단계별로 풀어 주는 보강: 정답 이유 → 헷갈린 보기 → 기억 요령 */
(function () {
  var mk = G.mk;
  function wrongs(o) { return o.choices.filter(function (_, i) { return i !== o.ans; }); }
  function lines(o) {
    var why = o.why || {};
    return wrongs(o).map(function (c) { var w = why[c] || '정답이 아니에요.'; return '• ' + (w.indexOf('“' + c + '”') === 0 ? '' : '“' + c + '” → ') + w; }).join('<br>');
  }
  function spaced(w) { return String(w).replace(/[^A-Za-z]/g, '').split('').join(' · '); }
  G.mk = function (subject, topic, q, correct, wr, exp) {
    var o = mk.apply(G, arguments), base = o.exp, c = o.choices[o.ans], wl = wrongs(o);
    if (subject === 'math') return o;
    if (topic === '맞춤법') {
      o.exp = '① 헷갈리는 말: “' + wl.join('”, “') + '” ✗ → “' + c + '” ✔<br>② 이유: ' + base + '<br>③ 확인 방법: 고른 말을 문장에 넣어 소리 내어 읽고, 비슷한 말로 바꿔 써도 말이 되는지 살펴봐요.';
    } else if (topic === '속담') {
      o.exp = '① 정답 풀이<br>' + base + '<br>② 헷갈린 보기<br>' + lines(o) + '<br>💡 속담은 겉으로 나온 말이 아니라 담긴 교훈으로 뜻을 기억해요.';
    } else if (topic === '사자성어') {
      o.exp = '① 정답 풀이<br>' + base + '<br>② 헷갈린 보기<br>' + lines(o) + '<br>💡 한자를 한 글자씩 뜻풀이해 보면 오래 기억나요.';
    } else if (topic === '낱말 뜻') {
      o.exp = '① 정답 풀이<br>' + base + '<br>② 헷갈린 보기<br>' + lines(o) + '<br>💡 이 낱말을 넣어 짧은 문장을 직접 만들어 보면 뜻이 확실해져요.';
    } else if (topic === '영어 단어') {
      var en = /^[A-Za-z' ]+$/.test(c) ? c : String(o.say || '');
      o.exp = '① 정답: ' + base.replace(/\s*소리 내어.*$/, '') + '<br>② 철자: ' + spaced(en) + '<br>③ 헷갈린 보기<br>' + lines(o) + '<br>💡 소리 내어 세 번 읽고 손으로 한 번 써 보면 오래 기억나요.';
    } else if (topic === '영어 문장') {
      o.exp = '① 정답과 뜻<br>' + base + '<br>② 헷갈린 보기<br>' + lines(o);
    } else if (subject === 'reading') {
      o.exp = '① 질문이 무엇을 묻는지 먼저 표시해요.<br>② 글에서 근거 찾기: ' + base + '<br>③ 다른 보기 “' + wl.join('”, “') + '”은(는) 글의 내용과 달라요.<br>💡 보기만 보고 고르지 말고 글에서 근거 문장을 직접 확인해요.';
    } else if (subject === 'know') {
      o.exp = '① 정답: ' + c + '<br>② 이유: ' + base + '<br>③ 헷갈린 보기: ' + wl.join(', ') + '은(는) 정답과 달라요.<br>💡 개념을 내 말로 한 번 설명해 보면 오래 기억돼요.';
    }
    o.exp = G.josa(o.exp);
    return o;
  };
})();
