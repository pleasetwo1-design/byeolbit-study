/* 문제 읽어 주기: 지문·문제·보기를 기기의 한국어 음성으로 읽어 주고, 읽는 칸을 표시해요 (소리는 기기 안에서만 만들고 서버로 보내지 않아요) */
(function () {
  var RD = { on: false, t: 0 };
  function koVoice() {
    var vs = [], i;
    try { vs = window.speechSynthesis.getVoices() || []; } catch (e) {}
    for (i = 0; i < vs.length; i++) if (/^ko[-_]KR/i.test(vs[i].lang)) return vs[i];
    for (i = 0; i < vs.length; i++) if (/^ko/i.test(vs[i].lang)) return vs[i];
    return null;
  }
  /* 화면 글자를 소리 내기 좋은 말로 바꿔요: 분수는 '4분의 3', 기호는 말로 */
  function spoken(el) {
    var c = el.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('button,.rdbtn,script,style'), function (b) { b.remove(); });
    Array.prototype.forEach.call(c.querySelectorAll('.fr'), function (f) {
      var n = f.querySelector('i'), d = f.querySelector('b');
      var prev = f.previousSibling, mixed = prev && prev.nodeType === 3 && /\d$/.test(prev.nodeValue);
      f.replaceWith(document.createTextNode((mixed ? '와 ' : ' ') + (d ? d.textContent : '') + '분의 ' + (n ? n.textContent : '') + ' '));
    });
    Array.prototype.forEach.call(c.querySelectorAll('br'), function (b) { b.replaceWith(document.createTextNode('. ')); });
    Array.prototype.forEach.call(c.querySelectorAll('div,p,li'), function (d) { d.insertBefore(document.createTextNode(' '), d.firstChild); d.appendChild(document.createTextNode('. ')); });
    var t = c.textContent || '';
    t = t.replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/\s\+\s/g, ' 더하기 ').replace(/\s[-−]\s/g, ' 빼기 ')
      .replace(/=\s*\?/g, ' 하면 얼마일까요? ').replace(/=/g, ' 하면 ').replace(/[□☐]/g, ' 네모 ').replace(/\?{2,}/g, '?')
      .replace(/_{2,}/g, ' 빈칸 ').replace(/\(\s*\)/g, ' 빈칸').replace(/[①②③④⑤]/g, ' ').replace(/[💡🔊👉]/g, ' ');
    return t.replace(/\s+/g, ' ').replace(/\s+([.?!,])/g, '$1').replace(/\s*\.(\s*\.)+/g, '.').replace(/([?!])\s*\./g, '$1').replace(/^\.\s*/, '').trim();
  }
  function parts() {
    var list = [], box = document.querySelector('#app .passage'), qb = document.querySelector('#app .qbox');
    if (box) spoken(box).split(/(?<=[.?!])\s+/).forEach(function (s) { if (s) list.push({ el: box, s: s }); });
    if (qb) list.push({ el: qb, s: spoken(qb) });
    Array.prototype.forEach.call(document.querySelectorAll('#choices .choice'), function (b, k) { list.push({ el: b, s: (k + 1) + '번. ' + spoken(b) }); });
    return list.filter(function (p) { return p.s; });
  }
  function clear() { Array.prototype.forEach.call(document.querySelectorAll('.rdon'), function (e) { e.classList.remove('rdon'); }); }
  A._rdText = spoken;
  A.readStop = function () {
    RD.on = false; RD.t++;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    clear();
    var b = document.getElementById('rdbtn'); if (b) b.textContent = '🔊 읽어 줘';
  };
  A.readGo = function () {
    var ss = window.speechSynthesis;
    if (!ss || typeof SpeechSynthesisUtterance === 'undefined') { V.toast('이 기기에서는 읽어 주기를 쓸 수 없어요', 2800); return; }
    if (RD.on) { A.readStop(); return; }
    var v = koVoice();
    if (!v && ss.getVoices().length) { V.toast('이 기기에 한국어 음성이 없어요. 기기 설정의 음성(TTS)에서 한국어를 받아 주세요', 3600); return; }
    var list = parts(), i = 0, my = ++RD.t;
    if (!list.length) return;
    RD.on = true;
    var b = document.getElementById('rdbtn'); if (b) b.textContent = '⏹ 그만 읽기';
    ss.cancel();
    (function next() {
      if (my !== RD.t) return;
      clear();
      if (i >= list.length) { A.readStop(); return; }
      var p = list[i++], u = new SpeechSynthesisUtterance(p.s);
      u.lang = 'ko-KR'; u.rate = 0.95; if (v) u.voice = v;
      p.el.classList.add('rdon');
      u.onend = function () { setTimeout(next, 120); };
      u.onerror = function (e) { if (e && (e.error === 'canceled' || e.error === 'interrupted')) return; A.readStop(); V.toast('소리를 내지 못했어요. 기기 음량을 확인해 주세요', 2800); };
      ss.speak(u);
    })();
  };
  var oq = A.question;
  A.question = function () {
    A.readStop();
    oq.apply(this, arguments);
    var q = A.B && A.B.q; if (!q || q.subject === 'english') return;
    var qb = document.querySelector('#app .qbox'); if (!qb) return;
    var w = document.createElement('div'); w.className = 'rdrow';
    w.innerHTML = '<button class="rdbtn" id="rdbtn" data-act="readgo">🔊 읽어 줘</button>';
    var box = document.querySelector('#app .passage');
    (box || qb).parentNode.insertBefore(w, box || qb);
  };
  var op = A.pick;
  A.pick = function () { A.readStop(); return op.apply(this, arguments); };
  var ap = A.acts.pick;
  A.acts.pick = function () { A.readStop(); return ap.apply(this, arguments); };
  var orr = V.render;
  V.render = function () { if (RD.on) A.readStop(); return orr.apply(this, arguments); };
  A.acts.readgo = function () { A.readGo(); };
  var css = document.createElement('style');
  css.textContent = '.rdrow{display:flex;justify-content:flex-end;margin:-4px 0 6px}' +
    '.rdbtn{border:0;border-radius:999px;background:#fff;color:#4b3fa8;font-weight:700;font-size:15px;padding:7px 14px;box-shadow:0 3px 0 rgba(0,0,0,.12)}' +
    '.rdon{outline:3px solid #ffcf4a;outline-offset:2px;background:#fff8dc!important}';
  document.head.appendChild(css);
})();
