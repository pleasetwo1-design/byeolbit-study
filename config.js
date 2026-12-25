/* 별빛공부 설정: 학년별 준비 상태 (ready=true인 학년만 고를 수 있어요) */
window.APP_CFG = {
  grades: [
    { g: 4, ready: true },
    { g: 5, ready: true },
    { g: 6, ready: true }
  ],
  parentCoin: true,   /* 부모 폰에서 코인 선물하기(12/25 사장님). goal.sql을 서버에 먼저 적용해야 해요 */
  parentGift: false,  /* 부모 폰의 이번 주 약속. 서버는 위와 같은 goal.sql */
  donePush: false,    /* 부모 폰의 '오늘 공부 끝' 알림. done.sql·bb-done-push·vapid를 준비하고 방침이 나간 뒤 true */
  vocaReady: [],     /* 영어 단어장에서 보여 줄 묶음 id. 사람이 뜻과 예문을 다 읽은 묶음만 넣어요(예: ['home', 'school']). 비어 있으면 단어장이 보이지 않아요 */
  bossVideo: false,  /* 끝판대장 불용의 등장 영상. false면 영상 없이 바로 싸워요(본 것으로 치지 않아, 켜면 다음 싸움에 나와요) */
  contest: false   /* 12/22 사장님: 경시대회 버튼 숨김. true로 바꾸면 다시 보여요(기능과 기록은 그대로) */
};

/* 부모 연결용 서버 주소와 공개 키 (공개용 키라 앱에 들어 있어도 안전해요. 표는 잠겨 있고 정해진 함수로만 열려요) */
window.SYNC_CFG = {
  url: 'https://klelhueyneigfkmankcn.supabase.co',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtsZWxodWV5bmVpZ2ZrbWFua2NuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2NzA2MjgsImV4cCI6MjA5NDI0NjYyOH0.1VRUCe2aFGgBR9o5PpYuNXxDx6vW3xmTZwnldtg1kco'
};
