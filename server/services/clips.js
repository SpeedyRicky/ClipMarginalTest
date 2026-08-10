// ClipNoter server — server-side clip helpers.
// Most clip writes happen directly from the extension via the anon
// key + RLS (see supabase/policies.sql). This service covers the one
// read the public website needs server-side rendering context for
// (Open Graph tags on clip.html) and stays otherwise minimal.

const { getServiceClient } = require("./supabase-admin");

async function getClipBySlug(slug) {
  const supabase = getServiceClient();
  const { data, error } = await supabase.from("clips_feed").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  return data;
}

module.exports = { getClipBySlug };
