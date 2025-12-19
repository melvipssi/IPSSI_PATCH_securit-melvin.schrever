const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const usersRoutes = require("./routes/users.routes");
const commentsRoutes = require("./routes/comments.routes");

function createApp() {
  const app = express();
  app.disable("x-powered-by");

  app.use(helmet());

  const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean);

  app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  }));

  app.use(express.json({ limit: "16kb" }));
  app.use(morgan("dev"));

  app.get("/health", (req, res) => res.json({ ok: true }));

  // API routes
  app.use("/api/users", usersRoutes);
  app.use("/api/comments", commentsRoutes);

  // 404
  app.use((req, res) => res.status(404).json({ error: "Not found" }));

  // Error handler
  app.use((err, req, res, next) => {
    const message = err?.message || "Internal server error";
    const isBadRequest =
      message.toLowerCase().includes("expected") ||
      message.toLowerCase().includes("required") ||
      message.toLowerCase().includes("invalid");
    const status = isBadRequest ? 400 : 500;

    if (process.env.NODE_ENV !== "test") console.error(err);
    res.status(status).json({ error: message });
  });

  return app;
}

module.exports = { createApp };
