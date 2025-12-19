const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const ctrl = require("../controllers/users.controller");

router.get("/", ctrl.listIds);
router.get("/:id", ctrl.getById);

// Optional demo endpoint to insert 3 random users (DEV only)
router.get(
  "/populate/dev",
  rateLimit({ windowMs: 60_000, max: 5 }),
  ctrl.populate
);

module.exports = router;
