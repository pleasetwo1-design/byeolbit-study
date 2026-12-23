/* 몬스터 그림 파일(img/mon/*.webp)을 이름으로 연결해요. 이름이 같으면 학년이 달라도 같은 그림이에요.
   Art.monReady에 적힌 파일만 쓰고, 나머지는 art.js가 그린 그림을 그대로 보여 줘요 */
Art.monFile = {
  '약수몬': 'm-yaksu',
  '공배수리': 'm-gongbae',
  '약분이': 'm-yakbun',
  '분수토': 'm-bunsu',
  '소수점이': 'm-sosu',
  '괄호괴물': 'm-gwalho',
  '도형도깨비': 'm-dohyeong',
  '올림이': 'm-ollim',
  '평균이': 'm-pyeonggyun',
  '문장이': 'm-munjang',
  '수학대왕': 'b-math',
  '맞춤이': 'm-matchum',
  '속담이': 'm-sokdam',
  '사자성이': 'm-saja',
  '낱말요정': 'm-natmal',
  '글자용': 'b-korean',
  '단어펭귄': 'm-penguin',
  '문장고래': 'm-whale',
  '발음문어': 'm-octopus',
  '영어 해적왕': 'b-english',
  '실험로봇': 'm-robot',
  '역사도깨비': 'm-history',
  '우주 대마왕': 'b-space',
  '책벌레': 'm-bookworm',
  '책갈피 요정': 'm-bookmark',
  '도서관 지킴이': 'b-library',
  '억만이': 'm-eokman',
  '각도깨비': 'm-gakdo',
  '몫돌이': 'm-mok',
  '막대곰': 'm-makdae',
  '규칙냥': 'm-gyuchik',
  '다각몬': 'm-dagak',
  '지도도깨비': 'm-map',
  '나눗셈토': 'm-nanut',
  '각뿔몬': 'm-gakppul',
  '비율이': 'm-biyul',
  '상자괴물': 'm-sangja',
  '비례곰': 'm-birye',
  '동글몬': 'm-donggeul',
  '불용': 'b-dragon'
};
Art.monReady = Object.keys(Art.monFile).map(function (n) { return Art.monFile[n]; });
(function () {
  var draw = Art.monsterOf, alt = {};
  /* 인터넷이 끊겨 처음 보는 그림을 못 받으면 art.js 그림으로 바꿔요 */
  Art.monFail = function (el, key) { var a = alt[key], svg = el.closest('svg'); if (a && svg) svg.outerHTML = draw(a[0], a[1]); };
  Art.monsterOf = function (stage, opt) {
    opt = opt || {};
    var f = Art.monFile[String(stage.mon[0]).replace(/ \d$/, '')];
    if (!f || Art.monReady.indexOf(f) < 0) return draw(stage, opt);
    var key = f + (opt.shadow ? '-s' : ''); alt[key] = [stage, { shadow: opt.shadow }];
    return '<svg class="mon-svg" viewBox="-6 -6 132 132" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"' +
      (opt.shadow ? ' style="filter:brightness(0) opacity(.35)"' : '') + '>' +
      '<ellipse cx="60" cy="119" rx="38" ry="5" fill="#000" opacity=".18"/>' +
      '<image href="img/mon/' + f + '.webp" x="-6" y="-6" width="132" height="132" onerror="Art.monFail(this,\'' + key + '\')"/></svg>';
  };
})();
