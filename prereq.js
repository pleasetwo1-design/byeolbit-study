/* 12/31 사장님: 진단에서 틀린 단원을 연습하다 또 지면 앞 단원을 권해요. boot.js 바로 앞에 불러요.
   앞뒤 관계는 교육과정 성취기준과 교과서 단원 차례로 확인되는 것만 적어요(근거가 없으면 안 띄움).
   근거: 2026 5~6학년 수업-평가 계획 예시 자료(경기도교육청, 2022 개정 성취기준과 단원 연결) */
(function () {
  var PRE = {
    m2: ['m1', '약수와 배수를 알면 최대공약수·최소공배수가 쉬워져요.'],
    m3: ['m2', '최대공약수를 알면 약분이 쉬워져요.'],
    m4: ['m3', '통분을 알면 분수의 덧셈과 뺄셈이 쉬워져요.'],
    g6m6: ['g6m4', '비와 비율을 알면 비례식이 쉬워져요.']
  };
  function focus() { var d = S.s.diag; return d && Array.isArray(d.focus) ? d.focus : []; }
  function at(id) { var l = focus(); for (var i = 0; i < l.length; i++) if (l[i] && l[i].g === W.grade && l[i].id === id) return i; return -1; }

  var or = A.result;
  A.result = function () {
    var B = A.B, st = B && B.stage, mode = B && B.mode, lost = B && !(B.hearts > 0 && B.ok / B.n >= 0.6);
    or.apply(this, arguments);
    if (mode !== 'stage' || !lost || !st || at(st.id) < 0 || !PRE[st.id]) return;
    var pre = W.find(PRE[st.id][0]), res = document.querySelector('#app .result');
    if (!pre || !res || !res.nextElementSibling || W.stars(pre.id) >= 3) return;
    res.nextElementSibling.insertAdjacentHTML('afterbegin', '<div class="card" style="text-align:center"><h3 style="margin:0 0 4px">앞 단원부터 해 볼까?</h3><div class="hint">' + PRE[st.id][1] +
      '</div><div style="height:10px"></div><button class="btn mint" data-act="prego:' + st.id + '">' + V.esc(pre.name) + ' 하기</button></div>');
  };
  /* 누르면 앞 단원을 열고, 오늘의 미션에도 틀린 단원보다 먼저 나오게 해요 */
  A.acts.prego = function (id) {
    var i = at(id), p = PRE[id] && W.find(PRE[id][0]);
    if (i < 0 || !p) return;
    var l = focus(), j = at(p.id);
    if (j < 0) l.splice(i, 0, { g: W.grade, w: p.world, id: p.id, done: false });
    else { var f = l.splice(j, 1)[0]; f.done = false; l.splice(at(id), 0, f); }
    if (A.focusToday) A.focusToday();
    S.save(); A.stageIntro(p.id);
  };
})();
