/* 별빛공부 설정: 학년별 준비 상태 (ready=true인 학년만 고를 수 있어요) */
window.APP_CFG = {
  grades: [
    { g: 4, ready: true },
    { g: 5, ready: true },
    { g: 6, ready: true }
  ]
};

/* 부모 연결용 서버 주소와 공개 키 (공개용 키라 앱에 들어 있어도 안전해요. 표는 잠겨 있고 정해진 함수로만 열려요) */
window.SYNC_CFG = {
  url: 'https://klelhueyneigfkmankcn.supabase.co',
  vapid: 'BGm7h8FMzR-ef4FjkihgCAi6r4RFxJYABDTo_czbTGH1HDn9U1SsG8kA0cWFHwMYoCtH1ViEHwKTy3iWb-v4aFc',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtsZWxodWV5bmVpZ2ZrbWFua2NuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2NzA2MjgsImV4cCI6MjA5NDI0NjYyOH0.1VRUCe2aFGgBR9o5PpYuNXxDx6vW3xmTZwnldtg1kco'
};
