/* 12/20 사장님 요청 묶음: 부모님 연결 버튼, 보호자 화면 카테고리, 짧은 연결 코드, 아이 설정, 직접 적는 선물, 상점 미리보기·장바구니 */
(function () {
  var CFG = window.SYNC_CFG || {};
  function rpc(fn, body) {
    return fetch(CFG.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.status === 204 ? null : r.json(); });
  }

  /* 배경음악: 다시 넣되 처음엔 꺼짐(아이 설정에서 켬) */
  Snd.OFF = false;
  function mig() {
    if (!S.s) return;
    if (!S.s.bgm2) { S.s.music = false; S.s.bgm2 = true; S.save(); }
    if (S.s.eq && !('cloth' in S.s.eq)) S.s.eq.cloth = '';
    if (S.wardrobe()) setTimeout(function () { V.toast('옷장이 바뀌었어요! 산 옷에 짝이 되는 하의도 드렸어요 🎁'); }, 1200);
  }

  /* 3) 비밀번호 창: 아직 처음 번호(1234)를 쓰는 기기만 안내, 보호자가 직접 정했으면 안 보여 줌 */
  A.parent = function (then) {
    var dflt = S.s.pin === '1234' && S.s.setBy !== 'parent';
    V.pin(dflt ? '보호자 비밀번호 (처음은 1234)' : '보호자 비밀번호', function (v) {
      if (v === S.s.pin) { A.ptab = then || A.ptab || 'link'; A.parentView(); } else V.toast('비밀번호가 달라요');
    });
  };
  A.acts.parent = function () { A.parent('learn'); };

  /* 2) 홈 아래: '부모님 연결' → 보호자 비밀번호 → 연결 칸. 아이 설정 버튼(8) */
  var oh = A.home;
  A.home = function () {
    mig();
    oh.apply(this, arguments);
  };
  A.acts.kidset = function () {
    var s = S.s;
    V.modal('<h3>⚙️ 설정</h3>' +
      '<button class="btn ghost" data-act="kidsnd" data-close>효과음 ' + (s.sound ? '끄기' : '켜기') + '</button><div style="height:8px"></div>' +
      '<button class="btn ghost" data-act="kidbgm" data-close>배경음악 ' + (s.music ? '끄기' : '켜기') + '</button><div style="height:8px"></div>' +
      '<button class="btn ghost" data-act="kidparent" data-close>🔒 보호자 설정</button><div style="height:8px"></div>' +
      (s.link ? '<button class="btn ghost" data-act="plmanage" data-close>🔒 부모님 연결 관리</button><div style="height:8px"></div>' : '') +
      '<button class="btn" data-close>닫기</button>');
  };
  A.acts.kidsnd = function () { S.s.sound = !S.s.sound; S.save(); V.toast('효과음 ' + (S.s.sound ? '켰어요' : '껐어요')); };
  A.acts.kidbgm = function () { S.s.music = !S.s.music; S.save(); Snd.init(); Snd.refresh(); V.toast('배경음악 ' + (S.s.music ? '켰어요' : '껐어요')); };

  /* 4·7) 카테고리로 나누기. 아이 폰에서는 아래쪽 '연결되면 보호자 화면 숨김' 묶음이 설정과 연결 칸만 남겨요 */
  var TABS = [['learn', '📊', '학습 활동'], ['news', '📰', '신문 요약'], ['gift', '🎁', '선물·칭찬'], ['link', '👪', '아이 폰과 연결'], ['set', '⚙️', '설정']]; /* 1/1 사장님: 설정은 맨 아래 */
  function cat(h) {
    if (/부모 폰|연결/.test(h)) return 'link';
    if (/선물/.test(h)) return 'gift';
    if (/설정/.test(h)) return 'set';
    if (/신문/.test(h)) return 'news';
    return 'learn';
  }
  var opv = A.parentView;
  A.parentView = function () {
    opv.apply(this, arguments);
    var app = document.getElementById('app'), top = app.querySelector('.top');
    var cards = [].slice.call(app.children).filter(function (c) { return c !== top; });
    var cur = A.ptab || 'link', box = document.createElement('div'), nav = document.createElement('div'), body = document.createElement('div');
    box.className = 'pbox'; nav.className = 'pnav'; body.className = 'pbody';
    nav.innerHTML = TABS.map(function (t) { return '<button class="' + (t[0] === cur ? 'on' : '') + '" data-act="ptab:' + t[0] + '"><span>' + t[1] + '</span>' + t[2] + '</button>'; }).join('');
    cards.forEach(function (c) {
      var h = c.querySelector('h3'), k = h ? cat(h.textContent) : 'set';
      if (c.tagName === 'P' || (!h && c.querySelector('a[href*="privacy"]'))) k = 'set';
      if (k === cur) body.appendChild(c); else c.remove();
    });
    if (!body.children.length) body.innerHTML = '<div class="card"><div class="hint">아직 내용이 없어요.</div></div>';
    box.appendChild(nav); box.appendChild(body); app.appendChild(box);
  };
  A.acts.ptab = function (t) { A.ptab = t; A.parentView(); };

  /* 9) 직접 적는 선물(3,000코인). 보호자가 들어주기/거절, 거절하면 코인 돌려줌 */
  var WISH = 3000;
  var ogh = A.giftHtml;
  A.giftHtml = function () {
    return ogh() + '<div class="card"><h3>✍️ 직접 적어서 요청하기</h3><div class="hint">목록에 없는 선물을 적어서 부모님께 부탁해요. 🪙 ' + WISH + ' 코인이 들어요. 들어줄지는 부모님이 정해요. 안 들어주면 코인은 돌려받아요.</div>' +
      '<input id="wish" class="field" maxlength="30" placeholder="예: 핸드폰 바꾸기"><div class="hint" style="margin:-4px 0 8px">이름, 학교, 전화번호는 적지 마세요.</div><button class="btn" data-act="wish">요청하기</button></div>';
  };
  A.acts.wish = function () {
    var t = ((document.getElementById('wish') || {}).value || '').trim(), s = S.s;
    if (!t) { V.toast('받고 싶은 선물을 적어 주세요'); return; }
    if (s.coins < WISH) { V.toast('코인이 ' + WISH + '개 있어야 해요. 문제를 풀어서 모아 봐요!'); return; }
    V.modal('<div class="intro-mon" style="font-size:54px">✍️</div><h3>' + V.esc(t) + '</h3><div class="hint">🪙 ' + WISH + ' 코인을 내고 부모님께 요청할까요?<br>(지금 코인 ' + s.coins + ' → ' + (s.coins - WISH) + ')</div>' +
      '<button class="btn" data-act="wishok" data-close>요청하기</button><div style="height:8px"></div><button class="btn ghost" data-close>취소</button>');
    A._wish = t;
  };
  A.acts.wishok = function () {
    var s = S.s, t = A._wish; if (!t || s.coins < WISH) return;
    s.coins -= WISH; s.gifts = s.gifts || [];
    s.gifts.push({ e: '✍️', n: t.slice(0, 30), p: WISH, date: S.today(), done: false, wish: true });
    S.save(); V.beep('coin'); V.toast('부모님께 요청했어요! 🎁'); A.shop();
  };
  var oga = A.giftAdmin;
  A.giftAdmin = function () {
    var h = oga();
    return h.replace(/<button class="btn mint" style="margin-top:6px" data-act="givedone:(\d+)">전달 완료<\/button>/g, function (m, i) {
      var g = (S.s.gifts || [])[+i];
      if (!g || !g.wish) return m;
      return '<div class="meta">아이가 직접 적은 요청</div><button class="btn mint" style="margin-top:6px" data-act="givedone:' + i + '">들어주기</button><div style="height:6px"></div><button class="btn ghost" data-act="wishno:' + i + '">거절 (코인 돌려주기)</button>';
    });
  };
  A.acts.wishno = function (i) {
    var g = (S.s.gifts || [])[+i]; if (!g || g.done) return;
    g.done = true; g.no = true; S.s.coins += g.p; S.save(); V.toast('거절하고 🪙' + g.p + ' 돌려줬어요'); A.ptab = 'gift'; A.parentView();
  };
  ['givedone', 'giftdel', 'giftadd', 'setinfo', 'togglesound', 'gradeset'].forEach(function (n) {
    var f = A.acts[n]; if (!f) return;
    A.acts[n] = function () { A.ptab = n === 'setinfo' || n === 'togglesound' || n === 'gradeset' ? 'set' : 'gift'; return f.apply(this, arguments); };
  });

  /* 11) 상점: 눌러서 미리보기 → 장바구니 → 구매하기에서 한 번 묻기. 12) 옷 칸 */
  A.cart = A.cart || [];
  var TAB = [['pet', '친구'], ['cloth', '상의'], ['pants', '하의'], ['shoes', '신발'], ['hat', '모자'], ['face', '얼굴'], ['side', '소품'], ['bg', '배경'], ['gift', '🎁 선물']];
  function prevEq() {
    var e = {}, k; for (k in S.s.eq) e[k] = S.s.eq[k];
    A.cart.forEach(function (id) { var it = S.item(id); if (!it) return; if (it.type === 'side') wear(e, id, A.cartAt[id]); else e[it.type] = id; });
    return e;
  }
  /* 소품 4개까지. 자리를 고른 소품은 한 자리에 하나씩이에요 */
  var SPOTS = [['left', '왼쪽'], ['right', '오른쪽'], ['head', '머리'], ['waist', '허리'], ['legs', '다리'], ['', '딱 맞는 자리']];
  A.cartAt = A.cartAt || {};
  function setWorn(e, list) { [0, 1, 2, 3].forEach(function (i) { var w = list[i]; e[['side', 'side2', 'side3', 'side4'][i]] = w ? w.id : ''; e['at' + (i + 1)] = w ? w.at : ''; }); }
  function wear(e, id, at) {
    var l = Art.worn(e).filter(function (w) { return w.id !== id && !(at && w.at === at); });
    l.push({ id: id, at: at || '' }); setWorn(e, l.slice(-4));
  }
  function unwear(e, id) { setWorn(e, Art.worn(e).filter(function (w) { return w.id !== id; })); }
  function isWorn(e, id) { return Art.worn(e).some(function (w) { return w.id === id; }); }
  function pickSpot(it) {
    var now = Art.worn(prevEq());
    V.modal('<div class="intro-mon acc-ico">' + Art.itemIcon(it.id) + '</div><h3>' + V.esc(it.name) + ' 어디에 달까요?</h3><div class="hint">소품은 4개까지 달 수 있어요</div><div class="spots">' +
      SPOTS.filter(function (p) { return p[0] || !Art.hides(it.id); }).map(function (p) {
        var cur = p[0] && now.filter(function (w) { return w.at === p[0]; })[0];
        return '<button class="btn' + (cur ? ' ghost' : '') + '" data-act="acc:' + it.id + ':' + p[0] + '" data-close>' + p[1] + (cur ? '<small>' + V.esc(S.item(cur.id).name) + ' 대신</small>' : '') + '</button>';
      }).join('') + '</div><button class="btn ghost" data-close>취소</button>');
  }
  A.acts.acc = function (arg) {
    var id = arg.split(':')[0], at = arg.split(':')[1] || '';
    var pe = prevEq();
    if (Art.worn(pe).length >= 4 && !Art.worn(pe).some(function (w) { return at && w.at === at; })) { V.toast('소품은 4개까지예요. 달고 있는 것을 하나 눌러서 빼 주세요'); return; }
    if (S.s.owned.indexOf(id) >= 0) { wear(S.s.eq, id, at); S.save(); }
    else {
      A.cart = A.cart.filter(function (x) { return !(at && S.item(x) && S.item(x).type === 'side' && A.cartAt[x] === at); });
      A.cart.push(id); A.cartAt[id] = at;
    }
    A.shop();
  };
  A.shop = function () {
    mig();
    Snd.music('home');
    if (!A.tab) A.tab = 'pet';
    var th = TAB.map(function (t) { return '<button class="' + (A.tab === t[0] ? 'on' : '') + '" data-act="tab:' + t[0] + '">' + t[1] + '</button>'; }).join('');
    var pe = prevEq();
    var items = A.tab === 'gift' ? A.giftHtml() : S.ITEMS.filter(function (x) { return x.type === A.tab; }).map(function (it) {
      var own = S.s.owned.indexOf(it.id) >= 0, on = it.type === 'side' ? isWorn(S.s.eq, it.id) : S.s.eq[it.type] === it.id, inc = A.cart.indexOf(it.id) >= 0;
      return '<button class="item ' + (on ? 'eq' : '') + (inc ? ' incart' : '') + (own ? '' : ' lock') + '" data-act="buy:' + it.id + '"><span class="e">' + Art.itemIcon(it.id) + '</span>' + it.name + '<br>' +
        (on ? '착용 중' : own ? '내 것' : inc ? '🛒 담음' : '🪙 ' + it.price) + '</button>';
    }).join('');
    var tot = A.cart.reduce(function (a, id) { var it = S.item(id); return a + (it ? it.price : 0); }, 0);
    var bar = A.cart.length ? '<div class="cartbar"><div class="cart-t">🛒 ' + A.cart.length + '개<br>🪙 ' + tot + '</div><button class="mini" data-act="cartclr">비우기</button><button class="btn" data-act="cartbuy">구매하기</button></div>' : '';
    /* 12/25 사장님: 캐릭터 창과 종류 단추는 그대로 두고 아이템 칸만 위아래로 움직여요. 다시 그려도 보던 자리를 지켜요 */
    var ol = document.querySelector('.shopl'), keep = ol && A._shopTab === A.tab ? ol.scrollTop : 0;
    A._shopTab = A.tab;
    V.render('<div class="shopv">' + V.top('home', '상점') +
      '<div class="stage" style="background:' + (S.item(pe.bg) && S.item(pe.bg).css || V.bgCss()) + '"><div class="stage-av">' + Art.avatar(pe) + '</div><div class="nm">' + V.esc(S.s.name) + (A.cart.length ? ' · 미리보기' : '') + '</div></div>' +
      '<div class="tabs">' + th + '</div><div class="shopl">' + (A.tab === 'gift' ? items : '<div class="shop">' + items + '</div>') + '</div>' + bar + '</div>', true);
    document.querySelector('.shopl').scrollTop = keep;
    /* 뒤쪽 칸(얼굴·소품·배경)을 골라도 고른 이름이 화면에 보이게 */
    var tb = document.querySelector('.tabs'), ton = tb && tb.querySelector('.on');
    /* PC: 옆으로 밀 수 없으니 마우스 바퀴로 종류 단추 줄을 움직여요 */
    if (tb) tb.addEventListener('wheel', function (ev) { if (ev.deltaY && tb.scrollWidth > tb.clientWidth) { tb.scrollLeft += ev.deltaY; ev.preventDefault(); } }, { passive: false });
    if (ton) tb.scrollLeft = ton.offsetLeft - tb.offsetLeft - (tb.clientWidth - ton.offsetWidth) / 2;
  };
  A.buy = function (id) {
    var it = S.item(id); if (!it) return;
    if (it.type === 'side') {
      if (A.cart.indexOf(id) >= 0) { A.cart.splice(A.cart.indexOf(id), 1); A.shop(); }
      else if (isWorn(S.s.eq, id)) { unwear(S.s.eq, id); S.save(); A.shop(); }
      else if (Art.onBody[id]) A.acts.acc(id);
      else pickSpot(it);
      return;
    }
    if (S.s.owned.indexOf(id) >= 0) { A.buyok(id); return; }
    var i = A.cart.indexOf(id);
    if (i >= 0) A.cart.splice(i, 1);
    else { A.cart = A.cart.filter(function (x) { var y = S.item(x); return !y || y.type !== it.type; }); A.cart.push(id); }
    A.shop();
  };
  A.acts.buy = A.buy;
  A.acts.cartclr = function () { A.cart = []; A.shop(); };
  A.acts.cartbuy = function () {
    var s = S.s, tot = A.cart.reduce(function (a, id) { return a + S.item(id).price; }, 0);
    if (s.coins < tot) { V.toast('코인이 ' + (tot - s.coins) + '개 모자라요. 몇 개를 빼 볼까요?'); return; }
    V.modal('<h3>🛒 ' + A.cart.length + '개를 살까요?</h3><div class="li">' + A.cart.map(function (id) { return V.esc(S.item(id).name); }).join(', ') + '</div>' +
      '<div class="hint">🪙 ' + tot + ' 코인 (지금 ' + s.coins + ' → ' + (s.coins - tot) + ')</div>' +
      '<button class="btn" data-act="cartok" data-close>구매하기</button><div style="height:8px"></div><button class="btn ghost" data-close>취소</button>');
  };
  A.acts.cartok = function () {
    var s = S.s, tot = A.cart.reduce(function (a, id) { return a + S.item(id).price; }, 0);
    if (s.coins < tot) return;
    s.coins -= tot;
    A.cart.forEach(function (id) { var it = S.item(id); if (s.owned.indexOf(id) < 0) s.owned.push(id); if (it.type === 'side') wear(s.eq, id, A.cartAt[id]); else s.eq[it.type] = id; });
    A.cart = []; S.save(); V.beep('coin'); V.toast('샀어요! 바로 입었어요 ✨'); A.shop();
  };
  var ohome = A.acts.home; A.acts.home = function () { A.cart = []; return ohome.apply(this, arguments); };
  A.acts.shop = function () { A.shop(); };
})();

/* 12/20 사장님: 부모 폰이면 부모 화면으로 바로 갈 수 있어야 함 */
(function () {
  var PAR = 'bb_parent_v1';
  function linked() { try { return !!JSON.parse(localStorage.getItem(PAR) || 'null'); } catch (e) { return false; } }
  /* 아이 정보가 없는 부모 폰에서 ← 누르면 첫 화면으로 */
  var oh2 = A.acts.home;
  A.acts.home = function () { if (!S.s.seenIntro) { A.intro(); return; } return oh2.apply(this, arguments); };
  /* 12/22 사장님: 아이 화면에는 부모 화면 버튼을 두지 않음. 같이 쓰는 폰은 홈 아래 '부모님 연결' → 비밀번호 → '아이 기록 보러 가기' */
  /* 12/22 사장님: 부모로 연결된 폰은 열면 언제나 부모 화면부터. 아이 기록은 그대로 두고 위쪽 '아이 화면으로 보기'로 들어가요 */
  var os = A.start;
  /* 폰 하나를 아이와 같이 쓰면(이 폰의 기록을 이 폰에서 봄) 아이가 선물을 스스로 들어줄 수 있어서 보호자 비밀번호를 한 번 물어요 */
  function same() { try { return !!(S.s.link && S.s.link.code === JSON.parse(localStorage.getItem(PAR)).code); } catch (e) { return false; } }
  A.start = function () {
    if (!linked()) return os.apply(this, arguments);
    if (!same()) return A.plView();
    V.render('<div class="top"><div class="grow"><span class="chip">별빛공부</span></div></div>' +
      '<div class="card"><h3>누가 앱을 열었나요?</h3><div class="hint">이 폰은 아이와 같이 쓰는 폰이라 부모 화면은 보호자 비밀번호를 물어봐요.</div><div style="height:10px"></div>' +
      '<button class="btn alt" data-act="plopen">보호자예요 (아이 기록 보기)</button><div style="height:10px"></div><button class="btn" data-act="kidgo">학생이에요 (문제 풀기)</button></div>');
  };
  A.acts.plopen = function () { V.pin('보호자 비밀번호', function (v) { if (v === S.s.pin) A.plView(); else V.toast('비밀번호가 달라요'); }); };
  /* 12/24 사장님: 부모 폰은 부모 화면으로 열리고, '아이 화면으로 보기'를 누르면 아이 화면을 볼 수 있어요(모든 부모 폰).
     여기서 풀어 본 것은 이 폰 안에만 남고 서버로 가지 않아요. 이미 아이 폰으로 쓰던 폰(link.send)은 그대로 둬요 */
  function parOnly() { return linked() && !same() && !(S.s.link && S.s.link.send); }
  /* 레벨과 코인이 연결된 아이의 것으로 보이지 않게 맨 위에 알려요. 이미 아이 폰으로 쓰는 폰은 기록이 서버로 가므로 단추만 둬요(법무 12/24) */
  function parBar() {
    if (!linked() || same()) return;
    document.getElementById('app').insertAdjacentHTML('afterbegin', (parOnly() ? '<div class="parbar"><span>눌러 보는 화면이에요.<br>아이 기록에 포함되지 않아요.</span>' : '<div class="parbar one">') + '<button class="mini" data-act="plview">부모 화면</button></div>');
  }
  /* 12/29 사장님: 부모 화면은 5학년인데 '아이 화면'의 진단평가가 6학년으로 나옴. 눌러 보는 화면은 이 폰에 따로 저장한 학년을 써서 그래요.
     눌러 보는 부모 폰에서는 연결된 아이의 학년을 따라가요(아이 폰의 기록은 건드리지 않아요).
     마지막으로 받은 아이 학년은 연결 정보에 적어 둬요(parent_link.js). 인터넷이 안 되거나 아직 불러오는 중이어도 맞게 */
  function followChild() {
    var n = A.getPar && A.getPar(), g = n && +n.grade;
    if (parOnly() && g && W.byGrade[g]) { W.useGrade(g); if (S.s.grade !== g) { S.s.grade = g; S.save(); } }
  }
  A.acts.kidgo = function () {
    followChild();
    os();
    if (document.querySelector('#app .intro')) parBar();
  };
  var oh3 = A.home;
  A.home = function () {
    followChild();
    oh3.apply(this, arguments);
    if (!linked() || same()) return;
    parBar();
    var b = document.querySelector('#app [data-act="plink"]');
    /* 부모 화면으로 가는 단추는 맨 위에 하나만 둬요(12/24 사장님). 아래에는 설정만 가운데에 남아요 */
    if (b && parOnly()) { b.parentNode.classList.add('one'); b.remove(); }
  };
  /* 부모 폰에서 다시 '부모님 연결'을 만들면 부모가 눌러 본 기록이 서버로 가게 돼요. 만들지 못하게 막아요(법무 12/24). share_link.js가 부르기 전에 봐요 */
  A.parOnly = parOnly;
})();

/* 12/20 사장님: 부모 폰 화면도 왼쪽 카테고리 탭으로 */
(function () {
  /* 아이 폰 보호자 화면과 같은 탭·같은 순서(사장님 12/21 '같은 양식으로') */
  var TABS = [['learn', '📊', '학습 활동'], ['news', '📰', '신문 요약'], ['gift', '🎁', '선물·칭찬'], ['link', '👪', '아이 폰과 연결'], ['set', '⚙️', '설정']]; /* 1/1 사장님: 설정은 맨 아래 */
  var EMPTY = {};
  function cat(h) {
    if (!h) return 'link';
    if (/칭찬|보낸 메시지/.test(h)) return 'gift';
    return 'learn';
  }
  A.plTabs = function () {
    var app = document.getElementById('app'); if (!app) return;
    var top = app.querySelector('.top'), cur = A.pltab || 'learn';
    var cards = [].slice.call(app.children).filter(function (c) { return c !== top; });
    A._plHtml = (top ? top.outerHTML : '') + cards.map(function (c) { return c.outerHTML; }).join('');
    var box = document.createElement('div'), nav = document.createElement('div'), body = document.createElement('div');
    box.className = 'pbox'; nav.className = 'pnav'; body.className = 'pbody';
    nav.innerHTML = TABS.map(function (t) { return '<button class="' + (t[0] === cur ? 'on' : '') + '" data-act="pltab:' + t[0] + '"><span>' + t[1] + '</span>' + t[2] + '</button>'; }).join('');
    cards.forEach(function (c) { var h = c.querySelector('h3'); if (cat(h && h.textContent) === cur) body.appendChild(c); else c.remove(); });
    if (!body.children.length) body.innerHTML = '<div class="card"><div class="hint">' + (EMPTY[cur] || '아직 내용이 없어요.') + '</div></div>';
    box.appendChild(nav); box.appendChild(body); app.appendChild(box);
  };
  A.acts.pltab = function (t) {
    A.pltab = t;
    var app = document.getElementById('app');
    if (A._plHtml && app && app.querySelector('.pnav [data-act^="pltab"]')) { app.innerHTML = A._plHtml; A.plTabs(); window.scrollTo(0, 0); } else A.plView();
  };
  var ops = A.acts.plsend;
  if (ops) A.acts.plsend = function () { A.pltab = 'gift'; return ops.apply(this, arguments); };
})();

/* 12/21 사장님 결정('연결 전까지만 아이 폰에'): 부모 폰과 연결되면 선물·학년·신문 도장은 부모 폰에서.
   부모 폰이 서버에 명령을 남기고(bb_cmd), 아이 폰이 열릴 때 가져가 적용한 뒤 지움(bb_cmds·bb_cmd_done). 사진은 서버로 안 보냄. */
(function () {
  var CFG = window.SYNC_CFG || {}, PAR = 'bb_parent_v1', COINS = [10, 20, 30, 50];
  function rpc(fn, body) {
    return fetch(CFG.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text().then(function (t) { return t ? JSON.parse(t) : null; }); });
  }
  function getPar() { try { return JSON.parse(localStorage.getItem(PAR) || 'null'); } catch (e) { return null; } }
  function gid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(t) { return V.esc(String(t == null ? '' : t)); }
  function grades() { return (window.APP_CFG && APP_CFG.grades || []).filter(function (x) { return x.ready; }).map(function (x) { return +x.g; }); }
  function plLinked() { return !!(S.s && S.s.link && S.s.link.pl); }

  /* ---------- 아이 폰: 부모 폰이 볼 요청 목록 ---------- */
  function ensureIds() { (S.s.gifts || []).forEach(function (g) { if (!g.id) g.id = gid(); }); }
  /* 동의 문구대로 30일이 지난 신청과 신문 글은 서버로 보내지 않아요(다음 전송 때 서버에서도 사라져요) */
  function fresh30(x) { return !x.date || x.date >= S.addDays(-30); }
  /* 30일 동안 처리되지 않은 선물 신청은 닫고 코인을 돌려줘요 */
  function expire() {
    var back = 0;
    (S.s.gifts || []).forEach(function (g) { if (!g.done && !fresh30(g)) { g.done = true; g.no = true; back += +g.p || 0; } });
    if (back) { S.s.coins += back; V.toast('30일이 지난 선물 신청은 닫고 🪙' + back + ' 돌려줬어요'); }
  }
  A.reqData = function () {
    ensureIds();
    return {
      gifts: (S.s.gifts || []).filter(function (g) { return !g.done && fresh30(g); }).slice(0, 20).map(function (g) { return { id: g.id, e: g.e, n: g.n, p: g.p, date: g.date, wish: !!g.wish }; }),
      news: (S.s.news || []).filter(function (e) { return e.status === 'wait' && fresh30(e); }).slice(0, 10).map(function (e) { return { id: e.id, title: e.title, date: e.date, w: e.w, hasPhoto: !!e.hasPhoto }; }),
      grade: S.s.grade || W.grade
    };
  };
  function apply(c) {
    var s = S.s;
    /* 부모 폰이 새로 정한 설정 비밀번호(pin_send.js). 옛 화면은 'news'로 보고 그냥 넘겨요 */
    if (c.pin) { if (A.pinCmd) A.pinCmd(c.pin); return; }
    if (c.t === 'gift') {
      ensureIds();
      var g = (s.gifts || []).filter(function (x) { return x.id === c.id; })[0]; if (!g || g.done) return;
      g.done = true; if (c.no && g.wish) { g.no = true; s.coins += g.p; }
    } else if (c.t === 'grade') {
      var gr = +c.g; if (grades().indexOf(gr) >= 0) { s.grade = gr; W.useGrade(gr); }
    } else if (c.t === 'news') {
      var e = A.entry && A.entry(c.id); if (!e || e.status === 'ok') return;
      e.msg = String(c.msg || '').slice(0, 60); e.coins = COINS.indexOf(+c.coins) >= 0 ? +c.coins : 20;
      e.status = 'ok'; e.seen = false; S.addCoins(e.coins); if (window.R && R.check) R.check();
    } else if (A.cmdExt) A.cmdExt(c);
  }
  A.cmdSync = function () {
    var l = S.s && S.s.link; if (!l || !CFG.url) return Promise.resolve();
    return rpc('bb_cmds', { p_code: l.code, p_ck: A.kidKey(l) }).then(function (r) {
      if (!r) return;
      var was = !!l.pl, wasC = !!l.cons, ids = []; l.pl = !!r.linked; l.cons = !!r.consent; l.done = l.done || [];
      if (r.fam === false) { delete S.s.link; S.save(); if (was && document.querySelector('#app #plbtn')) A.home(); return; }
      var wasS = !!l.send; l.send = !!r.send;
      if (+r.wait && A.askPar) A.askPar();
      if ((l.cons !== wasC || (l.send && !wasS)) && A.linkSync) A.linkSync(true);
      (r.cmds || []).forEach(function (x) {
        if (l.done.indexOf(x.id) < 0) { try { apply(x.c || {}); } catch (e) {} l.done.push(x.id); }
        ids.push(x.id);
      });
      if (l.cons) expire();
      l.done = l.done.slice(-80); S.save();
      if (ids.length) {
        rpc('bb_cmd_done', { p_code: l.code, p_ck: A.kidKey(l), p_ids: ids }).catch(function () {});
        if (A.linkSync) A.linkSync(true);
        V.toast('부모님 폰에서 보낸 내용을 반영했어요');
      }
      if ((ids.length || was !== l.pl) && document.querySelector('#app #plbtn')) A.home();
    }, function () {});
  };
  var oh = A.home, busy = false;
  A.home = function () {
    oh.apply(this, arguments);
    if (busy || !S.s.link) return;
    busy = true; A.cmdSync().then(function () { busy = false; }, function () { busy = false; });
  };

  /* ---------- 아이 폰: 연결되면 보호자 화면 숨김 ---------- */
  var opar = A.parent;
  A.parent = function (then) {
    if (plLinked() && !A._plm) {
      V.modal('<h3>👪 부모님 폰과 연결되어 있어요</h3><div class="hint">선물 들어주기, 학년 바꾸기, 신문 요약 도장은 부모님 폰의 별빛공부에서 해요.</div><div style="height:12px"></div>' +
        '<button class="btn alt" data-act="lnkinvite" data-close>다른 부모님 폰도 연결하기</button><div style="height:8px"></div>' +
        '<button class="btn ghost" data-act="plmanage">연결 관리 (보호자 비밀번호)</button><div style="height:8px"></div><button class="btn" data-close>닫기</button>');
      return;
    }
    return opar.apply(this, arguments);
  };
  /* 12/24 사장님: 아이 폰에서는 부모 화면이 필요 없어요. 비밀번호 뒤에는 '학년·별명·기록 지우기'와 '부모님 연결 관리' 두 칸만 열려요.
     선물·신문 도장·학습 활동은 부모 폰에서 해요 */
  A.acts.plmanage = function () { A._plm = true; A.parent('link'); A._plm = false; };
  A.acts.kidparent = function () { A._plm = true; A.parent('set'); A._plm = false; };
  var opv = A.parentView;
  A.parentView = function () {
    var link = A.ptab === 'link'; if (!link) A.ptab = 'set';
    opv.apply(this, arguments);
    var app = document.getElementById('app'), nav = app.querySelector('.pnav'), chip = app.querySelector('.top .chip'); if (nav) nav.remove();
    if (chip) chip.textContent = link ? '👪 연결 관리' : '🔒 설정';
    /* 연결된 집의 학년은 부모 폰에서 바꿔요 */
    var g = !link && plLinked() && app.querySelector('[data-act^="gradeset:"]');
    if (g) g.parentNode.parentNode.innerHTML = '<div class="hint">학년은 부모님 폰의 별빛공부에서 바꿔요.</div>';
    if (link) return;
    /* 부모 폰에는 아직 없는 두 가지. 부모 폰으로 옮길 때까지 비밀번호 뒤 설정에 둬요 */
    var body = app.querySelector('.pbody'), t = document.createElement('div'), list = S.s.say || [];
    if (S.s.link && S.s.link.send) {
      t.innerHTML = A.giftAdmin();
      [].slice.call(t.children).forEach(function (c) { if (/목록/.test(c.querySelector('h3').textContent)) body.appendChild(c); });
    } else if (!(A.parOnly && A.parOnly())) {
      body.insertAdjacentHTML('beforeend', '<div class="card"><h3>👪 공부 기록 보기</h3><div class="hint">정답률과 약한 단원은 부모님 폰을 연결하면 볼 수 있어요.</div><div style="height:12px"></div><button class="btn mint" data-act="plink">부모님 연결</button></div>');
    }
    if (list.length) body.insertAdjacentHTML('beforeend', '<div class="card list"><h3>내 말로 설명한 기록</h3><div class="hint">아이가 직접 쓴 설명이에요. 이 기기에만 저장돼요.</div>' + list.slice(0, 5).map(function (x) {
      return '<div class="li"><div class="meta">' + esc(x.d) + ' · ' + esc(x.topic) + '</div>' + esc(x.q) + '<br><b>설명:</b> ' + esc(x.t) + '</div>';
    }).join('') + '</div>');
  };
  /* 선물은 부모 폰에서 들어줘요. 연결 전에 코인만 내고 기다리는 일이 없게 신청을 막아요 */
  var ogift = A.giftHtml;
  A.giftHtml = function () {
    if (plLinked()) return ogift.apply(this, arguments);
    var wait = (S.s.gifts || []).map(function (g, i) { return { g: g, i: i }; }).filter(function (x) { return !x.g.done; }), on = S.s.link && S.s.link.send;
    return '<div class="card"><h3>부모님께 선물 받기</h3><div class="hint">' + (A.parOnly && A.parOnly() ? '선물 신청은 아이 폰에서 해요.' :
      on ? '부모님이 오래 안 보셨어요. 부모님 폰에서 별빛공부를 한 번 열면 다시 신청할 수 있어요.' : '모은 코인으로 부모님께 선물을 부탁해요. 부모님 폰과 연결하면 쓸 수 있어요.</div><div style="height:12px"></div><button class="btn mint" data-act="plink">👪 부모님 연결</button><div>') + '</div></div>' +
      (wait.length ? '<div class="card list"><h3>기다리는 선물</h3>' + wait.map(function (x) { return '<div class="li">' + esc(x.g.e) + ' ' + esc(x.g.n) + '<div class="meta">' + esc(x.g.date) + ' 신청</div><button class="btn ghost" style="margin-top:6px" data-act="giftback:' + x.i + '">취소하고 🪙 ' + (+x.g.p || 0) + ' 돌려받기</button></div>'; }).join('') + '</div>' : '');
  };

  A.acts.giftback = function (i) {
    var g = (S.s.gifts || [])[+i]; if (!g || g.done || plLinked()) return;
    g.done = true; g.no = true; S.s.coins += +g.p || 0; S.save(); V.beep('coin'); V.toast('신청을 취소하고 🪙' + (+g.p || 0) + ' 돌려받았어요'); A.shop();
  };

  /* ---------- 부모 폰: 선물·설정·신문 탭 채우기 ---------- */
  A._plCoin = A._plCoin || {};
  function pending(r, t, id) { return (r.cmds || []).some(function (x) { return x.c && x.c.t === t && (id == null || x.c.id === id); }); }
  var WAIT = '<div class="meta">보냈어요 · 아이가 앱을 열면 반영돼요</div>';
  function giftCard(r, q) {
    var rows = (q.gifts || []).map(function (g) {
      var head = '<div class="li">' + esc(g.e) + ' ' + esc(g.n) + ' <span class="hint">(' + esc(g.date) + ' · 🪙' + esc(g.p) + ')</span>';
      if (pending(r, 'gift', g.id)) return head + WAIT + '</div>';
      if (g.wish) return head + '<div class="meta">아이가 직접 적은 요청</div><button class="btn mint" style="margin-top:6px" data-act="plc:gift:' + esc(g.id) + ':ok">들어주기</button><div style="height:6px"></div><button class="btn ghost" data-act="plc:gift:' + esc(g.id) + ':no">거절 (코인 돌려주기)</button></div>';
      return head + '<br><button class="btn mint" style="margin-top:6px" data-act="plc:gift:' + esc(g.id) + ':ok">전달 완료</button></div>';
    }).join('') || '<div class="hint">기다리는 선물 신청이 없어요.</div>';
    return '<div class="card list"><h3>🎁 선물 신청</h3>' + rows + '</div>';
  }
  function setCard(r, q) {
    var cur = +q.grade, waitG = (r.cmds || []).filter(function (x) { return x.c && x.c.t === 'grade'; }).pop();
    var btns = grades().map(function (g) { return '<button class="btn ' + (g === cur ? '' : 'ghost') + '" data-act="plc:grade:' + g + '">' + g + '학년</button>'; }).join('');
    return '<div class="card"><h3>⚙️ 학년</h3><div class="hint">지금 ' + (cur || '?') + '학년 공부 중</div><div class="grid2" style="margin-top:8px">' + btns + '</div>' + (waitG ? '<div class="meta">' + esc(waitG.c.g) + '학년으로 바꾸기를 보냈어요 · 아이가 앱을 열면 반영돼요</div>' : '') +
      '<div class="hint" style="margin-top:10px">별명·효과음은 아이 폰에서 바꿔요.</div></div>';
  }
  function newsCard(r, q) {
    var W6 = A.W6 || [];
    var rows = (q.news || []).map(function (e) {
      var f = (e.w || []).map(function (t, i) { return t ? '<div class="li"><b>' + esc(W6[i] || '') + '</b> ' + esc(t) + '</div>' : ''; }).join('');
      var head = '<div class="card"><h3>📰 ' + esc(e.title) + '</h3><div class="meta">' + esc(e.date) + (e.hasPhoto ? ' · 손글씨 사진은 아이 폰에서 볼 수 있어요' : '') + '</div><div class="list">' + f + '</div>';
      if (pending(r, 'news', e.id)) return head + WAIT + '</div>';
      var sel = A._plCoin[e.id] || 20;
      var chips = COINS.map(function (c) { return '<button class="chipbtn ' + (c === sel ? 'on' : '') + '" data-act="plcoin:' + c + ':' + esc(e.id) + '">🪙 ' + c + '</button>'; }).join('');
      return head + '<input id="plnm-' + esc(e.id) + '" class="field" maxlength="60" placeholder="칭찬 한마디 (선택)"><div class="chips">' + chips + '</div><div style="height:10px"></div><button class="btn mint" data-act="plc:news:' + esc(e.id) + '">도장 찍기</button></div>';
    }).join('');
    return rows || '<div class="card"><div class="hint">확인을 기다리는 신문 요약이 없어요.</div></div>';
  }
  function consentCard() {
    return '<div class="card"><h3>📝 보호자 동의</h3><div class="hint" style="line-height:1.6">부모 폰에서 선물·학년·신문 도장을 처리하려면 아래 정보가 서버(Supabase, 서울)에 저장돼요. 목적은 보호자 확인뿐이에요.</div>' +
      '<div class="li">① 확인을 기다리는 선물 신청(선물 이름, 코인, 아이가 직접 적은 요청 글)</div><div class="li">② 확인을 기다리는 신문 요약 글(육하원칙 칸의 글, 사진은 보내지 않아요)</div><div class="li">③ 부모 폰에서 보낸 처리 내용(들어주기·거절, 학년, 도장과 칭찬 한마디, 이번 주 약속, 선물 코인과 한마디, 암호로 바꾼 아이 폰 새 비밀번호)</div>' +
      '<div class="hint" style="line-height:1.6;margin:8px 0">처리하면 바로 지워지고, 처리하지 않은 것은 30일 뒤 자동으로 지워져요. 이 폰에서 연결을 해제하면 바로 지워져요. <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></div>' +
      '<button class="btn mint" data-act="plconsent">동의하고 쓰기</button></div>';
  }
  A.consentCard = consentCard;
  A.acts.plconsent = function () {
    var par = getPar(); if (!par) return;
    rpc('bb_consent', { p_code: par.code, p_pkey: par.key }).then(function (r) {
      if (r && r.err) { V.toast('잠시 뒤에 다시 해 주세요'); return; }
      try { localStorage.setItem('bb_pinok', par.code); } catch (e) {} /* 새 동의 글에 비밀번호 보내기가 들어 있어요 */
      V.toast('동의했어요. 아이가 앱을 한 번 열면 목록이 보여요'); A.plView();
    }, function () { V.toast('인터넷 연결을 확인해 주세요'); });
  };
  var opt = A.plTabs;
  A.plTabs = function () {
    opt.apply(this, arguments);
    var r = A._plR, body = document.querySelector('#app .pbody'), cur = A.pltab || 'learn';
    if (!r || !body || ['gift', 'set', 'news'].indexOf(cur) < 0) return;
    if (!r.consent) { body.insertAdjacentHTML('afterbegin', consentCard()); return; }
    var q = r.sum && r.sum.v && r.sum.v.req;
    var empty = body.querySelector('.card .hint'); if (empty && body.children.length === 1 && !body.querySelector('h3')) body.innerHTML = '';
    if (!q) { body.insertAdjacentHTML('afterbegin', '<div class="card"><div class="hint">아이 폰에서 별빛공부를 한 번 새로 열면 여기서 선물·학년·신문 도장을 할 수 있어요.</div></div>'); return; }
    var h = cur === 'gift' ? giftCard(r, q) : cur === 'set' ? setCard(r, q) : newsCard(r, q);
    body.insertAdjacentHTML('afterbegin', h);
  };
  A.acts.plcoin = function (a) {
    var p = a.split(':'), keep = {};
    [].slice.call(document.querySelectorAll('#app [id^="plnm-"]')).forEach(function (i) { keep[i.id] = i.value; });
    A._plCoin[p.slice(1).join(':')] = +p[0]; A.acts.pltab('news');
    Object.keys(keep).forEach(function (k) { var i = document.getElementById(k); if (i) i.value = keep[k]; });
  };
  A.acts.plc = function (a) {
    var p = a.split(':'), par = getPar(); if (!par) return;
    var c;
    if (p[0] === 'gift') c = { t: 'gift', id: p[1], no: p[2] === 'no' };
    else if (p[0] === 'grade') c = { t: 'grade', g: +p[1] };
    else if (p[0] === 'news') { var m = document.getElementById('plnm-' + p[1]); c = { t: 'news', id: p[1], coins: A._plCoin[p[1]] || 20, msg: m ? m.value.trim().slice(0, 60) : '' }; }
    if (!c) return;
    rpc('bb_cmd', { p_code: par.code, p_pkey: par.key, p_id: gid(), p_c: c }).then(function (r) {
      if (r && r.err) { V.toast(r.err === 'denied' ? '연결이 끊겼어요. 다시 연결해 주세요' : r.err === 'consent' ? '먼저 보호자 동의를 해 주세요' : '잠시 뒤에 다시 해 주세요'); return; }
      V.toast('보냈어요. 아이가 앱을 열면 반영돼요'); A.plView();
    }, function () { V.toast('인터넷 연결을 확인해 주세요'); });
  };
})();

/* 시작은 boot.js(맨 마지막)에서 */
