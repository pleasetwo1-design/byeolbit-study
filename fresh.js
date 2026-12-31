/* 1/1: 새로 올린 화면은 손대지 않아도 받아요. 뒤에 켜 둔 앱은 옛 화면이 그대로라, 다시 들어올 때 서버의 새 판을 살펴보고
   첫 화면(아이)이나 부모 화면일 때만 새로 열어요. 문제를 푸는 중이거나 글을 쓰던 중이면 첫 화면으로 갈 때까지 기다려요 */
(function () {
  if (!window.fetch || !/^https?:/.test(location.protocol)) return;
  var mine = Date.parse(document.lastModified), KEY = 'bb_fresh', next = '', busy = false, at = 0;
  function safe() {
    if (!document.querySelector('#app .hm, #app .pnav') || document.querySelector('.modal')) return false;
    return ![].some.call(document.querySelectorAll('input:not([type=checkbox]), textarea'), function (i) { return i.value; });
  }
  function load() {
    if (!next || busy || !safe()) return;
    busy = true;
    var urls = [location.href, 'index.html'].concat([].map.call(document.querySelectorAll('script[src], link[rel=stylesheet]'), function (e) { return e.src || e.href; })
      .filter(function (u) { return u.indexOf(location.origin + '/') === 0; }));
    /* 폰에 10분 동안 남는 옛 파일까지 새로 받은 뒤에 열어요. 하나라도 못 받으면 그대로 둬요 */
    Promise.all(urls.map(function (u) { return fetch(u, { cache: 'reload' }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }); })).then(function () {
      busy = false; if (!safe()) return;
      try { sessionStorage.setItem(KEY, next); } catch (e) { return; }
      location.reload();
    }, function () { busy = false; });
  }
  function check() {
    if (document.hidden || Date.now() - at < 30000) return;
    at = Date.now();
    fetch('index.html', { method: 'HEAD', cache: 'no-store' }).then(function (r) {
      var lm = r.ok && r.headers.get('last-modified'), done = '';
      try { done = sessionStorage.getItem(KEY) || ''; } catch (e) {}
      if (lm && lm !== done && Date.parse(lm) - mine > 1500) { next = lm; load(); }
    }, function () {});
  }
  var oh = A.home; A.home = function () { var r = oh.apply(this, arguments); if (next) setTimeout(load, 0); return r; };
  document.addEventListener('visibilitychange', check);
  window.addEventListener('pageshow', check);
  setTimeout(check, 1500);
})();
