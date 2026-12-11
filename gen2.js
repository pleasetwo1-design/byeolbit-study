/* 국어·영어·과학사회·독서 문제 생성기. 문제 은행은 항목별 숙련도를 보고 고르게 뽑아요 */
G.item = function (name, arr, lo, hi) {
  lo = lo || 0; hi = hi == null ? arr.length : hi;
  var ws = [], tot = 0, i;
  for (i = lo; i < hi; i++) {
    var st = (typeof S !== 'undefined' && S.s && S.s.items) ? S.s.items[name + ':' + i] : null;
    var w = 3;
    if (st) {
      var net = st.c - st.w;
      w = (st.w > 0 && net < 2) ? 4 : (net >= 3 ? 0.3 : 1);
    }
    ws.push(w); tot += w;
  }
  var r = Math.random() * tot;
  for (i = 0; i < ws.length; i++) { r -= ws[i]; if (r <= 0) return lo + i; }
  return hi - 1;
};

G.spellQ = function () {
  var i = G.item('spell', BANK.spell), it = BANK.spell[i];
  return G.mk('korean', '맞춤법', it[0].replace('( )', '<u>(&nbsp;&nbsp;&nbsp;)</u>') + '<div class="sub">알맞은 낱말을 골라요</div>', it[1], it[2], it[3], { ik: 'spell:' + i });
};
G.proverbQ = function () {
  var i = G.item('proverb', BANK.proverb), it = BANK.proverb[i];
  var pool = G.shuffle(BANK.proverb.filter(function (_, j) { return j !== i; })), why = {};
  pool.forEach(function (x) { why[x[1]] = '이건 “' + x[0] + '”의 뜻이에요.'; });
  var others = pool.map(function (x) { return x[1]; });
  return G.mk('korean', '속담', '속담 <b>“' + it[0] + '”</b>의 뜻은?', it[1], others, '“' + it[0] + '” → ' + it[1], { ik: 'proverb:' + i, why: why });
};
G.idiomQ = function () {
  var i = G.item('idiom', BANK.idiom), it = BANK.idiom[i];
  var rest = BANK.idiom.filter(function (_, j) { return j !== i; });
  var why = {};
  if (Math.random() < 0.5) {
    rest.forEach(function (x) { why[x[2]] = '이건 “' + x[0] + '(' + x[1] + ')”의 뜻이에요.'; });
    return G.mk('korean', '사자성어', '<b>' + it[0] + '(' + it[1] + ')</b>의 뜻은?', it[2], G.shuffle(rest).map(function (x) { return x[2]; }), it[0] + '(' + it[1] + ') → ' + it[2], { ik: 'idiom:' + i, why: why });
  }
  rest.forEach(function (x) { why[x[0]] = '“' + x[0] + '(' + x[1] + ')” → ' + x[2]; });
  return G.mk('korean', '사자성어', '“' + it[2] + '”을 뜻하는 말은?', it[0], G.shuffle(rest).map(function (x) { return x[0]; }), it[0] + '(' + it[1] + ') → ' + it[2], { ik: 'idiom:' + i, why: why });
};
G.vocabQ = function () {
  var i = G.item('vocab', BANK.vocab), it = BANK.vocab[i];
  var pool = G.shuffle(BANK.vocab.filter(function (_, j) { return j !== i; })), why = {};
  pool.forEach(function (x) { why[x[1]] = '이건 “' + x[0] + '”의 뜻이에요.'; });
  var others = pool.map(function (x) { return x[1]; });
  return G.mk('korean', '낱말 뜻', '<b>“' + it[0] + '”</b>의 뜻으로 알맞은 것은?', it[1], others, '“' + it[0] + '” → ' + it[1], { ik: 'vocab:' + i, why: why });
};
G.engQ = function (lo, hi) {
  var i = G.item('eng', BANK.eng, lo, hi), it = BANK.eng[i];
  var rest = G.shuffle(BANK.eng.filter(function (_, j) { return j !== i; })), why = {};
  if (Math.random() < 0.5) {
    rest.forEach(function (x) { why[x[1]] = x[0] + '의 뜻이에요.'; });
    return G.mk('english', '영어 단어', '<span class="big">' + it[0] + '</span><div class="sub">알맞은 뜻을 골라요</div>', it[1], rest.map(function (x) { return x[1]; }), it[0] + ' = ' + it[1] + '. 소리 내어 읽어 보면 더 오래 기억나요!', { say: it[0], ik: 'eng:' + i, why: why });
  }
  rest.forEach(function (x) { why[x[0]] = x[0] + ' = ' + x[1]; });
  return G.mk('english', '영어 단어', '<span class="big">' + it[1] + '</span><div class="sub">알맞은 영어 단어를 골라요</div>', it[0], rest.map(function (x) { return x[0]; }), it[1] + ' = ' + it[0] + '. 소리 내어 읽어 보면 더 오래 기억나요!', { say: it[0], sayAfter: true, ik: 'eng:' + i, why: why });
};
G.knowQ = function (cat, bank) {
  bank = bank || 'know';
  var B = BANK[bank], idx = [];
  B.forEach(function (x, i) { if (!cat || x[4] === cat) idx.push(i); });
  var i = idx[Math.floor(Math.random() * idx.length)];
  /* 숙련도 가중치: 후보 중 가장 덜 익숙한 쪽을 우선해서 두 번 뽑아 비교 */
  var j = idx[Math.floor(Math.random() * idx.length)];
  var sc = function (k) { var st = S.s && S.s.items && S.s.items[bank + ':' + k]; return st ? st.c - st.w : -1; };
  if (sc(j) < sc(i)) i = j;
  var it = B[i];
  return G.mk('know', it[4], it[0], it[1], it[2], it[3], { ik: bank + ':' + i });
};
G.readQ = function (from, to, bank) {
  var flat = [], PB = BANK[bank || 'passages'], key = bank ? 'read' + bank.replace('passages', '') : 'read';
  PB.forEach(function (p, pi) { p.qs.forEach(function (q, qi) { flat.push([pi, qi]); }); });
  var i = G.item(key, flat, from || 0, to == null ? flat.length : to), pq = flat[i];
  var p = PB[pq[0]], it = p.qs[pq[1]];
  var o = G.mk('reading', '독해', it[0], it[1], it[2], it[3], { ik: key + ':' + i });
  o.passage = '<b>' + p.title + '</b><br>' + p.text;
  return o;
};

/* 한 판에 같은 문제가 나오지 않게 모으기 */
G.collect = function (fn, n) {
  var out = [], seen = {}, tries = 0;
  while (out.length < n && tries < 300) {
    tries++;
    var q = fn(), key = q.q + (q.passage || '');
    if (seen[key]) continue;
    seen[key] = 1; out.push(q);
  }
  return out;
};

/* 영어 문장 문제: ① 빈칸에 알맞은 말 고르기 ② 문장의 뜻 고르기 */
G.sentQ = function (lo, hi) {
  var i = G.item('sent', BANK.sent, lo, hi), it = BANK.sent[i];
  var full = function (w) { return it[0].replace('___', w); };
  if (Math.random() < 0.6) {
    var why = {};
    it[2].forEach(function (w) { why[w] = '“' + full(w) + '”은 어색한 문장이에요.'; });
    return G.mk('english', '영어 문장', '<span class="big" style="font-size:25px">' + it[0].replace('___', '<u>&nbsp;&nbsp;&nbsp;&nbsp;</u>') + '</span><div class="sub">뜻: ' + it[3] + '</div><div class="sub">빈칸에 알맞은 말을 골라요</div>', it[1], it[2], full(it[1]) + ' = ' + it[3] + ' 💡 ' + it[4], { say: full(it[1]), sayAfter: true, ik: 'sent:' + i, why: why });
  }
  var rest = G.shuffle(BANK.sent.filter(function (_, j) { return j !== i; })), why2 = {};
  rest.forEach(function (x) { why2[x[3]] = '이건 “' + x[0].replace('___', x[1]) + '”의 뜻이에요.'; });
  return G.mk('english', '영어 문장', '<span class="big" style="font-size:24px">' + full(it[1]) + '</span><div class="sub">알맞은 뜻을 골라요</div>', it[3], rest.map(function (x) { return x[3]; }), full(it[1]) + ' = ' + it[3] + ' 💡 ' + it[4], { say: full(it[1]), ik: 'sent:' + i, why: why2 });
};
G.engMix = function (lo, hi, slo, shi) { return Math.random() < 0.4 ? G.sentQ(slo, shi) : G.engQ(lo, hi); };
