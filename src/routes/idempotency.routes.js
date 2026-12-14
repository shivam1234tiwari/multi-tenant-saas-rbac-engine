const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/auth.middleware");
const tenantIsolation = require("../middleware/tenant.middleware");

const idempotencyMiddleware = require("../middleware/idempotency.middleware");
const { createOrder } = require("../controllers/idempotency.controller");

router.post(
  "/orders",
  authenticateToken,
  tenantIsolation,
  idempotencyMiddleware,
  createOrder
);

module.exports = router;