// ClipNoter server — AI summarization route.
//
// Mounted at POST /summarize (not /api/ai/summarize) so it matches
// extension/app/sidepanel/feed.js's fetch(`${proxyUrl}/summarize`, ...)
// exactly — no extension code changes needed to use this server.

const express = require("express");
const createRateLimiter = require("../middleware/rate-limit");
const ai = require("../services/ai");

const router = express.Router();

// The old server had zero rate limiting on this endpoint — anyone who
// found the URL could burn through the OpenAI key. 20 requests/minute
// per IP is generous for a single side-panel user, restrictive for a
// script.
const summarizeLimiter = createRateLimiter({ windowMs: 60_000, max: 20 });

router.post("/summarize", summarizeLimiter, async (req, res, next) => {
  try {
    const { prompt, noteText } = req.body || {};
    const effectivePrompt =
      prompt || (noteText ? `Summarize this note in one short paragraph and explain its meaning clearly:\n\n${noteText}` : null);

    if (!effectivePrompt) {
      res.status(400).json({ error: "Missing prompt or noteText." });
      return;
    }
    if (effectivePrompt.length > 12000) {
      res.status(400).json({ error: "Prompt is too long." });
      return;
    }

    const summary = await ai.summarize(effectivePrompt);
    res.json({ summary });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
