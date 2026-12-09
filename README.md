# Hub de Links

Página com os apps, sites e plataformas, com os links editáveis.
Roda como Cloudflare Worker (src/worker.js) servindo a página (public/) e guardando os links no KV `LINKS`.
Proteja o site com Cloudflare Access: a gravação só funciona para quem passou pelo login.
