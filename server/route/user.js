// ClipNoter server — username availability check.
//
// profiles.username has a UNIQUE constraint, so Supabase already
// rejects a duplicate at signup time — this route exists purely so
// the sidepanel signup form can show "username taken" before
// submitting, instead of after a failed insert.

const express = require("express");
const { getServiceClient } = require("../services/supabase-admin");

const router = express.Router();

router.get("/users/username-available", async (req, res, next) => {
  try {
    const username = String(req.query.username || "").trim();
    if (!username) {
      res.status(400).json({ error: "username query parameter is required." });
      return;
    }
    const supabase = getServiceClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();
    if (error) throw error;
    res.json({ available: !data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
