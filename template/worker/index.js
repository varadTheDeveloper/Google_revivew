// Cloudflare Workers entry (for the "Workers" setup with `npx wrangler deploy`).
// Static files in dist/ are served by Cloudflare directly; only requests that
// aren't a file reach this code. /api/draft reuses the Pages Function handlers.
import { onRequestGet, onRequestPost } from "../functions/api/draft.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/draft") {
      if (request.method === "GET") return onRequestGet({ request, env });
      if (request.method === "POST") return onRequestPost({ request, env });
      return new Response(JSON.stringify({ error: "GET or POST only" }), {
        status: 405,
        headers: { "Content-Type": "application/json; charset=utf-8" },
      });
    }
    return env.ASSETS.fetch(request);
  },
};
