/* 끝판대장 불용(12/23 사장님 승인). 지금 학년의 다섯 과목 보스를 모두 이기면 싸울 수 있어요.
   과목 월드가 아니라 W.worlds에는 넣지 않고, 단원 찾기와 문제 만들기에서만 따로 알아봐요. boot.js 앞에 불러요 */
(function () {
  var N = 10, VIDEO = 'img/boss-final.mp4';
  var FW = { id: 'final', name: '불용의 성', sub: '마지막 결전', hue: 8, skyA: '#3a0d1e', skyB: '#d9542b', adaptive: false, stages: [] };
  function isFinal(id) { return id === 'final-g' + W.grade; }
  function stage() {
    return { id: 'final-g' + W.grade, name: '끝판대장 불용', mon: ['불용', 'dragon'], gen: null, n: N, boss: true, final: true, world: 'final', idx: 0, w: FW };
  }
  W.finalStage = stage;

  var world = W.world, list = W.stageList, find = W.find, all = W.allStages, unlocked = W.unlocked, make = W.make;
  W.world = function (id) { return id === 'final' ? FW : world(id); };
  W.stageList = function (w) { return w === FW ? [stage()] : list(w); };
  W.find = function (id) { return isFinal(id) ? stage() : find(id); };
  W.allStages = function () { return all().concat(stage()); };
  W.unlocked = function (s) { return s.final ? R.bossCount() >= W.worlds.length : unlocked(s); };
  /* 다섯 과목을 두 문제씩. 순서는 싸울 때마다 섞어요 */
  W.make = function (s) {
    if (!s.final) return make(s);
    var B = A.B, order = B.order || (B.order = G.shuffle(W.worlds.map(function (w) { return w.id; })));
    var w = world(order[B.i % order.length]), bs = list(w);
    return make(bs[bs.length - 1]);
  };

  R.titles.push({ id: 'dragon', name: '불용을 이긴 영웅', desc: '끝판대장 불용 물리치기', ok: function () {
    return Object.keys(S.s.prog).some(function (k) { return /^final-g/.test(k) && S.s.prog[k].stars > 0; });
  } });

  /* 배경: 붉은 하늘과 검은 성 */
  var scene = Art.scene;
  Art.scene = function (id) {
    if (id !== 'final') return scene(id);
    return '<svg class="scene" viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="skfinal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + FW.skyA + '"/><stop offset="1" stop-color="' + FW.skyB + '"/></linearGradient></defs>' +
      '<rect width="400" height="200" fill="url(#skfinal)"/><circle cx="200" cy="96" r="92" fill="#ffc46b" opacity=".6"/>' +
      '<path d="M0 200V96L18 66 36 96V150H70V120L82 100 94 120V176H306V120L318 100 330 120V150H364V96L382 66 400 96V200Z" fill="#1d0a18" opacity=".8"/></svg>';
  };

  /* 월드 지도 카드 */
  A.finalCard = function () {
    var s = stage(), open = W.unlocked(s), won = W.stars(s.id) > 0;
    return '<button class="wcard" data-act="stage:' + s.id + '"><div class="wscene">' + Art.scene('final') + '<div class="wmon">' + Art.monsterOf(s, { shadow: !won }) + '</div></div>' +
      '<div class="wtxt"><b>' + (open ? '끝판대장 불용' : '🔒 끝판대장') + '</b><small>' + (open ? '다섯 과목 문제가 섞여 나와요' : '다섯 과목 보스를 모두 이기면 열려요') + '</small>' +
      '<div class="wprog"><div style="width:' + Math.round(R.bossCount() / W.worlds.length * 100) + '%"></div></div><small>이긴 보스 ' + R.bossCount() + '/' + W.worlds.length + (won ? ' · ★ ' + W.stars(s.id) + '/3' : '') + '</small></div></button>';
  };

  var intro = A.stageIntro;
  A.stageIntro = function (id) {
    if (isFinal(id) && !W.unlocked(stage())) { V.toast('다섯 과목 보스를 모두 이기면 만날 수 있어요. 지금 ' + R.bossCount() + '마리 이겼어요', 2600); return; }
    intro.apply(this, arguments);
  };

  /* 처음 싸울 때 한 번만 등장 영상을 보여 줘요(config.js bossVideo). 받지 못하거나 늦으면 바로 싸워요 */
  var start = A.startStage;
  A.startStage = function (id) {
    if (!isFinal(id) || !W.unlocked(stage()) || S.s.finalSeen || !APP_CFG.bossVideo) return start(id);
    if (document.querySelector('.bossin')) return;
    var m = document.createElement('div'), ended = false, timer;
    m.className = 'modal bossin';
    m.innerHTML = '<div class="bossbox"><video playsinline preload="auto"></video><button class="btn ghost" type="button">건너뛰기</button></div>';
    var v = m.querySelector('video');
    function done(fight) {
      if (ended) return;
      ended = true; clearTimeout(timer);
      v.pause(); v.removeAttribute('src'); v.load();
      m.remove();
      if (fight) { S.s.finalSeen = true; S.save(); start(id); } else Snd.refresh();
    }
    m.addEventListener('click', function (ev) {
      if (ev.target.closest('button')) done(true);
      else if (!ev.isTrusted) done(false);     /* 휴대폰 뒤로가기(exit_hook.js): 싸우지 않고 지도로 */
    });
    v.addEventListener('playing', function () { clearTimeout(timer); timer = setTimeout(function () { done(true); }, 8000); });
    v.addEventListener('ended', function () { done(true); });
    v.addEventListener('error', function () { done(true); });
    timer = setTimeout(function () { done(true); }, 4000);
    Snd.stop();
    v.muted = !S.s.sound;
    v.src = VIDEO;
    document.body.appendChild(m);
    var p = v.play();
    if (p && p.catch) p.catch(function () { done(true); });
  };
})();
