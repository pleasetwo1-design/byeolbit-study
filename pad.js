/* 연습장: 문제를 풀 때 쓰고 지우는 메모 공간 */
(function () {
  var pad = { data: null, color: '#2f2750', size: 4, erase: false };
  A.padData = null;

  A.padOpen = function () {
    if (document.getElementById('padov')) return;
    var q = A.B && A.B.q, ov = document.createElement('div');
    ov.id = 'padov'; ov.className = 'padov';
    var cols = [['#2f2750', '검정'], ['#e0353f', '빨강'], ['#2f6be0', '파랑'], ['#1d9e7c', '초록']];
    ov.innerHTML =
      '<div class="padq">' + (q ? q.q : '') + '</div>' +
      '<div class="padtools">' +
      cols.map(function (c, i) { return '<button class="pc' + (i === 0 ? ' on' : '') + '" data-pc="' + c[0] + '" style="background:' + c[0] + '" aria-label="' + c[1] + '"></button>'; }).join('') +
      '<button class="pt on" data-ps="4">가는 펜</button><button class="pt" data-ps="9">굵은 펜</button>' +
      '<button class="pt" data-pe="1">🧽 지우개</button><button class="pt" data-pclear="1">전체 지우기</button>' +
      '<button class="pt close" data-pclose="1">닫기 ✕</button></div>' +
      '<div class="padwrap"><canvas id="padcv"></canvas></div>' +
      '<div class="padnav"><button data-pnav="-1" aria-label="종이 위로">▲</button><span id="padpg">1/3</span><button data-pnav="1" aria-label="종이 아래로">▼</button></div>';
    document.body.appendChild(ov);
    pad.color = cols[0][0]; pad.size = 4; pad.erase = false;
    var wrap = ov.querySelector('.padwrap'), cv = ov.querySelector('#padcv'), ctx = cv.getContext('2d');
    /* 종이는 화면 3장 길이. ▲▼ 버튼으로 넘겨 빈칸을 더 씀 */
    var PAGES = 3, dpr = Math.min(window.devicePixelRatio || 1, 2), vh = 0;
    function fit() {
      var w = wrap.clientWidth, h; vh = wrap.clientHeight; h = vh * PAGES;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      if (A.padData) { var im = new Image(); im.onload = function () { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(im, 0, 0, cv.width, cv.height); ctx.restore(); }; im.src = A.padData; }
    }
    fit();
    function pg() { var el = document.getElementById('padpg'); if (el) el.textContent = Math.min(PAGES, Math.round(wrap.scrollTop / Math.max(1, vh)) + 1) + '/' + PAGES; }
    function nav(d) { wrap.scrollTo({ top: wrap.scrollTop + d * vh * 0.8, behavior: 'smooth' }); setTimeout(pg, 400); }
    var drawing = false, lx = 0, ly = 0;
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointerdown', function (e) {
      e.preventDefault(); drawing = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      var p = pos(e); lx = p[0]; ly = p[1];
      ctx.globalCompositeOperation = pad.erase ? 'destination-out' : 'source-over';
      ctx.strokeStyle = pad.color; ctx.fillStyle = pad.color; ctx.lineWidth = pad.erase ? 26 : pad.size;
      ctx.beginPath(); ctx.arc(lx, ly, ctx.lineWidth / 2, 0, 6.3); ctx.fill();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return; e.preventDefault();
      var p = pos(e); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(p[0], p[1]); ctx.stroke(); lx = p[0]; ly = p[1];
    });
    function up() { if (!drawing) return; drawing = false; try { A.padData = cv.toDataURL(); } catch (x) {} }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    ov.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-pclose')) { up(); try { A.padData = cv.toDataURL(); } catch (x) {} document.body.removeChild(ov); return; }
      if (t.hasAttribute('data-pnav')) { nav(+t.getAttribute('data-pnav')); return; }
      if (t.hasAttribute('data-pclear')) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.restore(); A.padData = null; return; }
      if (t.hasAttribute('data-pc')) { pad.color = t.getAttribute('data-pc'); pad.erase = false; mark(t, '.pc'); ov.querySelector('[data-pe]').classList.remove('on'); return; }
      if (t.hasAttribute('data-ps')) { pad.size = +t.getAttribute('data-ps'); pad.erase = false; ov.querySelector('[data-pe]').classList.remove('on'); mark(t, '[data-ps]'); return; }
      if (t.hasAttribute('data-pe')) { pad.erase = !pad.erase; t.classList.toggle('on', pad.erase); return; }
    });
    function mark(t, sel) { [].forEach.call(ov.querySelectorAll(sel), function (b) { b.classList.remove('on'); }); t.classList.add('on'); }
  };

  var oq = A.question;
  A.question = function () {
    var ex = document.getElementById('padov'); if (ex) ex.parentNode.removeChild(ex);
    A.padData = null;
    oq.apply(this, arguments);
    var qb = document.querySelector('#app .qbox');
    if (qb && !document.getElementById('padbtn')) {
      var d = document.createElement('div'); d.style.cssText = 'text-align:center;margin:-4px 0 12px';
      d.innerHTML = '<button id="padbtn" class="btn ghost" style="display:inline-block;width:auto;padding:8px 18px;font-size:16px" data-act="pad">✏️ 연습장</button>';
      qb.parentNode.insertBefore(d, qb.nextSibling);
    }
  };
  A.acts.pad = A.padOpen;
})();
