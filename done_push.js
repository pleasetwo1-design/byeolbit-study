/* 부모 폰 '오늘 공부 끝' 알림(12/22 사장님, 하루 한 번): 보호자가 부모 폰 화면에서 직접 켤 때만, 이 기기의 알림 주소를 서버에 저장해요.
   알림에는 고정 문구만 들어가고(아이 별명·점수 없음), 끄거나 연결을 끊으면 바로 지워져요. */
(function () {
  if (!(window.APP_CFG && APP_CFG.donePush)) return;
  var CFG = window.SYNC_CFG || {}, VAPID = CFG.vapid;
  var ok = VAPID && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  function rpc(fn, body) {
    return fetch(CFG.url + '/rest/v1/rpc/' + fn, {
      method: 'POST', headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.status === 204 ? null : r.json(); });
  }
  function b64u(s) {
    var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function getPar() { try { return JSON.parse(localStorage.getItem('bb_parent_v1') || 'null'); } catch (e) { return null; } }
  function reg() { return navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; }); }
  function cur() { return ok ? navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.pushManager.getSubscription() : null; }) : Promise.resolve(null); }

  A.pushCard = function () {
    var el = document.getElementById('plpush'); if (!el) return;
    if (!ok) { el.innerHTML = '<div class="card"><h3>🔔 오늘 공부 끝 알림</h3><div class="hint">이 브라우저는 알림을 지원하지 않아요. 안드로이드 크롬에서 열어 주세요. 아이폰은 홈 화면에 추가한 뒤에 쓸 수 있어요.</div></div>'; return; }
    cur().then(function (sub) {
      el.innerHTML = '<div class="card"><h3>🔔 오늘 공부 끝 알림</h3>' +
        '<div class="hint" style="line-height:1.6">· 저장하는 것: 이 기기의 알림 주소, 마지막으로 알림을 보낸 날짜(이름·연락처는 받지 않아요)<br>' +
        '· 쓰는 곳: 아이가 오늘의 미션을 모두 마친 날 한 번 "오늘 공부를 마쳤어요" 알림. 아침 7시 전과 밤 9시 뒤에는 보내지 않아요<br>' +
        '· 아이 폰이 오늘의 미션을 마쳤다는 신호를 서버로 보내요. 알림은 이 기기 브라우저 회사의 푸시 서버(구글, 애플 등, 미국)를 거쳐 암호화해 전달돼요. 아이 정보는 알림에 넣지 않아요<br>' +
        '· 켜지 않아도 부모 화면의 다른 기능은 그대로 쓸 수 있어요<br>' +
        '· 끄는 방법: 아래 "알림 끄기", 또는 연결을 끊으면 바로 지워져요. 30일 동안 부모 화면을 열지 않으면 다음 정리 때 지워져요</div>' +
        (sub ? '<div class="li">✅ 이 기기에서 알림을 받고 있어요.</div><button class="btn ghost" data-act="pushoff">알림 끄기</button>'
             : '<button class="btn mint" data-act="pushon">알림 받기</button>') + '</div>';
    });
  };

  A.acts.pushon = function () {
    var p = getPar(); if (!p) return;
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') { V.toast('알림이 허용되지 않았어요. 브라우저 설정에서 허용해 주세요'); return; }
      return reg().then(function (r) {
        return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(VAPID) });
      }).then(function (sub) {
        var j = sub.toJSON();
        return rpc('bb_push_on', { p_code: p.code, p_pkey: p.key, p_end: j.endpoint, p_p256: j.keys.p256dh, p_auth: j.keys.auth }).then(function (r) {
          if (r && r.err) { sub.unsubscribe(); V.toast(r.err === 'bad' ? '이 기기에서는 알림을 켤 수 없어요' : A.parErr(r.err)); return; }
          V.toast('알림을 켰어요 🔔'); A.pushCard();
        });
      });
    }).catch(function () { V.toast('알림을 켜지 못했어요. 인터넷을 확인해 주세요'); });
  };
  function off() {
    return cur().then(function (sub) {
      if (!sub) return;
      var e = sub.endpoint, k = (sub.toJSON().keys || {}).auth;
      return sub.unsubscribe().then(function () { return rpc('bb_push_off', { p_end: e, p_auth: k }).catch(function () {}); });
    });
  }
  A.acts.pushoff = function () { off().then(function () { V.toast('알림을 껐어요'); A.pushCard(); }, function () { V.toast('알림을 끄지 못했어요'); }); };

  /* 부모 폰 '설정' 탭 맨 아래 */
  var opt = A.plTabs;
  A.plTabs = function () {
    opt.apply(this, arguments);
    var body = document.querySelector('#app .pbody'); if (!body || A.pltab !== 'set') return;
    body.insertAdjacentHTML('beforeend', '<div id="plpush"></div>'); A.pushCard();
  };
  var po = A.acts.plout;
  A.acts.plout = function () { off().catch(function () {}).then(function () { po(); }); };

  /* 아이 폰: 오늘의 미션을 모두 마쳤을 때 하루 한 번 서버에 알려요(알림을 켠 부모 폰이 있을 때만) */
  var oh = A.home;
  A.home = function () {
    oh.apply(this, arguments);
    var l = S.s.link; if (!l || !l.push || !CFG.url || S.s.doneSent === S.today() || !A.todayDone || !A.todayDone()) return;
    S.s.doneSent = S.today(); S.save();
    fetch(CFG.url + '/functions/v1/bb-done-push', { method: 'POST', headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ code: l.code, ck: A.kidKey(l) }) }).catch(function () {});
  };
})();
