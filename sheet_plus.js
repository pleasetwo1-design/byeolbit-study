/* 약한 단원 연습지 인쇄 (12/21 벤치마킹 2번, Prodigy '연습지' 참고)
   보호자 화면 '학습 활동' 탭에 정답률이 낮은 단원 3개를 보여 주고, 누르면 그 단원 20문제 + 정답지를 인쇄용으로 만들어요.
   앱의 문제 생성기를 그대로 써요. 서버·개인정보 변화 없음(기기 안에서만). */
(function () {
  var N = 20;
  function rate(x) { return x.r / (x.r + x.w); }
  /* 단원 이름 → 그 단원을 내는 스테이지(학년마다 다시 계산) */
  var MAP = {}, MAPG = null;
  function stageMap() {
    if (MAPG === W.grade) return MAP;
    MAP = {}; MAPG = W.grade;
    W.allStages().forEach(function (st) {
      if (st.boss || !st.gen) return;
      for (var i = 0; i < 6; i++) { try { var q = st.gen(2); (MAP[q.topic] = MAP[q.topic] || []).indexOf(st) < 0 && MAP[q.topic].push(st); } catch (e) {} }
    });
    return MAP;
  }
  /* 아이 폰: 기기 기록에서 약한 단원 */
  A.weakList = function () {
    var out = [];
    Object.keys(S.s.stats || {}).forEach(function (k) { var x = S.s.stats[k]; if (x.r + x.w >= 10 && x.r / (x.r + x.w) < 0.8) out.push({ t: x.topic, r: x.r, w: x.w }); });
    return out.sort(function (a, b) { return rate(a) - rate(b); }).slice(0, 3);
  };
  function cardHtml(list, few) {
    var m = stageMap();
    var rows = list.filter(function (t) { return m[t.t]; }).map(function (t) {
      return '<button class="li sheetrow" data-act="sheet:' + encodeURIComponent(t.t) + '"><b>' + V.esc(t.t) + '</b> <span class="hint">' + Math.round(rate(t) * 100) + '%</span><div class="meta">🖨️ 20문제 연습지 만들기</div></button>';
    }).join('');
    return '<div class="card list"><h3>🖨️ 약한 단원 연습지</h3>' + (rows || '<div class="hint">' + (few ? '단원마다 10문제 넘게 풀면 정답률 80%가 안 되는 단원을 골라 줄게요.' : '아직 고를 단원이 없어요.') + '</div>') +
      '<div class="hint" style="margin-top:6px">A4 1장 문제 + 정답지. 인쇄 창에서 \'PDF로 저장\'도 돼요.</div></div>';
  }
  /* 인쇄용 화면 */
  A.sheet = function (topic, back) {
    var sts = stageMap()[topic]; if (!sts) { V.toast('이 단원은 연습지를 만들 수 없어요'); return; }
    var seen = {}, qs = [], tries = 0;
    while (qs.length < N && tries++ < 400) {
      var st = sts[Math.floor(Math.random() * sts.length)], q;
      try { q = st.gen(W.level ? W.level(st) : 2); } catch (e) { continue; }
      if (!q || q.topic !== topic || seen[q.q]) continue;
      seen[q.q] = 1; qs.push(q);
    }
    var C = ['①', '②', '③', '④', '⑤'];
    var today = S.today(), title = W.grade + '학년 · ' + V.esc(topic);
    var probs = qs.map(function (q, i) {
      return '<div class="sq"><div class="sqq"><b>' + (i + 1) + '.</b> ' + (q.passage ? '<div class="sqp">' + q.passage + '</div>' : '') + q.q + '</div>' +
        '<div class="sqc">' + q.choices.map(function (c, k) { return '<span>' + C[k] + ' ' + c + '</span>'; }).join('') + '</div></div>';
    }).join('');
    var ans = qs.map(function (q, i) {
      return '<div class="sa"><b>' + (i + 1) + '. ' + C[q.ans] + ' ' + q.choices[q.ans] + '</b><div class="sae">' + (q.exp || '') + '</div></div>';
    }).join('');
    A._sheetBack = back;
    document.getElementById('app').innerHTML =
      '<div class="noprint top"><button class="iconbtn" data-act="sheetback" aria-label="뒤로">←</button><div class="grow"><span class="chip">연습지 미리보기</span></div></div>' +
      '<div class="noprint card"><div class="hint">' + qs.length + '문제를 새로 뽑았어요. 다시 누르면 다른 문제가 나와요.</div><div style="height:8px"></div>' +
      '<button class="btn mint" data-act="sheetprint">🖨️ 인쇄하기</button><div style="height:8px"></div><button class="btn ghost" data-act="sheet:' + encodeURIComponent(topic) + '">🔄 다른 문제로</button></div>' +
      '<div class="sheet"><div class="shd"><div><b>' + title + '</b> 연습지</div><div>날짜 ' + today + ' · 이름 ________</div></div><div class="sqs">' + probs + '</div>' +
      '<div class="spb"></div><div class="shd"><div><b>' + title + '</b> 정답과 풀이</div></div><div class="sas">' + ans + '</div></div>';
    window.scrollTo(0, 0);
  };
  /* 아이 폰 보호자 화면 '학습 활동' 탭 */
  var opv = A.parentView;
  A.parentView = function () {
    opv.apply(this, arguments);
    if ((A.ptab || 'link') !== 'learn' || (S.s.link && S.s.link.pl)) return;
    var body = document.querySelector('#app .pbody'); if (!body) return;
    var l = A.weakList(); body.insertAdjacentHTML('beforeend', cardHtml(l, !l.length));
  };
  /* 부모 폰 '학습 활동' 탭: 아이 폰이 보낸 약한 단원(sm.weak)과 학년 */
  var opt = A.plTabs;
  if (opt) A.plTabs = function () {
    opt.apply(this, arguments);
    var r = A._plR, body = document.querySelector('#app .pbody');
    if (!r || !body || (A.pltab || 'learn') !== 'learn') return;
    var sm = r.sum && r.sum.v; if (!sm) return;
    var g = +sm.grade, mine = S.s.grade || W.grade;
    if (g && g !== W.grade) W.useGrade(g);
    var l = (sm.weak || []).filter(function (t) { return t.r + t.w >= 10 && t.r / (t.r + t.w) < 0.8; }).slice(0, 3);
    body.insertAdjacentHTML('beforeend', cardHtml(l, !l.length));
    A._sheetMine = mine;
  };
  /* 부모 폰에서 아이 학년으로 바꿔 둔 것을 홈에 오면 되돌려요(이 폰에도 아이 기록이 있는 경우) */
  var oh = A.home;
  A.home = function () { if (S.s.grade && W.grade !== S.s.grade) W.useGrade(S.s.grade); return oh.apply(this, arguments); };
  Object.assign(A.acts, {
    sheet: function (t) { var pl = !!document.querySelector('#app [data-act^="pltab:"]') || A._sheetBack === 'pl'; A.sheet(decodeURIComponent(t), pl ? 'pl' : 'kid'); },
    sheetprint: function () { window.print(); },
    sheetback: function () {
      if (A._sheetBack === 'pl') { if (A._sheetMine && A._sheetMine !== W.grade) W.useGrade(A._sheetMine); A.pltab = 'learn'; A.plView(); }
      else { A.ptab = 'learn'; A.parentView(); }
    }
  });
  var st = document.createElement('style');
  st.textContent = '.sheetrow{display:block;width:100%;text-align:left;background:none;border:0;font:inherit;color:inherit;cursor:pointer}' +
    '.sheet{background:#fff;color:#111;border-radius:12px;padding:16px;font-size:14px;line-height:1.5}' +
    '.shd{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;border-bottom:2px solid #111;padding-bottom:6px;margin-bottom:8px;font-size:15px}' +
    '.sq{break-inside:avoid;padding:6px 0;border-bottom:1px dashed #ccc}.sqc{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:4px}' +
    '.sqp{background:#f4f4f4;padding:6px;border-radius:6px;margin:4px 0}.sq svg{max-width:220px;height:auto}' +
    '.sa{break-inside:avoid;padding:4px 0;border-bottom:1px dashed #ddd}.sae{font-size:12px;color:#444}.spb{break-before:page;height:16px}' +
    '@media print{html,body,#app{background:#fff!important;margin:0;padding:0;max-width:none;width:auto}body>*:not(#app){display:none!important}#app>*:not(.sheet){display:none!important}' +
    '.sheet{padding:0;border-radius:0;font-size:11.5px;line-height:1.4}.sqs{column-count:2;column-gap:18px}.sas{column-count:2;column-gap:18px}.sq{padding:3px 0}.sae{font-size:10px}.sa{padding:2px 0}@page{size:A4;margin:10mm}}';
  document.head.appendChild(st);
})();
