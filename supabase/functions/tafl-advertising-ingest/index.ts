// Only the GitHub advertising workflow is authorized, not signed-in players.
const reply = (status: number) => new Response(JSON.stringify({ ok: status === 200 }), {
  status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
});
async function equal(a: string, b: string): Promise<boolean> {
  const buf = (s: string) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  const [x, y] = await Promise.all([buf(a), buf(b)]);
  const p = new Uint8Array(x), q = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < p.length; i++) diff |= p[i] ^ q[i];
  return diff === 0;
}
Deno.serve(async (req: Request) => {
  try {
    if (req.method !== "POST") return reply(405);
    const token = Deno.env.get("TAFL_ADVERTISING_WRITE_TOKEN")?.trim();
    if (!token || !/^[a-f0-9]{64}$/.test(token)) return reply(503);
    const auth = req.headers.get("authorization") ?? "";
    if (!/^Bearer [a-f0-9]{64}$/.test(auth) || !(await equal(auth.slice(7), token))) return reply(401);
    if (!req.body || !req.headers.get("content-type")?.startsWith("application/json")) return reply(400);
    const reader = req.body.getReader();
    let size = 0; const chunks: Uint8Array[] = [];
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 131072) { await reader.cancel(); return reply(413); }
      chunks.push(value);
    }
    const body = JSON.parse(await new Blob(chunks).text());
    if (!body || !Array.isArray(body.rows) || body.rows.length > 500 ||
      !(body.status === null || (body.status && typeof body.status === "object" && !Array.isArray(body.status)))) return reply(400);
    const url = Deno.env.get("SUPABASE_URL"), key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) return reply(503);
    // Internal server credential stays in the Edge runtime. No arbitrary SQL, table names, or reads.
    const response = await fetch(url + "/rest/v1/rpc/tafl_advertising_ingest", {
      method: "POST", redirect: "error",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: "Bearer " + key },
      body: JSON.stringify({ p_rows: body.rows, p_status: body.status }),
    });
    if (!response.ok) {
      // Log only a well-formed machine error code, never the payload or database message.
      let code = "UNKNOWN";
      try {
        const result = await response.json();
        if (typeof result.code === "string" && /^(?:[0-9A-Z]{5}|PGRST[0-9]{3})$/.test(result.code)) code = result.code;
      } catch { /* no details */ }
      console.warn("Advertising RPC rejected:", response.status, code);
      return reply(422);
    }
    return reply(200);
  } catch { return reply(400); }
});
