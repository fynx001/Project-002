import { defineConfig, loadEnv } from "vite";
import { mkdirSync } from "node:fs";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd());
  return {
    server: {
      fs: {
        deny: [
          "**/.env",
          "**/.env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/.local/**",
        ],
      },
      watch: { ignored: ["**/.local/**"] },
    },
    plugins:
      env.VITE_SUPABASE_URL || env.VITE_SUPABASE_PUBLISHABLE_KEY
        ? []
        : [
            {
              name: "local-post",
              apply: "serve",
              async configureServer(server) {
                const { database, request } = await import("./dev/db.mjs");
                mkdirSync(".local", { recursive: true, mode: 0o700 });
                const db = database(".local/merryme-v3");
                server.httpServer?.once("close", async () => {
                  await (await db).close();
                });
                server.middlewares.use("/api/mail", async (req, res) => {
                  res.setHeader("Content-Type", "application/json");
                  res.setHeader("Cache-Control", "no-store");
                  if (
                    req.method !== "POST" ||
                    req.headers["content-type"] !== "application/json" ||
                    req.headers.origin !== "http://" + req.headers.host
                  ) {
                    res.writeHead(403).end("{}");
                    return;
                  }
                  try {
                    let raw = "";
                    req.setEncoding("utf8");
                    for await (const chunk of req) {
                      raw += chunk;
                      if (raw.length > 32000) throw Error("資料過長");
                    }
                    const { op, p } = JSON.parse(raw);
                    const user =
                      req.headers.cookie?.match(
                        /(?:^|; )post_dev=([a-f0-9-]{36})/i,
                      )?.[1] || crypto.randomUUID();
                    res.setHeader(
                      "Set-Cookie",
                      "post_dev=" +
                        user +
                        "; HttpOnly; SameSite=Lax; Path=/api; Max-Age=31536000",
                    );
                    res.end(
                      JSON.stringify(await request(await db, user, op, p)),
                    );
                  } catch (e) {
                    res
                      .writeHead(400)
                      .end(JSON.stringify({ message: e.message }));
                  }
                });
              },
            },
          ],
  };
});
