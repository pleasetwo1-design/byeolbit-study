// 별빛공부 주간 알림 발송 (Supabase Edge Function, 매주 일요일 20:00 KST에 cron이 호출)
// 알림에는 고정 문구만 넣어요. 아이 별명·점수는 넣지 않아요.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const secret = async (n: string) => (await db.rpc("bb_push_secret", { p_name: n })).data as string | null;

Deno.serve(async (req) => {
  const cronKey = await secret("bb_cron_key");
  if (!cronKey || req.headers.get("x-cron-key") !== cronKey) return new Response("no", { status: 401 });
  const pub = await secret("bb_vapid_public"), priv = await secret("bb_vapid_private");
  if (!pub || !priv) return new Response("no keys", { status: 500 });
  webpush.setVapidDetails("mailto:cs@gotganlink.com", pub, priv);
  const body = await req.json().catch(() => ({}));
  const { data: subs, error } = await db.rpc("bb_push_targets");
  if (error) return new Response(error.message, { status: 500 });
  const payload = JSON.stringify({ t: "별빛공부", b: "이번 주 아이 학습 기록이 정리됐어요.", u: "/?pl=1" });
  let ok = 0, gone = 0, fail = 0;
  for (const s of (subs || []) as { endpoint: string; p256dh: string; auth: string }[]) {
    if (body.only && s.endpoint !== body.only) continue;
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 86400 });
      ok++; await db.rpc("bb_push_done", { p_end: s.endpoint, p_gone: false });
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) { gone++; await db.rpc("bb_push_done", { p_end: s.endpoint, p_gone: true }); } else fail++;
    }
  }
  return new Response(JSON.stringify({ ok, gone, fail }), { headers: { "Content-Type": "application/json" } });
});
