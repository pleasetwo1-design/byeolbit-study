/* 화면 1: 처음 화면, 홈, 월드 지도, 도감, 상점 */
var A = {};
A.tab = 'pet'; A.ctab = 'mon';

A.lvLabel = function (stage) {
  var w = W.world(stage.world);
  if (stage.boss || !w.adaptive) return '';
  var lv = W.level(stage);
  return '<span class="lvtag lv' + lv + '">난이도 ' + ['', '쉬움', '보통', '어려움'][lv] + '</span>';
};
A.nextStage = function () {
  var all = W.allStages(), i, best = null;
  for (i = 0; i < all.length; i++) if (W.unlocked(all[i]) && W.stars(all[i].id) === 0) return all[i];
  for (i = 0; i < all.length; i++) if (W.unlocked(all[i]) && W.stars(all[i].id) < 3 && (!best || W.stars(all[i].id) < W.stars(best.id))) best = all[i];
  return best || all[0];
};

/* 미션 바로가기: 지정한 월드들 중 아직 안 깬 스테이지, 없으면 별이 가장 적은 스테이지 */
A.nextIn = function (ids) {
  var list = [], i, best = null;
  W.allStages().forEach(function (s) { if (ids.indexOf(s.world) >= 0 && !s.boss && W.unlocked(s)) list.push(s); });
  for (i = 0; i < list.length; i++) if (W.stars(list[i].id) === 0) return list[i];
  for (i = 0; i < list.length; i++) if (!best || W.stars(list[i].id) < W.stars(best.id)) best = list[i];
  return best;
};
A.mission = function (go) {
  if (go === 'reading') return A.reading();
  var st;
  if (go === 'math') st = A.nextIn(['math']);
  else if (go === 'lang') {
    var ko = A.nextIn(['korean']), en = A.nextIn(['english']);
    st = (ko && en) ? (W.stars(ko.id) <= W.stars(en.id) ? ko : en) : (ko || en);
  } else st = A.nextStage();
  if (st) A.stageIntro(st.id); else A.map();
};

/* 처음 한 번: 이름 정하기 */
A.isPublic = function () { return true; };
/* 학년 고르기 (준비된 학년만 누를 수 있어요) */
A.gradePick = function () {
  var gs = APP_CFG.grades, cur = S.s.grade || 0;
  if (!cur) { cur = 5; S.s.grade = cur; W.useGrade(cur); }
  return '<div class="card"><h3>몇 학년이에요?</h3><div class="grid2 grp">' + gs.map(function (x) {
    return '<button class="btn ' + (x.g === cur ? '' : 'ghost') + '" ' + (x.ready ? 'data-act="grade:' + x.g + '"' : 'disabled') + '>' + x.g + '학년</button>';
  }).join('') + '</div></div>';
};
/* 월드 지도 위: 지금 학년만 보여 줌. 학년 바꾸기는 설정(보호자 비밀번호)이나 부모 폰에서 */
A.gradeBar = function () {
  return '<p class="hint light" style="margin:0 0 10px">' + W.grade + '학년 공부 중 · ' + (S.s.link && S.s.link.pl ? '학년은 부모님 폰에서 바꿔요' : '학년은 보호자 설정에서 바꿔요') + '</p>';
};
/* 보호자 화면 설정 안의 학년 버튼 */
A.gradeSet = function () {
  return '<div style="margin:4px 0 12px"><b>학년</b><div class="grid2" style="margin-top:6px">' + APP_CFG.grades.filter(function (x) { return x.ready; }).map(function (x) {
    return '<button class="btn ' + (x.g === W.grade ? '' : 'ghost') + '" data-act="gradeset:' + x.g + '">' + x.g + '학년</button>';
  }).join('') + '</div></div>';
};

A.intro = function () {
  Snd.want = 'home';
  V.render(
    '<div class="intro"><div class="intro-av">' + V.avatar('big') + '</div>' +
    '<h1>별빛공부</h1><p class="hint light">문제를 풀어 몬스터를 물리치고, 별을 모아 나만의 캐릭터를 꾸며요!</p>' +
    A.gradePick() +
    '<div class="card"><h3>별명을 정해 주세요</h3><p class="hint">진짜 이름 말고 별명을 써 주세요. 이 기기 안에만 저장돼요.</p><input id="nm" class="field" maxlength="8" placeholder="별명 (최대 8글자)" value="' + V.esc(S.s.name === '별이' ? '' : S.s.name) + '">' +
    '<button class="btn" data-act="introgo">모험 시작!</button></div></div>'
  );
};

A.home = function () {
  A.rback = 'home';
  Snd.music('home');
  var s = S.s, pct = s.xp % 100, nx = A.nextStage(), due = S.dueWrong().length;
  V.render(
    V.top(null) +
    '<div class="hm"><div class="hm-l">' +
    '<div class="stage m1" style="background:' + V.bgCss() + '"><div class="stage-av">' + V.avatar() + '</div>' +
    '<div class="nm">' + V.esc(s.name) + ' · Lv.' + S.level() + '</div><div class="bar"><div style="width:' + pct + '%"></div></div></div>' +
    '<button class="btn go m2" data-act="map"><span class="go-mon go-map">🗺️</span><span class="go-t">월드 지도<small>다음 모험: ' + V.esc(A.subjName(nx.world) + nx.name) + '</small></span></button>' +
    '</div><div class="hm-r"></div></div><div class="hm2"><div class="grid2 m5" style="margin-bottom:12px">' +
    '<button id="diagbtn" class="sub-tile" data-act="diag"><span>📋</span>진단평가<small>살펴볼 단원을 찾아요</small></button>' +
    '<button class="sub-tile" data-act="wrong"><span>🗒️</span>오답 복습<small>오늘 할 문제 ' + due + '개</small></button>' +
    '<button class="sub-tile" data-act="shop"><span>🛍️</span>꾸미기 상점<small>🪙 ' + s.coins + '</small></button>' +
    '<button class="sub-tile" data-act="ctab:title"><span>🏅</span>칭호<small>' + s.titles.length + '/' + R.titles.length + '</small></button></div>' +
    '<div class="grid2 m6"><button class="btn ghost" data-act="plink">' + (S.s.link && S.s.link.send ? '👪 부모님과 연결됨' : '👪 부모님 연결') + '</button><div id="plbtn"><button class="btn ghost" data-act="kidset">⚙️ 설정</button></div></div></div>'
  );
};

/* ---------- 월드 지도 ---------- */
/* 12/22 사장님: '이어서 모험'은 월드 지도 안 맨 앞에, 다른 과목 칸과 같은 크기로. 과목 칸마다 다음 단원을 보여 줘요 */
A.map = function () {
  A.rback = 'map';
  Snd.music('home');
  var nx = A.nextStage();
  var go = '<button class="wcard wgo" id="gonext" data-act="go:' + nx.id + '"><div class="wscene">' + Art.scene(nx.world) + '<div class="wmon">' + Art.monsterOf(nx) + '</div></div>' +
    '<div class="wtxt"><b>' + (Object.keys(S.s.prog).length ? '이어서 모험!' : '첫 모험 시작!') + '</b><small>' + V.esc(A.subjName(nx.world) + nx.name) + '</small><small>누르면 바로 시작해요</small></div></button>';
  var cards = W.worlds.map(function (w) {
    var list = W.stageList(w), st = 0, cl = 0;
    list.forEach(function (s) { st += W.stars(s.id); if (W.stars(s.id) > 0) cl++; });
    return '<button class="wcard" data-act="world:' + w.id + '"><div class="wscene">' + Art.scene(w.id) + '<div class="wmon">' + Art.monsterOf(list[list.length - 1], { shadow: W.stars(W.bossId(w)) === 0 }) + '</div></div>' +
      '<div class="wtxt"><b>' + w.name + '</b><small>' + w.sub + '</small><small>다음 단원: ' + V.esc(A.nextOf(w.id).name) + '</small><div class="wprog"><div style="width:' + Math.round(cl / list.length * 100) + '%"></div></div><small>' + cl + '/' + list.length + ' 클리어 · ★ ' + st + '/' + (list.length * 3) + '</small></div></button>';
  }).join('');
  var rd = '<button class="wcard" data-act="reading"><div class="wscene wread">📖</div><div class="wtxt"><b>독서 기록</b><small>책 기록장 · 독서 타이머</small><small>신문 요약</small><small>지금까지 ' + S.s.reads.length + '권 기록</small></div></button>';
  V.render(V.top('home', '월드 지도') + A.gradeBar() + '<div class="wlist">' + go + cards + A.finalCard() + rd + '</div>');
};

A.world = function (id) {
  var w = W.world(id), list = W.stageList(w);
  Snd.music(w.id === 'reading' ? 'reading' : 'home');
  var nodes = list.map(function (s, i) {
    var un = W.unlocked(s), stars = W.stars(s.id), seen = stars > 0;
    return '<button class="node ' + (i % 2 ? 'r' : 'l') + (un ? '' : ' locked') + (s.boss ? ' boss' : '') + '" data-act="stage:' + s.id + '">' +
      '<span class="nmon">' + Art.monsterOf(s, { shadow: !seen }) + (un ? '' : '<span class="padlock">🔒</span>') + '</span>' +
      '<span class="ntxt"><b>' + V.esc(s.name) + '</b>' +
      (s.boss ? '<small>보스전 · ' + s.n + '문제</small>' : (un ? '<small>' + (seen ? V.esc(s.mon[0]) : '도전해 봐요') + '</small>' : '')) +
      (un ? V.starsRow(stars) + A.lvLabel(s) : '<small>' + (s.boss ? '앞 단원을 모두 마치면 열려요' : '앞 단원을 마치면 열려요') + '</small>') + '</span></button>';
  }).join('');
  V.render(V.top('map', w.name) + '<div class="whead">' + Art.scene(w.id) + '<div class="wtitle"><b>' + w.name + '</b><small>' + w.sub + '</small></div></div><div class="path">' + nodes + '</div>');
};

A.stageIntro = function (id) {
  var s = W.find(id);
  if (!W.unlocked(s)) { V.toast(s.boss ? '앞 단원을 모두 마치면 열려요' : '앞 단원을 마치면 열려요'); return; }
  var p = S.s.prog[id], best = p ? p.best + '/' + s.n : '아직 없어요';
  V.modal('<div class="intro-mon">' + Art.monsterOf(s, { shadow: false }) + '</div><h3>' + (s.boss ? '보스전! ' : '') + V.esc(s.name) + '</h3>' +
    '<div class="hint">' + (s.final ? '다섯 과목 문제가 두 개씩 나와요. ' : s.boss ? '이 월드의 모든 단원이 섞여 나와요. ' : '') + s.n + '문제 · 하트 ' + (s.boss ? 4 : 3) + '개 · 최고 기록 ' + best + '</div>' +
    '<div style="margin:8px 0">' + V.starsRow(W.stars(id)) + ' ' + A.lvLabel(s) + '</div>' +
    '<button class="btn" data-act="go:' + id + '" data-close>도전!</button><div style="height:8px"></div><button class="btn ghost" data-close>닫기</button>');
};

/* ---------- 도감과 칭호 ---------- */
A.coll = function () {
  Snd.music('home');
  var tabs = '<div class="tabs"><button class="' + (A.ctab === 'mon' ? 'on' : '') + '" data-act="ctab:mon">몬스터 도감</button><button class="' + (A.ctab === 'title' ? 'on' : '') + '" data-act="ctab:title">칭호</button></div>';
  var body = '';
  if (A.ctab === 'mon') {
    W.worlds.concat(W.world('final')).forEach(function (w) {
      body += '<h3 class="wh">' + w.name + '</h3><div class="cgrid">';
      W.stageList(w).forEach(function (s) {
        var got = W.stars(s.id) > 0;
        body += '<button class="ccard ' + (got ? '' : 'no') + (s.boss ? ' boss' : '') + '" data-act="card:' + s.id + '"><span class="cm">' + Art.monsterOf(s, { shadow: !got }) + '</span><b>' + (got ? V.esc(s.mon[0]) : '???') + '</b></button>';
      });
      body += '</div>';
    });
  } else {
    body = '<div class="card list">' + R.titles.map(function (t) {
      var have = S.s.titles.indexOf(t.id) >= 0;
      return '<div class="li tt ' + (have ? 'have' : '') + '"><b>' + (have ? '🏅 ' : '🔒 ') + t.name + '</b><div class="meta">' + t.desc + (have ? '' : ' · 달성하면 🪙20') + '</div></div>';
    }).join('') + '</div>';
  }
  V.render(V.top('home', '도감과 칭호') + '<div class="hint light" style="margin-bottom:8px">몬스터 ' + W.allStages().filter(function (s) { return W.stars(s.id) > 0; }).length + '/' + W.allStages().length + '종 · 별 ' + S.totalStars() + '개</div>' + tabs + body);
};
A.card = function (id) {
  var s = W.find(id), got = W.stars(id) > 0, m = S.s.mast[id];
  V.modal('<div class="intro-mon">' + Art.monsterOf(s, { shadow: !got }) + '</div><h3>' + (got ? V.esc(s.mon[0]) : '???') + '</h3>' +
    '<div class="hint">' + (got ? V.esc(W.world(s.world).name) + ' · ' + V.esc(s.name) : '이 스테이지를 깨면 만날 수 있어요') + '</div>' +
    (got ? '<div style="margin:8px 0">' + V.starsRow(W.stars(id)) + ' ' + A.lvLabel(s) + '</div>' : '') + '<button class="btn ghost" data-close>닫기</button>');
};

/* ---------- 상점 ---------- */
A.shop = function () {
  Snd.music('home');
  var tabs = [['pet', '친구'], ['hat', '모자'], ['face', '얼굴'], ['side', '소품'], ['bg', '배경'], ['gift', '🎁 선물']];
  var th = tabs.map(function (t) { return '<button class="' + (A.tab === t[0] ? 'on' : '') + '" data-act="tab:' + t[0] + '">' + t[1] + '</button>'; }).join('');
  var items = A.tab === 'gift' ? A.giftHtml() : (S.ITEMS.filter(function (x) { return x.type === A.tab; }).map(function (it) {
    var own = S.s.owned.indexOf(it.id) >= 0, on = S.s.eq[it.type] === it.id;
    return '<button class="item ' + (on ? 'eq' : '') + (own ? '' : ' lock') + '" data-act="buy:' + it.id + '"><span class="e">' + Art.itemIcon(it.id) + '</span>' + it.name + '<br>' +
      (on ? '착용 중' : own ? '내 것' : '🪙 ' + it.price) + '</button>';
  }).join(''));
  V.render(
    V.top('home', '상점') +
    '<div class="stage" style="background:' + V.bgCss() + '"><div class="stage-av">' + V.avatar() + '</div><div class="nm">' + V.esc(S.s.name) + '</div></div>' +
    '<div class="tabs">' + th + '</div>' + (A.tab === 'gift' ? items : '<div class="shop">' + items + '</div>')
  );
};
A.buy = function (id) {
  var it = S.item(id); if (!it) return;
  var s = S.s, own = s.owned.indexOf(id) >= 0;
  if (!own) {
    if (s.coins < it.price) { V.toast('코인이 부족해요. 문제를 풀어서 모아 봐요!'); return; }
    V.modal('<div class="intro-mon" style="font-size:54px">' + Art.itemIcon(it.id) + '</div><h3>' + V.esc(it.name) + '</h3>' +
      '<div class="hint">🪙 ' + it.price + ' 코인으로 살까요?<br>(지금 코인 ' + s.coins + ' → ' + (s.coins - it.price) + ')</div>' +
      '<button class="btn" data-act="buyok:' + id + '" data-close>구매하기</button><div style="height:8px"></div><button class="btn ghost" data-close>취소</button>');
    return;
  }
  A.buyok(id);
};
A.buyok = function (id) {
  var it = S.item(id); if (!it) return;
  var s = S.s, own = s.owned.indexOf(id) >= 0;
  if (!own) {
    if (s.coins < it.price) { V.toast('코인이 부족해요. 문제를 풀어서 모아 봐요!'); return; }
    s.coins -= it.price; s.owned.push(id); V.beep('coin'); V.toast(it.name + ' 획득!');
  }
  if (s.eq[it.type] === id && it.type !== 'pet' && it.type !== 'bg') s.eq[it.type] = '';
  else s.eq[it.type] = id;
  S.save(); A.shop();
};

/* ---------- 부모님 선물 ---------- */
A.giftHtml = function () {
  var s = S.s, wait = (s.gifts || []).map(function (g, i) { return { g: g, i: i }; }).filter(function (x) { return !x.g.done; });
  var h = '<div class="card"><h3>부모님께 선물 받기</h3><div class="hint">코인을 내면 부모님이 선물을 준비해 줘요. 내 코인 🪙 ' + s.coins + '</div></div>';
  if (wait.length) h += '<div class="card list"><h3>받을 선물</h3>' + wait.map(function (x) { return '<div class="li">' + x.g.e + ' ' + V.esc(x.g.n) + '<div class="meta">' + x.g.date + ' 신청 · 보호자에게 보여 주면 받을 수 있어요</div></div>'; }).join('') + '</div>';
  h += '<div class="glist">' + (s.giftList || []).map(function (g, i) {
    return '<button class="gift' + (s.coins < g.p ? ' lock' : '') + '" data-act="gift:' + i + '"><span class="e">' + g.e + '</span><span class="gn">' + V.esc(g.n) + '</span><span class="gp">🪙 ' + g.p + '</span></button>';
  }).join('') + '</div>';
  return h;
};
A.gift = function (i) {
  var s = S.s, g = (s.giftList || [])[+i]; if (!g) return;
  if (s.coins < g.p) { V.toast('코인이 부족해요. 문제를 풀어서 모아 봐요!'); return; }
  V.modal('<div class="intro-mon" style="font-size:54px">' + g.e + '</div><h3>' + V.esc(g.n) + '</h3>' +
    '<div class="hint">🪙 ' + g.p + ' 코인을 내고 부모님께 선물을 받을까요?<br>(지금 코인 ' + s.coins + ' → ' + (s.coins - g.p) + ')</div>' +
    '<button class="btn" data-act="giftok:' + i + '" data-close>선물 받기</button><div style="height:8px"></div><button class="btn ghost" data-close>취소</button>');
};
A.giftok = function (i) {
  var s = S.s, g = (s.giftList || [])[+i]; if (!g) return;
  if (s.coins < g.p) { V.toast('코인이 부족해요. 문제를 풀어서 모아 봐요!'); return; }
  s.coins -= g.p; s.gifts = s.gifts || [];
  s.gifts.push({ e: g.e, n: g.n, p: g.p, date: S.today(), done: false });
  S.save(); V.beep('coin'); V.toast('선물을 신청했어요! 부모님께 말해요 🎁'); A.shop();
};
A.givedone = function (i) { var g = (S.s.gifts || [])[+i]; if (g) { g.done = true; S.save(); V.toast('전달 완료로 표시했어요'); A.parentView(); } };
A.giftdel = function (i) { var l = S.s.giftList; if (l && l[+i]) { l.splice(+i, 1); S.save(); A.parentView(); } };
A.giftadd = function () {
  var n = document.getElementById('gn').value.trim(), p = parseInt(document.getElementById('gp').value, 10), e = document.getElementById('ge').value.trim() || '🎁';
  if (!n || !(p > 0)) { V.toast('선물 이름과 코인(숫자)을 적어 주세요'); return; }
  S.s.giftList = S.s.giftList || []; S.s.giftList.push({ e: e.slice(0, 2), n: n.slice(0, 20), p: Math.min(p, 99999) });
  S.save(); V.toast('선물을 추가했어요'); A.parentView();
};

