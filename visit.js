/* 방문 수 세기(외부 분석 도구 없음). 앱을 열 때 한 번(같은 탭에서는 한 번만) 서버 표에 +1만 보냅니다.
   보내는 것: 화면 이름, 들어온 사이트 이름(주소의 앞부분만), utm 값. 
   보내지 않는 것: 별명·학습 기록·기기 번호. 서버는 IP를 저장하지 않고 날짜별 합계만 남깁니다.
   주소에 ?nocount 를 붙이면 세지 않음(검수용). */
(function () {
  var CFG = window.SYNC_CFG || {};
  if (!CFG.url || !CFG.key || /[?&]nocount/.test(location.search)) return;
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '').replace(/[^a-z0-9_]/gi, '').slice(0, 20) || 'index';
  var key = 'bb-visit-' + page;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) {}
  var ref = document.referrer || '', src = 'direct';
  if (ref.indexOf('android-app://') === 0) src = 'play-app';
  else if (ref) { try { var h = new URL(ref).hostname.replace(/^(www|m)\./, ''); src = h === location.hostname ? 'self' : h; } catch (e) { src = 'other'; } }
  var q = new URLSearchParams(location.search);
  var cl = function (v) { return (v || '').toLowerCase().replace(/[^a-z0-9_\-]/g, '').slice(0, 30); };
  var us = cl(q.get('utm_source')), uc = cl(q.get('utm_campaign'));
  var utm = (us || uc) ? us + '/' + uc : ''; // 데이터 팀과 같은 형식: source/campaign
  try {
    fetch(CFG.url + '/rest/v1/rpc/bb_visit', {
      method: 'POST', keepalive: true,
      headers: { apikey: CFG.key, Authorization: 'Bearer ' + CFG.key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_page: page, p_src: src.slice(0, 60), p_utm: utm })
    }).catch(function () {});
  } catch (e) {}
})();
