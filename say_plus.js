/* 내 말로 설명하기: 틀린 문제의 정답 이유를 아이가 자기 말로 적어 봐요 (이 기기 안에만 저장, 서버로 올리지 않아요) */
(function () {
  /* 위아래 분수는 '3분의 1'로 풀어 써야 13처럼 붙지 않아요 */
  function strip(h) { return String(h || '').replace(/(\d*)<span class="fr"><i>(\d+)<\/i><b>(\d+)<\/b><\/span>/g, function (m, w, n, d) { return (w ? w + '과 ' : '') + d + '분의 ' + n; }).replace(/<u>\(?(&nbsp;|\s)*\)?<\/u>/g, '(\u00a0\u00a0)').replace(/&nbsp;/g, ' ').replace(/<br\s*\/?>/g, ' ').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }
  var cur = null;

  var or = A.result;
  A.result = function () {
    var B = A.B, mode = B && B.mode, miss = B && B.ok < B.n;
    or.apply(this, arguments);
    if (mode !== 'stage' || !miss || !S.s.wrong.length) return;
    var alt = document.querySelector('#app .btn.alt[data-act^="world:"]'); if (!alt) return;
    var d = document.createElement('div');
    d.innerHTML = '<button class="btn mint" data-act="sayopen">🗣️ 틀린 문제, 내 말로 설명해 보기</button><div style="height:10px"></div>';
    alt.parentNode.insertBefore(d, alt);
  };

  A.acts.sayopen = function () {
    var q = S.s.wrong[0]; if (!q) return;
    cur = { q: strip(q.q).slice(0, 90), a: strip(q.choices[q.ans]).slice(0, 40), topic: q.topic || '' };
    /* 화면에는 문제 화면과 같은 분수 모양으로(문제는 앱이 만든 글) */
    V.modal('<h3>내 말로 설명해 보기</h3><div style="text-align:left;font-size:15px;line-height:1.5;margin:6px 0"><b>문제</b> ' + q.q + '<br><b>정답</b> ' + q.choices[q.ans] + '</div>' +
      '<div class="hint">왜 이 답이 맞을까? 내가 아는 대로 짧게 써 봐요. 키보드의 🎤로 말해도 돼요.</div>' +
      '<textarea id="saytx" maxlength="80" rows="3" style="width:100%;font-size:16px;padding:8px;border-radius:10px;border:2px solid #d8d2f2;margin:8px 0"></textarea>' +
      '<button class="btn" data-act="saysave">저장하기</button><div style="height:8px"></div><button class="btn alt" data-close="1">다음에 할래요</button>');
  };
  A.acts.saysave = function () {
    var tx = document.getElementById('saytx'), t = tx ? tx.value.trim() : '';
    if (t.length < 2) { V.toast('한두 문장으로 적어 주세요'); return; }
    var list = S.s.say || (S.s.say = []);
    list.unshift({ q: cur.q, a: cur.a, t: t.slice(0, 80), d: S.today(), topic: cur.topic });
    if (list.length > 20) list.length = 20;
    S.addCoins(5); S.save();
    var m = document.querySelector('.modal'); if (m) m.parentNode.removeChild(m);
    V.toast('멋져요! 🪙 +5');
  };

  /* 보호자 화면: 아이가 설명한 기록 */
  var opv = A.parentView;
  A.parentView = function () {
    opv.apply(this, arguments);
    var list = S.s.say || []; if (!list.length) return;
    var anchor = null;
    document.querySelectorAll('#app .card').forEach(function (c) { var h = c.querySelector('h3'); if (h && h.textContent === '설정') anchor = c; });
    if (!anchor) return;
    var d = document.createElement('div'); d.className = 'card';
    d.innerHTML = '<h3>내 말로 설명한 기록</h3><div class="hint">아이가 직접 쓴 설명이에요. 이 기기에만 저장돼요.</div>' +
      list.slice(0, 5).map(function (x) { return '<div class="li" style="display:block;padding:8px 0;border-top:1px solid #eee"><small>' + V.esc(x.d) + ' · ' + V.esc(x.topic) + '</small><div>' + V.esc(x.q) + '</div><div><b>설명:</b> ' + V.esc(x.t) + '</div></div>'; }).join('');
    anchor.parentNode.insertBefore(d, anchor);
  };
})();
