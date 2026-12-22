/* 영어 단어장: 묶음 20개씩. 단어마다 뜻 고르기 → 듣고 고르기 → 글자 칸으로 철자 넣기 순서로 올라가고, 세 단계를 지나면 '외운 단어'예요.
   기록은 S.s.items['voca:번호']의 맞힌 수(c)·틀린 수(w)만 써서 새로 저장하는 정보가 없어요. 단어는 data_voca.js */
(function () {
  /* 사람이 검수한 묶음만 보여요(config.js vocaReady). 단어 번호는 그대로라 나중에 묶음을 더 열어도 기록이 밀리지 않아요 */
  var ready = (window.APP_CFG || {}).vocaReady || [];
  BANK.vocaSets = BANK.vocaSets.filter(function (s) { return ready.indexOf(s.id) >= 0; });
  if (!BANK.vocaSets.length) return;
  var count = BANK.vocaSets.reduce(function (a, s) { return a + s.hi - s.lo; }, 0);
  var N = 8, HEARTS = 4;
  var step = function (i) { var t = S.s.items['voca:' + i]; return t ? Math.max(0, Math.min(3, t.c - t.w)) : 0; };
  var known = function (s) { var n = 0; for (var i = s.lo; i < s.hi; i++) if (step(i) >= 3) n++; return n; };
  var setOf = function (id) { return BANK.vocaSets.filter(function (s) { return s.id === id; })[0]; };
  var sets = function () { var first = W.grade === 4 ? '기초' : '도전'; return BANK.vocaSets.filter(function (s) { return s.lv === first; }).concat(BANK.vocaSets.filter(function (s) { return s.lv !== first; })); };
  var total = function () { return BANK.vocaSets.reduce(function (a, s) { return a + known(s); }, 0); };

  /* 영어 음성이 없는 기기에서는 듣고 고르기를 내지 않아요 */
  function canHear() { return !!(window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined' && V.enVoice()); }

  function near(a, b) { return BANK.vocaNear.some(function (p) { return (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a); }); }
  function exp(it) { return it[0] + ' = ' + it[1] + '<br>예문: ' + it[2] + '<br>뜻: ' + it[3]; }
  function others(s, i, k) { var o = []; for (var j = s.lo; j < s.hi; j++) if (j !== i && !near(BANK.voca[i][0], BANK.voca[j][0])) o.push(BANK.voca[j]); return G.shuffle(o).map(function (x) { return x[k]; }); }
  function whyOf(s, k) { var w = {}; for (var j = s.lo; j < s.hi; j++) { var x = BANK.voca[j]; w[x[k]] = x[0] + ' = ' + x[1]; } return w; }

  G.vocaQ = function (s, i, kind) {
    var it = BANK.voca[i], q, ex = { say: it[0], ik: 'voca:' + i };
    if (kind === 'spell') {
      ex.sayAfter = true; ex.spell = it[0];
      q = G.mk('english', '영어 단어', '<span class="big vko">' + it[1] + '</span><div class="sub">글자를 눌러 단어를 만들어요</div><div class="vex">' + it[2].replace(new RegExp('\\b' + it[0] + '\\b', 'i'), '____') + '</div>', it[0], [], '', ex);
    } else if (kind === 'listen') {
      ex.auto = true; ex.why = whyOf(s, 0);
      q = G.mk('english', '영어 단어', '<div class="sub vq">소리를 듣고 알맞은 단어를 골라요</div><details class="vhint"><summary>소리가 안 들려요</summary>뜻: ' + it[1] + '</details>', it[0], others(s, i, 0), '', ex);
    } else if (kind === 'word') {
      ex.sayAfter = true; ex.why = whyOf(s, 0);
      q = G.mk('english', '영어 단어', '<span class="big vko">' + it[1] + '</span><div class="sub">알맞은 영어 단어를 골라요</div>', it[0], others(s, i, 0), '', ex);
    } else {
      ex.why = whyOf(s, 1);
      q = G.mk('english', '영어 단어', '<span class="big">' + it[0] + '</span><div class="sub vq">알맞은 뜻을 골라요</div>', it[1], others(s, i, 1), '', ex);
    }
    q.exp = exp(it);
    return q;
  };

  /* 한 판 8문제: 배우는 중인 단어 → 새 단어 → 외운 단어 순서로 골라 섞어요 */
  function plan(s) {
    var mid = [], fresh = [], done = [];
    for (var i = s.lo; i < s.hi; i++) { var t = S.s.items['voca:' + i]; (step(i) >= 3 ? done : t ? mid : fresh).push(i); }
    mid = G.shuffle(mid);
    return G.shuffle(mid.slice(0, 5).concat(G.shuffle(fresh), mid.slice(5), G.shuffle(done)).slice(0, N));
  }

  A.voca = function () {
    Snd.music('home');
    var lv = '', cards = sets().map(function (s) {
      var k = known(s), n = s.hi - s.lo, hd = s.lv === lv ? '' : '<h3 class="wh">' + s.lv + ' 단어</h3>';
      lv = s.lv;
      return hd + '<button class="wcard" data-act="vset:' + s.id + '"><div class="wscene wread">' + s.ico + '</div><div class="wtxt"><b>' + s.name + '</b><small>단어 ' + n + '개</small><div class="wprog"><div style="width:' + Math.round(k / n * 100) + '%"></div></div><small>외운 단어 ' + k + '/' + n + '</small></div></button>';
    }).join('');
    V.render(V.top('world:english', '영어 단어장') + '<div class="card vsum"><b>외운 단어 ' + total() + '개</b><small>뜻 고르기, 듣고 고르기, 철자 넣기까지 맞히면 외운 단어가 돼요.</small></div><div class="wlist">' + cards + '</div>');
  };
  A.vocaSet = function (id) {
    var s = setOf(id), rows = ''; if (!s) return A.voca();
    for (var i = s.lo; i < s.hi; i++) {
      var it = BANK.voca[i], p = step(i);
      rows += '<div class="vrow"><button class="vsay" data-act="vsay:' + i + '" aria-label="' + it[0] + ' 발음 듣기">🔊</button><div class="vw"><b>' + it[0] + '</b><small>' + it[1] + '</small></div><span class="vdots" aria-label="3단계 중 ' + p + '단계">' + [0, 1, 2].map(function (k) { return '<i' + (k < p ? ' class="on"' : '') + '></i>'; }).join('') + '</span></div>';
    }
    V.render(V.top('voca', s.name) + '<button class="btn mint" data-act="vgo:' + s.id + '">단어 문제 ' + N + '개 풀기</button><div class="card vlist"><h3>단어 ' + (s.hi - s.lo) + '개 <small>외운 단어 ' + known(s) + '개</small></h3>' + rows + '</div>');
  };
  A.vocaGo = function (id) {
    var s = setOf(id); if (!s) return;
    var ids = plan(s), st = { id: 'voca-' + s.id, name: s.name, mon: ['단어펭귄', 'round'], world: 'english', boss: false, n: ids.length };
    var list = ids.map(function (i) { var p = step(i); return G.vocaQ(s, i, p === 0 ? 'mean' : p === 1 ? (canHear() ? 'listen' : 'word') : 'spell'); });
    A.B = { stage: st, mode: 'voca', set: s.id, list: list, n: list.length, i: 0, hearts: HEARTS, maxHearts: HEARTS, hp: list.length, ok: 0, coins: 0, xp: 0, combo: 0, maxCombo: 0, q: null, seen: {}, picked: false, prevLv: S.level() };
    S.touch();
    Snd.music('battle');
    A.nextQ();
  };
  var mk = A.makeQ;
  A.makeQ = function () { return A.B.mode === 'voca' ? A.B.list[A.B.i] : mk.apply(this, arguments); };

  /* 철자 넣기: 단어의 글자와 다른 글자 2개를 섞어 놓아요. 틀린 문제 복습에서도 같은 화면이 나와요 */
  var SP = null;
  function tiles(w) {
    var abc = 'abcdefghijklmnopqrstuvwxyz'.split('').filter(function (c) { return w.indexOf(c) < 0; });
    return G.shuffle(w.split('').concat(G.shuffle(abc).slice(0, 2)));
  }
  function drawSpell() {
    var box = document.getElementById('choices'); if (!box || !SP) return;
    var full = SP.put.length === SP.w.length, h = '<div class="vslots' + (SP.w.length > 9 ? ' long' : '') + '">';
    for (var i = 0; i < SP.w.length; i++) h += '<span class="vslot' + (SP.mark ? (SP.t[SP.put[i]] === SP.w[i] ? ' ok' : ' no') : '') + '">' + (i < SP.put.length ? SP.t[SP.put[i]] : '') + '</span>';
    h += '</div>';
    if (!SP.mark) h += '<div class="vtiles">' + SP.t.map(function (c, k) { return '<button class="vtile" data-act="vput:' + k + '"' + (SP.put.indexOf(k) >= 0 || full ? ' disabled' : '') + '>' + c + '</button>'; }).join('') + '</div>' +
      '<div class="grid2"><button class="btn ghost" data-act="vdel"' + (SP.put.length ? '' : ' disabled') + '>지우기</button><button class="btn mint" data-act="vok"' + (full ? '' : ' disabled') + '>확인</button></div>';
    box.innerHTML = h;
  }
  var oq = A.question;
  A.question = function () {
    oq.apply(this, arguments);
    var q = A.B && A.B.q; SP = null; if (!q) return;
    if (q.spell) { SP = { w: q.spell, t: tiles(q.spell), put: [], mark: false }; drawSpell(); }
    if (q.auto) setTimeout(function () { if (A.B && A.B.q === q && !A.B.picked) V.say(q.say); }, 350);
  };

  var or = A.result;
  A.result = function () {
    var id = A.B && A.B.mode === 'voca' && A.B.set;
    or.apply(this, arguments);
    if (!id) return;
    var home = document.querySelector('#app .btn.alt[data-act="home"]'); if (!home) return;
    home.insertAdjacentHTML('beforebegin', '<button class="btn mint" data-act="vgo:' + id + '">한 번 더</button><div style="height:10px"></div>');
    home.setAttribute('data-act', 'vset:' + id); home.textContent = '단어 목록으로';
  };

  var ow = A.world;
  A.world = function (id) {
    ow.apply(this, arguments);
    var p = id === 'english' && document.querySelector('#app .path');
    if (p) p.insertAdjacentHTML('beforebegin', '<button class="wcard vcard" data-act="voca"><div class="wscene wread">🔤</div><div class="wtxt"><b>영어 단어장</b><small>듣고, 고르고, 철자까지</small><small>외운 단어 ' + total() + '/' + count + '</small></div></button>');
  };

  var X = A.acts, qt = X.quit;
  X.voca = function () { A.voca(); };
  X.vset = function (id) { A.vocaSet(id); };
  X.vgo = function (id) { A.vocaGo(id); };
  X.vsay = function (i) { V.say(BANK.voca[+i][0]); };
  X.vput = function (k) { if (!SP || SP.mark || SP.put.length >= SP.w.length || SP.put.indexOf(+k) >= 0) return; SP.put.push(+k); drawSpell(); };
  X.vdel = function () { if (!SP || SP.mark) return; SP.put.pop(); drawSpell(); };
  X.vok = function () {
    if (!SP || SP.mark || SP.put.length < SP.w.length || !A.B || A.B.picked) return;
    SP.mark = true;
    var ok = SP.put.map(function (k) { return SP.t[k]; }).join('') === SP.w;
    drawSpell(); A.pick(ok ? 0 : 1);
  };
  X.quit = function () { var B = A.B; if (B && B.mode === 'voca') { A.B = null; A.vocaSet(B.set); return; } return qt.apply(this, arguments); };

  var css = document.createElement('style');
  css.textContent = '.vsum b{display:block;font-size:20px}.vsum small,.vlist h3 small{color:var(--mute);font-size:14px}' +
    '.vcard{width:100%;margin-bottom:14px}.vlist{margin-top:16px}' +
    '.vrow{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--line)}' +
    '.vsay{flex:none;width:44px;height:44px;border:0;border-radius:14px;background:#efeaff;font-size:18px;cursor:pointer}' +
    '.vw{flex:1;min-width:0}.vw b{display:block;font-size:19px}.vw small{color:var(--mute);font-size:14px}' +
    '.vdots{display:flex;gap:5px}.vdots i{width:10px;height:10px;border-radius:50%;background:var(--line)}.vdots i.on{background:var(--mint)}' +
    '.vex{margin-top:8px;font-size:17px;text-align:center}.vhint{font-size:15px;color:var(--mute);margin-top:8px;text-align:center}.vhint summary{cursor:pointer;padding:6px}' +
    '.vslots{display:flex;justify-content:center;gap:5px;margin:4px 0 14px}' +
    '#app .qbox .vko{font-size:28px;line-height:1.35;word-break:keep-all}#app .vko~.sub,.vq{text-align:center}.vslot{flex:0 1 34px;min-width:0;height:44px;border-radius:10px;background:#fff;border:2px solid var(--line);color:var(--ink);display:flex;align-items:center;justify-content:center;font-size:23px}' +
    '.vslots.long{gap:3px}.vslots.long .vslot{font-size:19px}.vslot.ok{background:#d9fbef;border-color:var(--mint)}.vslot.no{background:#ffe3e3;border-color:var(--bad)}' +
    '.vtiles{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:14px}' +
    '.vtile{width:48px;height:48px;border:0;border-radius:14px;background:#fff;color:var(--ink);font-size:23px;font-family:var(--body);box-shadow:0 4px 0 rgba(0,0,0,.16);cursor:pointer}' +
    '.vtile[disabled]{opacity:.3;box-shadow:none}#choices .btn[disabled]{opacity:.45}';
  document.head.appendChild(css);
})();
