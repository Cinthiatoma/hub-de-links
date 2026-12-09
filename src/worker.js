// Serve a página (public/) e guarda no KV os links e as ferramentas (OpenCode / Claude Code) de cada item.
const JSON_HEADERS = { "content-type": "application/json", "cache-control": "no-store" };

const resposta = (corpo, status = 200) => new Response(corpo, { status, headers: JSON_HEADERS });

async function lerMapa(env, chave) {
  return JSON.parse((await env.LINKS.get(chave)) || "{}");
}

async function lerCorpo(request) {
  try { return await request.json(); } catch { return null; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const rota = url.pathname;

    if (rota === "/api/links" || rota === "/api/ferr") {
      const chave = rota === "/api/links" ? "links" : "ferr";

      if (request.method === "GET") {
        return resposta((await env.LINKS.get(chave)) || "{}");
      }

      if (request.method === "PUT") {
        // Só grava se o pedido passou pelo login do Cloudflare Access.
        if (!request.headers.get("cf-access-authenticated-user-email")) {
          return new Response("Forbidden", { status: 403 });
        }
        const corpo = await lerCorpo(request);
        const nome = String((corpo && corpo.nome) || "").slice(0, 120);
        if (!corpo || !nome) return new Response("Bad request", { status: 400 });

        let valor;
        if (chave === "links") {
          valor = String(corpo.link || "").trim();
          if (valor.length > 2000 || (valor && !/^https:\/\//i.test(valor))) {
            return new Response("Bad request", { status: 400 });
          }
        } else {
          valor = { opencode: corpo.opencode === true, claude: corpo.claude === true };
        }

        const mapa = await lerMapa(env, chave);
        mapa[nome] = valor;
        await env.LINKS.put(chave, JSON.stringify(mapa));
        return resposta("{}");
      }

      return new Response("Method not allowed", { status: 405 });
    }

    return env.ASSETS.fetch(request);
  },
};
