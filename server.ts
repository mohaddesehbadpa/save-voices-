import "dotenv/config";
import path from "node:path";
import express from "express";
import { createApiApp } from "./server/app.ts";

// Local development / self-hosted server.
// On Netlify the same API runs as a serverless function (netlify/functions/api.ts),
// so there is only one copy of the API code.
async function startServer() {
  const app = createApiApp();

  if (process.env.NODE_ENV !== "production") {
    const { createServer } = await import("vite");
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Save Voices server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
