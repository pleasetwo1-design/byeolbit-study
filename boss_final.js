/* 끝판대장 불용(12/23 사장님 승인). 지금 학년의 다섯 과목 보스를 모두 이기면 싸울 수 있어요.
   과목 월드가 아니라 W.worlds에는 넣지 않고, 단원 찾기와 문제 만들기에서만 따로 알아봐요. boot.js 앞에 불러요 */
(function () {
  var N = 10;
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

  /* 처음 싸울 때 한 번만 등장 장면을 보여 줘요(config.js bossIntro). 영상 파일 없이 앱 그림을 움직여서 만들어요.
     그림을 받지 못하거나 '움직임 줄이기'를 켠 기기에서는 바로 싸워요 */
  var FLAME = '<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M52 4C60 30 92 44 92 78 92 102 74 116 50 116S8 102 8 78C8 60 20 52 24 34 34 40 36 48 36 56 46 44 54 28 52 4Z" fill="#f4511e" stroke="#2b1640" stroke-width="5" stroke-linejoin="round"/>' +
    '<path d="M54 48C60 62 76 68 76 86 76 100 64 108 50 108S24 100 24 86C24 76 32 72 36 64 42 68 43 72 43 76 50 70 55 60 54 48Z" fill="#ffb300"/><path d="M52 78C56 84 63 88 63 96 63 103 57 106 50 106S37 103 37 96C37 90 46 86 52 78Z" fill="#fff176"/></svg>';
  function play(m, el, frames, at, ms, ease) { m.push(el.animate(frames, { delay: at, duration: ms, easing: ease || 'linear', fill: 'both' })); }
  A.bossIntro = function (done) {
    var m = document.createElement('div'), run = [], ended = false, timers = [];
    m.className = 'modal bossin';
    m.innerHTML = '<div class="bossbox"><div class="bscene"><div class="bshake">' + Art.scene('final') +
      '<div class="bglow"></div><div class="bdust"></div><img class="bdrag" alt="" src="img/mon/b-dragon.webp"><div class="bfire"></div></div>' +
      '<div class="bflash"></div><div class="btitle"><small>끝판대장</small>불용 등장!</div></div><button class="btn ghost" type="button">건너뛰기</button></div>';
    function $(c) { return m.querySelector(c); }
    function end(fight) {
      if (ended) return;
      ended = true; timers.forEach(clearTimeout); m.remove(); done(fight);
    }
    m.addEventListener('click', function (ev) {
      if (ev.target.closest('button')) end(true);
      else if (!ev.isTrusted) end(false);     /* 휴대폰 뒤로가기(exit_hook.js): 싸우지 않고 지도로 */
    });
    var d = $('.bdrag'), fire = $('.bfire'), i, f, p;
    d.onerror = function () { end(true); };
    timers.push(setTimeout(function () { end(true); }, 3000));      /* 그림이 늦으면 기다리지 않아요 */
    d.onload = function () {
      if (ended) return;
      timers.forEach(clearTimeout); timers = [];
      /* 그림자로 내려와서 쿵 → 불빛에 모습이 드러나요 */
      play(run, d, [{ transform: 'translateY(-115%) scale(.6,.7)' }, { transform: 'translateY(-50%) scale(1,.8)', offset: 0.4 }, { transform: 'translateY(-22%) scale(.86,1.02)', offset: 0.7 }, { transform: 'none' }], 0, 750, 'ease-in');
      play(run, d, [{ transform: 'none' }, { transform: 'scale(1.1,.86)' }, { transform: 'scale(.97,1.05)' }, { transform: 'none' }], 750, 380, 'ease-out');
      play(run, $('.bshake'), [0, -9, 8, -6, 4, 0].map(function (y) { return { transform: 'translateY(' + y + 'px)' }; }), 750, 380);
      play(run, $('.bdust'), [{ opacity: 0, transform: 'scale(.3,.4)' }, { opacity: 0.9, transform: 'scale(.9,1)', offset: 0.4 }, { opacity: 0, transform: 'scale(1.3,1.2)' }], 740, 600, 'ease-out');
      play(run, d, [{ filter: 'brightness(0)' }, { filter: 'brightness(1)' }], 1080, 160);
      play(run, $('.bflash'), [{ opacity: 0 }, { opacity: 0.75 }, { opacity: 0 }], 1040, 300);
      /* 숨을 들이마시고 불을 뿜어요. 불꽃은 입에서 왼쪽 아래로 커지며 날아가요 */
      play(run, d, [{ transform: 'none' }, { transform: 'rotate(5deg) scale(1.04)', offset: 0.18 }, { transform: 'rotate(-5deg) scale(1.03)', offset: 0.32 }, { transform: 'rotate(-4deg) scale(1.03)', offset: 0.85 }, { transform: 'none' }], 1250, 1450, 'ease-in-out');
      play(run, $('.bglow'), [{ opacity: 0 }, { opacity: 0.9, offset: 0.3 }, { opacity: 0.8, offset: 0.7 }, { opacity: 0 }], 1600, 1100);
      for (i = 0; i < 26; i++) {
        f = document.createElement('i'); f.innerHTML = FLAME; fire.appendChild(f);
        p = ((i * 7) % 11) / 10 - 0.5;                       /* 위아래로 고르게 흩어요(매번 같은 모양) */
        play(run, f, [{ opacity: 1, transform: 'translate(0,0) rotate(-95deg) scale(.18)' },
          { opacity: 1, transform: 'translate(-330%,' + (110 + p * 130) + '%) rotate(' + (-80 + p * 30) + 'deg) scale(1)', offset: 0.72 },
          { opacity: 0, transform: 'translate(-440%,' + (150 + p * 220) + '%) rotate(' + (-60 + p * 60) + 'deg) scale(1.25)' }], 1640 + i * 30, 560, 'ease-out');
        f.style.visibility = 'hidden';
        play(run, f, [{ visibility: 'hidden' }, { visibility: 'visible', offset: 0.01 }, { visibility: 'visible' }], 1639 + i * 30, 562);
      }
      play(run, $('.btitle'), [{ opacity: 0, transform: 'scale(2.2) rotate(-6deg)' }, { opacity: 1, transform: 'scale(.94) rotate(-3deg)', offset: 0.7 }, { opacity: 1, transform: 'scale(1) rotate(-3deg)' }], 2350, 300, 'ease-out');
      timers.push(setTimeout(function () { Snd.sfx('hit'); }, 750), setTimeout(function () { Snd.sfx('win'); }, 2350), setTimeout(function () { end(true); }, 3600));
    };
    document.body.appendChild(m);
    m.seek = function (t) { run.forEach(function (x) { x.pause(); x.currentTime = t; }); };    /* 화면 시험에서 한 장면씩 볼 때 */
    return m;
  };

  var start = A.startStage;
  A.startStage = function (id) {
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinal(id) || !W.unlocked(stage()) || S.s.finalSeen || !APP_CFG.bossIntro || still || !Element.prototype.animate) return start(id);
    if (document.querySelector('.bossin')) return;
    Snd.stop();
    A.bossIntro(function (fight) {
      if (fight) { S.s.finalSeen = true; S.save(); start(id); } else Snd.refresh();
    });
  };
})();
