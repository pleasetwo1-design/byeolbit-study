// 별빛공부 '오늘 공부 끝' 알림 (Supabase Edge Function). 아이 폰이 오늘의 미션을 모두 마쳤을 때 한 번 불러요.
// 하루 한 번, 아침 7시~밤 9시(한국 시각)에만 보내고, 고정 문구만 넣어요. 아이 별명·점수·과목은 넣지 않아요.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const secret = async (n: string) => (await db.rpc("bb_push_secret", { p_name: n })).data as string | null;
const cors = { "Access-Control-Allow-Origin": "https://study.gotganlink.com", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Content-Type": "application/json" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { code, ck } = await req.json().catch(() => ({}));
  if (typeof code !== "string" || !/^[a-z0-9]{12}$/.test(code) || typeof ck !== "string" || ck.length < 24 || ck.length > 60) return new Response("{}", { status: 400, headers: cors });
  const pub = await secret("bb_vapid_public"), priv = await secret("bb_vapid_private");
  if (!pub || !priv) return new Response("{}", { status: 500, headers: cors });
  webpush.setVapidDetails("mailto:cs@gotganlink.com", pub, priv);
  const { data: subs, error } = await db.rpc("bb_done_claim", { p_code: code, p_ck: ck });
  if (error) return new Response("{}", { status: 500, headers: cors });
  const payload = JSON.stringify({ t: "별빛공부", b: "오늘 공부를 마쳤어요. 칭찬 한마디 어때요?", u: "/?pl=1" });
  // 밤 9시(한국 시각)까지 전하지 못한 알림은 버려요
  const kst = new Date(Date.now() + 9 * 3600e3);
  const TTL = Math.max(0, Math.min(10800, 21 * 3600 - (kst.getUTCHours() * 3600 + kst.getUTCMinutes() * 60 + kst.getUTCSeconds())));
  // 한꺼번에 보내고 하나에 10초까지만 기다림. 답하지 않는 주소 하나 때문에 다른 부모 폰의 알림이 막히지 않게
  await Promise.all(((subs || []) as { endpoint: string; p256dh: string; auth: string }[]).map(async (s) => {
    let t: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL, timeout: 10000 }),
        new Promise((_, no) => { t = setTimeout(() => no(new Error("timeout")), 10000); }),
      ]);
      await db.rpc("bb_push_done", { p_end: s.endpoint, p_gone: false });
    } catch (e) {
      const c = (e as { statusCode?: number }).statusCode;
      if (c === 404 || c === 410) await db.rpc("bb_push_done", { p_end: s.endpoint, p_gone: true });
    } finally { clearTimeout(t); }
  }));
  return new Response("{}", { headers: cors });
});
