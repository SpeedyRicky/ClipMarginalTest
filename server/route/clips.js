// ClipNoter server — read-only clip lookup for web/clip.html.
//
// The webapp normally queries Supabase directly with the anon key —
// this route only exists so a server-rendering step (Open Graph tags,
// a future SSR upgrade) has somewhere to fetch the same data without
// shipping a service-role key to the browser.

const express = require("express");
const { getClipBySlug } = require("../services/clips");

const router = express.Router();

router.get("/clips/:slug", async (req, res, next) => {
  try {
    const clip = await getClipBySlug(req.params.slug);
    if (!clip) {
      res.status(404).json({ error: "Clip not found." });
      return;
    }
    res.json({ clip });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
