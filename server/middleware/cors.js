// ClipNoter server — CORS middleware.
// The previous server.js sent `Access-Control-Allow-Origin: *` on
// every response, including the AI proxy that spends your OpenAI
// credits — any website could call it directly from a visitor's
// browser. This restricts requests to an explicit allow-list read
// from ALLOWED_ORIGINS, plus chrome-extension:// origins (which don't
// follow normal CORS origin matching but are the extension itself).

function parseAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS || "";
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

function isAllowedOrigin(origin, allowList) {
  if (!origin) return true; // same-origin / server-to-server / curl
  if (allowList.includes("*")) return true;
  if (allowList.includes(origin)) return true;
  if (origin.startsWith("chrome-extension://")) return true;
  return false;
}

function corsMiddleware(req, res, next) {
  const allowList = parseAllowedOrigins();
  const origin = req.headers.origin;

  if (isAllowedOrigin(origin, allowList)) {
    res.setHeader("Access-Control-Allow-Origin", origin || "*");
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
}

module.exports = corsMiddleware;
