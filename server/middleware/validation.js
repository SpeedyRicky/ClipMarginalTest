// ClipNoter server — request body validation helpers.
// The old /summarize handler trusted `prompt`/`noteText` completely —
// no length cap, no type check beyond a truthiness test. These
// factories return Express middleware that reject bad bodies before
// a route handler (and therefore the OpenAI/Supabase call) ever runs.

function requireFields(fields) {
  return function validate(req, res, next) {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || (typeof value === "string" && !value.trim());
    });
    if (missing.length > 0) {
      res.status(400).json({ error: `Missing required field(s): ${missing.join(", ")}` });
      return;
    }
    next();
  };
}

function maxLength(field, max) {
  return function validate(req, res, next) {
    const value = req.body?.[field];
    if (typeof value === "string" && value.length > max) {
      res.status(400).json({ error: `${field} must be under ${max} characters.` });
      return;
    }
    next();
  };
}

function isValidEmail(value) {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

module.exports = { requireFields, maxLength, isValidEmail };
