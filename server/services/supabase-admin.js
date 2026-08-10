// ClipNoter server — lazily-constructed Supabase client using the
// service_role key. NEVER expose this to the browser — it bypasses
// every RLS policy in supabase/policies.sql. Server-only, by design.

const { createClient } = require("@supabase/supabase-js");

let client = null;

function getServiceClient() {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables (see .env.example)."
    );
  }
  client = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  return client;
}

module.exports = { getServiceClient };
