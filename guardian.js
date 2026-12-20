/* 12/20 사장님 요청 묶음: 부모님 연결 버튼, 보호자 화면 카테고리, 짧은 연결 코드, 아이 설정, 직접 적는 선물, 상점 미리보기·장바구니 */
(function () {
  var CFG = window.SYNC_CFG || {};
  function rpc(fn, body) {
    return fetch(CFG.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.status === 204 ? null : r.json(); });
  }
  function errMsg(e) { return e === 'denied' ? '코드나 비밀번호가 달라요' : e === 'locked' ? '너무 많이 틀렸어요. 잠시 뒤에 다시 해 주세요' : '인터넷 연결을 확인해 주세요'; }

  /* 배경음악: 다시 넣되 처음엔 꺼짐(아이 설정에서 켬) */
  Snd.OFF = false;
  function mig() {
    if (!S.s) return;
    if (!S.s.bgm2) { S.s.music = false; S.s.bgm2 = true; S.save(); }
    if (S.s.eq && !('cloth' in S.s.eq)) S.s.eq.cloth = '';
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
    var b = document.querySelector('#plbtn');
    if (b) b.innerHTML = '<button class="mini" style="padding:10px 14px;min-height:38px;font-size:15px" data-act="kidset">⚙️ 설정</button>';
  };
  A.acts.plink = function () { A.parent('link'); };
  A.acts.kidset = function () {
    var s = S.s;
    V.modal('<h3>⚙️ 설정</h3>' +
      '<button class="btn ghost" data-act="kidsnd" data-close>효과음 ' + (s.sound ? '끄기' : '켜기') + '</button><div style="height:8px"></div>' +
      '<button class="btn ghost" data-act="kidbgm" data-close>배경음악 ' + (s.music ? '끄기' : '켜기') + '</button><div style="height:8px"></div>' +
      '<button class="btn" data-close>닫기</button>');
  };
  A.acts.kidsnd = function () { S.s.sound = !S.s.sound; S.save(); V.toast('효과음 ' + (S.s.sound ? '켰어요' : '껐어요')); };
  A.acts.kidbgm = function () { S.s.music = !S.s.music; S.save(); Snd.init(); Snd.refresh(); V.toast('배경음악 ' + (S.s.music ? '켰어요' : '껐어요')); };

  /* 4·7) 보호자 화면: 왼쪽 카테고리 */
  var TABS = [['link', '👪', '아이 폰과 연결'], ['gift', '🎁', '선물·칭찬'], ['set', '⚙️', '설정'], ['news', '📰', '신문 요약'], ['learn', '📊', '학습 활동']];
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
    if (cur === 'link') body.insertBefore(viewCard(), body.firstChild);
    box.appendChild(nav); box.appendChild(body); app.appendChild(box);
  };
  A.acts.ptab = function (t) { A.ptab = t; A.parentView(); };

  /* 5·6) 연결: 비밀번호 숫자 4자리, 짝 코드 4자리(10분) */
  function viewCard() {
    var d = document.createElement('div'); d.className = 'card';
    d.innerHTML = '<h3>📱 이 폰이 부모 폰이라면</h3><div class="hint">아이 폰에서 받은 4자리 연결 코드와 비밀번호를 넣으면 아이 기록을 볼 수 있어요.</div>' +
      '<button class="btn alt" data-act="plview">아이 기록 보러 가기</button>';
    return d;
  }
  function lnkCard() {
    var l = S.s.link;
    if (!l) return '<div class="card"><h3>👪 부모 폰과 연결</h3>' +
      '<div class="hint">연결하면 아이의 별명과 학습 통계(푼 문제·정답률)가 서버에 올라가고, 부모 폰에서 볼 수 있어요. 칭찬 메시지도 받을 수 있어요. 문제 내용·사진·글은 올라가지 않아요.</div>' +
      '<input id="lnkpw" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="부모 폰에서 쓸 비밀번호 (숫자 4자리)" autocomplete="new-password">' +
      '<button class="btn mint" data-act="lnkmake">연결 코드 만들기</button></div>';
    var pc = A._pcode && A._pcode.exp > Date.now() ? A._pcode : null;
    return '<div class="card"><h3>👪 부모 폰과 연결됨</h3>' +
      (pc ? '<div class="li" style="text-align:center">연결 코드<div style="font-size:32px;letter-spacing:6px;margin:4px 0"><b>' + pc.c.toUpperCase() + '</b></div><div class="meta">' + Math.max(1, Math.round((pc.exp - Date.now()) / 60000)) + '분 안에 부모 폰에 넣어 주세요</div></div>' : '') +
      '<div class="hint">부모 폰에서 이 앱을 열고 보호자 화면 → 아이 폰과 연결 → “아이 기록 보러 가기”에 연결 코드와 비밀번호를 넣어요.</div>' +
      '<input id="lnkpw" class="field" type="password" inputmode="numeric" maxlength="40" placeholder="비밀번호" autocomplete="current-password">' +
      '<button class="btn mint" data-act="lnkpair">새 연결 코드 받기 (10분)</button><div style="height:8px"></div>' +
      '<button class="btn alt" data-act="lnksend">지금 보내기</button><div style="height:8px"></div>' +
      '<button class="btn ghost" data-act="lnkoff">연결 끊고 서버 기록 지우기</button>' +
      '<div class="meta" style="margin-top:8px">예전 12자리 코드: ' + l.code + '</div></div>';
  }
  var opv2 = A.parentView;
  A.parentView = function () {
    opv2.apply(this, arguments);
    var body = document.querySelector('#app .pbody'); if (!body || A.ptab !== 'link' && (A.ptab || 'link') !== 'link') return;
    [].forEach.call(body.querySelectorAll('.card'), function (c) { var h = c.querySelector('h3'); if (h && /부모 폰과 연결/.test(h.textContent)) c.remove(); });
    if (!CFG.url) return;
    var t = document.createElement('div'); t.innerHTML = lnkCard();
    body.insertBefore(t.firstChild, body.firstChild);
  };
  function pair(pw) {
    var l = S.s.link;
    return rpc('bb_pair_make', { p_code: l.code, p_pkey: pw }).then(function (r) {
      if (!r || r.err) { V.toast(errMsg(r && r.err)); return false; }
      A._pcode = { c: r.pcode, exp: Date.now() + 10 * 60000 }; A.ptab = 'link'; A.parentView(); return true;
    }, function () { V.toast(errMsg()); return false; });
  }
  function newCode() {
    var AL = 'abcdefghjkmnpqrstuvwxyz23456789', a = new Uint8Array(12), o = ''; crypto.getRandomValues(a);
    for (var i = 0; i < 12; i++) o += AL.charAt(a[i] % AL.length); return o;
  }
  A.acts.lnkmake = function () {
    var pw = ((document.getElementById('lnkpw') || {}).value || '').trim();
    if (!/^\d{4}$/.test(pw)) { V.toast('비밀번호는 숫자 4자리예요'); return; }
    var code = newCode();
    rpc('bb_create', { p_code: code, p_pkey: pw }).then(function (ok) {
      if (!ok) { V.toast('다시 눌러 주세요'); return; }
      S.s.link = { code: code, seen: [] }; S.save();
      A.linkSync(true); pair(pw);
    }, function () { V.toast(errMsg()); });
  };
  A.acts.lnkpair = function () {
    var pw = ((document.getElementById('lnkpw') || {}).value || '').trim();
    if (!pw) { V.toast('비밀번호를 넣어 주세요'); return; }
    pair(pw);
  };
  /* 부모 폰: 4자리 코드도 받음 */
  var PAR = 'bb_parent_v1';
  var oplv = A.plView;
  A.plView = function () {
    oplv.apply(this, arguments);
    var c = document.getElementById('plc'), k = document.getElementById('plk');
    if (c) { c.placeholder = '연결 코드 (4자리, 예: K7MP)'; c.maxLength = 20; }
    if (k) { k.placeholder = '비밀번호 (숫자 4자리)'; k.setAttribute('inputmode', 'numeric'); }
  };
  A.acts.plview = A.plView;
  var oplgo = A.acts.plgo;
  A.acts.plgo = function () {
    var c = String((document.getElementById('plc') || {}).value || '').toLowerCase().replace(/[^a-z0-9]/g, ''), k = (document.getElementById('plk') || {}).value || '';
    if (c.length !== 4) return oplgo();
    if (!k) { V.toast('비밀번호를 넣어 주세요'); return; }
    rpc('bb_pair_use', { p_pcode: c, p_pkey: k }).then(function (r) {
      if (!r || r.err) { V.toast(r && r.err === 'denied' ? '코드가 틀렸거나 10분이 지났어요' : errMsg(r && r.err)); return; }
      try { localStorage.setItem(PAR, JSON.stringify({ code: r.code, key: k })); } catch (e) {}
      A.plView();
    }, function () { V.toast(errMsg()); });
  };

  /* 9) 직접 적는 선물(3,000코인). 보호자가 들어주기/거절, 거절하면 코인 돌려줌 */
  var WISH = 3000;
  var ogh = A.giftHtml;
  A.giftHtml = function () {
    return ogh() + '<div class="card"><h3>✍️ 직접 적어서 요청하기</h3><div class="hint">목록에 없는 선물을 적어서 부모님께 부탁해요. 🪙 ' + WISH + ' 코인이 들어요. 들어줄지는 부모님이 정해요. 안 들어주면 코인은 돌려받아요.</div>' +
      '<input id="wish" class="field" maxlength="30" placeholder="예: 핸드폰 바꾸기"><button class="btn" data-act="wish">요청하기</button></div>';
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
  var TAB = [['pet', '친구'], ['cloth', '옷'], ['hat', '모자'], ['face', '얼굴'], ['side', '소품'], ['bg', '배경'], ['gift', '🎁 선물']];
  function prevEq() {
    var e = {}, k; for (k in S.s.eq) e[k] = S.s.eq[k];
    A.cart.forEach(function (id) { var it = S.item(id); if (it) e[it.type] = id; });
    return e;
  }
  A.shop = function () {
    mig();
    Snd.music('home');
    if (!A.tab) A.tab = 'pet';
    var th = TAB.map(function (t) { return '<button class="' + (A.tab === t[0] ? 'on' : '') + '" data-act="tab:' + t[0] + '">' + t[1] + '</button>'; }).join('');
    var pe = prevEq();
    var items = A.tab === 'gift' ? A.giftHtml() : S.ITEMS.filter(function (x) { return x.type === A.tab; }).map(function (it) {
      var own = S.s.owned.indexOf(it.id) >= 0, on = S.s.eq[it.type] === it.id, inc = A.cart.indexOf(it.id) >= 0;
      return '<button class="item ' + (on ? 'eq' : '') + (inc ? ' incart' : '') + (own ? '' : ' lock') + '" data-act="buy:' + it.id + '"><span class="e">' + Art.itemIcon(it.id) + '</span>' + it.name + '<br>' +
        (on ? '착용 중' : own ? '내 것' : inc ? '🛒 담음' : '🪙 ' + it.price) + '</button>';
    }).join('');
    var tot = A.cart.reduce(function (a, id) { var it = S.item(id); return a + (it ? it.price : 0); }, 0);
    var bar = A.cart.length ? '<div class="cartbar"><div>🛒 ' + A.cart.length + '개 · 🪙 ' + tot + '<div class="meta">위 캐릭터는 미리보기예요</div></div><button class="mini" data-act="cartclr">비우기</button><button class="btn" data-act="cartbuy">구매하기</button></div>' : '';
    V.render(V.top('home', '상점') +
      '<div class="stage" style="background:' + (S.item(pe.bg) && S.item(pe.bg).css || V.bgCss()) + '"><div class="stage-av">' + Art.avatar(pe) + '</div><div class="nm">' + V.esc(S.s.name) + (A.cart.length ? ' · 미리보기' : '') + '</div></div>' +
      bar + '<div class="tabs">' + th + '</div>' + (A.tab === 'gift' ? items : '<div class="shop">' + items + '</div>'), true);
  };
  A.buy = function (id) {
    var it = S.item(id); if (!it) return;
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
    A.cart.forEach(function (id) { var it = S.item(id); if (s.owned.indexOf(id) < 0) s.owned.push(id); s.eq[it.type] = id; });
    A.cart = []; S.save(); V.beep('coin'); V.toast('샀어요! 바로 입었어요 ✨'); A.shop();
  };
  var ohome = A.acts.home; A.acts.home = function () { A.cart = []; return ohome.apply(this, arguments); };
  A.acts.shop = function () { A.shop(); };
})();

/* 12/20 사장님: 부모 폰이면 부모 화면으로 바로 갈 수 있어야 함 */
(function () {
  var PAR = 'bb_parent_v1';
  function linked() { try { return !!JSON.parse(localStorage.getItem(PAR) || 'null'); } catch (e) { return false; } }
  /* 첫 화면 '보호자예요' → 어느 폰인지 묻기 */
  A.acts.pwhich = function () {
    V.render('<div class="intro"><div class="intro-av">' + V.avatar('big') + '</div><h1>별빛공부</h1>' +
      '<p class="hint light">보호자님, 지금 들고 계신 폰은 누구 폰인가요?</p>' +
      '<div class="card"><h3>어느 폰인가요?</h3>' +
      '<button class="btn" data-act="introrole:parent">아이가 쓸 폰이에요</button><div class="hint" style="margin:6px 0 12px">학년·별명·보호자 비밀번호를 정하고 아이가 공부해요.</div>' +
      '<button class="btn alt" data-act="plview">내(부모) 폰이에요</button><div class="hint" style="margin:6px 0 12px">아이 폰과 연결해서 공부 기록을 봐요. 아이 폰의 \'부모님 연결\'에서 코드를 받아 넣어요.</div>' +
      '<button class="btn ghost" data-act="introrole:">처음으로</button></div></div>');
  };
  /* 아이 정보가 없는 부모 폰에서 ← 누르면 첫 화면으로 */
  var oh2 = A.acts.home;
  A.acts.home = function () { if (!S.s.seenIntro) { A.intro(); return; } return oh2.apply(this, arguments); };
  /* 홈 맨 위: 연결된 부모 폰이면 부모 화면 버튼 */
  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    if (!linked()) return;
    var app = document.getElementById('app'); if (!app || app.querySelector('#pphone')) return;
    var b = document.createElement('div'); b.id = 'pphone'; b.style.cssText = 'margin:0 0 12px';
    b.innerHTML = '<button class="btn mint" data-act="plview">👪 부모 화면으로 (아이 기록 보기)</button>';
    var top = app.querySelector('.top'); if (top && top.nextSibling) app.insertBefore(b, top.nextSibling); else app.insertBefore(b, app.firstChild);
  };
  /* 아이 정보 없이 연결만 된 부모 폰은 열면 바로 부모 화면 */
  var ob = A.boot;
  A.boot = function () { ob.apply(this, arguments); if (!S.s.seenIntro && linked()) A.plView(); };
})();

/* 12/20 사장님: 부모 폰 화면도 왼쪽 카테고리 탭으로 */
(function () {
  /* 아이 폰 보호자 화면과 같은 탭·같은 순서(사장님 12/21 '같은 양식으로') */
  var TABS = [['link', '👪', '아이 폰과 연결'], ['gift', '🎁', '선물·칭찬'], ['set', '⚙️', '설정'], ['news', '📰', '신문 요약'], ['learn', '📊', '학습 활동']];
  var EMPTY = { set: '학년 바꾸기와 보호자 비밀번호는 아이 폰의 보호자 화면(부모님 연결)에서 바꿔요.', news: '신문 요약 확인과 도장은 아이 폰의 보호자 화면(부모님 연결)에서 해요.', gift: '아이 폰과 연결하면 칭찬을 보낼 수 있어요.' };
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
A.boot();
