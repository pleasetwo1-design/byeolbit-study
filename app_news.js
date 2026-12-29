/* 신문 요약: 육하원칙 + 손글씨 사진 → 보호자에게 보내기 → 보호자 도장(보호자 화면)으로 코인 */
var Photo = {
  db: null, mem: {},
  open: function (cb) {
    if (Photo.db) return cb(Photo.db);
    try {
      var r = indexedDB.open('byeolbit-photos', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('p'); };
      r.onsuccess = function () { Photo.db = r.result; cb(Photo.db); };
      r.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  },
  put: function (id, data, cb) {
    Photo.mem[id] = data;
    Photo.open(function (db) {
      if (!db) return cb && cb(false);
      try { var t = db.transaction('p', 'readwrite'); t.objectStore('p').put(data, id); t.oncomplete = function () { cb && cb(true); }; t.onerror = function () { cb && cb(false); }; }
      catch (e) { cb && cb(false); }
    });
  },
  get: function (id, cb) {
    if (Photo.mem[id]) return cb(Photo.mem[id]);
    Photo.open(function (db) {
      if (!db) return cb(null);
      try { var q = db.transaction('p').objectStore('p').get(id); q.onsuccess = function () { cb(q.result || null); }; q.onerror = function () { cb(null); }; }
      catch (e) { cb(null); }
    });
  },
  del: function (id) {
    delete Photo.mem[id];
    Photo.open(function (db) { if (db) try { db.transaction('p', 'readwrite').objectStore('p').delete(id); } catch (e) {} });
  }
};

A.W6 = ['누가', '언제', '어디서', '무엇을', '어떻게', '왜'];
A.coinSel = 30;
A.draft = { photo: null };

A.shrink = function (file, cb) {
  var url = URL.createObjectURL(file), img = new Image();
  img.onload = function () {
    var max = 1000, sc = Math.min(1, max / Math.max(img.width, img.height));
    var c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    cb(c.toDataURL('image/jpeg', 0.7));
  };
  img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
  img.src = url;
};
A.dataToFile = function (data, name) {
  var p = data.split(','), bin = atob(p[1]), n = bin.length, u = new Uint8Array(n);
  while (n--) u[n] = bin.charCodeAt(n);
  return new File([u], name, { type: 'image/jpeg' });
};
A.entry = function (id) { var l = S.s.news || []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; };
A.badge = function (e) { return e.status === 'ok' ? '<span class="badge ok">보호자 도장 ✓</span>' : '<span class="badge">보호자 확인 기다리는 중</span>'; };
A.w6html = function (e) {
  var h = '';
  e.w.forEach(function (t, i) { if (t) h += '<div class="li"><b>' + A.W6[i] + '</b> ' + V.esc(t) + '</div>'; });
  return h;
};

/* ---------- 아이 화면 ---------- */
A.news = function () {
  A.stopTimer && A.stopTimer();
  var l = S.s.news || [];
  var rows = l.slice(0, 20).map(function (e) {
    return '<button class="li newsrow" data-act="newsview:' + e.id + '"><b>' + V.esc(e.title) + '</b> ' + A.badge(e) + '<div class="meta">' + e.date + (e.hasPhoto ? ' · 사진 있음' : '') + '</div></button>';
  }).join('') || '<div class="hint">아직 요약이 없어요. 오늘 읽은 신문 기사를 정리해 봐요!</div>';
  V.render(
    V.top('reading', '신문 요약') +
    '<div class="card"><h3>📰 신문 읽고 요약하기</h3><details class="info"><summary>ⓘ 설명</summary><div class="hint">육하원칙으로 정리하고, 손글씨 요약을 사진으로 찍어 보호자에게 보내요. ' + (S.s.link && S.s.link.pl ? '보호자 도장을 받으면 코인을 받아요!' : '부모님 폰과 연결하면 보호자 도장과 코인도 받을 수 있어요.') + '</div></details><div style="height:10px"></div>' +
    '<button class="btn" data-act="newsnew">새 요약 쓰기</button></div>' +
    '<div class="card list"><h3>내 요약</h3>' + rows + '</div>'
  );
};
A.newsNew = function () {
  A.draft = { photo: null };
  var inputs = A.W6.map(function (w, i) { return '<div class="w6"><label for="nw' + i + '">' + w + '</label><input id="nw' + i + '" class="field" maxlength="60" placeholder="' + w + '…"></div>'; }).join('');
  V.render(
    V.top('news', '새 요약') +
    '<div class="card"><h3>기사 제목</h3><input id="nt" class="field" maxlength="50" placeholder="신문 기사 제목"></div>' +
    '<div class="card"><h3>육하원칙으로 정리해요</h3><div class="hint">이름·학교·전화번호는 적지 마세요.</div><div style="height:6px"></div>' + inputs + '</div>' +
    '<div class="card"><h3>손글씨 요약 사진</h3><div class="hint">공책에 쓴 요약을 사진으로 찍어요.</div><div style="height:8px"></div>' +
    '<div class="grid2"><label class="btn alt filebtn">📷 사진 찍기<input id="np1" type="file" accept="image/*" capture="environment"></label>' +
    '<label class="btn ghost filebtn">🖼️ 앨범에서 고르기<input id="np2" type="file" accept="image/*"></label></div>' +
    '<div id="pv" class="nimg"></div></div>' +
    '<button class="btn mint" data-act="newssave">저장하기</button>'
  );
};
A.newsSave = function () {
  var t = document.getElementById('nt').value.trim();
  var w = A.W6.map(function (_, i) { return document.getElementById('nw' + i).value.trim(); });
  var any = w.some(function (x) { return x; });
  if (!t) { V.toast('기사 제목을 적어 주세요'); return; }
  if (!any && !A.draft.photo) { V.toast('육하원칙을 적거나 사진을 넣어 주세요'); return; }
  var s = S.s; s.news = s.news || [];
  var e = { id: Date.now().toString(36), date: S.today(), title: t, w: w, hasPhoto: !!A.draft.photo, status: 'wait', seen: true };
  s.news.unshift(e);
  while (s.news.length > 60) { var o = s.news.pop(); Photo.del(o.id); }
  if (A.draft.photo) Photo.put(e.id, A.draft.photo);
  var d = s.day; d.newsN = d.newsN || 0;
  if (d.newsN < 2) { d.newsN++; d.read++; s.week.reads++; S.touch(); S.addCoins(10); S.addXp(10); V.toast('저장했어요! 🪙 +10'); }
  else V.toast('저장했어요!');
  R.check(); S.save(); V.beep('coin');
  A.newsView(e.id);
};
A.newsView = function (id) {
  var e = A.entry(id); if (!e) return A.news();
  var stamp = e.status === 'ok' ? '<div class="stamp">보호자 도장 ✓ <b>+' + e.coins + '🪙</b>' + (e.msg ? '<div class="msg">“' + V.esc(e.msg) + '”</div>' : '') + '</div>' : '';
  V.render(
    V.top('news', '요약 보기') +
    '<div class="card"><h3>' + V.esc(e.title) + '</h3><div class="meta">' + e.date + '</div>' + A.badge(e) + stamp +
    '<div class="list">' + A.w6html(e) + '</div><div id="pimg" class="nimg"></div></div>' +
    '<button class="btn" data-act="newssend:' + e.id + '">📤 보호자에게 보내기</button><div style="height:10px"></div>' +
    '<button class="btn ghost" data-act="newsdel:' + e.id + '">삭제하기</button>'
  );
  if (e.hasPhoto) Photo.get(e.id, function (d) {
    var box = document.getElementById('pimg'); if (!box) return;
    box.innerHTML = d ? '<img alt="손글씨 요약 사진" src="' + d + '">' : '<div class="hint">사진을 불러오지 못했어요.</div>';
  });
};
A.newsText = function (e) {
  var t = '[신문 요약] ' + e.title + '\n';
  e.w.forEach(function (x, i) { if (x) t += A.W6[i] + ': ' + x + '\n'; });
  return t;
};
A.newsSend = function (id) {
  var e = A.entry(id); if (!e) return;
  var text = A.newsText(e);
  var done = function () { V.toast('보냈어요! 보호자 도장을 기다려요'); };
  var fallback = function (data) {
    try { if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {}); } catch (x) {}
    if (data) {
      var a = document.createElement('a'); a.href = data; a.download = 'news-' + e.date + '.jpg';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      V.toast('사진을 저장했고 글은 복사했어요. 카톡으로 보내요!', 3500);
    } else V.toast('글을 복사했어요. 카톡으로 보내요!', 3000);
  };
  var go = function (data) {
    try {
      if (data && navigator.canShare) {
        var f = A.dataToFile(data, 'news-' + e.date + '.jpg');
        if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: e.title, text: text }).then(done, function (er) { if (er && er.name !== 'AbortError') fallback(data); }); return; }
      }
      if (navigator.share) { navigator.share({ title: e.title, text: text }).then(function () { if (data) V.toast('글을 보냈어요. 사진은 따로 보내요', 3000); else done(); }, function (er) { if (er && er.name !== 'AbortError') fallback(data); }); return; }
    } catch (x) {}
    fallback(data);
  };
  if (e.hasPhoto) Photo.get(e.id, go); else go(null);
};
A.newsDel = function (id) {
  var el = document.querySelector('[data-act="newsdel:' + id + '"]');
  if (el && !el.getAttribute('data-sure')) { el.setAttribute('data-sure', '1'); el.textContent = '정말 지울까요? 한 번 더 누르면 지워져요'; return; }
  S.s.news = (S.s.news || []).filter(function (x) { return x.id !== id; });
  Photo.del(id); S.save(); V.toast('지웠어요'); A.news();
};
A.checkStamp = function () {
  var l = (S.s.news || []).filter(function (e) { return e.status === 'ok' && !e.seen; });
  if (!l.length) return;
  var sum = 0; l.forEach(function (e) { sum += e.coins; e.seen = true; });
  S.save(); V.beep('win');
  V.modal('<div style="font-size:56px">💌</div><h3>보호자 도장이 도착했어요!</h3><div class="hint">' + V.esc(l[0].msg || '잘했어요!') + '</div><div style="margin:8px 0"><span class="reward" style="background:#fff1c2;color:#4a3200">🪙 +' + sum + '</span></div><button class="btn" data-close>고마워요!</button>');
};

/* ---------- 보호자 화면 ---------- */
A.pnews = function () {
  var l = S.s.news || [];
  var rows = l.slice(0, 30).map(function (e) {
    return '<button class="li newsrow" data-act="pnview:' + e.id + '"><b>' + V.esc(e.title) + '</b> ' + A.badge(e) + '<div class="meta">' + e.date + (e.hasPhoto ? ' · 사진 있음' : '') + '</div></button>';
  }).join('') || '<div class="hint">아직 신문 요약이 없어요.</div>';
  V.render(V.top('pback', '신문 요약 확인') + '<div class="card list"><h3>아이의 요약</h3>' + rows + '</div>');
};
A.pnView = function (id) {
  var e = A.entry(id); if (!e) return A.pnews();
  var done = e.status === 'ok';
  var chips = [10, 20, 30, 50].map(function (c) { return '<button class="chipbtn ' + (A.coinSel === c ? 'on' : '') + '" data-act="pcoin:' + c + ':' + id + '">🪙 ' + c + '</button>'; }).join('');
  V.render(
    V.top('pnews', '요약 확인') +
    '<div class="card"><h3>' + V.esc(e.title) + '</h3><div class="meta">' + e.date + '</div>' + A.badge(e) +
    '<div class="list">' + A.w6html(e) + '</div><div id="pimg" class="nimg"></div></div>' +
    (done ? '<div class="card"><div class="stamp">도장 완료 <b>+' + e.coins + '🪙</b>' + (e.msg ? '<div class="msg">“' + V.esc(e.msg) + '”</div>' : '') + '</div></div>' :
    '<div class="card"><h3>보호자 도장</h3><input id="pm" class="field" maxlength="60" placeholder="칭찬 한마디 (선택)"><div class="chips">' + chips + '</div><div style="height:10px"></div><button class="btn mint" data-act="pstamp:' + id + '">도장 찍기</button></div>')
  );
  if (e.hasPhoto) Photo.get(e.id, function (d) {
    var box = document.getElementById('pimg'); if (!box) return;
    box.innerHTML = d ? '<img alt="손글씨 요약 사진" src="' + d + '">' : '<div class="hint">이 기기에는 사진이 없어요.</div>';
  });
};
A.pStamp = function (id) {
  var e = A.entry(id); if (!e || e.status === 'ok') return;
  var m = document.getElementById('pm'); e.msg = m ? m.value.trim() : '';
  e.coins = A.coinSel; e.status = 'ok'; e.seen = false;
  S.addCoins(e.coins); R.check(); S.save(); V.toast('도장을 찍었어요!');
  A.pnews();
};

/* ---------- 연결 ---------- */
(function () {
  var oh = A.home; A.home = function () { oh(); A.checkStamp(); };
  var orr = A.reading;
  A.reading = function () {
    orr();
    var card = document.querySelector('#app .card');
    if (card) { var b = document.createElement('div'); b.innerHTML = '<div style="height:10px"></div><button class="btn alt" data-act="news">📰 신문 요약 (보호자에게 보내기)</button>'; card.appendChild(b); }
  };
  var opv = A.parentView;
  A.parentView = function () {
    opv();
    var wait = (S.s.news || []).filter(function (e) { return e.status === 'wait'; }).length;
    var cards = document.querySelectorAll('#app .card'), last = cards[cards.length - 1];
    if (last) { var c = document.createElement('div'); c.className = 'card'; c.innerHTML = '<h3>신문 요약</h3><div class="hint">확인을 기다리는 요약 ' + wait + '개</div><div style="height:8px"></div><button class="btn alt" data-act="pnews">신문 요약 확인하기</button>'; last.parentNode.insertBefore(c, last); }
  };
  Object.assign(A.acts, {
    reading: function () { A.reading(); },
    news: function () { A.news(); }, newsnew: function () { A.newsNew(); }, newssave: function () { A.newsSave(); },
    newsview: function (id) { A.newsView(id); }, newssend: function (id) { V.pin('보호자 비밀번호를 넣으면 보낼 수 있어요', function (v) { if (v === S.s.pin) A.newsSend(id); else V.toast('비밀번호가 달라요'); }); }, newsdel: function (id) { A.newsDel(id); },
    pnews: function () { A.pnews(); }, pback: function () { A.parentView(); }, pnview: function (id) { A.pnView(id); },
    pcoin: function (a) { var p = a.split(':'); A.coinSel = +p[0]; A.pnView(p[1]); }, pstamp: function (id) { A.pStamp(id); }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t || (t.id !== 'np1' && t.id !== 'np2') || !t.files || !t.files[0]) return;
    A.shrink(t.files[0], function (d) {
      var pv = document.getElementById('pv'); if (!pv) return;
      if (!d) { V.toast('사진을 읽지 못했어요. 다시 골라 봐요'); return; }
      A.draft.photo = d; pv.innerHTML = '<img alt="미리보기" src="' + d + '">';
    });
  });
})();

/* 시작은 guardian.js 맨 끝에서 */

