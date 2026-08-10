// ClipNoter server — moderation hook.
// Intentionally a stub: swap in a real moderation API (OpenAI's
// moderation endpoint, Perspective API, etc.) before shipping to real
// users. Kept dependency-free so the server boots with zero required
// third-party account beyond Supabase + OpenAI.

const BLOCKED_PATTERNS = [/\bchild\s*porn/i, /\bkill\s+yourself\b/i];

function containsBlockedContent(text) {
  if (!text) return false;
  return BLOCKED_PATTERNS.some((pattern) => pattern.test(text));
}

async function moderateText(text) {
  if (containsBlockedContent(text)) {
    return { allowed: false, reason: "Content violates platform policy." };
  }
  return { allowed: true };
}

module.exports = { moderateText };
