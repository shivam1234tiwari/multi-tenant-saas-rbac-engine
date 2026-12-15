const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/auth.middleware");
const tenantIsolation = require("../middleware/tenant.middleware");

const {
    createPaymentOrder,
    verifyPayment
} = require("../controllers/payment.controller");
const {
    handleRazorpayWebhook
} = require("../controllers/webhook.controller");

router.post(
    "/create-order",
    authenticateToken,
    tenantIsolation,
    createPaymentOrder
);

router.post(
    "/verify",
    authenticateToken,
    tenantIsolation,
    verifyPayment
);

router.post(
    "/webhook",
    handleRazorpayWebhook
);
module.exports = router;