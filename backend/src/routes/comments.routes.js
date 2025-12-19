const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const ctrl = require("../controllers/comments.controller");

router.get("/", ctrl.list);

router.post(
  "/",
  rateLimit({ windowMs: 60_000, max: 20 }),
  ctrl.create
);

module.exports = router;
