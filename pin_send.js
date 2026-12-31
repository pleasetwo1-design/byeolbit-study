/* 12/31 사장님: 비밀번호를 잊으면 부모 폰에서 바로 새로 정해요. 서버 함수는 그대로 쓰고(bb_cmd),
   숫자는 아이 폰만 풀 수 있게 암호(RSA-OAEP, 보낼 때마다 다른 값)로 바꿔 보내요. 푸는 열쇠는 아이 폰 밖으로 안 나가요 */
(function () {
  var sub = window.crypto && crypto.subtle, ALG = { name: 'RSA-OAEP', hash: 'SHA-256' }, ID = 'pinreset', OK = 'bb_pinok';
  if (!sub) return;
  function b64(buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))); }
  function raw(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }

  /* ---------- 아이 폰 ---------- */
  var making = false;
  function makeKey() {
    var l = S.s && S.s.link; if (!l || !l.send || l.pub || making) return;
    making = true;
    sub.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']).then(function (k) {
      return Promise.all([sub.exportKey('spki', k.publicKey), sub.exportKey('jwk', k.privateKey)]);
    }).then(function (r) {
      making = false; if (S.s.link !== l) return;
      l.pub = b64(r[0]); l.jwk = r[1]; S.save(); if (A.linkSync) A.linkSync(true);
    }).catch(function () { making = false; });
  }
  var oh = A.home; A.home = function () { var r = oh.apply(this, arguments); makeKey(); return r; };
  var ocs = A.cmdSync; A.cmdSync = function () { return ocs.apply(this, arguments).then(makeKey); };

  var queue = Promise.resolve();
  A.pinCmd = function (enc) {
    var l = S.s.link; if (!l || !l.jwk) return;
    var data = raw(String(enc)), jwk = l.jwk;
    queue = queue.then(function () {
      return sub.importKey('jwk', jwk, ALG, false, ['decrypt']).then(function (k) { return sub.decrypt({ name: 'RSA-OAEP' }, k, data); }).then(function (buf) {
        var p = new TextDecoder().decode(buf); if (!/^\d{4}$/.test(p)) return;
        S.s.pinAt = Date.now(); A.newPin(p); var w = document.getElementById('pinask'); if (w) w.remove(); V.toast('부모님이 설정 비밀번호를 새로 정했어요');
      });
    }).catch(function () {});
  };

  /* ---------- 부모 폰: 설정 탭 ---------- */
  function allowed(code) { try { return localStorage.getItem(OK) === code; } catch (e) { return false; } }
  function newId() { return ID + Date.now().toString(36); } /* 다시 보내면 새 명령이어야 아이 폰이 받아요 */
  function cardHtml(r) {
    var pk = r.sum && r.sum.v && r.sum.v.pk;
    var sent = (r.cmds || []).some(function (x) { return x.c && x.c.pin; });
    return '<div class="card lockc" id="pincard"><button type="button" class="lockq" aria-label="설명" aria-expanded="false" data-act="pininfo">ⓘ</button><h3 style="text-align:left;padding-left:0">🔒 아이 폰</h3>' +
      '<p class="hint lockinfo" hidden>아이 폰 설정의 비밀번호를 여기서 새로 정해요. 숫자는 암호로 바꿔 보내서 아이 폰만 알 수 있어요. 두 폰 모두 인터넷이 필요해요.</p>' +
      '<button type="button" class="btn alt" data-act="pinnew"' + (pk ? '' : ' disabled') + '>아이 폰 비밀번호<br>새로 정하기</button>' +
      (!pk ? '<p class="locksub" style="margin-top:8px">아이 폰에서 별빛공부를 완전히 닫았다 다시 열면 쓸 수 있어요</p>' : sent ? '<p class="locksub" style="margin-top:8px">보냈어요. 아이가 앱을 열면 바뀌어요</p>' : '') + '</div>';
  }
  var opt = A.plTabs;
  A.plTabs = function () {
    opt.apply(this, arguments);
    var r = A._plR, body = document.querySelector('#app .pbody');
    if (!r || !body || A.pltab !== 'set' || !r.consent || document.getElementById('pincard')) return;
    body.insertAdjacentHTML('beforeend', cardHtml(r));
    tries = 0; look();
  };
  /* 1/1: 아이 폰의 열쇠가 아직 안 왔으면 '새로고침' 없이 스스로 살펴서 단추를 켜요. 열쇠만 옮기고 다른 기록은 건드리지 않아요 */
  var wait = 0, asking = false, tries = 0;
  function look() {
    clearTimeout(wait);
    var par = A.getPar(), r = A._plR;
    if (asking || document.hidden || !document.getElementById('pincard') || !par || !r || !r.sum || !r.sum.v || r.sum.v.pk) return;
    asking = true;
    function again() { asking = false; if (++tries < 60) wait = setTimeout(look, 5000); }
    A.parRpc('bb_parent_get', { p_code: par.code, p_pkey: par.key }).then(function (n) {
      var pk = n && !n.err && n.sum && n.sum.v && n.sum.v.pk, c = document.getElementById('pincard');
      if (pk && c && A._plR === r) { r.sum.v.pk = pk; r.cmds = n.cmds; c.outerHTML = cardHtml(r); }
      again();
    }, again);
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { tries = 0; look(); } });
  A.acts.pininfo = function () {
    var c = document.getElementById('pincard'); if (!c) return;
    var p = c.querySelector('.lockinfo'); p.hidden = !p.hidden; c.querySelector('.lockq').setAttribute('aria-expanded', String(!p.hidden));
  };
  function keypad(done) {
    var val = '', dots = '<div class="pin"><span></span><span></span><span></span><span></span></div>';
    var keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, '취소', 0, '←'].map(function (k) { return '<button type="button" data-k="' + k + '">' + k + '</button>'; }).join('');
    var m = A.lockCard('새 비밀번호 4자리', dots + '<div class="keys">' + keys + '</div>', '네 자리를 누르면 바로 보내요. 아이가 모르는 쉬운 숫자로 정하세요.');
    m.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-k]'); if (!b) return;
      var k = b.getAttribute('data-k');
      if (k === '취소') { m.remove(); return; }
      if (k === '←') val = val.slice(0, -1); else if (val.length < 4) val += k;
      [].forEach.call(m.querySelectorAll('.pin span'), function (d, i) { d.className = i < val.length ? 'on' : ''; });
      if (val.length === 4) { m.remove(); done(val); }
    });
  }
  var busy = false;
  function send(pin) {
    var par = A.getPar(), r = A._plR, pk = r && r.sum && r.sum.v && r.sum.v.pk; if (!par || !pk || busy) return;
    busy = true;
    sub.importKey('spki', raw(pk), ALG, false, ['encrypt']).then(function (k) { return sub.encrypt({ name: 'RSA-OAEP' }, k, new TextEncoder().encode(pin)); }).then(function (buf) {
      return A.parRpc('bb_cmd', { p_code: par.code, p_pkey: par.key, p_id: newId(), p_c: { t: 'news', id: ID, pin: b64(buf) } });
    }).then(function (res) {
      busy = false;
      if (res && res.err) { V.toast(res.err === 'denied' ? '연결이 끊겼어요. 다시 연결해 주세요' : '잠시 뒤에 다시 해 주세요'); return; }
      V.toast('보냈어요'); A.plView();
    }).catch(function () { busy = false; V.toast('보내지 못했어요. 인터넷 연결을 확인해 주세요'); });
  }
  /* 예전에 동의한 집은 처음 쓸 때 한 번 물어요(법무 12/31) */
  A.acts.pinnew = function () {
    var par = A.getPar(); if (!par) return;
    if (allowed(par.code)) { keypad(send); return; }
    var m = A.lockCard('비밀번호 보내기 동의', '<p class="hint">새 비밀번호를 암호로 바꿔 서버(Supabase, 서울)를 거쳐 아이 폰에 보내요. 전해지면 바로 지우고, 전해지지 않으면 30일 뒤 정리 때 지워요. 동의하지 않아도 다른 기능은 그대로 써요.</p>' +
      '<button type="button" class="btn" data-k="y">동의하고 보내기</button><div style="height:8px"></div><button type="button" class="btn ghost" data-k="n">취소</button>');
    m.addEventListener('click', function (ev) {
      var k = ev.target.getAttribute && ev.target.getAttribute('data-k'); if (!k) return;
      m.remove(); if (k !== 'y') return;
      try { localStorage.setItem(OK, par.code); } catch (e) {}
      keypad(send);
    });
  };
})();
