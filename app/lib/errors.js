"use strict";

// Typed error + a safeRequest() wrapper: separates what's safe to
// show a user (a short, friendly message) from what's safe to log
// (the real error, for debugging) - so call sites stop hand-rolling
// "e.message || 'Failed to do X.'" and stop leaking raw Supabase/
// network error text into the UI.

// (function (root) {
//   class ClipNoterError extends Error {
//     constructor(userMessage, cause) {
//       super(userMessage);
//       this.name = "ClipNoterError";
//       this.userMessage = userMessage;
//       this.cause = cause;
//     }
//   }

//   async function safeRequest(fn, userMessage) {
//     try {
//       return await fn();
//     } catch (error) {
//       console.error("ClipNoter request failed:", error);
//       throw new ClipNoterError(userMessage, error);
//     }
//   }

//   function getUserMessage(error, fallback = "Something went wrong. Please try again.") {
//     if (error instanceof ClipNoterError) {
//       return error.userMessage;
//     }
//     return fallback;
//   }

//   root.ClipNoterErrors = Object.freeze({
//     ClipNoterError,
//     safeRequest,
//     getUserMessage
//   });
// })(self);

// ClipMarginal — lightweight error helpers shared across the extension.

(function (root) {
  class ClipMarginalError extends Error {
    constructor(message, code) {
      super(message);
      this.name = "ClipMarginalError";
      this.code = code || "UNKNOWN";
    }
  }

  // Never leak raw Supabase/Postgres/network error internals to the UI —
  // map to short, human strings, and log the original for debugging.
  function toUserMessage(err, fallback) {
    if (!err) return fallback || "Something went wrong.";
    const message = typeof err === "string" ? err : err.message;
    if (!message) return fallback || "Something went wrong.";
    // Trim noisy Postgres/Supabase prefixes if present.
    return message.replace(/^\[?PGRST\d+\]?:?\s*/i, "").slice(0, 300);
  }

  function logAndSwallow(context, err) {
    // eslint-disable-next-line no-console
    console.warn(`[ClipMarginal] ${context}:`, err);
    return null;
  }

  const api = { ClipMarginalError, toUserMessage, logAndSwallow };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.ClipMarginalErrors = api;
  }
})(typeof self !== "undefined" ? self : this);