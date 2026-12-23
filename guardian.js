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
  /* 법무(12/23) 임시 조치: 부모 폰에서 동의받는 새 연결이 나오기 전까지, 코드를 만들기 전에 동의문과 확인 칸을 보여 줘요 */
  var CONSENT = '<div class="agr"><b>보호자 동의</b><p>만 14세 미만 아이의 정보는 보호자(법정대리인)가 동의해야 저장할 수 있습니다.</p><ul>' +
    '<li>저장하는 것: 아이 별명, 학년, 학습 통계(푼 문제 수, 과목·단원별 정답률, 연속 출석일, 레벨, 이번 주와 지난주 요약), 보호자가 보낸 칭찬 메시지</li>' +
    '<li>쓰는 곳: 보호자가 아이의 학습 현황을 보고 격려하는 데만</li><li>보관: 연결을 끊을 때까지. 연결을 끊고 서버 기록 지우기를 누르면 바로 지웁니다.</li>' +
    '<li>동의하지 않아도 아이는 앱을 그대로 쓸 수 있습니다. 부모 폰에서 기록만 볼 수 없습니다.</li></ul>' +
    '<label class="ckl"><input id="lnkok" type="checkbox"> <span>저는 이 아이의 부모 또는 법정대리인이며, 위 내용에 동의합니다.</span></label></div>';
  function lnkCard() {
    var l = S.s.link;
    if (!l) return '<div class="card"><h3>👪 부모 폰과 연결</h3>' +
      '<div class="hint">연결하면 아이의 별명과 학습 통계(푼 문제·정답률)가 서버에 올라가고, 부모 폰에서 볼 수 있어요. 칭찬 메시지도 받을 수 있어요. 문제 내용·사진·글은 올라가지 않아요.</div>' +
      '<input id="lnkpw" class="field" type="password" inputmode="numeric" maxlength="4" placeholder="부모 폰에서 쓸 비밀번호 (숫자 4자리)" autocomplete="new-password">' + CONSENT +
      '<button class="btn mint" data-act="lnkmake">연결 코드 만들기</button></div>';
    var pc = A._pcode && A._pcode.exp > Date.now() ? A._pcode : null;
    return '<div class="card"><h3>👪 부모 폰과 연결됨</h3>' +
      (pc ? '<div class="li" style="text-align:center">연결 코드<div style="font-size:32px;letter-spacing:6px;margin:4px 0"><b>' + pc.c.toUpperCase() + '</b></div><div class="meta">' + Math.max(1, Math.round((pc.exp - Date.now()) / 60000)) + '분 안에 부모 폰에 넣어 주세요</div></div>' : '') +
      '<div class="hint">부모 폰에서 이 앱을 열고 맨 아래 ‘부모님 연결’ → ‘아이 폰에서 받은 코드가 있어요’(비밀번호를 정한 폰은 ‘아이 기록 보러 가기’)에 연결 코드와 비밀번호를 넣어요.</div>' +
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
    if (!(document.getElementById('lnkok') || {}).checked) { V.toast('내용을 읽고 동의 칸을 눌러 주세요'); return; }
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
  /* 아이 정보가 없는 부모 폰에서 ← 누르면 첫 화면으로 */
  var oh2 = A.acts.home;
  A.acts.home = function () { if (!S.s.seenIntro) { A.intro(); return; } return oh2.apply(this, arguments); };
  /* 12/22 사장님: 아이 화면에는 부모 화면 버튼을 두지 않음. 같이 쓰는 폰은 홈 아래 '부모님 연결' → 비밀번호 → '아이 기록 보러 가기' */
  /* 12/22 사장님: 부모로 연결된 폰은 열면 언제나 부모 화면부터. 아이 기록은 그대로 두고 위쪽 '아이로 문제 풀기'로 들어가요 */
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
  A.acts.kidgo = function () { os(); };
})();

/* 12/20 사장님: 부모 폰 화면도 왼쪽 카테고리 탭으로 */
(function () {
  /* 아이 폰 보호자 화면과 같은 탭·같은 순서(사장님 12/21 '같은 양식으로') */
  var TABS = [['link', '👪', '아이 폰과 연결'], ['gift', '🎁', '선물·칭찬'], ['set', '⚙️', '설정'], ['news', '📰', '신문 요약'], ['learn', '📊', '학습 활동']];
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
    return rpc('bb_cmds', { p_code: l.code }).then(function (r) {
      if (!r) return;
      var was = !!l.pl, wasC = !!l.cons, ids = []; l.pl = !!r.linked; l.cons = !!r.consent; l.done = l.done || [];
      if (l.cons !== wasC && A.linkSync) A.linkSync(true);
      (r.cmds || []).forEach(function (x) {
        if (l.done.indexOf(x.id) < 0) { try { apply(x.c || {}); } catch (e) {} l.done.push(x.id); }
        ids.push(x.id);
      });
      if (l.cons) expire();
      l.done = l.done.slice(-80); S.save();
      if (ids.length) {
        rpc('bb_cmd_done', { p_code: l.code, p_ids: ids }).catch(function () {});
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
        '<button class="btn ghost" data-act="plmanage">연결 관리 (보호자 비밀번호)</button><div style="height:8px"></div><button class="btn" data-close>닫기</button>');
      return;
    }
    return opar.apply(this, arguments);
  };
  A.acts.plmanage = function () { A._plm = true; A.parent('link'); A._plm = false; };
  var opv = A.parentView;
  A.parentView = function () {
    if (plLinked()) A.ptab = 'link';
    opv.apply(this, arguments);
    if (!plLinked()) return;
    [].slice.call(document.querySelectorAll('#app .pnav button')).forEach(function (b) { if (b.getAttribute('data-act') !== 'ptab:link') b.remove(); });
    var body = document.querySelector('#app .pbody');
    if (body) { var n = document.createElement('div'); n.className = 'card'; n.innerHTML = '<div class="hint">부모님 폰과 연결되어 있어서 선물·학년·신문 도장은 부모님 폰에서 해요. 아래에서 연결을 끊으면 이 폰에서 다시 할 수 있어요.</div>'; body.insertBefore(n, body.firstChild); }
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
      '<div class="hint" style="margin-top:10px">별명·보호자 비밀번호·효과음은 아이 폰에서 바꿔요.</div></div>';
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
      '<div class="li">① 확인을 기다리는 선물 신청(선물 이름, 코인, 아이가 직접 적은 요청 글)</div><div class="li">② 확인을 기다리는 신문 요약 글(육하원칙 칸의 글, 사진은 보내지 않아요)</div><div class="li">③ 부모 폰에서 보낸 처리 내용(들어주기·거절, 학년, 도장과 칭찬 한마디, 이번 주 약속, 선물 코인과 한마디)</div>' +
      '<div class="hint" style="line-height:1.6;margin:8px 0">처리하면 바로 지워지고, 처리하지 않은 것은 30일 뒤 자동으로 지워져요. 이 폰에서 연결을 해제하면 바로 지워져요. <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a></div>' +
      '<button class="btn mint" data-act="plconsent">동의하고 쓰기</button></div>';
  }
  A.acts.plconsent = function () {
    var par = getPar(); if (!par) return;
    rpc('bb_consent', { p_code: par.code, p_pkey: par.key }).then(function (r) {
      if (r && r.err) { V.toast('잠시 뒤에 다시 해 주세요'); return; }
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
