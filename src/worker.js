// Serve a página (public/) e guarda os links editados no KV.
const JSON_HEADERS = { "content-type": "application/json", "cache-control": "no-store" };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/links") {
      if (request.method === "GET") {
        const salvo = (await env.LINKS.get("links")) || "{}";
        return new Response(salvo, { headers: JSON_HEADERS });
      }

      if (request.method === "PUT") {
        // Só aceita gravar se o pedido passou pelo login do Cloudflare Access.
        if (!request.headers.get("cf-access-authenticated-user-email")) {
          return new Response("Forbidden", { status: 403 });
        }
        let corpo;
        try { corpo = await request.json(); }
        catch { return new Response("Bad request", { status: 400 }); }

        const nome = String(corpo.nome || "").slice(0, 120);
        const link = String(corpo.link || "").trim();
        if (!nome || link.length > 2000 || (link && !/^https:\/\//i.test(link))) {
          return new Response("Bad request", { status: 400 });
        }
        const atual = JSON.parse((await env.LINKS.get("links")) || "{}");
        atual[nome] = link;
        await env.LINKS.put("links", JSON.stringify(atual));
        return new Response("{}", { headers: JSON_HEADERS });
      }

      return new Response("Method not allowed", { status: 405 });
    }

    return env.ASSETS.fetch(request);
  },
};
