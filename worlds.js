/* 월드와 스테이지: 과목별 세계를 돌며 단원 몬스터를 물리쳐요 */
var W = {};

W.m = function (id) { return function (lv) { return G.fromMath(id, lv); }; };
W.pickOf = function (list) { return function (lv) { return G.pick(list)(lv); }; };

W.worlds = [
  {
    id: 'math', name: '수학 왕국', sub: '숫자의 성', hue: 255, skyA: '#5b3fd1', skyB: '#241b5e', adaptive: true,
    stages: [
      { id: 'm1', name: '약수와 배수', mon: ['약수몬', 'blob'], gen: W.m('divmul') },
      { id: 'm2', name: '최대공약수·최소공배수', mon: ['공배수리', 'round'], gen: W.m('gcdlcm') },
      { id: 'm3', name: '약분과 통분', mon: ['약분이', 'tall'], gen: W.m('reduce') },
      { id: 'm4', name: '분수의 덧셈과 뺄셈', mon: ['분수토', 'bug'], gen: W.m('fracaddsub') },
      { id: 'm5', name: '소수의 곱셈', mon: ['소수점이', 'octo'], gen: W.m('decmul') },
      { id: 'm6', name: '자연수의 혼합 계산', mon: ['괄호괴물', 'owl'], gen: W.m('mixed') },
      { id: 'm7', name: '다각형의 둘레와 넓이', mon: ['도형도깨비', 'round'], gen: W.m('area') },
      { id: 'm8', name: '올림·버림·반올림', mon: ['올림이', 'blob'], gen: W.m('round') },
      { id: 'm9', name: '평균', mon: ['평균이', 'tall'], gen: W.m('avg') }
    ],
    boss: { name: '수학대왕', kind: 'owl' }
  },
  {
    id: 'korean', name: '국어 숲', sub: '말과 글의 숲', hue: 140, skyA: '#2a9d6a', skyB: '#12392c',
    stages: [
      { id: 'k1', name: '맞춤법', mon: ['맞춤이', 'owl'], gen: function () { return G.spellQ(); } },
      { id: 'k2', name: '속담', mon: ['속담이', 'blob'], gen: function () { return G.proverbQ(); } },
      { id: 'k3', name: '사자성어', mon: ['사자성이', 'round'], gen: function () { return G.idiomQ(); } },
      { id: 'k4', name: '낱말 뜻', mon: ['낱말요정', 'tall'], gen: function () { return G.vocabQ(); } }
    ],
    boss: { name: '글자용', kind: 'octo' }
  },
  {
    id: 'english', name: '영어 바다', sub: '단어와 문장의 파도', hue: 195, skyA: '#2aa6d6', skyB: '#0f3a5f',
    stages: [
      { id: 'e1', name: '영어 단어·문장 1', mon: ['단어펭귄', 'round'], gen: function () { return G.engMix(0, 20, 0, 13); } },
      { id: 'e2', name: '영어 단어·문장 2', mon: ['문장고래', 'blob'], gen: function () { return G.engMix(20, 40, 13, 26); } },
      { id: 'e3', name: '영어 단어·문장 3', mon: ['발음문어', 'octo'], gen: function () { return G.engMix(40, 60, 26, 40); } }
    ],
    boss: { name: '영어 해적왕', kind: 'owl' }
  },
  {
    id: 'know', name: '탐험 우주', sub: '과학·사회 기지', hue: 25, skyA: '#e8793a', skyB: '#3a1a4f',
    stages: [
      { id: 's1', name: '과학', mon: ['실험로봇', 'bug'], gen: function () { return G.knowQ('과학'); } },
      { id: 's2', name: '사회와 역사', mon: ['역사도깨비', 'tall'], gen: function () { return G.knowQ('사회'); } }
    ],
    boss: { name: '우주 대마왕', kind: 'blob' }
  },
  {
    id: 'reading', name: '책 도서관', sub: '독해의 서재', hue: 330, skyA: '#d6559a', skyB: '#3b1a4a',
    stages: [
      { id: 'r1', name: '독해 1', mon: ['책벌레', 'bug'], gen: function () { return G.readQ(0, 12); } },
      { id: 'r2', name: '독해 2', mon: ['책갈피 요정', 'tall'], gen: function () { return G.readQ(12, 24); } }
    ],
    boss: { name: '도서관 지킴이', kind: 'owl' }
  }
];

/* 스테이지 정보를 id로 찾기. 보스는 '<월드>-boss' */
W.world = function (id) { for (var i = 0; i < W.worlds.length; i++) if (W.worlds[i].id === id) return W.worlds[i]; return null; };
W.stageList = function (w) {
  var out = w.stages.map(function (s) { return { id: s.id, name: s.name, mon: s.mon, gen: s.gen, n: 5, boss: false, world: w.id }; });
  out.push({ id: w.id + '-boss', name: w.boss.name, mon: [w.boss.name, w.boss.kind], gen: null, n: 7, boss: true, world: w.id });
  out.forEach(function (x, i) { x.idx = i; });
  return out;
};
W.find = function (stageId) {
  for (var i = 0; i < W.worlds.length; i++) {
    var l = W.stageList(W.worlds[i]);
    for (var j = 0; j < l.length; j++) if (l[j].id === stageId) { l[j].w = W.worlds[i]; l[j].idx = j; return l[j]; }
  }
  return null;
};
W.allStages = function () {
  var out = [];
  W.worlds.forEach(function (w) { W.stageList(w).forEach(function (s) { out.push(s); }); });
  return out;
};

/* 해금: 월드 안에서 앞 스테이지를 별 1개 이상으로 깨야 다음 스테이지가 열려요. 보스는 앞의 모든 스테이지를 깨야 열려요 */
W.stars = function (id) { var p = S.s.prog[id]; return p ? p.stars : 0; };
W.unlocked = function (stage) {
  if (stage.idx === 0) return true;
  var w = W.world(stage.world), list = W.stageList(w);
  if (stage.boss) { for (var i = 0; i < list.length - 1; i++) if (W.stars(list[i].id) < 1) return false; return true; }
  return W.stars(list[stage.idx - 1].id) >= 1;
};

/* 스테이지 문제 한 개 만들기. 숙련도 레벨에 맞춰 즉시 생성해요 */
W.level = function (stage) {
  var m = S.s.mast[stage.id];
  return m ? m.lv : 2;
};
W.make = function (stage) {
  var w = W.world(stage.world);
  if (!stage.boss) return stage.gen(W.level(stage));
  var pick = w.stages[Math.floor(Math.random() * w.stages.length)];
  var q = pick.gen(w.adaptive ? 3 : 2);
  q.fromStage = pick.id;
  return q;
};
