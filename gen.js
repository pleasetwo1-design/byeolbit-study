/* 문제 생성기: 모든 문제는 {subject, topic, q, choices, ans, exp, passage?} 모양이에요 */
var G = {};

G.rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
G.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
G.shuffle = function (arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};
G.gcd = function (a, b) { return b === 0 ? a : G.gcd(b, a % b); };
G.lcm = function (a, b) { return a / G.gcd(a, b) * b; };

G.fr = function (n, d) { return '<span class="fr"><i>' + n + '</i><b>' + d + '</b></span>'; };
G.frac = function (n, d) {
  var g = G.gcd(n, d); n /= g; d /= g;
  if (d === 1) return String(n);
  if (n > d) return Math.floor(n / d) + G.fr(n % d, d);
  return G.fr(n, d);
};
G.dec = function (v, scale) {
  /* v는 정수, scale은 10의 거듭제곱 자릿수 */
  var s = String(Math.abs(v));
  while (s.length <= scale) s = '0' + s;
  var out = s.slice(0, s.length - scale) + '.' + s.slice(s.length - scale);
  out = out.replace(/0+$/, '').replace(/\.$/, '');
  return (v < 0 ? '-' : '') + out;
};

/* 보기 만들기: 정답 1개 + 오답 후보에서 서로 다른 3개 */
/* 숫자 뒤 조사를 받침에 맞게 고쳐요 (예: 5으로 → 5로, 72을 → 72를) */
G.josa = function (t) {
  var pairs = { '을': ['을', '를'], '를': ['을', '를'], '은': ['은', '는'], '는': ['은', '는'], '이에요': ['이에요', '예요'], '이라서': ['이라서', '라서'], '라서': ['이라서', '라서'], '이': ['이', '가'], '가': ['이', '가'], '과': ['과', '와'], '와': ['과', '와'], '으로': ['으로', '로'], '로': ['으로', '로'] };
  var bat = { 0: 1, 1: 1, 2: 0, 3: 1, 4: 0, 5: 0, 6: 1, 7: 1, 8: 1, 9: 0 };
  function fix(d, j) {
    var p = pairs[j === '예요' ? '이에요' : j], has = bat[d];
    if (j === '이에요' || j === '예요') return has ? '이에요' : '예요';
    if (p[0] === '으로') return (d === 0 || d === 3 || d === 6) ? '으로' : '로';
    return has ? p[0] : p[1];
  }
  var P = '(으로|이에요|예요|이라서|라서|을|를|은|는|이|가|과|와|로)(?=[ ,.?!)·<]|$)';
  /* 분수는 분자를 마지막에 읽어요 (14분의 10을 → 십+을). 분수 모양(위아래)과 3/4 모양 모두 분자 기준으로 고쳐요 */
  var re = new RegExp('(<i>(\\d+)<\\/i><b>\\d+<\\/b><\\/span>)' + P + '|(\\d+)\\/(\\d+)' + P + '|(\\d)(<\\/b><\\/span>|<\\/b>)?' + P, 'g');
  return String(t).replace(re, function (m, f, num, j1, n2, d2, j2, d3, tag, j3) {
    if (f) return f + fix(+num.slice(-1), j1);
    if (n2 !== undefined) return n2 + '/' + d2 + fix(+n2.slice(-1), j2);
    return d3 + (tag || '') + fix(+d3, j3);
  });
};
G.mk = function (subject, topic, q, correct, wrongs, exp, extra) {
  var seen = {}; seen[correct] = 1;
  var ws = [];
  for (var i = 0; i < wrongs.length && ws.length < 3; i++) {
    var w = String(wrongs[i]);
    if (!seen[w]) { seen[w] = 1; ws.push(w); }
  }
  var all = G.shuffle([String(correct)].concat(ws));
  var o = { subject: subject, topic: topic, q: G.josa(q), choices: all, ans: all.indexOf(String(correct)), exp: G.josa(exp) };
  if (extra) for (var k in extra) o[k] = extra[k];
  return o;
};

