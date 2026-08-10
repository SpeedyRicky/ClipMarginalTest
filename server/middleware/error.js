// ClipNoter server — centralized error handling.
// The old server.js formatted error responses inline in three
// different places. One 404 handler + one error handler means every
// route can just `throw` or call `next(err)` and get a consistent
// JSON shape back.

function notFoundHandler(req, res) {
  res.status(404).json({ error: "Not found" });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  if (status >= 500) {
    console.error("ClipNoter server error:", err);
  }
  res.status(status).json({
    error: err.message || "Internal server error.",
    ...(err.details ? { details: err.details } : {})
  });
}

module.exports = { notFoundHandler, errorHandler };
