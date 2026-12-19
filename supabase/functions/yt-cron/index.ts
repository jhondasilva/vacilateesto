// Retirada: la tarea programada llama directamente a yt-ingest con un pase de un solo uso.
// Se conserva cerrada para que la dirección anterior no ejecute nada.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

Deno.serve((req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  return new Response(JSON.stringify({ error: "gone" }), { status: 410, headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
