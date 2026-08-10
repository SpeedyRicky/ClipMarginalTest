// ClipNoter server — claims (fair-use / takedown off-ramp) service.
// Visitors can already insert directly into `claims` from web/clip.js
// via the anon key + the "anyone can file a claim" RLS policy (see
// supabase/policies.sql) with no login required, by design. This
// service is the optional server-side path for when you want
// moderation or a notification step in front of that insert.

const { getServiceClient } = require("./supabase-admin");
const { moderateText } = require("./moderation");

async function fileClaim({ clipId, claimantName, claimantEmail, reason }) {
  if (!clipId || !claimantName || !claimantEmail || !reason) {
    const err = new Error("clipId, claimantName, claimantEmail, and reason are all required.");
    err.status = 400;
    throw err;
  }

  const moderation = await moderateText(reason);
  if (!moderation.allowed) {
    const err = new Error(moderation.reason || "Claim rejected by moderation.");
    err.status = 422;
    throw err;
  }

  const supabase = getServiceClient();
  const { data, error } = await supabase
    .from("claims")
    .insert({ clip_id: clipId, claimant_name: claimantName, claimant_email: claimantEmail, reason })
    .select()
    .single();
  if (error) throw error;

  // Hook point: send an email/Slack notification to moderators here.
  return data;
}

module.exports = { fileClaim };
