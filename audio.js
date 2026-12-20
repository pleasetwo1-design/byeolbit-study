/* 사운드: 효과음과 배경음악을 코드로 만들어요 (음원 파일 없음, 저작권 문제 없음) */
var Snd = { ctx: null, master: null, mus: null, sfxg: null, timer: null, step: 0, nt: 0, theme: '', want: '' };

Snd.themes = {
  home:    { bpm: 96,  root: 60, scale: [0, 2, 4, 7, 9], mel: [0, -1, 2, -1, 4, -1, 2, -1, 3, -1, 1, -1, 2, -1, -1, -1], bass: [0, -1, -1, -1, 3, -1, -1, -1], wave: 'triangle' },
  battle:  { bpm: 128, root: 57, scale: [0, 3, 5, 7, 10], mel: [0, 2, 3, 2, 4, 3, 2, 1, 0, 2, 3, 4, 3, 2, 1, -1], bass: [0, -1, 0, -1, 2, -1, 2, -1], wave: 'square' },
  boss:    { bpm: 144, root: 50, scale: [0, 3, 5, 6, 7, 10], mel: [0, 0, 3, 0, 4, 3, 2, 0, 0, 0, 3, 5, 4, 3, 2, 1], bass: [0, 0, -1, 0, 3, 3, -1, 3], wave: 'sawtooth' },
  reading: { bpm: 78,  root: 62, scale: [0, 2, 4, 7, 9], mel: [2, -1, -1, 4, -1, -1, 3, -1, 1, -1, -1, 2, -1, -1, 0, -1], bass: [0, -1, -1, -1, -1, -1, -1, -1], wave: 'sine' }
};

Snd.init = function () {
  if (!Snd.ctx) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      Snd.ctx = new AC();
      Snd.master = Snd.ctx.createGain(); Snd.master.gain.value = 0.9; Snd.master.connect(Snd.ctx.destination);
      Snd.mus = Snd.ctx.createGain(); Snd.mus.gain.value = 0.22; Snd.mus.connect(Snd.master);
      Snd.sfxg = Snd.ctx.createGain(); Snd.sfxg.gain.value = 0.8; Snd.sfxg.connect(Snd.master);
    } catch (e) { Snd.ctx = null; return false; }
  }
  if (Snd.ctx.state === 'suspended') { try { Snd.ctx.resume(); } catch (e2) {} }
  return true;
};
Snd.hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
Snd.tone = function (dest, f, t0, dur, type, vol) {
  var o = Snd.ctx.createOscillator(), g = Snd.ctx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(dest);
  o.start(t0); o.stop(t0 + dur + 0.03);
};
Snd.noteOf = function (th, deg, oct) {
  var sc = th.scale, d = deg % sc.length, o = Math.floor(deg / sc.length);
  return th.root + sc[d] + 12 * (o + (oct || 0));
};

Snd.sfx = function (kind) {
  var s = S.s; if (!s || !s.sound || !Snd.init()) return;
  var t = Snd.ctx.currentTime, d = Snd.sfxg, n = function (m) { return Snd.hz(m); };
  var seqs = {
    ok:      [[76, 0, 0.12, 'triangle'], [83, 0.09, 0.18, 'triangle']],
    no:      [[52, 0, 0.16, 'sawtooth'], [47, 0.12, 0.24, 'sawtooth']],
    coin:    [[88, 0, 0.08, 'square'], [95, 0.07, 0.2, 'square']],
    hit:     [[64, 0, 0.07, 'square'], [57, 0.05, 0.1, 'square'], [50, 0.1, 0.14, 'square']],
    star:    [[79, 0, 0.14, 'triangle'], [84, 0.1, 0.14, 'triangle'], [88, 0.2, 0.26, 'triangle']],
    level:   [[72, 0, 0.1, 'square'], [76, 0.1, 0.1, 'square'], [79, 0.2, 0.1, 'square'], [84, 0.3, 0.3, 'square']],
    win:     [[72, 0, 0.14, 'triangle'], [76, 0.13, 0.14, 'triangle'], [79, 0.26, 0.14, 'triangle'], [84, 0.39, 0.4, 'triangle']],
    click:   [[84, 0, 0.05, 'triangle']]
  };
  (seqs[kind] || seqs.click).forEach(function (x) { Snd.tone(d, n(x[0]), t + x[1], x[2], x[3], kind === 'no' ? 0.09 : 0.16); });
};

Snd.tick = function () {
  var th = Snd.themes[Snd.theme]; if (!th || !Snd.ctx) return;
  var spb = 60 / th.bpm / 2;
  while (Snd.nt < Snd.ctx.currentTime + 0.25) {
    var i = Snd.step % 16, t = Snd.nt;
    var m = th.mel[i];
    if (m >= 0) Snd.tone(Snd.mus, Snd.hz(Snd.noteOf(th, m, 1)), t, spb * 1.6, th.wave, 0.5);
    var b = th.bass[i % 8];
    if (b >= 0) Snd.tone(Snd.mus, Snd.hz(Snd.noteOf(th, b, -1)), t, spb * 3, 'triangle', 0.9);
    if (th.bpm > 100 && i % 2 === 1) Snd.tone(Snd.mus, 5200, t, 0.03, 'square', 0.08);
    Snd.nt += spb; Snd.step++;
  }
};
/* 12/20 사장님: 배경음악 없앰(효과음은 그대로). 다시 켜려면 Snd.OFF = false */
Snd.OFF = true;
Snd.music = function (theme) {
  Snd.want = theme;
  var s = S.s;
  if (Snd.OFF || !s || !s.music || !Snd.init()) return;
  if (Snd.theme === theme && Snd.timer) return;
  Snd.stop();
  Snd.theme = theme; Snd.step = 0; Snd.nt = Snd.ctx.currentTime + 0.1;
  Snd.timer = setInterval(Snd.tick, 100);
};
Snd.stop = function () { if (Snd.timer) { clearInterval(Snd.timer); Snd.timer = null; } Snd.theme = ''; };
Snd.refresh = function () { if (S.s.music) Snd.music(Snd.want || 'home'); else Snd.stop(); };

document.addEventListener('visibilitychange', function () {
  if (document.hidden) { Snd.stop(); } else if (Snd.want && S.s && S.s.music) { Snd.music(Snd.want); }
});
