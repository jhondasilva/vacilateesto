// Acceso a las funciones de YouTube: administrador verificado (JWT + is_allowed_user)
// o pase de un solo uso emitido por el programador. Nunca llamadas anónimas.
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";

export type YtCaller = { ok: true; scheduled: boolean; actor: string } | { ok: false; status: number; error: string };

export function serviceClient(): SupabaseClient {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
}

export async function authorizeYt(req: Request, admin: SupabaseClient, ticket: string | undefined, allowTicket: boolean): Promise<YtCaller> {
  if (ticket) {
    if (!allowTicket) return { ok: false, status: 403, error: "forbidden" };
    const { data, error } = await admin.rpc("yt_consume_job_ticket", { p_ticket: ticket });
    if (error || data !== true) return { ok: false, status: 403, error: "forbidden" };
    return { ok: true, scheduled: true, actor: "scheduler" };
  }
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return { ok: false, status: 401, error: "missing authorization" };
  const userClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData?.user) return { ok: false, status: 401, error: "invalid session" };
  const { data: isAdmin, error: adminError } = await userClient.rpc("is_allowed_user");
  if (adminError || isAdmin !== true) return { ok: false, status: 403, error: "forbidden: admin only" };
  return { ok: true, scheduled: false, actor: userData.user.email ?? userData.user.id };
}
