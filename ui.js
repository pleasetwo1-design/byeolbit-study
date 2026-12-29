/* 화면 공통 도구 */
var V = {};

V.app = function () { return document.getElementById('app'); };
V.render = function (html, keepScroll) {
  V.app().innerHTML = html;
  if (!keepScroll) window.scrollTo(0, 0);
};
V.esc = function (s) {
  return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
};

V.stars = function () {
  var el = document.getElementById('stars'), h = '';
  for (var i = 0; i < 36; i++) h += '<i style="left:' + Math.random() * 100 + '%;top:' + Math.random() * 100 + '%;animation-delay:' + (Math.random() * 3).toFixed(1) + 's"></i>';
  el.innerHTML = h;
};

V.beep = function (kind) { Snd.sfx(kind); };
V.enVoice = function () {
  var vs = [], best = null, i;
  try { vs = window.speechSynthesis.getVoices() || []; } catch (e) {}
  for (i = 0; i < vs.length; i++) if (/^en[-_]US/i.test(vs[i].lang)) { best = vs[i]; break; }
  if (!best) for (i = 0; i < vs.length; i++) if (/^en/i.test(vs[i].lang)) { best = vs[i]; break; }
  return best;
};
V.say = function (w) {
  var ss = window.speechSynthesis;
  if (!ss || typeof SpeechSynthesisUtterance === 'undefined') { V.toast('이 기기에서는 발음 듣기를 쓸 수 없어요', 2800); return; }
  var speak = function () {
    try {
      var u = new SpeechSynthesisUtterance(w), heard = false;
      u.lang = 'en-US'; u.rate = 0.85;
      var v = V.enVoice(); if (v) { u.voice = v; u.lang = v.lang; }
      u.onstart = function () { heard = true; };
      u.onerror = function (e) { if (e && e.error !== 'canceled' && e.error !== 'interrupted') V.toast('소리를 내지 못했어요. 기기 소리와 음성 설정을 확인해 주세요', 3200); };
      if (ss.speaking || ss.pending) ss.cancel();
      setTimeout(function () { ss.speak(u); if (ss.paused) ss.resume(); }, 60);
      setTimeout(function () { if (!heard && !ss.speaking) V.toast('소리가 나지 않아요. 기기 음량과 영어 음성(TTS) 설정을 확인해 주세요', 3800); }, 2000);
    } catch (e) {}
  };
  if (ss.getVoices().length) return speak();
  var done = false, fin = function () { if (done) return; done = true; speak(); };
  try { ss.addEventListener('voiceschanged', fin, { once: true }); } catch (e) {}
  setTimeout(fin, 700);
};

V.toast = function (msg, ms) {
  var t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, ms || 2000);
};

/* 눌렀을 때 떠오르는 작은 글자 */
V.float = function (el, text, cls) {
  if (!el) return;
  var r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'float ' + (cls || ''); f.textContent = text;
  f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + window.scrollY + 10) + 'px';
  document.body.appendChild(f);
  setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1100);
};

/* 안내 창 */
V.modal = function (html, onClose) {
  var m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = '<div class="card pop">' + html + '</div>';
  m.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-close]');
    if (b || ev.target === m) { document.body.removeChild(m); if (onClose) onClose(); }
  });
  document.body.appendChild(m);
  return m;
};

/* 캐릭터 */
V.avatar = function (cls) { return Art.avatar(S.s.eq, cls); };
V.bgCss = function () { var b = S.item(S.s.eq.bg); return b && b.css ? b.css : '#3b2d86'; };

/* 위쪽 줄: 뒤로 가기, 제목, 출석, 코인 */
V.top = function (back, title) {
  return '<div class="top">' +
    (back ? '<button class="iconbtn" data-act="' + back + '" aria-label="뒤로">←</button>' : '') +
    '<div class="grow"><span class="chip">' + (title || ('Lv.' + S.level())) + '</span></div>' +
    '<span class="chip">🔥 ' + S.s.streak + '일</span>' +
    '<span class="chip gold">🪙 ' + S.s.coins + '</span></div>';
};

V.starsRow = function (n, max) {
  var h = '';
  for (var i = 0; i < (max || 3); i++) h += '<span class="' + (i < n ? 'on' : 'off') + '">★</span>';
  return '<span class="strow">' + h + '</span>';
};

/* 비밀번호 입력창 (경고창 대신 화면 안에서 처리) */
V.pin = function (title, done) {
  var val = '';
  var m = document.createElement('div');
  m.className = 'modal';
  function draw() {
    var dots = '';
    for (var i = 0; i < 4; i++) dots += '<span class="' + (i < val.length ? 'on' : '') + '"></span>';
    var keys = '';
    [1, 2, 3, 4, 5, 6, 7, 8, 9, '취소', 0, '←'].forEach(function (k) { keys += '<button data-k="' + k + '">' + k + '</button>'; });
    m.innerHTML = '<div class="card"><h3>' + title + '</h3><div class="pin">' + dots + '</div><div class="keys">' + keys + '</div></div>';
  }
  m.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var k = b.getAttribute('data-k');
    if (k === '취소') { document.body.removeChild(m); return; }
    if (k === '←') val = val.slice(0, -1); else if (val.length < 4) val += k;
    draw();
    if (val.length === 4) { var v = val; document.body.removeChild(m); done(v); }
  });
  draw();
  document.body.appendChild(m);
  /* PC: 키보드 숫자·지우기·Esc로도 누를 수 있게 */
  document.addEventListener('keydown', function kd(ev) {
    if (!m.parentNode) { document.removeEventListener('keydown', kd); return; }
    var k = ev.key === 'Backspace' ? '←' : ev.key === 'Escape' ? '취소' : /^[0-9]$/.test(ev.key) ? ev.key : '';
    var b = k && m.querySelector('button[data-k="' + k + '"]');
    if (b) { ev.preventDefault(); b.click(); }
  });
};
