/* 곳간링크 공통 웰컴 화면 v3 (v2: 디자인 팀장 12/20, v3: 앱출시 12/22 앱 시작 화면과 이어 보이기)
   사용법: <head> 맨 위에 한 줄 넣기
   <script src="/welcome.js" data-name="입찰AI" data-line="나라장터 입찰 공고를 한곳에서" data-icon="/icon-192.png" data-color="#1f2d6b"></script>
   - 아이콘이 이미 네모 타일 모양이면 data-tile="1" 추가(테두리 없이 꽉 차게)
   - 앱을 처음 연 순간(브라우저 탭/앱 실행 1번)에만 보이고, 같은 세션 안 페이지 이동 때는 안 보임
   - 최소 1.5초 보인 뒤 0.5초 동안 사라짐(합계 약 2초). 페이지 로딩(window load)이 더 길면 끝날 때까지 유지, 최대 6초에서 닫음
   - 화면을 누르면 바로 닫힘
   - 움직임 줄이기 설정이면 0.6초 + 0.2초
   - 앱(AAB) 시작 화면과 이어 보이게 하려면 아래 셋을 추가. data-bg가 없으면 v2와 똑같이 나옴
     data-bg="#0F4C81"      앱 시작 화면의 바탕색(twa-manifest backgroundColor와 같게)
     data-splash="data:..." 앱 시작 화면의 그림(300x300 기준, 가운데). 늦게 뜨면 끊겨 보이므로 파일 주소보다 data: 로 직접 넣기
     data-size="300"        그림 한 변(px). 웹앱(TWA)은 300, 자산 앱은 288
     data-app="bid"         바뀌지 않는 앱 표시. 이걸 넣으면 앱 이름은 data-name 한 곳만 바꾸면 됨
     data-below="94"        화면 가운데에서 그림의 보이는 아래 끝까지 거리(px). 이 아래에 이름이 나타남. 기본 150
   - 주소에 ?nowelcome 붙이면 끔(검수용) */
(function(){
  var s=document.currentScript; if(!s) return;
  var key='gg-welcome-'+(s.dataset.app||s.dataset.name||'app');
  // 플레이 앱으로 새로 켤 때마다 나오게 함(data-bg를 쓰는 앱만). 앱 안에서 쪽을 옮기거나 새로고침할 때는 안 나옴
  try{ var nav=performance.getEntriesByType('navigation')[0]; if(s.dataset.bg&&/^android-app:/.test(document.referrer)&&(!nav||nav.type==='navigate')) sessionStorage.removeItem(key); }catch(e){}
  try{ if(sessionStorage.getItem(key)||/[?&]nowelcome/.test(location.search)) return; sessionStorage.setItem(key,'1'); }catch(e){}
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOLD=reduce?600:1500, FADE=reduce?200:500, MAX=6000;
  var c=s.dataset.color||'#12452b';
  var css='#ggw{position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;'+
    'font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;transition:opacity '+FADE+'ms ease}'+
    '#ggw.out{opacity:0}#ggw .b{display:flex;flex-direction:column;align-items:center;transition:transform '+FADE+'ms ease}#ggw.out .b{transform:translateY(-6px)}'+
    '#ggw .ic{width:88px;height:88px;border-radius:22px;overflow:hidden;background:#fff;box-shadow:inset 0 0 0 1px #e6e6e6;display:flex;align-items:center;justify-content:center}'+
    '#ggw .ic img{width:84%;height:84%;object-fit:contain;display:block}#ggw .ic.full{box-shadow:none}#ggw .ic.full img{width:100%;height:100%}'+
    '#ggw .n{margin-top:18px;font-size:22px;font-weight:700;color:#111;letter-spacing:-.01em}'+
    '#ggw .l{margin-top:6px;font-size:14px;color:#666}'+
    '#ggw .f{position:absolute;bottom:calc(28px + env(safe-area-inset-bottom));font-size:12px;color:#9a9a9a;letter-spacing:.02em}'+
    '#ggw .f i{display:inline-block;width:6px;height:6px;border-radius:50%;background:'+c+';margin-right:6px;vertical-align:1px}';
  // v3: 앱 시작 화면과 같은 바탕·그림·크기로 시작하고, 0.3초 뒤 이름과 한 줄이 나타남
  var bg=/^#[0-9a-f]{6}$/i.test(s.dataset.bg||'')?s.dataset.bg:'', join=!!(bg&&s.dataset.splash);
  if(join){
    var z=parseInt(s.dataset.size,10)||300, v=parseInt(bg.slice(1),16), dark=(v>>16)*.299+(v>>8&255)*.587+(v&255)*.114<150;
    css+='#ggw.j{background:'+bg+'}#ggw.j .s{position:absolute;left:50%;top:50%;width:'+z+'px;height:'+z+'px;margin:-'+z/2+'px 0 0 -'+z/2+'px;display:block}'+
      '#ggw.j .t{position:absolute;left:0;right:0;top:calc(50% + '+(parseInt(s.dataset.below,10)||z/2)+'px);text-align:center;padding:0 20px}'+
      '#ggw.j .b,#ggw.j.out .b{position:static;transform:none}#ggw.j .n{color:'+(dark?'#fff':'#111')+'}#ggw.j .l{color:'+(dark?'rgba(255,255,255,.82)':'#666')+'}'+
      '#ggw.j .f{left:0;right:0;text-align:center;color:'+(dark?'rgba(255,255,255,.7)':'#767676')+'}#ggw.j .f i{background:'+(dark?'rgba(255,255,255,.7)':c)+'}'+
      '#ggw.j .t,#ggw.j .f{animation:ggwin '+(reduce?1:400)+'ms ease '+(reduce?0:300)+'ms both}@keyframes ggwin{from{opacity:0}to{opacity:1}}';
  }
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  var d=document.createElement('div'); d.id='ggw'; d.setAttribute('aria-hidden','true');
  if(join) d.className='j';
  d.innerHTML=join?'<div class="b"><img class="s" alt=""><div class="t"><div class="n"></div>'+(s.dataset.line?'<div class="l"></div>':'')+'</div></div><div class="f"><i></i>곳간링크</div>':
    '<div class="b">'+(s.dataset.icon?'<div class="ic'+(s.dataset.tile?' full':'')+'"><img alt="" src="'+s.dataset.icon+'"></div>':'')+
    '<div class="n"></div>'+(s.dataset.line?'<div class="l"></div>':'')+'</div><div class="f"><i></i>곳간링크</div>';
  if(join) d.querySelector('.s').src=s.dataset.splash;
  d.querySelector('.n').textContent=s.dataset.name||'';
  if(s.dataset.line) d.querySelector('.l').textContent=s.dataset.line;
  function mount(){ (document.body||document.documentElement).appendChild(d); }
  document.body?mount():document.addEventListener('DOMContentLoaded',mount);
  if(!document.body) document.documentElement.appendChild(d);
  var done=false;
  function go(){ if(done) return; done=true; clearTimeout(t1); clearTimeout(t2); d.classList.add('out'); setTimeout(function(){ d.remove(); st.remove(); },FADE+50); }
  // 최소 HOLD 동안 보이고, 로딩(load)이 끝나야 닫음. 최대 MAX에서 강제로 닫음
  var t0=Date.now(), loaded=document.readyState==='complete', minDone=false, t1, t2;
  function tryGo(){ if(minDone&&loaded) go(); }
  t1=setTimeout(function(){ minDone=true; tryGo(); },HOLD);
  t2=setTimeout(go,MAX);
  if(!loaded) addEventListener('load',function(){ loaded=true; tryGo(); });
  d.addEventListener('pointerdown',function(){ clearTimeout(t1); clearTimeout(t2); go(); });
})();
