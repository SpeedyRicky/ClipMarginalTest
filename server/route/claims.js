// ClipNoter server — optional server-side claims path.
//
// web/clip.js already inserts into `claims` directly with the anon
// key via the "anyone can file a claim" RLS policy — this endpoint is
// only needed if you want a moderation/notification step in front of
// that insert instead. Point web/clip.js's claim form at this route
// if/when you want that.

const express = require("express");
const createRateLimiter = require("../middleware/rate-limit");
const { requireFields, maxLength, isValidEmail } = require("../middleware/validation");
const { fileClaim } = require("../services/claims");

const router = express.Router();

const claimLimiter = createRateLimiter({ windowMs: 60_000, max = 10 });

router.post(
  "/claims",
  claimLimiter,
  requireFields(["clipId", "claimantName", "claimantEmail", "reason"]),
  maxLength("reason", 4000),
  async (req, res, next) => {
    try {
      const { clipId, claimantName, claimantEmail, reason } = req.body;
      if (!isValidEmail(claimantEmail)) {
        res.status(400).json({ error: "claimantEmail is not a valid email address." });
        return;
      }
      const claim = await fileClaim({ clipId, claimantName, claimantEmail, reason });
      res.status(201).json({ ok: true, claim });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
