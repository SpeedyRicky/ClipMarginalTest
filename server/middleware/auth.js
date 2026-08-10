// ClipNoter server — verifies a Supabase JWT bearer token for routes
// that need to know who's calling (none of the current routes require
// this yet, since clip/comment/follow writes go straight from the
// extension to Supabase via RLS) — kept ready for the day a server
// route needs to act "as" a specific signed-in user.

const { getServiceClient } = require("../services/supabase-admin");

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    res.status(401).json({ error: "Missing Authorization: Bearer <token> header." });
    return;
  }

  try {
    const supabase = getServiceClient();
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({ error: "Invalid or expired session." });
      return;
    }
    req.user = data.user;
    next();
  } catch (err) {
    res.status(500).json({ error: "Auth check failed.", details: err.message });
  }
}

module.exports = { requireAuth };
