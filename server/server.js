// ClipNoter server — AI proxy + optional claims/clips/users endpoints.
//
// Replaces the old single-file server.js (raw `http`/`https`, hand-
// built CORS headers, no rate limiting, no input validation). Run
// with `npm start` from the repo root, or `node server/server.js`.

require("dotenv").config();
const express = require("express");

const corsMiddleware = require("./middleware/cors");
const { notFoundHandler, errorHandler } = require("./middleware/errors");

const healthRoute = require("./routes/health");
const aiRoute = require("./routes/ai");
const claimsRoute = require("./routes/claims");
const clipsRoute = require("./routes/clips");
const usersRoute = require("./routes/users");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(corsMiddleware);

app.use(healthRoute);
app.use(aiRoute); // POST /summarize
app.use(claimsRoute); // POST /claims
app.use(clipsRoute); // GET /clips/:slug
app.use(usersRoute); // GET /users/username-available

app.use(notFoundHandler);
app.use(errorHandler);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`ClipNoter server listening on http://localhost:${port}`);
});

module.exports = app;